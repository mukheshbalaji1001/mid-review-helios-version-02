
import { User, RoleType } from './types';

const INDIAN_NAMES = [
  "Aarav S.", "Aditi R.", "Arjun V.", "Ananya I.", "Advait J.", "Bhavna P.", "Chaitanya N.", 
  "Deepika P.", "Devansh G.", "Esha D.", "Farhan K.", "Gautam G.", "Ishaan K.", "Isha A.", 
  "Kabir S.", "Kavya M.", "Lakshya S.", "Meera R.", "Mohit S.", "Neha K.", "Priya V.",
  "Rohan M.", "Sanya G.", "Tushar B.", "Utkarsh P.", "Vidya L.", "Yash R.", "Zoya H."
];

export function generateMockUser(i: number): User {
  const rand = Math.random();
  const name = INDIAN_NAMES[i % INDIAN_NAMES.length] + " " + (i + 100);
  let roleType: RoleType = 'Consumer';
  
  // Ratio 1:5 -> ~16% Producers/Prosumers, ~84% Consumers
  if (rand < 0.10) roleType = 'Producer';
  else if (rand < 0.16) roleType = 'Prosumer';
  else if (rand < 0.20) roleType = 'Miner';
  else roleType = 'Consumer';

  return {
    id: `node-${i}-${Date.now()}`,
    name: name,
    address: `0xHelios${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
    publicKey: `pub_${Math.random().toString(36).slice(2, 15)}`,
    privateKey: `priv_${Math.random().toString(36).slice(2, 30)}`,
    role: 'trader',
    roleType,
    energyBalance: (roleType === 'Producer' || roleType === 'Prosumer') ? 2500 : 150,
    coinBalance: (roleType === 'Consumer' || roleType === 'Prosumer') ? 120000 : 8000, 
    location: { x: Math.random() * 100, y: Math.random() * 100 },
    marketPower: 0.1 + Math.random() * 0.4,
    carbonPreference: Math.random(),
    weights: { wp: 0.5, wq: 0.5 },
    isSimulated: true,
    realTimeGen: roleType !== 'Consumer' ? 300 : 0,
    realTimeCons: roleType !== 'Producer' ? 180 : 0,
    batteryLevel: 0.4 + Math.random() * 0.4, // Initial SoC
    bio: "Active HELIOS Node",
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
  };
}

export function simulateUserTick(user: User) {
  if (user.role === 'admin') return;
  const flux = (Math.random() - 0.5) * 30;
  const energyDelta = (user.roleType === 'Producer' ? 40 : -35) + Math.floor(flux);
  
  user.energyBalance += energyDelta;
  user.realTimeGen = user.roleType !== 'Consumer' ? Math.max(0, 200 + Math.random() * 150) : 0;
  user.realTimeCons = user.roleType !== 'Producer' ? Math.max(0, 180 + Math.random() * 120) : 0;
  
  // SoC update simulation
  const pNet = (user.realTimeGen || 0) - (user.realTimeCons || 0);
  const eta = 0.94;
  const pIn = Math.max(0, pNet / 1000); // Scale for SoC
  const pOut = Math.max(0, -pNet / 1000);
  user.batteryLevel = Math.max(0, Math.min(1, (user.batteryLevel || 0.5) + (pIn * eta) - (pOut / eta)));
}

