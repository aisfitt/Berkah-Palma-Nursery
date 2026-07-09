import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiSliders, FiEdit2, FiTrash2, FiPlus } from "react-icons/fi";
import { HiPlus } from "react-icons/hi";
import bgHero from "../../assets/foto_bibit_sawit.png";
import Header from "../../components/Header";
import api from "../../api/axios";

export default function ManajemenBibit() {
  const navigate = useNavigate();

  // 🟢 STATE UNTUK INTEGRASI API LARAVEL
  const [daftarBibit, setDaftarBibit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pencarian, setPencarian] = useState("");

  // 🟢 FUNGSI MENGAMBIL DATA DARI BACKEND
  const ambilDataBibit = async () => {
    try {
      setLoading(true);
      const { data: hasil } = await api.get("/bibit");

      if (hasil.success) {
        setDaftarBibit(hasil.data); // Menyimpan array varietas + stok
      } else {
        setError("Gagal memuat data dari database internal.");
      }
    } catch (err) {
      setError(
        'Koneksi ke backend Laravel gagal. Pastikan "php artisan serve" menyala!',
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Jalankan penarikan data saat halaman dibuka
  useEffect(() => {
    ambilDataBibit();
  }, []);

  // 🟢 FUNGSI CRUD: HAPUS VARIETAS DARI SISTEM
  const handleHapus = async (id, nama) => {
    if (
      window.confirm(
        `Apakah Anda yakin ingin menghapus varietas "${nama}" dari sistem?`,
      )
    ) {
      try {
        const { data: hasil } = await api.delete(`/bibit/${id}`);

        if (hasil.success) {
          alert("Varietas bibit berhasil dihapus!");
          ambilDataBibit(); // Ambil ulang data segar dari database
        } else {
          alert("Gagal menghapus data varietas.");
        }
      } catch (err) {
        alert("Terjadi kesalahan jaringan saat menghapus data.");
      }
    }
  };

  // 🟢 HELPER: BIAR INISIAL KARTU GENERATE OTOMATIS DARI NAMA VARIETAS
  const dapatkanInisial = (nama) => {
    if (!nama) return "B";
    const kata = nama.split(" ");
    if (kata.length >= 2) {
      return (kata[0][0] + kata[1][0]).toUpperCase(); // Contoh: "Tenera Sriwijaya" -> "TS"
    }
    return nama.substring(0, 2).toUpperCase();
  };

  // 🟢 FILTER: PENCARIAN REAL-TIME BERDASARKAN NAMA VARIETAS
  const dataTerfilter = daftarBibit.filter((bibit) =>
    bibit.nama_varietas.toLowerCase().includes(pencarian.toLowerCase()),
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

      {/* Konten utama */}
      <div className="relative font-sans selection:bg-[#5B7F52] selection:text-white pb-10">
        {/* HEADER HALAMAN */}
        <div className="bg-[#294D29] rounded-bl-[2.5rem] px-6 pt-5 pb-5 text-white shadow-xl">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-wide">Manajemen</h1>
                <h2 className="text-3xl font-bold tracking-wide mt-1">Bibit</h2>
                <p className="text-[12px] md:text-sm text-emerald-100/70 mt-3 font-normal">
                  Master Data Varietas
                </p>
              </div>

              {/* Tombol redirect ke form input bibit bawaan App.jsx kamu */}
              <button
                onClick={() => navigate("/admin/bibit/form")}
                className="bg-[#8ec28b] hover:bg-[#7ab077] active:scale-95 text-[#1e3223] font-bold text-sm py-2.5 px-5 rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <FiPlus className="font-bold" /> Tambah Bibit
              </button>
            </div>
          </div>
        </div>

        {/* Konten Utama (Form Pencarian & Daftar Kartu) */}
        <div className="px-5 mt-8 max-w-3xl mx-auto space-y-5">
          {/* Bar Pencarian dan Filter */}
          <div className="bg-[#1E3A1E]/30 p-2.5 rounded-2xl flex gap-2 items-center backdrop-blur-md">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <FiSearch className="text-lg" />
              </span>
              <input
                type="text"
                placeholder="Cari nama varietas..."
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                className="w-full bg-white/95 text-gray-700 placeholder-gray-400 text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none font-medium shadow-sm"
              />
            </div>
            <button className="bg-white/95 text-gray-500 p-2.5 rounded-xl shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer">
              <FiSliders className="text-lg rotate-90" />
            </button>
          </div>

          {/* Status Loading / Error */}
          {loading && (
            <div className="bg-white/80 rounded-2xl p-6 text-center text-gray-600 font-medium shadow-sm">
              Sedang mengambil data dari database Palma Nursery...
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 rounded-2xl p-6 text-center font-medium shadow-sm border border-red-200">
              {error}
            </div>
          )}

          {/* Iterasi List Data Varietas Asli dari Database */}
          {!loading && !error && (
            <div className="space-y-4">
              {dataTerfilter.length === 0 ? (
                <div className="bg-white/90 rounded-2xl p-10 text-center text-gray-500 font-medium shadow-md">
                  Tidak ada varietas bibit yang cocok atau database masih
                  kosong.
                </div>
              ) : (
                dataTerfilter.map((varietas) => (
                  <div
                    key={varietas.id_varietas}
                    className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-md border border-white/40 flex flex-col justify-between"
                  >
                    {/* Bagian Atas Kartu */}
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 items-center">
                        {/* Inisial otomatis dari data asli */}
                        <div className="w-12 h-12 rounded-full bg-[#D1F5E9] text-[#1E5641] font-bold text-base flex items-center justify-center shrink-0 shadow-inner">
                          {dapatkanInisial(varietas.nama_varietas)}
                        </div>
                        <div>
                          <h4 className="text-[#020202] font-extrabold text-base tracking-tight">
                            {varietas.nama_varietas}
                          </h4>
                          <p className="text-gray-500 text-xs font-semibold mt-0.5">
                            Umur: {varietas.umur_bulan} Bulan
                          </p>
                        </div>
                      </div>

                      {/* Badge Hijau menampilkan jumlah STOK FISIK ASLI dari tabel tb_stok_bibit */}
                      <span className="text-[10px] font-bold bg-[#E6F4EA] text-[#137333] px-3 py-1 rounded-full tracking-wider border border-green-100">
                        {varietas.stok
                          ? `${varietas.stok.jumlah_stok} BATANG`
                          : "0 BATANG"}
                      </span>
                    </div>

                    <hr className="border-gray-200/60 my-3" />

                    {/* Bagian Bawah Kartu */}
                    <div className="flex justify-between items-end gap-4">
                      <p className="text-gray-600 text-xs font-medium leading-relaxed max-w-[75%]">
                        {varietas.deskripsi ||
                          "Tidak ada deskripsi botani untuk varietas ini."}
                      </p>

                      <div className="flex gap-2 shrink-0">
                        {/* Tombol Edit */}
                        <button
                          onClick={() =>
                            navigate(`/admin/bibit/form`, {
                              state: { editData: varietas },
                            })
                          }
                          className="p-2 bg-white/80 text-gray-500 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors shadow-sm cursor-pointer"
                        >
                          <FiEdit2 className="text-sm" />
                        </button>

                        {/* Tombol Hapus Terhubung API */}
                        <button
                          onClick={() =>
                            handleHapus(
                              varietas.id_varietas,
                              varietas.nama_varietas,
                            )
                          }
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
