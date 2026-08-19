// src/utils/invoiceNumber.js
import { dbGet, dbPut } from '../services/database/indexedDB';
import { checkInvoiceNumberExists } from '../services/database/invoiceService';
import { getSettings } from '../services/database/settingsService';

const COUNTER_KEY = 'invoiceCounter';

export async function getNextInvoiceNumber() {
  const settings = await getSettings();
  const prefix = settings.invoicePrefix || 'JT';
  const year = new Date().getFullYear();
  const counterKey = `${COUNTER_KEY}-${year}`;

  const counterRecord = await dbGet('counters', counterKey);
  let currentCount = counterRecord ? counterRecord.count : 0;

  // Find next available (avoid duplicates)
  let nextCount = currentCount + 1;
  let candidate;
  do {
    candidate = formatInvoiceNumber(prefix, year, nextCount);
    const exists = await checkInvoiceNumberExists(candidate);
    if (!exists) break;
    nextCount++;
  } while (true);

  return { invoiceNumber: candidate, count: nextCount, year };
}

export async function commitInvoiceCounter(year, count) {
  const counterKey = `${COUNTER_KEY}-${year}`;
  await dbPut('counters', { key: counterKey, count, year });
}

export function formatInvoiceNumber(prefix, year, count) {
  return `${prefix}-${year}-${String(count).padStart(6, '0')}`;
}

export async function validateManualInvoiceNumber(invoiceNumber) {
  if (!invoiceNumber || invoiceNumber.trim() === '') {
    return { valid: false, error: 'Invoice number cannot be empty.' };
  }
  const trimmed = invoiceNumber.trim();
  if (trimmed.length < 3) {
    return { valid: false, error: 'Invoice number must be at least 3 characters.' };
  }
  const exists = await checkInvoiceNumberExists(trimmed);
  if (exists) {
    return { valid: false, error: 'Invoice number already exists. Please enter a different number.' };
  }
  return { valid: true, error: null };
}
