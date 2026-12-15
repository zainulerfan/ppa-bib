import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { applicantApi } from '../api/axios';
import { useToast, extractSafeErrorMessage } from '../context/ToastContext';
import { PPALoader } from '../components/PPALoader';
import { DocumentPreviewModal } from '../components/modular/DocumentPreviewModal';
import { ModularAccordion } from '../components/modular/ModularAccordion';
import {
  Building2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  LogOut,
  FileText,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Hash,
  RefreshCw,
  Check,
  Clock,
  Upload,
  Download,
  Eye,
} from 'lucide-react';

const STAGES = [
  { key: 'STAGE_A_SCREENING', letter: 'A', name: 'Screening Berkas' },
  { key: 'STAGE_B_BRIEFING', letter: 'B', name: 'Briefing Komitmen' },
  { key: 'STAGE_C_MCU', letter: 'C', name: 'MCU (Klinik Tirta)' },
  { key: 'STAGE_D_REGISTRATION', letter: 'D', name: 'Registrasi & SPDK' },
  { key: 'STAGE_E_MINE_PERMIT', letter: 'E', name: 'Mine Permit BIB' },
  { key: 'STAGE_F_ONSITE', letter: 'F', name: 'Onsite BIB' },
];

const STAGE_ORDER = STAGES.map((s) => s.key);

const DOC_TYPES = [
  { key: 'KTP', label: 'KTP' },
  { key: 'CV', label: 'Curriculum Vitae (CV)' },
  { key: 'KK', label: 'Kartu Keluarga (KK)' },
  { key: 'SPDK', label: 'Surat Pernyataan Diri & Keluarga (SPDK)' },
  { key: 'SURAT_PENGANTAR', label: 'Surat Pengantar Kampus / Sekolah' },
];

