import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    container: 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]',
    icon: CheckCircle2,
    iconColor: 'text-[#166534]',
  },
  error: {
    container: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]',
    icon: AlertCircle,
    iconColor: 'text-[#991B1B]',
  },
  warning: {
    container: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]',
    icon: AlertTriangle,
    iconColor: 'text-[#92400E]',
  },
  info: {
    container: 'bg-[#DBEAFE] border-[#93C5FD] text-[#1E40AF]',
    icon: Info,
    iconColor: 'text-[#1E40AF]',
  },
};

export const ToastItem = ({ toast, onClose }) => {
  const variant = TOAST_STYLES[toast.type] || TOAST_STYLES.success;
  const Icon = variant.icon;

  return (
    <div
      role="status"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-xl border text-xs sm:text-sm font-bold pointer-events-auto transition-all duration-200 ${variant.container}`}
    >
      <Icon className={`w-5 h-5 shrink-0 ${variant.iconColor}`} />
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={() => onClose && onClose(toast.id)}
        aria-label="Tutup notifikasi"
        className="p-1 rounded-lg text-current opacity-70 hover:opacity-100 hover:bg-black/5 transition-all shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastStack = ({ toasts = [], onClose }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-[96px] left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-2rem)] max-w-[440px] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="w-full hc-toast-enter">
          <ToastItem toast={toast} onClose={onClose} />
        </div>
      ))}
    </div>
  );
};

// Backward-compatible single toast wrapper
export const ToastNotification = ({ toast, onClose, duration = 3500 }) => {
  useEffect(() => {
    if (!toast) return undefined;
    const ms = toast.type === 'error' ? Math.max(duration, 5500) : duration;
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, ms);
    return () => clearTimeout(timer);
  }, [toast, duration, onClose]);

  if (!toast) return null;
  return <ToastStack toasts={[toast]} onClose={onClose} />;
};
