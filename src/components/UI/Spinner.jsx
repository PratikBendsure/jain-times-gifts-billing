// src/components/UI/Spinner.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 24, className = 'text-brand-400' }) {
  return (
    <div className="flex items-center justify-center p-4">
      <Loader2 size={size} className={`animate-spin ${className}`} />
    </div>
  );
}
