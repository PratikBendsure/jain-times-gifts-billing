// src/components/Billing/ProductSearch.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Search, Package } from 'lucide-react';
import { searchProducts } from '../../services/database/productService';
import { formatCurrency } from '../../utils/calculations';

export default function ProductSearch({ onSelectProduct, currency = '₹' }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        const all = await searchProducts('');
        setResults(all.slice(0, 8));
        return;
      }
      const data = await searchProducts(query.trim());
      setResults(data);
    };

    fetchResults();
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (product) => {
    if (product.stock <= 0) {
      return;
    }
    onSelectProduct(product);
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[activeIndex]) {
        handleSelect(results[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Scan barcode, search by Name, SKU or Category... (Press Enter to add)"
          className="w-full bg-white border border-slate-300 rounded-xl input-icon pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all shadow-xs"
        />
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-40 max-h-80 overflow-y-auto animate-slide-up">
          {results.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-xs">
              No matching products found.
            </div>
          ) : (
            <div className="py-1 divide-y divide-slate-100">
              {results.map((product, idx) => {
                const isOutOfStock = product.stock <= 0;
                const isSelected = idx === activeIndex;

                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleSelect(product)}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-brand-50 text-brand-900'
                        : 'hover:bg-slate-50 text-slate-700'
                    } ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-red-50/50' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                        <Package size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate leading-tight text-slate-900">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                          <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] border border-slate-200">
                            {product.sku}
                          </span>
                          <span>•</span>
                          <span>{product.category}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 ml-4">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(product.sellingPrice, currency)}
                      </p>
                      <div className="flex items-center justify-end gap-1 text-xs">
                        {isOutOfStock ? (
                          <span className="text-red-600 font-semibold">Out of Stock</span>
                        ) : (
                          <span
                            className={
                              product.stock <= product.minStock
                                ? 'text-amber-600 font-semibold'
                                : 'text-emerald-600 font-medium'
                            }
                          >
                            {product.stock} in stock
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
