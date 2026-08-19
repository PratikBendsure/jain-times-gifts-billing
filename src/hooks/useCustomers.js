// src/hooks/useCustomers.js
import { useState, useEffect, useCallback } from 'react';
import {
  getAllCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
} from '../services/database/customerService';
import toast from 'react-hot-toast';

export function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllCustomers();
      setCustomers(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleAddCustomer = async (data) => {
    try {
      const newCustomer = await addCustomer(data);
      setCustomers((prev) => [newCustomer, ...prev]);
      toast.success(`Customer "${newCustomer.name}" added`);
      return newCustomer;
    } catch (err) {
      toast.error(err.message || 'Failed to add customer');
      throw err;
    }
  };

  const handleUpdateCustomer = async (id, updates) => {
    try {
      const updated = await updateCustomer(id, updates);
      setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
      toast.success('Customer details updated');
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to update customer');
      throw err;
    }
  };

  const handleDeleteCustomer = async (id, name) => {
    try {
      await deleteCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      toast.success(`Customer "${name || 'record'}" removed`);
    } catch (err) {
      toast.error(err.message || 'Failed to remove customer');
      throw err;
    }
  };

  return {
    customers,
    loading,
    error,
    refreshCustomers: fetchCustomers,
    addCustomer: handleAddCustomer,
    updateCustomer: handleUpdateCustomer,
    deleteCustomer: handleDeleteCustomer,
  };
}
