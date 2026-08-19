// src/services/database/settingsService.js
import { dbGet, dbPut } from './indexedDB';

const DEFAULT_SETTINGS = {
  shopName: 'JAIN TIMES & GIFTS',
  shopTagline: 'Watches • Gifts • Clocks & More',
  address: '123 Main Market, Your City - 000000',
  phone: '+91-XXXXX-XXXXX',
  email: '',
  gstNumber: '',
  logo: '',
  invoicePrefix: 'JT',
  defaultTax: 0,
  currency: '₹',
  currencyCode: 'INR',
  defaultPaymentMethod: 'Cash',
  minStockWarning: 5,
  enableGst: false,
  footerMessage: 'Thank You for Shopping at JAIN TIMES & GIFTS!',
  footerMessage2: 'Visit Again 🙏',
};

export async function getSettings() {
  const settings = await dbGet('settings', 'shopSettings');
  if (!settings) {
    await dbPut('settings', { key: 'shopSettings', ...DEFAULT_SETTINGS });
    return DEFAULT_SETTINGS;
  }
  return { ...DEFAULT_SETTINGS, ...settings };
}

export async function updateSettings(updates) {
  const current = await getSettings();
  const updated = { ...current, ...updates, key: 'shopSettings' };
  await dbPut('settings', updated);
  return updated;
}

export async function resetSettings() {
  await dbPut('settings', { key: 'shopSettings', ...DEFAULT_SETTINGS });
  return DEFAULT_SETTINGS;
}
