<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Penjualan;
use App\Models\Testimoni;
use Illuminate\Http\Request;

class TestimoniController extends Controller
{
    /**
     * GET /api/testimoni
     * Publik — cuma testimoni yang udah di-Approve admin, buat halaman katalog.
     */
    public function index()
    {
        $testimoni = Testimoni::where('status', 'Approved')
            ->orderByDesc('created_at')
            ->take(6)
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id_testimoni,
                'nama' => $t->nama,
                'rating' => $t->rating,
                'komentar' => $t->komentar,
            ]);

        return response()->json($testimoni);
    }

    /**
     * POST /api/testimoni/cek-pesanan
     * Publik — cek nomor pesanan & no HP, lalu SELALU balikin status pesanan
     * (Pending/Diproses/Selesai/Batal) + apakah sudah pernah diberi ulasan.
     * Halaman "Cek Pesanan" pakai ini buat nampilin kartu status, dan cuma
     * nawarin form ulasan kalau statusnya Selesai & belum ada ulasan.
     */
    public function cekPesanan(Request $request)
    {
        $request->validate([
            'id_penjualan' => 'required|string',
            'no_hp' => 'required|string',
        ]);

        $pesanan = Penjualan::where('id_penjualan', $request->id_penjualan)
            ->where('no_hp', $request->no_hp)
            ->first();

        if (!$pesanan) {
            return response()->json([
                'success' => false,
                'message' => 'Nomor pesanan atau nomor HP tidak cocok. Periksa kembali data Anda.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'nama_pelanggan' => $pesanan->nama_pelanggan,
            'id_penjualan' => $pesanan->id_penjualan,
            'status_pesanan' => $pesanan->status, // "Pending" | "Diproses" | "Selesai" | "Batal"
            'sudah_ulasan' => (bool) $pesanan->testimoni,
        ]);
    }

    /**
     * POST /api/testimoni
     * Publik — submit ulasan. Divalidasi ulang di sini juga (bukan cuma
     * percaya hasil cekPesanan sebelumnya), supaya gak bisa "dilewatin"
     * dengan langsung panggil endpoint ini.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_penjualan' => 'required|string|exists:tb_penjualan,id_penjualan',
            'no_hp' => 'required|string',
            'rating' => 'required|integer|min:1|max:5',
            'komentar' => 'required|string|max:1000',
        ]);

        $pesanan = Penjualan::where('id_penjualan', $validated['id_penjualan'])
            ->where('no_hp', $validated['no_hp'])
            ->first();

        if (!$pesanan) {
            return response()->json(['success' => false, 'message' => 'Data pesanan tidak cocok.'], 404);
        }

        if ($pesanan->status !== 'Selesai') {
            return response()->json(['success' => false, 'message' => 'Pesanan belum berstatus Selesai.'], 422);
        }

        if ($pesanan->testimoni) {
            return response()->json(['success' => false, 'message' => 'Pesanan ini sudah pernah diberi ulasan.'], 422);
        }

        $testimoni = Testimoni::create([
            'id_penjualan' => $pesanan->id_penjualan,
            'nama' => $pesanan->nama_pelanggan,
            'rating' => $validated['rating'],
            'komentar' => $validated['komentar'],
            'status' => 'Pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Terima kasih! Ulasan Anda akan tampil setelah ditinjau oleh admin.',
            'data' => $testimoni,
        ], 201);
    }

    /**
     * GET /api/testimoni-admin
     * Khusus admin — semua status (Pending/Approved/Rejected) buat halaman moderasi.
     */
    public function adminIndex()
    {
        $testimoni = Testimoni::with('penjualan')->orderByDesc('created_at')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar testimoni berhasil diambil',
            'data' => $testimoni,
        ]);
    }

    /**
     * PATCH /api/testimoni-admin/{id}/approve
     */
    public function approve($id)
    {
        return $this->ubahStatus($id, 'Approved');
    }

    /**
     * PATCH /api/testimoni-admin/{id}/reject
     */
    public function reject($id)
    {
        return $this->ubahStatus($id, 'Rejected');
    }

    /**
     * DELETE /api/testimoni-admin/{id}
     */
    public function destroy($id)
    {
        $testimoni = Testimoni::find($id);

        if (!$testimoni) {
            return response()->json(['success' => false, 'message' => 'Testimoni tidak ditemukan'], 404);
        }

        $testimoni->delete();

        return response()->json([
            'success' => true,
            'message' => 'Testimoni berhasil dihapus',
        ]);
    }

    /**
     * Helper internal buat approve/reject.
     */
    private function ubahStatus($id, $status)
    {
        $testimoni = Testimoni::find($id);

        if (!$testimoni) {
            return response()->json(['success' => false, 'message' => 'Testimoni tidak ditemukan'], 404);
        }

        $testimoni->update(['status' => $status]);

        return response()->json([
            'success' => true,
            'message' => "Status testimoni diubah jadi {$status}",
            'data' => $testimoni,
        ]);
    }
}
