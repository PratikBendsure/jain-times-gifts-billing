// src/hooks/useInvoices.js
import { useState, useEffect, useCallback } from 'react';
import {
  getAllInvoices,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  INVOICE_STATUS,
} from '../services/database/invoiceService';
import toast from 'react-hot-toast';

export function useInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllInvoices();
      setInvoices(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleCreateInvoice = async (invoiceData) => {
    try {
      const created = await createInvoice(invoiceData);
      setInvoices((prev) => [created, ...prev]);
      toast.success(`Invoice ${created.invoiceNumber} generated!`);
      return created;
    } catch (err) {
      toast.error(err.message || 'Failed to create invoice');
      throw err;
    }
  };

  const handleCancelInvoice = async (id, invoiceNumber) => {
    try {
      const updated = await updateInvoiceStatus(id, INVOICE_STATUS.CANCELLED);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? updated : inv)));
      toast.success(`Invoice ${invoiceNumber} cancelled & stock restored.`);
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to cancel invoice');
      throw err;
    }
  };

  const handleDeleteInvoice = async (id, invoiceNumber) => {
    try {
      await deleteInvoice(id);
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
      toast.success(`Invoice record ${invoiceNumber} deleted.`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete invoice');
      throw err;
    }
  };

  return {
    invoices,
    loading,
    error,
    refreshInvoices: fetchInvoices,
    createInvoice: handleCreateInvoice,
    cancelInvoice: handleCancelInvoice,
    deleteInvoice: handleDeleteInvoice,
  };
}
