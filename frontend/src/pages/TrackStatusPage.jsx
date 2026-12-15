import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Halaman /cek-status:
 * Pencarian status berbasis NIK telah dinonaktifkan.
 * Mengalihkan peserta ke Dashboard Peserta jika sudah login, atau ke halaman Login jika belum.
 */
export const TrackStatusPage = () => {
  const token = localStorage.getItem('ppa_applicant_token');
  if (token) {
    return <Navigate to="/peserta/dashboard" replace />;
  }
  return <Navigate to="/login" replace />;
};
