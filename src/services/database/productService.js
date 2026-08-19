// src/services/database/productService.js
import { dbGetAll, dbGet, dbPut, dbDelete, dbGetByIndex, generateId } from './indexedDB';

export const CATEGORIES = [
  'Watches',
  'Wall Clocks',
  'Gifts',
  'Toys',
  'Photo Frames',
  'Customized Gifts',
  'Festival Gifts',
  'Other',
];

export async function getAllProducts() {
  const products = await dbGetAll('products');
  return products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getProductById(id) {
  return dbGet('products', id);
}

export async function getProductBySku(sku) {
  return dbGetByIndex('products', 'sku', sku);
}

export async function addProduct(productData) {
  const id = generateId();
  const product = {
    ...productData,
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await dbPut('products', product);
  return product;
}

export async function updateProduct(id, updates) {
  const existing = await dbGet('products', id);
  if (!existing) throw new Error('Product not found');
  const updated = { ...existing, ...updates, id, updatedAt: new Date().toISOString() };
  await dbPut('products', updated);
  return updated;
}

export async function deleteProduct(id) {
  return dbDelete('products', id);
}

export async function updateStock(id, quantityChange) {
  const product = await dbGet('products', id);
  if (!product) throw new Error('Product not found');
  const newStock = product.stock + quantityChange;
  if (newStock < 0) throw new Error(`Insufficient stock. Available: ${product.stock}`);
  return updateProduct(id, { stock: newStock });
}

export async function decreaseStock(id, quantity) {
  return updateStock(id, -quantity);
}

export async function increaseStock(id, quantity) {
  return updateStock(id, quantity);
}

export async function getLowStockProducts() {
  const products = await getAllProducts();
  return products.filter(
    (p) => p.stock <= p.minStock && p.status === 'active'
  );
}

export async function searchProducts(query) {
  const products = await getAllProducts();
  if (!query) return products.filter((p) => p.status === 'active');
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.status === 'active' &&
      (p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)))
  );
}

// Seed sample products on first launch
export async function seedProducts() {
  const existing = await getAllProducts();
  if (existing.length > 0) return;

  const samples = [
    { sku: 'WCH-001', name: 'Titan Edge Slim Watch', category: 'Watches', description: 'Premium slim analog watch for men', sellingPrice: 3500, purchasePrice: 2200, stock: 15, minStock: 5, discount: 0, gst: 18, status: 'active', image: '' },
    { sku: 'WCH-002', name: 'Fastrack Neon Digital Watch', category: 'Watches', description: 'Sporty digital watch for youth', sellingPrice: 1299, purchasePrice: 750, stock: 20, minStock: 5, discount: 10, gst: 18, status: 'active', image: '' },
    { sku: 'WCL-001', name: 'Ajanta Quartz Wall Clock 12"', category: 'Wall Clocks', description: 'Classic round wall clock', sellingPrice: 599, purchasePrice: 320, stock: 30, minStock: 10, discount: 0, gst: 12, status: 'active', image: '' },
    { sku: 'WCL-002', name: 'Seiko Pendulum Wall Clock', category: 'Wall Clocks', description: 'Elegant wooden pendulum clock', sellingPrice: 4500, purchasePrice: 2800, stock: 8, minStock: 3, discount: 5, gst: 12, status: 'active', image: '' },
    { sku: 'GFT-001', name: 'Crystal Trophy Set', category: 'Gifts', description: 'Premium crystal trophy for gifting', sellingPrice: 899, purchasePrice: 450, stock: 25, minStock: 5, discount: 0, gst: 12, status: 'active', image: '' },
    { sku: 'TOY-001', name: 'Remote Control Car', category: 'Toys', description: 'High-speed RC car for kids', sellingPrice: 1499, purchasePrice: 850, stock: 12, minStock: 3, discount: 0, gst: 12, status: 'active', image: '' },
    { sku: 'PHF-001', name: 'Wooden Photo Frame 5x7', category: 'Photo Frames', description: 'Handcrafted wooden photo frame', sellingPrice: 350, purchasePrice: 180, stock: 40, minStock: 10, discount: 0, gst: 12, status: 'active', image: '' },
    { sku: 'CGT-001', name: 'Custom Photo Mug', category: 'Customized Gifts', description: 'Personalized ceramic mug with photo', sellingPrice: 299, purchasePrice: 120, stock: 50, minStock: 10, discount: 0, gst: 18, status: 'active', image: '' },
    { sku: 'FGT-001', name: 'Diwali Gift Hamper', category: 'Festival Gifts', description: 'Premium Diwali gift set', sellingPrice: 1999, purchasePrice: 1200, stock: 3, minStock: 5, discount: 5, gst: 5, status: 'active', image: '' },
  ];

  for (const s of samples) {
    await addProduct(s);
  }
}
