// src/pages/Customers.jsx
import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  Edit2,
  Trash2,
  ShoppingBag,
  Eye,
} from 'lucide-react';
import { useCustomers } from '../hooks/useCustomers';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import { getAllInvoices } from '../services/database/invoiceService';
import Modal from '../components/UI/Modal';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import EmptyState from '../components/UI/EmptyState';
import Spinner from '../components/UI/Spinner';
import CustomerForm from '../components/Customers/CustomerForm';
import InvoicePreview from '../components/Invoice/InvoicePreview';

export default function Customers() {
  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  const {
    customers,
    loading,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCustomers();

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(null);

  // Customer Invoices History Modal
  const [viewHistoryCustomer, setViewHistoryCustomer] = useState(null);
  const [customerInvoices, setCustomerInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const q = searchQuery.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.mobile && c.mobile.includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [customers, searchQuery]);

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCustomer(c);
    setIsFormOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, data);
      } else {
        await addCustomer(data);
      }
      setIsFormOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingCustomer) {
      await deleteCustomer(deletingCustomer.id, deletingCustomer.name);
      setDeletingCustomer(null);
    }
  };

  const handleViewHistory = async (cust) => {
    setViewHistoryCustomer(cust);
    try {
      const allInvs = await getAllInvoices();
      const userInvs = allInvs.filter(
        (inv) =>
          inv.customerId === cust.id ||
          (cust.mobile && inv.customerMobile === cust.mobile)
      );
      setCustomerInvoices(userInvs);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <Spinner size={32} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="text-brand-600" />
            <span>Customer Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage customer records, contact information and purchase statistics
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* Search Toolbar */}
      <div className="card p-4 bg-white border border-slate-200 shadow-xs">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search customers by name, 10-digit mobile, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field input-icon text-xs"
          />
        </div>
      </div>

      {/* Customer List */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          title="No Customers Found"
          description="Add regular shoppers to track loyalty and view their purchase histories."
          actionLabel="Add Customer"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="card p-0 overflow-hidden border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase">
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3 text-center">Bills Count</th>
                  <th className="px-4 py-3 text-right">Total Spent</th>
                  <th className="px-4 py-3">Last Purchase</th>
                  <th className="px-4 py-3 text-center w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Name */}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 leading-tight">{c.name}</p>
                    </td>

                    {/* Mobile */}
                    <td className="px-4 py-3 font-mono font-medium text-slate-700">
                      {c.mobile ? (
                        <span className="flex items-center gap-1.5">
                          <Phone size={12} className="text-slate-400" />
                          <span>{c.mobile}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Address */}
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                      {c.address ? (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-slate-400 flex-shrink-0" />
                          <span className="truncate">{c.address}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Invoices Count */}
                    <td className="px-4 py-3 text-center font-bold text-slate-900">
                      {c.totalInvoices || 0}
                    </td>

                    {/* Total Spent */}
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(c.totalPurchases || 0, currency)}
                    </td>

                    {/* Last Purchase */}
                    <td className="px-4 py-3 text-slate-500">
                      {c.lastPurchaseDate ? (
                        new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      ) : (
                        <span className="text-slate-400">Never</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewHistory(c)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-brand-600 hover:bg-slate-200 hover:text-brand-800 transition-colors"
                          title="Purchase History"
                        >
                          <ShoppingBag size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                          title="Edit Customer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCustomer(c)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Delete Customer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Add New Customer'}
        maxWidth="max-w-md"
      >
        <CustomerForm
          customer={editingCustomer}
          onSave={handleSave}
          onCancel={() => setIsFormOpen(false)}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to remove customer "${deletingCustomer?.name}"?`}
        confirmText="Remove"
        isDangerous
      />

      {/* Customer Purchase History Modal */}
      {viewHistoryCustomer && (
        <Modal
          isOpen={!!viewHistoryCustomer}
          onClose={() => setViewHistoryCustomer(null)}
          title={`Purchase History: ${viewHistoryCustomer.name}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between text-xs">
              <div>
                <p className="text-slate-500 font-medium">Total Invoices</p>
                <p className="text-sm font-bold text-slate-900">{customerInvoices.length}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500 font-medium">Total Spent</p>
                <p className="text-sm font-mono font-bold text-brand-700">
                  {formatCurrency(
                    customerInvoices.reduce((sum, i) => sum + i.grandTotal, 0),
                    currency
                  )}
                </p>
              </div>
            </div>

            {customerInvoices.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No bills recorded for this customer yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase font-semibold">
                      <th className="px-4 py-2.5">Invoice #</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Items</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                      <th className="px-4 py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {customerInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-mono font-bold text-brand-700">{inv.invoiceNumber}</td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700">{inv.items?.length || 0} items</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(inv.grandTotal, currency)}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1 rounded bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900"
                            title="View"
                          >
                            <Eye size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Invoice Modal from inside history */}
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
    </div>
  );
}
