import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { publicApi } from '../api/axios';
import { useToast, extractSafeErrorMessage, formatMissingFieldsMessage } from '../context/ToastContext';
import { PPALoader } from '../components/PPALoader';
import { Mail, Lock, AlertCircle, LogIn, UserPlus, Search } from 'lucide-react';

export const ApplicantLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const missing = [];
    if (!cleanEmail) missing.push('Email');
    if (!password) missing.push('Kata Sandi');
    if (missing.length > 0) {
      const msg = formatMissingFieldsMessage(missing);
      setError(msg);
      toast.warning(msg);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'Format alamat email tidak valid. Masukkan alamat email Anda.';
      setError(msg);
      toast.warning(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await publicApi.post('/applicant-auth/login', {
        email: cleanEmail,
        password,
      });
      const { access_token, user } = res.data;
      localStorage.setItem('ppa_applicant_token', access_token);
      localStorage.setItem('ppa_applicant_user', JSON.stringify(user));
      toast.success('Login berhasil. Selamat datang di Dashboard Peserta.');
      navigate('/peserta/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      const errMsg = extractSafeErrorMessage(err, 'Login gagal. Email atau kata sandi tidak sesuai.');
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-[#282829] flex flex-col">
      {/* Navbar Putih Bersih */}
      <header className="sticky top-0 z-30 border-t-4 border-[#E4000C] bg-white/95 backdrop-blur border-b border-[#DDDDDD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-9 w-auto object-contain" />
            <div className="leading-tight">
              <span className="font-extrabold text-[#282829] text-sm tracking-tight block">
                PT Putra Perkasa Abadi
              </span>
              <span className="block text-[11px] text-[#E4000C] font-semibold uppercase tracking-wider">
                Site Borneo Indobara
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="text-xs font-bold text-[#E4000C] bg-[#F1F1F1] hover:bg-[#E5E5E5] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
            >
              ← Kembali ke Beranda
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span>Daftar</span>
            </Link>
            <Link
              to="/cek-status"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-[#282829] text-[#282829] hover:bg-[#282829]/5 transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Cek Status</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#DDDDDD] rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] p-2 flex items-center justify-center mb-4">
              <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-full w-full object-contain" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4000C]/10 border border-[#E4000C]/25 text-[#E4000C] text-[11px] font-bold uppercase tracking-wider mb-2">
              <LogIn className="w-3.5 h-3.5 text-[#E4000C]" />
              <span>Portal Calon Peserta Magang</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#282829]">
              Login Calon Peserta
            </h1>
            <p className="text-[#454545] text-xs sm:text-sm mt-1">
              Masuk menggunakan alamat email dan kata sandi yang didaftarkan.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                Email / Gmail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan alamat email Anda"
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi Anda"
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? (
                <PPALoader size="small" inline text="Memproses login..." />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Akun</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-[#DDDDDD] text-center space-y-2.5 text-xs">
            <p className="text-[#454545]">
              Belum punya akun?{' '}
              <Link to="/register" className="font-bold text-[#E4000C] hover:text-[#C4141B]">
                Daftar Magang Sekarang
              </Link>
            </p>
            <p className="pt-2 border-t border-[#F1F1F1] text-[11px] text-[#828890]">
              Administrator Human Capital?{' '}
              <Link to="/hc-login" className="font-semibold text-[#454545] hover:text-[#282829] underline">
                Masuk Portal HC
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
