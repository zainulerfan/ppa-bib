import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast, extractSafeErrorMessage, formatMissingFieldsMessage } from '../context/ToastContext';
import { PPALoader } from '../components/PPALoader';
import { Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';

export const LoginPage = () => {
  const [username, setUsername] = useState('admin_hr');
  const [password, setPassword] = useState('ppa_bib_internship2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const missing = [];
    if (!username.trim()) missing.push('Username');
    if (!password) missing.push('Kata Sandi');
    if (missing.length > 0) {
      const msg = formatMissingFieldsMessage(missing);
      setError(msg);
      toast.warning(msg);
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      toast.success('Login berhasil. Selamat datang di Portal HC.');
      navigate('/board', { replace: true });
    } catch (err) {
      console.error(err);
      const errMsg = extractSafeErrorMessage(err, 'Login gagal. Username atau kata sandi tidak sesuai.');
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-[#282829] flex flex-col">
      {/* Top Navbar Putih Bersih */}
      <header className="sticky top-0 z-30 border-t-4 border-[#E4000C] bg-white/95 backdrop-blur border-b border-[#DDDDDD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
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
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="text-xs font-bold text-[#282829] hover:text-[#E4000C] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F1F1] transition-colors"
            >
              ← Kembali ke Beranda
            </Link>
            <Link
              to="/cek-status"
              className="hidden sm:inline-block text-xs font-bold px-3 py-1.5 rounded-lg border border-[#282829] text-[#282829] hover:bg-[#282829]/5 transition-colors"
            >
              Cek Status
            </Link>
            <Link
              to="/register"
              className="hidden sm:inline-block text-xs font-bold px-3 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white transition-colors"
            >
              Daftar Magang
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#DDDDDD] rounded-3xl p-8 shadow-sm">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] p-2 flex items-center justify-center mb-4">
              <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-full w-full object-contain" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4000C]/10 border border-[#E4000C]/25 text-[#E4000C] text-[11px] font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E4000C]" />
              <span>Portal HC Admin • Site BIB</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#282829]">
              Masuk Portal Human Capital
            </h1>
            <p className="text-[#454545] text-xs sm:text-sm mt-1">
              Sistem Manajemen Kanban Pendaftaran Peserta Magang
            </p>
          </div>

          {/* Error Notification */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                Username Admin HC
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white font-bold text-sm flex items-center justify-center shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-center"
            >
              {loading ? (
                <PPALoader size="small" inline text="Memproses login..." />
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          {/* Demo Credentials Helper */}
          <div className="mt-8 pt-6 border-t border-[#DDDDDD] text-center space-y-3">
            <p className="text-[11px] text-[#828890]">
              Kredensial Default HC Admin: <br />
              <span className="font-mono text-[#282829] font-semibold">admin_hr</span> /{' '}
              <span className="font-mono text-[#282829] font-semibold">ppa_bib_internship2026</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 pt-1">
              <Link
                to="/register"
                className="inline-block text-xs font-bold text-[#E4000C] hover:text-[#C4141B] transition-colors text-center"
              >
                Buka Formulir Pendaftaran
              </Link>
              <span className="text-[#DDDDDD] hidden sm:inline">•</span>
              <Link
                to="/cek-status"
                className="inline-block text-xs font-semibold text-[#454545] hover:text-[#282829] transition-colors text-center"
              >
                Cek Status Peserta
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
