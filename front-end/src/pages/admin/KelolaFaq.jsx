import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiHelpCircle } from 'react-icons/fi';
import bgHero from '../../assets/foto_bibit_sawit.png';
import Header from '../../components/Header';
import axios from 'axios';

// Gunakan satu konstanta API agar lebih mudah kalau dipindah ke hosting (production)
const API_BASE = "http://127.0.0.1:8000/api";

export default function KelolaFaq() {
  const [faqList, setFaqList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ pertanyaan: '', jawaban: '' });
  const [saving, setSaving] = useState(false);

  const fetchFaq = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_BASE}/faq`);
      
      if (response.data && response.data.success) {
        setFaqList(Array.isArray(response.data.data) ? response.data.data : []);
      } else {
        setFaqList(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Gagal ambil data FAQ:', err);
      setError('Koneksi ke backend Laravel gagal atau terjadi error di server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaq();
  }, []);

  const bukaTambah = () => {
    setEditId(null);
    setForm({ pertanyaan: '', jawaban: '' });
    setModalOpen(true);
  };

  const bukaEdit = (faq) => {
    setEditId(faq.id_faq);
    setForm({ pertanyaan: faq.pertanyaan, jawaban: faq.jawaban });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pertanyaan.trim() || !form.jawaban.trim()) return;

    try {
      setSaving(true);
      if (editId) {
        await axios.put(`${API_BASE}/faq/${editId}`, form);
      } else {
        await axios.post(`${API_BASE}/faq`, form);
      }
      setModalOpen(false);
      fetchFaq();
    } catch (err) {
      console.error('Gagal menyimpan FAQ:', err);
      alert('Gagal menyimpan FAQ. Cek log console atau periksa kecocokan kolom database.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const response = await axios.patch(`${API_BASE}/faq/toggle/${id}`);
      if (response.data && response.data.success) {
        setFaqList((prev) =>
          prev.map((f) => (f.id_faq === id ? { ...f, status: response.data.data.status } : f))
        );
      }
    } catch (err) {
      console.error('Gagal ubah status FAQ:', err);
      alert('Gagal mengubah status FAQ.');
    }
  };

  const handleDelete = async (id, pertanyaan) => {
    if (!window.confirm(`Hapus FAQ "${pertanyaan}"?`)) return;
    try {
      await axios.delete(`${API_BASE}/faq/${id}`);
      fetchFaq();
    } catch (err) {
      console.error('Gagal menghapus FAQ:', err);
      alert('Gagal menghapus data FAQ.');
    }
  };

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
                'linear-gradient(180deg, rgba(68,96,68,.72) 0%, rgba(68,96,68,.46) 3%, rgba(255,255,255,.62) 54%, rgba(255,255,255,1) 120%)',
            }}
          />
        </div>
      </div>

      <div className="relative font-sans selection:bg-[#5B7F52] selection:text-white pb-10">
        {/* HEADER HALAMAN */}
        <div className="bg-[#294D29] rounded-bl-[2.5rem] px-6 pt-5 pb-5 text-white shadow-xl">
          <div className="max-w-3xl mx-auto flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-wide">Kelola</h1>
              <h2 className="text-3xl font-bold tracking-wide mt-1">FAQ</h2>
              <p className="text-[12px] md:text-sm text-emerald-100/70 mt-3 font-normal">
                Pertanyaan yang tampil di halaman katalog customer
              </p>
            </div>
            <button
              onClick={bukaTambah}
              className="bg-[#8ec28b] hover:bg-[#7ab077] active:scale-95 text-[#1e3223] font-bold text-xs sm:text-sm py-2.5 px-5 rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
            >
              <FiPlus /> Tambah
            </button>
          </div>
        </div>

        {/* LIST FAQ */}
        <div className="px-5 mt-8 max-w-3xl mx-auto space-y-5">
          {loading && (
            <div className="bg-white/80 rounded-2xl p-6 text-center text-gray-600 font-medium shadow-sm">
              Sedang mengambil data FAQ...
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 rounded-2xl p-6 text-center font-medium shadow-sm border border-red-200">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">
              {faqList.length === 0 ? (
                <div className="bg-white/90 rounded-2xl p-10 text-center text-gray-500 font-medium shadow-md flex flex-col items-center gap-2">
                  <FiHelpCircle className="text-3xl text-gray-300" />
                  Belum ada FAQ. Klik "Tambah" untuk membuat yang pertama.
                </div>
              ) : (
                faqList.map((faq) => (
                  <div
                    key={faq.id_faq}
                    className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-md border border-white/40 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[#020202] font-extrabold text-base leading-snug">{faq.pertanyaan}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed mt-1">{faq.jawaban}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => bukaEdit(faq)}
                          className="w-9 h-9 flex items-center justify-center bg-gray-50 rounded-xl text-gray-400 hover:bg-emerald-50 hover:text-[#294D29] transition-all cursor-pointer"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDelete(faq.id_faq, faq.pertanyaan)}
                          className="w-9 h-9 flex items-center justify-center bg-gray-50 rounded-xl text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div onClick={() => handleToggle(faq.id_faq)} className="flex items-center gap-2.5 cursor-pointer">
                        {/* PERBAIKAN CLASS TAILWIND PADA TOGGLE BUTTON (w-11, h-6, dll) */}
                        <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-all ${faq.status ? 'bg-[#294D29]' : 'bg-gray-300'}`}>
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${faq.status ? 'translate-x-5' : 'translate-x-0'}`} />
                        </div>
                        <span className={`text-[12px] font-bold ${faq.status ? 'text-[#294D29]' : 'text-gray-400'}`}>
                          {faq.status ? 'Tampil di katalog' : 'Disembunyikan'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH/EDIT */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-black text-[#020202]">
                {editId ? 'Edit FAQ' : 'Tambah FAQ'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <FiX className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-[#020202] block">Pertanyaan</label>
                <input
                  type="text"
                  value={form.pertanyaan}
                  onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })}
                  placeholder="Contoh: Berapa lama pengiriman bibit?"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-[#020202] block">Jawaban</label>
                <textarea
                  value={form.jawaban}
                  onChange={(e) => setForm({ ...form, jawaban: e.target.value })}
                  placeholder="Tulis jawaban lengkapnya di sini..."
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#294D29] focus:ring-4 focus:ring-[#294D29]/10 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-slate-500 hover:text-slate-800 text-sm font-bold px-4 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-all cursor-pointer ${
                    saving ? 'bg-gray-400' : 'bg-[#294D29] hover:bg-[#1f3a1f]'
                  }`}
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}