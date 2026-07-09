import { useState, useEffect, useMemo, useRef } from "react";
import { AiOutlineInbox } from "react-icons/ai";
import { CgDanger } from "react-icons/cg";
import {
  FiUsers,
  FiPackage,
  FiShoppingBag,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import React from "react";
import Header from "../../components/Header";
import bgHero from "../../assets/foto_bibit_sawit.png";
import api from "../../api/axios";

const NAMA_BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DONUT_WARNA = ["#5B7F52", "#8C8672", "#A3491F", "#C9A24B", "#4B6B8C"];

const DATA_KOSONG = {
  total_stok: 0,
  total_jual_bulan_ini: 0,
  total_afkir_bulan_ini: 0,
  total_varietas: 0,
  staf_aktif: 0,
  pesanan_bulan_ini: 0,
  varietas_kritis_count: 0,
  rincian_varietas: [],
  tren_bulanan: [],
  aktivitas_terakhir: [],
};

export default function Dashboard() {
  const [mode, setMode] = useState("bulan");
  const [bulan, setBulan] = useState(new Date().getMonth());
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [tahunTampil, setTahunTampil] = useState(new Date().getFullYear());
  const [periodOpen, setPeriodOpen] = useState(false);
  const [varietasOpen, setVarietasOpen] = useState(false);

  const [daftarVarietas, setDaftarVarietas] = useState([]);
  const [varietasFilterId, setVarietasFilterId] = useState(null);

  const [data, setData] = useState(DATA_KOSONG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [trenHover, setTrenHover] = useState(null);
  const [donutHover, setDonutHover] = useState(null);
  const donutWrapRef = useRef(null);
  const [donutTooltipPos, setDonutTooltipPos] = useState({ x: 0, y: 0 });

  const periodLabel =
    mode === "semua" ? "Semua Waktu" : `${NAMA_BULAN[bulan]} ${tahun}`;

  const varietasFilterLabel = varietasFilterId
    ? daftarVarietas.find((v) => v.id_varietas === varietasFilterId)
        ?.nama_varietas || "Semua Varietas"
    : "Semua Varietas";

  useEffect(() => {
    api
      .get("/varietas-bibit")
      .then(({ data: list }) =>
        setDaftarVarietas(Array.isArray(list) ? list : []),
      )
      .catch((err) => console.error("Gagal mengambil daftar varietas:", err));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const params = {};
    if (mode === "semua") {
      params.semua = "1";
    } else {
      params.bulan = String(bulan + 1);
      params.tahun = String(tahun);
    }
    if (varietasFilterId) params.id_varietas = varietasFilterId;

    api
      .get("/dashboard", { params })
      .then(({ data: res }) => {
        if (!res.success)
          throw new Error(res.message || "Gagal mengambil data.");
        setData({ ...DATA_KOSONG, ...res.data });
      })
      .catch((err) => {
        console.error("Gagal mengambil data dashboard:", err);
        setError(
          "Gagal memuat data dashboard. Pastikan server backend menyala.",
        );
      })
      .finally(() => setLoading(false));
  }, [mode, bulan, tahun, varietasFilterId]);

  const rincianVarietas = data.rincian_varietas;
  const trenBulanan = data.tren_bulanan;
  const varietasKritisPertama = rincianVarietas.find(
    (v) => v.status === "kritis",
  );

  const totalSisaDonut = useMemo(
    () => rincianVarietas.reduce((s, d) => s + (d.stok || 0), 0),
    [rincianVarietas],
  );
  const trenMax = useMemo(
    () =>
      Math.max(1, ...trenBulanan.flatMap((t) => [t.jual || 0, t.afkir || 0])),
    [trenBulanan],
  );

  const handleDonutMouseMove = (e) => {
    if (!donutWrapRef.current) return;
    const rect = donutWrapRef.current.getBoundingClientRect();
    setDonutTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const R = 60,
    C = 2 * Math.PI * R;
  let offsetAkumulasi = 0;

  return (
    <div
      className="min-h-screen relative font-sans text-slate-800 pb-20 bg-[#F4F6F4]/40"
    >
      <Header />

      {/* Background Hero & Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="fixed inset-0 -z-10">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${bgHero})`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(68,96,68,.72) 0%, rgba(68,96,68,.46) 3%, rgba(255,255,255,.62) 54%, rgba(255,255,255,1) 120%)",
            }}
          />
        </div>
      </div>

      <div className="relative selection:bg-[#5B7F52] selection:text-white pb-10">
        {/* Header Dashboard Banner */}
        <div className="bg-[#1E3B1E] text-white px-6 sm:px-10 lg:px-16 pt-8 pb-12 rounded-bl-[40px] shadow-lg relative z-10 -mt-1 border-b border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#9CC28A] font-bold bg-white/5 px-3 py-1 rounded-full border border-white/10">
                Ringkasan Utama
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-3">
                Overview
              </h1>
              <h2 className="text-xl sm:text-2xl font-medium text-white/80 tracking-wide mt-0.5">
                Manajemen Stok Bibit
              </h2>
              <p className="text-xs text-white/50 mt-3 font-mono tracking-wide flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Periode Terpilih: {data.periode?.label || periodLabel}
              </p>
            </div>

            {/* Filter Group Dropdown */}
            <div className="flex flex-wrap gap-3">
              {/* Dropdown periode */}
              <div className="relative">
                <button
                  onClick={() => setPeriodOpen(!periodOpen)}
                  className="flex items-center gap-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/15 shadow-sm transition-all duration-200 cursor-pointer backdrop-blur-sm"
                >
                  <span>
                    Periode:{" "}
                    <b className="font-bold text-white">{periodLabel}</b>
                  </span>
                  <FiChevronDown
                    className={`transition-transform duration-200 ${periodOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {periodOpen && (
                  <div className="absolute right-0 md:left-0 top-full mt-2 w-[85vw] max-w-xs sm:w-64 bg-white rounded-2xl shadow-xl border border-stone-200/80 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <button
                      onClick={() => {
                        setMode("semua");
                        setPeriodOpen(false);
                      }}
                      className={`w-full text-left text-xs font-bold px-3 py-2.5 rounded-xl transition-all cursor-pointer ${mode === "semua" ? "bg-[#1E3B1E] text-white shadow-md shadow-emerald-900/20" : "text-stone-700 hover:bg-stone-100"}`}
                    >
                      Semua Waktu
                    </button>

                    <div className="flex items-center justify-between mb-2 mt-3 px-1 border-t border-stone-100 pt-3">
                      <button
                        onClick={() => setTahunTampil((t) => t - 1)}
                        className="text-stone-400 hover:text-stone-800 p-1.5 rounded-lg hover:bg-stone-100 cursor-pointer transition-colors"
                      >
                        <FiChevronLeft size={16} />
                      </button>
                      <span className="text-xs font-bold text-stone-800 font-mono bg-stone-100 px-3 py-1 rounded-md">
                        {tahunTampil}
                      </span>
                      <button
                        onClick={() => setTahunTampil((t) => t + 1)}
                        className="text-stone-400 hover:text-stone-800 p-1.5 rounded-lg hover:bg-stone-100 cursor-pointer transition-colors"
                      >
                        <FiChevronRight size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {NAMA_BULAN.map((nm, idx) => {
                        const aktif =
                          mode === "bulan" &&
                          bulan === idx &&
                          tahun === tahunTampil;
                        return (
                          <button
                            key={nm}
                            onClick={() => {
                              setBulan(idx);
                              setTahun(tahunTampil);
                              setMode("bulan");
                              setPeriodOpen(false);
                            }}
                            className={`text-[11px] font-bold py-2 rounded-lg transition-all cursor-pointer text-center ${aktif ? "bg-[#5B7F52] text-white shadow-sm" : "text-stone-600 hover:bg-stone-100"}`}
                          >
                            {nm}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown varietas */}
              <div className="relative">
                <button
                  onClick={() => setVarietasOpen(!varietasOpen)}
                  className="flex items-center gap-2.5 bg-white/5 hover:bg-white/15 text-white/90 hover:text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/10 shadow-sm transition-all duration-200 cursor-pointer backdrop-blur-sm"
                >
                  <span>
                    Varietas: <b className="font-bold">{varietasFilterLabel}</b>
                  </span>
                  <FiChevronDown
                    className={`transition-transform duration-200 ${varietasOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {varietasOpen && (
                  <div className="absolute right-0 top-full mt-2 w-[85vw] max-w-xs sm:w-56 bg-white rounded-2xl shadow-xl border border-stone-200/80 p-2 max-h-72 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <button
                      onClick={() => {
                        setVarietasFilterId(null);
                        setVarietasOpen(false);
                      }}
                      className={`w-full text-left text-xs font-bold px-3 py-2.5 rounded-xl transition-all cursor-pointer ${!varietasFilterId ? "bg-[#1E3B1E] text-white shadow-sm" : "text-stone-700 hover:bg-stone-50"}`}
                    >
                      Semua Varietas
                    </button>
                    <div className="h-1 my-1 border-b border-stone-100" />
                    {daftarVarietas.map((v) => (
                      <button
                        key={v.id_varietas}
                        onClick={() => {
                          setVarietasFilterId(v.id_varietas);
                          setVarietasOpen(false);
                        }}
                        className={`w-full text-left text-xs font-bold px-3 py-2.5 rounded-xl transition-all cursor-pointer ${varietasFilterId === v.id_varietas ? "bg-[#1E3B1E] text-white" : "text-stone-600 hover:bg-stone-50"}`}
                      >
                        {v.nama_varietas}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Wrapper */}
        <div className="px-4 sm:px-6 lg:px-16 pt-6 max-w-7xl mx-auto space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <CgDanger className="text-xl shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* KPI Utama Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Card 1: Sisa Stok */}
            <div className="bg-[#1E3B1E] text-white rounded-2xl p-5 shadow-md shadow-emerald-900/10 border border-emerald-800/20 transform hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[140px]">
              <div className="flex justify-between items-center">
                <span className="text-white/60 font-bold text-[11px] tracking-wider uppercase">
                  Sisa Stok
                </span>
                <div className="p-2 rounded-xl bg-white/10 text-white">
                  <AiOutlineInbox size={18} />
                </div>
              </div>
              <div className="my-3">
                <h3 className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-emerald-300">
                  {loading ? "…" : data.total_stok.toLocaleString("id-ID")}
                </h3>
              </div>
              <div className="text-[11px] font-medium text-white/70">
                Total bibit siap jual
              </div>
            </div>

            {/* Card 2: Terjual */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200/60 transform hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[140px]">
              <div className="flex justify-between items-center">
                <span className="text-stone-400 font-bold text-[11px] tracking-wider uppercase">
                  Terjual
                </span>
                <div className="p-2 rounded-xl bg-[#5B7F52]/10 text-[#5B7F52]">
                  <FiShoppingBag size={16} />
                </div>
              </div>
              <div className="my-3">
                <span className="text-3xl sm:text-4xl font-black text-stone-800 font-mono block tracking-tight">
                  {loading
                    ? "…"
                    : data.total_jual_bulan_ini.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="text-[11px] font-medium text-stone-400 truncate">
                {data.periode?.label || periodLabel}
              </span>
            </div>

            {/* Card 3: Afkir */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200/60 transform hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[140px]">
              <div className="flex justify-between items-center">
                <span className="text-stone-400 font-bold text-[11px] tracking-wider uppercase">
                  Afkir
                </span>
                <div className="p-2 rounded-xl bg-orange-50 text-[#A3491F]">
                  <FiAlertTriangle size={16} />
                </div>
              </div>
              <div className="my-3">
                <span className="text-3xl sm:text-4xl font-black text-[#A3491F] font-mono block tracking-tight">
                  {loading
                    ? "…"
                    : data.total_afkir_bulan_ini.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="text-[11px] font-medium text-stone-400 truncate">
                {data.periode?.label || periodLabel}
              </span>
            </div>

            {/* Card 4: Pesanan */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200/60 transform hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[140px]">
              <div className="flex justify-between items-center">
                <span className="text-stone-400 font-bold text-[11px] tracking-wider uppercase">
                  Pesanan
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <FiPackage size={16} />
                </div>
              </div>
              <div className="my-3">
                <span className="text-3xl sm:text-4xl font-black text-stone-800 font-mono block tracking-tight">
                  {loading
                    ? "…"
                    : data.pesanan_bulan_ini.toLocaleString("id-ID")}
                </span>
              </div>
              <span className="text-[11px] font-medium text-stone-400 truncate">
                {data.periode?.label || periodLabel}
              </span>
            </div>
          </div>

          {/* Ringkasan Sekunder - Tampilan Grid Lebih Presisi (Admin: +Staf Aktif) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200/60 flex items-center gap-4 transition-colors hover:border-stone-300">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0 text-[#1E3B1E]">
                <FiPackage size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold tracking-wider uppercase block text-stone-400">
                  Total Varietas
                </span>
                <span className="text-xl font-extrabold font-mono text-stone-800">
                  {loading ? "…" : data.total_varietas}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200/60 flex items-center gap-4 transition-colors hover:border-stone-300">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0 text-[#1E3B1E]">
                <FiUsers size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold tracking-wider uppercase block text-stone-400">
                  Staf Aktif
                </span>
                <span className="text-xl font-extrabold font-mono text-stone-800">
                  {loading ? "…" : data.staf_aktif}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200/60 flex items-center gap-4 transition-colors hover:border-stone-300">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0 text-[#1E3B1E]">
                <FiShoppingBag size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold tracking-wider uppercase block text-stone-400">
                  Pesanan {mode === "semua" ? "" : "Bulan Ini"}
                </span>
                <span className="text-xl font-extrabold font-mono text-stone-800">
                  {loading ? "…" : data.pesanan_bulan_ini}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200/60 flex items-center gap-4 transition-colors hover:border-stone-300">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-xl shrink-0 text-red-600">
                <FiAlertTriangle size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold tracking-wider uppercase block text-stone-400">
                  Varietas Kritis
                </span>
                <span
                  className={`text-xl font-extrabold font-mono ${data.varietas_kritis_count > 0 ? "text-red-600" : "text-stone-800"}`}
                >
                  {loading ? "…" : data.varietas_kritis_count}
                </span>
              </div>
            </div>
          </div>

          {/* Banner Stok Kritis */}
          {varietasKritisPertama && (
            <div className="bg-orange-50/70 backdrop-blur-sm rounded-2xl p-5 shadow-sm border-l-4 border-[#A3491F] border-t border-b border-r border-orange-200/60 flex flex-col sm:flex-row sm:items-center gap-4 animate-pulse">
              <div className="flex items-start gap-3.5 flex-1">
                <div className="p-2 bg-orange-100 rounded-xl text-[#A3491F] shrink-0 mt-0.5">
                  <CgDanger size={20} />
                </div>
                <div>
                  <h4 className="text-[#A3491F] font-extrabold text-base tracking-wide">
                    Peringatan: Stok Kritis Terdeteksi!
                  </h4>
                  <p className="text-stone-600 text-xs font-medium leading-relaxed mt-1">
                    Varietas{" "}
                    <b className="text-stone-800 font-bold">
                      {varietasKritisPertama.nama_varietas}
                    </b>{" "}
                    ({varietasKritisPertama.umur_bulan} Bulan) hanya tersisa{" "}
                    <span className="font-mono font-bold text-red-600 bg-white px-1.5 py-0.5 rounded border border-stone-200">
                      {varietasKritisPertama.stok.toLocaleString("id-ID")}
                    </span>{" "}
                    bibit. Harap segera lakukan mutasi kecambah
                    {data.varietas_kritis_count > 1
                      ? ` — serta periksa ${data.varietas_kritis_count - 1} varietas kritis lainnya di tabel bawah.`
                      : "."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Grafik Tren & Donut Komposisi */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* TREN 6 BULAN (Bar Chart) */}
            <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200/60 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                  <h5 className="font-bold text-stone-800 text-base tracking-tight">
                    Tren Transaksi 6 Bulan Terakhir
                  </h5>
                  <div className="flex items-center gap-4 text-xs font-semibold text-stone-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5B7F52]" />{" "}
                      Jual
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#A3491F]" />{" "}
                      Afkir
                    </span>
                  </div>
                </div>
                <p className="text-xs text-stone-400 mb-2">
                  Sorot atau arahkan kursor ke batang grafik untuk info detail
                  numerik.
                </p>
              </div>

              <div className="overflow-x-auto -mx-2 px-2 scrollbar-thin">
                <div className="grid grid-cols-6 gap-3 items-end h-56 sm:h-64 lg:h-72 min-w-[340px] pt-16">
                  {trenBulanan.map((t, idx) => {
                    const hovered = trenHover === idx;
                    return (
                      <div
                        key={`${t.bulan}-${t.tahun}-${idx}`}
                        className="relative flex flex-col items-center gap-2 h-full justify-end cursor-pointer group"
                        onMouseEnter={() => setTrenHover(idx)}
                        onMouseLeave={() => setTrenHover(null)}
                      >
                        {hovered && (
                          <div className="absolute bottom-full mb-2 z-20 w-max bg-stone-900 text-white text-xs rounded-xl p-2.5 shadow-xl border border-stone-800 animate-in fade-in zoom-in-95 duration-100 pointer-events-none">
                            <div className="font-bold text-[#9CC28A] border-b border-white/10 pb-1 mb-1">
                              {t.bulan} {t.tahun}
                            </div>
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-white/70 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B7F52]" />
                                  Jual:
                                </span>
                                <b className="font-mono font-bold text-white">
                                  {(t.jual || 0).toLocaleString("id-ID")}
                                </b>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-white/70 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#A3491F]" />
                                  Afkir:
                                </span>
                                <b className="font-mono font-bold text-orange-400">
                                  {(t.afkir || 0).toLocaleString("id-ID")}
                                </b>
                              </div>
                            </div>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-stone-900" />
                          </div>
                        )}

                        <div className="flex gap-1.5 items-end h-full w-full justify-center px-1">
                          <div className="flex flex-col items-center justify-end h-full w-full max-w-[16px]">
                            <div
                              className={`w-full bg-[#5B7F52] rounded-t-md transition-all duration-300 ${hovered ? "brightness-110 ring-4 ring-[#5B7F52]/20" : "opacity-95"}`}
                              style={{ height: `${(t.jual / trenMax) * 100}%` }}
                            />
                          </div>
                          <div className="flex flex-col items-center justify-end h-full w-full max-w-[16px]">
                            <div
                              className={`w-full bg-[#A3491F] rounded-t-md transition-all duration-300 ${hovered ? "brightness-110 ring-4 ring-[#A3491F]/20" : "opacity-95"}`}
                              style={{
                                height: `${(t.afkir / trenMax) * 100}%`,
                              }}
                            />
                          </div>
                        </div>

                        <span
                          className={`text-[11px] font-bold mt-1 transition-colors ${hovered ? "text-stone-800" : "text-stone-400"}`}
                        >
                          {t.bulan}
                        </span>
                      </div>
                    );
                  })}
                  {!loading && trenBulanan.length === 0 && (
                    <div className="col-span-6 text-center text-xs text-stone-400 py-12">
                      Belum ada data transaksi pencatatan.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* KOMPOSISI STOK (Donut Chart) */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-200/60 p-5 flex flex-col justify-between">
              <div>
                <h5 className="font-bold text-stone-800 text-base tracking-tight mb-1">
                  Komposisi Persentase Stok
                </h5>
                <p className="text-xs text-stone-400 mb-4">
                  Proporsi sebaran stok tiap varietas kelapa sawit aktif.
                </p>
              </div>

              {totalSisaDonut > 0 ? (
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 my-auto py-2">
                  <div
                    ref={donutWrapRef}
                    onMouseMove={handleDonutMouseMove}
                    className="relative w-36 h-36 shrink-0 flex items-center justify-center mx-auto"
                  >
                    <svg viewBox="0 0 160 160" className="w-36 h-36 -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r={R}
                        fill="none"
                        stroke="#EDECE9"
                        strokeWidth="16"
                      />
                      {rincianVarietas.map((d, i) => {
                        const porsi = (d.stok || 0) / totalSisaDonut;
                        const dash = porsi * C;
                        const isHovered = donutHover === i;
                        const isDimmed = donutHover !== null && !isHovered;
                        const el = (
                          <circle
                            key={d.id_varietas}
                            cx="80"
                            cy="80"
                            r={R}
                            fill="none"
                            stroke={DONUT_WARNA[i % DONUT_WARNA.length]}
                            strokeWidth={isHovered ? "20" : "16"}
                            strokeOpacity={isDimmed ? 0.35 : 1}
                            strokeDasharray={`${dash} ${C - dash}`}
                            strokeDashoffset={-offsetAkumulasi}
                            className="transition-all duration-200 cursor-pointer"
                            onMouseEnter={() => setDonutHover(i)}
                            onMouseLeave={() => setDonutHover(null)}
                          />
                        );
                        offsetAkumulasi += dash;
                        return el;
                      })}
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                        {donutHover !== null ? "Proporsi" : "Total Stok"}
                      </span>
                      <span className="text-xl font-black text-stone-800 font-mono tracking-tight">
                        {donutHover !== null
                          ? `${Math.round(((rincianVarietas[donutHover]?.stok || 0) / totalSisaDonut) * 100)}%`
                          : totalSisaDonut.toLocaleString("id-ID")}
                      </span>
                    </div>

                    {donutHover !== null && (
                      <div
                        className="absolute z-30 bg-stone-900 text-white text-xs rounded-xl p-2 shadow-xl border border-stone-800 pointer-events-none"
                        style={{
                          left: donutTooltipPos.x + 12,
                          top: donutTooltipPos.y + 12,
                        }}
                      >
                        <div className="font-bold text-amber-400 mb-0.5">
                          {rincianVarietas[donutHover]?.nama_varietas}
                        </div>
                        <div className="text-stone-300 font-mono">
                          Sisa:{" "}
                          <b>
                            {(
                              rincianVarietas[donutHover]?.stok || 0
                            ).toLocaleString("id-ID")}
                          </b>{" "}
                          btg
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 w-full max-w-[200px] sm:max-w-none">
                    {rincianVarietas.map((d, i) => (
                      <div
                        key={d.id_varietas}
                        onMouseEnter={() => setDonutHover(i)}
                        onMouseLeave={() => setDonutHover(null)}
                        className={`flex items-center justify-between text-xs rounded-xl px-2.5 py-1.5 cursor-pointer transition-all ${donutHover === i ? "bg-stone-100 shadow-inner" : "hover:bg-stone-50"}`}
                      >
                        <span className="flex items-center gap-2 text-stone-700 font-medium truncate mr-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                DONUT_WARNA[i % DONUT_WARNA.length],
                            }}
                          />
                          <span className="truncate">{d.nama_varietas}</span>
                        </span>
                        <span className="font-mono font-bold text-stone-500 bg-stone-100 group-hover:bg-white px-1.5 py-0.5 rounded text-[11px]">
                          {Math.round(((d.stok || 0) / totalSisaDonut) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-xs text-stone-400 font-medium py-12">
                  {loading
                    ? "Memuat Formasi…"
                    : "Belum ada persediaan stok tercatat."}
                </div>
              )}
            </div>
          </div>

          {/* DETAIL VARIETAS (Tabel & Mobile Card List) */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 bg-stone-50/50 flex justify-between items-center">
              <h5 className="font-bold text-stone-800 text-base tracking-tight">
                Rincian Logistik per Varietas Bibit
              </h5>
              <span className="text-xs text-stone-400 font-mono">
                Total item: {rincianVarietas.length}
              </span>
            </div>

            {/* Tampilan Desktop: TABLE (Layar Lebar >= lg) */}
            <div className="overflow-x-auto hidden lg:block">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-[11px] font-bold text-stone-400 uppercase tracking-widest border-b border-stone-100 bg-stone-50/30">
                    <th className="px-6 py-3.5">Nama Varietas</th>
                    <th className="px-6 py-3.5">Klasifikasi Umur</th>
                    <th className="px-6 py-3.5 text-right">
                      Penjualan Bln Ini
                    </th>
                    <th className="px-6 py-3.5 text-right">Afkir Bln Ini</th>
                    <th className="px-6 py-3.5 text-right">Sisa Semai</th>
                    <th className="px-6 py-3.5 text-center">Status Batas</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-stone-100">
                  {rincianVarietas.map((v) => (
                    <tr
                      key={v.id_varietas}
                      className="hover:bg-stone-50/80 transition-colors group"
                    >
                      <td className="px-6 py-4 font-bold text-stone-800 group-hover:text-[#1E3B1E]">
                        {v.nama_varietas}
                      </td>
                      <td className="px-6 py-4 text-stone-500 font-medium">
                        {v.umur_bulan} Bulan
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-stone-500 font-medium">
                        {(v.jual_bulan_ini || 0) > 0
                          ? `-${v.jual_bulan_ini.toLocaleString("id-ID")}`
                          : "0"}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-red-500 font-medium">
                        {(v.afkir_bulan_ini || 0) > 0
                          ? `-${v.afkir_bulan_ini.toLocaleString("id-ID")}`
                          : "0"}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-stone-800 text-base">
                        {(v.stok || 0).toLocaleString("id-ID")}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5 shadow-xs ${v.status === "aman" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50" : "bg-red-50 text-red-700 border border-red-200/50 animate-pulse"}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${v.status === "aman" ? "bg-emerald-500" : "bg-red-500"}`}
                          />
                          {v.status === "aman" ? "Aman" : "Kritis"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!loading && rincianVarietas.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-stone-400"
                      >
                        Tidak ada data varietas berdasarkan filter ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Tampilan Mobile: CARD LIST (Layar < lg) agar data tidak tersembunyi */}
            <div className="block lg:hidden divide-y divide-stone-100">
              {rincianVarietas.map((v) => (
                <div
                  key={v.id_varietas}
                  className="p-5 hover:bg-stone-50/50 transition-colors space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h6 className="font-bold text-stone-800 text-base">
                        {v.nama_varietas}
                      </h6>
                      <span className="text-xs text-stone-400 font-medium">
                        {v.umur_bulan} Bulan Umur
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 ${v.status === "aman" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${v.status === "aman" ? "bg-emerald-400" : "bg-red-400"}`}
                      />
                      {v.status === "aman" ? "Aman" : "Kritis"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 bg-stone-50 p-3 rounded-xl gap-2 text-center text-xs">
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-bold">
                        Jual
                      </span>
                      <span className="font-mono font-bold text-stone-700">
                        {(v.jual_bulan_ini || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-bold">
                        Afkir
                      </span>
                      <span className="font-mono font-bold text-red-500">
                        {(v.afkir_bulan_ini || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#1E3B1E] block text-[10px] uppercase font-bold">
                        Sisa
                      </span>
                      <span className="font-mono font-extrabold text-stone-900">
                        {(v.stok || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {!loading && rincianVarietas.length === 0 && (
                <div className="p-8 text-center text-stone-400 text-xs">
                  Tidak ada data varietas berdasarkan filter ini.
                </div>
              )}
            </div>
          </div>

          {/* Aktivitas Terakhir */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-5 sm:p-6">
            <h5 className="font-bold text-stone-800 text-base tracking-tight mb-4">
              Aktivitas Terakhir
            </h5>
            <div className="space-y-4">
              {data.aktivitas_terakhir.map((a, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B7F52] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-stone-800 font-medium break-words">
                      {a.teks}
                    </p>
                    <span className="text-[11px] font-mono text-stone-400">
                      {a.waktu}
                    </span>
                  </div>
                </div>
              ))}
              {!loading && data.aktivitas_terakhir.length === 0 && (
                <p className="text-sm text-stone-400">
                  Belum ada aktivitas tercatat.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}