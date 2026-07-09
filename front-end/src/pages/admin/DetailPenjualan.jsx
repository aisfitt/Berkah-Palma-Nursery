import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiChevronLeft } from 'react-icons/fi';
import api from '../../api/axios';

const STATUS_STYLE = {
  Pending: 'bg-orange-50 text-orange-500',
  Diproses: 'bg-blue-50 text-blue-600',
  Selesai: 'bg-emerald-50 text-emerald-600',
  Batal: 'bg-rose-50 text-rose-600',
};

const DetailPenjualan = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [pesanan, setPesanan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [memproses, setMemproses] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(null);

  const ambilDetail = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data: hasil } = await api.get(`/penjualan/${id}`);
      if (hasil.success) {
        setPesanan(hasil.data);
      } else {
        setErrorMsg(hasil.message || 'Pesanan tidak ditemukan.');
      }
    } catch (err) {
      setErrorMsg('Koneksi gagal! Silakan periksa server backend Laravel.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const mintaKonfirmasi = (statusBaru, pesan, tipe = 'default') => {
    setKonfirmasi({ statusBaru, pesan, tipe });
  };

  const eksekusiUbahStatus = async () => {
    if (!konfirmasi) return;
    const { statusBaru } = konfirmasi;
    setKonfirmasi(null);
    setMemproses(true);
    try {
      const { data: hasil } = await api.put(`/penjualan/${id}/status`, { status: statusBaru });
      if (hasil.success) {
        await ambilDetail();
      } else {
        alert(hasil.message || 'Gagal memperbarui status.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan koneksi.');
    } finally {
      setMemproses(false);
    }
  };

  const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka || 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-gray-500 font-sans">
        Memuat detail pesanan...
      </div>
    );
  }

  if (errorMsg || !pesanan) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4 font-sans p-6 text-center">
        <p className="text-gray-600">{errorMsg || 'Pesanan tidak ditemukan.'}</p>
        <button onClick={() => navigate(-1)} className="bg-[#294D29] text-white px-6 py-3 rounded-full text-sm font-bold">
          Kembali
        </button>
      </div>
    );
  }

  const statusClass = STATUS_STYLE[pesanan.status] || 'bg-gray-50 text-gray-500';
  const subtotal = (pesanan.harga_satuan || 0) * (pesanan.jumlah_item || 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-28 font-sans" style={{ fontFamily: '"Poppins", sans-serif' }}>

      {/* --- HEADER --- */}
      <div className="bg-[#2a4530] px-6 pt-10 pb-10 text-white rounded-b-[2rem] shadow-md relative z-10">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95 cursor-pointer"
          >
            <FiChevronLeft className="text-2xl" />
          </button>
          <div>
            <h1 className="text-[22px] md:text-2xl font-bold leading-tight">Detail Penjualan</h1>
            <p className="text-[11px] text-emerald-100/70 font-bold tracking-widest mt-1 uppercase">
              INVOICE: {pesanan.id_penjualan}
            </p>
          </div>
        </div>
      </div>

      {/* --- KONTEN UTAMA --- */}
      <div className="px-5 mt-6 max-w-3xl mx-auto space-y-4">

        {/* 1. Status Pesanan */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex justify-between items-center">
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Status Pesanan</span>
          <span className={`font-bold px-3 py-1.5 rounded-lg text-[10px] tracking-wide ${statusClass}`}>
            {(pesanan.status || '').toUpperCase()}
          </span>
        </div>

        {/* 2. Informasi Pembeli */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Informasi Pembeli</h3>
          <div className="h-[1px] bg-slate-50 w-full mb-3"></div>
          <h2 className="font-bold text-slate-800 text-[15px]">{pesanan.nama_pelanggan}</h2>
          <p className="text-[12px] text-slate-500 mt-1">{pesanan.no_hp}</p>
          <p className="text-[12px] text-slate-500 mt-1">{pesanan.alamat}</p>
        </div>

        {/* 3. Daftar Bibit */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Daftar Bibit</h3>
          <div className="h-[1px] bg-slate-50 w-full mb-3"></div>
          <div className="flex justify-between items-start">
            <div>
              <h2 className="font-bold text-slate-800 text-[14px]">{pesanan.nama_varietas}</h2>
              <p className="text-[12px] text-slate-400 mt-0.5">
                {pesanan.jumlah_item} Pokok x {formatRupiah(pesanan.harga_satuan)}
              </p>
            </div>
            <span className="font-bold text-slate-800 text-[14px]">{formatRupiah(subtotal)}</span>
          </div>
        </div>

        {/* 4. Bukti Transfer DP */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Bukti Transfer DP</h3>
          <div className="h-[1px] bg-slate-50 w-full mb-3"></div>
          <div className="flex justify-between items-center mb-3">
            <span className="text-[13px] text-slate-500 font-medium">Nominal DP</span>
            <span className="font-black text-[#294D29] text-[15px]">{formatRupiah(pesanan.nominal_dp)}</span>
          </div>
          {pesanan.bukti_transfer_url ? (
            pesanan.bukti_transfer_url.toLowerCase().endsWith('.pdf') ? (
              <a
                href={pesanan.bukti_transfer_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-sm font-bold text-[#294D29] underline"
              >
                Buka bukti transfer (PDF)
              </a>
            ) : (
              <a href={pesanan.bukti_transfer_url} target="_blank" rel="noreferrer">
                <img
                  src={pesanan.bukti_transfer_url}
                  alt="Bukti transfer"
                  className="w-full max-h-72 object-contain rounded-xl border border-slate-100"
                />
              </a>
            )
          ) : (
            <p className="text-sm text-gray-400 italic">Belum ada bukti transfer yang diupload.</p>
          )}
        </div>

        {/* 5. Total Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[13px] text-slate-500 font-medium">Subtotal</span>
            <span className="text-[13px] text-slate-500 font-medium">{formatRupiah(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[13px] text-slate-500 font-medium">DP Diterima</span>
            <span className="text-[13px] text-emerald-600 font-bold">{formatRupiah(pesanan.nominal_dp)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[13px] text-slate-500 font-medium">Sisa Pembayaran</span>
            <span className="text-[13px] text-orange-500 font-bold">{formatRupiah(pesanan.sisa_bayar)}</span>
          </div>
          <div className="h-[1px] bg-slate-50 w-full"></div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Total Akhir</span>
            <span className="text-[18px] font-black text-[#2a4530]">{formatRupiah(pesanan.total_harga || subtotal)}</span>
          </div>
        </div>

      </div>

      {/* --- ACTION BAR BAWAH --- */}
      {pesanan.status === 'Pending' && (
        <div className="fixed bottom-0 left-0 right-0 md:left-[280px] bg-white border-t border-slate-100 p-4 px-5 z-30">
          <div className="max-w-3xl mx-auto flex gap-3 w-full">
           <button
              disabled={memproses}
              onClick={() => mintaKonfirmasi('Batal', 'Tolak pesanan ini? Stok yang sudah dipotong tidak otomatis dikembalikan.', 'bahaya')}
              className="flex-1 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-[13px] hover:bg-slate-50 transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              TOLAK
            </button>
            <button
              disabled={memproses}
              onClick={() => mintaKonfirmasi('Diproses', 'DP sudah diverifikasi dan pesanan diproses?')}
              className="flex-[2] py-3.5 rounded-xl bg-[#2a4530] text-white font-bold text-[13px] hover:bg-[#1e3223] transition-colors shadow-lg shadow-[#2a4530]/20 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              KONFIRMASI & PROSES
            </button>
          </div>
        </div>
      )}

      {pesanan.status === 'Diproses' && (
        <div className="fixed bottom-0 left-0 right-0 md:left-[280px] bg-white border-t border-slate-100 p-4 px-5 z-30">
          <div className="max-w-3xl mx-auto flex gap-3 w-full">
            <button
              disabled={memproses}
              onClick={() => mintaKonfirmasi('Selesai', 'Tandai pesanan ini sebagai Selesai?')}
              className="flex-1 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-[13px] hover:bg-blue-700 transition-colors shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              TANDAI SELESAI
            </button>
          </div>
        </div>
      )}
      {/* --- MODAL KONFIRMASI --- */}
      {konfirmasi && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0 ${
                konfirmasi.tipe === 'bahaya' ? 'bg-rose-50 text-rose-500' : 'bg-[#294D29]/10 text-[#294D29]'
              }`}>
                {konfirmasi.tipe === 'bahaya' ? '⚠️' : '✅'}
              </div>
              <h3 className="font-bold text-slate-800 text-[15px] leading-snug">{konfirmasi.pesan}</h3>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setKonfirmasi(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold text-[13px] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={eksekusiUbahStatus}
                className={`flex-1 py-3 rounded-xl text-white font-bold text-[13px] transition-colors cursor-pointer ${
                  konfirmasi.tipe === 'bahaya' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-[#294D29] hover:bg-[#1f3a1f]'
                }`}
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DetailPenjualan;