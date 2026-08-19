// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Billing from './pages/Billing';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import BackupRestore from './pages/BackupRestore';
import Spinner from './components/UI/Spinner';

function AppRoutes() {
  const { initialized, initError } = useApp();

  if (initError) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-surface text-center p-6 space-y-3">
        <div className="p-4 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30">
          <p className="font-bold text-lg">System Initialization Failed</p>
          <p className="text-xs text-gray-300 mt-1">{initError}</p>
        </div>
      </div>
    );
  }

  if (!initialized) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-surface space-y-3">
        <Spinner size={40} />
        <p className="text-xs text-gray-400 font-semibold tracking-wider uppercase">
          Loading JAIN TIMES & GIFTS POS...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="billing" element={<Billing />} />
        <Route path="products" element={<Products />} />
        <Route path="customers" element={<Customers />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="backup" element={<BackupRestore />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1a1a2e',
              color: '#f3f4f6',
              border: '1px solid #2a2a4a',
              borderRadius: '0.75rem',
              fontSize: '0.85rem',
              fontWeight: 500,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </BrowserRouter>
    </AppProvider>
  );
}
