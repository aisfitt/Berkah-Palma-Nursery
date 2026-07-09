<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    // Aturan bisnis: batas stok dianggap kritis.
    // Ditaruh di sini (backend), bukan di React, biar jadi satu-satunya sumber kebenaran.
    private const AMBANG_STOK_KRITIS = 500;

    private const NAMA_BULAN = [
        1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun',
        7 => 'Jul', 8 => 'Agu', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
    ];

    /**
     * GET /api/dashboard
     *
     * Satu endpoint untuk dua role:
     * - admin    : semua data (termasuk staf_aktif & log manajemen staf/varietas)
     * - karyawan : hanya data operasional (stok, jual, afkir, tren, rincian varietas)
     *
     * Query params (semua opsional):
     * - semua=1        -> abaikan filter bulan/tahun, hitung sepanjang waktu
     * - bulan=1..12    -> default bulan berjalan
     * - tahun=YYYY     -> default tahun berjalan
     * - id_varietas    -> filter rincian & grafik ke satu varietas saja
     *
     * NOTE: pengecekan role di bawah mengasumsikan kolom `role` ada di tabel
     * staf/user yang login (via $request->user()->role). Sesuaikan bagian
     * $isAdmin ini kalau skema auth project Anda berbeda.
     */
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $roleDariAuth = optional($user)->role;
            $roleDariHeader = $request->header('X-User-Role');
            $isAdmin = strtolower($roleDariAuth ?? $roleDariHeader ?? '') === 'admin';

            $semuaWaktu = $request->boolean('semua');
            $bulan = (int) $request->input('bulan', Carbon::now()->month);
            $tahun = (int) $request->input('tahun', Carbon::now()->year);
            $idVarietasFilter = $request->input('id_varietas');

            // ---------- Total stok saat ini (selalu snapshot terkini, tidak terpengaruh filter periode) ----------
            $queryStok = DB::table('tb_stok_bibit');
            if ($idVarietasFilter) {
                $queryStok->where('id_varietas', $idVarietasFilter);
            }
            $totalStok = (int) $queryStok->sum('jumlah_stok');

            // ---------- Afkir per varietas, sesuai periode ----------
            $afkirQuery = DB::table('tb_mutasi');
            if (!$semuaWaktu) {
                $afkirQuery->whereMonth('tanggal_afkir', $bulan)->whereYear('tanggal_afkir', $tahun);
            }
            $afkirPerVarietas = $afkirQuery
                ->groupBy('id_varietas')
                ->select('id_varietas', DB::raw('SUM(jumlah_afkir) as total_afkir'))
                ->pluck('total_afkir', 'id_varietas');

            // ---------- Jual per varietas, sesuai periode (status 'Batal' dikecualikan, bukan penjualan sah) ----------
            $jualQuery = DB::table('tb_detail_penjualan')
                ->join('tb_penjualan', 'tb_detail_penjualan.id_penjualan', '=', 'tb_penjualan.id_penjualan')
                ->where('tb_penjualan.status', '!=', 'Batal');
            if (!$semuaWaktu) {
                $jualQuery->whereMonth('tb_penjualan.tanggal_transaksi', $bulan)
                    ->whereYear('tb_penjualan.tanggal_transaksi', $tahun);
            }
            $jualPerVarietas = $jualQuery
                ->groupBy('tb_detail_penjualan.id_varietas')
                ->select('tb_detail_penjualan.id_varietas', DB::raw('SUM(tb_detail_penjualan.jumlah) as total_jual'))
                ->pluck('total_jual', 'tb_detail_penjualan.id_varietas');

            // ---------- Rincian per varietas: stok sekarang + afkir/jual periode + status kritis ----------
            $rincianQuery = DB::table('tb_varietas_bibit')
                ->leftJoin('tb_stok_bibit', 'tb_varietas_bibit.id_varietas', '=', 'tb_stok_bibit.id_varietas')
                ->select(
                    'tb_varietas_bibit.id_varietas',
                    'tb_varietas_bibit.nama_varietas',
                    'tb_varietas_bibit.umur_bulan',
                    DB::raw('IFNULL(tb_stok_bibit.jumlah_stok, 0) as stok')
                );
            if ($idVarietasFilter) {
                $rincianQuery->where('tb_varietas_bibit.id_varietas', $idVarietasFilter);
            }
            $rincianVarietas = $rincianQuery->get()->map(function ($v) use ($afkirPerVarietas, $jualPerVarietas) {
                $v->afkir_bulan_ini = (int) ($afkirPerVarietas[$v->id_varietas] ?? 0);
                $v->jual_bulan_ini = (int) ($jualPerVarietas[$v->id_varietas] ?? 0);
                $v->status = $v->stok < self::AMBANG_STOK_KRITIS ? 'kritis' : 'aman';
                return $v;
            })->values();

            // Dihitung dari $rincianVarietas (yang sudah pasti kefilter id_varietas dengan benar),
            // BUKAN dari $jualPerVarietas / $afkirPerVarietas mentah — supaya KPI di atas selalu
            // konsisten sama tabel "Detail Varietas" di bawahnya, walau lagi difilter satu varietas.
            $totalAfkirBulanIni = (int) $rincianVarietas->sum('afkir_bulan_ini');
            $totalJualBulanIni = (int) $rincianVarietas->sum('jual_bulan_ini');

            // ---------- Ringkasan sekunder ----------
            $totalVarietas = (int) DB::table('tb_varietas_bibit')->count();

            $pesananQuery = DB::table('tb_penjualan')->where('tb_penjualan.status', '!=', 'Batal');
            if (!$semuaWaktu) {
                $pesananQuery->whereMonth('tb_penjualan.tanggal_transaksi', $bulan)
                    ->whereYear('tb_penjualan.tanggal_transaksi', $tahun);
            }
            if ($idVarietasFilter) {
                // Kalau difilter per varietas, "Pesanan" cuma ngitung pesanan yang
                // beneran mengandung varietas itu (bukan semua pesanan bulan itu).
                $pesananQuery->whereExists(function ($q) use ($idVarietasFilter) {
                    $q->select(DB::raw(1))
                        ->from('tb_detail_penjualan')
                        ->whereColumn('tb_detail_penjualan.id_penjualan', 'tb_penjualan.id_penjualan')
                        ->where('tb_detail_penjualan.id_varietas', $idVarietasFilter);
                });
            }
            $pesananBulanIni = (int) $pesananQuery->count();

            $varietasKritisCount = $rincianVarietas->where('status', 'kritis')->count();

            // ---------- Tren 6 bulan terakhir (jual & afkir per bulan, dari data riil) ----------
            $trenBulanan = [];
            for ($i = 5; $i >= 0; $i--) {
                $titik = Carbon::now()->subMonths($i);
                $b = $titik->month;
                $t = $titik->year;

                $jual = (int) DB::table('tb_detail_penjualan')
                    ->join('tb_penjualan', 'tb_detail_penjualan.id_penjualan', '=', 'tb_penjualan.id_penjualan')
                    ->where('tb_penjualan.status', '!=', 'Batal')
                    ->whereMonth('tb_penjualan.tanggal_transaksi', $b)
                    ->whereYear('tb_penjualan.tanggal_transaksi', $t)
                    ->sum('tb_detail_penjualan.jumlah');

                $afkir = (int) DB::table('tb_mutasi')
                    ->whereMonth('tanggal_afkir', $b)
                    ->whereYear('tanggal_afkir', $t)
                    ->sum('jumlah_afkir');

                $trenBulanan[] = [
                    'bulan' => self::NAMA_BULAN[$b],
                    'tahun' => $t,
                    'jual' => $jual,
                    'afkir' => $afkir,
                ];
            }

            // ---------- Aktivitas terakhir ----------
            // Karyawan hanya lihat aktivitas operasional (afkir & pesanan).
            // Admin juga lihat aktivitas manajemen (staf baru, varietas baru).
            $logAfkir = DB::table('tb_mutasi')
                ->join('tb_staf', 'tb_mutasi.id_staf', '=', 'tb_staf.id_staf')
                ->join('tb_varietas_bibit', 'tb_mutasi.id_varietas', '=', 'tb_varietas_bibit.id_varietas')
                ->select(
                    'tb_mutasi.created_at as waktu',
                    DB::raw("CONCAT(tb_staf.nama_staf, ' mengafkir ', tb_mutasi.jumlah_afkir, ' bibit ', tb_varietas_bibit.nama_varietas) as teks")
                )
                ->orderByDesc('tb_mutasi.created_at')
                ->limit(5)
                ->get();

            $logPesanan = DB::table('tb_penjualan')
                ->join('tb_staf', 'tb_penjualan.id_staf', '=', 'tb_staf.id_staf')
                ->select(
                    'tb_penjualan.created_at as waktu',
                    DB::raw("CONCAT(tb_staf.nama_staf, ' memproses pesanan ', tb_penjualan.id_penjualan, ' untuk ', tb_penjualan.nama_pelanggan) as teks")
                )
                ->orderByDesc('tb_penjualan.created_at')
                ->limit(5)
                ->get();

            $gabunganLog = $logAfkir->concat($logPesanan);

            if ($isAdmin) {
                $logStaf = DB::table('tb_staf')
                    ->select(
                        'created_at as waktu',
                        DB::raw("CONCAT('Akun staf baru ditambahkan: ', nama_staf, ' (', role, ')') as teks")
                    )
                    ->orderByDesc('created_at')
                    ->limit(5)
                    ->get();

                $logVarietas = DB::table('tb_varietas_bibit')
                    ->select(
                        'created_at as waktu',
                        DB::raw("CONCAT('Varietas baru didaftarkan: ', nama_varietas) as teks")
                    )
                    ->orderByDesc('created_at')
                    ->limit(5)
                    ->get();

                $gabunganLog = $gabunganLog->concat($logStaf)->concat($logVarietas);
            }

            $aktivitasTerakhir = $gabunganLog
                ->sortByDesc('waktu')
                ->take(8)
                ->values()
                ->map(function ($a) {
                    return [
                        'waktu' => Carbon::parse($a->waktu)->translatedFormat('d M, H:i'),
                        'teks' => $a->teks,
                    ];
                });

            // ---------- Susun response ----------
            $data = [
                'periode' => [
                    'semua_waktu' => $semuaWaktu,
                    'bulan' => $bulan,
                    'tahun' => $tahun,
                    'label' => $semuaWaktu ? 'Semua Waktu' : (self::NAMA_BULAN[$bulan] . ' ' . $tahun),
                ],
                'is_admin' => $isAdmin,
                'total_stok' => $totalStok,
                'total_jual_bulan_ini' => $totalJualBulanIni,
                'total_afkir_bulan_ini' => $totalAfkirBulanIni,
                'total_varietas' => $totalVarietas,
                'pesanan_bulan_ini' => $pesananBulanIni,
                'varietas_kritis_count' => $varietasKritisCount,
                'rincian_varietas' => $rincianVarietas,
                'tren_bulanan' => $trenBulanan,
                'aktivitas_terakhir' => $aktivitasTerakhir,
            ];

            // Data khusus admin: jumlah staf aktif.
            if ($isAdmin) {
                $data['staf_aktif'] = (int) DB::table('tb_staf')->where('status', true)->count();
            }

            return response()->json([
                'success' => true,
                'message' => 'Data dashboard berhasil diambil.',
                'data' => $data,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data dashboard.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
