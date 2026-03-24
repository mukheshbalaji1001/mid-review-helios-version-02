
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import crypto from "crypto";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // 1. Live Market Data Ingestion
  app.get("/api/market/ticker", async (req, res) => {
    let price = 12.45;
    let change = 4.2;
    let success = false;

    try {
      // Fetch real-time data from a financial API (Alpha Vantage demo)
      // For this demo, we'll use a stable mock that mimics real behavior if the API key is missing
      const apiKey = process.env.ALPHA_VANTAGE_KEY;

      if (apiKey && apiKey !== "undefined" && apiKey.length > 0) {
        const response = await axios.get(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=BTCUSD&apikey=${apiKey}`, { timeout: 5000 });
        const data = response.data["Global Quote"];
        if (data && data["05. price"]) {
          price = parseFloat(data["05. price"]) / 5000; // Scaling for VOLT context
          change = parseFloat(data["09. change percent"].replace('%', ''));
          success = true;
        }
      }
    } catch (error) {
      console.error("External Market Data Fetch Error (falling back to mock):", error instanceof Error ? error.message : String(error));
    }

    if (!success) {
      // Smooth random walk if no API key or fetch failed
      const tick = Math.random() > 0.48 ? 1.001 : 0.999;
      price = price * tick;
    }

    res.json({
      price: isNaN(price) ? 12.45 : parseFloat(price.toFixed(4)),
      change24h: isNaN(change) ? 0 : parseFloat(change.toFixed(2)),
      timestamp: Date.now()
    });
  });

  // 2. Blockchain Consensus (PoW Validation)
  app.post("/api/blockchain/validate", (req, res) => {
    const { block } = req.body;
    if (!block) return res.status(400).json({ error: "Missing block data" });

    const { index, timestamp, transactions, nonce, previousHash, hash } = block;
    const data = JSON.stringify({ index, timestamp, transactions, nonce: nonce.toString(), previousHash });
    const calculatedHash = crypto.createHash('sha256').update(data).digest('hex');

    if (calculatedHash === hash && hash.startsWith("0000")) {
      res.json({ valid: true });
    } else {
      res.json({ valid: false, error: "Invalid hash or difficulty" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
