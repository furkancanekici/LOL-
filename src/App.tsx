import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Swords, ShieldUser, Loader2 } from 'lucide-react';
import { DraftState, ROLES, Role } from './data/champions';
import { ChampionSelector } from './components/ChampionSelector';
import { BanSelector } from './components/BanSelector';

interface Recommendation {
  champion: string;
  reason: string;
  playstyle: string;
}

interface AnalysisResult {
  recommendations: Recommendation[];
  analysis: string;
}

export default function App() {
  const [draftState, setDraftState] = useState<DraftState>({
    allyTeam: { Top: null, Jungle: null, Mid: null, ADC: null, Support: null },
    enemyTeam: { Top: null, Jungle: null, Mid: null, ADC: null, Support: null },
    bans: [],
    userRole: 'Mid'
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateAlly = (role: Role, champ: string | null) => {
    setDraftState(prev => ({ ...prev, allyTeam: { ...prev.allyTeam, [role]: champ } }));
  };

  const updateEnemy = (role: Role, champ: string | null) => {
    setDraftState(prev => ({ ...prev, enemyTeam: { ...prev.enemyTeam, [role]: champ } }));
  };

  const analyzeDraft = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/analyze-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(draftState)
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze draft');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred. Make sure API key is set.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#010a13] text-slate-200 font-sans selection:bg-[#c8aa6e]/30 pb-20 md:pb-0 overflow-x-hidden">
      
      {/* Header */}
      <header className="fixed top-0 w-full bg-[#0a1428] backdrop-blur-md border-b border-[#c8aa6e]/30 z-10">
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center gap-4">
          <div className="text-[#c8aa6e] font-bold text-lg tracking-widest uppercase flex items-center gap-2">
            <Sparkles size={20} />
            NexusAI Wizard
          </div>
          <div className="h-4 w-[1px] bg-slate-700"></div>
          <p className="text-xs text-slate-400 uppercase tracking-tighter hidden sm:block">
            Phase: <span className="text-emerald-400">Analysis</span>
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-20 pb-12 grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Left Column: Draft State Input */}
        <div className="space-y-4">
          
          {/* User Role Selection */}
          <section className="bg-[#091428] border border-[#1e2328] p-4 rounded">
            <h2 className="text-[11px] font-bold text-[#c8aa6e] mb-3 flex items-center gap-2 uppercase tracking-widest">
              <ShieldUser size={14} />
              Your Action
            </h2>
            <div className="grid grid-cols-5 gap-1">
              {ROLES.map(role => (
                <button
                  key={role}
                  className={`py-1.5 text-[10px] font-bold rounded-sm transition-all uppercase tracking-wider ${draftState.userRole === role ? 'bg-[#c8aa6e] text-[#010a13] shadow-lg shadow-[#c8aa6e]/20' : 'bg-[#0a1428] border border-[#1e2328] text-[#c8aa6e]/70 hover:bg-[#1e2328]'}`}
                  onClick={() => setDraftState(prev => ({ ...prev, userRole: role }))}
                >
                  {role}
                </button>
              ))}
            </div>
          </section>

          {/* Bans */}
          <section className="bg-[#091428] border border-[#1e2328] p-4 rounded">
            <h2 className="text-[11px] font-bold text-[#c8aa6e] mb-3 uppercase tracking-widest">Bans</h2>
            <BanSelector bans={draftState.bans} onChange={bans => setDraftState(prev => ({ ...prev, bans }))} />
          </section>

          {/* Teams Grid */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Allied Team */}
            <section className="space-y-2">
              <h2 className="text-[11px] font-bold text-blue-400 mb-2 uppercase tracking-widest border-l-2 border-blue-400 pl-2">Blue Team (Ally)</h2>
              <div className="bg-[#091428] border border-[#1e2328] p-3 space-y-3 rounded">
                {ROLES.map(role => (
                  <ChampionSelector 
                    key={`ally-${role}`}
                    label={role}
                    value={draftState.allyTeam[role]}
                    onChange={(c) => updateAlly(role, c)}
                    placeholder={`Pick ${role}`}
                  />
                ))}
              </div>
            </section>

            {/* Enemy Team */}
            <section className="space-y-2">
              <h2 className="text-[11px] font-bold text-red-500 mb-2 uppercase tracking-widest text-right border-r-2 border-red-500 pr-2">Red Team (Enemy)</h2>
              <div className="bg-[#140a0a] border border-red-900/30 p-3 space-y-3 rounded">
                {ROLES.map(role => (
                  <ChampionSelector 
                    key={`enemy-${role}`}
                    label={role}
                    value={draftState.enemyTeam[role]}
                    onChange={(c) => updateEnemy(role, c)}
                    placeholder={`Pick ${role}`}
                  />
                ))}
              </div>
            </section>

          </div>

          <button
            onClick={analyzeDraft}
            disabled={loading}
            className="w-full py-3 px-6 bg-[#c8aa6e] hover:bg-[#b0955f] active:bg-[#998150] text-[#010a13] font-bold tracking-widest uppercase text-sm rounded shadow-xl shadow-[#c8aa6e]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed border border-[#d4b982]"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Swords size={18} />}
            {loading ? 'Analyzing...' : 'Analyze Draft'}
          </button>
          
          {error && (
            <div className="p-3 bg-red-950/40 border border-red-900/50 rounded text-red-200 text-xs text-center">
              {error}
            </div>
          )}

        </div>

        {/* Right Column: Results & Analysis */}
        <div className="md:sticky md:top-20 h-fit">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 border border-[#1e2328] border-dashed rounded bg-[#091428]"
              >
                <div className="w-12 h-12 bg-[#010a13] border border-[#1e2328] rounded flex items-center justify-center mb-4 text-[#c8aa6e]">
                  <Sparkles size={20} />
                </div>
                <h3 className="text-lg font-serif italic text-[#c8aa6e] mb-2">Awaiting Draft Data</h3>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  Fill out the known picks and bans on the left, then run the analysis to get AI-powered counter picks and synergy recommendations.
                </p>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-4"
              >
                <div className="bg-[#0a1428] border border-[#c8aa6e]/40 p-4 rounded flex-1">
                  <div className="flex justify-between items-end mb-4">
                    <h2 className="text-[#c8aa6e] font-serif italic text-xl">Wizard Recommendations</h2>
                    <div className="text-[10px] bg-blue-900/30 text-blue-300 px-2 py-1 rounded border border-blue-500/20 uppercase tracking-widest flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                      For {draftState.userRole}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {result.recommendations.map((rec, idx) => {
                      const borderColor = idx === 0 ? 'border-emerald-500' : idx === 1 ? 'border-blue-400' : 'border-slate-500';
                      
                      return (
                        <div key={idx} className={`group grid grid-cols-1 md:grid-cols-10 gap-2 items-center bg-white/5 p-3 rounded hover:bg-white/10 transition-colors border-l-4 ${borderColor}`}>
                          <div className="col-span-1 md:col-span-3 px-2">
                            <div className="text-sm font-bold text-white group-hover:text-[#c8aa6e] transition-colors">{rec.champion}</div>
                            <div className="text-[10px] text-slate-400">{rec.playstyle}</div>
                          </div>
                          <div className="col-span-1 md:col-span-7 flex flex-col gap-1 text-right">
                            <p className="text-xs text-slate-300 leading-tight text-left">
                              {rec.reason}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 bg-[#010a13] p-3 border border-[#1e2328] rounded">
                    <div className="text-[10px] text-[#c8aa6e] uppercase mb-2">Draft Analysis</div>
                    <div className="text-[11px] text-slate-300 leading-relaxed">
                      {result.analysis}
                    </div>
                  </div>
                </div>
                
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

    </div>
  );
}
