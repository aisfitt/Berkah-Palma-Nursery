<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\VarietasBibit;
use App\Models\StokBibit;
use App\Models\Mutasi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class ManajemenBibitController extends Controller
{
    /**
     * Cek role admin dari header X-User-Role yang dikirim frontend
     * (lihat src/api/axios.js — interceptor menaruh role di sini,
     * bukan lewat token/session Laravel biasa).
     *
     * ⚠️ CATATAN KEAMANAN: ini BUKAN otentikasi asli. Header ini gampang
     * dipalsukan lewat Postman/DevTools karena backend cuma percaya apa
     * kata frontend, tanpa verifikasi identitas nyata (tidak ada
     * Sanctum token yang tervalidasi di server). Aman-aman saja untuk
     * tugas kuliah/prototipe, tapi kalau nanti mau dipakai produksi
     * sungguhan, ini wajib diganti pakai Laravel Sanctum + middleware
     * auth:sanctum supaya identitas user benar-benar diverifikasi server,
     * bukan sekadar "dipercaya" dari header yang bisa disetel manual.
     */
    private function assertAdmin(Request $request): void
    {
        $role = strtolower($request->header('X-User-Role', ''));
        if ($role !== 'admin') {
            abort(403, 'Aksi ini hanya untuk admin.');
        }
    }

    /**
     * Menampilkan daftar varietas beserta stoknya.
     * Dipakai bersama: admin (menu Manajemen Bibit) & karyawan (dropdown form lapor afkir).
     */
    public function index()
    {
        try {
            $bibit = VarietasBibit::with('stok')->get();

            return response()->json([
                'success' => true,
                'message' => 'Daftar varietas bibit berhasil diambil',
                'data' => $bibit
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data varietas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [KARYAWAN] Menyimpan laporan afkir dan memotong stok otomatis.
     */
    public function laporAfkir(Request $request)
    {
        $request->validate([
            'id_varietas'  => 'required|exists:tb_varietas_bibit,id_varietas',
            'jumlah_afkir' => 'required|numeric|min:1',
            'keterangan'   => 'required|string',
            'id_staf'      => 'required',
        ]);

        DB::beginTransaction();

        try {
            // lockForUpdate: kunci baris stok selama transaksi supaya dua laporan
            // afkir untuk varietas yang sama yang masuk hampir bersamaan tidak
            // saling menimpa dan bikin stok jadi minus.
            $stokSaatIni = DB::table('tb_stok_bibit')
                ->where('id_varietas', $request->id_varietas)
                ->lockForUpdate()
                ->value('jumlah_stok');

            if (!$stokSaatIni || $stokSaatIni < $request->jumlah_afkir) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Jumlah afkir melebihi stok yang tersedia!'
                ], 422);
            }

            $mutasi = new Mutasi();
            $mutasi->id_varietas   = $request->id_varietas;
            $mutasi->jumlah_afkir  = $request->jumlah_afkir;
            $mutasi->keterangan    = $request->keterangan;
            $mutasi->id_staf       = $request->id_staf;
            $mutasi->tanggal_afkir = Carbon::now()->toDateString();
            $mutasi->save();

            DB::table('tb_stok_bibit')
                ->where('id_varietas', $request->id_varietas)
                ->decrement('jumlah_stok', $request->jumlah_afkir);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Laporan afkir berhasil dikirim dan stok telah diperbarui otomatis.'
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses laporan afkir: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [ADMIN & KARYAWAN] Menambahkan jumlah stok fisik untuk varietas yang sudah terdaftar.
     * Beda dengan storeNewVarietas/update/destroy, aksi ini SENGAJA tidak digating
     * assertAdmin() — karyawan juga boleh input stok fisik yang baru datang,
     * mereka cuma tidak boleh membuat/mengubah/menghapus data varietasnya sendiri.
     */
    public function tambahStokFisik(Request $request)
    {
        $request->validate([
            'id_varietas' => 'required|exists:tb_varietas_bibit,id_varietas',
            'jumlah_stok' => 'required|integer|min:1',
        ]);

        DB::beginTransaction();

        try {
            $stokBibit = StokBibit::where('id_varietas', $request->id_varietas)->first();

            if ($stokBibit) {
                $stokBibit->increment('jumlah_stok', $request->jumlah_stok);
            } else {
                StokBibit::create([
                    'id_varietas' => $request->id_varietas,
                    'jumlah_stok' => $request->jumlah_stok,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Stok fisik bibit berhasil ditambahkan ke dalam sistem!',
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui stok di database.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * [ADMIN] Membuat jenis varietas baru dari nol.
     * Stok fisik TIDAK diinput di sini — ditambahkan belakangan lewat
     * menu Manajemen Stok (tambahStokFisik).
     */
    public function storeNewVarietas(Request $request)
    {
        $this->assertAdmin($request);

        $request->validate([
            'nama_varietas' => 'required|string|max:255',
            'umur_bulan'    => 'required|integer|min:0',
            'deskripsi'     => 'nullable|string',
            'harga'         => 'required|integer|min:0',
            'foto'          => 'nullable|image|max:2048',
        ]);

        try {
            $pathFoto = null;
            if ($request->hasFile('foto')) {
                // Disimpan di storage/app/public/varietas, diakses lewat symlink public/storage
                $pathFoto = $request->file('foto')->store('varietas', 'public');
            }

            $varietas = VarietasBibit::create([
                'nama_varietas' => $request->nama_varietas,
                'umur_bulan'    => $request->umur_bulan,
                'deskripsi'     => $request->deskripsi,
                'harga'         => $request->harga,
                'foto'          => $pathFoto,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Varietas baru berhasil didaftarkan! Tambahkan stok fisiknya lewat menu Manajemen Stok.',
                'data'    => $varietas->load('stok')
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan data varietas bibit',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * [ADMIN] Memperbarui karakteristik data varietas.
     * Dipanggil lewat POST + _method=PUT (form-data), bukan PUT murni —
     * supaya file foto baru bisa ikut terkirim.
     */
    public function update(Request $request, $id)
    {
        $this->assertAdmin($request);

        $varietas = VarietasBibit::find($id);

        if (!$varietas) {
            return response()->json(['success' => false, 'message' => 'Data tidak ditemukan'], 404);
        }

        $request->validate([
            'nama_varietas' => 'required|string|max:255',
            'umur_bulan'    => 'required|integer|min:0',
            'deskripsi'     => 'nullable|string',
            'harga'         => 'required|integer|min:0',
            'foto'          => 'nullable|image|max:2048',
        ]);

        $dataUpdate = [
            'nama_varietas' => $request->nama_varietas,
            'umur_bulan'    => $request->umur_bulan,
            'deskripsi'     => $request->deskripsi,
            'harga'         => $request->harga,
        ];

        // Foto baru diupload -> hapus foto lama (kalau ada), simpan yang baru.
        // Kalau tidak ada file baru dikirim, foto lama TETAP dipertahankan.
        if ($request->hasFile('foto')) {
            if ($varietas->foto) {
                Storage::disk('public')->delete($varietas->foto);
            }
            $dataUpdate['foto'] = $request->file('foto')->store('varietas', 'public');
        }

        $varietas->update($dataUpdate);

        return response()->json([
            'success' => true,
            'message' => 'Karakteristik varietas berhasil diperbarui',
            'data'    => $varietas
        ], 200);
    }

    /**
     * [ADMIN] Menghapus varietas bibit beserta relasi stoknya.
     */
    public function destroy(Request $request, $id)
    {
        $this->assertAdmin($request);

        $varietas = VarietasBibit::find($id);

        if (!$varietas) {
            return response()->json(['success' => false, 'message' => 'Data tidak ditemukan'], 404);
        }

        // Hapus file foto fisiknya juga, biar tidak jadi file sampah di storage.
        if ($varietas->foto) {
            Storage::disk('public')->delete($varietas->foto);
        }

        $varietas->delete();

        return response()->json([
            'success' => true,
            'message' => 'Varietas bibit berhasil dihapus dari sistem'
        ], 200);
    }
}
