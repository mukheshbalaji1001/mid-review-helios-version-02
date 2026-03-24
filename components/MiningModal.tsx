
import React, { useState, useEffect } from 'react';

import { Transaction } from '../types';

interface MiningModalProps {
  puzzle: { q: string, a: number };
  mempool: Transaction[];
  onSolve: () => void;
  onCancel: () => void;
}

const MiningModal: React.FC<MiningModalProps> = ({ puzzle, mempool, onSolve, onCancel }) => {
  const [userInput, setUserInput] = useState("");
  const [isComputing, setIsComputing] = useState(true);

  const [logs, setLogs] = useState<string[]>(["🛠️ MINING INITIATED..."]);

  useEffect(() => {
    const logMessages = [
      "🛠️ MINING INITIATED...",
      "SPICY_PRIME: 10^9 + 7",
      "CALCULATING (N^2 + Hash^3) mod P",
      "XORing N^3 with Hash...",
      "SUMMING DIGITS OF XOR_RESULT",
      "LAPTOP IS NOW A SPACE HEATER",
      "✅ MATH MATCH FOUND!",
      "FINALIZING HASH..."
    ];

    let currentLog = 0;
    const logInterval = setInterval(() => {
      if (currentLog < logMessages.length - 1) {
        currentLog++;
        setLogs(prev => [...prev.slice(-3), logMessages[currentLog]]);
      }
    }, 400);

    const timer = setTimeout(() => setIsComputing(false), 3500);
    return () => {
      clearTimeout(timer);
      clearInterval(logInterval);
    };
  }, [puzzle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userInput) === puzzle.a) {
      onSolve();
    } else {
      setUserInput("");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[100] flex items-center justify-center p-6">
      <div className="max-w-md w-full glass-panel rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden text-center border-indigo-500/20">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse"></div>
        
        <div className="mb-10">
          <div className="w-20 h-20 bg-indigo-600/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-indigo-500/20">
             <i className="fas fa-laugh-squint text-3xl text-indigo-500"></i>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter">HELIOS Miner</h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-3 italic">
            VALIDATING {mempool.length} TRANSACTIONS • REWARD: 750.00 CHLORO
          </p>
        </div>

        {mempool.length > 0 && (
          <div className="mb-8 max-h-32 overflow-y-auto custom-scrollbar bg-black/40 p-4 rounded-2xl border border-slate-800/50 text-left">
            <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-2">Mempool Backlog</p>
            {mempool.map((tx, i) => (
              <div key={tx.id} className="flex justify-between items-center py-1 border-b border-slate-800/30 last:border-0">
                <span className="text-[9px] text-indigo-400 font-mono">{tx.id.slice(0, 8)}</span>
                <span className="text-[9px] text-slate-500 font-black uppercase">↯ {(tx.price || 0) / 100}</span>
              </div>
            ))}
          </div>
        )}

        {isComputing ? (
          <div className="space-y-8 py-12">
            <div className="flex justify-center">
              <div className="w-12 h-12 border-[4px] border-slate-800 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <div className="space-y-2 font-mono text-indigo-500 text-[9px] uppercase tracking-[0.4em]">
              {logs.map((log, i) => (
                <p key={i} className={i === logs.length - 1 ? "animate-pulse" : "opacity-50"}>{log}</p>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-slate-900/50 p-8 rounded-[2.5rem] border border-slate-800/50">
              <label className="block text-[9px] font-black text-slate-600 uppercase tracking-widest mb-6 italic">Solve equation to prove node uptime</label>
              <div className="text-4xl font-black text-white mb-10 tracking-tighter font-mono">
                {puzzle.q}
              </div>
              <input 
                autoFocus
                type="number" 
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
                placeholder="RESULT"
                className="w-full bg-slate-950/80 border-2 border-slate-800 rounded-2xl px-6 py-5 text-center text-4xl font-black text-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-900 font-mono"
                required
              />
            </div>

            <div className="flex flex-col gap-3">
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.3em] shadow-xl hover:bg-indigo-500 transition-all">Submit Verification</button>
              <button type="button" onClick={onCancel} className="w-full py-3 text-slate-600 font-black uppercase text-[9px] tracking-widest hover:text-rose-500 transition-colors">Abort Cycle</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default MiningModal;
