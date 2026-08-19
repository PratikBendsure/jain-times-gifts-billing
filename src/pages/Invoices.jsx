// src/pages/Invoices.jsx
import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Eye,
  Share2,
  XCircle,
  Trash2,
} from 'lucide-react';
import { useInvoices } from '../hooks/useInvoices';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import { PAYMENT_METHODS, INVOICE_STATUS } from '../services/database/invoiceService';
import { shareViaWhatsApp } from '../services/whatsapp/whatsappService';
import Modal from '../components/UI/Modal';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import EmptyState from '../components/UI/EmptyState';
import Spinner from '../components/UI/Spinner';
import Badge from '../components/UI/Badge';
import InvoicePreview from '../components/Invoice/InvoicePreview';
import toast from 'react-hot-toast';

export default function Invoices() {
  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  const {
    invoices,
    loading,
    cancelInvoice,
    deleteInvoice,
  } = useInvoices();

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Modals
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [cancellingInvoice, setCancellingInvoice] = useState(null);
  const [deletingInvoice, setDeletingInvoice] = useState(null);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNumber = inv.invoiceNumber?.toLowerCase().includes(q);
        const matchCustomer = inv.customerName?.toLowerCase().includes(q);
        const matchMobile = inv.customerMobile?.includes(q);
        if (!matchNumber && !matchCustomer && !matchMobile) return false;
      }

      if (paymentFilter !== 'all' && inv.paymentMethod !== paymentFilter) {
        return false;
      }

      if (statusFilter !== 'all' && inv.status !== statusFilter) {
        return false;
      }

      if (dateFrom) {
        const invDate = new Date(inv.date || inv.createdAt);
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (invDate < from) return false;
      }

      if (dateTo) {
        const invDate = new Date(inv.date || inv.createdAt);
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (invDate > to) return false;
      }

      return true;
    });
  }, [invoices, searchQuery, paymentFilter, statusFilter, dateFrom, dateTo]);

  const handleConfirmCancel = async () => {
    if (cancellingInvoice) {
      await cancelInvoice(cancellingInvoice.id, cancellingInvoice.invoiceNumber);
      setCancellingInvoice(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingInvoice) {
      await deleteInvoice(deletingInvoice.id, deletingInvoice.invoiceNumber);
      setDeletingInvoice(null);
    }
  };

  const handleQuickWhatsApp = (inv) => {
    if (!inv.customerMobile) {
      toast.error('No customer mobile number on this invoice.');
      return;
    }
    shareViaWhatsApp(inv, settings);
  };

  if (loading) return <Spinner size={32} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="text-brand-600" />
            <span>Invoice History</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Search, view, reprint, share, or manage shop billing records
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="card p-4 space-y-3 bg-white border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {/* Search Query */}
          <div className="relative md:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by invoice #, customer, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field input-icon text-xs"
            />
          </div>

          {/* Payment Method Filter */}
          <div>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="select-field text-xs"
            >
              <option value="all">All Payments</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field text-xs"
            >
              <option value="all">All Statuses</option>
              <option value={INVOICE_STATUS.PAID}>Paid</option>
              <option value={INVOICE_STATUS.CANCELLED}>Cancelled</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-center">
            {(searchQuery || paymentFilter !== 'all' || statusFilter !== 'all' || dateFrom || dateTo) && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setPaymentFilter('all');
                  setStatusFilter('all');
                  setDateFrom('');
                  setDateTo('');
                }}
                className="btn-secondary btn-sm text-xs w-full text-center"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Date Range Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 text-xs">
          <span className="text-slate-500 font-semibold">Date Range:</span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 text-xs focus:ring-1 focus:ring-brand-500"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 text-xs focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <span className="ml-auto text-slate-500">
            Found <strong className="text-slate-900">{filteredInvoices.length}</strong> invoice records
          </span>
        </div>
      </div>

      {/* Invoices Table */}
      {filteredInvoices.length === 0 ? (
        <EmptyState
          title="No Invoices Found"
          description="No billing records match your search or filter parameters."
        />
      ) : (
        <div className="card p-0 overflow-hidden border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase">
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3 text-right">Grand Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Invoice Number */}
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-brand-700 text-sm leading-tight">
                        {inv.invoiceNumber}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase font-medium">{inv.invoiceMode || 'auto'} mode</p>
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 leading-tight">
                        {inv.customerName || 'Walk-in Customer'}
                      </p>
                      {inv.customerMobile && (
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">{inv.customerMobile}</p>
                      )}
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-slate-600">
                      <p>
                        {new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(inv.date || inv.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </td>

                    {/* Grand Total */}
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatCurrency(inv.grandTotal, currency)}
                    </td>

                    {/* Payment Method */}
                    <td className="px-4 py-3">
                      <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-700">
                        {inv.paymentMethod}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3 text-center">
                      <Badge variant={inv.status === INVOICE_STATUS.CANCELLED ? 'red' : 'green'}>
                        {inv.status}
                      </Badge>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(inv)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-brand-600 hover:text-brand-800 hover:bg-slate-200 transition-colors"
                          title="View / Print / PDF"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickWhatsApp(inv)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 transition-colors"
                          title="Share via WhatsApp"
                        >
                          <Share2 size={14} />
                        </button>

                        {inv.status !== INVOICE_STATUS.CANCELLED ? (
                          <button
                            type="button"
                            onClick={() => setCancellingInvoice(inv)}
                            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-amber-600 hover:text-amber-800 hover:bg-amber-50 transition-colors"
                            title="Cancel Invoice & Restore Stock"
                          >
                            <XCircle size={14} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingInvoice(inv)}
                            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                            title="Permanently Delete Record"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoice Detail / Print Preview Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          title={`Invoice ${selectedInvoice.invoiceNumber}`}
          maxWidth="max-w-3xl"
        >
          <InvoicePreview
            invoice={selectedInvoice}
            settings={settings}
            onClose={() => setSelectedInvoice(null)}
          />
        </Modal>
      )}

      {/* Cancel Confirmation */}
      <ConfirmDialog
        isOpen={!!cancellingInvoice}
        onClose={() => setCancellingInvoice(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Invoice"
        message={`Are you sure you want to cancel invoice "${cancellingInvoice?.invoiceNumber}"? This will mark the record as Cancelled and return all purchased items back into stock.`}
        confirmText="Cancel Invoice"
        isDangerous
      />

      {/* Permanent Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingInvoice}
        onClose={() => setDeletingInvoice(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Record"
        message={`Permanently delete cancelled invoice "${deletingInvoice?.invoiceNumber}"? This cannot be undone.`}
        confirmText="Delete Record"
        isDangerous
      />
    </div>
  );
}
