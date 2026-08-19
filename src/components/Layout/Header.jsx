// src/components/Layout/Header.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, Bell, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLowStockProducts } from '../../services/database/productService';

const PAGE_TITLES = {
  '/': 'Dashboard Overview',
  '/billing': 'New POS Billing',
  '/products': 'Product Management',
  '/customers': 'Customer Directory',
  '/invoices': 'Invoice History & Records',
  '/reports': 'Sales Analytics & Reports',
  '/settings': 'Shop Configuration & Profile',
  '/backup': 'Backup, Restore & Data Safety',
};

export default function Header({ onMobileMenuToggle }) {
  const { settings } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [lowStockCount, setLowStockCount] = useState(0);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const checkLowStock = async () => {
    try {
      const items = await getLowStockProducts();
      setLowStockCount(items.length);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    checkLowStock();
    const interval = setInterval(checkLowStock, 15000);
    return () => clearInterval(interval);
  }, []);

  const currentTitle = PAGE_TITLES[location.pathname] || 'JAIN TIMES & GIFTS';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">{currentTitle}</h2>
          <p className="text-xs text-slate-500 hidden sm:block">
            {settings?.shopName || 'JAIN TIMES & GIFTS'} • POS Terminal
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {/* Real-time Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 font-mono font-medium">
          <Clock size={14} className="text-brand-600" />
          <span>{time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <span className="text-slate-400">•</span>
          <span>{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>

        {/* Quick New Bill Button */}
        {location.pathname !== '/billing' && (
          <button
            onClick={() => navigate('/billing')}
            className="btn-primary btn-sm flex items-center gap-1.5 text-xs font-semibold"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Quick Bill</span>
          </button>
        )}

        {/* Low Stock Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotification(!showNotification)}
            className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Stock alerts"
          >
            <Bell size={19} />
            {lowStockCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </button>

          {showNotification && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Inventory Alerts</h4>
                <button
                  onClick={() => setShowNotification(false)}
                  className="text-xs text-slate-400 hover:text-slate-700"
                >
                  Close
                </button>
              </div>
              {lowStockCount > 0 ? (
                <div>
                  <p className="text-xs text-amber-700 font-medium mb-3">
                    ⚠️ {lowStockCount} product{lowStockCount > 1 ? 's are' : ' is'} at or below minimum stock level.
                  </p>
                  <button
                    onClick={() => {
                      setShowNotification(false);
                      navigate('/products?filter=low-stock');
                    }}
                    className="w-full text-center py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-xl text-xs font-semibold transition-all"
                  >
                    View Low Stock Products
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">All inventory levels are healthy! 👍</p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
