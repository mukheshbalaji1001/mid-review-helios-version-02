
import React from 'react';
import { Theme } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, theme, setTheme, onLogout }) => {
  const isEmerald = theme === 'emerald';

  return (
    <aside className="w-20 lg:w-72 flex flex-col p-4 lg:p-10 z-20 transition-all duration-500 border-r border-slate-800 bg-[#020617]">
      <div className="mb-12 flex items-center justify-center lg:justify-start gap-4">
        <div className="w-12 h-12 shrink-0 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-emerald-600/30 shadow-lg">
          <i className="fas fa-sun text-xl"></i>
        </div>
        <div className="hidden lg:flex flex-col">
          <span className="font-black text-xl tracking-tighter uppercase italic">↯HELIOS</span>
          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-emerald-500">Encode the Future</span>
        </div>
      </div>

      <nav className="flex-1 space-y-3">
        {[
          { id: 'dashboard', icon: 'fa-chart-simple', label: 'Exchange' },
          { id: 'quest', icon: 'fa-ghost', label: 'Energy-Pac' },
          { id: 'earn', icon: 'fa-microchip', label: 'Validation' },
          { id: 'map', icon: 'fa-earth-asia', label: 'Grid Map' },
          { id: 'blockchain', icon: 'fa-link', label: 'Ledger' },
          { id: 'chloro', icon: 'fa-leaf', label: 'Chloro' },
          { id: 'profile', icon: 'fa-user', label: 'Profile' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center justify-center lg:justify-start gap-4 p-4 lg:px-6 lg:py-5 rounded-2xl transition-all group ${
              activeTab === item.id 
                ? 'bg-emerald-600 text-white' 
                : 'text-slate-500 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <i className={`fas ${item.icon} text-lg lg:w-5`}></i>
            <span className="hidden lg:block font-black text-[10px] uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-8 space-y-4">
        <button 
          onClick={() => setTheme(theme === 'space' ? 'emerald' : 'space')}
          className="w-full flex items-center justify-center lg:justify-start gap-4 p-4 rounded-xl border border-slate-800 bg-slate-900/40 text-slate-500 hover:text-white transition-all"
        >
          <i className={`fas ${theme === 'space' ? 'fa-moon' : 'fa-sun'}`}></i>
          <span className="hidden lg:block text-[9px] font-black uppercase tracking-widest">Toggle UI</span>
        </button>

        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center lg:justify-start gap-4 p-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all group"
        >
          <i className="fas fa-power-off group-hover:rotate-90 transition-transform"></i>
          <span className="hidden lg:block text-[9px] font-black uppercase tracking-widest">Log Out Node</span>
        </button>

        <div className="hidden lg:block p-6 rounded-[2rem] border border-slate-800/50 bg-slate-900/20">
           <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
               <i className="fas fa-signal text-xs"></i>
             </div>
             <div>
               <p className="text-[10px] font-black text-white uppercase truncate">Oracle Sync</p>
               <p className="text-[8px] text-emerald-500 uppercase font-black tracking-widest animate-pulse">Live Feed</p>
             </div>
           </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
