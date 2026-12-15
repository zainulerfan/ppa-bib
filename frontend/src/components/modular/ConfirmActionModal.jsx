import React from 'react';
import { AlertCircle } from 'lucide-react';

export const ConfirmActionModal = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  onConfirm,
  onCancel,
  loading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-5 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E4000C]/10 text-[#E4000C] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#282829]">{title}</h3>
              <p className="text-xs text-[#454545] mt-1 leading-relaxed">{message}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-3.5 bg-[#F5F5F5] border-t border-[#DDDDDD] flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F1F1F1] text-[#454545] text-xs font-bold transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold transition-colors disabled:opacity-50"
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

