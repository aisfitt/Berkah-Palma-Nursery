import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { BsFillExclamationDiamondFill } from "react-icons/bs";
import { ImSpinner2 } from "react-icons/im";

// Import background
import bgHero from '../../assets/foto_bibit_sawit.png';
// Import logo
import logoBerkah from '../../assets/logo_berkah.png';

export default function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [dataForm, setDataForm] = useState({
        email: "",
        password: "",
    });

    // Saat halaman dibuka: kalau ada email yang tersimpan (dari "Ingat Saya"
    // di login sebelumnya), isi otomatis. Kalau tidak ada, field tetap kosong.
    useEffect(() => {
        const rememberedEmail = localStorage.getItem('remembered_email');
        if (rememberedEmail) {
            setDataForm((prev) => ({ ...prev, email: rememberedEmail }));
            setRememberMe(true);
        }
    }, []);

    const handleChange = (evt) => {
        const { name, value } = evt.target;
        setDataForm({
            ...dataForm,
            [name]: value,
        });
    };

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async (evt) => {
        evt.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/login', dataForm);
            const { role } = response.data;
            localStorage.setItem('token', response.data.token || '');
            localStorage.setItem('role', role);

            // Simpan data user supaya bisa dibaca lagi di halaman Profile
            localStorage.setItem('user', JSON.stringify({
                nama: response.data.name,
                username: response.data.username,
                email: response.data.email,
                role: response.data.role,
            }));

            // "Ingat Saya": kalau dicentang, simpan email untuk auto-isi di login berikutnya.
            // Kalau tidak dicentang, hapus email yang mungkin tersimpan dari sesi sebelumnya.
            if (rememberMe) {
                localStorage.setItem('remembered_email', dataForm.email);
            } else {
                localStorage.removeItem('remembered_email');
            }

            if (role.toLowerCase() === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/karyawan/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || "Login gagal, cek kembali email/password.");
        } finally {
            setLoading(false);
        }
    };

    // Kelas input dipisah jadi satu variabel: rapi, konsisten, dan sudah
    // termasuk override tampilan autofill Chrome/Edge (biar gak abu-abu/kebiruan).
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

            {/* 3. Lapisan Gradient Linear */}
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
                    <p className="text-slate-700 font-poppins text-[14px]">Selamat Datang Kembali</p>
                    <h1 className="text-[19px] font-poppins-extrabold text-slate-900 mt-0.5 tracking-tight">Berkah Palma Nursery</h1>
                </div>

                {/* Card Form Login */}
                <div className="bg-white w-full rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-7 md:p-8">
                    <h2 className="text-[20px] font-poppins-extrabold text-center text-slate-800 mb-6">Silahkan Masuk</h2>

                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-xl text-sm text-red-700 font-poppins">
                            <div className="flex items-start gap-3">
                                <BsFillExclamationDiamondFill className="text-red-500 text-xl mt-0.5" />
                                <span>{error}</span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                name="email"
                                value={dataForm.email}
                                onChange={handleChange}
                                placeholder="Email atau username"
                                className={inputClass}
                                autoComplete="off"
                                required
                            />
                        </div>

                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={dataForm.password}
                                onChange={handleChange}
                                placeholder="Kata Sandi"
                                className={`${inputClass} pr-12`}
                                autoComplete="new-password"
                                required
                            />
                            <button
                                type="button"
                                onClick={togglePassword}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#2a4530] transition-colors"
                            >
                                {showPassword ? (
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    </svg>
                                )}
                            </button>
                        </div>

                        <div className="flex items-center justify-between text-[11px] md:text-[12px] pt-1 font-poppins">
                            <label className="flex items-center gap-2 cursor-pointer text-slate-500 hover:text-slate-700 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    style={{ colorScheme: 'light' }}
                                    className="w-3.5 h-3.5 rounded border-slate-300 bg-white accent-[#2a4530] focus:ring-[#2a4530] cursor-pointer"
                                />
                                Ingat Saya
                            </label>
                            <Link to="/auth/forgot" className="text-slate-500 hover:text-[#2a4530] transition-colors">Lupa Kata Sandi?</Link>
                        </div>

                        <div className="pt-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#2a4530] hover:bg-[#1e3223] text-white font-poppins-extrabold py-3.5 text-[14px] rounded-full transition-all active:scale-[0.98] shadow-lg shadow-black/10 flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                            >
                                {loading ? (
                                    <>
                                        <ImSpinner2 className="animate-spin text-lg" />
                                        Memproses...
                                    </>
                                ) : (
                                    'Masuk'
                                )}
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
}
