// src/components/Billing/BillSummary.jsx
import React from 'react';
import { formatCurrency, calculateBillSummary, calculateChange } from '../../utils/calculations';
import { PAYMENT_METHODS } from '../../services/database/invoiceService';
import { CreditCard, Smartphone, Banknote, HelpCircle } from 'lucide-react';

export default function BillSummary({
  items,
  overallDiscount,
  setOverallDiscount,
  gstRate,
  setGstRate,
  enableGst,
  setEnableGst,
  paymentMethod,
  setPaymentMethod,
  amountReceived,
  setAmountReceived,
  invoiceMode,
  setInvoiceMode,
  manualInvoiceNumber,
  setManualInvoiceNumber,
  autoInvoiceNumber,
  currency = '₹',
  onGenerateBill,
  loading = false,
}) {
  const summary = calculateBillSummary(items, overallDiscount, enableGst ? gstRate : 0);
  const change = amountReceived ? calculateChange(summary.grandTotal, parseFloat(amountReceived) || 0) : 0;

  const paymentIcons = {
    Cash: Banknote,
    UPI: Smartphone,
    Card: CreditCard,
    Other: HelpCircle,
  };

  return (
    <div className="card p-5 space-y-5 bg-white border border-slate-200 shadow-sm">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-3">
        Invoice & Payment Summary
      </h3>

      {/* Invoice Mode Selection */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700">Invoice Number Mode</label>
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setInvoiceMode('auto')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              invoiceMode === 'auto'
                ? 'bg-white text-brand-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Auto Generated
          </button>
          <button
            type="button"
            onClick={() => setInvoiceMode('manual')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              invoiceMode === 'manual'
                ? 'bg-white text-brand-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Manual Entry
          </button>
        </div>

        {invoiceMode === 'auto' ? (
          <div className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
            <span className="text-slate-500 font-medium">Next Invoice No:</span>
            <span className="font-mono font-bold text-brand-700">{autoInvoiceNumber || 'Generating...'}</span>
          </div>
        ) : (
          <div>
            <input
              type="text"
              placeholder="e.g. FESTIVAL-001 or CUSTOM-12"
              value={manualInvoiceNumber}
              onChange={(e) => setManualInvoiceNumber(e.target.value.toUpperCase())}
              className="input-field font-mono font-bold text-brand-700 uppercase"
            />
          </div>
        )}
      </div>

      {/* Overall Discounts & Taxes */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        {/* Overall Discount */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="text-slate-600 font-medium">Overall Discount (%):</label>
          <div className="w-24">
            <input
              type="number"
              min="0"
              max="100"
              value={overallDiscount}
              onChange={(e) => setOverallDiscount(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-right text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* GST Toggle */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="gstCheckbox"
              checked={enableGst}
              onChange={(e) => setEnableGst(e.target.checked)}
              className="rounded bg-white border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="gstCheckbox" className="text-slate-700 font-medium cursor-pointer">
              Apply GST
            </label>
          </div>
          {enableGst && (
            <div className="flex items-center gap-1 w-24">
              <input
                type="number"
                min="0"
                max="28"
                value={gstRate}
                onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-right text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-slate-500">%</span>
            </div>
          )}
        </div>
      </div>

      {/* Numerical Breakdown */}
      <div className="space-y-2 py-3 border-t border-b border-slate-200 text-xs">
        <div className="flex justify-between text-slate-600 font-medium">
          <span>Subtotal:</span>
          <span className="font-mono text-slate-900 font-semibold">{formatCurrency(summary.subtotal, currency)}</span>
        </div>
        {summary.overallDiscountAmount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Discount ({overallDiscount}%):</span>
            <span className="font-mono font-semibold">-{formatCurrency(summary.overallDiscountAmount, currency)}</span>
          </div>
        )}
        {enableGst && summary.gstAmount > 0 && (
          <div className="flex justify-between text-slate-600 font-medium">
            <span>GST ({gstRate}%):</span>
            <span className="font-mono text-slate-900 font-semibold">+{formatCurrency(summary.gstAmount, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
          <span>Grand Total:</span>
          <span className="font-mono text-brand-700 text-xl font-black">
            {formatCurrency(summary.grandTotal, currency)}
          </span>
        </div>
      </div>

      {/* Payment Method Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700">Payment Method</label>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_METHODS.map((method) => {
            const Icon = paymentIcons[method] || HelpCircle;
            const isSelected = paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-brand-50 border-brand-500 text-brand-700 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon size={14} className={isSelected ? 'text-brand-600' : 'text-slate-400'} />
                <span>{method}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cash Received / Change (Optional) */}
      {paymentMethod === 'Cash' && (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-500">Amount Received</label>
            <input
              type="number"
              min="0"
              placeholder="₹ 0.00"
              value={amountReceived}
              onChange={(e) => setAmountReceived(e.target.value)}
              className="input-field text-xs mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-500">Change / Balance</label>
            <div
              className={`mt-1 px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center h-[38px] ${
                change < 0
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
            >
              {formatCurrency(Math.max(0, change), currency)}
            </div>
          </div>
        </div>
      )}

      {/* Checkout Button */}
      <button
        type="button"
        disabled={items.length === 0 || loading}
        onClick={onGenerateBill}
        className="w-full btn-primary btn-lg flex items-center justify-center gap-2 text-sm font-bold shadow-md uppercase tracking-wider"
      >
        {loading ? 'Processing Bill...' : '⚡ Generate Bill (Ctrl + S)'}
      </button>
    </div>
  );
}
