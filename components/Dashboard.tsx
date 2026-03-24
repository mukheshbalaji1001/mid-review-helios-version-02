
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TradeProposal, User, VoltMarketData } from '../types';
import { Sun, Zap, Activity, Cpu, ArrowUpRight, ArrowDownRight, Globe, Shield, TrendingUp, ZapOff, Users, Server, Tags, Leaf, Bolt, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProps {
  proposals: (TradeProposal & { onExecute: () => void })[];
  users: User[];
  marketMetrics: { time: string; price: number }[];
  aiInsight: string;
  isAiThinking: boolean;
  currentUser: User;
  voltMarket: VoltMarketData;
}

const SolarFlux: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20 z-0">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute h-[1px] bg-emerald-400/50 blur-[1px]"
        initial={{ x: -100, y: Math.random() * 100 + "%", width: 0 }}
        animate={{ 
          x: ['0%', '100%'],
          width: ['0%', '300px', '0%'],
          opacity: [0, 1, 0]
        }}
        transition={{ 
          duration: Math.random() * 8 + 5, 
          repeat: Infinity, 
          delay: i * 1.5,
          ease: "linear"
        }}
      />
    ))}
  </div>
);

const safeFixed = (val: any, dec: number = 2) => {
  const n = parseFloat(val);
  return isNaN(n) ? "0." + "0".repeat(dec) : n.toFixed(dec);
};

