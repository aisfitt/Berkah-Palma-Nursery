import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AiOutlineArrowLeft } from "react-icons/ai";
import Logo from "../../../public/img/Logo.png";

const API_BASE = "http://localhost:8000/api";

export default function ArtikelDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [artikel, setArtikel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/artikel/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Artikel tidak ditemukan");
        return res.json();
      })
      .then((data) => {
        setArtikel(data);
        setError(null);
      })
      .catch(() => setError("Artikel tidak ditemukan atau sudah tidak tersedia."))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    // Mengubah background utama menjadi full putih
    <div className="min-h-screen bg-white text-[#020202] font-sans">
      
      {/* Header dibuat lebih lebar (max-w-7xl) agar tidak terlalu sempit di layar besar */}
      <header className="bg-[#294D29] shadow-md w-full">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center gap-3 text-white">
          <img src={Logo} alt="Logo" className="w-8 h-8 object-contain rounded-full bg-white p-0.5" />
          <span className="text-sm md:text-base font-bold tracking-wider uppercase">Berkah Palma</span>
        </div>
      </header>

      <main className="w-full pb-20">
        {/* Kontainer navigasi kembali */}
        <div className="max-w-4xl mx-auto px-4 md:px-8 pt-8 pb-6">
          <button
            onClick={() => navigate("/customer")}
            className="flex items-center gap-2 text-sm font-bold text-[#294D29] hover:text-[#1f3a1f] transition-colors w-fit cursor-pointer"
          >
            <AiOutlineArrowLeft /> Kembali ke Katalog
          </button>
        </div>

        {loading && <p className="text-center text-sm text-gray-400 py-20">Memuat artikel...</p>}

        {!loading && error && (
          <div className="text-center py-20 space-y-4">
            <p className="text-sm text-red-500">{error}</p>
            <Link to="/customer" className="text-sm font-bold text-[#2DAB80] hover:underline">
              Lihat artikel lainnya &rarr;
            </Link>
          </div>
        )}

        {!loading && !error && artikel && (
          <article className="w-full">
            
            {/* GAMBAR FULL-WIDTH: Membentang penuh di layar, responsif menyesuaikan tinggi */}
            {artikel.gambar && (
              <div className="w-full h-64 md:h-[60vh]">
                <img 
                  src={artikel.gambar} 
                  alt={artikel.judul} 
                  className="w-full h-full object-cover" 
                />
              </div>
            )}

            {/* KONTEN ARTIKEL: Dibatas lebarnya agar nyaman dibaca (max-w-4xl) */}
            <div className="max-w-4xl mx-auto px-4 md:px-8 mt-8 md:mt-12 space-y-8">
              <div className="space-y-4">
                {artikel.kategori && (
                  <span className="inline-block text-[10px] md:text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1.5 rounded uppercase tracking-wider">
                    {artikel.kategori}
                  </span>
                )}
                
                <h1 className="text-3xl md:text-5xl font-extrabold text-[#294D29] leading-tight">
                  {artikel.judul}
                </h1>
                
                <p className="text-sm md:text-base text-gray-500 flex items-center gap-2">
                  <span>{artikel.tanggal}</span>
                  <span className="text-gray-300">•</span>
                  <span>Ditulis oleh <span className="font-semibold text-gray-700">{artikel.penulis}</span></span>
                </p>
              </div>

              {/* Garis pemisah antara judul dan isi */}
              <hr className="border-gray-100" />

              {/* Teks artikel dengan ukuran font yang lebih nyaman di layar besar */}
              <div className="text-gray-800 text-base md:text-lg leading-relaxed md:leading-loose whitespace-pre-line">
                {artikel.konten}
              </div>
            </div>
            
          </article>
        )}
      </main>
    </div>
  );
}