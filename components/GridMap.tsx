
import React, { useMemo } from 'react';
import { User, TradeProposal } from '../types';

interface GridMapProps {
  users: User[];
  proposals: TradeProposal[];
}

const safeFixed = (val: any, dec: number = 2) => {
  const n = parseFloat(val);
  return isNaN(n) ? "0." + "0".repeat(dec) : n.toFixed(dec);
};

const GridMap: React.FC<GridMapProps> = ({ users, proposals }) => {
  const mapWidth = 800;
  const mapHeight = 500;

  const nodeColors = {
    Producer: '#f97316',
    Consumer: '#3b82f6',
    Prosumer: '#a855f7',
    admin: '#ffffff'
  };

  const traders = useMemo(() => users.filter(u => u.role !== 'admin'), [users]);
  const admin = users.find(u => u.role === 'admin');

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-2">Spatial Utility Map</h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em]">Real-time node telemetry and trade vectors</p>
        </div>
        <div className="flex gap-4">
           {Object.entries(nodeColors).map(([role, color]) => (
             <div key={role} className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{role}</span>
             </div>
           ))}
        </div>
      </div>

      <div className="relative bg-gray-950 border border-gray-800 rounded-[3rem] overflow-hidden shadow-2xl h-[600px] flex items-center justify-center">
        {/* Radar Background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-gray-700 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-gray-700 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-gray-700 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-gray-700 rounded-full"></div>
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-700"></div>
          <div className="absolute left-1/2 top-0 h-full w-[1px] bg-gray-700"></div>
        </div>

        <svg viewBox="0 0 100 100" className="w-full h-full max-w-4xl p-10 overflow-visible">
          {/* Energy Flows (Trade Proposals) */}
          {proposals.map((p, idx) => {
            const seller = users.find(u => u.id === p.sellerId);
            const buyer = users.find(u => u.id === p.buyerId);
            if (!seller || !buyer) return null;

            return (
              <g key={`flow-${idx}`}>
                <line 
                  x1={seller.location.x} y1={seller.location.y} 
                  x2={buyer.location.x} y2={buyer.location.y} 
                  stroke="rgba(249,115,22,0.2)" 
                  strokeWidth="0.5"
                  className="animate-pulse"
                />
                <circle r="0.4" fill="#f97316" className="flow-particle">
                  <animateMotion 
                    path={`M${seller.location.x} ${seller.location.y} L${buyer.location.x} ${buyer.location.y}`} 
                    dur={`${2 + Math.random() * 2}s`} 
                    repeatCount="indefinite" 
                  />
                </circle>
              </g>
            );
          })}

          {/* Admin / Central Hub */}
          {admin && (
            <g transform={`translate(${admin.location.x}, ${admin.location.y})`}>
              <circle r="2.5" className="fill-white/10 stroke-white/50 stroke-[0.2] animate-ping" />
              <circle r="1.5" className="fill-white shadow-xl" />
              <text y="-3" textAnchor="middle" className="fill-white text-[1.5px] font-black uppercase">GRID CORE</text>
            </g>
          )}

          {/* Nodes */}
          {traders.map((u) => (
            <g key={u.id} transform={`translate(${u.location.x}, ${u.location.y})`} className="group cursor-help">
              <circle 
                r="1.2" 
                fill={nodeColors[u.roleType as keyof typeof nodeColors] || '#fff'} 
                className="hover:scale-150 transition-transform duration-300 shadow-lg"
              />
              {/* Tooltip on hover simulation with group-hover */}
              <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <rect x="2" y="-5" width="20" height="10" rx="1" fill="rgba(0,0,0,0.9)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.2" />
                <text x="3" y="-2" className="fill-white text-[1.2px] font-bold">{u.name}</text>
                <text x="3" y="1" className="fill-gray-400 text-[1px]">{u.roleType}</text>
                <text x="3" y="3.5" className="fill-orange-400 text-[1px] font-mono">L: {u.energyBalance}mWh</text>
              </g>
            </g>
          ))}
        </svg>

        {/* Legend Overlay */}
        <div className="absolute bottom-8 right-8 bg-black/80 backdrop-blur-md p-6 rounded-3xl border border-gray-800 flex flex-col gap-4">
           <div className="flex items-center justify-between gap-10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Links</span>
              <span className="text-sm font-black text-orange-500 font-mono">{proposals.length}</span>
           </div>
           <div className="flex items-center justify-between gap-10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Avg Distance</span>
              <span className="text-sm font-black text-blue-500 font-mono">
                {safeFixed(proposals.reduce((a, b) => a + b.distance, 0) / (proposals.length || 1), 1)}u
              </span>
           </div>
        </div>

        <div className="absolute top-8 left-8 text-[10px] font-black text-gray-700 uppercase tracking-[0.5em] vertical-text">
           Geospatial Simulation v1.4
        </div>
      </div>
      
      <style>{`
        .flow-particle {
          filter: drop-shadow(0 0 1px #f97316);
        }
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
      `}</style>
    </div>
  );
};

export default GridMap;
