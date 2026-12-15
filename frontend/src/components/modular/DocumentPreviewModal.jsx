import React from 'react';
import { Download, X } from 'lucide-react';

export const DocumentPreviewModal = ({ previewDoc, onClose, onDownload }) => {
  if (!previewDoc) return null;

  const formatBytes = (bytes) => {
    if (!bytes || Number.isNaN(Number(bytes))) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const sizeLabel = formatBytes(previewDoc.doc?.file_size_bytes);
  const dateLabel = previewDoc.doc?.uploaded_at
    ? new Date(previewDoc.doc.uploaded_at).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 bg-[#282829] text-white flex items-center justify-between gap-3 border-b border-[#454545]/50 border-t-4 border-t-[#E4000C]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {previewDoc.doc?.doc_type && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E4000C] text-white shrink-0">
                  {previewDoc.doc.doc_type}
                </span>
              )}
              <span className="text-xs sm:text-sm font-bold truncate">
                {previewDoc.doc?.original_filename || 'Dokumen.pdf'}
              </span>
            </div>
            {(sizeLabel || dateLabel) && (
              <div className="text-[11px] text-white/75 mt-0.5 flex flex-wrap items-center gap-2">
                {sizeLabel && <span>Ukuran: {sizeLabel}</span>}
                {sizeLabel && dateLabel && <span>•</span>}
                {dateLabel && <span>Diunggah: {dateLabel}</span>}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onDownload && (
              <button
                type="button"
                onClick={() => onDownload(previewDoc.doc)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-[#F1F1F1]">
          <iframe
            title={`Pratinjau ${previewDoc.doc?.original_filename || 'PDF'}`}
            src={previewDoc.url}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};

