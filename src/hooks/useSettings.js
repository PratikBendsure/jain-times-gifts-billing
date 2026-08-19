// src/hooks/useSettings.js
import { useState, useEffect, useCallback } from 'react';
import { getSettings, updateSettings, resetSettings } from '../services/database/settingsService';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';

export function useSettings() {
  const { settings, setSettings, refreshSettings } = useApp();
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (updates) => {
    setLoading(true);
    try {
      const updated = await updateSettings(updates);
      setSettings(updated);
      toast.success('Shop settings saved successfully');
      return updated;
    } catch (err) {
      toast.error('Failed to update settings: ' + err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      const reset = await resetSettings();
      setSettings(reset);
      toast.success('Settings restored to factory defaults');
      return reset;
    } catch (err) {
      toast.error('Failed to reset settings: ' + err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    settings,
    loading,
    updateSettings: handleUpdate,
    resetSettings: handleReset,
    refreshSettings,
  };
}
