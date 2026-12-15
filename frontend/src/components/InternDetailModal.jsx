import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { ModularModal } from './modular/ModularModal';
import { FormSection } from './modular/FormSection';
import { ModularFormFooter } from './modular/ModularFormFooter';

export const InternDetailModal = ({ intern, mode = 'active', isOpen, onClose, onRefresh }) => {
  const isAlumni = mode === 'alumni';
  const [activeTab, setActiveTab] = useState('info');
  const [placementForm, setPlacementForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (intern && isOpen) {
      setPlacementForm({ ...(intern.placement || {}) });
      setActiveTab('info');
      setSuccess('');
      setError('');
    }
  }, [intern?.id, isOpen]);

  if (!isOpen || !intern) return null;

  const isDirty = !isAlumni && JSON.stringify(placementForm) !== JSON.stringify(intern.placement || {});

  const handleSavePlacement = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.put(`/admin/interns/${encodeURIComponent(intern.id)}/placement`, placementForm);
      setSuccess('Informasi penempatan & periode magang berhasil diperbarui.');
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.response?.data?.detail || 'Gagal memperbarui penempatan.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = isAlumni
    ? [
        { key: 'info', label: 'Informasi Peserta' },
        { key: 'selection', label: 'Riwayat Seleksi', badge: intern.stage_histories?.length || 0 },
        { key: 'placement', label: 'Riwayat Penempatan' },
        { key: 'documents', label: 'Dokumen', badge: intern.documents?.length || 0 },
        { key: 'history', label: 'Riwayat Magang', badge: intern.internship_history?.length || 0 },
        { key: 'completion', label: 'Informasi Penyelesaian' },
      ]
    : [
        { key: 'info', label: 'Informasi Peserta' },
        { key: 'placement', label: 'Penempatan Magang' },
        { key: 'documents', label: 'Dokumen Peserta', badge: intern.documents?.length || 0 },
        { key: 'selection', label: 'Riwayat Seleksi', badge: intern.stage_histories?.length || 0 },
        { key: 'history', label: 'Riwayat Magang', badge: intern.internship_history?.length || 0 },
      ];

  return (
    <ModularModal
      isOpen={isOpen}
      onClose={onClose}
      title={intern.name}
      subtitle={`${intern.placement?.registration_number || intern.id} • NIK: ${intern.nik}`}
      badges={
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
            isAlumni ? 'bg-blue-500/25 text-blue-200' : 'bg-emerald-500/25 text-emerald-300'
          }`}
        >
          {isAlumni ? 'Arsip Alumni • SELESAI' : `Magang Aktif • ${intern.placement?.internship_status || 'AKTIF'}`}
        </span>
      }
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      feedback={
        (success || error) && (
          <div className="space-y-2">
            {success && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )
      }
      footer={
        !isAlumni && activeTab === 'placement' ? (
          <ModularFormFooter
            onCancel={onClose}
            onSubmit={handleSavePlacement}
            submitLabel="Simpan Penempatan"
            loading={loading}
            isDirty={isDirty}
          />
        ) : null
      }
    >
      {activeTab === 'info' && (
        <FormSection number="01" title="Biodata Lengkap Peserta">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Nama Lengkap</span>
              <span className="font-bold text-[#282829]">{intern.name}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Email Akun</span>
              <span className="font-semibold text-[#282829]">{intern.email || '-'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Institusi</span>
              <span className="font-semibold text-[#282829]">{intern.institution}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Program Studi</span>
              <span className="font-semibold text-[#282829]">{intern.major}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">WhatsApp</span>
              <span className="font-mono font-semibold text-[#282829]">{intern.whatsapp_number || '-'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Domisili</span>
              <span className="font-semibold text-[#282829]">{intern.domicile}</span>
            </div>
          </div>
        </FormSection>
      )}

      {activeTab === 'placement' && (
        <FormSection
          number="01"
          title={isAlumni ? 'Riwayat Penempatan Magang (Read-Only)' : 'Edit Informasi Penempatan & Periode Magang'}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#282829] mb-1">Departemen</label>
              <input
                type="text"
                disabled={isAlumni}
                value={placementForm.department || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, department: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Posisi / Bagian</label>
              <input
                type="text"
                disabled={isAlumni}
                value={placementForm.position || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, position: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Lokasi / Site</label>
              <input
                type="text"
                disabled={isAlumni}
                value={placementForm.site_location || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, site_location: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Pembimbing / Mentor</label>
              <input
                type="text"
                disabled={isAlumni}
                value={placementForm.mentor_name || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, mentor_name: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Tanggal Mulai</label>
              <input
                type="date"
                disabled={isAlumni}
                value={placementForm.start_date || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, start_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            <div>
              <label className="block font-bold text-[#282829] mb-1">Rencana Selesai</label>
              <input
                type="date"
                disabled={isAlumni}
                value={placementForm.planned_end_date || ''}
                onChange={(e) => setPlacementForm((p) => ({ ...p, planned_end_date: e.target.value }))}
                className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 disabled:opacity-75"
              />
            </div>
            {!isAlumni && (
              <div>
                <label className="block font-bold text-[#282829] mb-1">Status Magang</label>
                <select
                  value={placementForm.internship_status || 'AKTIF'}
                  onChange={(e) => setPlacementForm((p) => ({ ...p, internship_status: e.target.value }))}
                  className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 font-semibold"
                >
                  <option value="MENUNGGU_MULAI">MENUNGGU MULAI</option>
                  <option value="AKTIF">AKTIF</option>
                  <option value="DIPERPANJANG">DIPERPANJANG</option>
                </select>
              </div>
            )}
          </div>
        </FormSection>
      )}

      {activeTab === 'documents' && (
        <FormSection number="01" title={`Dokumen Persyaratan (${intern.documents?.length || 0})`}>
          {intern.documents?.length > 0 ? (
            <div className="space-y-2">
              {intern.documents.map((d, idx) => (
                <div key={d.id || idx} className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-center gap-3 text-xs">
                  <FileText className="w-4 h-4 text-[#E4000C] shrink-0" />
                  <div>
                    <span className="font-bold text-[#282829] block">{d.doc_type}</span>
                    <span className="text-[11px] font-mono text-[#596579]">{d.original_filename}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#596579]">Belum ada dokumen tersimpan.</p>
          )}
        </FormSection>
      )}

      {activeTab === 'selection' && (
        <FormSection number="01" title="Riwayat Seleksi Tahap A – F & Keputusan Penerimaan">
          <div className="space-y-2 text-xs">
            {(intern.stage_histories || []).map((h, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <div className="flex justify-between font-bold text-[#282829]">
                  <span>{h.from_stage} → <span className="text-[#E4000C]">{h.to_stage}</span></span>
                  <span className="text-[10px] font-mono text-[#596579]">
                    {h.transition_at ? new Date(h.transition_at).toLocaleString('id-ID') : '-'}
                  </span>
                </div>
                {h.notes && <p className="text-[#454545] mt-1">{h.notes}</p>}
              </div>
            ))}
          </div>
        </FormSection>
      )}

      {activeTab === 'history' && (
        <FormSection number="01" title="Riwayat Audit Masa Magang">
          <div className="space-y-2 text-xs">
            {(intern.internship_history || []).map((h, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
                <div className="flex justify-between font-bold text-[#282829]">
                  <span>{h.action} ({h.by})</span>
                  <span className="text-[10px] font-mono text-[#596579]">
                    {h.at ? new Date(h.at).toLocaleString('id-ID') : '-'}
                  </span>
                </div>
                {h.notes && <p className="text-[#454545] mt-1">{h.notes}</p>}
              </div>
            ))}
          </div>
        </FormSection>
      )}

      {activeTab === 'completion' && isAlumni && (
        <FormSection number="01" title="Informasi Penyelesaian Masa Magang">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Hasil Penyelesaian</span>
              <span className="font-bold text-emerald-700">{intern.completion?.completion_result || 'SELESAI'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Tanggal Selesai Aktual</span>
              <span className="font-mono font-bold text-[#282829]">{intern.completion?.actual_end_date || '-'}</span>
            </div>
            <div className="md:col-span-2 p-3 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]">
              <span className="text-[10px] font-bold uppercase text-[#596579] block">Catatan Evaluasi Admin HC</span>
              <p className="text-[#454545] mt-1">{intern.completion?.evaluation_notes || '-'}</p>
            </div>
          </div>
        </FormSection>
      )}
    </ModularModal>
  );
};

