// src/utils/calculations.js

export function calculateItemTotal(price, quantity, discount = 0) {
  const subtotal = price * quantity;
  const discountAmount = subtotal * (discount / 100);
  return subtotal - discountAmount;
}

export function calculateBillSummary(items, overallDiscount = 0, gstRate = 0) {
  const subtotal = items.reduce((sum, item) => {
    return sum + calculateItemTotal(item.sellingPrice, item.quantity, item.discount || 0);
  }, 0);

  const overallDiscountAmount = subtotal * (overallDiscount / 100);
  const afterDiscount = subtotal - overallDiscountAmount;

  const gstAmount = afterDiscount * (gstRate / 100);
  const grandTotal = afterDiscount + gstAmount;

  return {
    subtotal: round2(subtotal),
    overallDiscountAmount: round2(overallDiscountAmount),
    afterDiscount: round2(afterDiscount),
    gstAmount: round2(gstAmount),
    grandTotal: round2(grandTotal),
  };
}

export function calculateChange(grandTotal, amountReceived) {
  const change = amountReceived - grandTotal;
  return round2(change);
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function formatCurrency(amount, currency = '₹') {
  return `${currency}${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
