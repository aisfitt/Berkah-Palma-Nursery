<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\VarietasBibit;

class VarietasBibitController extends Controller
{
    private const AMBANG_STOK_KRITIS = 500;

    public function index()
    {
        return VarietasBibit::all();
    }

    public function catalog()
    {
        // Ambil semua varietas bibit beserta stoknya
        $varietas = VarietasBibit::with('stok')->get();

        $hasil = $varietas->map(function ($v) {
            $jumlahStok = $v->stok->jumlah_stok ?? 0;

            $badge = null;
            if ($jumlahStok <= 0) {
                $badge = 'Habis';
            } elseif ($jumlahStok < self::AMBANG_STOK_KRITIS) {
                $badge = 'Stok Terbatas';
            }

            // Format data untuk dikirim ke frontend
            return [
                'id' => $v->id_varietas,
                'nama' => $v->nama_varietas,
                'umur' => $v->umur_bulan . ' Bulan',
                'deskripsi' => $v->deskripsi,
                'stok' => $jumlahStok,
                'badge' => $badge,
                'harga' => $v->harga,
                'gambar' => $v->foto ? [asset('storage/' . $v->foto)] : [],
            ];
        });

        return response()->json($hasil);
    }
}
