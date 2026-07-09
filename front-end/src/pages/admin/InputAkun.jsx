import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { HiChevronLeft } from 'react-icons/hi2';
import { FiEye, FiEyeOff, FiInfo, FiCheckCircle, FiUser, FiAtSign, FiShield, FiLock } from 'react-icons/fi';
import Bg from '../../../public/img/foto_bibit_sawit_1.png';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/staf';

export default function InputAkun() {
  const navigate = useNavigate();
  const { id } = useParams(); // ada isinya kalau dibuka lewat /admin/akun/form-edit/:id
  const isEditMode = Boolean(id);

  // FORM DATA STATE — key disamakan persis dengan kolom tabel tb_staf
  const [formData, setFormData] = useState({
    nama_staf: '',
    username: '',
    email: '',
    role: '', // 'Admin' atau 'Karyawan'
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditMode);

  // STATE NOTIFIKASI TOAST
  const [notifikasi, setNotifikasi] = useState({
    muncul: false,
    pesan: '',
    tipe: 'sukses',
  });

  // MODE EDIT: ambil data staf yang sudah ada, isi form otomatis
  useEffect(() => {
    if (!isEditMode) return;

    const ambilDataStaf = async () => {
      try {
        setLoadingData(true);
        const response = await axios.get(`${API_URL}/${id}`);
        const staf = response.data?.data;

        if (staf) {
          setFormData({
            nama_staf: staf.nama_staf || '',
            username: staf.username || '',
            email: staf.email || '',
            role: staf.role || '',
            password: '', // password lama tidak ditampilkan; kosongkan = tidak diganti
          });
          setIsActive(Boolean(staf.status));
        }
      } catch (error) {
        console.error(error);
        setNotifikasi({
          muncul: true,
          pesan: 'Gagal memuat data staf. Data mungkin sudah dihapus.',
          tipe: 'gagal',
        });
      } finally {
        setLoadingData(false);
      }
    };

    ambilDataStaf();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // HANDLER SIMPAN DATA KE API LARAVEL (mode tambah = POST, mode edit = PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password cuma wajib diisi saat menambah akun baru.
    // Saat mode edit, password boleh dikosongkan (artinya: tidak diganti).
    const kolomWajibKosong =
      !formData.nama_staf || !formData.username || !formData.email || !formData.role ||
      (!isEditMode && !formData.password);

    if (kolomWajibKosong) {
      setNotifikasi({
        muncul: true,
        pesan: 'Mohon lengkapi seluruh kolom wajib (*), bos!',
        tipe: 'gagal',
      });
      return;
    }

    try {
      setLoading(true);

      const payload = {
        nama_staf: formData.nama_staf,
        username: formData.username.toLowerCase().replace(/\s+/g, ''),
        email: formData.email.toLowerCase().trim(),
        role: formData.role,
        status: isActive,
      };

      // Password cuma disertakan kalau memang diisi — biar tidak menimpa
      // password lama dengan string kosong saat mode edit.
      if (formData.password) {
        payload.password = formData.password;
      }

      const response = isEditMode
        ? await axios.put(`${API_URL}/${id}`, payload)
        : await axios.post(API_URL, payload);

      if (response.status === 201 || response.status === 200) {
        setNotifikasi({
          muncul: true,
          pesan: isEditMode
            ? 'Mantap! Data staf berhasil diperbarui.'
            : 'Mantap! Akun staf baru berhasil disimpan dan siap operasional.',
          tipe: 'sukses',
        });

        if (!isEditMode) {
          setFormData({ nama_staf: '', username: '', email: '', role: '', password: '' });
          setIsActive(true);
        }

        setTimeout(() => {
          navigate('/admin/akun');
        }, 2000);
      }
    } catch (error) {
      console.error(error);
      let pesanError = 'Koneksi gagal! Pastikan server backend Laravel Anda menyala.';

      if (error.response?.status === 422) {
        const errors = error.response.data?.errors;
        if (errors?.username) pesanError = 'Username sudah terdaftar, gunakan yang lain.';
        else if (errors?.email) pesanError = 'Email sudah terdaftar, gunakan yang lain.';
        else pesanError = 'Data yang diisi belum valid, cek kembali form-nya.';
      } else if (error.response?.status === 500) {
        pesanError = 'Server gagal memproses data. Coba lagi beberapa saat.';
      }

      setNotifikasi({
        muncul: true,
        pesan: pesanError,
        tipe: 'gagal',
      });
    } finally {
      setLoading(false);
    }
  };

  // Class input dipakai berulang — dibikin satu variabel biar konsisten & gampang diubah
  const inputBaseClass =
    'autofill-fix w-full bg-white/90 border border-gray-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-[#020202] placeholder:text-gray-300 focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10 focus:bg-white transition-all shadow-sm';

  return (
    <div
      className="min-h-screen pb-10 font-sans selection:bg-[#2DAB80] selection:text-white relative bg-fixed bg-cover bg-center"
      style={{ backgroundImage: `url(${Bg})` }}
    >
      {/* Fix bawaan browser: autofill nggak lagi bikin field abu-abu/biru */}
      <style>{`
        input.autofill-fix:-webkit-autofill,
        input.autofill-fix:-webkit-autofill:hover,
        input.autofill-fix:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
          -webkit-text-fill-color: #020202 !important;
          caret-color: #020202;
        }
      `}</style>

      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/95 to-white/98 pointer-events-none z-0" />

      {/* TOAST NOTIFIKASI — slide + fade, lebih halus dari animate-bounce */}
      {notifikasi.muncul && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[99] w-[90%] max-w-md animate-[slideDown_0.3s_ease-out]">
          <style>{`
            @keyframes slideDown {
              from { opacity: 0; transform: translate(-50%, -12px); }
              to { opacity: 1; transform: translate(-50%, 0); }
            }
          `}</style>
          <div
            className={`shadow-xl rounded-2xl p-4 flex gap-3 items-center border ${
              notifikasi.tipe === 'sukses'
                ? 'bg-[#E6F4EA] border-green-200 text-[#137333]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {notifikasi.tipe === 'sukses' ? (
              <FiCheckCircle className="text-xl shrink-0" />
            ) : (
              <FiInfo className="text-xl shrink-0" />
            )}
            <p className="text-xs font-bold tracking-wide leading-tight">{notifikasi.pesan}</p>
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">

        {/* Header */}
        <div className="bg-[#294D29] text-white px-4 py-5 flex items-center gap-3 shadow-md sticky top-0 z-50">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-2xl focus:outline-none cursor-pointer hover:bg-white/10 p-1.5 rounded-full transition-all active:scale-90"
            aria-label="Kembali"
          >
            <HiChevronLeft />
          </button>
          <span className="text-lg font-bold tracking-wide">
            {isEditMode ? 'Edit Akun Staf' : 'Input Akun Staf'}
          </span>
        </div>

        {loadingData ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <span className="w-8 h-8 border-4 border-[#294D29]/30 border-t-[#294D29] rounded-full animate-spin" />
              <p className="text-sm text-gray-500 font-medium">Memuat data staf...</p>
            </div>
          </div>
        ) : (
        /* FORM — dibungkus card biar lebih rapi & ada jarak dari header */
        <form onSubmit={handleSubmit} className="flex-1 px-5 sm:px-6 pt-6 pb-10">
          <div className="max-w-xl mx-auto bg-white/80 backdrop-blur-sm rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-white p-6 sm:p-8 space-y-8">

            {/* Data Profile */}
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#020202] tracking-tight">Data Profile</h2>
                <p className="text-[#747474] text-xs font-medium mt-1 leading-relaxed">
                  {isEditMode
                    ? 'Perbarui data staf di bawah ini.'
                    : 'Lengkapi form di bawah untuk menambahkan staf baru ke sistem.'}
                </p>
              </div>

              {/* Nama Lengkap */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#020202] tracking-wide block">
                  Nama Lengkap <span className="text-[#F9303B]">*</span>
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type="text"
                    name="nama_staf"
                    value={formData.nama_staf}
                    onChange={handleChange}
                    placeholder="Masukkan nama..."
                    className={inputBaseClass}
                    required
                  />
                </div>
              </div>

              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#020202] tracking-wide block">
                  Username <span className="text-[#F9303B]">*</span>
                </label>
                <div className="relative">
                  <FiAtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="budi.karyawan"
                    className={inputBaseClass}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#020202] tracking-wide block">
                  Email <span className="text-[#F9303B]">*</span>
                </label>
                <div className="relative">
                  <FiAtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="budi@berkahpalma.com"
                    className={inputBaseClass}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              {/* Hak Akses */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#020202] tracking-wide block">
                  Hak Akses <span className="text-[#F9303B]">*</span>
                </label>
                <div className="relative">
                  <FiShield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none z-10" />
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={`${inputBaseClass} appearance-none cursor-pointer`}
                    required
                  >
                    <option value="">Pilih akses...</option>
                    <option value="Admin">Admin</option>
                    <option value="Karyawan">Karyawan</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400 text-xs">
                    ▼
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-gray-200/60" />

            {/* Keamanan */}
            <div className="space-y-5">
              <h2 className="text-2xl font-bold
               text-[#020202] tracking-tight">Keamanan</h2>

              {/* Password — wajib saat tambah baru, opsional saat edit (kosongkan = tidak diganti) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold
                 text-[#020202] tracking-wide block">
                  Password {isEditMode ? (
                    <span className="text-[#747474] font-medium normal-case">(kosongkan jika tidak diganti)</span>
                  ) : (
                    <span className="text-[#F9303B]">*</span>
                  )}
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={isEditMode ? 'Biarkan kosong jika tetap' : 'Minimal 6 karakter'}
                    className={`${inputBaseClass} pr-12`}
                    autoComplete="new-password"
                    required={!isEditMode}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600 text-lg focus:outline-none cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {/* Toggle Status */}
              <div className="flex justify-between items-center pt-1 bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3.5">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-[#020202] tracking-wide block">Aktifkan Akun</span>
                  <span className="text-xs font-medium text-[#747474] block">Staf dapat langsung login</span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 ease-in-out focus:outline-none cursor-pointer ${
                    isActive ? 'bg-[#294D29]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ease-in-out ${
                      isActive ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* AREA BUTTONS AKSI */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="text-[#747474]/80 hover:text-[#020202] text-sm font-bold tracking-wide focus:outline-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`text-white text-sm font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all focus:outline-none cursor-pointer flex items-center gap-2 ${
                  loading ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-[#435343] hover:bg-[#294D29] shadow-gray-200 active:scale-[0.98]'
                }`}
              >
                {loading && (
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {loading ? 'Menyimpan...' : isEditMode ? 'Perbarui Data' : 'Simpan Data'}
              </button>
            </div>

          </div>
        </form>
        )}
      </div>
    </div>
  );
}