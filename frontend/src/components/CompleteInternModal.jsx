import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useToast, extractSafeErrorMessage } from '../context/ToastContext';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ModularModal } from './modular/ModularModal';
import { FormSection } from './modular/FormSection';
import { ModularFormFooter } from './modular/ModularFormFooter';

export const CompleteInternModal = ({ intern, isOpen, onClose, onSuccess }) => {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    actual_end_date: today,
    completion_result: 'SELESAI',
    evaluation_notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (intern && isOpen) {
      setForm({
        actual_end_date: today,
        completion_result: 'SELESAI',
        evaluation_notes: '',
      });
      setError('');
    }
  }, [intern?.id, isOpen]);

  if (!isOpen || !intern) return null;

  const handleConfirm = async () => {
    if (!form.actual_end_date) {
      const msg = 'Formulir belum lengkap. Silakan isi Tanggal Selesai Aktual.';
      setError(msg);
      toast.warning(msg);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post(`/admin/interns/${encodeURIComponent(intern.id)}/complete`, form);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      const errMsg = extractSafeErrorMessage(err, 'Gagal menyelesaikan masa magang.');
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const p = intern.placement || {};

  return (
    <ModularModal
      isOpen={isOpen}
      onClose={onClose}
      title="KONFIRMASI PENYELESAIAN MASA MAGANG"
      subtitle={`Memindahkan ${intern.name} ke Arsip Peserta Magang Selesai`}
      badges={
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E4000C] text-white uppercase tracking-wider">
          Arsip Alumni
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
          submitLabel="Konfirmasi Selesai Magang"
          loading={loading}
          isDirty={Boolean(form.actual_end_date)}
        />
      }
    >
      {/* 01. Informasi Peserta */}
      <FormSection number="01" title="Informasi Peserta">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Nama &amp; No. Registrasi</span>
            <span className="font-bold text-[#282829]">{intern.name} ({p.registration_number || intern.id})</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
            <span className="text-[10px] font-bold uppercase text-[#828890] block">Departemen &amp; Lokasi</span>
            <span className="font-semibold text-[#282829]">{p.department || '-'} • {p.site_location || '-'}</span>
          </div>
        </div>
      </FormSection>

      {/* 02. Informasi Penyelesaian */}
      <FormSection number="02" title="Informasi Penyelesaian Masa Magang">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#828890] block">Tanggal Mulai Magang</span>
              <span className="font-mono font-bold text-[#282829]">{p.start_date || '-'}</span>
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Tanggal Selesai Aktual <span className="text-[#E4000C]">*</span></label>
              <input
                type="date"
                required
                value={form.actual_end_date}
                onChange={(e) => setForm((prev) => ({ ...prev, actual_end_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#282829] mb-1">Hasil Penyelesaian</label>
            <select
              value={form.completion_result}
              onChange={(e) => setForm((prev) => ({ ...prev, completion_result: e.target.value }))}
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 font-semibold focus:border-[#E4000C] focus:outline-none"
            >
              <option value="SELESAI">SELESAI</option>
              <option value="SELESAI_DENGAN_CATATAN">SELESAI DENGAN CATATAN</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#282829] mb-1">Catatan Evaluasi Admin HC</label>
            <textarea
              rows={3}
              value={form.evaluation_notes}
              onChange={(e) => setForm((prev) => ({ ...prev, evaluation_notes: e.target.value }))}
              placeholder="Ringkasan performa, kehadiran, atau catatan sertifikat..."
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 focus:border-[#E4000C] focus:outline-none"
            />
          </div>
        </div>
      </FormSection>

      {/* 03. Konfirmasi */}
      <FormSection number="03" title="Ringkasan Perubahan Status">
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Status peserta akan berubah menjadi <strong>SELESAI</strong> dan dipindahkan ke <strong>Peserta Magang Selesai (Arsip Alumni)</strong>. Seluruh data, dokumen, riwayat seleksi A–F, dan akun login peserta tetap dipertahankan.
          </span>
        </div>
      </FormSection>
    </ModularModal>
  );
};

