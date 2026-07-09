import React, { useState, useEffect } from "react";
import { AiFillStar } from "react-icons/ai";
import { FiCheck, FiX } from "react-icons/fi";
import bgHero from "../../assets/foto_bibit_sawit.png";
import Header from "../../components/Header";
import api from "../../api/axios";

const TABS = ["Pending", "Approved", "Rejected"];

export default function ModerasiTestimoni() {
  const [daftarTestimoni, setDaftarTestimoni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabAktif, setTabAktif] = useState("Pending");

  const ambilData = async () => {
    try {
      setLoading(true);
      const { data: hasil } = await api.get("/testimoni-admin");
      if (hasil.success) {
        setDaftarTestimoni(hasil.data);
      } else {
        setError("Gagal memuat data testimoni.");
      }
    } catch (err) {
      setError('Koneksi ke backend Laravel gagal. Pastikan "php artisan serve" menyala!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  const ubahStatus = async (id, statusBaru) => {
  try {
    const endpoint = statusBaru === "Approved" ? "approve" : "reject";
    const { data: hasil } = await api.patch(`/testimoni-admin/${id}/${endpoint}`);
    if (hasil.success) {
      ambilData();
    } else {
      alert("Gagal mengubah status testimoni.");
    }
  } catch (err) {
    alert("Terjadi kesalahan jaringan.");
  }
};

  const dataTerfilter = daftarTestimoni.filter((t) => t.status === tabAktif);
  const jumlahPerStatus = (status) => daftarTestimoni.filter((t) => t.status === status).length;

  return (
    <div className="relative min-h-screen z-10 font-sans text-slate-800 pb-20" style={{ fontFamily: '"Poppins", sans-serif' }}>
      <Header />

      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgHero})` }} />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(68,96,68,.72) 0%, rgba(68,96,68,.46) 3%, rgba(255,255,255,.62) 54%, rgba(255,255,255,1) 120%)",
            }}
          />
        </div>
      </div>

      <div className="relative font-sans selection:bg-[#5B7F52] selection:text-white pb-10">
        <div className="bg-[#294D29] rounded-bl-[2.5rem] px-6 pt-5 pb-5 text-white shadow-xl">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold tracking-wide">Moderasi</h1>
            <h2 className="text-3xl font-bold tracking-wide mt-1">Testimoni</h2>
            <p className="text-[12px] md:text-sm text-emerald-100/70 mt-3 font-normal">
              Ulasan dari Pelanggan
            </p>
          </div>
        </div>

        <div className="px-5 mt-8 max-w-3xl mx-auto space-y-5">
          <div className="flex gap-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setTabAktif(tab)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  tabAktif === tab
                    ? "bg-[#294D29] text-white shadow-md"
                    : "bg-white/80 text-gray-500 hover:bg-white"
                }`}
              >
                {tab} ({jumlahPerStatus(tab)})
              </button>
            ))}
          </div>

          {loading && (
            <div className="bg-white/80 rounded-2xl p-6 text-center text-gray-600 font-medium shadow-sm">
              Sedang mengambil data testimoni...
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 rounded-2xl p-6 text-center font-medium shadow-sm border border-red-200">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">
              {dataTerfilter.length === 0 ? (
                <div className="bg-white/90 rounded-2xl p-10 text-center text-gray-500 font-medium shadow-md">
                  Tidak ada testimoni berstatus "{tabAktif}".
                </div>
              ) : (
                dataTerfilter.map((t) => (
                  <div
                    key={t.id_testimoni}
                    className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-md border border-white/40"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h4 className="text-[#020202] font-extrabold text-base">{t.nama}</h4>
                        <p className="text-gray-400 text-xs font-semibold">
                          Pesanan {t.id_penjualan} · {new Date(t.created_at).toLocaleDateString("id-ID")}
                        </p>
                      </div>
                      <div className="flex text-yellow-500 shrink-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <AiFillStar key={i} className={i < t.rating ? "" : "text-gray-200"} />
                        ))}
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm leading-relaxed mb-4">{t.komentar}</p>

                    {tabAktif === "Pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => ubahStatus(t.id_testimoni, "Approved")}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-[#294D29] hover:bg-[#1f3a1f] text-white text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                          <FiCheck /> Setujui
                        </button>
                        <button
                          onClick={() => ubahStatus(t.id_testimoni, "Rejected")}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                          <FiX /> Tolak
                        </button>
                      </div>
                    )}

                    {tabAktif === "Approved" && (
                      <button
                        onClick={() => ubahStatus(t.id_testimoni, "Rejected")}
                        className="w-full flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <FiX /> Batalkan Persetujuan
                      </button>
                    )}

                    {tabAktif === "Rejected" && (
                      <button
                        onClick={() => ubahStatus(t.id_testimoni, "Approved")}
                        className="w-full flex items-center justify-center gap-1.5 bg-[#294D29] hover:bg-[#1f3a1f] text-white text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <FiCheck /> Setujui Ulang
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}