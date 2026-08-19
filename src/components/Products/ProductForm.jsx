// src/components/Products/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../../services/database/productService';
import { validateProductForm } from '../../utils/validation';

export default function ProductForm({ product, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: CATEGORIES[0],
    description: '',
    sellingPrice: '',
    purchasePrice: '',
    discount: 0,
    gst: 0,
    stock: '',
    minStock: 5,
    status: 'active',
    image: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        category: product.category || CATEGORIES[0],
        description: product.description || '',
        sellingPrice: product.sellingPrice || '',
        purchasePrice: product.purchasePrice || '',
        discount: product.discount || 0,
        gst: product.gst || 0,
        stock: product.stock !== undefined ? product.stock : '',
        minStock: product.minStock !== undefined ? product.minStock : 5,
        status: product.status || 'active',
        image: product.image || '',
      });
    } else {
      const randomNum = Math.floor(100 + Math.random() * 900);
      setFormData((prev) => ({ ...prev, sku: `JT-${randomNum}` }));
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateProductForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSave({
      ...formData,
      sellingPrice: parseFloat(formData.sellingPrice),
      purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : 0,
      stock: parseInt(formData.stock, 10),
      minStock: parseInt(formData.minStock, 10) || 5,
      discount: parseFloat(formData.discount) || 0,
      gst: parseFloat(formData.gst) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Product Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Product Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Titan Quartz Watch 2026"
          className={`input-field ${errors.name ? 'border-red-500 ring-1 ring-red-500' : ''}`}
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
      </div>

      {/* SKU & Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            SKU / Product Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="e.g. WCH-001"
            className={`input-field uppercase font-mono ${errors.sku ? 'border-red-500 ring-1 ring-red-500' : ''}`}
          />
          {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="select-field"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selling Price & Purchase Price */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Selling Price (₹) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            name="sellingPrice"
            value={formData.sellingPrice}
            onChange={handleChange}
            placeholder="0.00"
            className={`input-field ${errors.sellingPrice ? 'border-red-500 ring-1 ring-red-500' : ''}`}
          />
          {errors.sellingPrice && <p className="text-xs text-red-500 mt-1">{errors.sellingPrice}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Purchase Price (₹)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            name="purchasePrice"
            value={formData.purchasePrice}
            onChange={handleChange}
            placeholder="0.00"
            className="input-field"
          />
        </div>
      </div>

      {/* Stock Quantity & Min Stock Alert */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Current Stock <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            className={`input-field ${errors.stock ? 'border-red-500 ring-1 ring-red-500' : ''}`}
          />
          {errors.stock && <p className="text-xs text-red-500 mt-1">{errors.stock}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Stock Level Alert</label>
          <input
            type="number"
            min="0"
            name="minStock"
            value={formData.minStock}
            onChange={handleChange}
            placeholder="5"
            className="input-field"
          />
        </div>
      </div>

      {/* Discount & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Default Discount (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            name="discount"
            value={formData.discount}
            onChange={handleChange}
            placeholder="0"
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className="select-field">
            <option value="active">Active (Available for billing)</option>
            <option value="inactive">Inactive (Hidden)</option>
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Description (Optional)</label>
        <textarea
          rows={2}
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Product details, material, warranty info..."
          className="input-field resize-none"
        />
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {product ? 'Update Product' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}