export const ApplicantDashboardPage = () => {
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [selectedFiles, setSelectedFiles] = useState({
    KTP: null,
    CV: null,
    KK: null,
    SPDK: null,
    SURAT_PENGANTAR: null,
  });
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewLoadingId, setPreviewLoadingId] = useState(null);

  const formatFileSize = (bytes) => {
    if (!bytes || Number.isNaN(Number(bytes))) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const closePreviewModal = () => {
    if (previewDoc?.url) {
      URL.revokeObjectURL(previewDoc.url);
    }
    setPreviewDoc(null);
  };

  const handlePreviewApplicantDoc = async (doc) => {
    if (!doc?.id) return;
    setPreviewLoadingId(doc.id);
    try {
      const res = await applicantApi.get(
        `/applicant-auth/documents/${encodeURIComponent(doc.id)}/view`,
        { responseType: 'blob' }
      );
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPreviewDoc({ doc, url });
    } catch (err) {
      console.error(err);
      toast.error(extractSafeErrorMessage(err, 'Gagal membuka preview dokumen.'));
    } finally {
      setPreviewLoadingId(null);
    }
  };

  const handleDownloadApplicantDoc = async (doc) => {
    if (!doc?.id) return;
    try {
      const res = await applicantApi.get(
        `/applicant-auth/documents/${encodeURIComponent(doc.id)}/download`,
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.original_filename || `${doc.doc_type}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Dokumen berhasil diunduh.');
    } catch (err) {
      console.error(err);
      toast.error(extractSafeErrorMessage(err, 'Gagal mengunduh dokumen.'));
    }
  };
  const [officialSpdk, setOfficialSpdk] = useState(null);
  const [spdkDownloading, setSpdkDownloading] = useState(false);

  // State untuk Upload Dokumen Hasil Follow Up MCU
  const [followupFile, setFollowupFile] = useState(null);
  const [followupNotes, setFollowupNotes] = useState('');
  const [followupUploading, setFollowupUploading] = useState(false);
  const [followupSuccess, setFollowupSuccess] = useState('');
  const [followupError, setFollowupError] = useState('');

  const handleUploadFollowup = async (e) => {
    e.preventDefault();
    if (!followupFile) {
      setFollowupError('Pilih file PDF hasil Follow Up MCU terlebih dahulu.');
      return;
    }
    const err = validatePdfFile(followupFile);
    if (err) {
      setFollowupError(err);
      toast.warning(err);
      setFollowupFile(null);
      return;
    }
    setFollowupUploading(true);
    setFollowupError('');
    setFollowupSuccess('');
    try {
      const formData = new FormData();
      formData.append('notes', followupNotes.trim());
      formData.append('file', followupFile);
      await applicantApi.post('/applicant-auth/mcu-followup/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const okMsg = 'Dokumen hasil Follow Up MCU berhasil diunggah dan sedang menunggu pemeriksaan Admin HC.';
      setFollowupSuccess(okMsg);
      toast.success(okMsg);
      setFollowupFile(null);
      setFollowupNotes('');
      await fetchMyData(true);
    } catch (uploadErr) {
      console.error(uploadErr);
      const errMsg = extractSafeErrorMessage(uploadErr, 'Gagal mengunggah dokumen hasil Follow Up MCU.');
      setFollowupError(errMsg);
      toast.error(errMsg);
    } finally {
      setFollowupUploading(false);
    }
  };

  const navigate = useNavigate();
  const toast = useToast();

  const fetchMyData = useCallback(async (isRefresh = false) => {
    const token = localStorage.getItem('ppa_applicant_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [meRes, spdkRes] = await Promise.all([
        applicantApi.get('/applicant-auth/me'),
        applicantApi.get('/applicant-auth/documents/spdk').catch(() => ({ data: { active: false, document: null } })),
      ]);
      setApplicant(meRes.data);
      setOfficialSpdk(spdkRes.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Gagal memuat data pendaftaran Anda.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchMyData(false);
  }, [fetchMyData]);

  const handleLogout = async () => {
    try {
      await applicantApi.post('/applicant-auth/logout');
    } catch {
      // tetap bersihkan sesi lokal
    } finally {
      localStorage.removeItem('ppa_applicant_token');
      localStorage.removeItem('ppa_applicant_user');
      navigate('/login', { replace: true });
    }
  };

  const validatePdfFile = (file) => {
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
      return 'Hanya file berformat PDF (.pdf) yang diperbolehkan.';
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'Ukuran file maksimal 5 MB.';
    }
    return '';
  };

  const handleUploadDocument = async (docType) => {
    const file = selectedFiles[docType];
    if (!file) {
      const msg = 'Pilih file dokumen terlebih dahulu.';
      setUploadError(msg);
      toast.warning(msg);
      return;
    }
    const validationError = validatePdfFile(file);
    if (validationError) {
      setUploadError(validationError);
      toast.warning(validationError);
      setSelectedFiles((prev) => ({ ...prev, [docType]: null }));
      return;
    }

    const existingDoc = applicant?.documents?.find((d) => d.doc_type === docType);
    if (existingDoc) {
      const confirmed = window.confirm(
        `Konfirmasi penggantian dokumen ${docType}:\n\nFile lama: ${existingDoc.original_filename}\nFile baru: ${file.name}\n\nFile lama akan diarsipkan ke riwayat. Lanjutkan penggantian?`
      );
      if (!confirmed) return;
    }

    setUploadLoading(true);
    setUploadError('');
    setUploadSuccess('');
    try {
      const formData = new FormData();
      formData.append('doc_type', docType);
      formData.append('file', file);
      await applicantApi.post('/applicant-auth/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const okMsg = existingDoc
        ? `Dokumen ${docType} berhasil diperbarui.`
        : `Dokumen ${docType} berhasil diunggah.`;
      setUploadSuccess(okMsg);
      toast.success(okMsg);
      setSelectedFiles((prev) => ({ ...prev, [docType]: null }));
      fetchMyData(true);
    } catch (err) {
      console.error(err);
      const errMsg = extractSafeErrorMessage(
        err,
        existingDoc
          ? 'Gagal mengganti dokumen. File lama tetap aktif.'
          : 'Gagal mengunggah dokumen. Pastikan file berformat PDF maks. 5 MB.'
      );
      setUploadError(errMsg);
      toast.error(errMsg);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDownloadSPDKTemplate = async () => {
    setSpdkDownloading(true);
    try {
      const res = await applicantApi.get('/applicant-auth/documents/spdk/download', {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', officialSpdk?.document?.original_filename || 'SPDK_Resmi_PPA_BIB.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setUploadError(err.response?.data?.detail || 'Dokumen SPDK belum tersedia. Silakan periksa kembali nanti.');
    } finally {
      setSpdkDownloading(false);
    }
  };

  const currentStageIndex = applicant?.current_stage ? STAGE_ORDER.indexOf(applicant.current_stage) : -1;
  const canUploadDocs = ['STAGE_B_BRIEFING', 'STAGE_C_MCU', 'STAGE_D_REGISTRATION'].includes(applicant?.current_stage);

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-[#282829] flex flex-col">
      <header className="sticky top-0 z-30 border-t-4 border-[#E4000C] bg-white/95 backdrop-blur border-b border-[#DDDDDD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="/ppa-logo.png" alt="Logo PT PPA" className="h-9 w-auto object-contain" />
            <div className="leading-tight">
              <span className="font-extrabold text-[#282829] text-sm tracking-tight block">
                PT Putra Perkasa Abadi
              </span>
              <span className="block text-[11px] text-[#E4000C] font-semibold uppercase tracking-wider">
                Dashboard Calon Peserta
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="hidden sm:inline-block text-xs font-bold text-[#E4000C] bg-[#F1F1F1] hover:bg-[#E5E5E5] px-3 py-1.5 rounded-lg transition-colors"
            >
              ← Beranda
            </Link>
            <button
              type="button"
              onClick={() => fetchMyData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#282829] text-[#282829] hover:bg-[#282829]/5 text-xs font-bold transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Sinkron...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        {loading ? (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6">
            <PPALoader size="large" text="Memuat data pendaftaran Anda..." />
          </div>
        ) : error ? (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : applicant ? (
          <>
            {/* Banner Status Penerimaan / Magang Selesai */}
            {applicant.lifecycle_status === 'ACTIVE_INTERN' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>SELAMAT! ANDA DITERIMA SEBAGAI PESERTA MAGANG AKTIF</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {applicant.placement?.internship_status || 'AKTIF'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Departemen &amp; Posisi</span>
                    <span className="font-bold text-[#282829]">{applicant.placement?.department || '-'} {applicant.placement?.position ? `• ${applicant.placement.position}` : ''}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Lokasi / Site</span>
                    <span className="font-bold text-[#282829]">{applicant.placement?.site_location || '-'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Pembimbing / Mentor</span>
                    <span className="font-bold text-[#282829]">{applicant.placement?.mentor_name || '-'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Periode Magang</span>
                    <span className="font-mono font-bold text-[#282829]">{applicant.placement?.start_date || '-'} s/d {applicant.placement?.planned_end_date || '-'}</span>
                  </div>
                </div>
              </div>
            )}

            {applicant.lifecycle_status === 'COMPLETED_ALUMNI' && (
              <div className="bg-blue-50 border border-blue-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-blue-900 font-extrabold text-base">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>MAGANG SELESAI — ARSIP ALUMNI PPA-BIB</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-700 text-white text-xs font-bold">
                    {applicant.completion?.completion_result || 'SELESAI'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-blue-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Periode Aktual</span>
                    <span className="font-mono font-bold text-[#282829]">{applicant.placement?.start_date || '-'} s/d {applicant.completion?.actual_end_date || '-'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-blue-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Departemen Terakhir</span>
                    <span className="font-bold text-[#282829]">{applicant.placement?.department || '-'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-blue-200">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Catatan Evaluasi HR</span>
                    <span className="font-semibold text-[#454545]">{applicant.completion?.evaluation_notes || 'Terima kasih atas kontribusi Anda.'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 1. Ringkasan Profil & Identitas Akun */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#DDDDDD]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#282829] text-white uppercase tracking-wider">
                      {applicant.current_stage?.replace('STAGE_', 'Tahap ').replace('_', ' ')}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        applicant.is_local
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                      }`}
                    >
                      {applicant.is_local ? 'Lokal Kalimantan Selatan' : 'Non-Lokal'}
                    </span>
                  </div>
                  <h1 className="text-2xl font-extrabold text-[#282829]">{applicant.name}</h1>
                  <p className="text-xs text-[#454545] flex items-center gap-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5 text-[#E4000C] shrink-0" />
                    <span className="font-semibold">{applicant.email || '-'}</span>
                  </p>
                  <p className="text-xs font-mono text-[#828890] mt-0.5">NIK: {applicant.nik}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-3.5 py-2 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">No. Registrasi</span>
                    <span className="font-mono font-bold text-[#282829] flex items-center gap-1">
                      <Hash className="w-3 h-3 text-[#E4000C]" />
                      {applicant.id}
                    </span>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs">
                    <span className="text-[10px] font-bold uppercase text-[#828890] block">Tanggal Daftar</span>
                    <span className="font-mono font-bold text-[#282829] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#E4000C]" />
                      {applicant.created_at ? new Date(applicant.created_at).toLocaleDateString('id-ID') : '-'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[#828890] block text-[11px]">Institusi</span>
                    <span className="font-bold text-[#282829]">{applicant.institution}</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-2.5">
                  <GraduationCap className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[#828890] block text-[11px]">Program Studi</span>
                    <span className="font-bold text-[#282829]">{applicant.major}</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[#828890] block text-[11px]">Domisili</span>
                    <span className="font-bold text-[#282829]">{applicant.domicile}</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[#828890] block text-[11px]">WhatsApp</span>
                    <span className="font-bold font-mono text-[#282829]">{applicant.whatsapp_number || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Stepper 6 Tahap Seleksi */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm">
              <h2 className="text-xs font-bold text-[#828890] uppercase tracking-wider mb-5">
                Progres Tahapan Seleksi Magang PT PPA Site BIB
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {STAGES.map((stg, index) => {
                  const isCompleted = currentStageIndex >= 0 && index < currentStageIndex;
                  const isCurrent = currentStageIndex >= 0 && index === currentStageIndex;
                  return (
                    <div
                      key={stg.key}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-[#E4000C]/5 border-[#E4000C] shadow-sm ring-2 ring-[#E4000C]/15'
                          : isCompleted
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-[#F5F5F5] border-[#DDDDDD] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                            isCurrent
                              ? 'bg-[#E4000C] text-white'
                              : isCompleted
                              ? 'bg-emerald-500 text-white'
                              : 'bg-[#DDDDDD] text-[#454545]'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : stg.letter}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isCurrent
                              ? 'bg-[#E4000C]/10 text-[#E4000C]'
                              : isCompleted
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-[#E5E5E5] text-[#454545]'
                          }`}
                        >
                          {isCurrent ? 'Aktif' : isCompleted ? 'Selesai' : 'Antre'}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#282829] line-clamp-1">{stg.name}</div>
                      <div className="text-[10px] text-[#828890]">Tahap {stg.letter}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Status & Catatan HR pada Tahap Aktif */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-[#DDDDDD]">
                <h2 className="text-base font-extrabold text-[#282829]">
                  Status Pengajuan &amp; Informasi dari HR
                </h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E4000C]/10 text-[#E4000C] border border-[#E4000C]/25">
                  {applicant.current_stage?.replace('STAGE_', 'Tahap ').replace('_', ' ')}
                </span>
              </div>

              {applicant.current_stage === 'STAGE_A_SCREENING' && (
                <div className="space-y-3 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-center justify-between">
                    <span className="text-[#454545]">Status Screening Berkas:</span>
                    <span className="font-bold text-[#282829]">{applicant.screening_status || 'TERKIRIM'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-[#454545] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#E4000C] shrink-0" />
                    <span>Unggah dokumen persyaratan mandiri akan terbuka mulai Tahap B (sebelum Briefing).</span>
                  </div>
                </div>
              )}

              {applicant.current_stage === 'STAGE_B_BRIEFING' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Jadwal Briefing</span>
                    <span className="font-bold font-mono text-[#282829]">{applicant.briefing_date || 'Menunggu jadwal HR'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Status Kehadiran</span>
                    <span className="font-bold text-[#282829]">{applicant.briefing_attended ? 'Telah Hadir' : 'Belum Hadir / Dijadwalkan'}</span>
                  </div>
                  {applicant.briefing_notes && (
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-[#454545]">
                      <strong className="block text-[#282829] mb-1">Catatan Briefing HR:</strong>
                      {applicant.briefing_notes}
                    </div>
                  )}
                </div>
              )}

              {applicant.current_stage === 'STAGE_C_MCU' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Tanggal MCU</span>
                    <span className="font-bold font-mono text-[#282829]">{applicant.mcu_date || 'Belum dijadwalkan'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Lokasi Klinik</span>
                    <span className="font-bold text-[#282829]">{applicant.mcu_location || 'Klinik Tirta Medical Centre'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Hasil MCU</span>
                    <span className="font-bold text-[#282829]">{applicant.mcu_status || 'SCHEDULED'}</span>
                  </div>
                  {applicant.mcu_review_notes && (
                    <div className="sm:col-span-3 p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-[#454545]">
                      <strong className="block text-[#282829] mb-1">Catatan Dokter / HR:</strong>
                      {applicant.mcu_review_notes}
                    </div>
                  )}
                </div>
              )}

              {applicant.current_stage === 'STAGE_D_REGISTRATION' && (
                <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs text-[#454545]">
                  <strong className="block text-[#282829] mb-1">Tahap Registrasi &amp; SPDK</strong>
                  Lengkapi seluruh 5 berkas PDF wajib di bawah ini agar tim HR dapat memproses Mine Permit BIB Anda.
                </div>
              )}

              {applicant.current_stage === 'STAGE_E_MINE_PERMIT' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Status Mine Permit</span>
                    <span className="font-bold text-[#282829]">{applicant.mine_permit_status || 'PENDING'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Nomor Mine Permit</span>
                    <span className="font-bold font-mono text-[#E4000C]">{applicant.mine_permit_number || 'Belum Terbit'}</span>
                  </div>
                </div>
              )}

              {applicant.current_stage === 'STAGE_F_ONSITE' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Status Onsite</span>
                    <span className="font-bold text-emerald-700">{applicant.onsite_status || 'ONGOING'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Tanggal Kedatangan</span>
                    <span className="font-bold font-mono text-[#282829]">{applicant.arrival_date || '-'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block mb-1">Alokasi Mess</span>
                    <span className="font-bold text-[#282829]">{applicant.mess_allocated || '-'}</span>
                  </div>
                </div>
              )}

              {/* Unggah Dokumen Mandiri Khusus PDF (Tahap B s/d D) */}
              {canUploadDocs && (
                <div className="pt-4 border-t border-[#DDDDDD] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <div>
                      <h3 className="text-sm font-bold text-[#282829]">Unggah Berkas Persyaratan (Khusus PDF)</h3>
                      <p className="text-xs text-[#454545]">
                        Kelengkapan: {DOC_TYPES.filter((d) => applicant.documents?.some((doc) => doc.doc_type === d.key)).length} / 5 Dokumen Terunggah
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadSPDKTemplate}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#282829] hover:bg-[#E4000C] text-white text-xs font-bold transition-colors shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Format SPDK</span>
                    </button>
                  </div>

                  {uploadSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{uploadSuccess}</span>
                    </div>
                  )}
                  {uploadError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {DOC_TYPES.map((dt) => {
                      const existing = applicant.documents?.find((d) => d.doc_type === dt.key);
                      const file = selectedFiles[dt.key];
                      const historyList = existing?.replacement_history || [];
                      return (
                        <div key={dt.key} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex flex-col gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#202124]">{dt.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                existing
                                  ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                                  : 'bg-[#E5E5E5] text-[#454545] border border-[#D5DAE1]'
                              }`}
                            >
                              {existing ? 'Berhasil Diunggah' : 'Belum Diunggah'}
                            </span>
                          </div>

                          {existing && (
                            <div className="p-3 rounded-xl bg-white border border-[#D5DAE1] space-y-2">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#202124] truncate" title={existing.original_filename}>
                                  {existing.original_filename}
                                </div>
                                <div className="text-[11px] font-medium text-[#596579] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span>Ukuran: {formatFileSize(existing.file_size_bytes)}</span>
                                  <span>•</span>
                                  <span>
                                    Diunggah:{' '}
                                    {existing.uploaded_at
                                      ? new Date(existing.uploaded_at).toLocaleString('id-ID', {
                                          day: '2-digit',
                                          month: 'short',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })
                                      : '-'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={previewLoadingId === existing.id}
                                  onClick={() => handlePreviewApplicantDoc(existing)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#282829] hover:bg-[#E4000C] text-white text-[11px] font-bold transition-colors disabled:opacity-50"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{previewLoadingId === existing.id ? 'Memuat...' : 'Lihat Berkas'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadApplicantDoc(existing)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F1F3F6] text-[#28323F] border border-[#D5DAE1] text-[11px] font-bold transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Unduh</span>
                                </button>
                              </div>
                            </div>
                          )}

                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) => {
                              const f = e.target.files[0];
                              if (!f) {
                                setSelectedFiles((prev) => ({ ...prev, [dt.key]: null }));
                                return;
                              }
                              const err = validatePdfFile(f);
                              if (err) {
                                setUploadError(err);
                                toast.warning(err);
                                setSelectedFiles((prev) => ({ ...prev, [dt.key]: null }));
                                e.target.value = '';
                                return;
                              }
                              setUploadError('');
                              setSelectedFiles((prev) => ({ ...prev, [dt.key]: f }));
                            }}
                            className="w-full bg-white border border-[#DDDDDD] rounded-xl p-2 text-xs text-[#282829] file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#282829] file:text-white hover:file:bg-[#E4000C] cursor-pointer"
                          />
                          {file && (
                            <p className="text-[11px] font-semibold text-[#1E40AF]">
                              File dipilih: {file.name} ({formatFileSize(file.size)})
                            </p>
                          )}
                          <p className="text-[11px] font-medium text-[#596579]">Format: Khusus PDF (.pdf) • Maks. 5 MB</p>
                          <button
                            type="button"
                            disabled={uploadLoading || !file}
                            onClick={() => handleUploadDocument(dt.key)}
                            className="py-2 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{existing ? 'Ganti Berkas' : 'Unggah'}</span>
                          </button>

                          {historyList.length > 0 && (
                            <ModularAccordion
                              title={`Riwayat Penggantian (${historyList.length})`}
                              defaultOpen={false}
                            >
                              <ul className="space-y-1.5 text-[11px] text-[#596579]">
                                {historyList.map((h, hIdx) => (
                                  <li key={hIdx} className="p-2 rounded-lg bg-[#F8F9FB] border border-[#D5DAE1]">
                                    <div className="font-semibold text-[#303846] truncate">
                                      {h.previous_filename} → {h.new_filename}
                                    </div>
                                    <div className="text-[10px] text-[#596579]">
                                      {h.replaced_at ? new Date(h.replaced_at).toLocaleString('id-ID') : '-'}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </ModularAccordion>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3b. Dokumen SPDK Resmi dari Admin HC */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#E4000C]" />
                    <h2 className="text-base font-extrabold text-[#282829]">Dokumen SPDK</h2>
                  </div>
                  {officialSpdk?.active && officialSpdk?.document ? (
                    <>
                      <p className="text-sm font-bold text-[#282829]">
                        {officialSpdk.document.original_filename}
                      </p>
                      <p className="text-xs text-[#454545]">
                        Dokumen resmi dari Admin HC PT Putra Perkasa Abadi • Terakhir diperbarui:{' '}
                        <span className="font-mono font-semibold">
                          {officialSpdk.document.updated_at
                            ? new Date(officialSpdk.document.updated_at).toLocaleString('id-ID')
                            : '-'}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs sm:text-sm text-[#828890]">
                      Dokumen SPDK belum tersedia. Silakan periksa kembali nanti.
                    </p>
                  )}
                </div>

                {officialSpdk?.active && officialSpdk?.document && (
                  <button
                    type="button"
                    onClick={handleDownloadSPDKTemplate}
                    disabled={spdkDownloading}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-50 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>{spdkDownloading ? 'Mengunduh...' : 'Unduh SPDK'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 3c. Dokumen Hasil Follow Up MCU — HANYA tampil jika Hasil MCU Pertama = NEEDS_FOLLOWUP */}
            {applicant.mcu_followup?.first_mcu_result === 'NEEDS_FOLLOWUP' && (
              <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DDDDDD]">
                  <div>
                    <h2 className="text-base font-extrabold text-[#282829]">
                      Dokumen Hasil Follow Up MCU
                    </h2>
                    <p className="text-xs text-[#454545] mt-0.5">
                      Berdasarkan hasil MCU pertama, Anda diminta melengkapi pemeriksaan Follow Up MCU.
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border self-start ${
                      applicant.mcu_followup.followup_status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : applicant.mcu_followup.followup_status === 'REVISION_REQUIRED'
                        ? 'bg-red-100 text-red-800 border-red-200'
                        : 'bg-[#E4000C]/10 text-[#E4000C] border-[#E4000C]/25'
                    }`}
                  >
                    {applicant.mcu_followup.followup_status === 'APPROVED'
                      ? 'Selesai & Disetujui Admin HC'
                      : applicant.mcu_followup.followup_status === 'SUBMITTED'
                      ? 'Menunggu Pemeriksaan Admin HC'
                      : applicant.mcu_followup.followup_status === 'REVISION_REQUIRED'
                      ? 'Perlu Follow Up Ulang'
                      : 'Menunggu Upload Hasil Follow Up'}
                  </span>
                </div>

                {/* Instruksi & Batas Waktu dari Admin HC */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block text-[11px] mb-1">Instruksi dari Admin HC</span>
                    <p className="font-semibold text-[#282829] leading-relaxed">
                      {applicant.mcu_followup.instructions || 'Silakan unggah hasil pemeriksaan Follow Up MCU dalam format PDF.'}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]">
                    <span className="text-[#828890] block text-[11px] mb-1">Batas Waktu Pengumpulan</span>
                    <p className="font-bold font-mono text-[#E4000C]">
                      {applicant.mcu_followup.deadline || 'Sesuai jadwal dari Admin HC'}
                    </p>
                  </div>
                </div>

                {applicant.mcu_followup.admin_review_notes && (
                  <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs text-[#454545]">
                    <strong className="block text-[#282829] mb-1">Catatan Pemeriksaan Admin HC:</strong>
                    {applicant.mcu_followup.admin_review_notes}
                  </div>
                )}

                {applicant.mcu_followup.active_document && (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="min-w-0">
                        <span className="font-bold text-[#282829] block truncate">
                          {applicant.mcu_followup.active_document.original_filename}
                        </span>
                        <span className="text-[11px] text-[#454545]">
                          Diunggah:{' '}
                          {new Date(applicant.mcu_followup.active_document.uploaded_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-800 shrink-0">
                      Tercatat
                    </span>
                  </div>
                )}

                {followupSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{followupSuccess}</span>
                  </div>
                )}
                {followupError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{followupError}</span>
                  </div>
                )}

                {/* Form Upload HANYA aktif jika belum APPROVED */}
                {applicant.mcu_followup.followup_status !== 'APPROVED' ? (
                  <form onSubmit={handleUploadFollowup} className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">
                        Keterangan Peserta (Opsional)
                      </label>
                      <input
                        type="text"
                        value={followupNotes}
                        onChange={(e) => setFollowupNotes(e.target.value)}
                        placeholder="Misal: Hasil pemeriksaan ulang di Klinik Tirta tanggal..."
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs text-[#282829] focus:outline-none focus:border-[#E4000C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">
                        File PDF Hasil Follow Up MCU (Maks. 5 MB)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => {
                          const f = e.target.files[0];
                          if (!f) {
                            setFollowupFile(null);
                            return;
                          }
                          const err = validatePdfFile(f);
                          if (err) {
                            setFollowupError(err);
                            setFollowupFile(null);
                            e.target.value = '';
                            return;
                          }
                          setFollowupError('');
                          setFollowupFile(f);
                        }}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl p-2 text-xs text-[#282829] file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#282829] file:text-white hover:file:bg-[#E4000C] cursor-pointer"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={followupUploading || !followupFile}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold transition-colors disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{followupUploading ? 'Mengunggah...' : 'Upload Hasil Follow Up'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Follow Up MCU telah selesai dan disetujui Admin HC. Upload baru dinonaktifkan.</span>
                  </div>
                )}
              </div>
            )}

            {/* 4. Riwayat Perubahan Status */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm">
              <h2 className="text-xs font-bold text-[#828890] uppercase tracking-wider mb-4">
                Riwayat Perubahan Status Seleksi
              </h2>
              {applicant.stage_histories && applicant.stage_histories.length > 0 ? (
                <div className="space-y-3">
                  {applicant.stage_histories.map((hist, idx) => {
                    const fromStg = hist.previous_stage || hist.from_stage;
                    const toStg = hist.target_stage || hist.to_stage;
                    const changeDate = hist.changed_at || hist.transition_at || hist.created_at;
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs"
                      >
                        <div className="w-2 h-2 rounded-full bg-[#E4000C] mt-1.5 shrink-0" />
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#282829]">
                              {fromStg ? `${fromStg} → ` : ''}
                              <span className="text-[#E4000C]">{toStg}</span>
                            </span>
                            <span className="text-[11px] text-[#828890] font-mono">
                              {changeDate ? new Date(changeDate).toLocaleString('id-ID') : '-'}
                            </span>
                          </div>
                          {hist.notes && <p className="text-[#454545] text-[11px] italic">{hist.notes}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#828890]">Belum ada riwayat perubahan status.</p>
              )}
            </div>
          </>
        ) : null}
      </main>

      <DocumentPreviewModal
        previewDoc={previewDoc}
        onClose={closePreviewModal}
        onDownload={handleDownloadApplicantDoc}
      />
    </div>
  );
};
