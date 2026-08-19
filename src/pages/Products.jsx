// src/pages/Products.jsx
import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  PlusCircle,
  MinusCircle,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { CATEGORIES } from '../services/database/productService';
import { formatCurrency } from '../utils/calculations';
import { useApp } from '../context/AppContext';
import Modal from '../components/UI/Modal';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import EmptyState from '../components/UI/EmptyState';
import Spinner from '../components/UI/Spinner';
import Badge from '../components/UI/Badge';
import ProductForm from '../components/Products/ProductForm';

export default function Products() {
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  const {
    products,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
  } = useProducts();

  // Search, Filter, Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState(filterParam === 'low-stock' ? 'low-stock' : 'all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  // Quick Stock Adjustment Dialog
  const [stockAdjustItem, setStockAdjustItem] = useState(null);
  const [stockDelta, setStockDelta] = useState(1);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matches =
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q));
          if (!matches) return false;
        }

        if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }

        if (stockFilter === 'low-stock' && p.stock > p.minStock) {
          return false;
        }
        if (stockFilter === 'out-of-stock' && p.stock > 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let comp = 0;
        if (sortBy === 'name') comp = a.name.localeCompare(b.name);
        if (sortBy === 'price') comp = a.sellingPrice - b.sellingPrice;
        if (sortBy === 'stock') comp = a.stock - b.stock;
        if (sortBy === 'created') comp = new Date(a.createdAt) - new Date(b.createdAt);
        return sortOrder === 'asc' ? comp : -comp;
      });
  }, [products, searchQuery, selectedCategory, stockFilter, sortBy, sortOrder]);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsFormModalOpen(true);
  };

  const handleSaveProduct = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await addProduct(formData);
      }
      setIsFormModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingProduct) {
      await deleteProduct(deletingProduct.id, deletingProduct.name);
      setDeletingProduct(null);
    }
  };

  const handleApplyStockAdjustment = async (isIncrease) => {
    if (!stockAdjustItem) return;
    const delta = isIncrease ? Math.abs(stockDelta) : -Math.abs(stockDelta);
    try {
      await adjustStock(stockAdjustItem.id, delta);
      setStockAdjustItem(null);
      setStockDelta(1);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <Spinner size={32} />;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="text-brand-600" />
            <span>Product Catalog</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your shop products, pricing, stock levels and categories
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="card p-4 space-y-3 bg-white border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search bar */}
          <div className="relative md:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, SKU code, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field input-icon text-xs"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="select-field text-xs"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Level Filter */}
          <div>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="select-field text-xs"
            >
              <option value="all">All Stock Status</option>
              <option value="low-stock">⚠️ Low Stock Alerts</option>
              <option value="out-of-stock">⛔ Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span>Sort by:</span>
            <button
              onClick={() => {
                if (sortBy === 'name') setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                else {
                  setSortBy('name');
                  setSortOrder('asc');
                }
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                sortBy === 'name'
                  ? 'bg-brand-50 border-brand-200 text-brand-700 font-semibold'
                  : 'bg-white border-slate-200 hover:text-slate-900'
              }`}
            >
              Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              onClick={() => {
                if (sortBy === 'price') setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                else {
                  setSortBy('price');
                  setSortOrder('desc');
                }
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                sortBy === 'price'
                  ? 'bg-brand-50 border-brand-200 text-brand-700 font-semibold'
                  : 'bg-white border-slate-200 hover:text-slate-900'
              }`}
            >
              Price {sortBy === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              onClick={() => {
                if (sortBy === 'stock') setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                else {
                  setSortBy('stock');
                  setSortOrder('asc');
                }
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                sortBy === 'stock'
                  ? 'bg-brand-50 border-brand-200 text-brand-700 font-semibold'
                  : 'bg-white border-slate-200 hover:text-slate-900'
              }`}
            >
              Stock {sortBy === 'stock' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>

          <span className="text-slate-500">
            Showing <strong className="text-slate-900">{filteredProducts.length}</strong> of{' '}
            <strong className="text-slate-900">{products.length}</strong> products
          </span>
        </div>
      </div>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          title="No Products Found"
          description="Try changing your search query or filter to find products."
          actionLabel="Add New Product"
          onAction={handleOpenAddModal}
        />
      ) : (
        <div className="card p-0 overflow-hidden border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase">
                  <th className="px-4 py-3">Product Name & SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Selling Price</th>
                  <th className="px-4 py-3 text-right">Purchase Price</th>
                  <th className="px-4 py-3 text-center">Stock Level</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProducts.map((p) => {
                  const isLowStock = p.stock <= p.minStock && p.stock > 0;
                  const isOutOfStock = p.stock <= 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Name & SKU */}
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 leading-tight">{p.name}</p>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">{p.sku}</p>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-medium">
                          {p.category}
                        </span>
                      </td>

                      {/* Selling Price */}
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(p.sellingPrice, currency)}
                      </td>

                      {/* Purchase Price */}
                      <td className="px-4 py-3 text-right font-mono text-slate-500">
                        {p.purchasePrice ? formatCurrency(p.purchasePrice, currency) : '-'}
                      </td>

                      {/* Stock Quantity & Badge */}
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <span
                            className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                              isOutOfStock
                                ? 'bg-red-50 text-red-600 border border-red-200'
                                : isLowStock
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'text-emerald-700'
                            }`}
                          >
                            {p.stock} units
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">Min: {p.minStock}</p>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center">
                        <Badge variant={p.status === 'active' ? 'green' : 'gray'}>
                          {p.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setStockAdjustItem(p)}
                            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-brand-600 hover:bg-slate-200 hover:text-brand-800 transition-colors"
                            title="Adjust Stock"
                          >
                            <PlusCircle size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(p)}
                            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
        maxWidth="max-w-xl"
      >
        <ProductForm
          product={editingProduct}
          onSave={handleSaveProduct}
          onCancel={() => setIsFormModalOpen(false)}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deletingProduct?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        isDangerous
      />

      {/* Quick Stock Adjustment Modal */}
      {stockAdjustItem && (
        <Modal
          isOpen={!!stockAdjustItem}
          onClose={() => setStockAdjustItem(null)}
          title={`Adjust Stock: ${stockAdjustItem.name}`}
          maxWidth="max-w-sm"
        >
          <div className="space-y-4 text-center">
            <p className="text-xs text-slate-500">
              Current Stock: <strong className="text-slate-900 font-mono">{stockAdjustItem.stock}</strong> units
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity to Add / Remove
              </label>
              <input
                type="number"
                min="1"
                value={stockDelta}
                onChange={(e) => setStockDelta(parseInt(e.target.value, 10) || 1)}
                className="input-field text-center font-bold text-base"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleApplyStockAdjustment(false)}
                className="flex-1 btn-danger flex items-center justify-center gap-1.5"
              >
                <MinusCircle size={16} />
                <span>Remove Stock</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyStockAdjustment(true)}
                className="flex-1 btn-success flex items-center justify-center gap-1.5"
              >
                <PlusCircle size={16} />
                <span>Add Stock</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
