import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ExternalLink, LogOut, User } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const toast = useToast();

  const handleLogout = () => {
    logout();
    toast.success('Anda berhasil keluar dari sistem.');
  };

  return (
    <header className="bg-[#282829] border-b border-[#454545]/50 border-t-4 border-t-[#E4000C] text-white shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 bg-white p-1.5 rounded-xl shadow-sm flex items-center justify-center shrink-0">
            <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-wide text-white">
                PT PUTRA PERKASA ABADI
              </span>
              <span className="bg-[#E4000C] text-white text-xs px-2 py-0.5 rounded font-mono font-bold">
                SITE BIB
              </span>
            </div>
            <p className="text-xs text-[#F1F1F1]/75">Sistem Pendaftaran &amp; Kanban Pipeline Magang</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-[#E4000C] text-white border border-white/15 transition-colors"
          >
            <span>Beranda Publik</span>
            <ExternalLink className="w-3.5 h-3.5 text-white" />
          </Link>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-[#F1F1F1]">
            <User className="w-3.5 h-3.5 text-[#E4000C]" />
            <span className="font-medium text-white">{user?.full_name || 'HR Admin'}</span>
            <span className="text-white/30">|</span>
            <span className="text-[#F1F1F1] font-bold">{user?.role || 'HC'}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#E4000C]/15 text-red-200 hover:bg-[#E4000C] hover:text-white border border-[#E4000C]/40 transition-all duration-200"
            title="Keluar dari sistem"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
