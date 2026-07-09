import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImSpinner2 } from "react-icons/im";
import { BsArrowLeft } from "react-icons/bs";

// Import background & logo — sama persis dengan Login.jsx biar identitas visualnya nyambung
import bgHero from '../../assets/foto_bibit_sawit.png';
import logoBerkah from '../../assets/logo_berkah.png';

export default function Forgot() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");

    const handleSubmit = (evt) => {
        evt.preventDefault();
        setLoading(true);
        setMessage("");

        // Simulasi pengiriman link reset (belum tersambung ke backend/email asli)
        setTimeout(() => {
            setLoading(false);
            setMessage("Jika email terdaftar, kami sudah mengirimkan link reset ke sana.");
        }, 1500);
    };

    const inputClass = `
        w-full border border-slate-200 rounded-xl px-4 py-3.5 text-[14px] text-slate-800
        font-poppins bg-white
        focus:outline-none focus:border-[#2a4530] focus:ring-1 focus:ring-[#2a4530]
        transition-colors placeholder:text-slate-400
        [&:-webkit-autofill]:[-webkit-text-fill-color:#1e293b]
        [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_white_inset]
    `;

    return (
        <div className="w-screen h-screen flex flex-col justify-center items-center relative p-5 font-poppins antialiased overflow-hidden m-0">
            {/* 1. Latar Belakang Dasar Putih */}
            <div className="absolute inset-0 bg-white z-0"></div>

            {/* 2. Latar Belakang Gambar dengan Opacity 63% */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center opacity-[0.63]"
                style={{ backgroundImage: `url(${bgHero})` }}
            ></div>

            {/* 3. Lapisan Gradient Linear — sama persis dengan Login.jsx */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    background: `linear-gradient(180deg, 
                        rgba(68, 96, 68, 0.72) 0%, 
                        rgba(68, 96, 68, 0.46) 3%, 
                        rgba(255, 255, 255, 0) 16%, 
                        rgba(255, 196, 82, 0.22) 36%, 
                        rgba(255, 255, 255, 0.62) 54%, 
                        rgba(255, 255, 255, 0.95) 79%, 
                        rgba(255, 255, 255, 1) 100%)`
                }}
            ></div>

            {/* KONTEN UTAMA */}
            <div className="relative z-10 w-full max-w-[380px] flex flex-col items-center">

                {/* Bagian Header / Logo */}
                <div className="text-center mb-7">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <img
                            src={logoBerkah}
                            alt="Logo Berkah Palma"
                            className="w-12 h-12 object-contain"
                        />
                        <span className="font-poppins-extrabold text-[#2a4530] tracking-wide text-[15px]">BERKAH PALMA</span>
                    </div>
                    <p className="text-slate-700 font-poppins text-[14px]">Lupa Kata Sandi?</p>
                    <h1 className="text-[19px] font-poppins-extrabold text-slate-900 mt-0.5 tracking-tight">Berkah Palma Nursery</h1>
                </div>

                {/* Card Form */}
                <div className="bg-white w-full rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-7 md:p-8">
                    <h2 className="text-[20px] font-poppins-extrabold text-center text-slate-800 mb-2">Reset Kata Sandi</h2>
                    <p className="text-slate-500 text-[13px] text-center font-poppins mb-6 leading-relaxed">
                        Masukkan email yang terdaftar, kami akan kirimkan instruksi reset kata sandi.
                    </p>

                    {message && (
                        <div className="bg-[#E6F4EA] border-l-4 border-[#2a4530] p-4 mb-6 rounded-xl">
                            <p className="text-sm text-[#2a4530] font-poppins font-semibold text-center leading-relaxed">
                                {message}
                            </p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="email"
                                className="text-xs font-semibold text-slate-600 tracking-wide block mb-1.5 font-poppins"
                            >
                                Alamat Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="contoh@berkahpalma.com"
                                className={inputClass}
                                autoComplete="off"
                                required
                            />
                        </div>

                        <div className="pt-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#2a4530] hover:bg-[#1e3223] text-white font-poppins-extrabold py-3.5 text-[14px] rounded-full transition-all active:scale-[0.98] shadow-lg shadow-black/10 flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {loading ? (
                                    <>
                                        <ImSpinner2 className="animate-spin text-lg" />
                                        Mengirim...
                                    </>
                                ) : (
                                    'Kirim Link Reset'
                                )}
                            </button>
                        </div>

                        <div className="text-center pt-2">
                            <Link
                                to="/auth/login"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#2a4530] transition-colors font-poppins"
                            >
                                <BsArrowLeft />
                                Kembali ke Halaman Login
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
