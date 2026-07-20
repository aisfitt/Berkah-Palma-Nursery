import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { HiChevronLeft } from "react-icons/hi2";
import { FiInfo, FiImage, FiX } from "react-icons/fi";
import Bg from "../../../public/img/foto_bibit_sawit_1.png";
import api from "../../api/axios";

export default function InputBibit() {
  const navigate = useNavigate();
  const location = useLocation();

  // Kalau datang dari tombol Edit di ManajemenBibit.jsx, data lama dikirim lewat location.state
  const editData = location.state?.editData || null;
  const isEditMode = Boolean(editData);

  // URL foto lama (kalau mode edit dan varietasnya sudah punya foto)
  const fotoLamaUrl = editData?.foto
    ? `http://127.0.0.1:8000/storage/${editData.foto}`
    : null;

  const [formData, setFormData] = useState({
    nama_varietas: editData?.nama_varietas || "",
    umur_bulan: editData?.umur_bulan ?? "",
    deskripsi: editData?.deskripsi || "",
    harga: editData?.harga ?? "",
  });

  // State khusus buat file foto: file aslinya (dikirim ke server) + url preview (ditampilin di UI)
  const [fotoFile, setFotoFile] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(fotoLamaUrl);

  const [loading, setLoading] = useState(false);

  // STATE UNTUK NOTIFIKASI TEMPORER (SISTEM ELEGAN)
  const [notifikasi, setNotifikasi] = useState({
    muncul: false,
    pesan: "",
    tipe: "sukses",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Dipanggil saat user pilih file foto baru
  const handleFotoChange = (e) => {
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

    setFotoFile(file);
    setPreviewFoto(URL.createObjectURL(file)); // preview lokal sebelum di-upload
  };

  const handleHapusFoto = () => {
    setFotoFile(null);
    setPreviewFoto(null);
  };

  // HANDLER SIMPAN DATA
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.nama_varietas ||
      !formData.umur_bulan ||
      !formData.harga
    ) {
      setNotifikasi({
        muncul: true,
        pesan: "Mohon lengkapi seluruh kolom wajib (*), bos!",
        tipe: "gagal",
      });
      return;
    }

    try {
      setLoading(true);

      // Pakai FormData karena ada kemungkinan kirim file gambar
      const formDataKirim = new FormData();
      formDataKirim.append("nama_varietas", formData.nama_varietas);
      formDataKirim.append("umur_bulan", parseInt(formData.umur_bulan));
      formDataKirim.append("deskripsi", formData.deskripsi || "");
      formDataKirim.append("harga", parseInt(formData.harga));
      if (fotoFile) {
        formDataKirim.append("foto", fotoFile);
      }

      let hasil;
      if (isEditMode) {
        // PUT asli tidak bisa membawa multipart/form-data dengan rapi di PHP,
        // jadi dikirim sebagai POST + _method=PUT (trik method-spoofing bawaan Laravel).
        formDataKirim.append("_method", "PUT");
        const res = await api.post(`/bibit/${editData.id_varietas}`, formDataKirim, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        hasil = res.data;
      } else {
        const res = await api.post("/bibit", formDataKirim, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        hasil = res.data;
      }

      if (hasil.success) {
        setNotifikasi({
          muncul: true,
          pesan: isEditMode
            ? "Varietas berhasil diperbarui!"
            : "Varietas baru berhasil ditambahkan!",
          tipe: "sukses",
        });

        if (!isEditMode) {
          setFormData({
            nama_varietas: "",
            umur_bulan: "",
            deskripsi: "",
            harga: "",
          });
          setFotoFile(null);
          setPreviewFoto(null);
        }

        setTimeout(() => {
          navigate("/admin/bibit");
        }, 2500);
      } else {
        setNotifikasi({
          muncul: true,
          pesan: hasil.message || "Gagal menyimpan data ke database.",
          tipe: "gagal",
        });
      }
    } catch (error) {
      console.error(error);
      setNotifikasi({
        muncul: true,
        pesan:
          error.response?.data?.message ||
          "Koneksi gagal! Pastikan server backend Laravel Anda menyala.",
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
          {notifikasi.tipe === "sukses" ? (
            <div role="alert" className="alert alert-success text-sm font-bold tracking-wide shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{notifikasi.pesan}</span>
            </div>
          ) : (
            <div role="alert" className="alert alert-error text-sm font-bold tracking-wide shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{notifikasi.pesan}</span>
            </div>
          )}
        </div>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* HEADER HIJAU ASIMETRIS */}
        <div className="bg-[#294D29] text-white px-6 pt-8 pb-20 rounded-bl-[60px] rounded-br-[60px] shadow-md relative z-10">
          <div className="flex items-center gap-3">
          
            {/* Tombol kembali ke halaman Manajemen Bibit */}
            <button
              onClick={() => navigate("/admin/bibit")}
              className=" cursor-pointer text-2xl focus:outline-none"
              aria-label="Kembali"
            >
              <HiChevronLeft />
            </button>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-bold tracking-wide">
                {isEditMode ? "Edit Varietas" : "Input Varietas"}
              </h1>
              <p className="text-xs text-gray-300/90 font-medium">
                Master Data Varietas
              </p>
            </div>
          </div>
        </div>

        <div className="px-8 -mt-10 relative z-20 flex-1 w-full">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] px-5 py-6 space-y-6"
          >
            {/* BOX INFO */}
            <div className="bg-[#EAEFEA]/80 border-2 border-[#315631a0] rounded-2xl p-4 flex gap-3 items-start">
              <FiInfo className="text-[#294D29] text-lg mt-0.5 shrink-0" />
              <p className="text-[#435343] text-xs font-semibold leading-relaxed">
                {isEditMode ? (
                  <>
                    Perbarui karakteristik varietas ini. Untuk mengubah jumlah
                    stok fisik, gunakan menu{" "}
                    <span className="font-bold text-[#294D29]">Manajemen Stok</span>.
                  </>
                ) : (
                  <>
                    Form ini digunakan untuk mendaftarkan jenis varietas baru. Untuk
                    penambahan stok bibit, gunakan menu{" "}
                    <span className="font-bold text-[#294D29]">Manajemen Stok</span>.
                  </>
                )}
              </p>
            </div>

            {/* INPUT FOTO VARIETAS */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                  Foto Bibit
                </label>
                <span className="bg-gray-200/60 text-gray-400 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md">
                  OPSIONAL
                </span>
              </div>

              {previewFoto ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200 group">
                  <img src={previewFoto} alt="Preview foto varietas" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={handleHapusFoto}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white rounded-full p-1.5 transition-colors"
                    aria-label="Hapus foto"
                  >
                    <FiX />
                  </button>
                </div>
              ) : (
                <label className="w-full h-40 rounded-xl border-2 border-dashed border-gray-300 bg-[#F9FBF9] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#294D29] hover:bg-[#EAEFEA]/50 transition-all">
                  <FiImage className="text-3xl text-gray-400" />
                  <span className="text-xs font-semibold text-gray-500">Klik untuk pilih foto (JPG/PNG, maks 2MB)</span>
                  <input type="file" accept="image/*" onChange={handleFotoChange} className="hidden" />
                </label>
              )}
            </div>

            {/* INPUT 1: Nama Varietas */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Nama Varietas <span className="text-[#F9303B]">*</span>
              </label>
              <input
                type="text"
                name="nama_varietas"
                value={formData.nama_varietas}
                onChange={handleChange}
                placeholder="Contoh: PPKS Simalungun"
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all"
                required
              />
            </div>

            {/* INPUT 2: Umur Bibit */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Umur Bibit <span className="text-[#F9303B]">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  name="umur_bulan"
                  value={formData.umur_bulan}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl pl-4 pr-20 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all"
                  required
                />
                <span className="absolute right-3 bg-gray-100 text-gray-400 text-[10px] font-extrabold tracking-wider uppercase px-3 py-1.5 rounded-lg border border-gray-200/50 pointer-events-none">
                  BULAN
                </span>
              </div>
            </div>

            {/* INPUT 3: Harga per Pokok */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                Harga per Pokok <span className="text-[#F9303B]">*</span>
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-gray-400 text-sm font-semibold pointer-events-none">
                  Rp
                </span>
                <input
                  type="number"
                  name="harga"
                  value={formData.harga}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl pl-11 pr-20 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all"
                  required
                />
                <span className="absolute right-3 bg-gray-100 text-gray-400 text-[10px] font-extrabold tracking-wider uppercase px-3 py-1.5 rounded-lg border border-gray-200/50 pointer-events-none">
                  / POKOK
                </span>
              </div>
            </div>

            {/* INPUT 4: Deskripsi Tambahan */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-600 tracking-wide block font-poppins">
                  Deskripsi Tambahan
                </label>
                <span className="bg-gray-200/60 text-gray-400 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md">
                  OPSIONAL
                </span>
              </div>
              <textarea
                rows="4"
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleChange}
                placeholder="Tuliskan keunggulan atau karakteristik varietas di sini..."
                className="w-full bg-[#F9FBF9] border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-slate-700 font-poppins placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:bg-white transition-all resize-none"
              />
            </div>

            {/* BUTTON SUBMIT */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`w-full ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#435343] hover:bg-[#294D29]"} text-white text-sm font-bold py-4 rounded-xl shadow-md transition-all focus:outline-none tracking-wide cursor-pointer`}
              >
                {loading
                  ? "Sedang Menyimpan Data..."
                  : isEditMode
                    ? "Perbarui Varietas"
                    : "Simpan Varietas"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
