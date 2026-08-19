// src/components/UI/EmptyState.jsx
import React from 'react';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No Data Found',
  description = 'There are no items to display at this moment.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 border border-dashed border-slate-300 rounded-2xl bg-white/60">
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 mb-3">
        <Icon size={36} className="text-slate-400" />
      </div>
      <h3 className="text-sm md:text-base font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs md:text-sm text-slate-500 max-w-sm mb-4 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-primary btn-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
