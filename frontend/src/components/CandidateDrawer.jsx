import React, { useState, useEffect, useMemo } from 'react';
import api from '../api/axios';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Eye,
  Download,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ModularModal } from './modular/ModularModal';
import { ModularCard } from './modular/ModularCard';
import { FormSection } from './modular/FormSection';
import { ModularAccordion } from './modular/ModularAccordion';
import { ModularFormFooter } from './modular/ModularFormFooter';
import { DocumentPreviewModal } from './modular/DocumentPreviewModal';
import { ConfirmActionModal } from './modular/ConfirmActionModal';

export const CandidateDrawer = ({ applicant, isOpen, onClose, onRefresh }) => {
  const [activeTab, setActiveTab] = useState('status');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const buildInitialStatusForm = (app) => ({
    screening_status: app?.screening_status || 'TERKIRIM',
    briefing_date: app?.briefing_date || '',
    briefing_attended: app?.briefing_attended || false,
    briefing_notes: app?.briefing_notes || '',
    mcu_date: app?.mcu_date || '',
    mcu_location: app?.mcu_location || '',
    mcu_status: app?.mcu_status || 'SCHEDULED',
    mcu_review_notes: app?.mcu_review_notes || '',
    mine_permit_status: app?.mine_permit_status || 'PENDING',
    mine_permit_number: app?.mine_permit_number || '',
    onsite_status: app?.onsite_status || 'ONGOING',
    arrival_date: app?.arrival_date || '',
    flight_or_travel_info: app?.flight_or_travel_info || '',
    mess_allocated: app?.mess_allocated || '',
  });

  const [statusForm, setStatusForm] = useState(() => buildInitialStatusForm(applicant));

  // Upload dokumen Admin Assist
  const [uploadDocType, setUploadDocType] = useState('SPDK');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Pratinjau, Ganti, & Hapus dokumen
  const [previewDoc, setPreviewDoc] = useState(null);
  const [replacingDocId, setReplacingDocId] = useState(null);
  const [replaceFile, setReplaceFile] = useState(null);
  const [docActionLoading, setDocActionLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, title: '', message: '', onConfirm: null });

  // Pengaturan & Review Follow Up MCU
  const [mcuFirstResult, setMcuFirstResult] = useState(applicant?.mcu_followup?.first_mcu_result || 'NOT_DONE');
  const [mcuFollowupInstructions, setMcuFollowupInstructions] = useState(applicant?.mcu_followup?.instructions || '');
  const [mcuFollowupDeadline, setMcuFollowupDeadline] = useState(applicant?.mcu_followup?.deadline || '');
  const [mcuReviewNotes, setMcuReviewNotes] = useState(applicant?.mcu_followup?.admin_review_notes || '');
  const [mcuFollowupLoading, setMcuFollowupLoading] = useState(false);

  useEffect(() => {
    if (applicant) {
      setStatusForm(buildInitialStatusForm(applicant));
      setMcuFirstResult(applicant?.mcu_followup?.first_mcu_result || 'NOT_DONE');
      setMcuFollowupInstructions(applicant?.mcu_followup?.instructions || '');
      setMcuFollowupDeadline(applicant?.mcu_followup?.deadline || '');
      setMcuReviewNotes(applicant?.mcu_followup?.admin_review_notes || '');
      setSuccessMsg('');
      setErrorMsg('');
      setReplacingDocId(null);
      setReplaceFile(null);
    }
  }, [applicant?.id, applicant?.updated_at, applicant?.mcu_followup?.updated_at]);

  const isStatusDirty = useMemo(() => {
    if (!applicant) return false;
    const initial = buildInitialStatusForm(applicant);
    return JSON.stringify(statusForm) !== JSON.stringify(initial);
  }, [statusForm, applicant]);

  const isMcuDirty = useMemo(() => {
    if (!applicant) return false;
    const fu = applicant.mcu_followup || {};
    return (
      mcuFirstResult !== (fu.first_mcu_result || 'NOT_DONE') ||
      mcuFollowupInstructions !== (fu.instructions || '') ||
      mcuFollowupDeadline !== (fu.deadline || '')
    );
  }, [mcuFirstResult, mcuFollowupInstructions, mcuFollowupDeadline, applicant]);

  const hasUnsavedChanges = isStatusDirty || isMcuDirty;

  if (!isOpen || !applicant) return null;

  const handleRequestClose = () => {
    if (hasUnsavedChanges) {
      setConfirmModal({
        open: true,
        title: 'Perubahan Belum Disimpan',
        message: 'Terdapat perubahan formulir yang belum disimpan. Tetap tutup panel dan batalkan perubahan?',
        confirmLabel: 'Tutup Tanpa Simpan',
        onConfirm: () => {
          setConfirmModal({ open: false, title: '', message: '', onConfirm: null });
          onClose();
        },
      });
      return;
    }
    onClose();
  };

  const handleStatusChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStatusForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSaveStatus = async () => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.patch(`/applicants/${applicant.id}`, statusForm);
      setSuccessMsg('Status kandidat berhasil diperbarui!');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal memperbarui status. Periksa koneksi backend.');
    } finally {
      setLoading(false);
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

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setErrorMsg('Pilih file dokumen terlebih dahulu.');
      return;
    }
    const validationError = validatePdfFile(uploadFile);
    if (validationError) {
      setErrorMsg(validationError);
      setUploadFile(null);
      return;
    }
    setUploadLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post(`/applicants/${applicant.id}/documents`, {
        doc_type: uploadDocType,
        original_filename: uploadFile.name,
      });
      setSuccessMsg(`Dokumen ${uploadDocType} berhasil diunggah!`);
      setUploadFile(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal mengunggah dokumen.');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleClosePreview = () => {
    if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    setPreviewDoc(null);
  };

  const handleViewDoc = async (doc) => {
    setErrorMsg('');
    setDocActionLoading(true);
    try {
      const res = await api.get(
        `/admin/applicants/${encodeURIComponent(applicant.id)}/documents/${encodeURIComponent(doc.id)}/view`,
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      setPreviewDoc({ doc, url, isFollowup: false });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal membuka pratinjau dokumen PDF.');
    } finally {
      setDocActionLoading(false);
    }
  };

  const handleDownloadDoc = async (doc) => {
    setErrorMsg('');
    try {
      const endpoint = previewDoc?.isFollowup && doc?.doc_type === 'FOLLOW_UP_MCU'
        ? `/admin/applicants/${encodeURIComponent(applicant.id)}/mcu-followup/download`
        : `/admin/applicants/${encodeURIComponent(applicant.id)}/documents/${encodeURIComponent(doc.id)}/download`;
      const res = await api.get(endpoint, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.original_filename || `${doc.doc_type}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal mengunduh dokumen peserta.');
    }
  };

  const handleConfirmReplace = async (doc) => {
    if (!replaceFile) return;
    const validationError = validatePdfFile(replaceFile);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setDocActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const formData = new FormData();
      formData.append('file', replaceFile);
      await api.put(
        `/admin/applicants/${encodeURIComponent(applicant.id)}/documents/${encodeURIComponent(doc.id)}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setSuccessMsg(`Dokumen ${doc.doc_type} berhasil diganti dengan "${replaceFile.name}".`);
      setReplacingDocId(null);
      setReplaceFile(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal mengganti dokumen peserta.');
    } finally {
      setDocActionLoading(false);
    }
  };

  const handleDeleteDoc = (doc) => {
    setConfirmModal({
      open: true,
      title: `Hapus Dokumen ${doc.doc_type}`,
      message: `Yakin ingin menghapus "${doc.original_filename}" milik ${applicant.name}? File lama akan diarsipkan secara privat.`,
      confirmLabel: 'Hapus Dokumen',
      onConfirm: async () => {
        setDocActionLoading(true);
        setErrorMsg('');
        setSuccessMsg('');
        try {
          await api.delete(
            `/admin/applicants/${encodeURIComponent(applicant.id)}/documents/${encodeURIComponent(doc.id)}`
          );
          setSuccessMsg(`Dokumen ${doc.doc_type} berhasil dihapus.`);
          setConfirmModal({ open: false, title: '', message: '', onConfirm: null });
          if (onRefresh) onRefresh();
        } catch (err) {
          console.error(err);
          setErrorMsg(err.response?.data?.detail || 'Gagal menghapus dokumen peserta.');
        } finally {
          setDocActionLoading(false);
        }
      },
    });
  };

  const handleSaveMcuFollowup = async () => {
    setMcuFollowupLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.put(`/admin/applicants/${encodeURIComponent(applicant.id)}/mcu-followup`, {
        first_mcu_result: mcuFirstResult,
        instructions: mcuFollowupInstructions,
        deadline: mcuFollowupDeadline,
      });
      setSuccessMsg('Pengaturan Hasil MCU Pertama & Follow Up berhasil disimpan!');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal menyimpan pengaturan Follow Up MCU.');
    } finally {
      setMcuFollowupLoading(false);
    }
  };

  const handleReviewMcuFollowup = async (decision) => {
    setMcuFollowupLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.put(`/admin/applicants/${encodeURIComponent(applicant.id)}/mcu-followup/review`, {
        decision,
        notes: mcuReviewNotes,
      });
      setSuccessMsg(
        decision === 'APPROVED'
          ? 'Hasil Follow Up MCU disetujui! Status Follow Up menjadi Selesai.'
          : 'Permintaan Follow Up ulang dikirim. Kolom upload peserta diaktifkan kembali.'
      );
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal memproses review Follow Up MCU.');
    } finally {
      setMcuFollowupLoading(false);
    }
  };

  const handleViewFollowupPdf = async () => {
    setErrorMsg('');
    setDocActionLoading(true);
    try {
      const res = await api.get(
        `/admin/applicants/${encodeURIComponent(applicant.id)}/mcu-followup/view`,
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      setPreviewDoc({
        doc: {
          doc_type: 'FOLLOW_UP_MCU',
          original_filename: applicant?.mcu_followup?.active_document?.original_filename || 'Hasil_FollowUp_MCU.pdf',
        },
        url,
        isFollowup: true,
      });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Gagal membuka PDF hasil Follow Up MCU.');
    } finally {
      setDocActionLoading(false);
    }
  };

  const handleDownloadFollowupPdf = async () => {
    await handleDownloadDoc({
      doc_type: 'FOLLOW_UP_MCU',
      original_filename: applicant?.mcu_followup?.active_document?.original_filename || 'Hasil_FollowUp_MCU.pdf',
    });
  };

  // Tab dinamis sesuai relevansi (tidak menampilkan tab kosong/tidak relevan)
  const hasFollowupTab =
    applicant?.mcu_followup?.first_mcu_result === 'NEEDS_FOLLOWUP' ||
    Boolean(applicant?.mcu_followup?.active_document);

  const tabs = [
    { key: 'status', label: 'Kelola Status Tahap' },
    { key: 'documents', label: 'Dokumen Persyaratan', badge: applicant.documents?.length || 0 },
    { key: 'mcu', label: 'Hasil MCU & Follow Up' },
    ...(hasFollowupTab
      ? [{ key: 'followup_docs', label: 'Dokumen Hasil Follow Up', badge: applicant?.mcu_followup?.active_document ? 1 : 0 }]
      : []),
    { key: 'history', label: 'Riwayat Tahap (Audit)', badge: applicant.stage_histories?.length || 0 },
    { key: 'info', label: 'Informasi Peserta' },
  ];

  const feedbackBanner = (successMsg || errorMsg) && (
    <div className="space-y-2">
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );

  const drawerFooter =
    activeTab === 'status' ? (
      <ModularFormFooter
        onCancel={handleRequestClose}
        onSubmit={handleSaveStatus}
        submitLabel="Simpan Pembaruan Status"
        loading={loading}
        isDirty={isStatusDirty}
      />
    ) : activeTab === 'mcu' ? (
      <ModularFormFooter
        onCancel={handleRequestClose}
        onSubmit={handleSaveMcuFollowup}
        submitLabel="Simpan Pengaturan MCU"
        loading={mcuFollowupLoading}
        isDirty={isMcuDirty}
      />
    ) : null;

  return (
    <>
      <ModularModal
        isOpen={isOpen}
        onClose={handleRequestClose}
        title={applicant.name}
        subtitle={`NIK: ${applicant.nik}${applicant.email ? ` • ${applicant.email}` : ''}`}
        badges={
          <>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E4000C] text-white uppercase tracking-wider">
              {applicant.current_stage.replace('STAGE_', 'Tahap ').replace('_', ' ')}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                applicant.is_local ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/20 text-indigo-300'
              }`}
            >
              {applicant.is_local ? 'Lokal Kalimantan Selatan' : 'Non-Lokal'}
            </span>
          </>
        }
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        feedback={feedbackBanner}
        footer={drawerFooter}
      >
        {/* Tab 1: Kelola Status Tahap (Grouped Modular Form Sections) */}
        {activeTab === 'status' && (
          <div className="space-y-4">
            {applicant.current_stage === 'STAGE_A_SCREENING' && (
              <FormSection
                number="01"
                title="Verifikasi Screening Berkas Awal"
                subtitle="Tentukan status kelayakan awal berkas dan identitas kandidat."
                badge={
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F1F1F1] border border-[#DDDDDD] text-[#282829]">
                    Tahap A
                  </span>
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1">
                      Status Kelengkapan Screening Awal
                    </label>
                    <select
                      name="screening_status"
                      value={statusForm.screening_status}
                      onChange={handleStatusChange}
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 focus:outline-none"
                    >
                      <option value="TERKIRIM">TERKIRIM (Baru Masuk)</option>
                      <option value="PENGECEKAN">PENGECEKAN (Review oleh HC)</option>
                      <option value="DONE">DONE (Lolos Screening)</option>
                    </select>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs flex flex-col justify-center">
                    <span className="text-[10px] font-bold uppercase text-[#596579]">Kategori Domisili</span>
                    <span className="font-bold text-[#282829] mt-0.5">
                      {applicant.is_local ? 'Lokal Kalimantan Selatan' : 'Non-Lokal'}
                    </span>
                  </div>
                </div>
              </FormSection>
            )}

            {applicant.current_stage === 'STAGE_B_BRIEFING' && (
              <>
                <FormSection
                  number="01"
                  title="Jadwal & Kehadiran Briefing K3"
                  subtitle="Atur tanggal pelaksanaan briefing dan konfirmasi kehadiran peserta."
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Tanggal Jadwal Briefing</label>
                      <input
                        type="date"
                        name="briefing_date"
                        value={statusForm.briefing_date || ''}
                        onChange={handleStatusChange}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] cursor-pointer">
                      <input
                        type="checkbox"
                        name="briefing_attended"
                        checked={statusForm.briefing_attended}
                        onChange={handleStatusChange}
                        className="w-4 h-4 text-[#E4000C] rounded border-[#DDDDDD]"
                      />
                      <span className="text-xs font-semibold text-[#282829]">Hadir &amp; Lulus Induksi Briefing</span>
                    </label>
                  </div>
                </FormSection>

                <FormSection number="02" title="Catatan Briefing K3" subtitle="Pesan atau instruksi tambahan dari tim HC.">
                  <textarea
                    rows={3}
                    name="briefing_notes"
                    value={statusForm.briefing_notes || ''}
                    onChange={handleStatusChange}
                    placeholder="Tambahkan catatan kehadiran atau pesan penting..."
                    className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                  />
                </FormSection>
              </>
            )}

            {applicant.current_stage === 'STAGE_C_MCU' && (
              <>
                <FormSection
                  number="01"
                  title="Jadwal & Lokasi Pemeriksaan MCU"
                  subtitle="Informasi waktu dan fasilitas kesehatan rekanan."
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Tanggal Pemeriksaan MCU</label>
                      <input
                        type="date"
                        name="mcu_date"
                        value={statusForm.mcu_date || ''}
                        onChange={handleStatusChange}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Lokasi Klinik / RS Rekanan</label>
                      <input
                        type="text"
                        name="mcu_location"
                        value={statusForm.mcu_location || ''}
                        onChange={handleStatusChange}
                        placeholder="Misal: Klinik Tirta Medical Centre Batulicin"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                  </div>
                </FormSection>

                <FormSection
                  number="02"
                  title="Status & Catatan Medis MCU"
                  subtitle="Ringkasan kelayakan kerja tambang dari dokter/tim medis."
                >
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Status Hasil MCU</label>
                      <select
                        name="mcu_status"
                        value={statusForm.mcu_status}
                        onChange={handleStatusChange}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm font-semibold focus:border-[#E4000C] focus:outline-none"
                      >
                        <option value="SCHEDULED">SCHEDULED (Jadwal Terdaftar)</option>
                        <option value="REVIEW">REVIEW (Sedang Dianalisis)</option>
                        <option value="FOLLOW_UP">FOLLOW_UP (Pemeriksaan Ulang)</option>
                        <option value="FIT_TO_WORK">FIT_TO_WORK (Layak Kerja Tambang)</option>
                        <option value="UNFIT">UNFIT (Tidak Memenuhi Syarat)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Catatan Dokter / Tim Medis</label>
                      <textarea
                        rows={2}
                        name="mcu_review_notes"
                        value={statusForm.mcu_review_notes || ''}
                        onChange={handleStatusChange}
                        placeholder="Catatan hasil rontgen, audiometri, atau spirometri..."
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                  </div>
                </FormSection>
              </>
            )}

            {applicant.current_stage === 'STAGE_D_REGISTRATION' && (
              <FormSection
                number="01"
                title="Ringkasan Registrasi & Kelengkapan SPDK"
                subtitle="Verifikasi seluruh 5 berkas PDF wajib sebelum pengajuan Mine Permit."
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs">
                  <span className="text-[#454545]">
                    Berkas terunggah saat ini: <strong className="text-[#282829]">{applicant.documents?.length || 0} Dokumen</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('documents')}
                    className="px-3 py-1.5 rounded-lg bg-[#282829] hover:bg-[#E4000C] text-white text-xs font-bold transition-colors self-start"
                  >
                    Buka Tab Dokumen Persyaratan
                  </button>
                </div>
              </FormSection>
            )}

            {applicant.current_stage === 'STAGE_E_MINE_PERMIT' && (
              <FormSection
                number="01"
                title="Pengajuan & Nomor Mine Permit BIB"
                subtitle="Status induksi keselamatan dan nomor izin akses operasional tambang."
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1">Status Pengajuan Mine Permit</label>
                    <select
                      name="mine_permit_status"
                      value={statusForm.mine_permit_status}
                      onChange={handleStatusChange}
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="DIAJUKAN">DIAJUKAN</option>
                      <option value="PROSES_INDUKSI">PROSES_INDUKSI</option>
                      <option value="RELEASED">RELEASED (Terbit Resmi)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1">Nomor Mine Permit</label>
                    <input
                      type="text"
                      name="mine_permit_number"
                      value={statusForm.mine_permit_number || ''}
                      onChange={handleStatusChange}
                      placeholder="Misal: BIB-MP-2026-X889"
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm font-mono focus:border-[#E4000C] focus:outline-none"
                    />
                  </div>
                </div>
              </FormSection>
            )}

            {applicant.current_stage === 'STAGE_F_ONSITE' && (
              <>
                <FormSection
                  number="01"
                  title="Status Penugasan & Kedatangan Onsite"
                  subtitle="Status pelaksanaan magang aktif dan tanggal tiba di Site BIB."
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Status Pelaksanaan Onsite</label>
                      <select
                        name="onsite_status"
                        value={statusForm.onsite_status || 'ONGOING'}
                        onChange={handleStatusChange}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm font-semibold focus:border-[#E4000C] focus:outline-none"
                      >
                        <option value="ONGOING">ONGOING: Sedang Melaksanakan Magang</option>
                        <option value="COMPLETED">COMPLETED: Selesai Magang (Alumni)</option>
                        <option value="RESIGNED">RESIGNED: Berhenti / Dropout</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Tanggal Kedatangan di Site BIB</label>
                      <input
                        type="date"
                        name="arrival_date"
                        value={statusForm.arrival_date || ''}
                        onChange={handleStatusChange}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                  </div>
                </FormSection>

                <FormSection
                  number="02"
                  title="Akomodasi & Transportasi"
                  subtitle="Informasi alokasi mess karyawan dan catatan perjalanan peserta."
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Alokasi Mess</label>
                      <input
                        type="text"
                        name="mess_allocated"
                        value={statusForm.mess_allocated || ''}
                        onChange={handleStatusChange}
                        placeholder="Misal: Mess Borneo C-12"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Info Perjalanan / Tiket</label>
                      <input
                        type="text"
                        name="flight_or_travel_info"
                        value={statusForm.flight_or_travel_info || ''}
                        onChange={handleStatusChange}
                        placeholder="Misal: Travel Darat Batulicin"
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs sm:text-sm focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                  </div>
                </FormSection>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Dokumen Persyaratan */}
        {activeTab === 'documents' && (
          <>
            <ModularCard title={`Berkas Terdaftar (${applicant.documents?.length || 0})`}>
              {(!applicant.documents || applicant.documents.length === 0) ? (
                <div className="p-6 border-2 border-dashed border-[#DDDDDD] rounded-2xl text-center text-[#596579] text-xs">
                  Belum ada dokumen yang diunggah untuk kandidat ini.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {applicant.documents.map((doc, idx) => {
                    const isReplacing = replacingDocId === doc.id;
                    return (
                      <div key={doc.id || idx} className="p-3.5 bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#E4000C]/10 text-[#E4000C] flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#282829] text-white">
                                  {doc.doc_type}
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                  Terverifikasi
                                </span>
                              </div>
                              <span className="font-semibold text-[#282829] text-xs block truncate mt-0.5">
                                {doc.original_filename}
                              </span>
                              <span className="text-[10px] text-[#596579]">
                                {doc.file_size_bytes ? `${Math.max(1, Math.round(doc.file_size_bytes / 1024))} KB` : 'PDF'}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={docActionLoading}
                              onClick={() => handleViewDoc(doc)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#282829] hover:bg-[#454545] text-white text-[11px] font-bold"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Lihat</span>
                            </button>
                            <button
                              type="button"
                              disabled={docActionLoading}
                              onClick={() => handleDownloadDoc(doc)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#282829] text-[#282829] hover:bg-[#282829]/5 text-[11px] font-bold"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Unduh</span>
                            </button>
                            <button
                              type="button"
                              disabled={docActionLoading}
                              onClick={() => {
                                setReplacingDocId(isReplacing ? null : doc.id);
                                setReplaceFile(null);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-[11px] font-bold"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Ganti File</span>
                            </button>
                            <button
                              type="button"
                              disabled={docActionLoading}
                              onClick={() => handleDeleteDoc(doc)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-[11px] font-bold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isReplacing && (
                          <div className="pt-2.5 border-t border-[#DDDDDD] space-y-2">
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={(e) => {
                                const f = e.target.files[0];
                                if (!f) { setReplaceFile(null); return; }
                                const err = validatePdfFile(f);
                                if (err) { setErrorMsg(err); setReplaceFile(null); e.target.value = ''; return; }
                                setErrorMsg('');
                                setReplaceFile(f);
                              }}
                              className="w-full bg-white border border-[#DDDDDD] rounded-lg p-1.5 text-[11px]"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={docActionLoading || !replaceFile}
                                onClick={() => handleConfirmReplace(doc)}
                                className="px-3 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-[11px] font-bold disabled:opacity-50"
                              >
                                Konfirmasi Ganti
                              </button>
                              <button
                                type="button"
                                onClick={() => { setReplacingDocId(null); setReplaceFile(null); }}
                                className="px-3 py-1.5 rounded-lg border border-[#DDDDDD] bg-white text-[#454545] text-[11px] font-semibold"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        )}

                        {doc.replacement_history?.length > 0 && (
                          <ModularAccordion
                            title="Riwayat Penggantian Dokumen"
                            badge={doc.replacement_history.length}
                          >
                            <div className="space-y-1.5">
                              {doc.replacement_history.map((rh, rIdx) => (
                                <p key={rIdx} className="text-[11px] text-[#454545]">
                                  <span className="font-mono">{rh.previous_filename}</span> →{' '}
                                  <span className="font-mono font-semibold text-[#282829]">{rh.new_filename}</span>{' '}
                                  oleh <strong>{rh.replaced_by}</strong> ({new Date(rh.replaced_at).toLocaleString('id-ID')})
                                </p>
                              ))}
                            </div>
                          </ModularAccordion>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </ModularCard>

            <ModularCard title="Upload Berkas (Admin Assist)" subtitle="Format: Khusus PDF (.pdf) • Maks. 5 MB">
              <form onSubmit={handleUploadDocument} className="space-y-3">
                <select
                  value={uploadDocType}
                  onChange={(e) => setUploadDocType(e.target.value)}
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl p-2 text-xs focus:border-[#E4000C] focus:outline-none"
                >
                  <option value="SPDK">Surat Pernyataan Diri &amp; Keluarga (SPDK)</option>
                  <option value="KTP">Kartu Tanda Penduduk (KTP)</option>
                  <option value="CV">Curriculum Vitae (CV)</option>
                  <option value="KK">Kartu Keluarga (KK)</option>
                  <option value="SURAT_PENGANTAR">Surat Pengantar Kampus / Sekolah</option>
                </select>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (!f) { setUploadFile(null); return; }
                    const err = validatePdfFile(f);
                    if (err) { setErrorMsg(err); setUploadFile(null); e.target.value = ''; return; }
                    setErrorMsg('');
                    setUploadFile(f);
                  }}
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl p-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={uploadLoading || !uploadFile}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{uploadLoading ? 'Mengunggah...' : 'Simpan & Verifikasi Berkas'}</span>
                </button>
              </form>
            </ModularCard>
          </>
        )}

        {/* Tab 3: Hasil MCU & Follow Up (Conditional Grouped Sections + Accordion) */}
        {activeTab === 'mcu' && (
          <div className="space-y-4">
            <FormSection
              number="01"
              title="Keputusan Hasil MCU Pertama"
              subtitle="Menentukan apakah kolom Upload Follow Up MCU tampil pada Dashboard peserta."
              badge={
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F1F1F1] border border-[#DDDDDD] text-[#282829]">
                  Status: {applicant?.mcu_followup?.followup_status || 'NONE'}
                </span>
              }
            >
              <select
                value={mcuFirstResult}
                onChange={(e) => setMcuFirstResult(e.target.value)}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2.5 px-3 text-xs font-semibold text-[#282829] focus:border-[#E4000C] focus:outline-none"
              >
                <option value="NOT_DONE">Belum Menjalani MCU (Kolom Follow Up Tersembunyi)</option>
                <option value="SAFE">Aman / Tidak Perlu Follow Up (Kolom Follow Up Tersembunyi)</option>
                <option value="NEEDS_FOLLOWUP">Perlu Follow Up (Aktifkan Upload di Dashboard Peserta)</option>
              </select>
            </FormSection>

            {mcuFirstResult === 'NEEDS_FOLLOWUP' && (
              <FormSection
                number="02"
                title="Instruksi & Batas Waktu Follow Up"
                subtitle="Akan langsung ditampilkan pada Dashboard Peserta yang bersangkutan."
              >
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#282829] mb-1">Batas Waktu Pengumpulan</label>
                      <input
                        type="date"
                        value={mcuFollowupDeadline}
                        onChange={(e) => setMcuFollowupDeadline(e.target.value)}
                        className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs focus:border-[#E4000C] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#282829] mb-1">Instruksi Follow Up</label>
                    <textarea
                      rows={3}
                      value={mcuFollowupInstructions}
                      onChange={(e) => setMcuFollowupInstructions(e.target.value)}
                      placeholder="Tuliskan instruksi pemeriksaan lanjutan untuk peserta..."
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs focus:border-[#E4000C] focus:outline-none"
                    />
                  </div>
                </div>
              </FormSection>
            )}

            {applicant?.mcu_followup?.history?.length > 0 && (
              <ModularAccordion
                title="Riwayat Pengaturan & Pemeriksaan Follow Up MCU"
                badge={applicant.mcu_followup.history.length}
              >
                <div className="space-y-2">
                  {applicant.mcu_followup.history.map((item, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#282829]">{item.action}</span>
                        <span className="text-[10px] font-mono text-[#596579]">
                          {item.at ? new Date(item.at).toLocaleString('id-ID') : '-'}
                        </span>
                      </div>
                      {item.notes && <p className="text-[11px] text-[#454545] mt-0.5">{item.notes}</p>}
                    </div>
                  ))}
                </div>
              </ModularAccordion>
            )}
          </div>
        )}

        {/* Tab 4: Dokumen Hasil Follow Up (Hanya tampil jika relevan) */}
        {activeTab === 'followup_docs' && hasFollowupTab && (
          <ModularCard title="Pemeriksaan Dokumen Hasil Follow Up MCU">
            {applicant?.mcu_followup?.active_document ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0 text-xs">
                    <div className="font-bold text-[#282829] truncate">
                      {applicant.mcu_followup.active_document.original_filename}
                    </div>
                    {applicant.mcu_followup.applicant_notes && (
                      <div className="text-[11px] text-[#454545] italic mt-0.5">
                        Keterangan peserta: &ldquo;{applicant.mcu_followup.applicant_notes}&rdquo;
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleViewFollowupPdf}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#282829] hover:bg-[#454545] text-white text-[11px] font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadFollowupPdf}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#282829] text-[#282829] text-[11px] font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh</span>
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={mcuReviewNotes}
                  onChange={(e) => setMcuReviewNotes(e.target.value)}
                  placeholder="Catatan pemeriksaan Admin HC (opsional)..."
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs focus:border-[#E4000C] focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={mcuFollowupLoading}
                    onClick={() => handleReviewMcuFollowup('APPROVED')}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    Setujui Follow Up (Selesai)
                  </button>
                  <button
                    type="button"
                    disabled={mcuFollowupLoading}
                    onClick={() => handleReviewMcuFollowup('REVISION_REQUIRED')}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold disabled:opacity-50"
                  >
                    Minta Follow Up Ulang
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 border-2 border-dashed border-[#DDDDDD] rounded-2xl text-center text-[#596579] text-xs">
                Peserta belum mengunggah dokumen hasil Follow Up MCU.
              </div>
            )}
          </ModularCard>
        )}

        {/* Tab 5: Riwayat Tahap (Audit) */}
        {activeTab === 'history' && (
          <ModularCard title="Log Audit Perpindahan & Aktivitas Admin HC">
            {(!applicant.stage_histories || applicant.stage_histories.length === 0) ? (
              <p className="text-xs text-[#596579]">Belum ada riwayat tercatat.</p>
            ) : (
              <div className="space-y-3">
                {applicant.stage_histories.map((h, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#282829]">
                        {h.from_stage} → <span className="text-[#E4000C]">{h.to_stage}</span>
                      </span>
                      <span className="text-[10px] font-mono text-[#596579]">
                        {h.transition_at ? new Date(h.transition_at).toLocaleString('id-ID') : '-'}
                      </span>
                    </div>
                    {h.notes && <p className="text-[#454545] text-[11px]">{h.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </ModularCard>
        )}

        {/* Tab 6: Informasi Peserta */}
        {activeTab === 'info' && (
          <ModularCard title="Biodata & Identitas Lengkap Peserta">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Nama Lengkap</span>
                <span className="font-bold text-[#282829]">{applicant.name}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">NIK Administratif</span>
                <span className="font-mono font-bold text-[#282829]">{applicant.nik}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Email Akun</span>
                <span className="font-semibold text-[#282829]">{applicant.email || '-'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Nomor WhatsApp</span>
                <span className="font-mono font-semibold text-[#282829]">{applicant.whatsapp_number || '-'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Institusi</span>
                <span className="font-semibold text-[#282829]">{applicant.institution}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Program Studi</span>
                <span className="font-semibold text-[#282829]">{applicant.major}</span>
              </div>
              <div className="sm:col-span-2 p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <span className="text-[#596579] block text-[10px] uppercase font-bold">Domisili</span>
                <span className="font-semibold text-[#282829]">{applicant.domicile}</span>
              </div>
            </div>
          </ModularCard>
        )}
      </ModularModal>

      <DocumentPreviewModal
        previewDoc={previewDoc}
        onClose={handleClosePreview}
        onDownload={handleDownloadDoc}
      />

      <ConfirmActionModal
        isOpen={confirmModal.open}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        loading={docActionLoading}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal({ open: false, title: '', message: '', onConfirm: null })}
      />
    </>
  );
};
