import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AiOutlineArrowLeft, AiOutlineStar, AiFillStar } from "react-icons/ai";
import {
  BsHourglassSplit,
  BsGearFill,
  BsCheckCircleFill,
  BsXCircleFill,
} from "react-icons/bs";
import Logo from "../../../public/img/Logo.png";
import bgHero from "../../assets/foto_bibit_sawit.png";

const API_BASE = "http://localhost:8000/api";

// Konfigurasi tampilan per status pesanan — di sini yang atur warna & pesan,
// jadi "belum selesai" itu keliatan sebagai info biasa, bukan error.
const STATUS_CONFIG = {
  pending: {
    label: "Menunggu Diproses",
    desc: "Pesanan kamu sudah kami terima dan akan segera diproses oleh admin.",
    icon: BsHourglassSplit,
    ring: "ring-amber-200",
    bg: "bg-amber-50",
    text: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  diproses: {
    label: "Sedang Diproses",
    desc: "Pesanan kamu sedang disiapkan oleh tim kami.",
    icon: BsGearFill,
    ring: "ring-blue-200",
    bg: "bg-blue-50",
    text: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  selesai: {
    label: "Selesai",
    desc: "Pesanan kamu sudah selesai. Yuk bagikan pengalamanmu!",
    icon: BsCheckCircleFill,
    ring: "ring-emerald-200",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  batal: {
    label: "Dibatalkan",
    desc: "Pesanan ini dibatalkan. Hubungi kami kalau ada pertanyaan.",
    icon: BsXCircleFill,
    ring: "ring-rose-200",
    bg: "bg-rose-50",
    text: "text-rose-700",
    iconBg: "bg-rose-100",
  },
};

const getStatusConfig = (status) =>
  STATUS_CONFIG[(status || "").toLowerCase()] || {
    label: status || "Tidak diketahui",
    desc: "Status pesanan ini belum kami kenali.",
    icon: BsHourglassSplit,
    ring: "ring-gray-200",
    bg: "bg-gray-50",
    text: "text-gray-700",
    iconBg: "bg-gray-100",
  };

export default function CekPesanan() {
  const navigate = useNavigate();

  // "cek" -> "status" -> "ulasan" -> "terkirim"
  const [tahap, setTahap] = useState("cek");

  const [idPenjualan, setIdPenjualan] = useState("");
  const [noHp, setNoHp] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Data pesanan hasil pengecekan
  const [orderInfo, setOrderInfo] = useState(null); // { nama_pelanggan, status, sudah_ulasan }

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [komentar, setKomentar] = useState("");

  // Langkah 1: cek status pesanan (selalu ambil status, bukan cuma eligible/tidak)
  const handleCekPesanan = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/testimoni/cek-pesanan`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ id_penjualan: idPenjualan.trim().toUpperCase(), no_hp: noHp.trim() }),
      });
      const data = await res.json();

      // Pesanan benar-benar tidak ditemukan / kombinasi id+hp salah -> ini baru error sungguhan
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Pesanan tidak ditemukan. Periksa kembali nomor pesanan dan HP kamu.");
        setLoading(false);
        return;
      }

      setOrderInfo({
        nama_pelanggan: data.nama_pelanggan,
        status: data.status_pesanan,
        sudah_ulasan: !!data.sudah_ulasan,
      });
      setTahap("status");
    } catch (err) {
      setErrorMsg("Tidak bisa terhubung ke server. Pastikan backend Laravel aktif.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitUlasan = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (rating === 0) {
      setErrorMsg("Pilih rating bintang dulu ya.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/testimoni`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          id_penjualan: idPenjualan.trim().toUpperCase(),
          no_hp: noHp.trim(),
          rating,
          komentar,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Gagal mengirim ulasan.");
        setLoading(false);
        return;
      }

      setTahap("terkirim");
    } catch (err) {
      setErrorMsg("Tidak bisa terhubung ke server. Pastikan backend Laravel aktif.");
    } finally {
      setLoading(false);
    }
  };

  const gantiPesanan = () => {
    setOrderInfo(null);
    setErrorMsg("");
    setRating(0);
    setKomentar("");
    setIdPenjualan("");
    setNoHp("");
    setTahap("cek");
  };

  const statusConf = orderInfo ? getStatusConfig(orderInfo.status) : null;
  const StatusIcon = statusConf?.icon;
  const isSelesai = (orderInfo?.status || "").toLowerCase() === "selesai";

  return (
    <div className="min-h-screen bg-gray-50 text-[#020202] font-sans relative z-0">
      {/* Background Section */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgHero})` }} />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(68,96,68,.72) 0%, rgba(68,96,68,.46) 3%, rgba(255,255,255,.62) 54%, rgba(255,255,255,1) 120%)",
          }}
        />
      </div>

      <header className="bg-[#294D29] shadow-md relative z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3 text-white">
          <img src={Logo} alt="Logo" className="w-8 h-8 object-contain rounded-full bg-white p-0.5" />
          <span className="text-sm font-bold tracking-wider uppercase">Berkah Palma</span>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-10 relative z-10">
        <button
          onClick={() => navigate("/customer")}
          className="flex items-center gap-2 text-sm font-bold text-[#294D29] hover:text-[#1f3a1f] mb-6 cursor-pointer"
        >
          <AiOutlineArrowLeft /> Kembali ke Katalog
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
          {/* ===================== LANGKAH 1: INPUT CEK PESANAN ===================== */}
          {tahap === "cek" && (
            <>
              <h1 className="text-xl font-extrabold text-[#294D29] mb-1">Cek Pesanan</h1>
              <p className="text-sm text-gray-500 mb-6">
                Masukkan nomor pesanan dan nomor HP yang kamu gunakan saat memesan untuk melihat status pesanan.
                Kalau pesanan sudah <span className="font-bold">Selesai</span>, kamu bisa langsung kasih ulasan.
              </p>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl mb-4">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleCekPesanan} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Nomor Pesanan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: INV-006"
                    value={idPenjualan}
                    onChange={(e) => setIdPenjualan(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Nomor WhatsApp / HP</label>
                  <input
                    type="tel"
                    required
                    placeholder="Nomor yang dipakai saat memesan"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#294D29] hover:bg-[#1f3a1f] text-white py-3.5 rounded-xl text-sm font-bold shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading ? "Memeriksa..." : "Cek Pesanan"}
                </button>
              </form>
            </>
          )}

          {/* ===================== LANGKAH 2: KARTU STATUS PESANAN ===================== */}
          {tahap === "status" && orderInfo && (
            <>
              <h1 className="text-xl font-extrabold text-[#294D29] mb-1">Halo, {orderInfo.nama_pelanggan}!</h1>
              <p className="text-sm text-gray-500 mb-6">
                Berikut status pesanan <span className="font-bold">{idPenjualan.trim().toUpperCase()}</span>.
              </p>

              <div className={`rounded-2xl p-5 ring-1 ${statusConf.ring} ${statusConf.bg} flex items-start gap-4`}>
                <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${statusConf.iconBg} ${statusConf.text} text-xl`}>
                  <StatusIcon />
                </div>
                <div>
                  <p className={`font-bold ${statusConf.text}`}>{statusConf.label}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{statusConf.desc}</p>
                </div>
              </div>

              {isSelesai && orderInfo.sudah_ulasan && (
                <div className="mt-5 bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-600 text-center">
                  Kamu sudah memberi ulasan untuk pesanan ini. Terima kasih! 🙏
                </div>
              )}

              <div className="mt-6 space-y-3">
                {isSelesai && !orderInfo.sudah_ulasan && (
                  <button
                    onClick={() => setTahap("ulasan")}
                    className="w-full bg-[#294D29] hover:bg-[#1f3a1f] text-white py-3.5 rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer"
                  >
                    Beri Ulasan Sekarang
                  </button>
                )}
                <button
                  onClick={gantiPesanan}
                  className="w-full text-[#294D29] hover:text-[#1f3a1f] text-sm font-bold py-2 cursor-pointer"
                >
                  Cek Pesanan Lain
                </button>
              </div>
            </>
          )}

          {/* ===================== LANGKAH 3: FORM ULASAN ===================== */}
          {tahap === "ulasan" && (
            <>
              <h1 className="text-xl font-extrabold text-[#294D29] mb-1">Bagaimana pengalamanmu?</h1>
              <p className="text-sm text-gray-500 mb-6">
                Ceritakan pengalamanmu dengan pesanan <span className="font-bold">{idPenjualan.trim().toUpperCase()}</span>.
              </p>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl mb-4">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmitUlasan} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((bintang) => (
                      <button
                        key={bintang}
                        type="button"
                        onClick={() => setRating(bintang)}
                        onMouseEnter={() => setHoverRating(bintang)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="text-3xl text-yellow-500 cursor-pointer transition-transform hover:scale-110"
                      >
                        {(hoverRating || rating) >= bintang ? <AiFillStar /> : <AiOutlineStar />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Ulasan Anda</label>
                  <textarea
                    required
                    rows="4"
                    placeholder="Ceritakan pengalaman Anda menggunakan bibit dari Berkah Palma..."
                    value={komentar}
                    onChange={(e) => setKomentar(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2DAB80]/50 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#294D29] hover:bg-[#1f3a1f] text-white py-3.5 rounded-xl text-sm font-bold shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading ? "Mengirim..." : "Kirim Ulasan"}
                </button>
                <button
                  type="button"
                  onClick={() => setTahap("status")}
                  className="w-full text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
                >
                  Kembali
                </button>
              </form>
            </>
          )}

          {/* ===================== LANGKAH 4: SELESAI ===================== */}
          {tahap === "terkirim" && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-[#2DAB80]/10 rounded-full flex items-center justify-center mx-auto text-3xl">
                ✅
              </div>
              <h3 className="font-bold text-xl text-[#294D29]">Terima Kasih!</h3>
              <p className="text-sm text-gray-500">
                Ulasan Anda sudah kami terima dan akan tampil di halaman katalog setelah ditinjau oleh admin.
              </p>
              <button
                onClick={() => navigate("/customer")}
                className="w-full bg-[#294D29] hover:bg-[#1f3a1f] text-white py-3.5 rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                Kembali ke Katalog
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}