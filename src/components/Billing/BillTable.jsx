// src/components/Billing/BillTable.jsx
import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { formatCurrency, calculateItemTotal } from '../../utils/calculations';

export default function BillTable({
  items,
  onUpdateQuantity,
  onUpdateDiscount,
  onRemoveItem,
  currency = '₹',
}) {
  if (items.length === 0) {
    return (
      <div className="p-8 text-center border border-dashed border-slate-300 rounded-2xl bg-white">
        <p className="text-sm font-semibold text-slate-500">Your bill is empty.</p>
        <p className="text-xs text-slate-400 mt-1">Search or scan items above to add them to the bill.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3 text-right">Price</th>
            <th className="px-4 py-3 text-center">Qty</th>
            <th className="px-4 py-3 text-right">Disc %</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3 text-center w-12">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
          {items.map((item) => {
            const itemTotal = calculateItemTotal(item.sellingPrice, item.quantity, item.discount || 0);

            return (
              <tr key={item.productId} className="hover:bg-slate-50/80 transition-colors">
                {/* Product Details */}
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900 leading-tight">{item.name}</p>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{item.sku}</p>
                </td>

                {/* Selling Price */}
                <td className="px-4 py-3 text-right font-medium text-slate-700">
                  {formatCurrency(item.sellingPrice, currency)}
                </td>

                {/* Quantity Controls */}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                      className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={item.stock}
                      value={item.quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) {
                          onUpdateQuantity(item.productId, val);
                        }
                      }}
                      className="w-14 text-center bg-white border border-slate-300 rounded-lg py-1 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                      className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      title="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  {item.quantity >= item.stock && (
                    <p className="text-[10px] text-amber-600 font-medium text-center mt-1">Max stock ({item.stock})</p>
                  )}
                </td>

                {/* Item-level Discount */}
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discount || 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onUpdateDiscount(item.productId, isNaN(val) ? 0 : val);
                      }}
                      className="w-14 text-right bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <span className="text-xs text-slate-500">%</span>
                  </div>
                </td>

                {/* Line Total */}
                <td className="px-4 py-3 text-right font-bold text-slate-900">
                  {formatCurrency(itemTotal, currency)}
                </td>

                {/* Remove */}
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId)}
                    className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
