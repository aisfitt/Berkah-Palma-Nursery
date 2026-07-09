import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertTriangle, FiArrowLeft, FiSave } from 'react-icons/fi';
import Swal from 'sweetalert2'; // <-- Import SweetAlert2
import bgHero from '../../assets/foto_bibit_sawit.png';
import Header from '../../components/Header';
// Menggunakan instance axios yang sudah dikonfigurasi dengan base URL & credentials cookie
import api from '../../api/axios';

export default function LaporAfkir() {
  const navigate = useNavigate();
  const [opsiVarietas, setOpsiVarietas] = useState([]);
  const [stokTerpilih, setStokTerpilih] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [form, setForm] = useState({
    id_varietas: '',
    jumlah_afkir: '',
    keterangan: '',
    id_staf: 1 
  });

  // 1. Fetch opsi varietas menggunakan API Instance agar Cookie ikut terkirim
  useEffect(() => {
    const fetchOpsi = async () => {
      try {
        const res = await api.get('/bibit/opsi-varietas');
        setOpsiVarietas(res.data.data || []); 
      } catch (err) {
        console.error('Gagal mengambil opsi varietas:', err);
      }
    };
    fetchOpsi();
  }, []);

  const handleVarietasChange = (e) => {
    const id = e.target.value;
    setForm({ ...form, id_varietas: id });
    
    const varietas = opsiVarietas.find((v) => String(v.id_varietas) === String(id));
    setStokTerpilih(varietas && varietas.stok ? varietas.stok.jumlah_stok : null);
  };

  // 2. Submit laporan afkir menggunakan API Instance
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.id_varietas || !form.jumlah_afkir || !form.keterangan.trim()) {
      Swal.fire({
        title: 'Perhatian!',
        text: 'Semua data formulir wajib diisi!',
        icon: 'warning',
        confirmButtonColor: '#294D29',
        customClass: { popup: 'rounded-[20px]' }
      });
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/bibit/lapor-afkir', form);
      
      if (res.data.success) {
        Swal.fire({
          title: 'Laporan Dikirim!',
          text: res.data.message || 'Laporan bibit afkir berhasil dicatat dan stok diperbarui.',
          icon: 'success',
          confirmButtonColor: '#294D29',
          timer: 2500,
          customClass: { popup: 'rounded-[20px]' }
        });
        navigate('/karyawan/dashboard');
      }
    } catch (err) {
      console.error('Detail Error:', err);
      // Menangkap pesan error spesifik dari Laravel (Misal: Stok tidak cukup)
      const errorMsg = err.response?.data?.message || 'Gagal memproses laporan afkir.';
      
      Swal.fire({
        title: 'Gagal Memproses!',
        text: errorMsg,
        icon: 'error',
        confirmButtonColor: '#294D29',
        customClass: { popup: 'rounded-[20px]' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 flex flex-col min-h-screen">
            <Header />
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgHero})` }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(68,96,68,.72) 0%, rgba(68,96,68,.46) 3%, rgba(255,255,255,.62) 54%, rgba(255,255,255,1) 120%)' }} />
        </div>
      </div>

      <div className="relative max-w-xl mx-auto px-4 mt-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-bold text-[#294D29] hover:underline mb-4 cursor-pointer">
          <FiArrowLeft /> Kembali ke Dashboard
        </button>

        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-white p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center text-xl shadow-sm">
              <FiAlertTriangle />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800">Form Lapor Bibit Afkir</h1>
              <p className="text-xs text-slate-500 font-semibold">Kurangi stok bibit mati atau rusak dari sistem</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* --- PILIH VARIETAS --- */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-800 block">Pilih Varietas Bibit</label>
              <select
                value={form.id_varietas}
                onChange={handleVarietasChange}
                className="w-full border-2 border-slate-300 bg-white rounded-xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10 transition-colors shadow-sm cursor-pointer"
                required
              >
                <option value="" className="text-slate-400 font-medium">-- Pilih Varietas --</option>
                {opsiVarietas.map((v) => (
                  <option key={v.id_varietas} value={v.id_varietas} className="text-slate-900 font-bold bg-white ">
                    {v.nama_varietas}
                  </option>
                ))}
              </select>
              {stokTerpilih !== null && (
                <p className="text-[12px] font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg inline-block mt-1 border border-emerald-200">
                  Stok saat ini: <span className="underline font-black">{stokTerpilih} pokok</span>
                </p>
              )}
            </div>

            {/* --- JUMLAH POKOK --- */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-800 block">Jumlah Pokok Afkir</label>
              <input
                type="number"
                min="1"
                value={form.jumlah_afkir}
                onChange={(e) => setForm({ ...form, jumlah_afkir: e.target.value })}
                placeholder="Masukkan jumlah angka (contoh: 10)"
                className="w-full border-2 border-slate-300 bg-white rounded-xl px-4 py-3 text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10 transition-colors shadow-sm"
                required
              />
            </div>

            {/* --- KETERANGAN KERUSAKAN --- */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-800 block">Keterangan Kerusakan</label>
              <textarea
                value={form.keterangan}
                onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                placeholder="Tuliskan alasan kerusakan (misal: Batang patah terinjak atau daun menguning terserang hama)"
                rows={4}
                className="w-full border-2 border-slate-300 bg-white rounded-xl px-4 py-3 text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10 transition-colors shadow-sm resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full mt-2 text-white text-sm font-bold py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                loading ? 'bg-gray-400' : 'bg-[#294D29] hover:bg-[#1d361d] active:scale-95'
              }`}
            >
              <FiSave /> {loading ? 'Memproses...' : 'Kirim Laporan Afkir'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
