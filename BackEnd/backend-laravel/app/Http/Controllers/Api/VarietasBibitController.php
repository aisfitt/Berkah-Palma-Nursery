<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\VarietasBibit;

class VarietasBibitController extends Controller
{
    // Batas stok dianggap kritis — dipakai buat nge-tag badge "Stok Terbatas".
    // Sinkron dengan ambang yang sama dipakai di DashboardController.
    private const AMBANG_STOK_KRITIS = 500;

    public function index()
    {
        return VarietasBibit::all();
    }

    public function catalog()
    {
        $varietas = VarietasBibit::with('stok')->get();

        $hasil = $varietas->map(function ($v) {
            $jumlahStok = $v->stok->jumlah_stok ?? 0;

            // Badge mengikuti kondisi stok: habis > kritis > aman (nggak ada badge)
            $badge = null;
            if ($jumlahStok <= 0) {
                $badge = 'Habis';
            } elseif ($jumlahStok < self::AMBANG_STOK_KRITIS) {
                $badge = 'Stok Terbatas';
            }

            return [
                'id' => $v->id_varietas,
                'nama' => $v->nama_varietas,
                'umur' => $v->umur_bulan . ' Bulan',
                'deskripsi' => $v->deskripsi,
                'stok' => $jumlahStok,
                'badge' => $badge,
                'harga' => $v->harga,
                // Kalau varietas belum ada fotonya, array dikosongkan (frontend
                // sudah handle ini: card tanpa <img> kalau gambar[0] kosong).
                'gambar' => $v->foto ? [asset('storage/' . $v->foto)] : [],
            ];
        });

        return response()->json($hasil);
    }
}
