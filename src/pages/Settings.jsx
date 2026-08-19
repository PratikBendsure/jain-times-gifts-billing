// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Store,
  FileText,
  ShieldCheck,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { PAYMENT_METHODS } from '../services/database/invoiceService';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import Spinner from '../components/UI/Spinner';

export default function Settings() {
  const { settings, updateSettings, resetSettings } = useSettings();

  const [formData, setFormData] = useState({
    shopName: '',
    shopTagline: '',
    address: '',
    phone: '',
    email: '',
    gstNumber: '',
    invoicePrefix: 'JT',
    defaultTax: 0,
    currency: '₹',
    defaultPaymentMethod: 'Cash',
    minStockWarning: 5,
    enableGst: false,
    footerMessage: '',
    footerMessage2: '',
  });

  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        shopName: settings.shopName || 'JAIN TIMES & GIFTS',
        shopTagline: settings.shopTagline || 'Watches • Gifts • Clocks & More',
        address: settings.address || '',
        phone: settings.phone || '',
        email: settings.email || '',
        gstNumber: settings.gstNumber || '',
        invoicePrefix: settings.invoicePrefix || 'JT',
        defaultTax: settings.defaultTax || 0,
        currency: settings.currency || '₹',
        defaultPaymentMethod: settings.defaultPaymentMethod || 'Cash',
        minStockWarning: settings.minStockWarning || 5,
        enableGst: settings.enableGst || false,
        footerMessage: settings.footerMessage || 'Thank You for Shopping at JAIN TIMES & GIFTS!',
        footerMessage2: settings.footerMessage2 || 'Visit Again 🙏',
      });
    }
  }, [settings]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? (value === '' ? '' : parseFloat(value)) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(formData);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    await resetSettings();
    setIsResetDialogOpen(false);
  };

  if (!settings) return <Spinner size={32} />;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <SettingsIcon className="text-brand-600" />
            <span>Shop Configuration</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure store branding, invoice prefixes, tax defaults, and contact details
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsResetDialogOpen(true)}
          className="btn-secondary btn-sm flex items-center gap-1.5 self-start sm:self-auto text-xs"
        >
          <RotateCcw size={14} />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Local Storage Notice Alert */}
      <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-start gap-3 shadow-xs">
        <ShieldCheck size={22} className="text-brand-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs">
          <p className="font-bold text-slate-900">Local-First Storage Active</p>
          <p className="text-slate-600 mt-0.5 leading-relaxed">
            Your shop records are stored safely on this computer's browser IndexedDB storage without external servers. Remember to export regular backups from the{' '}
            <strong className="text-brand-700">Backup & Restore</strong> page.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Profile Section */}
        <div className="card p-5 space-y-4 bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Store size={18} className="text-brand-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Store Information & Branding
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Shop Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="shopName"
                value={formData.shopName}
                onChange={handleChange}
                required
                className="input-field font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Shop Tagline</label>
              <input
                type="text"
                name="shopTagline"
                value={formData.shopTagline}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Store Address</label>
              <textarea
                rows={2}
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Shop number, market name, street, city..."
                className="input-field resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="jaintimesgifts@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GSTIN (Optional)</label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                placeholder="22AAAAA0000A1Z5"
                className="input-field font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="input-field font-bold"
              />
            </div>
          </div>
        </div>

        {/* Invoice & Billing Settings */}
        <div className="card p-5 space-y-4 bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <FileText size={18} className="text-brand-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Invoice & Tax Settings
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                name="invoicePrefix"
                value={formData.invoicePrefix}
                onChange={handleChange}
                placeholder="JT"
                className="input-field font-mono font-bold uppercase text-brand-700"
              />
              <p className="text-[11px] text-slate-500 mt-1 font-medium">
                Format: <strong className="text-brand-700">{formData.invoicePrefix}-2026-000001</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default Payment Method
              </label>
              <select
                name="defaultPaymentMethod"
                value={formData.defaultPaymentMethod}
                onChange={handleChange}
                className="select-field"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default GST Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="28"
                name="defaultTax"
                value={formData.defaultTax}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Low Stock Threshold Alert
              </label>
              <input
                type="number"
                min="1"
                name="minStockWarning"
                value={formData.minStockWarning}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Footer Note (Line 1)
              </label>
              <input
                type="text"
                name="footerMessage"
                value={formData.footerMessage}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Footer Note (Line 2)
              </label>
              <input
                type="text"
                name="footerMessage2"
                value={formData.footerMessage2}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary btn-lg flex items-center gap-2"
          >
            <Save size={18} />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Reset Confirmation */}
      <ConfirmDialog
        isOpen={isResetDialogOpen}
        onClose={() => setIsResetDialogOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset Shop Settings"
        message="Are you sure you want to reset all shop configurations back to factory defaults?"
        confirmText="Reset Settings"
        isDangerous
      />
    </div>
  );
}
