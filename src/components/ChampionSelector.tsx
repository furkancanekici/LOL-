import React, { useState, useMemo } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { CHAMPIONS } from '../data/champions';

interface ChampionSelectorProps {
  value: string | null;
  onChange: (champion: string | null) => void;
  label?: string;
  placeholder?: string;
}

export const ChampionSelector: React.FC<ChampionSelectorProps> = ({ value, onChange, label, placeholder = "Select..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredChamps = useMemo(() => {
    if (!search) return CHAMPIONS;
    return CHAMPIONS.filter(c => c.toLowerCase().includes(search.toLowerCase()));
  }, [search]);

  return (
    <div className="relative w-full">
      {label && <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>}
      
      <div 
        className="flex items-center justify-between w-full p-2 bg-[#010a13] border border-[#1e2328] rounded cursor-pointer hover:border-[#c8aa6e]/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`truncate text-sm ${!value ? 'text-slate-500' : 'text-slate-100 font-bold'}`}>
          {value || placeholder}
        </span>
        {value ? (
          <button 
            onClick={(e) => { e.stopPropagation(); onChange(null); }}
            className="p-1 hover:bg-[#1e2328] rounded text-slate-400 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        ) : (
           <ChevronDown size={14} className="text-slate-500" />
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#0a1428] border border-[#1e2328] rounded shadow-2xl overflow-hidden">
          <div className="p-2 border-b border-[#1e2328] flex items-center bg-[#010a13]">
            <Search size={14} className="text-[#c8aa6e] mx-2" />
            <input 
              type="text" 
              autoFocus
              className="w-full bg-transparent border-none outline-none text-xs text-slate-100 placeholder:text-slate-500"
              placeholder="Search champion..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-60 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-[#1e2328]">
            {filteredChamps.map(champ => (
              <button
                key={champ}
                className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-[#1e2328] hover:text-[#c8aa6e] rounded-sm transition-colors"
                onClick={() => {
                  onChange(champ);
                  setIsOpen(false);
                  setSearch('');
                }}
              >
                {champ}
              </button>
            ))}
            {filteredChamps.length === 0 && (
              <div className="px-3 py-4 text-center text-slate-500 text-xs">No champions found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
