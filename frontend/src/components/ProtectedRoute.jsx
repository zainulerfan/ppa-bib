import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PPALoader } from './PPALoader';

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PPALoader size="large" fullScreen text="Memverifikasi sesi HC PPA..." />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/hc-login" replace />;
};

