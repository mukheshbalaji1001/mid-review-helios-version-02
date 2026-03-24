
import { Block, Transaction } from './types';

export class Blockchain {
  chain: Block[] = [];
  mempool: Transaction[] = [];
  difficulty = 4;
  gridTaxRate = 0.025;
  isInitializing = false;

  constructor() {
    this.isInitializing = true;
    this.createGenesisBlock();
  }

  private async hash(data: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private async createGenesisBlock() {
    const genesisBlock: Block = {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      nonce: 0n,
      previousHash: "0".repeat(64),
      hash: ""
    };
    genesisBlock.hash = await this.calculateHash(genesisBlock);
    this.chain = [genesisBlock];
    this.isInitializing = false;
  }

  async calculateHash(block: Omit<Block, 'hash'>): Promise<string> {
    const data = JSON.stringify({
      index: block.index,
      timestamp: block.timestamp,
      transactions: block.transactions,
      nonce: block.nonce.toString(),
      previousHash: block.previousHash
    });
    return await this.hash(data);
  }

  async mineBlock(minerAddress: string): Promise<Block> {
    if (this.chain.length === 0) throw new Error("Ledger Syncing...");

    const previousBlock = this.chain[this.chain.length - 1];
    const newBlock: Omit<Block, 'hash'> = {
      index: previousBlock.index + 1,
      timestamp: Date.now(),
      transactions: [...this.mempool],
      nonce: 0n,
      previousHash: previousBlock.hash
    };

    const totalVolume = newBlock.transactions.reduce((sum, tx) => sum + (tx.price || 0), 0);
    const taxReward = Math.floor(totalVolume * this.gridTaxRate);
    const coinbaseReward = 75000; 

    const coinbase: Transaction = {
      id: `cb-${Date.now()}`,
      from: "SYSTEM_GENESIS",
      to: minerAddress,
      amount: 0,
      price: coinbaseReward + taxReward,
      tax: 0,
      transmissionFee: 0,
      timestamp: Date.now(),
      matchingScore: 1.0,
      marketPhase: 'Real-Time',
      memo: "Block Reward"
    };
    newBlock.transactions.push(coinbase);

    // HELIOS-V2 MINER LOGIC
    const P = 1000000009; // 10^9 + 9
    const difficultyMod = 100;
    
    const blockData = JSON.stringify({
      index: newBlock.index,
      timestamp: newBlock.timestamp,
      transactions: newBlock.transactions,
      previousHash: newBlock.previousHash
    });

    const dataHashHex = await this.hash(blockData);
    const dataHashInt = parseInt(dataHashHex.slice(0, 8), 16);

    let nonce = 0n;
    let attempts = 0;
    let finalHash = "";

    while (attempts < 500000) {
      const n = Number(nonce);
      // LEFT SIDE: The Trigonometric Flare
      const leftSide = Math.floor(Math.abs(Math.sin(n)) * 1000000) % P;
      
      // RIGHT SIDE: The Logarithmic Anchor
      // Using BigInt for power to avoid overflow, then converting to Number for log
      const diff = Math.abs(Number(nonce ** 3n - BigInt(dataHashInt) ** 2n)) + 1;
      const digitSum = n.toString().split('').reduce((a, b) => a + parseInt(b), 0);
      const rightSide = Math.floor(Math.log10(diff) * digitSum) % difficultyMod;
      
      // FINAL CHECK: The "Golden Match"
      if ((leftSide % 100) === rightSide) {
        const finalCheck = await this.hash(`${leftSide}${nonce}`);
        if (finalCheck.startsWith("000")) {
          finalHash = finalCheck;
          break;
        }
      }
      
      nonce++;
      attempts++;
    }

    if (!finalHash) {
      // Fallback if we don't find it in 200k attempts to prevent UI freeze
      finalHash = await this.calculateHash({ ...newBlock, nonce });
    }

    const minedBlock: Block = { ...newBlock, nonce, hash: finalHash };
    this.chain.push(minedBlock);
    this.mempool = [];
    return minedBlock;
  }

  addTransaction(tx: Transaction) {
    this.mempool.push(tx);
  }
}

