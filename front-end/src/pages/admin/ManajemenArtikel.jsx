import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiEdit2, FiTrash2, FiPlus } from "react-icons/fi";
import bgHero from "../../assets/foto_bibit_sawit.png";
import Header from "../../components/Header";
import api from "../../api/axios";

export default function ManajemenArtikel() {
  const navigate = useNavigate();

  const [daftarArtikel, setDaftarArtikel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pencarian, setPencarian] = useState("");

  const ambilDataArtikel = async () => {
    try {
      setLoading(true);
      const { data: hasil } = await api.get("/artikel-admin");

      if (hasil.success) {
        setDaftarArtikel(hasil.data);
      } else {
        setError("Gagal memuat data artikel dari database.");
      }
    } catch (err) {
      setError('Koneksi ke backend Laravel gagal. Pastikan "php artisan serve" menyala!');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilDataArtikel();
  }, []);

  const handleHapus = async (id, judul) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus artikel "${judul}"?`)) {
      try {
        const { data: hasil } = await api.delete(`/artikel-admin/${id}`);
        if (hasil.success) {
          alert("Artikel berhasil dihapus!");
          ambilDataArtikel();
        } else {
          alert("Gagal menghapus artikel.");
        }
      } catch (err) {
        alert("Terjadi kesalahan jaringan saat menghapus artikel.");
      }
    }
  };

  const dataTerfilter = daftarArtikel.filter((a) =>
    a.judul.toLowerCase().includes(pencarian.toLowerCase())
  );

  return (
    <div
      className="relative min-h-screen z-10 font-sans text-slate-800 pb-20"
      style={{ fontFamily: '"Poppins", sans-serif' }}
    >
      <Header />

      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="fixed inset-0 -z-10">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${bgHero})` }}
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

      <div className="relative font-sans selection:bg-[#5B7F52] selection:text-white pb-10">
        <div className="bg-[#294D29] rounded-bl-[2.5rem] px-6 pt-5 pb-5 text-white shadow-xl">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-wide">Manajemen</h1>
                <h2 className="text-3xl font-bold tracking-wide mt-1">Artikel</h2>
                <p className="text-[12px] md:text-sm text-emerald-100/70 mt-3 font-normal">
                  Konten Edukasi Publik
                </p>
              </div>

              <button
                onClick={() => navigate("/admin/artikel/form")}
                className="bg-[#8ec28b] hover:bg-[#7ab077] active:scale-95 text-[#1e3223] font-bold text-sm py-2.5 px-5 rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <FiPlus className="font-bold" /> Tambah Artikel
              </button>
            </div>
          </div>
        </div>

        <div className="px-5 mt-8 max-w-3xl mx-auto space-y-5">
          <div className="bg-[#1E3A1E]/30 p-2.5 rounded-2xl flex gap-2 items-center backdrop-blur-md">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <FiSearch className="text-lg" />
              </span>
              <input
                type="text"
                placeholder="Cari judul artikel..."
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                className="w-full bg-white/95 text-gray-700 placeholder-gray-400 text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none font-medium shadow-sm"
              />
            </div>
          </div>

          {loading && (
            <div className="bg-white/80 rounded-2xl p-6 text-center text-gray-600 font-medium shadow-sm">
              Sedang mengambil data artikel...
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
                  Belum ada artikel. Klik "Tambah Artikel" buat mulai nulis.
                </div>
              ) : (
                dataTerfilter.map((artikel) => (
                  <div
                    key={artikel.id_artikel}
                    className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-md border border-white/40 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="text-[#020202] font-extrabold text-base tracking-tight">
                            {artikel.judul}
                          </h4>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              artikel.status === "Published"
                                ? "bg-[#E6F4EA] text-[#137333]"
                                : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            {artikel.status}
                          </span>
                        </div>
                        <p className="text-gray-500 text-xs font-semibold">
                          {artikel.kategori || "Tanpa kategori"} · Ditulis oleh{" "}
                          {artikel.penulis?.nama_staf || "Admin"}
                        </p>
                      </div>
                    </div>

                    <hr className="border-gray-200/60 my-3" />

                    <div className="flex justify-between items-end gap-4">
                      <p className="text-gray-600 text-xs font-medium leading-relaxed max-w-[75%] line-clamp-2">
                        {artikel.ringkasan}
                      </p>

                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() =>
                            navigate("/admin/artikel/form", { state: { editData: artikel } })
                          }
                          className="p-2 bg-white/80 text-gray-500 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors shadow-sm cursor-pointer"
                        >
                          <FiEdit2 className="text-sm" />
                        </button>
                        <button
                          onClick={() => handleHapus(artikel.id_artikel, artikel.judul)}
                          className="p-2 bg-white/80 text-red-500 rounded-lg border border-red-50 hover:bg-red-50 transition-colors shadow-sm cursor-pointer"
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </div>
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