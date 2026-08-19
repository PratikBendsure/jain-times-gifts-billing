// src/components/Layout/Sidebar.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, Package, Users, FileText,
  BarChart2, Settings, HardDrive, ChevronLeft, ChevronRight,
  Watch, X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/billing',  icon: Receipt,         label: 'New Bill' },
  { to: '/products', icon: Package,         label: 'Products' },
  { to: '/customers',icon: Users,           label: 'Customers' },
  { to: '/invoices', icon: FileText,        label: 'Invoice History' },
  { to: '/reports',  icon: BarChart2,       label: 'Sales Reports' },
  { to: '/settings', icon: Settings,        label: 'Settings' },
  { to: '/backup',   icon: HardDrive,       label: 'Backup & Restore' },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { settings } = useApp();
  const location = useLocation();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Logo / Brand */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-200 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-indigo-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-brand-500/20">
          <Watch size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-slate-900 leading-tight truncate">
              {settings?.shopName || 'JAIN TIMES & GIFTS'}
            </h1>
            <p className="text-xs text-slate-500 font-medium truncate">Billing & POS</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              onClick={onMobileClose}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-brand-50 border border-brand-200 text-brand-700 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
              } ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? label : ''}
            >
              <Icon size={19} className={isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-brand-600 transition-colors'} />
              {!collapsed && (
                <span className="text-sm">{label}</span>
              )}
              {!collapsed && to === '/billing' && (
                <span className="ml-auto text-[11px] font-bold bg-brand-600 text-white px-2 py-0.5 rounded-md shadow-xs">POS</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle (desktop) */}
      <div className="px-3 py-4 border-t border-slate-200">
        <button
          onClick={onToggle}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all ${collapsed ? 'justify-center' : ''}`}
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span className="text-xs font-medium">Collapse Menu</span></>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-slate-200 shadow-xs transition-all duration-300 flex-shrink-0 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onMobileClose} />
          <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-50 flex flex-col shadow-2xl">
            <div className="absolute top-3 right-3">
              <button onClick={onMobileClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
