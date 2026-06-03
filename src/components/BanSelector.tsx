import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { CHAMPIONS } from '../data/champions';

interface BanSelectorProps {
  bans: string[];
  onChange: (bans: string[]) => void;
}

export const BanSelector: React.FC<BanSelectorProps> = ({ bans, onChange }) => {
  const [search, setSearch] = useState("");

  const filteredChamps = CHAMPIONS.filter(c => c.toLowerCase().includes(search.toLowerCase()) && !bans.includes(c));

  const addBan = (champ: string) => {
    if (bans.length < 10) {
      onChange([...bans, champ]);
      setSearch("");
    }
  };

  const removeBan = (champ: string) => {
    onChange(bans.filter(b => b !== champ));
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        {bans.map(ban => (
          <span key={ban} className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-950/40 border border-red-900/50 text-red-200 text-xs rounded-sm">
            {ban}
            <button onClick={() => removeBan(ban)} className="hover:text-white p-0.5 rounded hover:bg-red-900/50 transition-colors">
              <X size={12} />
            </button>
          </span>
        ))}
        {bans.length === 0 && (
          <span className="text-xs text-slate-500 italic px-1 py-1">No bans selected</span>
        )}
      </div>

      {bans.length < 10 && (
        <div className="relative">
          <div className="flex items-center bg-[#010a13] border border-[#1e2328] rounded p-2 focus-within:border-red-500/50 transition-colors">
             <Search size={14} className="text-slate-500 mx-2" />
             <input
               type="text"
               placeholder="Search to add ban..."
               className="w-full bg-transparent border-none outline-none text-xs text-slate-100 placeholder:text-slate-500"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
          
          {search && (
            <div className="absolute z-40 w-full mt-1 bg-[#0a1428] border border-[#1e2328] rounded shadow-2xl overflow-hidden max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-[#1e2328] p-1">
              {filteredChamps.map(champ => (
                <button
                  key={champ}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-red-900/50 hover:text-red-100 rounded-sm transition-colors"
                  onClick={() => addBan(champ)}
                >
                  {champ}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
