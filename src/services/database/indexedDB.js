// src/services/database/indexedDB.js
// Core IndexedDB service using the 'idb' library
import { openDB } from 'idb';

const DB_NAME = 'JainTimesGiftsDB';
const DB_VERSION = 1;

let dbInstance = null;

export async function getDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Products store
      if (!db.objectStoreNames.contains('products')) {
        const productStore = db.createObjectStore('products', { keyPath: 'id' });
        productStore.createIndex('sku', 'sku', { unique: true });
        productStore.createIndex('category', 'category', { unique: false });
        productStore.createIndex('status', 'status', { unique: false });
        productStore.createIndex('name', 'name', { unique: false });
      }

      // Customers store
      if (!db.objectStoreNames.contains('customers')) {
        const customerStore = db.createObjectStore('customers', { keyPath: 'id' });
        customerStore.createIndex('mobile', 'mobile', { unique: true });
        customerStore.createIndex('name', 'name', { unique: false });
      }

      // Invoices store
      if (!db.objectStoreNames.contains('invoices')) {
        const invoiceStore = db.createObjectStore('invoices', { keyPath: 'id' });
        invoiceStore.createIndex('invoiceNumber', 'invoiceNumber', { unique: true });
        invoiceStore.createIndex('customerId', 'customerId', { unique: false });
        invoiceStore.createIndex('date', 'date', { unique: false });
        invoiceStore.createIndex('status', 'status', { unique: false });
        invoiceStore.createIndex('paymentMethod', 'paymentMethod', { unique: false });
      }

      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }

      // Counters store (for invoice number generation)
      if (!db.objectStoreNames.contains('counters')) {
        db.createObjectStore('counters', { keyPath: 'key' });
      }
    },
  });

  return dbInstance;
}

// Generic CRUD helpers
export async function dbGetAll(storeName) {
  const db = await getDB();
  return db.getAll(storeName);
}

export async function dbGet(storeName, key) {
  const db = await getDB();
  return db.get(storeName, key);
}

export async function dbPut(storeName, value) {
  const db = await getDB();
  return db.put(storeName, value);
}

export async function dbDelete(storeName, key) {
  const db = await getDB();
  return db.delete(storeName, key);
}

export async function dbClear(storeName) {
  const db = await getDB();
  return db.clear(storeName);
}

export async function dbGetByIndex(storeName, indexName, value) {
  const db = await getDB();
  const tx = db.transaction(storeName, 'readonly');
  const index = tx.store.index(indexName);
  return index.get(value);
}

export async function dbGetAllByIndex(storeName, indexName, value) {
  const db = await getDB();
  const tx = db.transaction(storeName, 'readonly');
  const index = tx.store.index(indexName);
  return index.getAll(value);
}

export async function dbCount(storeName) {
  const db = await getDB();
  return db.count(storeName);
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
