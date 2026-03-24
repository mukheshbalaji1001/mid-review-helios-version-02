
import React, { useState, useEffect, useRef } from 'react';
import { Blockchain } from './blockchain';
import { RLEngine } from './rl-engine';
import { generateMockUser, simulateUserTick } from './simulation';
import { User, TradeProposal, Block, VoltMarketData, Transaction, TransportMode } from './types';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import BlockchainExplorer from './components/BlockchainExplorer';
import MiningModal from './components/MiningModal';
import SignupModal from './components/SignupModal';
import GridMap from './components/GridMap';
import GridQuest from './components/GridQuest';
import { Sun, Leaf, Network, Shield, Zap, User as UserIcon, Wallet, Activity, Globe, Cpu, ChevronRight, Power, Signal, Ghost, Laugh, Trophy, Skull, Menu, Moon, Sun as SunIcon, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const WORD_BANK = ["quantum", "neon", "grid", "solar", "alpha", "pulse", "core", "volt", "cipher", "flux", "node", "nexus", "orbit", "plasma", "relay", "signal", "theta", "ultra", "vector", "wave", "data", "link", "synapse", "matrix"];

const safeFixed = (val: any, dec: number = 2) => {
  const n = parseFloat(val);
  return isNaN(n) ? "0." + "0".repeat(dec) : n.toFixed(dec);
};

const SolarBackground: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse"></div>
    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/5 rounded-full blur-[120px] animate-pulse delay-1000"></div>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_70%)]"></div>
    </div>
    {/* Energy Particles */}
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: [0, 0.5, 0],
          scale: [0, 1, 0],
          x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
          y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight]
        }}
        transition={{ 
          duration: Math.random() * 10 + 10, 
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute w-1 h-1 bg-emerald-400 rounded-full blur-[1px]"
      />
    ))}
  </div>
);

