import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiFilter, FiEdit2, FiTrash2, FiPlus } from "react-icons/fi";
import bgHero from "../../assets/foto_bibit_sawit.png";
import axios from "axios";
import Header from "../../components/Header";

// Nama class ini WAJIB ditulis literal di sini biar Tailwind bisa nemuin &
// generate CSS-nya — tapi nilai warna aslinya (hex) diatur terpusat di
// tailwind.css lewat --color-avatar-1 s.d. --color-avatar-8.
const PALET_WARNA = [
  "bg-avatar-1",
  "bg-avatar-2",
  "bg-avatar-3",
  "bg-avatar-4",
  "bg-avatar-5",
  "bg-avatar-6",
  "bg-avatar-7",
  "bg-avatar-8",
];

// Warna dipilih konsisten berdasarkan id staf, jadi 1 orang selalu dapat
// warna yang sama setiap kali data di-fetch ulang (bukan acak tiap render).
const getColorByAccountId = (id) => {
  const index = Number(id) % PALET_WARNA.length;
  return `${PALET_WARNA[index]} text-white`;
};

const ManajemenAkun = () => {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Endpoint API Laravel
  const API_URL = "http://127.0.0.1:8000/api/staf";

  // 🟢 1. Ambil Data (GET) dari Laravel
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setAccounts(response.data || []);
    } catch (error) {
      console.error("Gagal mengambil data dari Laravel:", error);
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // 🟢 2. Live Search Filter
  const filteredAccounts = accounts.filter(
    (acc) =>
      (acc?.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (acc?.username?.toLowerCase() || "").includes(searchTerm.toLowerCase()),
  );

  // 🟢 3. Ubah Status Aktif/Nonaktif (PATCH)
  const handleToggleStatus = async (id) => {
    try {
      await axios.patch(`${API_URL}/toggle/${id}`);
      // Update state lokal instant setelah DB sukses berubah
      setAccounts(
        accounts.map((acc) =>
          acc.id === id ? { ...acc, status: !acc.status } : acc,
        ),
      );
    } catch (error) {
      console.error("Gagal mengubah status:", error);
      alert("Gagal memperbarui status ke database.");
    }
  };

  // 🟢 4. Hapus Staf (DELETE)
  const handleDeleteAccount = async (id, name) => {
    if (window.confirm(`Apakah bos yakin ingin menghapus akun ${name}?`)) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        alert("Akun berhasil dihapus!");
        fetchAccounts(); // Ambil ulang data terbaru
      } catch (error) {
        console.error("Gagal menghapus akun:", error);
        alert("Gagal menghapus akun dari database.");
      }
    }
  };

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

      {/* KONTEN UTAMA */}
      <div className="relative font-sans selection:bg-[#5B7F52] selection:text-white pb-10">
        {/* HEADER HALAMAN */}
        <div className="bg-[#294D29] rounded-bl-[2.5rem] px-6 pt-5 pb-5 text-white shadow-xl">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-[24px] md:text-3xl font-bold leading-tight">
                  Manajemen
                  <br />
                  Akun Staf
                </h1>
                <p className="text-[12px] md:text-sm text-emerald-100/70 mt-3 font-normal">
                  Kelola akses operasional karyawan
                </p>
              </div>
              <button
                onClick={() => navigate("/admin/akun/form")}
                className="bg-[#8ec28b] hover:bg-[#7ab077] active:scale-95 text-[#1e3223] font-bold text-sm py-2.5 px-5 rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <FiPlus className="font-bold" /> Tambah
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH & FILTER */}
        <div className="px-5 mt-8 max-w-3xl mx-auto space-y-5">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
                <FiSearch />
              </span>
              <input
                type="text"
                placeholder="Cari nama atau username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-none bg-white shadow-sm text-sm focus:outline-none focus:ring-0 transition-all placeholder:text-slate-400"
              />
            </div>
            <button className="p-3.5 bg-white rounded-2xl text-slate-500 hover:text-[#2a4530] shadow-sm transition-all text-lg cursor-pointer">
              <FiFilter />
            </button>
          </div>

          {/* LIST DATA AKUN STAF */}
          <div className="grid gap-4">
            {loading ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-6 text-center shadow-sm">
                <p className="text-slate-500 font-medium text-sm animate-pulse">
                  Sedang memuat data staf dari database...
                </p>
              </div>
            ) : filteredAccounts.length === 0 ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-6 text-center shadow-sm border border-white">
                <p className="text-slate-500 font-medium text-sm">
                  Tidak ada akun yang sesuai dengan pencarian.
                </p>
              </div>
            ) : (
              filteredAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-5 shadow-sm border border-white flex flex-col gap-4 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-base shadow-sm ${getColorByAccountId(acc.id)}`}
                      >
                        {acc.initials}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-[15px] leading-tight">
                          {acc.name}
                        </h3>
                        <p className="text-[12px] text-slate-400 font-medium">
                          {acc.username}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-3 py-1.5 rounded-lg tracking-wider bg-emerald-50 text-emerald-700">
                      {acc.role}
                    </span>
                  </div>

                  <div className="h-[1px] bg-slate-100 w-full"></div>

                  <div className="flex justify-between items-center">
                    {/* SAKLAR TOGGLE STATUS */}
                    <div
                      onClick={() => handleToggleStatus(acc.id)}
                      className="flex items-center gap-3 cursor-pointer"
                    >
                      <div
                        className={`w-10 h-5.5 flex items-center rounded-full p-1 transition-all ${acc.status ? "bg-[#2a4530]" : "bg-slate-300"}`}
                      >
                        <div
                          className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition-transform ${acc.status ? "translate-x-4.5" : "translate-x-0"}`}
                        ></div>
                      </div>
                      <span
                        className={`text-[12px] font-bold ${acc.status ? "text-[#2a4530]" : "text-slate-400"}`}
                      >
                        {acc.status ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          navigate(`/admin/akun/form-edit/${acc.id}`)
                        }
                        className="w-9 h-9 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 hover:bg-emerald-50 hover:text-[#2a4530] transition-all cursor-pointer"
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        onClick={() =>
                          handleDeleteAccount(acc.id, acc.name)
                        }
                        className="w-9 h-9 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all cursor-pointer"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManajemenAkun;