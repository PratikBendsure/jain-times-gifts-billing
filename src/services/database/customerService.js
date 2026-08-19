// src/services/database/customerService.js
import { dbGetAll, dbGet, dbPut, dbDelete, dbGetByIndex, generateId } from './indexedDB';

export async function getAllCustomers() {
  const customers = await dbGetAll('customers');
  return customers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getCustomerById(id) {
  return dbGet('customers', id);
}

export async function getCustomerByMobile(mobile) {
  return dbGetByIndex('customers', 'mobile', mobile);
}

export async function addCustomer(data) {
  // Check for duplicate mobile
  if (data.mobile) {
    const existing = await getCustomerByMobile(data.mobile);
    if (existing) throw new Error('A customer with this mobile number already exists.');
  }
  const id = generateId();
  const customer = {
    id,
    name: data.name || 'Walk-in Customer',
    mobile: data.mobile || '',
    address: data.address || '',
    totalPurchases: 0,
    totalInvoices: 0,
    lastPurchaseDate: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await dbPut('customers', customer);
  return customer;
}

export async function updateCustomer(id, updates) {
  const existing = await dbGet('customers', id);
  if (!existing) throw new Error('Customer not found');
  // If mobile changed, check for duplicate
  if (updates.mobile && updates.mobile !== existing.mobile) {
    const dup = await getCustomerByMobile(updates.mobile);
    if (dup && dup.id !== id) throw new Error('Another customer with this mobile number already exists.');
  }
  const updated = { ...existing, ...updates, id, updatedAt: new Date().toISOString() };
  await dbPut('customers', updated);
  return updated;
}

export async function deleteCustomer(id) {
  return dbDelete('customers', id);
}

export async function updateCustomerStats(id, amount) {
  const customer = await dbGet('customers', id);
  if (!customer) return;
  return updateCustomer(id, {
    totalPurchases: (customer.totalPurchases || 0) + amount,
    totalInvoices: (customer.totalInvoices || 0) + 1,
    lastPurchaseDate: new Date().toISOString(),
  });
}

export async function searchCustomers(query) {
  const customers = await getAllCustomers();
  if (!query) return customers;
  const q = query.toLowerCase();
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.mobile && c.mobile.includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
  );
}

export async function seedCustomers() {
  const existing = await getAllCustomers();
  if (existing.length > 0) return;
  const samples = [
    { name: 'Rajesh Kumar', mobile: '9876543210', address: '12 Gandhi Nagar, Jaipur' },
    { name: 'Priya Sharma', mobile: '9988776655', address: '45 MG Road, Delhi' },
  ];
  for (const s of samples) {
    await addCustomer(s);
  }
}
