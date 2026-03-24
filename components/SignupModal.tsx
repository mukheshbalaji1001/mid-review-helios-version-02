
import React, { useState } from 'react';
import { RoleType } from '../types';

interface SignupModalProps {
  onSignup: (data: { name: string, role: RoleType, energy: number, pass: string }) => void;
  onCancel: () => void;
  theme: 'space' | 'emerald';
}

const SignupModal: React.FC<SignupModalProps> = ({ onSignup, onCancel, theme }) => {
  const [formData, setFormData] = useState({ name: '', role: 'Prosumer' as RoleType, energy: 500, pass: '' });
  const isEmerald = theme === 'emerald';

  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl z-[150] flex items-center justify-center p-6">
      <div className="max-w-md w-full glass-panel rounded-[3.5rem] p-12 border-emerald-500/20 shadow-2xl animate-in zoom-in-95 duration-500">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <i className="fas fa-network-wired text-2xl text-white"></i>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-white">Nexus Provisioning</h2>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.4em] mt-3 italic">Deploying Node to ↯HELIOS Protocol</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSignup(formData); }} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4">Node Designation</label>
            <input 
              autoFocus
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-bold transition-all"
              placeholder="e.g. Neo-Hub-01"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4">Node Role</label>
              <select 
                className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-4 py-4 outline-none focus:border-emerald-500 text-white font-bold appearance-none text-xs"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value as RoleType})}
              >
                <option value="Producer">Producer</option>
                <option value="Consumer">Consumer</option>
                <option value="Prosumer">Prosumer</option>
                <option value="Miner">Grid Miner</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4">Energy (mWh)</label>
              <input 
                type="number"
                className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-4 py-4 outline-none focus:border-emerald-500 text-white font-mono text-xs"
                value={formData.energy}
                onChange={e => setFormData({...formData, energy: parseInt(e.target.value)})}
                min="50" max="5000"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-4">Access Secret</label>
            <input 
              type="password"
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-mono"
              placeholder="••••••••"
              value={formData.pass}
              onChange={e => setFormData({...formData, pass: e.target.value})}
              required
            />
          </div>

          <div className="pt-6 space-y-4">
            <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-emerald-500 transition-all text-xs">Authorize Link</button>
            <button type="button" onClick={onCancel} className="w-full py-3 text-slate-500 font-bold uppercase text-[9px] tracking-widest hover:text-rose-500 transition-colors">Return to Bridge</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupModal;
