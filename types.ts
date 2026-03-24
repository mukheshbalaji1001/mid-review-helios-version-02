
export type MarketPhase = 'Day-Ahead' | 'Hour-Ahead' | 'Real-Time';
export type Theme = 'space' | 'emerald';
export type RoleType = 'Producer' | 'Consumer' | 'Prosumer' | 'Miner';
export type TransportMode = 'INDUSTRIAL' | 'RESIDENTIAL' | 'GHOST';

export interface VoltMarketData {
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  history: { time: string; price: number }[];
}

export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number; 
  price?: number;  
  tax?: number;
  transmissionFee?: number;
  timestamp: number;
  matchingScore?: number;
  marketPhase?: MarketPhase;
  transportMode?: TransportMode;
  memo?: string;
  status?: 'pending' | 'confirmed' | 'failed';
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  nonce: bigint;
  previousHash: string;
  hash: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  address: string;
  publicKey: string;
  privateKey?: string;
  mnemonic?: string;
  isConfirmed?: boolean;
  role: 'admin' | 'trader';
  roleType?: RoleType;
  password?: string;
  energyBalance: number; 
  coinBalance: number;   
  location: { x: number; y: number };
  marketPower: number;    
  carbonPreference: number; 
  weights: { wp: number; wq: number };
  isSimulated?: boolean;
  realTimeGen?: number; 
  realTimeCons?: number; 
  batteryLevel?: number; // Added for RL SoC tracking
  bio?: string;
  avatar?: string;
}

export interface TradeProposal {
  id: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  pricePerUnit: number;
  totalPrice: number;
  tax: number;
  distance: number;
  transmissionFee: number;
  score: number;
  phase: MarketPhase;
  status: 'PENDING' | 'ROUTING' | 'SETTLED';
}
