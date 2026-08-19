// src/components/Invoice/InvoicePreview.jsx
import React, { useRef } from 'react';
import { Printer, Share2, Watch } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations';
import { shareViaWhatsApp } from '../../services/whatsapp/whatsappService';
import toast from 'react-hot-toast';

export default function InvoicePreview({ invoice, settings, onClose }) {
  const previewRef = useRef(null);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };


  const handleWhatsApp = () => {
    if (!invoice.customerMobile) {
      toast.error('Customer mobile number is required to send via WhatsApp');
      return;
    }
    shareViaWhatsApp(invoice, settings);
  };

  const shopName = settings?.shopName || 'JAIN TIMES & GIFTS';
  const shopTagline = settings?.shopTagline || 'Watches • Wall Clocks • Gifts • Toys & More';
  const currency = settings?.currency || '₹';

  return (
    <div className="space-y-6">
      {/* Action Toolbar (Hidden during Print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-surface rounded-xl border border-surface-border no-print">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-secondary btn-sm flex items-center gap-1.5"
          >
            <Printer size={15} />
            <span>Print Bill</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="btn-success btn-sm flex items-center gap-1.5"
          >
            <Share2 size={15} />
            <span>WhatsApp Bill</span>
          </button>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary btn-sm"
          >
            Close
          </button>
        )}
      </div>

      {/* Invoice Document Paper */}
      <div
        id="invoice-render-area"
        ref={previewRef}
        className="bg-white text-gray-900 p-8 rounded-xl shadow-2xl border border-gray-200 max-w-2xl mx-auto font-sans leading-normal invoice-print"
      >
        {/* Header / Brand */}
        <div className="border-b-2 border-gray-900 pb-5 text-center">
          <div className="flex justify-center items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white">
              <Watch size={18} />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase">{shopName}</h1>
          </div>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{shopTagline}</p>
          <p className="text-xs text-gray-600 mt-1">{settings?.address || '123 Main Market, City'}</p>
          <div className="flex items-center justify-center gap-3 text-xs text-gray-600 mt-1">
            {settings?.phone && <span>Phone: {settings.phone}</span>}
            {settings?.gstNumber && <span>• GSTIN: {settings.gstNumber}</span>}
          </div>
        </div>

        {/* Invoice Meta Grid */}
        <div className="grid grid-cols-2 gap-4 py-4 border-b border-gray-200 text-xs">
          <div>
            <p className="text-gray-500 font-medium">Billed To:</p>
            <p className="font-bold text-gray-900 text-sm">{invoice.customerName || 'Walk-in Customer'}</p>
            {invoice.customerMobile && <p className="text-gray-700">Phone: {invoice.customerMobile}</p>}
            {invoice.customerAddress && <p className="text-gray-700 truncate">{invoice.customerAddress}</p>}
          </div>

          <div className="text-right">
            <p className="text-gray-500 font-medium">Invoice Number:</p>
            <p className="font-mono font-black text-gray-900 text-sm tracking-wide">{invoice.invoiceNumber}</p>
            <p className="text-gray-700 mt-1">
              Date: {new Date(invoice.date || invoice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
            <p className="text-gray-700">
              Time: {new Date(invoice.date || invoice.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full text-left my-4 border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-gray-900 text-gray-900 font-bold uppercase">
              <th className="py-2 text-left">Item Description</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Disc</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {invoice.items.map((item, idx) => (
              <tr key={idx} className="text-gray-800">
                <td className="py-2.5 pr-2">
                  <p className="font-semibold text-gray-900">{item.name}</p>
                  <p className="text-[10px] text-gray-500 font-mono">{item.sku}</p>
                </td>
                <td className="py-2.5 text-right font-mono">{formatCurrency(item.sellingPrice, currency)}</td>
                <td className="py-2.5 text-center font-bold">{item.quantity}</td>
                <td className="py-2.5 text-right font-mono">{item.discount > 0 ? `${item.discount}%` : '-'}</td>
                <td className="py-2.5 text-right font-mono font-bold text-gray-900">
                  {formatCurrency(item.total, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Calculation Totals */}
        <div className="border-t-2 border-gray-900 pt-3 space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal:</span>
            <span className="font-mono">{formatCurrency(invoice.subtotal, currency)}</span>
          </div>
          {invoice.overallDiscount > 0 && (
            <div className="flex justify-between text-gray-700">
              <span>Overall Discount ({invoice.overallDiscount}%):</span>
              <span className="font-mono">-{formatCurrency(invoice.overallDiscountAmount, currency)}</span>
            </div>
          )}
          {invoice.enableGst && invoice.gstAmount > 0 && (
            <div className="flex justify-between text-gray-700">
              <span>GST ({invoice.gstRate}%):</span>
              <span className="font-mono">+{formatCurrency(invoice.gstAmount, currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-300">
            <span>GRAND TOTAL:</span>
            <span className="font-mono">{formatCurrency(invoice.grandTotal, currency)}</span>
          </div>
          <div className="flex justify-between text-gray-600 text-[11px] pt-1">
            <span>Payment Mode: <strong>{invoice.paymentMethod}</strong></span>
            {invoice.status && (
              <span className="uppercase font-bold tracking-wider">
                Status: <span className={invoice.status === 'cancelled' ? 'text-red-600' : 'text-emerald-700'}>{invoice.status}</span>
              </span>
            )}
          </div>
        </div>

        {/* Footer Greetings */}
        <div className="mt-8 pt-4 border-t border-gray-300 text-center text-xs text-gray-600 space-y-1">
          <p className="font-bold text-gray-900">{settings?.footerMessage || 'Thank You for Shopping at JAIN TIMES & GIFTS!'}</p>
          <p className="text-gray-700 font-medium">{settings?.footerMessage2 || 'Visit Again 🙏'}</p>
        </div>
      </div>
    </div>
  );
}
