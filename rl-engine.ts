
import { User, TradeProposal, MarketPhase } from './types';

export class RLEngine {
  readonly GRID_BUY = 0.20;
  readonly GRID_SELL = 0.10;
  readonly P_STAR = (this.GRID_BUY + this.GRID_SELL) / 2.0; // 0.15
  
  readonly LAMBDA_CO2 = 0.5;
  readonly LAMBDA_SOC = 0.8;

  /**
   * Net Load: Pnet = Pgen - Pload
   */
  calculateNetLoad(gen: number, load: number): number {
    return gen - load;
  }

  /**
   * Battery Physics: SoC(t+1) = SoC(t) + (Pin * dt * eta) - (Pout * dt / eta)
   */
  calculateNextSoC(currentSoC: number, pNet: number, eta: number, dt: number = 1.0): number {
    const pIn = Math.max(0, pNet);
    const pOut = Math.max(0, -pNet);
    const nextSoC = currentSoC + (pIn * dt * eta) - (pOut * dt / eta);
    return Math.max(0, Math.min(1, nextSoC));
  }

  /**
   * Reward Scaling: R = (Qp2p * P*) - (lambda_co2 * Qgrid) - (lambda_soc * (SoCt - 0.5)^2)
   */
  calculateReward(pNet: number, currentSoC: number): number {
    const qP2P = pNet > 0 ? pNet : 0;
    const qGrid = pNet < 0 ? -pNet : 0;
    return (qP2P * this.P_STAR) - (this.LAMBDA_CO2 * qGrid) - (this.LAMBDA_SOC * Math.pow(currentSoC - 0.5, 2));
  }

  calculateDistance(u1: User, u2: User): number {
    return Math.sqrt(Math.pow(u1.location.x - u2.location.x, 2) + Math.pow(u1.location.y - u2.location.y, 2));
  }

  getScarcityMultiplier(users: User[]): number {
    const totalGen = users.reduce((sum, u) => sum + (isNaN(u.realTimeGen || 0) ? 0 : (u.realTimeGen || 0)), 0);
    const totalCons = users.reduce((sum, u) => sum + (isNaN(u.realTimeCons || 0) ? 0 : (u.realTimeCons || 0)), 0);
    if (totalGen === 0 || isNaN(totalGen)) return 2.5;
    const mult = totalCons / totalGen;
    return isNaN(mult) ? 1.0 : Math.max(0.7, Math.min(3.5, mult));
  }

  proposeTrades(users: User[], phase: MarketPhase): TradeProposal[] {
    const scarcityMult = this.getScarcityMultiplier(users);
    
    const sellers = users.filter(u => u.energyBalance > 20 && u.roleType !== 'Consumer');
    const buyers = users.filter(u => u.coinBalance > 100 && u.roleType !== 'Producer');
    
    const proposals: TradeProposal[] = [];
    const shuffledBuyers = [...buyers].sort(() => Math.random() - 0.5);

    for (const buyer of shuffledBuyers) {
      const bestMatches = sellers
        .filter(s => s.id !== buyer.id)
        .map(seller => {
          const dist = this.calculateDistance(buyer, seller);
          const pNet = this.calculateNetLoad(seller.realTimeGen || 0, seller.realTimeCons || 0);
          const reward = this.calculateReward(pNet, seller.batteryLevel || 0.5);
          
          // RL Logic: Factor in reward score, distance penalty, and node market power
          // Add some entropy/noise for "realism"
          const entropy = (Math.random() - 0.5) * 0.2;
          const powerFactor = (seller.marketPower || 0.5) * 0.1;
          const carbonFactor = (buyer.carbonPreference || 0.5) * 0.15;
          
          const matchPrice = Math.max(
            this.GRID_SELL * 100, 
            Math.floor(this.P_STAR * 100 * scarcityMult * (1 + reward * 0.1 + entropy + powerFactor))
          );
          
          const score = Math.max(0, (matchPrice / 100) * 0.4 - (dist / 100) * 0.3 + carbonFactor + entropy);
          return { seller, score, matchPrice, dist };
        })
        .sort((a, b) => b.score - a.score);

      const top = bestMatches[0];
      if (top && top.score > 0.1) {
        const amount = Math.min(top.seller.energyBalance, Math.floor(buyer.coinBalance / (top.matchPrice / 100)), 500);
        if (amount < 5) continue;

        const fee = Math.floor(top.dist * 1.2);
        const totalPrice = Math.floor(amount * (top.matchPrice / 100)) + fee;

        proposals.push({
          id: `prop-${Math.random().toString(36).substr(2, 9)}`,
          buyerId: buyer.id,
          sellerId: top.seller.id,
          amount,
          pricePerUnit: top.matchPrice,
          totalPrice,
          tax: Math.floor(totalPrice * 0.025),
          distance: Math.round(top.dist),
          transmissionFee: fee,
          score: Math.min(1, top.score),
          phase,
          status: 'PENDING'
        });

        if (proposals.length > 20) break;
      }
    }
    return proposals;
  }
}
