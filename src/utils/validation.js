// src/utils/validation.js

export function validateMobile(mobile) {
  if (!mobile) return { valid: true, error: null }; // Optional field
  const cleaned = mobile.replace(/[\s\-()]/g, '');
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid 10-digit Indian mobile number (starts with 6-9).' };
  }
  return { valid: true, error: null };
}

export function validateRequired(value, fieldName) {
  if (!value || String(value).trim() === '') {
    return { valid: false, error: `${fieldName} is required.` };
  }
  return { valid: true, error: null };
}

export function validatePositiveNumber(value, fieldName) {
  const n = Number(value);
  if (isNaN(n) || n < 0) {
    return { valid: false, error: `${fieldName} must be a positive number.` };
  }
  return { valid: true, error: null };
}

export function validatePrice(value, fieldName = 'Price') {
  const n = Number(value);
  if (isNaN(n) || n <= 0) {
    return { valid: false, error: `${fieldName} must be greater than 0.` };
  }
  return { valid: true, error: null };
}

export function validateProductForm(data) {
  const errors = {};
  if (!data.name?.trim()) errors.name = 'Product name is required.';
  if (!data.sku?.trim()) errors.sku = 'SKU is required.';
  if (!data.category) errors.category = 'Category is required.';
  const priceV = validatePrice(data.sellingPrice, 'Selling price');
  if (!priceV.valid) errors.sellingPrice = priceV.error;
  const stockV = validatePositiveNumber(data.stock, 'Stock quantity');
  if (!stockV.valid) errors.stock = stockV.error;
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCustomerForm(data) {
  const errors = {};
  if (!data.name?.trim()) errors.name = 'Customer name is required.';
  if (data.mobile) {
    const mV = validateMobile(data.mobile);
    if (!mV.valid) errors.mobile = mV.error;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeMobile(mobile) {
  return mobile ? mobile.replace(/[\s\-()]/g, '') : '';
}
