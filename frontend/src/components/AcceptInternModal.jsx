import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useToast, extractSafeErrorMessage, formatMissingFieldsMessage } from '../context/ToastContext';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ModularModal } from './modular/ModularModal';
import { FormSection } from './modular/FormSection';
import { ModularFormFooter } from './modular/ModularFormFooter';

export const AcceptInternModal = ({ applicant, isOpen, onClose, onSuccess }) => {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    registration_number: '',
    position: '',
    department: '',
    site_location: 'Site Borneo Indobara (BIB)',
    mentor_name: '',
    start_date: today,
    planned_end_date: '',
    decision_date: today,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (applicant && isOpen) {
      setForm({
        registration_number: `PPA-BIB-${String(applicant.nik || '').slice(-4)}-${new Date().getFullYear()}`,
        position: '',
        department: '',
        site_location: 'Site Borneo Indobara (BIB)',
        mentor_name: '',
        start_date: today,
        planned_end_date: '',
        decision_date: today,
        notes: '',
      });
      setError('');
    }
  }, [applicant?.id, isOpen]);

  if (!isOpen || !applicant) return null;

  const isValid = Boolean(form.department.trim() && form.start_date && form.planned_end_date);

  const handleConfirm = async () => {
    const missing = [];
    if (!form.department.trim()) missing.push('Departemen');
    if (!form.start_date) missing.push('Tanggal Mulai Magang');
    if (!form.planned_end_date) missing.push('Tanggal Selesai Rencana');
    if (missing.length > 0) {
      const msg = formatMissingFieldsMessage(missing);
      setError(msg);
      toast.warning(msg);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post(`/admin/applicants/${encodeURIComponent(applicant.id)}/accept`, form);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      const errMsg = extractSafeErrorMessage(err, 'Gagal memproses penerimaan peserta magang.');
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModularModal
      isOpen={isOpen}
      onClose={onClose}
      title="KONFIRMASI PENERIMAAN PESERTA MAGANG"
      subtitle={`Memindahkan ${applicant.name} dari Seleksi Kandidat ke Peserta Magang Aktif`}
      badges={
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-300 uppercase tracking-wider">
          Keputusan: DITERIMA
        </span>
      }
      feedback={
        error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )
      }
      footer={
        <ModularFormFooter
          onCancel={onClose}
          onSubmit={handleConfirm}
          submitLabel="Konfirmasi Penerimaan"
          loading={loading}
          isDirty={isValid}
        />
      }
    >
      {/* 01. Informasi Peserta (Otomatis) */}
      <FormSection number="01" title="Informasi Peserta" subtitle="Diambil otomatis dari data pendaftaran kandidat.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Nama Lengkap</span>
            <span className="font-bold text-[#282829]">{applicant.name}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Email</span>
            <span className="font-semibold text-[#282829]">{applicant.email || '-'}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">NIK Administratif</span>
            <span className="font-mono font-semibold text-[#282829]">{applicant.nik}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Nomor WhatsApp</span>
            <span className="font-mono font-semibold text-[#282829]">{applicant.whatsapp_number || '-'}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Institusi</span>
            <span className="font-semibold text-[#282829]">{applicant.institution}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Program Studi</span>
            <span className="font-semibold text-[#282829]">{applicant.major}</span>
          </div>
        </div>
      </FormSection>

      {/* 02. Informasi Penempatan */}
      <FormSection number="02" title="Informasi Penempatan" subtitle="Lengkapi unit penempatan, pembimbing, dan periode magang.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#282829] mb-1">Nomor Registrasi / ID Peserta</label>
            <input
              type="text"
              value={form.registration_number}
              onChange={(e) => setForm((p) => ({ ...p, registration_number: e.target.value }))}
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 font-mono focus:border-[#E4000C] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#282829] mb-1">Posisi / Bagian Penempatan</label>
            <input
              type="text"
              value={form.position}
              onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
              placeholder="Misal: Intern Mine Planning"
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#282829] mb-1">Departemen <span className="text-[#E4000C]">*</span></label>
            <input
              type="text"
              required
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              placeholder="Misal: Engineering / Plant / HCGA / HSE"
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#282829] mb-1">Lokasi Kerja / Site</label>
            <input
              type="text"
              value={form.site_location}
              onChange={(e) => setForm((p) => ({ ...p, site_location: e.target.value }))}
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#282829] mb-1">Nama Pembimbing / Mentor</label>
            <input
              type="text"
              value={form.mentor_name}
              onChange={(e) => setForm((p) => ({ ...p, mentor_name: e.target.value }))}
              placeholder="Nama pembimbing lapangan"
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-[#282829] mb-1">Tgl Mulai <span className="text-[#E4000C]">*</span></label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-2.5 focus:border-[#E4000C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Rencana Selesai <span className="text-[#E4000C]">*</span></label>
              <input
                type="date"
                required
                value={form.planned_end_date}
                onChange={(e) => setForm((p) => ({ ...p, planned_end_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-2.5 focus:border-[#E4000C] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </FormSection>

      {/* 03. Keputusan Penerimaan */}
      <FormSection number="03" title="Keputusan Penerimaan">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Status Keputusan: DITERIMA</span>
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Tanggal Keputusan</label>
              <input
                type="date"
                value={form.decision_date}
                onChange={(e) => setForm((p) => ({ ...p, decision_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#282829] mb-1">Catatan Admin HC</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Catatan penerimaan atau instruksi hari pertama..."
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
        </div>
      </FormSection>
    </ModularModal>
  );
};

