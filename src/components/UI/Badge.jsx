// src/components/UI/Badge.jsx
import React from 'react';

const VARIANTS = {
  green: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  red: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
  yellow: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  blue: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
  purple: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  gray: 'bg-gray-500/15 text-gray-400 border border-gray-500/30',
};

export default function Badge({ children, variant = 'gray', className = '' }) {
  const styles = VARIANTS[variant] || VARIANTS.gray;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${styles} ${className}`}>
      {children}
    </span>
  );
}
