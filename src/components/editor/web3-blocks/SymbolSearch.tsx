import React, { useState, useRef, useEffect } from 'react';

// Common crypto symbols for quick selection
const POPULAR_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'AVAX', 'DOT', 'LINK', 'ARB', 'OP', 'TON', 'INJ'];

interface SymbolSearchProps {
  value: string;
  onChange: (symbol: string) => void;
  placeholder?: string;
}

export const SymbolSearch: React.FC<SymbolSearchProps> = ({
  value,
  onChange,
  placeholder = '搜索代币符号...',
}) => {
  const [query, setQuery] = useState(value);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = POPULAR_SYMBOLS.filter((s) =>
    s.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (symbol: string) => {
    setQuery(symbol);
    onChange(symbol);
    setShowDropdown(false);
  };

  return (
    <div className="symbol-search" ref={wrapperRef}>
      <input
        className="symbol-search-input"
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value.toUpperCase());
          setShowDropdown(true);
        }}
        onFocus={() => setShowDropdown(true)}
        placeholder={placeholder}
      />
      {showDropdown && (
        <div className="symbol-search-dropdown">
          {filtered.length > 0 ? (
            filtered.map((s) => (
              <button
                key={s}
                className={`symbol-search-option ${s === value ? 'active' : ''}`}
                onClick={() => handleSelect(s)}
                type="button"
              >
                {s}
              </button>
            ))
          ) : (
            <button
              className="symbol-search-option"
              onClick={() => handleSelect(query)}
              type="button"
            >
              使用 "{query}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};
