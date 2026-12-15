import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { ToastStack } from '../components/modular/ToastNotification';

const ToastContext = createContext(null);

export const extractSafeErrorMessage = (err, fallback = 'Terjadi kesalahan saat memproses data. Silakan coba kembali.') => {
  if (!err) return fallback;
  if (!err.response && (err.code === 'ERR_NETWORK' || err.message === 'Network Error')) {
    return 'Koneksi ke server gagal. Pastikan backend sedang berjalan dan coba kembali.';
  }
  const detail = err.response?.data?.detail || err.response?.data?.message;
  if (typeof detail === 'string' && detail.trim().length > 0 && detail.length <= 240) {
    // Hindari menampilkan stack trace / SQL / token internal
    if (/select\s+|insert\s+|update\s+|delete\s+from|syntaxerror|typeerror|stack|traceback/i.test(detail)) {
      return fallback;
    }
    return detail.trim();
  }
  const status = err.response?.status;
  if (status === 401) return 'Sesi login tidak valid atau telah kedaluwarsa. Silakan login kembali.';
  if (status === 403) return 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.';
  if (status === 404) return 'Data yang diminta tidak ditemukan.';
  if (status === 413) return 'Ukuran file melebihi batas maksimal yang diperbolehkan.';
  if (status >= 500) return 'Terjadi gangguan pada server. Silakan coba kembali beberapa saat lagi.';
  return fallback;
};

export const formatMissingFieldsMessage = (missingLabels) => {
  if (!missingLabels || missingLabels.length === 0) return '';
  if (missingLabels.length <= 3) {
    if (missingLabels.length === 1) {
      return `Formulir belum lengkap. Silakan isi ${missingLabels[0]}.`;
    }
    const last = missingLabels[missingLabels.length - 1];
    const head = missingLabels.slice(0, -1).join(', ');
    return `Formulir belum lengkap. Silakan isi ${head}, dan ${last}.`;
  }
  const firstThree = missingLabels.slice(0, 3).join(', ');
  const restCount = missingLabels.length - 3;
  return `Formulir belum lengkap. Silakan isi ${firstThree}, dan ${restCount} kolom wajib lainnya.`;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const removeToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', customDuration) => {
      if (!message) return null;
      const normalizedMsg = String(message).trim();
      const duration =
        typeof customDuration === 'number'
          ? customDuration
          : type === 'error'
          ? 5500
          : 3500;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setToasts((prev) => {
        // Hindari duplikat pesan identik yang masih aktif
        const filtered = prev.filter(
          (t) => !(t.message === normalizedMsg && t.type === type)
        );
        return [...filtered.slice(-3), { id, message: normalizedMsg, type }];
      });

      timersRef.current[id] = setTimeout(() => {
        removeToast(id);
      }, duration);

      return id;
    },
    [removeToast]
  );

  const toastApi = {
    show: addToast,
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur),
    warning: (msg, dur) => addToast(msg, 'warning', dur),
    info: (msg, dur) => addToast(msg, 'info', dur),
    dismiss: removeToast,
  };

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      <ToastStack toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      show: () => {},
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
      dismiss: () => {},
    };
  }
  return ctx;
};

