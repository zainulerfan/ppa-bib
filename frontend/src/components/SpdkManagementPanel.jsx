import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { ModularModal } from './modular/ModularModal';
import { ModularCard } from './modular/ModularCard';
import { DocumentPreviewModal } from './modular/DocumentPreviewModal';
import { ConfirmActionModal } from './modular/ConfirmActionModal';
import { PPALoader } from './PPALoader';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const SpdkManagementDrawer = ({ isOpen, onClose }) => {
  const [spdkInfo, setSpdkInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const fetchSpdk = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/documents/spdk');
      setSpdkInfo(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Gagal memuat informasi dokumen SPDK.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSpdk();
      setSuccess('');
      setError('');
      setSelectedFile(null);
    }
  }, [isOpen]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSuccess('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Hanya file berformat PDF (.pdf) yang diperbolehkan.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10 MB.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    setError('');
    setSelectedFile(file);
  };

  const handleUploadOrReplace = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (spdkInfo?.active) {
        await api.put('/admin/documents/spdk', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Dokumen SPDK berhasil diperbarui.');
      } else {
        await api.post('/admin/documents/spdk', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Dokumen SPDK berhasil diunggah dan diaktifkan.');
      }
      setSelectedFile(null);
      await fetchSpdk();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Gagal mengunggah dokumen SPDK.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePreview = async () => {
    try {
      const res = await api.get('/admin/documents/spdk/download', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      setPreviewDoc({
        doc: {
          doc_type: 'SPDK',
          original_filename: spdkInfo?.document?.original_filename || 'SPDK_Resmi_PPA_BIB.pdf',
        },
        url,
      });
    } catch {
      setError('Gagal membuka pratinjau dokumen SPDK.');
    }
  };

  const handleDownload = async () => {
    try {
      const res = await api.get('/admin/documents/spdk/download', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', spdkInfo?.document?.original_filename || 'SPDK_Resmi_PPA_BIB.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setError('Gagal mengunduh dokumen SPDK.');
    }
  };

  const handleConfirmDelete = async () => {
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await api.delete('/admin/documents/spdk');
      setSuccess('Dokumen SPDK berhasil dihapus.');
      setConfirmDeleteOpen(false);
      await fetchSpdk();
    } catch (err) {
      setError(err.response?.data?.detail || 'Gagal menghapus dokumen SPDK.');
    } finally {
      setSubmitting(false);
    }
  };

  const doc = spdkInfo?.document;

  return (
    <>
      <ModularModal
        isOpen={isOpen}
        onClose={onClose}
        title="Manajemen Dokumen SPDK"
        subtitle="Dokumen Resmi PT Putra Perkasa Abadi – Site Borneo Indobara"
        badges={
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
              spdkInfo?.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/15 text-slate-200'
            }`}
          >
            {spdkInfo?.active ? 'Status: Aktif' : 'Status: Tidak Aktif'}
          </span>
        }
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
      >
        <ModularCard title="Dokumen SPDK Aktif Saat Ini">
          {loading ? (
            <PPALoader size="medium" text="Memuat informasi dokumen SPDK..." />
          ) : spdkInfo?.active && doc ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E4000C]/10 text-[#E4000C] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1 text-xs space-y-1">
                  <div className="font-bold text-[#282829] break-all">{doc.original_filename}</div>
                  <div className="text-[#454545]">Ukuran: <span className="font-mono font-semibold">{formatBytes(doc.file_size_bytes)}</span></div>
                  <div className="text-[#596579]">
                    Diperbarui: {doc.updated_at ? new Date(doc.updated_at).toLocaleString('id-ID') : '-'}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePreview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#282829] hover:bg-[#454545] text-white text-xs font-bold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Pratinjau PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#282829] text-[#282829] hover:bg-[#282829]/5 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl border-2 border-dashed border-[#DDDDDD] text-center text-xs text-[#596579]">
              Belum ada dokumen SPDK aktif.
            </div>
          )}
        </ModularCard>

        <ModularCard
          title={spdkInfo?.active ? 'Perbarui / Ganti Dokumen SPDK' : 'Unggah Dokumen SPDK Baru'}
          subtitle="Khusus PDF (.pdf) • Maks. 10 MB • Tersimpan permanen di penyimpanan privat."
        >
          <form onSubmit={handleUploadOrReplace} className="space-y-3">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl p-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={submitting || !selectedFile}
              className="w-full py-2.5 px-4 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{submitting ? 'Menyimpan...' : spdkInfo?.active ? 'Perbarui Dokumen SPDK' : 'Unggah & Aktifkan SPDK'}</span>
            </button>
          </form>
        </ModularCard>
      </ModularModal>

      <DocumentPreviewModal
        previewDoc={previewDoc}
        onClose={() => {
          if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
          setPreviewDoc(null);
        }}
        onDownload={handleDownload}
      />

      <ConfirmActionModal
        isOpen={confirmDeleteOpen}
        title="Hapus Dokumen SPDK Aktif"
        message="Peserta tidak akan dapat mengunduh dokumen SPDK hingga Anda mengunggah dokumen baru. Lanjutkan?"
        confirmLabel="Hapus SPDK"
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
};
