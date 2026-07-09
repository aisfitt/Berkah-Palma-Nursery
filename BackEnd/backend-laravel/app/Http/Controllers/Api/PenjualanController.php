<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PenjualanController extends Controller
{
    // Persentase DP minimal yang wajib dibayar di muka saat memesan.
    const PERSEN_DP = 0.3;

    public function index(Request $request)
    {
        try {
            $status = $request->query('status'); // Contoh: Pending, Diproses, Selesai, Batal
            $search = $request->query('search');
            $perPage = $request->query('per_page', 10);

            $query = DB::table('tb_penjualan')
                ->join('tb_detail_penjualan', 'tb_penjualan.id_penjualan', '=', 'tb_detail_penjualan.id_penjualan')
                ->join('tb_varietas_bibit', 'tb_detail_penjualan.id_varietas', '=', 'tb_varietas_bibit.id_varietas')
                ->select(
                    'tb_penjualan.id_penjualan',
                    'tb_penjualan.tanggal_transaksi',
                    'tb_penjualan.nama_pelanggan',
                    'tb_penjualan.no_hp',
                    'tb_penjualan.jenis_pembelian',
                    'tb_penjualan.status',
                    'tb_penjualan.total_harga',
                    'tb_penjualan.nominal_dp',
                    'tb_detail_penjualan.jumlah as jumlah_item',
                    'tb_varietas_bibit.nama_varietas'
                )
                ->orderBy('tb_penjualan.created_at', 'desc');

            if (!empty($status)) {
                $query->where('tb_penjualan.status', $status);
            }

            if (!empty($search)) {
                $query->where(function ($q) use ($search) {
                    $q->where('tb_penjualan.nama_pelanggan', 'like', '%' . $search . '%')
                      ->orWhere('tb_penjualan.id_penjualan', 'like', '%' . $search . '%');
                });
            }

            $paginatedData = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Data penjualan berhasil difilter dan dimuat',
                'data' => $paginatedData->items(),
                'pagination' => [
                    'current_page' => $paginatedData->currentPage(),
                    'last_page'    => $paginatedData->lastPage(),
                    'per_page'     => $paginatedData->perPage(),
                    'total'        => $paginatedData->total(),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data penjualan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $pesanan = DB::table('tb_penjualan')
                ->join('tb_detail_penjualan', 'tb_penjualan.id_penjualan', '=', 'tb_detail_penjualan.id_penjualan')
                ->join('tb_varietas_bibit', 'tb_detail_penjualan.id_varietas', '=', 'tb_varietas_bibit.id_varietas')
                ->select(
                    'tb_penjualan.id_penjualan',
                    'tb_penjualan.tanggal_transaksi',
                    'tb_penjualan.nama_pelanggan',
                    'tb_penjualan.no_hp',
                    'tb_penjualan.alamat',
                    'tb_penjualan.jenis_pembelian',
                    'tb_penjualan.status',
                    'tb_penjualan.total_harga',
                    'tb_penjualan.nominal_dp',
                    'tb_penjualan.bukti_transfer',
                    'tb_detail_penjualan.jumlah as jumlah_item',
                    'tb_varietas_bibit.nama_varietas',
                    'tb_varietas_bibit.harga as harga_satuan'
                )
                ->where('tb_penjualan.id_penjualan', $id)
                ->first();

            if (!$pesanan) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pesanan tidak ditemukan.',
                ], 404);
            }

            $pesanan = (array) $pesanan;

            /** @var \Illuminate\Filesystem\FilesystemAdapter $diskPublik */
            $diskPublik = Storage::disk('public');

            $pesanan['bukti_transfer_url'] = $pesanan['bukti_transfer']
                ? $diskPublik->url($pesanan['bukti_transfer'])
                : null;
            $pesanan['sisa_bayar'] = ($pesanan['total_harga'] ?? 0) - ($pesanan['nominal_dp'] ?? 0);

            return response()->json([
                'success' => true,
                'data' => $pesanan,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil detail pesanan: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_pelanggan' => 'required|string|max:255',
            'no_hp' => 'required|string|max:20',
            'alamat' => 'required|string',
            'id_varietas' => 'required|exists:tb_varietas_bibit,id_varietas',
            'jumlah' => 'required|integer|min:1',
            'bukti_transfer' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
        ]);

        $varietas = DB::table('tb_varietas_bibit')->where('id_varietas', $validated['id_varietas'])->first();
        $stok = DB::table('tb_stok_bibit')->where('id_varietas', $validated['id_varietas'])->first();
        $jumlahStokTersedia = $stok->jumlah_stok ?? 0;

        if ($jumlahStokTersedia < $validated['jumlah']) {
            return response()->json([
                'success' => false,
                'message' => "Stok tidak cukup. Sisa stok saat ini: {$jumlahStokTersedia}.",
            ], 422);
        }

        $hargaSatuan = $varietas->harga ?? 0;
        $totalHarga = $hargaSatuan * $validated['jumlah'];
        $nominalDp = (int) ceil($totalHarga * self::PERSEN_DP);

        // Simpen file bukti transfer ke storage/app/public/bukti_transfer,
        // butuh `php artisan storage:link` biar bisa diakses lewat /storage/...
        $pathBukti = $request->file('bukti_transfer')->store('bukti_transfer', 'public');

        try {
            $idPenjualanBaru = DB::transaction(function () use ($validated, $totalHarga, $nominalDp, $pathBukti) {
                $idTerakhir = DB::table('tb_penjualan')
                    ->orderByRaw('CAST(SUBSTRING(id_penjualan, 5) AS UNSIGNED) DESC')
                    ->value('id_penjualan');
                $nomorTerakhir = $idTerakhir ? (int) substr($idTerakhir, 4) : 0;
                $idPenjualanBaru = 'INV-' . str_pad($nomorTerakhir + 1, 3, '0', STR_PAD_LEFT);

                DB::table('tb_penjualan')->insert([
                    'id_penjualan' => $idPenjualanBaru,
                    'tanggal_transaksi' => now()->toDateString(),
                    'nama_pelanggan' => $validated['nama_pelanggan'],
                    'no_hp' => $validated['no_hp'],
                    'jenis_pembelian' => 'Online',
                    'status' => 'Pending',
                    'alamat' => $validated['alamat'],
                    'total_harga' => $totalHarga,
                    'nominal_dp' => $nominalDp,
                    'bukti_transfer' => $pathBukti,
                    'id_staf' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('tb_detail_penjualan')->insert([
                    'jumlah' => $validated['jumlah'],
                    'id_penjualan' => $idPenjualanBaru,
                    'id_varietas' => $validated['id_varietas'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('tb_stok_bibit')
                    ->where('id_varietas', $validated['id_varietas'])
                    ->decrement('jumlah_stok', $validated['jumlah']);

                return $idPenjualanBaru;
            });

            return response()->json([
                'success' => true,
                'message' => 'Pesanan berhasil dibuat.',
                'nomor_pesanan' => $idPenjualanBaru,
                'nominal_dp' => $nominalDp,
                'total_harga' => $totalHarga,
            ], 201);
        } catch (\Exception $e) {
            // Rollback file yang sudah kepalang keupload kalau transaksi DB gagal
            Storage::disk('public')->delete($pathBukti);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat pesanan: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT /api/penjualan/{id}/status
     * Dipakai halaman Detail Pesanan buat Terima (-> Diproses), Tolak (-> Batal),
     * dan Tandai Selesai (-> Selesai). Status dinormalisasi biar cocok sama enum
     * di DB ('Pending' | 'Diproses' | 'Selesai' | 'Batal') walau frontend kirim
     * huruf besar semua ('DIPROSES', dst).
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string',
        ]);

        $statusValid = ['Pending', 'Diproses', 'Selesai', 'Batal'];
        $statusBaru = ucfirst(strtolower($request->status));

        if (!in_array($statusBaru, $statusValid, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Status tidak valid. Gunakan salah satu: ' . implode(', ', $statusValid),
            ], 422);
        }

        $pesanan = DB::table('tb_penjualan')->where('id_penjualan', $id)->first();

        if (!$pesanan) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        try {
            DB::table('tb_penjualan')->where('id_penjualan', $id)->update([
                'status' => $statusBaru,
                'updated_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => "Status pesanan berhasil diubah menjadi {$statusBaru}.",
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui status: ' . $e->getMessage(),
            ], 500);
        }
    }
}
