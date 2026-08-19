// src/pages/Reports.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart2,
  TrendingUp,
  Calendar,
  IndianRupee,
  ShoppingBag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { getAllInvoices, INVOICE_STATUS } from '../services/database/invoiceService';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import StatCard from '../components/UI/StatCard';
import Spinner from '../components/UI/Spinner';
import {
  subDays,
  startOfWeek,
  startOfMonth,
  format,
  isSameDay,
  isAfter,
} from 'date-fns';

const PIE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export default function Reports() {
  const { settings } = useApp();
  const currency = settings?.currency || '₹';

  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getAllInvoices();
        setInvoices(data.filter((inv) => inv.status !== INVOICE_STATUS.CANCELLED));
      } catch (err) {
        console.error('Failed to load reports data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Summary Metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const today = now;
    const yesterday = subDays(now, 1);
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);

    let todaySales = 0;
    let yesterdaySales = 0;
    let weekSales = 0;
    let monthSales = 0;
    let totalSales = 0;

    invoices.forEach((inv) => {
      const invDate = new Date(inv.date || inv.createdAt);
      const amount = inv.grandTotal || 0;

      totalSales += amount;

      if (isSameDay(invDate, today)) {
        todaySales += amount;
      }
      if (isSameDay(invDate, yesterday)) {
        yesterdaySales += amount;
      }
      if (isAfter(invDate, weekStart) || isSameDay(invDate, weekStart)) {
        weekSales += amount;
      }
      if (isAfter(invDate, monthStart) || isSameDay(invDate, monthStart)) {
        monthSales += amount;
      }
    });

    const totalInvoices = invoices.length;
    const avgInvoiceValue = totalInvoices > 0 ? totalSales / totalInvoices : 0;

    return {
      todaySales,
      yesterdaySales,
      weekSales,
      monthSales,
      totalSales,
      totalInvoices,
      avgInvoiceValue,
    };
  }, [invoices]);

  // Last 7 Days Daily Sales Chart Data
  const dailySalesData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const dayLabel = format(d, 'EEE, d MMM');
      let amount = 0;
      let count = 0;

      invoices.forEach((inv) => {
        const invDate = new Date(inv.date || inv.createdAt);
        if (isSameDay(invDate, d)) {
          amount += inv.grandTotal || 0;
          count += 1;
        }
      });

      days.push({
        date: dayLabel,
        sales: amount,
        bills: count,
      });
    }
    return days;
  }, [invoices]);

  // Sales by Payment Method
  const paymentMethodData = useMemo(() => {
    const map = {};
    invoices.forEach((inv) => {
      const m = inv.paymentMethod || 'Other';
      map[m] = (map[m] || 0) + (inv.grandTotal || 0);
    });

    return Object.keys(map).map((method) => ({
      name: method,
      value: map[method],
    }));
  }, [invoices]);

  // Top-selling products
  const topProductsData = useMemo(() => {
    const productMap = {};
    invoices.forEach((inv) => {
      inv.items?.forEach((item) => {
        const name = item.name || 'Unknown Product';
        if (!productMap[name]) {
          productMap[name] = { name, quantity: 0, revenue: 0 };
        }
        productMap[name].quantity += item.quantity || 0;
        productMap[name].revenue += item.total || 0;
      });
    });

    return Object.values(productMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [invoices]);

  if (loading) return <Spinner size={32} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart2 className="text-brand-600" />
            <span>Sales Analytics & Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Key retail metrics, daily trends, payment splits, and product performance
          </p>
        </div>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(metrics.todaySales, currency)}
          subtitle={`Yesterday: ${formatCurrency(metrics.yesterdaySales, currency)}`}
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="This Week"
          value={formatCurrency(metrics.weekSales, currency)}
          subtitle="Mon - Sun total"
          icon={TrendingUp}
          color="brand"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(metrics.monthSales, currency)}
          subtitle="Current calendar month"
          icon={Calendar}
          color="purple"
        />
        <StatCard
          title="Average Bill Value"
          value={formatCurrency(metrics.avgInvoiceValue, currency)}
          subtitle={`Across ${metrics.totalInvoices} total bills`}
          icon={ShoppingBag}
          color="amber"
        />
      </div>

      {/* Primary Chart: Last 7 Days Daily Sales */}
      <div className="card p-5 space-y-4 bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Daily Sales Trend (Last 7 Days)
          </h3>
          <p className="text-xs text-slate-500">Total revenue generated per day</p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailySalesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#cbd5e1',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                }}
                formatter={(val) => [formatCurrency(val, currency), 'Revenue']}
              />
              <Bar dataKey="sales" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dual Grid: Payment Method Breakdown + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <div className="card p-5 space-y-4 bg-white border border-slate-200 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Sales by Payment Method
            </h3>
            <p className="text-xs text-slate-500">Cash vs UPI vs Card breakdown</p>
          </div>

          {paymentMethodData.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-12">No transactions recorded yet.</p>
          ) : (
            <div className="h-60 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                    formatter={(val) => formatCurrency(val, currency)}
                  />
                  <Legend
                    formatter={(val) => <span className="text-xs text-slate-700 font-medium">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top-Selling Products */}
        <div className="card p-5 space-y-4 bg-white border border-slate-200 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Top-Selling Products by Revenue
            </h3>
            <p className="text-xs text-slate-500">Best performers in your store</p>
          </div>

          {topProductsData.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-12">No product sales yet.</p>
          ) : (
            <div className="space-y-3">
              {topProductsData.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-brand-700 font-bold text-xs flex items-center justify-center shadow-xs">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-500">{item.quantity} units sold</p>
                    </div>
                  </div>
                  <div className="text-right font-mono font-bold text-slate-900 text-xs">
                    {formatCurrency(item.revenue, currency)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