const Dashboard: React.FC<DashboardProps> = ({ 
  proposals, users, marketMetrics, aiInsight, isAiThinking, currentUser, voltMarket
}) => {
  return (
    <div className="p-10 space-y-12 pb-32 max-w-7xl mx-auto relative font-mono">
      <SolarFlux />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Market Data Chart */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-2 glass-panel p-10 rounded-[3.5rem] h-[380px] border-emerald-500/10 relative overflow-hidden shadow-2xl"
        >
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">Chloro Volatility</h3>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Real-time HELIOS Market Index Telemetry</p>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-[11px] font-black px-4 py-1.5 rounded-full ${voltMarket.change24h >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'} border border-current shadow-lg shadow-current/5`}>
                {voltMarket.change24h >= 0 ? '↑' : '↓'} {safeFixed(Math.abs(voltMarket.change24h), 2)}%
              </span>
            </div>
          </div>
          
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketMetrics}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis dataKey="time" hide />
                <YAxis domain={['auto', 'auto']} stroke="#475569" fontSize={9} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${safeFixed(v, 2)}`} />
                <Tooltip 
                   contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '16px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #10b98122'}}
                   itemStyle={{color: '#10b981'}}
                   cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#10b981" 
                  strokeWidth={4} 
                  fill="url(#colorPrice)" 
                  isAnimationActive={false} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Local Oracle Insight Panel */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-panel p-10 rounded-[3.5rem] flex flex-col justify-between border-slate-800/50 bg-emerald-600/5 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-600/10 rounded-full blur-3xl group-hover:bg-emerald-600/20 transition-all"></div>
          <div className="relative z-10">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></div>
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.4em] italic">HELIOS-Oracle v5.0</span>
             </div>
             <p className="text-lg font-black italic text-slate-100 leading-tight tracking-tight">
                "{aiInsight}"
             </p>
          </div>
          <div className="space-y-4 mt-10 relative z-10">
             <div className="p-5 bg-black/40 rounded-2xl border border-slate-800/80 flex justify-between items-center group/item hover:border-emerald-500/50 transition-all hover:bg-black/60 shadow-lg">
               <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Node Designation</span>
               <span className="text-[11px] font-black text-slate-300 group-hover/item:text-emerald-400 transition-colors uppercase italic">{currentUser.name}</span>
             </div>
             <div className="p-5 bg-black/40 rounded-2xl border border-slate-800/80 flex justify-between items-center group/item hover:border-emerald-500/50 transition-all hover:bg-black/60 shadow-lg">
               <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Consensus Handshake</span>
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic">Stable</span>
             </div>
          </div>
        </motion.div>
      </div>

      {/* Grid KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'ENERGY_CAPACITY', val: `${currentUser.energyBalance} mWh`, color: 'text-orange-500', icon: Bolt, bg: 'bg-orange-500/5' },
          { label: 'CHLORO_LIQUIDITY', val: `↯ ${safeFixed(currentUser.coinBalance / 100, 2)}`, color: 'text-emerald-500', icon: Leaf, bg: 'bg-emerald-500/5' },
          { label: 'GRID_INDEX_PRICE', val: `₹ ${safeFixed(voltMarket.price, 3)}`, color: 'text-emerald-500', icon: Tags, bg: 'bg-emerald-500/5' },
          { label: 'NETWORK_NODES', val: `${users.length} ACTIVE`, color: 'text-cyan-500', icon: Server, bg: 'bg-cyan-500/5' }
        ].map((m, i) => (
          <motion.div 
            key={i} 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-panel p-8 rounded-[2.5rem] border border-slate-800/50 hover:border-emerald-500/30 transition-all group relative overflow-hidden ${m.bg}`}
          >
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">{m.label}</span>
              <m.icon className={`w-5 h-5 text-slate-800 group-hover:text-current transition-all duration-500 group-hover:scale-125`} />
            </div>
            <div className={`text-2xl font-black ${m.color} italic tracking-tighter relative z-10`}>{m.val}</div>
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-white/5 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
          </motion.div>
        ))}
      </div>

      {/* Solar Harvest Celebration */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-panel p-12 rounded-[4rem] border-emerald-500/20 bg-gradient-to-br from-emerald-600/10 to-transparent relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Sun className="w-64 h-64 text-emerald-400 animate-[spin_20s_linear_infinite]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.4)] border-4 border-emerald-300/30">
            <Trophy className="w-16 h-16 text-white" />
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white mb-2">Solar Harvest Milestone</h2>
            <p className="text-emerald-400 font-black uppercase tracking-[0.3em] text-xs mb-6 italic">Grid Consensus Reached • Sector-Alpha Fully Powered</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-6">
              <div className="bg-black/40 px-6 py-3 rounded-2xl border border-emerald-500/20">
                <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Total Chloro Minted</p>
                <p className="text-xl font-black text-white italic">↯ 1,240,500</p>
              </div>
              <div className="bg-black/40 px-6 py-3 rounded-2xl border border-emerald-500/20">
                <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Carbon Offset</p>
                <p className="text-xl font-black text-white italic">42.5 Tons</p>
              </div>
              <div className="bg-black/40 px-6 py-3 rounded-2xl border border-emerald-500/20">
                <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Grid Efficiency</p>
                <p className="text-xl font-black text-white italic">99.8%</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* RL Trade Vector Feed */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-panel rounded-[4rem] overflow-hidden border-emerald-500/10 shadow-3xl bg-slate-950/40 border border-slate-800/50"
      >
        <div className="p-10 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/10">
          <div className="flex items-center gap-5">
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shadow-[0_0_10px_#10b981]"></div>
             <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">Matching Intelligence Feed</h3>
          </div>
          <span className="text-[10px] font-black text-emerald-500/70 uppercase tracking-[0.5em]">{proposals.length} Signals Captured</span>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-600 text-[10px] uppercase font-black tracking-[0.3em] bg-black/40">
                <th className="px-10 py-7">Source Node ID</th>
                <th className="px-10 py-7 text-center">Energy Payload</th>
                <th className="px-10 py-7 text-center">RL Score</th>
                <th className="px-10 py-7 text-center">Distance</th>
                <th className="px-10 py-7 text-right">Settlement Price</th>
                <th className="px-10 py-7 text-right">Total Value</th>
                <th className="px-10 py-7 text-right">Instruction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {proposals.length > 0 ? (
                proposals.map((p) => (
                  <tr key={p.id} className="hover:bg-emerald-600/5 transition-all group border-l-4 border-transparent hover:border-emerald-600">
                    <td className="px-10 py-7">
                      <div className="flex flex-col">
                        <span className="text-[12px] font-black text-slate-200 uppercase tracking-tighter italic">{users.find(u => u.id === p.sellerId)?.name || 'Unknown Hub'}</span>
                        <span className="text-[8px] text-slate-600 font-mono tracking-widest mt-1">{users.find(u => u.id === p.sellerId)?.address.slice(0, 18)}...</span>
                      </div>
                    </td>
                    <td className="px-10 py-7 text-center">
                       <span className="text-[11px] font-black text-emerald-400 bg-emerald-500/10 px-4 py-1.5 rounded-xl border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-all">{p.amount} mWh</span>
                    </td>
                    <td className="px-10 py-7 text-center">
                       <span className="text-[11px] font-black text-emerald-500/80 uppercase italic">{safeFixed(p.score * 100, 1)}%</span>
                    </td>
                    <td className="px-10 py-7 text-center">
                       <span className="text-[11px] font-black text-slate-500 uppercase">{safeFixed(p.distance, 1)} km</span>
                    </td>
                    <td className="px-10 py-7 text-right">
                       <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">↯ {safeFixed(p.pricePerUnit / 100, 2)} /mWh</span>
                    </td>
                    <td className="px-10 py-7 text-right font-black text-xl text-emerald-500 italic tracking-tighter group-hover:scale-105 transition-transform origin-right">↯ {safeFixed(p.totalPrice / 100, 2)}</td>
                    <td className="px-10 py-7 text-right">
                      <button 
                        onClick={p.onExecute} 
                        className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-xl hover:shadow-emerald-600/30 active:scale-90"
                      >
                        Execute Trade
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                   <td colSpan={6} className="px-10 py-14 text-center text-slate-700 font-black uppercase tracking-[0.5em] italic text-sm animate-pulse">Scanning Grid Entropy For Vectors...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
