import React from 'react';
import { Save } from 'lucide-react';

export const ModularFormFooter = ({
  onCancel,
  onSubmit,
  submitLabel = 'Simpan Perubahan',
  cancelLabel = 'Batal',
  disabled = false,
  loading = false,
  isDirty = true,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="flex items-center gap-2">
        {isDirty ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E4000C]/10 border border-[#E4000C]/25 text-[#E4000C] text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E4000C]" />
            Perubahan belum disimpan
          </span>
        ) : (
          <span className="text-[11px] text-[#828890]">Semua perubahan tersimpan</span>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F1F1F1] text-[#454545] text-xs font-bold transition-colors disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || loading || !isDirty}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{loading ? 'Menyimpan...' : submitLabel}</span>
        </button>
      </div>
    </div>
  );
};
