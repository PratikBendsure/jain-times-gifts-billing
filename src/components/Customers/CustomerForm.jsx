// src/components/Customers/CustomerForm.jsx
import React, { useState, useEffect } from 'react';
import { validateCustomerForm } from '../../utils/validation';

export default function CustomerForm({ customer, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        mobile: customer.mobile || '',
        address: customer.address || '',
      });
    }
  }, [customer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateCustomerForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Customer Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Customer Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Ramesh Jain"
          className={`input-field ${errors.name ? 'border-red-500 ring-1 ring-red-500' : ''}`}
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
      </div>

      {/* Mobile Number */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Mobile Number (10 Digits)
        </label>
        <input
          type="tel"
          name="mobile"
          maxLength={10}
          value={formData.mobile}
          onChange={handleChange}
          placeholder="9876543210"
          className={`input-field font-mono ${errors.mobile ? 'border-red-500 ring-1 ring-red-500' : ''}`}
        />
        {errors.mobile && <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>}
      </div>

      {/* Address */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Address / Landmark (Optional)</label>
        <textarea
          rows={2}
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="e.g. Near City Clock Tower, Main Road"
          className="input-field resize-none"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {customer ? 'Update Customer' : 'Add Customer'}
        </button>
      </div>
    </form>
  );
}
