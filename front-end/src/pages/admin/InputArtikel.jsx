import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { HiChevronLeft } from "react-icons/hi2";
import { FiInfo, FiImage, FiX } from "react-icons/fi";
import Bg from "../../../public/img/foto_bibit_sawit_1.png";
import api from "../../api/axios";

export default function InputArtikel() {
  const navigate = useNavigate();
  const location = useLocation();

  const editData = location.state?.editData || null;
  const isEditMode = Boolean(editData);

  const gambarLamaUrl = editData?.gambar
    ? `http://127.0.0.1:8000/storage/${editData.gambar}`
    : null;

  const [formData, setFormData] = useState({
    judul: editData?.judul || "",
    kategori: editData?.kategori || "",
    ringkasan: editData?.ringkasan || "",
    konten: editData?.konten || "",
    status: editData?.status || "Draft",
  });

  const [gambarFile, setGambarFile] = useState(null);
  const [previewGambar, setPreviewGambar] = useState(gambarLamaUrl);
  const [loading, setLoading] = useState(false);

  const [notifikasi, setNotifikasi] = useState({ muncul: false, pesan: "", tipe: "sukses" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleGambarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotifikasi({ muncul: true, pesan: "File harus berupa gambar (JPG/PNG).", tipe: "gagal" });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNotifikasi({ muncul: true, pesan: "Ukuran gambar maksimal 2MB.", tipe: "gagal" });
      return;
    }

    setGambarFile(file);
    setPreviewGambar(URL.createObjectURL(file));
  };

  const handleHapusGambar = () => {
    setGambarFile(null);
    setPreviewGambar(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.judul || !formData.konten) {
      setNotifikasi({ muncul: true, pesan: "Judul dan isi artikel wajib diisi, bos!", tipe: "gagal" });
      return;
    }

    try {
      setLoading(true);

      const formDataKirim = new FormData();
      formDataKirim.append("judul", formData.judul);
      formDataKirim.append("kategori", formData.kategori || "");
      formDataKirim.append("ringkasan", formData.ringkasan || "");
      formDataKirim.append("konten", formData.konten);
      formDataKirim.append("status", formData.status);
      if (gambarFile) {
        formDataKirim.append("gambar", gambarFile);
      }

      let hasil;
      if (isEditMode) {
        formDataKirim.append("_method", "PUT");
        const res = await api.post(`/artikel-admin/${editData.id_artikel}`, formDataKirim, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        hasil = res.data;
      } else {
        const res = await api.post("/artikel-admin", formDataKirim, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        hasil = res.data;
      }

      if (hasil.success) {
        setNotifikasi({
          muncul: true,
          pesan: isEditMode ? "Artikel berhasil diperbarui!" : "Artikel baru berhasil ditambahkan!",
          tipe: "sukses",
        });

        setTimeout(() => navigate("/admin/artikel"), 2000);
      } else {
        setNotifikasi({ muncul: true, pesan: hasil.message || "Gagal menyimpan artikel.", tipe: "gagal" });
      }
    } catch (error) {
      console.error(error);
      setNotifikasi({
        muncul: true,
        pesan: error.response?.data?.message || "Koneksi gagal! Pastikan server backend Laravel Anda menyala.",
        tipe: "gagal",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen pb-12 font-poppins selection:bg-[#2DAB80] selection:text-white relative bg-fixed bg-cover bg-center"
      style={{ backgroundImage: `url(${Bg})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/70 to-white/90 pointer-events-none z-0" />

      {notifikasi.muncul && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md transition-all duration-300">
          <div
            role="alert"
            className={`alert ${notifikasi.tipe === "sukses" ? "alert-success" : "alert-error"} text-sm font-bold tracking-wide shadow-xl`}
          >
            <span>{notifikasi.pesan}</span>
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        <div className="bg-[#294D29] text-white px-6 pt-8 pb-20 rounded-bl-[60px] rounded-br-[60px] shadow-md relative z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/admin/artikel")} className="text-2xl focus:outline-none" aria-label="Kembali">
              <HiChevronLeft />
            </button>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-bold tracking-wide">
                {isEditMode ? "Edit Artikel" : "Tulis Artikel"}
              </h1>
              <p className="text-xs text-gray-300/90 font-medium">Konten Edukasi Publik</p>
            </div>
          </div>
        </div>

        <div className="px-8 -mt-10 relative z-20 flex-1 w-full">
          <form onSubmit={handleSubmit} className="bg-white rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] px-5 py-6 space-y-6">
            <div className="bg-[#EAEFEA]/80 border-2 border-[#315631a0] rounded-2xl p-4 flex gap-3 items-start">
              <FiInfo className="text-[#294D29] text-lg mt-0.5 shrink-0" />
              <p className="text-[#435343] text-xs font-semibold leading-relaxed">
                Artikel berstatus <span className="font-bold text-[#294D29]">Draft</span> cuma keliatan
                di panel admin ini. Ganti ke <span className="font-bold text-[#294D29]">Published</span>{" "}
                supaya tampil di halaman katalog publik.
              </p>
            </div>

            {/* GAMBAR SAMPUL */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                  Gambar Sampul
                </label>
                <span className="bg-gray-200/60 text-gray-400 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md">
                  OPSIONAL
                </span>
              </div>

              {previewGambar ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200 group">
                  <img src={previewGambar} alt="Preview gambar artikel" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={handleHapusGambar}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white rounded-full p-1.5 transition-colors"
                    aria-label="Hapus gambar"
                  >
                    <FiX />
                  </button>
                </div>
              ) : (
                <label className="w-full h-40 rounded-xl border-2 border-dashed border-gray-300 bg-[#F9FBF9] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#294D29] hover:bg-[#EAEFEA]/50 transition-all">
                  <FiImage className="text-3xl text-gray-400" />
                  <span className="text-xs font-semibold text-gray-500">Klik untuk pilih gambar (JPG/PNG, maks 2MB)</span>
                  <input type="file" accept="image/*" onChange={handleGambarChange} className="hidden" />
                </label>
              )}
            </div>

            {/* JUDUL */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Judul Artikel <span className="text-[#F9303B]">*</span>
              </label>
              <input
                type="text"
                name="judul"
                value={formData.judul}
                onChange={handleChange}
                placeholder="Contoh: 5 Tips Merawat Bibit Sawit di Musim Kemarau"
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all"
                required
              />
            </div>

            {/* KATEGORI */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                  Kategori
                </label>
                <span className="bg-gray-200/60 text-gray-400 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md">
                  OPSIONAL
                </span>
              </div>
              <input
                type="text"
                name="kategori"
                value={formData.kategori}
                onChange={handleChange}
                placeholder="Contoh: Perawatan, Panen, Tips Budidaya"
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all"
              />
            </div>

            {/* RINGKASAN */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                  Ringkasan Singkat
                </label>
                <span className="bg-gray-200/60 text-gray-400 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md">
                  OPSIONAL
                </span>
              </div>
              <textarea
                rows="2"
                name="ringkasan"
                value={formData.ringkasan}
                onChange={handleChange}
                placeholder="Cuplikan singkat yang tampil di kartu katalog. Kosongin aja kalau mau di-generate otomatis dari isi artikel."
                maxLength={255}
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all resize-none"
              />
            </div>

            {/* KONTEN */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Isi Artikel <span className="text-[#F9303B]">*</span>
              </label>
              <textarea
                rows="10"
                name="konten"
                value={formData.konten}
                onChange={handleChange}
                placeholder="Tulis isi artikel lengkap di sini..."
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all resize-none"
                required
              />
            </div>

            {/* STATUS */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Status Publikasi <span className="text-[#F9303B]">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["Draft", "Published"].map((opsi) => (
                  <button
                    key={opsi}
                    type="button"
                    onClick={() => setFormData({ ...formData, status: opsi })}
                    className={`py-3 rounded-xl text-sm font-bold border-2 transition-all cursor-pointer ${
                      formData.status === opsi
                        ? "bg-[#294D29] border-[#294D29] text-white"
                        : "bg-[#F9FBF9] border-gray-200 text-gray-500 hover:border-[#294D29]/40"
                    }`}
                  >
                    {opsi}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`w-full ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#435343] hover:bg-[#294D29]"} text-white text-sm font-bold py-4 rounded-xl shadow-md transition-all focus:outline-none tracking-wide cursor-pointer`}
              >
                {loading ? "Sedang Menyimpan..." : isEditMode ? "Perbarui Artikel" : "Simpan Artikel"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}