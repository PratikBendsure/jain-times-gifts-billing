// src/pages/BackupRestore.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  HardDrive,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  Database,
  RefreshCw,
} from 'lucide-react';
import { exportBackup, importBackup, clearAllData, validateBackupFile } from '../utils/backup';
import { dbCount } from '../services/database/indexedDB';
import { useApp } from '../context/AppContext';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import toast from 'react-hot-toast';

export default function BackupRestore() {
  const { refreshSettings } = useApp();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({
    products: 0,
    customers: 0,
    invoices: 0,
  });

  // Dialogs
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [isClearDataOpen, setIsClearDataOpen] = useState(false);
  const [clearDataInput, setClearDataInput] = useState('');

  const loadCounts = async () => {
    try {
      const [p, c, i] = await Promise.all([
        dbCount('products'),
        dbCount('customers'),
        dbCount('invoices'),
      ]);
      setCounts({ products: p, customers: c, invoices: i });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadCounts();
  }, []);

  const handleExport = async () => {
    try {
      setLoading(true);
      await exportBackup();
      toast.success('Shop backup exported successfully!');
    } catch (err) {
      toast.error('Failed to export backup: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateBackupFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setPendingFile(file);
    setIsRestoreConfirmOpen(true);
  };

  const handleConfirmRestore = async () => {
    if (!pendingFile) return;
    setLoading(true);
    try {
      const result = await importBackup(pendingFile);
      toast.success(
        `Backup restored! (${result.counts.products} products, ${result.counts.customers} customers, ${result.counts.invoices} invoices)`
      );
      await refreshSettings();
      await loadCounts();
    } catch (err) {
      toast.error('Restore failed: ' + err.message);
    } finally {
      setLoading(false);
      setPendingFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmClear = async () => {
    if (clearDataInput !== 'DELETE') {
      toast.error('Type DELETE to confirm data wipe');
      return;
    }
    setLoading(true);
    try {
      await clearAllData();
      await refreshSettings();
      await loadCounts();
      toast.success('All local database stores wiped clean.');
      setIsClearDataOpen(false);
      setClearDataInput('');
    } catch (err) {
      toast.error('Clear failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HardDrive className="text-brand-600" />
            <span>Backup & Data Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Export all IndexedDB stores to JSON file or restore from a previous backup
          </p>
        </div>

        <button
          type="button"
          onClick={loadCounts}
          className="btn-secondary btn-sm flex items-center gap-1.5 self-start sm:self-auto text-xs"
        >
          <RefreshCw size={14} />
          <span>Refresh Counts</span>
        </button>
      </div>

      {/* Storage Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3 bg-white border border-slate-200 shadow-xs">
          <div className="p-3 rounded-xl bg-brand-50 text-brand-600 border border-brand-200">
            <Database size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Products in DB</p>
            <p className="text-xl font-bold text-slate-900 font-mono">{counts.products}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 bg-white border border-slate-200 shadow-xs">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <Database size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Customers in DB</p>
            <p className="text-xl font-bold text-slate-900 font-mono">{counts.customers}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 bg-white border border-slate-200 shadow-xs">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
            <Database size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Invoices in DB</p>
            <p className="text-xl font-bold text-slate-900 font-mono">{counts.invoices}</p>
          </div>
        </div>
      </div>

      {/* Export Card */}
      <div className="card p-6 space-y-4 bg-white border border-slate-200 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200 flex-shrink-0">
            <Download size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Export Shop Backup</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Download a complete snapshot of all products, inventory, customers, invoices, and settings as a standalone JSON file. Keep regular copies on a USB drive or cloud drive.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={handleExport}
            className="btn-primary btn-lg flex items-center gap-2 shadow-xs"
          >
            <Download size={18} />
            <span>{loading ? 'Exporting...' : 'EXPORT SHOP BACKUP (.JSON)'}</span>
          </button>
        </div>
      </div>

      {/* Restore Card */}
      <div className="card p-6 space-y-4 bg-white border border-slate-200 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex-shrink-0">
            <Upload size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Restore from Backup</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Select a previously exported JSON backup file to restore all shop data. Note: this will safely overwrite existing records with the backup file data.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary btn-lg flex items-center gap-2 border-amber-300 text-amber-800 hover:bg-amber-50"
          >
            <Upload size={18} />
            <span>RESTORE BACKUP FILE</span>
          </button>
        </div>
      </div>

      {/* Danger Zone: Clear Data */}
      <div className="card p-6 border-red-200 bg-red-50/50 space-y-4 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-red-100 text-red-600 border border-red-200 flex-shrink-0">
            <Trash2 size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-red-600">Danger Zone: Wipe All Local Data</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Permanently clear all products, customer records, and invoice logs from this device. Please export a backup first before wiping.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsClearDataOpen(true)}
            className="btn-danger flex items-center gap-2"
          >
            <Trash2 size={16} />
            <span>Clear All Shop Data</span>
          </button>
        </div>
      </div>

      {/* Restore Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isRestoreConfirmOpen}
        onClose={() => {
          setIsRestoreConfirmOpen(false);
          setPendingFile(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
        onConfirm={handleConfirmRestore}
        title="Confirm Backup Restore"
        message="Restoring this backup may replace existing shop data on this device. Continue?"
        confirmText="Yes, Restore Backup"
        isDangerous
      />

      {/* Wipe All Data Dialog */}
      {isClearDataOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setIsClearDataOpen(false)} />
          <div className="relative w-full max-w-md bg-white border border-red-300 rounded-2xl p-6 z-10 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle size={24} />
              <h3 className="text-base font-bold">Wipe All Local Records</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              This action will permanently delete all catalog products, customer list, and invoice histories from IndexedDB. Type <strong className="text-red-600">DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              placeholder="Type DELETE"
              value={clearDataInput}
              onChange={(e) => setClearDataInput(e.target.value)}
              className="input-field text-center font-mono font-bold tracking-widest text-red-600 uppercase"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsClearDataOpen(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={clearDataInput !== 'DELETE'}
                onClick={handleConfirmClear}
                className="btn-danger bg-red-600 hover:bg-red-700 text-white flex-1 border-0 disabled:opacity-40"
              >
                Permanently Wipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
