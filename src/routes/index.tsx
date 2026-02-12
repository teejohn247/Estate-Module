import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Dashboard from './EstateModule/Dashboard';
import Residents from './EstateModule/Residents';
import Guests from './EstateModule/Guests';
import Reports from './EstateModule/Reports';
import Settings from './EstateModule/Settings';
import Login from './Auth/Login';
import { useAuthContext } from '../contexts/AuthContext';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuthContext();
  const location = useLocation();

  // Debug auth state
  console.log('Protected Route State:', { isAuthenticated, loading, path: location.pathname });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-900 via-green-800 to-emerald-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-500"></div>
          <p className="mt-4 text-green-200">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('Not authenticated, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuthContext();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/estate-module" replace />
          ) : (
            <Login />
          )
        }
      />

      {/* Estate Admin Routes */}
      <Route
        path="/estate-module"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="residents" element={<Residents />} />
        <Route path="guests" element={<Guests />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Fallback route */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? "/estate-module" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
};

export default AppRoutes; 