import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AiOutlineArrowLeft, AiOutlineClose } from 'react-icons/ai';
import jsPDF from 'jspdf';
import api from '../../api/axios';
import { generateNotaPdf } from '../../utils/generateNotaPdf';

export default function FormPemesanan() {
  const location = useLocation();
  const navigate = useNavigate();
  const produk = location.state?.produk;

  // Fallback ke 0 kalau harga belum diisi admin untuk varietas ini (bukan berarti
  // fitur belum ada — kolom `harga` di DB sudah ada dan sudah dikirim backend).
  const hargaSatuan = produk?.harga || 0;

  const [formData, setFormData] = useState({ nama: '', noHp: '', alamat: '' });
  const [jumlahBibit, setJumlahBibit] = useState(50);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [nomorPesanan, setNomorPesanan] = useState(null);

  // Bukti transfer DP — wajib diupload sebelum pesanan bisa dikirim
  const [buktiTransfer, setBuktiTransfer] = useState(null);
  const [buktiPreview, setBuktiPreview] = useState(null);

  const totalHarga = jumlahBibit * hargaSatuan;
  const PERSEN_DP = 0.3;
  const nominalDp = Math.ceil(totalHarga * PERSEN_DP);
  const sisaBayar = totalHarga - nominalDp; // baru

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setBuktiTransfer(null);
      setBuktiPreview(null);
      return;
    }

    const tipeDiizinkan = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!tipeDiizinkan.includes(file.type)) {
      setErrorMsg('Format file harus JPG, PNG, atau PDF.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 5MB.');
      e.target.value = '';
      return;
    }

    setErrorMsg('');
    setBuktiTransfer(file);
    setBuktiPreview(file.type === 'application/pdf' ? null : URL.createObjectURL(file));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDownloadPDF = (nomor) => {
  return generateNotaPdf({
    nomor,
    formData,
    produk,
    jumlahBibit,
    hargaSatuan,
    totalHarga,
    nominalDp,
    sisaBayar,
  });
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!buktiTransfer) {
      setErrorMsg('Upload bukti transfer DP dulu ya sebelum pesan.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('nama_pelanggan', formData.nama);
      payload.append('no_hp', formData.noHp);
      payload.append('alamat', formData.alamat);
      payload.append('id_varietas', produk.id);
      payload.append('jumlah', jumlahBibit);
      payload.append('bukti_transfer', buktiTransfer);

      // Jangan set Content-Type manual — biarkan browser/axios yang nentuin
      // boundary multipart-nya sendiri.
      const { data } = await api.post('/pesanan', payload);

      setNomorPesanan(data.nomor_pesanan);
      handleDownloadPDF(data.nomor_pesanan); // otomatis download begitu berhasil
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
        'Tidak bisa terhubung ke server. Pastikan backend Laravel aktif.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!produk) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 p-6 text-center">
        <p className="text-gray-600">Data produk tidak ditemukan. Silakan pilih produk dari katalog.</p>
        <button onClick={() => navigate('/customer')} className="bg-[#294D29] text-white px-6 py-3 rounded-full text-sm font-bold">
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 flex items-center justify-center relative selection:bg-[#2DAB80] selection:text-white">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">

        <div className="bg-[#294D29] px-6 py-4 flex items-center gap-3 text-white">
          <button onClick={() => navigate(-1)} className="text-white/80 hover:text-white">
            <AiOutlineArrowLeft size={20} />
          </button>
          <h3 className="font-bold text-lg">Form Pemesanan Bibit</h3>
        </div>

        <div className="flex items-center gap-4 p-6 bg-gray-50 border-b border-gray-100">
          <img
            src={produk.gambar?.[0] || "https://via.placeholder.com/80"}
            alt={produk.nama}
            className="w-20 h-20 object-cover rounded-xl shadow-sm"
          />
          <div>
            <h4 className="font-extrabold text-[#294D29] text-lg leading-tight line-clamp-1">{produk.nama}</h4>
            <p className="text-xs text-gray-500 mt-1 font-medium">{produk.umur}</p>
            <p className="font-bold text-[#C5A830] mt-1">
              {hargaSatuan > 0 ? (
                <>Rp {hargaSatuan.toLocaleString("id-ID")} <span className="text-xs text-gray-400 font-normal">/ pokok</span></>
              ) : (
                <span className="text-sm">Hubungi kami untuk info harga</span>
              )}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text" name="nama" required autoComplete="off"
              placeholder="Masukkan nama lengkap Anda"
              value={formData.nama} onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50 transition-shadow"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Nomor WhatsApp / HP <span className="text-red-500">*</span>
            </label>
            <input
              type="tel" name="noHp" required autoComplete="off"
              placeholder="Contoh: 081234567890"
              value={formData.noHp} onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50 transition-shadow"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Jumlah Bibit (Pokok) <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setJumlahBibit((p) => Math.max(1, p - 1))} className="w-12 h-12 bg-gray-100 text-gray-800 rounded-xl font-bold text-xl hover:bg-gray-200 transition-colors">−</button>
              <input
                type="number" min="1"
                value={jumlahBibit}
                onChange={(e) => setJumlahBibit(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-gray-50 h-12 rounded-xl border border-gray-200 text-center font-bold text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50"
              />
              <button type="button" onClick={() => setJumlahBibit((p) => p + 1)} className="w-12 h-12 bg-gray-100 text-gray-800 rounded-xl font-bold text-xl hover:bg-gray-200 transition-colors">+</button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Alamat Kirim Lengkap <span className="text-red-500">*</span>
            </label>
            <textarea
              name="alamat" required rows="3" autoComplete="off"
              placeholder="Masukkan alamat lengkap pengiriman beserta kodepos"
              value={formData.alamat} onChange={handleChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50 transition-shadow resize-none"
            ></textarea>
          </div>

          <div className="bg-[#294D29]/5 p-4 rounded-2xl border border-[#294D29]/10 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium text-sm">Estimasi Total:</span>
              {hargaSatuan > 0 ? (
                <span className="font-black text-[#294D29] text-xl">
                  Rp {totalHarga.toLocaleString("id-ID")}
                </span>
              ) : (
                <span className="text-[#C5A830] font-semibold text-sm">
                  Belum tersedia — admin akan menghubungi Anda
                </span>
              )}
            </div>
            {hargaSatuan > 0 && (
              <div className="flex justify-between items-center pt-2 border-t border-[#294D29]/10">
                <span className="text-gray-600 font-medium text-sm">DP Minimal (30%):</span>
                <span className="font-black text-[#C5A830] text-lg">
                  Rp {nominalDp.toLocaleString("id-ID")}
                </span>
              </div>
            )}
            {hargaSatuan > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-xs">Sisa Dibayar Nanti:</span>
                <span className="font-bold text-gray-700 text-sm">
                  Rp {sisaBayar.toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>

          {hargaSatuan > 0 && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">
                Bukti Transfer DP <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Transfer minimal <span className="font-bold">Rp {nominalDp.toLocaleString("id-ID")}</span> ke rekening kami,
                lalu upload bukti transfernya di sini. Pesanan diproses setelah DP diverifikasi admin.
              </p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                required
                onChange={handleFileChange}
                className="w-full text-sm text-gray-600 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#294D29] file:text-white hover:file:bg-[#1f3a1f] file:cursor-pointer border border-gray-200 rounded-xl bg-white cursor-pointer"
              />
              {buktiPreview && (
                <img
                  src={buktiPreview}
                  alt="Preview bukti transfer"
                  className="mt-3 w-full max-h-48 object-contain rounded-xl border border-gray-200"
                />
              )}
              {buktiTransfer && !buktiPreview && (
                <p className="mt-2 text-xs font-bold text-[#294D29]">📄 {buktiTransfer.name}</p>
              )}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#294D29] hover:bg-[#1f3a1f] text-white py-3.5 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Memproses...' : 'Pesan Sekarang'}
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-3">
              Dengan memesan, Anda menyetujui syarat & ketentuan kami.
            </p>
          </div>
        </form>
      </div>

      {/* Jendela konfirmasi setelah berhasil pesan */}
      {nomorPesanan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm text-center space-y-5 shadow-2xl relative">
            <button onClick={() => navigate('/customer')} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
              <AiOutlineClose size={22} />
            </button>

            <div className="w-16 h-16 bg-[#2DAB80]/10 rounded-full flex items-center justify-center mx-auto text-3xl">✅</div>

            <h3 className="font-bold text-xl text-[#294D29]">Pesanan Berhasil Dibuat!</h3>
            <p className="text-sm text-gray-500">PDF rincian pesanan sudah otomatis terunduh.</p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl py-4">
              <span className="block text-xs text-gray-400 mb-1">Nomor Pesanan</span>
              <span className="font-black text-2xl text-[#294D29] tracking-wider">{nomorPesanan}</span>
            </div>

            <button
              onClick={() => handleDownloadPDF(nomorPesanan)}
              className="w-full bg-[#2DAB80] hover:bg-[#238c68] text-white py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer"
            >
              Download Ulang PDF
            </button>

            <button onClick={() => navigate('/customer')} className="w-full text-gray-500 text-sm font-medium hover:text-[#294D29] cursor-pointer transition-colors">
              Kembali ke Katalog
            </button>
          </div>
        </div>
      )}
    </div>
  );
}