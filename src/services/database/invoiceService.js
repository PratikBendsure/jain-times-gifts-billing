// src/services/database/invoiceService.js
import { dbGetAll, dbGet, dbPut, dbDelete, dbGetByIndex, generateId } from './indexedDB';
import { decreaseStock, increaseStock } from './productService';
import { updateCustomerStats } from './customerService';

export const INVOICE_STATUS = {
  PAID: 'paid',
  PENDING: 'pending',
  CANCELLED: 'cancelled',
};

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Other'];

export async function getAllInvoices() {
  const invoices = await dbGetAll('invoices');
  return invoices.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getInvoiceById(id) {
  return dbGet('invoices', id);
}

export async function getInvoiceByNumber(invoiceNumber) {
  return dbGetByIndex('invoices', 'invoiceNumber', invoiceNumber);
}

export async function checkInvoiceNumberExists(invoiceNumber) {
  const inv = await getInvoiceByNumber(invoiceNumber);
  return !!inv;
}

export async function createInvoice(invoiceData) {
  // Validate invoice number uniqueness
  const exists = await checkInvoiceNumberExists(invoiceData.invoiceNumber);
  if (exists) throw new Error('Invoice number already exists. Please enter a different number.');

  // Validate stock for all items
  for (const item of invoiceData.items) {
    if (item.stock !== undefined && item.quantity > item.stock) {
      throw new Error(`Insufficient stock for "${item.name}". Available: ${item.stock}`);
    }
  }

  const id = generateId();
  const invoice = {
    ...invoiceData,
    id,
    status: INVOICE_STATUS.PAID,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await dbPut('invoices', invoice);

  // Decrease stock for each item
  for (const item of invoice.items) {
    try {
      await decreaseStock(item.productId, item.quantity);
    } catch (e) {
      console.error(`Stock update failed for ${item.name}:`, e);
    }
  }

  // Update customer stats
  if (invoice.customerId) {
    try {
      await updateCustomerStats(invoice.customerId, invoice.grandTotal);
    } catch (e) {
      console.error('Customer stats update failed:', e);
    }
  }

  return invoice;
}

export async function updateInvoiceStatus(id, status) {
  const invoice = await dbGet('invoices', id);
  if (!invoice) throw new Error('Invoice not found');

  const updated = { ...invoice, status, updatedAt: new Date().toISOString() };
  await dbPut('invoices', updated);

  // If cancelling, restore stock
  if (status === INVOICE_STATUS.CANCELLED && invoice.status !== INVOICE_STATUS.CANCELLED) {
    for (const item of invoice.items) {
      try {
        await increaseStock(item.productId, item.quantity);
      } catch (e) {
        console.error(`Stock restore failed for ${item.name}:`, e);
      }
    }
  }

  return updated;
}

export async function deleteInvoice(id) {
  const invoice = await dbGet('invoices', id);
  if (!invoice) throw new Error('Invoice not found');
  if (invoice.status !== INVOICE_STATUS.CANCELLED) {
    throw new Error('Only cancelled invoices can be permanently deleted.');
  }
  return dbDelete('invoices', id);
}

export async function searchInvoices({ query, dateFrom, dateTo, paymentMethod, status }) {
  let invoices = await getAllInvoices();

  if (query) {
    const q = query.toLowerCase();
    invoices = invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.customerName && inv.customerName.toLowerCase().includes(q)) ||
        (inv.customerMobile && inv.customerMobile.includes(q))
    );
  }

  if (dateFrom) {
    invoices = invoices.filter((inv) => new Date(inv.date) >= new Date(dateFrom));
  }
  if (dateTo) {
    invoices = invoices.filter((inv) => new Date(inv.date) <= new Date(dateTo + 'T23:59:59'));
  }
  if (paymentMethod && paymentMethod !== 'all') {
    invoices = invoices.filter((inv) => inv.paymentMethod === paymentMethod);
  }
  if (status && status !== 'all') {
    invoices = invoices.filter((inv) => inv.status === status);
  }

  return invoices;
}

// Analytics helpers
export async function getTodayInvoices() {
  const invoices = await getAllInvoices();
  const today = new Date().toDateString();
  return invoices.filter(
    (inv) =>
      new Date(inv.createdAt).toDateString() === today &&
      inv.status !== INVOICE_STATUS.CANCELLED
  );
}

export async function getInvoicesByDateRange(from, to) {
  const invoices = await getAllInvoices();
  return invoices.filter((inv) => {
    const d = new Date(inv.createdAt);
    return d >= from && d <= to && inv.status !== INVOICE_STATUS.CANCELLED;
  });
}

export async function getMonthlyRevenue(year, month) {
  const from = new Date(year, month, 1);
  const to = new Date(year, month + 1, 0, 23, 59, 59);
  const invoices = await getInvoicesByDateRange(from, to);
  return invoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
}
