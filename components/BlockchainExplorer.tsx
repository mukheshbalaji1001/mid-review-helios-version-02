
import React from 'react';
import { Block } from '../types';

interface BlockchainExplorerProps {
  blocks: Block[];
}

const safeFixed = (val: any, dec: number = 2) => {
  const n = parseFloat(val);
  return isNaN(n) ? "0." + "0".repeat(dec) : n.toFixed(dec);
};

const BlockchainExplorer: React.FC<BlockchainExplorerProps> = ({ blocks }) => {
  const formatHash = (h: string, isParent: boolean = false) => {
    if (!h) return 'N/A';
    const prefix = h.slice(0, 4);
    const middle = h.slice(4, -8);
    const suffix = h.slice(-8);
    return (
      <span className="font-mono break-all leading-tight text-[10px] md:text-xs">
        <span className={`${isParent ? 'text-slate-500' : 'text-indigo-400'} font-black`}>{prefix}</span>
        <span className="text-slate-600 opacity-40">{middle}</span>
        <span className={`${isParent ? 'text-slate-400' : 'text-indigo-300'} font-bold`}>{suffix}</span>
      </span>
    );
  };

  return (
    <div className="space-y-16 font-mono pb-32 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-2 text-white">Consensus Ledger</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Cryptographic Chain Verification • SHA-256 Protocol</p>
        </div>
        <div className="bg-indigo-500/10 border border-indigo-500/20 px-6 py-3 rounded-2xl">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
            Nodes In Sync: {blocks.length} Blocks
          </span>
        </div>
      </div>
      
      <div className="space-y-0 relative">
        {[...blocks].reverse().map((block, idx) => (
          <div key={block.hash + idx} className="relative">
            {/* Connection Wire */}
            {idx !== 0 && (
              <div className="h-16 flex justify-center items-center">
                <div className="w-[2px] h-full bg-gradient-to-b from-indigo-500/50 to-indigo-900/10 relative">
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 w-2 h-2 rounded-full shadow-[0_0_10px_#6366f1] animate-pulse"></div>
                   <div className="absolute top-1/2 left-4 text-[7px] font-black uppercase text-indigo-500/40 whitespace-nowrap tracking-widest">
                     Parent Link Verified
                   </div>
                </div>
              </div>
            )}

            <div className="bg-slate-900/20 p-8 md:p-12 rounded-[3.5rem] border border-slate-800/80 glass-panel shadow-2xl hover:border-indigo-500/30 transition-all group">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div className="flex items-center space-x-6">
                  <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-inner group-hover:bg-indigo-600/20 transition-colors">
                    <span className="text-xl font-black text-indigo-400 italic">#{block.index}</span>
                  </div>
                  <div>
                    <h4 className="text-[9px] text-slate-600 uppercase font-black tracking-[0.3em] mb-1">Sealing Time</h4>
                    <p className="text-sm font-black text-slate-200">{new Date(block.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {block.hash.startsWith('0000') && (
                    <div className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                      <i className="fas fa-shield-halved"></i> Secured
                    </div>
                  )}
                  <div className="bg-slate-800/50 text-slate-400 border border-slate-700/50 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest">
                    Diff: 0x4
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
                <div className="lg:col-span-3 space-y-6">
                  <div className="bg-black/40 p-6 rounded-3xl border border-slate-800/80 group-hover:border-indigo-500/20 transition-colors">
                    <p className="text-[8px] text-indigo-500 font-black uppercase tracking-widest mb-3 italic">Block Hash (Present)</p>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 overflow-hidden">
                      {formatHash(block.hash)}
                    </div>
                  </div>
                  <div className="bg-black/20 p-6 rounded-3xl border border-slate-800/50">
                    <p className="text-[8px] text-slate-600 font-black uppercase tracking-widest mb-3 italic">Previous Hash (Parent)</p>
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900/50 overflow-hidden opacity-80">
                      {formatHash(block.previousHash, true)}
                    </div>
                  </div>
                </div>
                
                <div className="lg:col-span-2 grid grid-cols-1 gap-6">
                  <div className="bg-indigo-600/5 p-6 rounded-[2.5rem] border border-indigo-500/10 flex flex-col justify-center">
                    <p className="text-slate-600 text-[8px] uppercase font-black tracking-[0.2em] mb-2">Proof-of-Work Nonce</p>
                    <p className="text-2xl font-black text-indigo-200 italic tracking-tighter">{block.nonce.toString()}</p>
                  </div>
                  <div className="bg-slate-800/20 p-6 rounded-[2.5rem] border border-slate-700/20 flex flex-col justify-center">
                    <p className="text-slate-600 text-[8px] uppercase font-black tracking-[0.2em] mb-2">Payload Volume</p>
                    <p className="text-2xl font-black text-slate-300 italic tracking-tighter">{block.transactions.length} Txs</p>
                  </div>
                </div>
              </div>

              {block.transactions.length > 0 && (
                <div className="mt-10 pt-10 border-t border-slate-800/50">
                  <div className="space-y-3">
                    {block.transactions.slice(0, 3).map((tx, i) => (
                      <div key={i} className="flex flex-col md:flex-row items-center justify-between text-[10px] bg-slate-900/40 p-5 rounded-2xl border border-slate-800 group-hover:bg-slate-900/60 transition-colors">
                        <div className="flex items-center space-x-4 mb-3 md:mb-0">
                          <span className="text-slate-500 font-black uppercase text-[8px]">From:</span>
                          <span className="bg-slate-800 px-3 py-1 rounded text-slate-400 font-black">{tx.from.slice(0, 14)}</span>
                          <i className="fas fa-chevron-right text-indigo-500/50 scale-75"></i>
                          <span className="text-slate-500 font-black uppercase text-[8px]">To:</span>
                          <span className="bg-indigo-900/20 px-3 py-1 rounded text-indigo-300 font-black border border-indigo-500/10">{tx.to.slice(0, 14)}</span>
                        </div>
                        <div className="flex items-center space-x-8 font-black italic">
                          <div className="text-right">
                             <p className="text-[7px] text-slate-600 uppercase font-black mb-1">Exchange Value</p>
                             <span className="text-indigo-400 text-sm">↯ {safeFixed((tx.price || 0) / 100, 2)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {block.transactions.length > 3 && (
                      <p className="text-center text-[8px] text-slate-700 uppercase font-black tracking-widest pt-2">+{block.transactions.length - 3} more transactions in block</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlockchainExplorer;
