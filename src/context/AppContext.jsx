// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSettings } from '../services/database/settingsService';
import { seedProducts } from '../services/database/productService';
import { seedCustomers } from '../services/database/customerService';
import { getDB } from '../services/database/indexedDB';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const [initError, setInitError] = useState(null);

  const initApp = useCallback(async () => {
    try {
      // Initialize DB
      await getDB();
      // Load settings
      const s = await getSettings();
      setSettings(s);
      // Seed initial data if needed
      await seedProducts();
      await seedCustomers();
      setInitialized(true);
    } catch (err) {
      console.error('App initialization failed:', err);
      setInitError(err.message);
    }
  }, []);

  useEffect(() => {
    initApp();
  }, [initApp]);

  const refreshSettings = useCallback(async () => {
    const s = await getSettings();
    setSettings(s);
  }, []);

  return (
    <AppContext.Provider value={{ settings, setSettings, refreshSettings, initialized, initError }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
