// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  Receipt,
  Package,
  AlertTriangle,
  Users,
  ArrowRight,
  Eye,
  Plus,
  TrendingUp,
} from 'lucide-react';
import StatCard from '../components/UI/StatCard';
import Badge from '../components/UI/Badge';
import Spinner from '../components/UI/Spinner';
import EmptyState from '../components/UI/EmptyState';
import Modal from '../components/UI/Modal';
import InvoicePreview from '../components/Invoice/InvoicePreview';
import { formatCurrency } from '../utils/calculations';
import { getAllInvoices, getTodayInvoices, getMonthlyRevenue } from '../services/database/invoiceService';
import { getAllProducts, getLowStockProducts } from '../services/database/productService';
import { getAllCustomers } from '../services/database/customerService';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todaySales: 0,
    todayInvoices: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalCustomers: 0,
    monthlySales: 0,
  });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const [allInvs, todayInvs, monthRev, allProds, lowStock, allCusts] = await Promise.all([
        getAllInvoices(),
        getTodayInvoices(),
        getMonthlyRevenue(now.getFullYear(), now.getMonth()),
        getAllProducts(),
        getLowStockProducts(),
        getAllCustomers(),
      ]);

      const todayTotal = todayInvs.reduce((acc, inv) => acc + inv.grandTotal, 0);

      setStats({
        todaySales: todayTotal,
        todayInvoices: todayInvs.length,
        totalProducts: allProds.length,
        lowStockCount: lowStock.length,
        totalCustomers: allCusts.length,
        monthlySales: monthRev,
      });

      setRecentInvoices(allInvs.slice(0, 6));
      setLowStockItems(lowStock.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) return <Spinner size={32} />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="card bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-700 text-white border-none p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg shadow-brand-500/20">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            {settings?.shopName || 'JAIN TIMES & GIFTS'}
          </h1>
          <p className="text-xs md:text-sm text-brand-100 mt-1 font-medium">
            Welcome back! Here is a real-time overview of your retail store today.
          </p>
        </div>
        <button
          onClick={() => navigate('/billing')}
          className="bg-white hover:bg-slate-100 text-brand-700 font-bold px-5 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          <span>Create New Bill</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(stats.todaySales, currency)}
          subtitle="From today's bills"
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="Today's Invoices"
          value={stats.todayInvoices}
          subtitle="Orders billed today"
          icon={Receipt}
          color="brand"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(stats.monthlySales, currency)}
          subtitle="Monthly revenue"
          icon={TrendingUp}
          color="purple"
        />
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          subtitle="Active catalog items"
          icon={Package}
          color="sky"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStockCount}
          subtitle="Needs restock"
          icon={AlertTriangle}
          color={stats.lowStockCount > 0 ? 'rose' : 'gray'}
        />
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          subtitle="Registered clients"
          icon={Users}
          color="amber"
        />
      </div>

      {/* Main Dual Grid: Recent Invoices & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices (2 Cols) */}
        <div className="lg:col-span-2 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Recent Invoices</h3>
              <p className="text-xs text-slate-500">Latest billing transactions</p>
            </div>
            <button
              onClick={() => navigate('/invoices')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {recentInvoices.length === 0 ? (
            <EmptyState
              title="No Invoices Yet"
              description="Start creating bills to see transaction history here."
              actionLabel="Create First Bill"
              onAction={() => navigate('/billing')}
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase">
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-4 py-2.5">Customer</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Payment</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {recentInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-brand-700">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{inv.customerName || 'Walk-in'}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(inv.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(inv.grandTotal, currency)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700">
                          {inv.paymentMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={inv.status === 'cancelled' ? 'red' : 'green'}>
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                          title="View Invoice"
                        >
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts (1 Col) */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Stock Alerts</h3>
              <p className="text-xs text-slate-500">Items requiring restock</p>
            </div>
            <button
              onClick={() => navigate('/products?filter=low-stock')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="p-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50">
              <p className="text-xs text-emerald-600 font-semibold">✨ All Stock Levels Optimal</p>
              <p className="text-[11px] text-slate-500 mt-1">No products are below minimum alert threshold.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-semibold text-slate-900 truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {item.sku} • {item.category}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-mono font-bold ${
                        item.stock === 0
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Min: {item.minStock}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invoice View Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          title={`Invoice ${selectedInvoice.invoiceNumber}`}
          maxWidth="max-w-3xl"
        >
          <InvoicePreview
            invoice={selectedInvoice}
            settings={settings}
            onClose={() => setSelectedInvoice(null)}
          />
        </Modal>
      )}
    </div>
  );
}