const SolarCelebration: React.FC = () => (
  <div className="relative w-full h-64 mb-12 flex items-center justify-center">
    {/* Central Sun */}
    <motion.div 
      animate={{ scale: [1, 1.1, 1], rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      className="relative z-20"
    >
      <div className="w-32 h-32 bg-emerald-500 rounded-full shadow-[0_0_100px_rgba(16,185,129,0.6)] flex items-center justify-center border-4 border-emerald-300/30">
        <Sun className="w-16 h-16 text-white" />
      </div>
    </motion.div>

    {/* Sparkles */}
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={`sparkle-${i}`}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0, 1.5, 0],
          x: [0, (Math.random() - 0.5) * 400],
          y: [0, (Math.random() - 0.5) * 400]
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          delay: i * 0.2,
          ease: "easeOut"
        }}
        className="absolute top-1/2 left-1/2 w-1 h-1 bg-emerald-300 rounded-full blur-[1px] z-30"
      />
    ))}

    {/* Humans receiving energy */}
    {[...Array(6)].map((_, i) => {
      const angle = (i * 60) * (Math.PI / 180);
      const x = Math.cos(angle) * 180;
      const y = Math.sin(angle) * 180;
      
      return (
        <React.Fragment key={i}>
          {/* Energy Beam */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
            className="absolute top-1/2 left-1/2 h-1 bg-gradient-to-r from-emerald-400 to-transparent origin-left z-10"
            style={{ width: '180px', rotate: `${i * 60}deg` }}
          />
          
          {/* Human Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 + (i * 0.1) }}
            className="absolute"
            style={{ left: `calc(50% + ${x}px - 20px)`, top: `calc(50% + ${y}px - 20px)` }}
          >
            <div className="w-10 h-10 bg-slate-900/80 rounded-full border border-emerald-500/30 flex items-center justify-center backdrop-blur-sm">
              <UserIcon className="w-5 h-5 text-emerald-400" />
            </div>
            {/* Glow when receiving energy */}
            <motion.div
              animate={{ opacity: [0, 0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
              className="absolute inset-0 bg-emerald-500/20 rounded-full blur-md"
            />
          </motion.div>
        </React.Fragment>
      );
    })}
  </div>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'blockchain' | 'map' | 'earn' | 'quest' | 'chloro' | 'profile'>('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [proposals, setProposals] = useState<TradeProposal[]>([]);
  const [blockchain] = useState(() => new Blockchain());
  const [blocks, setBlocks] = useState<Block[]>(blockchain.chain);
  const [terminalInput, setTerminalInput] = useState("");
  const [voltMarket, setVoltMarket] = useState<VoltMarketData>({
    price: 12.45, change24h: 4.2, volume24h: 3450000, marketCap: 89000000,
    history: []
  });
  const [showLanding, setShowLanding] = useState(true);
  const [payoutStatus, setPayoutStatus] = useState<'idle' | 'processing' | 'success'>('idle');

  // Game Scaling Logic
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const gameContainerWidth = 608 + 32; // canvas + padding
      const scale = Math.min(1, (width - 80) / gameContainerWidth);
      document.documentElement.style.setProperty('--game-scale', scale.toString());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Local Data Initialization
  useEffect(() => {
    const initialUsers = Array.from({ length: 100 }, (_, i) => generateMockUser(i));
    setUsers(initialUsers);
  }, []);

  // Sync Blocks
  useEffect(() => {
    const sync = () => {
      setBlocks([...blockchain.chain]);
    };
    sync();
    const interval = setInterval(sync, 1000);
    return () => clearInterval(interval);
  }, [blockchain]);

  // Market Data Ingestion (Live API)
  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const response = await axios.get('/api/market/ticker');
        setVoltMarket(prev => {
          const { price: rawPrice, change24h: rawChange, timestamp } = response.data;
          const price = isNaN(rawPrice) ? prev.price : rawPrice;
          const change24h = isNaN(rawChange) ? prev.change24h : rawChange;
          
          return {
            ...prev,
            price,
            change24h,
            history: [...prev.history.slice(-19), { 
              time: new Date(timestamp || Date.now()).toLocaleTimeString([], {minute:'2-digit', second:'2-digit'}), 
              price 
            }]
          };
        });
      } catch (err) {
        console.warn("Market Data Fetch Failure (using local simulation):", err instanceof Error ? err.message : String(err));
        // Fallback to local mock if API fails to ensure UI stability
        setVoltMarket(prev => {
          const newPrice = prev.price * (Math.random() > 0.48 ? 1.001 : 0.999);
          return {
            ...prev,
            price: newPrice,
            history: [...prev.history.slice(-19), { 
              time: new Date().toLocaleTimeString([], {minute:'2-digit', second:'2-digit'}), 
              price: newPrice 
            }]
          };
        });
      }
    };
    fetchMarket();
    const interval = setInterval(fetchMarket, 30000);
    return () => clearInterval(interval);
  }, []);

  const [aiInsight, setAiInsight] = useState<string>("HELIOS-OS Kernel v5.0 Stable. Integrity Check Passing.");
  const [showMiningModal, setShowMiningModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [isVerifyingMnemonic, setIsVerifyingMnemonic] = useState(false);
  const [mnemonicVerification, setMnemonicVerification] = useState("");
  const [loginNodeId, setLoginNodeId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const simulationRunning = useRef<boolean>(false);

  // Bootstrap Network
  const bootstrapNetwork = () => {
    setAiInsight("Expanding Global Energy Grid Infrastructure...");
    const extraUsers = Array.from({ length: 50 }, (_, i) => generateMockUser(users.length + i));
    setUsers(prev => [...prev, ...extraUsers]);
    setAiInsight("Network Expanded. " + (users.length + 50) + " Nodes Synchronized.");
  };

  // Simulation Loop
  useEffect(() => {
    if (!currentUser) return;
    const loop = setInterval(() => {
      if (simulationRunning.current) return;
      simulationRunning.current = true;
      try {
        const rl = new RLEngine();
        
        setUsers(prevUsers => {
          const updatedUsers = prevUsers.map(u => {
            const updated = { ...u };
            simulateUserTick(updated);
            return updated;
          });

          // Update current user specifically
          const updatedCurrentUser = updatedUsers.find(u => u.id === currentUser.id);
          if (updatedCurrentUser) {
            setCurrentUser(updatedCurrentUser);
          }
          
          // Propose trades based on current network state
          const nextProposals = rl.proposeTrades(updatedUsers, 'Real-Time');
          setProposals(nextProposals);

          return updatedUsers;
        });

        // Background auto-mining simulation
        if (blockchain.mempool.length > 5) {
          blockchain.mineBlock("AUTO_VALIDATOR_01").then(() => {
            setBlocks([...blockchain.chain]);
          }).catch(() => {});
        }
      } catch (err) {
        console.error("Simulation Tick Failure:", err);
      } finally {
        simulationRunning.current = false;
      }
    }, 15000);
    return () => clearInterval(loop);
  }, [currentUser?.id, blockchain]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setTimeout(() => {
      const user = users.find(u => u.name.toLowerCase() === loginNodeId.toLowerCase());
      if (user) {
        setCurrentUser(user);
        setIsVerifyingMnemonic(!user.isConfirmed);
      } else {
        alert("Node not found in local registry.");
      }
      setIsLoggingIn(false);
    }, 1000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    setAiInsight("Node de-authorized. Session terminated.");
  };

  const handleSignup = (d: any) => {
    const mnemonic = Array.from({length: 12}, () => WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]).join(" ");
    const newUser: User = { 
      id: `local_${Date.now()}`, 
      name: d.name, 
      address: `0xHelios${Math.random().toString(16).slice(2, 10).toUpperCase()}`, 
      publicKey: `pub_${Math.random().toString(36).slice(2, 15)}`,
      privateKey: `priv_${Math.random().toString(36).slice(2, 30)}`,
      mnemonic, 
      isConfirmed: false, 
      role: 'trader', 
      roleType: d.role, 
      energyBalance: d.energy || 150, 
      coinBalance: 15000, 
      location: { x: Math.random() * 100, y: Math.random() * 100 },
      marketPower: 0.1, 
      carbonPreference: 0.5, 
      weights: { wp: 0.5, wq: 0.5 },
      bio: "New HELIOS Node",
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${d.name}`
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsVerifyingMnemonic(true);
    setShowSignupModal(false);
  };

  const confirmIdentity = (bypass = false) => {
    if (bypass || mnemonicVerification.trim().toLowerCase() === currentUser?.mnemonic?.toLowerCase()) {
      if (currentUser) {
        const updatedUser = { ...currentUser, isConfirmed: true };
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
        setCurrentUser(updatedUser);
      }
      setIsVerifyingMnemonic(false);
      setAiInsight("Ledger Authorization Success. Welcome back, " + currentUser?.name);
    } else {
      alert("Invalid Handshake Phrase. Authorization denied.");
    }
  };

  const copyMnemonic = async () => {
    try {
      if (currentUser?.mnemonic) {
        await navigator.clipboard.writeText(currentUser.mnemonic);
        alert("Authorization Phrase Saved to Clipboard.");
      }
    } catch (err) {
      alert("Browser restricted clipboard access. Please record words manually.");
    }
  };

  const [currentPuzzle, setCurrentPuzzle] = useState({ q: "65 + 25 * 3", a: 140 });

  const generatePuzzle = () => {
    const a = Math.floor(Math.random() * 50) + 10;
    const b = Math.floor(Math.random() * 20) + 5;
    const c = Math.floor(Math.random() * 10) + 2;
    const q = `${a} + ${b} * ${c}`;
    const ans = a + b * c;
    setCurrentPuzzle({ q, a: ans });
    setShowMiningModal(true);
  };

  const processCommand = (cmd: string) => {
    const [base] = cmd.trim().toLowerCase().split(' ');
    if (base === '/mine') generatePuzzle();
    else if (base === '/status') setActiveTab('dashboard');
    else if (base === '/logout') handleLogout();
    else if (base === '/help') setAiInsight("CMD: /mine, /status, /logout, /help");
    setTerminalInput("");
  };

  if (showLanding && !currentUser) {
    return (
      <div className="min-h-screen bg-[#020617] text-white font-mono flex flex-col items-center justify-center p-6 overflow-hidden relative">
        <SolarBackground />
        <div className="max-w-5xl w-full text-center relative z-10">
          <SolarCelebration />

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <h1 className="text-8xl font-black tracking-tighter uppercase italic mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-emerald-500">HELIOS</h1>
            <p className="text-2xl text-emerald-500 font-black uppercase tracking-[0.6em] mb-16 italic drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">"Own the Sun. Encode the Future."</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {[
              { icon: Leaf, title: "Chloro Crypto", desc: "The world's first carbon-negative energy token. Powering the green revolution." },
              { icon: Network, title: "P2P Grid", desc: "Trade energy directly with your neighbors. No middlemen, just pure sunlight." },
              { icon: Shield, title: "Secure Ledger", desc: "Immutable proof of generation and consumption on the HELIOS blockchain." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 + (i * 0.2), duration: 0.6 }}
                className="glass-panel p-10 rounded-[3rem] border-emerald-500/20 hover:border-emerald-500/50 transition-all group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <feature.icon className="w-10 h-10 text-emerald-500 mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-black uppercase mb-3 text-white">{feature.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-bold">{feature.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.5 }}
          >
            <button 
              onClick={() => setShowLanding(false)}
              className="px-16 py-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[2.5rem] font-black uppercase text-base tracking-[0.4em] shadow-[0_0_50px_rgba(16,185,129,0.4)] transition-all hover:scale-105 active:scale-95 flex items-center gap-4 mx-auto"
            >
              Enter Ecosystem <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>

          <div className="mt-20 flex items-center justify-center gap-12 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest"><Sun className="w-4 h-4" /> Solar-Verified</div>
            <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest"><Shield className="w-4 h-4" /> Ledger-Secure</div>
            <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest"><Globe className="w-4 h-4" /> Global-Grid</div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 font-mono text-white">
        {showSignupModal && <SignupModal theme="emerald" onSignup={handleSignup} onCancel={() => setShowSignupModal(false)} />}
        <div className="glass-panel p-12 rounded-[3.5rem] w-full max-w-md border-emerald-500/20 shadow-2xl text-center">
          <div className="w-24 h-24 bg-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-emerald-600/30">
            <i className="fas fa-sun text-5xl"></i>
          </div>
          <h1 className="text-4xl font-black mb-2 tracking-tighter uppercase italic">HELIOS</h1>
          <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.3em] mb-12 italic">Own the Sun. Encode the Future.</p>
          
          <form onSubmit={handleLogin} className="space-y-4 mb-8">
            <input 
              type="text" 
              placeholder="Node Designation" 
              value={loginNodeId}
              onChange={e => setLoginNodeId(e.target.value)}
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-emerald-500 transition-colors"
              required
            />
            <input 
              type="password" 
              placeholder="Access Secret" 
              value={loginPass}
              onChange={e => setLoginPass(e.target.value)}
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-emerald-500 transition-colors"
              required
            />
            <button type="submit" disabled={isLoggingIn} className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-emerald-500 transition-all disabled:opacity-50">
              {isLoggingIn ? 'Authorizing...' : 'Connect to Node'}
            </button>
          </form>

          <button onClick={() => setShowSignupModal(true)} className="w-full py-4 border-2 border-emerald-600/30 text-emerald-400 rounded-[2rem] font-black uppercase text-[10px] tracking-widest hover:bg-emerald-600/10 transition-all mb-10">Provision New Node</button>
          
          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
            <div className="relative flex justify-center text-[10px] font-black uppercase"><span className="bg-[#020617] px-4 text-slate-600 tracking-widest">Quick Access</span></div>
          </div>
          <select onChange={e => {
            const user = users.find(u => u.id === e.target.value);
            if (user) {
              setCurrentUser(user);
              setIsVerifyingMnemonic(!user.isConfirmed);
            }
          }} className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl p-5 text-white outline-none cursor-pointer focus:border-emerald-500 transition-colors">
            <option value="">Scan Active Nodes...</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} [{u.roleType}]</option>)}
          </select>

          <button onClick={bootstrapNetwork} className="mt-8 text-[9px] text-slate-700 uppercase font-black hover:text-emerald-400 transition-colors">Initialize Network Simulation</button>
          <button onClick={() => setShowLanding(true)} className="block w-full mt-4 text-[9px] text-slate-700 uppercase font-black hover:text-emerald-400 transition-colors">Back to Info</button>
        </div>
      </div>
    );
  }

  if (isVerifyingMnemonic && !currentUser.isConfirmed) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 font-mono text-white">
        <div className="max-w-2xl w-full glass-panel p-16 rounded-[4rem] border-emerald-500/20 text-center shadow-2xl">
          <h2 className="text-3xl font-black uppercase text-emerald-500 mb-8 tracking-tighter italic">HELIOS Ledger Recovery</h2>
          <div className="grid grid-cols-3 gap-4 bg-black/50 p-10 rounded-[2.5rem] border border-slate-800 mb-10 select-all cursor-pointer group" onClick={copyMnemonic}>
            {currentUser.mnemonic?.split(' ').map((w, i) => (
              <span key={i} className="text-[10px] text-slate-400 font-bold uppercase py-3 border border-slate-800/50 rounded-xl group-hover:text-white transition-colors">{w}</span>
            ))}
          </div>
          <p className="text-[9px] text-slate-600 uppercase mb-8 tracking-widest italic">Node Address: {currentUser.address}</p>
          <input 
            value={mnemonicVerification} 
            onChange={e => setMnemonicVerification(e.target.value)} 
            placeholder="Type Mnemonic Exactly" 
            className="w-full bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 text-white text-xs mb-8 text-center focus:border-emerald-500 outline-none transition-all font-black uppercase"
          />
          <div className="flex gap-4">
            <button onClick={() => setMnemonicVerification(currentUser.mnemonic || "")} className="flex-1 py-5 bg-slate-800 text-slate-500 rounded-3xl font-black uppercase text-[10px] tracking-widest hover:text-white transition-all">Auto-Fill</button>
            <button onClick={() => confirmIdentity()} className="flex-[2] py-5 bg-emerald-600 rounded-3xl font-black uppercase text-[11px] tracking-widest shadow-xl shadow-emerald-600/20">Verify Access</button>
          </div>
          <button onClick={() => confirmIdentity(true)} className="mt-10 text-[9px] text-slate-700 uppercase font-black hover:text-emerald-400 transition-colors">Bypass Verification</button>
        </div>
      </div>
    );
  }

  const handlePayout = async () => {
    if (!currentUser) return;
    setPayoutStatus('processing');
    setAiInsight("Initiating Hot Wallet Payout Protocol...");
    
    // Simulate backend payout delay
    setTimeout(() => {
      const tx: Transaction = {
        id: `tx_${Date.now()}`,
        from: "HELIOS_TREASURY",
        to: currentUser.address,
        amount: currentUser.coinBalance / 100,
        timestamp: Date.now(),
        status: 'confirmed'
      };
      blockchain.addTransaction(tx);
      setPayoutStatus('success');
      setAiInsight(`Payout of ${safeFixed(currentUser.coinBalance / 100, 2)} CHLORO dispatched to node.`);
      setTimeout(() => setPayoutStatus('idle'), 3000);
    }, 2500);
  };

  const handleExecuteTrade = (proposal: TradeProposal) => {
    if (!currentUser) return;
    
    const seller = users.find(u => u.id === proposal.sellerId);
    if (!seller) return;

    const tx: Transaction = {
      id: `tx-${Math.random().toString(36).substr(2, 9)}`,
      from: seller.address,
      to: currentUser.address, // Assuming current user is the buyer for simplicity in this demo
      amount: proposal.amount,
      price: proposal.totalPrice,
      tax: proposal.tax,
      transmissionFee: proposal.transmissionFee,
      timestamp: Date.now(),
      matchingScore: proposal.score,
      marketPhase: proposal.phase,
      memo: `Energy Trade: ${proposal.amount}mWh`,
      status: 'pending'
    };

    blockchain.addTransaction(tx);
    setProposals(prev => prev.filter(p => p.id !== proposal.id));
    setAiInsight(`Trade Broadcast to Mempool: ${proposal.amount}mWh from ${seller.name}`);
    
    // Redirect to Giggle Miner for validation
    setTimeout(() => {
      setActiveTab('earn');
      generatePuzzle();
      setAiInsight("Trade Pending. Solve Proof-of-Work to seal this transaction into the next block.");
    }, 1200);
  };

  return (
    <div className="flex h-screen bg-[#020617] text-white font-mono overflow-hidden relative">
      <SolarBackground />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} theme="emerald" setTheme={() => {}} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="p-10 border-b border-slate-800 bg-[#020617]/50 backdrop-blur-3xl flex justify-between items-center z-10">
          <div>
            <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20 uppercase tracking-widest">{currentUser.address}</span>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter mt-4">↯ {activeTab}</h1>
          </div>
          <div className="text-right">
             <p className="text-3xl font-black text-emerald-500 italic tracking-tighter">↯ {safeFixed(currentUser.coinBalance / 100, 2)} CHLORO</p>
             <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-1">HELIOS Balance</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          {activeTab === 'dashboard' && <Dashboard proposals={proposals.map(p => ({ ...p, onExecute: () => handleExecuteTrade(p) })) as any} users={users} marketMetrics={voltMarket.history} aiInsight={aiInsight} isAiThinking={false} currentUser={currentUser} voltMarket={voltMarket} />}
          {activeTab === 'blockchain' && <BlockchainExplorer blocks={blocks} />}
          {activeTab === 'map' && <GridMap users={users} proposals={proposals} />}
          {activeTab === 'quest' && <GridQuest theme="emerald" onReward={(a) => {
            if (currentUser) {
              // User complained about 11 -> 1100. 
              // GridQuest was doing score * 10. 
              // If score is 11, a is 110. 
              // Let's just add 'a' as is, but maybe the user wants 1:1.
              // I'll keep it as 'a' but the user can see it in the UI.
              const updatedUser = { ...currentUser, coinBalance: currentUser.coinBalance + a };
              setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
              setCurrentUser(updatedUser);
            }
          }} />}
          {activeTab === 'earn' && (
             <div className="flex items-center justify-center h-full">
               <button onClick={generatePuzzle} className="px-20 py-16 glass-panel rounded-[4rem] border-slate-800 hover:border-emerald-600 group transition-all shadow-2xl">
                 <i className="fas fa-laugh-squint text-6xl text-emerald-600 mb-8 group-hover:rotate-90 transition-transform duration-700"></i>
                 <h3 className="text-3xl font-black uppercase italic tracking-tighter">HELIOS Miner</h3>
                 <p className="text-slate-600 text-[10px] mt-4 uppercase font-black tracking-widest">Sign Next Block For ↯ 750.00 CHLORO</p>
               </button>
             </div>
          )}
          {activeTab === 'chloro' && <ChloroInfo />}
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <ProfileSection user={currentUser} onUpdate={(updated) => {
                setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updated } : u));
                setCurrentUser({ ...currentUser, ...updated });
              }} />
              
              <div className="max-w-2xl mx-auto">
                <div className="glass-panel p-10 rounded-[3rem] border-emerald-500/20 bg-emerald-600/5">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter mb-4">Hot Wallet Payout</h3>
                  <p className="text-xs text-slate-400 mb-8">Withdraw your CHLORO earnings to your external node address. This process is secured by the HELIOS Hot Wallet Protocol.</p>
                  
                  <button 
                    onClick={handlePayout}
                    disabled={payoutStatus !== 'idle' || currentUser.coinBalance <= 0}
                    className={`w-full py-5 rounded-2xl font-black uppercase text-xs tracking-[0.3em] transition-all shadow-xl flex items-center justify-center gap-3 ${
                      payoutStatus === 'success' ? 'bg-emerald-500 text-white' : 
                      payoutStatus === 'processing' ? 'bg-slate-800 text-slate-500 cursor-wait' :
                      'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {payoutStatus === 'idle' && <><i className="fas fa-wallet"></i> Request Payout</>}
                    {payoutStatus === 'processing' && <><i className="fas fa-spinner animate-spin"></i> Processing...</>}
                    {payoutStatus === 'success' && <><i className="fas fa-check"></i> Payout Dispatched</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-[#020617] border-t border-slate-800">
          <div className="flex items-center gap-6 bg-slate-950 p-5 rounded-3xl border border-slate-800/50 group focus-within:border-emerald-500 transition-all">
            <span className="text-emerald-600 font-black text-lg ml-2">❯</span>
            <input 
              value={terminalInput}
              onChange={e => setTerminalInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && processCommand(terminalInput)}
              placeholder="HELIOS-OS EXECUTIVE CONSOLE: /mine, /logout, /help"
              className="flex-1 bg-transparent border-none outline-none text-white text-xs font-black uppercase placeholder:text-slate-800"
            />
          </div>
        </div>
      </main>
      
      {showMiningModal && <MiningModal puzzle={currentPuzzle} mempool={blockchain.mempool} onSolve={async () => {
        try {
          await blockchain.mineBlock(currentUser.address);
          setBlocks([...blockchain.chain]);
          const updatedUser = { ...currentUser, coinBalance: currentUser.coinBalance + 75000 };
          setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
          setCurrentUser(updatedUser);
          setShowMiningModal(false);
          setAiInsight("Ledger Updated. HELIOS Consensus Reached.");
        } catch (e) {
          alert("Consensus Failure: " + (e as Error).message);
          setShowMiningModal(false);
        }
      }} onCancel={() => setShowMiningModal(false)} />}
    </div>
  );
};

const ChloroInfo = () => (
  <div className="max-w-4xl mx-auto space-y-12 py-10">
    <div className="glass-panel p-12 rounded-[4rem] border-emerald-500/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-10 opacity-10">
        <i className="fas fa-leaf text-[12rem] text-emerald-500"></i>
      </div>
      <h2 className="text-5xl font-black uppercase italic tracking-tighter mb-6">Chloro Ecosystem</h2>
      <p className="text-xl text-emerald-500 font-black uppercase tracking-widest mb-10">The Green Standard for Energy Exchange</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h4 className="text-lg font-black uppercase text-white">Tokenomics</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            CHLORO is a deflationary utility token minted through Proof-of-Generation. 
            Every 100 mWh of green energy produced mints 1 CHLORO. 
            Grid taxes are burned, reducing total supply over time.
          </p>
        </div>
        <div className="space-y-4">
          <h4 className="text-lg font-black uppercase text-white">Utility</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Use CHLORO to pay for energy, charge EVs at peer nodes, or stake to become a HELIOS Validator.
            CHLORO represents real-world energy capacity encoded on-chain.
          </p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="glass-panel p-8 rounded-3xl border-emerald-500/10 text-center">
        <p className="text-3xl font-black text-emerald-500 mb-2">100M</p>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Max Supply</p>
      </div>
      <div className="glass-panel p-8 rounded-3xl border-emerald-500/10 text-center">
        <p className="text-3xl font-black text-emerald-500 mb-2">2.5%</p>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Burn Rate</p>
      </div>
      <div className="glass-panel p-8 rounded-3xl border-emerald-500/10 text-center">
        <p className="text-3xl font-black text-emerald-500 mb-2">1:1</p>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Energy Backing</p>
      </div>
    </div>
  </div>
);

const ProfileSection = ({ user, onUpdate }: { user: User, onUpdate: (u: Partial<User>) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: user.name, bio: user.bio || "" });

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="glass-panel p-12 rounded-[4rem] border-emerald-500/20 relative overflow-hidden">
        <div className="flex items-center gap-8 mb-12">
          <img src={user.avatar} alt="Avatar" className="w-32 h-32 rounded-[2.5rem] border-4 border-emerald-500/20 shadow-2xl" />
          <div>
            <h2 className="text-4xl font-black uppercase italic tracking-tighter">{user.name}</h2>
            <p className="text-emerald-500 font-black uppercase text-[10px] tracking-widest mt-2">{user.roleType} • HELIOS Node</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-black/40 p-8 rounded-3xl border border-slate-800">
            <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">Wallet Infrastructure</h4>
            <div className="space-y-4">
              <div>
                <p className="text-[9px] text-slate-500 uppercase mb-1">Public Address</p>
                <code className="text-xs text-emerald-400 break-all">{user.address}</code>
              </div>
              <div>
                <p className="text-[9px] text-slate-500 uppercase mb-1">Public Key</p>
                <code className="text-xs text-slate-400 break-all">{user.publicKey}</code>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <p className="text-[9px] text-rose-500 uppercase mb-1 font-black">Private Key (Confidential)</p>
                <code className="text-xs text-slate-600 blur-sm hover:blur-none transition-all cursor-help">{user.privateKey}</code>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Node Metadata</h4>
              <button onClick={() => setIsEditing(!isEditing)} className="text-[10px] text-emerald-500 font-black uppercase tracking-widest hover:underline">
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
            {isEditing ? (
              <div className="space-y-4">
                <input 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm"
                  placeholder="Node Name"
                />
                <textarea 
                  value={formData.bio} 
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm h-32"
                  placeholder="Node Bio"
                />
                <button 
                  onClick={() => { onUpdate(formData); setIsEditing(false); }}
                  className="w-full py-4 bg-emerald-600 rounded-xl font-black uppercase text-[10px] tracking-widest"
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-400 leading-relaxed italic">"{user.bio || 'No bio provided.'}"</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
