import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronRight } from 'lucide-react';

const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef(null);

  // Mock search data
  const MOCK_RESULTS = [
    { id: 1, type: 'Customer', text: 'Stark Industries (Tier 1)' },
    { id: 2, type: 'Product', text: 'Quantum Processor X' },
    { id: 3, type: 'Quote', text: '#Q-8821 - $45,000' }
  ];

  const results = MOCK_RESULTS.filter(r => r.text.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  return (
    <div ref={wrapperRef} className="relative hidden lg:block w-64 xl:w-80 ml-6 mr-auto">
      <div className={`input-wrapper-glass-icon !py-2 !px-4 transition-all duration-300 ${isFocused ? 'bg-white/10 ring-1 ring-[#22D3EE]' : 'bg-transparent border-transparent hover:bg-white/5'}`}>
        <Search size={16} className={isFocused ? 'text-[#22D3EE]' : 'text-[#A8A3C7]'} />
        <input
          type="text"
          placeholder="Search catalogs, quotes..."
          className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-[#A8A3C7]/70"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
        />
      </div>

      {/* Dropdown Results */}
      {isFocused && (query.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 p-2 dashboard-glass-panel border border-white/10 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2">
          {results.length > 0 ? (
            <div className="space-y-1">
              {results.map(res => (
                <div key={res.id} className="p-3 hover:bg-white/10 rounded-lg cursor-pointer flex items-center justify-between group transition-colors">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3C7]">{res.type}</div>
                    <div className="text-sm font-semibold text-white mt-0.5">{res.text}</div>
                  </div>
                  <ChevronRight size={14} className="text-white/0 group-hover:text-[#22D3EE] transition-all" />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-sm text-[#A8A3C7]">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
