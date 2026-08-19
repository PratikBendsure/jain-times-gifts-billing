// src/pages/Billing.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Phone,
  MapPin,
  Receipt,
  RotateCcw,
  CheckCircle,
} from 'lucide-react';
import ProductSearch from '../components/Billing/ProductSearch';
import BillTable from '../components/Billing/BillTable';
import BillSummary from '../components/Billing/BillSummary';
import Modal from '../components/UI/Modal';
import InvoicePreview from '../components/Invoice/InvoicePreview';
import { useApp } from '../context/AppContext';
import { getNextInvoiceNumber, commitInvoiceCounter, validateManualInvoiceNumber } from '../utils/invoiceNumber';
import { createInvoice } from '../services/database/invoiceService';
import { getCustomerByMobile, addCustomer } from '../services/database/customerService';
import { calculateBillSummary, calculateItemTotal } from '../utils/calculations';
import toast from 'react-hot-toast';

export default function Billing() {
  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  // Customer State
  const [customer, setCustomer] = useState({
    id: null,
    name: 'Walk-in Customer',
    mobile: '',
    address: '',
  });
  const [existingCustomerFound, setExistingCustomerFound] = useState(false);

  // Cart / Bill Items
  const [billItems, setBillItems] = useState([]);

  // Discount & Tax
  const [overallDiscount, setOverallDiscount] = useState(0);
  const [enableGst, setEnableGst] = useState(settings?.enableGst || false);
  const [gstRate, setGstRate] = useState(settings?.defaultTax || 0);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState(settings?.defaultPaymentMethod || 'Cash');
  const [amountReceived, setAmountReceived] = useState('');

  // Invoice Number
  const [invoiceMode, setInvoiceMode] = useState('auto'); // 'auto' | 'manual'
  const [autoInvoiceMeta, setAutoInvoiceMeta] = useState({ invoiceNumber: '', count: 0, year: 2026 });
  const [manualInvoiceNumber, setManualInvoiceNumber] = useState('');

  // Post-checkout modal
  const [generatedInvoice, setGeneratedInvoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load next auto invoice number
  const fetchNextInvoiceNumber = useCallback(async () => {
    try {
      const meta = await getNextInvoiceNumber();
      setAutoInvoiceMeta(meta);
    } catch (err) {
      console.error('Failed to load invoice number:', err);
    }
  }, []);

  useEffect(() => {
    fetchNextInvoiceNumber();
  }, [fetchNextInvoiceNumber]);

  // Mobile number auto-lookup for customer
  const handleMobileChange = async (mobileVal) => {
    const cleaned = mobileVal.replace(/\D/g, '').slice(0, 10);
    setCustomer((prev) => ({ ...prev, mobile: cleaned }));

    if (cleaned.length === 10) {
      try {
        const found = await getCustomerByMobile(cleaned);
        if (found) {
          setCustomer({
            id: found.id,
            name: found.name,
            mobile: found.mobile,
            address: found.address || '',
          });
          setExistingCustomerFound(true);
          toast.success(`Found customer: ${found.name}`);
        } else {
          setExistingCustomerFound(false);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setExistingCustomerFound(false);
    }
  };

  // Add product to bill
  const handleAddProduct = (product) => {
    setBillItems((prev) => {
      const existingIdx = prev.findIndex((item) => item.productId === product.id);
      if (existingIdx > -1) {
        const currentItem = prev[existingIdx];
        if (currentItem.quantity >= product.stock) {
          toast.error(`Cannot add more. Only ${product.stock} in stock!`);
          return prev;
        }
        const updated = [...prev];
        const newQty = currentItem.quantity + 1;
        updated[existingIdx] = {
          ...currentItem,
          quantity: newQty,
          total: calculateItemTotal(currentItem.sellingPrice, newQty, currentItem.discount || 0),
        };
        toast.success(`Updated "${product.name}" quantity`);
        return updated;
      } else {
        const newItem = {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          sellingPrice: product.sellingPrice,
          purchasePrice: product.purchasePrice || 0,
          quantity: 1,
          discount: product.discount || 0,
          stock: product.stock,
          total: calculateItemTotal(product.sellingPrice, 1, product.discount || 0),
        };
        toast.success(`Added "${product.name}" to bill`);
        return [newItem, ...prev];
      }
    });
  };

  // Update item quantity
  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setBillItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          if (newQuantity > item.stock) {
            toast.error(`Only ${item.stock} units available in stock!`);
            return item;
          }
          return {
            ...item,
            quantity: newQuantity,
            total: calculateItemTotal(item.sellingPrice, newQuantity, item.discount || 0),
          };
        }
        return item;
      })
    );
  };

  // Update item discount
  const handleUpdateDiscount = (productId, newDiscount) => {
    setBillItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          return {
            ...item,
            discount: newDiscount,
            total: calculateItemTotal(item.sellingPrice, item.quantity, newDiscount),
          };
        }
        return item;
      })
    );
  };

  // Remove item
  const handleRemoveItem = (productId) => {
    setBillItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Reset entire bill
  const handleResetBill = () => {
    setCustomer({
      id: null,
      name: 'Walk-in Customer',
      mobile: '',
      address: '',
    });
    setExistingCustomerFound(false);
    setBillItems([]);
    setOverallDiscount(0);
    setAmountReceived('');
    fetchNextInvoiceNumber();
  };

  // Generate & Finalize Bill
  const handleGenerateBill = async () => {
    if (billItems.length === 0) {
      toast.error('Please add at least one product to the bill.');
      return;
    }

    let finalInvoiceNumber = '';
    if (invoiceMode === 'auto') {
      finalInvoiceNumber = autoInvoiceMeta.invoiceNumber;
    } else {
      const validation = await validateManualInvoiceNumber(manualInvoiceNumber);
      if (!validation.valid) {
        toast.error(validation.error);
        return;
      }
      finalInvoiceNumber = manualInvoiceNumber.trim().toUpperCase();
    }

    setIsSubmitting(true);
    try {
      let customerId = customer.id;
      if (!customerId && customer.mobile && customer.name) {
        try {
          const newCust = await addCustomer({
            name: customer.name,
            mobile: customer.mobile,
            address: customer.address,
          });
          customerId = newCust.id;
        } catch (e) {
          console.warn('Customer auto-create note:', e.message);
        }
      }

      const summary = calculateBillSummary(billItems, overallDiscount, enableGst ? gstRate : 0);

      const invoicePayload = {
        invoiceNumber: finalInvoiceNumber,
        invoiceMode,
        customerId,
        customerName: customer.name || 'Walk-in Customer',
        customerMobile: customer.mobile || '',
        customerAddress: customer.address || '',
        items: billItems,
        subtotal: summary.subtotal,
        overallDiscount,
        overallDiscountAmount: summary.overallDiscountAmount,
        enableGst,
        gstRate: enableGst ? gstRate : 0,
        gstAmount: summary.gstAmount,
        grandTotal: summary.grandTotal,
        paymentMethod,
        amountReceived: amountReceived ? parseFloat(amountReceived) : summary.grandTotal,
        date: new Date().toISOString(),
      };

      const created = await createInvoice(invoicePayload);

      if (invoiceMode === 'auto') {
        await commitInvoiceCounter(autoInvoiceMeta.year, autoInvoiceMeta.count);
      }

      toast.success(`Invoice ${finalInvoiceNumber} generated successfully!`);
      setGeneratedInvoice(created);
      handleResetBill();
    } catch (err) {
      toast.error(err.message || 'Failed to generate invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleGenerateBill();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleResetBill();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [billItems, customer, invoiceMode, manualInvoiceNumber, overallDiscount, enableGst, gstRate, paymentMethod, amountReceived]);

  return (
    <div className="space-y-6">
      {/* Top Banner & Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="text-brand-600" />
            <span>CREATE NEW BILL</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Scan barcode or search products to begin billing • Press <kbd className="px-1.5 py-0.5 bg-slate-200 rounded border border-slate-300 text-[10px] font-mono font-bold text-slate-700">Ctrl+S</kbd> to generate
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetBill}
          className="btn-secondary btn-sm flex items-center gap-1.5 self-start sm:self-auto text-xs"
        >
          <RotateCcw size={14} />
          <span>Reset / Clear Bill (Ctrl+N)</span>
        </button>
      </div>

      {/* Customer Information Card */}
      <div className="card p-5 bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User size={16} className="text-brand-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Customer Details</h3>
          </div>
          {existingCustomerFound && (
            <span className="badge badge-green flex items-center gap-1 text-[11px]">
              <CheckCircle size={12} /> Existing Customer
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Customer Mobile */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Mobile Number (10 Digits)
            </label>
            <div className="relative">
              <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                maxLength={10}
                placeholder="Enter mobile to search/add"
                value={customer.mobile}
                onChange={(e) => handleMobileChange(e.target.value)}
              className="input-field input-icon-sm text-xs font-mono font-bold"
              />
            </div>
          </div>

          {/* Customer Name */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Customer Name
            </label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Customer Name"
                value={customer.name}
                onChange={(e) => setCustomer((prev) => ({ ...prev, name: e.target.value }))}
                className="input-field input-icon-sm text-xs font-semibold"
              />
            </div>
          </div>

          {/* Customer Address */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Address / City (Optional)
            </label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="City / Landmark"
                value={customer.address}
                onChange={(e) => setCustomer((prev) => ({ ...prev, address: e.target.value }))}
                className="input-field input-icon-sm text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Billing Workspace: Search & Items (Left) vs Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Product Search & Line Items Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4 space-y-4 bg-white border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Search & Add Items
            </h3>
            <ProductSearch onSelectProduct={handleAddProduct} currency={currency} />
          </div>

          {/* Line Items Table */}
          <BillTable
            items={billItems}
            onUpdateQuantity={handleUpdateQuantity}
            onUpdateDiscount={handleUpdateDiscount}
            onRemoveItem={handleRemoveItem}
            currency={currency}
          />
        </div>

        {/* Right 1 Column: Calculation & Checkout */}
        <div className="lg:col-span-1">
          <BillSummary
            items={billItems}
            overallDiscount={overallDiscount}
            setOverallDiscount={setOverallDiscount}
            gstRate={gstRate}
            setGstRate={setGstRate}
            enableGst={enableGst}
            setEnableGst={setEnableGst}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            amountReceived={amountReceived}
            setAmountReceived={setAmountReceived}
            invoiceMode={invoiceMode}
            setInvoiceMode={setInvoiceMode}
            manualInvoiceNumber={manualInvoiceNumber}
            setManualInvoiceNumber={setManualInvoiceNumber}
            autoInvoiceNumber={autoInvoiceMeta.invoiceNumber}
            currency={currency}
            onGenerateBill={handleGenerateBill}
            loading={isSubmitting}
          />
        </div>
      </div>

      {/* Generated Invoice Modal */}
      {generatedInvoice && (
        <Modal
          isOpen={!!generatedInvoice}
          onClose={() => setGeneratedInvoice(null)}
          title={`Invoice ${generatedInvoice.invoiceNumber} Generated! 🎉`}
          maxWidth="max-w-3xl"
        >
          <InvoicePreview
            invoice={generatedInvoice}
            settings={settings}
            onClose={() => setGeneratedInvoice(null)}
          />
        </Modal>
      )}
    </div>
  );
}
