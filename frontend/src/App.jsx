import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ApplicantLoginPage } from './pages/ApplicantLoginPage';
import { ApplicantDashboardPage } from './pages/ApplicantDashboardPage';
import { BoardPage } from './pages/BoardPage';
import { RegisterPage } from './pages/RegisterPage';
import { TrackStatusPage } from './pages/TrackStatusPage';
import { LandingPage } from './pages/LandingPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<ApplicantLoginPage />} />
            <Route path="/peserta/dashboard" element={<ApplicantDashboardPage />} />
            <Route path="/hc-login" element={<LoginPage />} />
            <Route path="/cek-status" element={<TrackStatusPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/board" element={<BoardPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
