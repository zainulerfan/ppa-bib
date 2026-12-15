import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useToast, extractSafeErrorMessage, formatMissingFieldsMessage } from '../context/ToastContext';
import { PPALoader } from '../components/PPALoader';
import {
  User,
  CreditCard,
  Building2,
  GraduationCap,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Phone,
  Lock,
  Mail,
  UserPlus,
  Search,
} from 'lucide-react';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nik: '',
    whatsapp_number: '',
    institution: '',
    major: '',
    domicile: '',
    is_local: true,
    password: '',
    confirm_password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const toast = useToast();

  const focusField = (fieldName) => {
    const el = document.querySelector(`[name="${fieldName}"]`);
    if (el && typeof el.focus === 'function') {
      el.focus();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const requiredFields = [
      { key: 'name', label: 'Nama Lengkap' },
      { key: 'email', label: 'Email Aktif' },
      { key: 'nik', label: 'NIK KTP' },
      { key: 'whatsapp_number', label: 'Nomor WhatsApp' },
      { key: 'institution', label: 'Institusi / Universitas' },
      { key: 'major', label: 'Program Studi / Jurusan' },
      { key: 'domicile', label: 'Alamat Domisili' },
      { key: 'password', label: 'Kata Sandi' },
      { key: 'confirm_password', label: 'Konfirmasi Kata Sandi' },
    ];
    const missing = requiredFields.filter((f) => !String(formData[f.key] || '').trim());
    if (missing.length > 0) {
      const msg = formatMissingFieldsMessage(missing.map((m) => m.label));
      setError(msg);
      toast.warning(msg);
      focusField(missing[0].key);
      return;
    }

    // Validasi Email Aktif
    const cleanEmail = formData.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'Alamat email aktif wajib diisi dengan format yang valid (contoh: nama@gmail.com).';
      setError(msg);
      toast.warning(msg);
      focusField('email');
      return;
    }

    // Validasi NIK 16 digit angka
    if (!/^\d{16}$/.test(formData.nik.trim())) {
      const msg = 'NIK harus terdiri dari 16 digit angka sesuai KTP.';
      setError(msg);
      toast.warning(msg);
      focusField('nik');
      return;
    }

    // Validasi Nomor WhatsApp 10-15 digit
    const waClean = formData.whatsapp_number.trim().replace(/\D/g, '');
    if (waClean.length < 10 || waClean.length > 15) {
      const msg = 'Nomor WhatsApp harus terdiri dari 10 sampai 15 digit angka.';
      setError(msg);
      toast.warning(msg);
      focusField('whatsapp_number');
      return;
    }

    if (formData.password.length < 6) {
      const msg = 'Kata sandi akun peserta minimal terdiri dari 6 karakter.';
      setError(msg);
      toast.warning(msg);
      focusField('password');
      return;
    }
    if (formData.password !== formData.confirm_password) {
      const msg = 'Konfirmasi kata sandi tidak cocok.';
      setError(msg);
      toast.warning(msg);
      focusField('confirm_password');
      return;
    }

    setLoading(true);

    try {
      // Menggunakan direct axios POST tanpa bearer token auth
      const res = await axios.post('http://localhost:8000/api/applicants', {
        name: formData.name.trim(),
        email: cleanEmail,
        nik: formData.nik.trim(),
        whatsapp_number: formData.whatsapp_number.trim(),
        institution: formData.institution.trim(),
        major: formData.major.trim(),
        domicile: formData.domicile.trim(),
        is_local: Boolean(formData.is_local),
        password: formData.password,
      });

      setSuccessData(res.data);
      toast.success('Pendaftaran berhasil dikirim. Akun peserta Anda telah aktif.');
    } catch (err) {
      console.error(err);
      let errMsg = extractSafeErrorMessage(err, 'Gagal mengirimkan formulir pendaftaran. Silakan periksa koneksi server.');
      if (Array.isArray(err.response?.data?.detail)) {
        errMsg = err.response.data.detail[0]?.msg || 'Validasi data gagal.';
      } else if (err.response?.status === 409 && !err.response?.data?.detail) {
        errMsg = 'Email atau NIK ini sudah terdaftar di sistem magang PPA Site BIB.';
      }
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      nik: '',
      whatsapp_number: '',
      institution: '',
      major: '',
      domicile: '',
      is_local: true,
      password: '',
      confirm_password: '',
    });
    setSuccessData(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-[#282829] flex flex-col">
      {/* Top Navbar Putih Bersih */}
      <header className="sticky top-0 z-30 border-t-4 border-[#E4000C] bg-white/95 backdrop-blur border-b border-[#DDDDDD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-9 w-auto object-contain" />
            <div className="leading-tight">
              <span className="font-extrabold text-[#282829] text-sm sm:text-base tracking-tight block">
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

      <main className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
        {/* Card Utama */}
        <div className="w-full max-w-2xl bg-white border border-[#DDDDDD] rounded-3xl p-6 sm:p-10 shadow-sm">
          {successData ? (
            /* Modal / Tampilan Sukses */
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-200">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <h2 className="text-2xl font-extrabold text-[#282829] mb-2">
                Pendaftaran Berhasil Dikirim!
              </h2>
              <p className="text-[#454545] text-sm max-w-md mx-auto mb-6">
                Data Anda telah masuk ke dalam{' '}
                <strong className="text-[#E4000C]">Tahap A (Screening &amp; Berkas Awal)</strong>{' '}
                pipeline magang PT Putra Perkasa Abadi Site BIB.
              </p>

              {/* Ringkasan Kandidat */}
              <div className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-2xl p-5 mb-6 text-left space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between border-b border-[#DDDDDD] pb-2">
                  <span className="text-[#828890]">Nama Kandidat:</span>
                  <span className="font-bold text-[#282829]">{successData.name}</span>
                </div>
                <div className="flex justify-between border-b border-[#DDDDDD] pb-2">
                  <span className="text-[#828890]">Nomor Induk Kependudukan (NIK):</span>
                  <span className="font-mono font-semibold text-[#282829]">{successData.nik}</span>
                </div>
                <div className="flex justify-between border-b border-[#DDDDDD] pb-2">
                  <span className="text-[#828890]">Nomor WhatsApp:</span>
                  <span className="font-mono font-semibold text-[#282829]">
                    {successData.whatsapp_number || formData.whatsapp_number}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#DDDDDD] pb-2">
                  <span className="text-[#828890]">Institusi &amp; Jurusan:</span>
                  <span className="font-medium text-[#282829]">
                    {successData.institution} - {successData.major}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#DDDDDD] pb-2">
                  <span className="text-[#828890]">Kategori Domisili:</span>
                  <span className="font-bold text-emerald-700">
                    {successData.is_local ? 'Lokal (Kalimantan Selatan)' : 'Non-Lokal'}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-[#828890]">Status Awal Pipeline:</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#E4000C]/10 text-[#E4000C] text-xs font-bold border border-[#E4000C]/25">
                    {successData.screening_status} (Tahap A)
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-[#282829] text-xs text-left mb-6 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#E4000C] mt-0.5" />
                <div>
                  <strong>Langkah Selanjutnya:</strong> Tim Human Capital (HC) PPA akan memverifikasi
                  berkas Anda. Jika lolos tahap screening, Anda akan dijadwalkan untuk mengikuti{' '}
                  <em>Briefing &amp; Induksi Dasar (Tahap B)</em> serta{' '}
                  <em>Medical Check Up (Tahap C)</em>.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/login"
                  className="flex-1 py-3 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs sm:text-sm font-bold flex items-center justify-center transition-colors shadow-sm text-center"
                >
                  Masuk ke Akun Peserta
                </Link>
                <button
                  onClick={handleResetForm}
                  className="flex-1 py-3 px-4 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F5F5F5] text-[#282829] text-xs sm:text-sm font-semibold transition-colors"
                >
                  Daftarkan Peserta Lain
                </button>
              </div>
            </div>
          ) : (
            /* Formulir Pendaftaran */
            <>
              <div className="mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4000C]/10 border border-[#E4000C]/25 text-[#E4000C] text-xs font-bold mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-[#E4000C]" />
                  <span>Pendaftaran Program Praktik Kerja Industri &amp; Magang</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                  Formulir Calon Peserta Magang
                </h1>
                <p className="text-[#454545] text-xs sm:text-sm mt-1">
                  Lengkapi biodata resmi Anda untuk masuk ke sistem seleksi magang PT PPA Site Borneo Indobara.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* Nama Lengkap */}
                <div>
                  <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                    Nama Lengkap <span className="text-[#E4000C]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Contoh: Muhammad Ihsan Pratama"
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                    />
                  </div>
                </div>

                {/* Email Aktif */}
                <div>
                  <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                    Email Aktif <span className="text-[#E4000C]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="nama@gmail.com"
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-[#828890] mt-1">
                    Email ini akan digunakan sebagai identitas login akun peserta Anda.
                  </p>
                </div>

                {/* NIK */}
                <div>
                  <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                    Nomor Induk Kependudukan (NIK - 16 Digit) <span className="text-[#E4000C]">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      maxLength={16}
                      name="nik"
                      value={formData.nik}
                      onChange={handleChange}
                      placeholder="Contoh: 6371012345670001"
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] font-mono placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-[#828890] mt-1">
                    Harus tepat 16 digit angka sesuai KTP Anda.
                  </p>
                </div>

                {/* Nomor WhatsApp */}
                <div>
                  <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                    Nomor WhatsApp Aktif <span className="text-[#E4000C]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      required
                      name="whatsapp_number"
                      value={formData.whatsapp_number}
                      onChange={handleChange}
                      placeholder="Contoh: 081234567890"
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] font-mono placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-[#828890] mt-1">
                    Gunakan format angka aktif (contoh: 081234567890 atau 6281234567890).
                  </p>
                </div>

                {/* Institusi & Jurusan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Institusi / Universitas / SMK <span className="text-[#E4000C]">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        name="institution"
                        value={formData.institution}
                        onChange={handleChange}
                        placeholder="Contoh: Univ. Lambung Mangkurat"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Program Studi / Jurusan <span className="text-[#E4000C]">*</span>
                    </label>
                    <div className="relative">
                      <GraduationCap className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        name="major"
                        value={formData.major}
                        onChange={handleChange}
                        placeholder="Contoh: Teknik Pertambangan / Mesin"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Domisili & Kategori Lokal */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Alamat Domisili KTP <span className="text-[#E4000C]">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        name="domicile"
                        value={formData.domicile}
                        onChange={handleChange}
                        placeholder="Contoh: Batulicin, Tanah Bumbu"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Kategori Domisili Peserta <span className="text-[#E4000C]">*</span>
                    </label>
                    <select
                      name="is_local"
                      value={formData.is_local ? 'true' : 'false'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          is_local: e.target.value === 'true',
                        }))
                      }
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 px-3 text-sm text-[#282829] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                    >
                      <option value="true">Lokal Area (Kalimantan Selatan)</option>
                      <option value="false">Non-Lokal (Luar Kalimantan Selatan)</option>
                    </select>
                  </div>
                </div>

                {/* Kata Sandi Akun Peserta */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Kata Sandi Akun <span className="text-[#E4000C]">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Minimal 6 karakter"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1.5 uppercase tracking-wider">
                      Konfirmasi Kata Sandi <span className="text-[#E4000C]">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#828890] absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        name="confirm_password"
                        value={formData.confirm_password}
                        onChange={handleChange}
                        placeholder="Ulangi kata sandi"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#282829] placeholder-[#828890] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white font-bold text-sm flex items-center justify-center shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <PPALoader size="small" inline text="Mengirim pendaftaran..." />
                  ) : (
                    <span>Kirim Formulir Pendaftaran Magang</span>
                  )}
                </button>

                {/* Link Login */}
                <div className="text-center pt-2">
                  <Link
                    to="/login"
                    className="inline-block text-xs font-bold text-[#E4000C] hover:text-[#C4141B] transition-colors"
                  >
                    Sudah punya akun? Masuk untuk Cek Status Pengajuan
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>

        <p className="text-xs text-[#828890] text-center mt-6">
          © 2026 PT Putra Perkasa Abadi — Site Borneo Indobara. All rights reserved.
        </p>
      </main>
    </div>
  );
};
