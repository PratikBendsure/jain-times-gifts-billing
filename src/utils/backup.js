// src/utils/backup.js
import { dbGetAll, dbPut, dbClear } from '../services/database/indexedDB';
import { format } from 'date-fns';

const STORES = ['products', 'customers', 'invoices', 'settings', 'counters'];

export async function exportBackup() {
  const backup = {
    version: '1.0',
    appName: 'JAIN TIMES & GIFTS POS',
    exportedAt: new Date().toISOString(),
    data: {},
  };

  for (const store of STORES) {
    backup.data[store] = await dbGetAll(store);
  }

  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = format(new Date(), 'yyyy-MM-dd');
  a.href = url;
  a.download = `JAIN-TIMES-GIFTS-BACKUP-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return backup;
}

export async function importBackup(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (!json.version || !json.data) {
          reject(new Error('Invalid backup file format.'));
          return;
        }

        // Validate that expected stores exist
        for (const store of STORES) {
          if (!Array.isArray(json.data[store])) {
            reject(new Error(`Backup file is missing data for: ${store}`));
            return;
          }
        }

        // Import data
        for (const store of STORES) {
          await dbClear(store);
          for (const record of json.data[store]) {
            await dbPut(store, record);
          }
        }

        resolve({
          success: true,
          counts: Object.fromEntries(STORES.map((s) => [s, json.data[s].length])),
          exportedAt: json.exportedAt,
        });
      } catch (err) {
        reject(new Error('Failed to parse backup file: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}

export async function clearAllData() {
  for (const store of STORES) {
    await dbClear(store);
  }
}

export function validateBackupFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!file.name.endsWith('.json')) return { valid: false, error: 'Please select a .json backup file.' };
  if (file.size > 50 * 1024 * 1024) return { valid: false, error: 'Backup file is too large (max 50MB).' };
  return { valid: true, error: null };
}
