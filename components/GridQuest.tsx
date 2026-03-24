
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Ghost, Skull, Trophy } from 'lucide-react';

interface GridQuestProps {
  theme: 'space' | 'emerald';
  onReward: (amt: number) => void;
}

const TILE_SIZE = 32;
const MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 3, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 3, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 0, 1, 1, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 0, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
  [1, 3, 2, 1, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 1, 2, 3, 1],
  [1, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1, 1],
  [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const GridQuest: React.FC<GridQuestProps> = ({ theme, onReward }) => {
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameover' | 'cleared'>('ready');
  const [score, setScore] = useState(0);
  const [isGreenMode, setIsGreenMode] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerPos = useRef({ x: 9, y: 15 });
  const playerDir = useRef({ dx: 0, dy: 0 });
  const nextDir = useRef({ dx: 0, dy: 0 });
  const ghosts = useRef([
    { x: 9, y: 9, color: '#ff4444', dx: 1, dy: 0, isNRG: true }, // RED IS NRG BOSS
    { x: 8, y: 9, color: '#ffaa00', dx: -1, dy: 0, isNRG: false },
    { x: 10, y: 9, color: '#00ccff', dx: 0, dy: 1, isNRG: false }
  ]);
  const pellets = useRef<number[][]>([]);

  useEffect(() => {
    if (gameState === 'playing' || gameState === 'ready') {
      const newPellets: number[][] = [];
      MAP.forEach((row, y) => {
        row.forEach((cell, x) => {
          if (cell === 2 || cell === 3) newPellets.push([x, y, cell]);
        });
      });
      pellets.current = newPellets;
    }
  }, [gameState]);

  const update = useCallback(() => {
    if (gameState !== 'playing') return;

    const move = (obj: { x: number, y: number }, dx: number, dy: number) => {
      const nx = obj.x + dx;
      const ny = obj.y + dy;
      if (MAP[ny] && MAP[ny][nx] !== 1) {
        obj.x = nx;
        obj.y = ny;
        return true;
      }
      return false;
    };

    if (nextDir.current.dx !== 0 || nextDir.current.dy !== 0) {
      if (move(playerPos.current, nextDir.current.dx, nextDir.current.dy)) {
        playerDir.current = { ...nextDir.current };
      } else {
        move(playerPos.current, playerDir.current.dx, playerDir.current.dy);
      }
    } else {
      move(playerPos.current, playerDir.current.dx, playerDir.current.dy);
    }

    const pIdx = pellets.current.findIndex(p => p[0] === playerPos.current.x && p[1] === playerPos.current.y);
    if (pIdx !== -1) {
      const p = pellets.current[pIdx];
      if (p[2] === 3) {
        setIsGreenMode(true);
        setTimeout(() => setIsGreenMode(false), 8000);
      }
      setScore(s => s + (p[2] === 3 ? 50 : 10));
      pellets.current.splice(pIdx, 1);
      if (pellets.current.length === 0) setGameState('cleared');
    }

    ghosts.current.forEach(g => {
      if (Math.random() < 0.2) {
        const dirs = [{dx: 1, dy: 0}, {dx: -1, dy: 0}, {dx: 0, dy: 1}, {dx: 0, dy: -1}];
        const d = dirs[Math.floor(Math.random() * dirs.length)];
        g.dx = d.dx; g.dy = d.dy;
      }
      if (!move(g, g.dx, g.dy)) {
        g.dx *= -1; g.dy *= -1;
      }

      if (g.x === playerPos.current.x && g.y === playerPos.current.y) {
        if (isGreenMode) {
          g.x = 9; g.y = 9; 
          setScore(s => s + (g.isNRG ? 500 : 200));
        } else {
          setGameState('gameover');
        }
      }
    });
  }, [gameState, isGreenMode]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); nextDir.current = { dx: 0, dy: -1 }; }
      if (e.key === 'ArrowDown') { e.preventDefault(); nextDir.current = { dx: 0, dy: 1 }; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); nextDir.current = { dx: -1, dy: 0 }; }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextDir.current = { dx: 1, dy: 0 }; }
    };
    window.addEventListener('keydown', handleKey);
    const loop = setInterval(() => {
      update();
      draw();
    }, 150);
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearInterval(loop);
    };
  }, [update, theme, isGreenMode]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = theme === 'space' ? '#020617' : '#f0fdf4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = theme === 'space' ? '#064e3b' : '#d1fae5';
    MAP.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === 1) {
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE - 2, TILE_SIZE - 2);
        }
      });
    });

    pellets.current.forEach(([x, y, type]) => {
      ctx.fillStyle = type === 3 ? '#10b981' : '#fbbf24';
      const size = type === 3 ? 8 : 4;
      ctx.beginPath();
      ctx.arc(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = isGreenMode ? '#10b981' : '#f59e0b';
    ctx.beginPath();
    const px = playerPos.current.x * TILE_SIZE + TILE_SIZE / 2;
    const py = playerPos.current.y * TILE_SIZE + TILE_SIZE / 2;
    ctx.arc(px, py, TILE_SIZE / 2 - 2, 0.2 * Math.PI, 1.8 * Math.PI);
    ctx.lineTo(px, py);
    ctx.fill();

    ghosts.current.forEach(g => {
      ctx.fillStyle = isGreenMode ? '#3b82f6' : g.color;
      if (g.isNRG && !isGreenMode) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff4444';
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      const gx = g.x * TILE_SIZE + TILE_SIZE / 2;
      const gy = g.y * TILE_SIZE + TILE_SIZE / 2;
      ctx.arc(gx, gy, TILE_SIZE / 2 - 2, Math.PI, 0);
      ctx.lineTo(gx + TILE_SIZE / 2 - 2, gy + TILE_SIZE / 2 - 2);
      ctx.lineTo(gx - TILE_SIZE / 2 + 2, gy + TILE_SIZE / 2 - 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    playerPos.current = { x: 9, y: 15 };
    playerDir.current = { dx: 0, dy: 0 };
    nextDir.current = { dx: 0, dy: 0 };
    setIsGreenMode(false);
  };

  const handleFinish = () => {
    onReward(score * 10); 
    setGameState('ready');
  };

  const [gameScale, setGameScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      const canvasWidth = 19 * TILE_SIZE;
      const canvasHeight = 19 * TILE_SIZE;
      
      const scaleX = (containerWidth - 40) / canvasWidth;
      const scaleY = (containerHeight - 40) / canvasHeight;
      const scale = Math.min(scaleX, scaleY, 1.5); // Max scale 1.5
      setGameScale(scale);
    };

    window.addEventListener('resize', updateScale);
    updateScale();
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 animate-in fade-in duration-700 w-full overflow-hidden p-4">
      <div className="flex justify-between w-full max-w-[800px] items-end px-4">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase italic">Energy<span className="text-emerald-500">-Pac</span></h2>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1 italic">Vanquish NRG Entropy</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ACCUMULATED</p>
          <p className="text-3xl font-black text-emerald-500 font-mono italic">↯ {(score * 0.1).toFixed(2)}</p>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="relative glass-panel p-4 rounded-[3rem] overflow-hidden border-emerald-500/20 shadow-2xl bg-slate-950/50 w-full max-w-[800px] flex-1 flex items-center justify-center"
      >
        <div className="relative transition-transform duration-300" style={{ transform: `scale(${gameScale})` }}>
          <canvas 
            ref={canvasRef} 
            width={19 * TILE_SIZE} 
            height={19 * TILE_SIZE} 
            className="rounded-2xl shadow-inner"
          />
          
          {gameState === 'ready' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 rounded-2xl">
              <Ghost className="w-16 h-16 text-rose-500 mb-4 animate-pulse" />
              <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Defeat NRG</h3>
              <p className="text-slate-400 text-[10px] font-bold mb-6 max-w-[200px]">The entity NRG is consuming grid packets. Eat pellets to build surge capacity. Eat Green Surges to hunt NRG! 1000 Score = 100 ↯CHLORO.</p>
              <button onClick={startGame} className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-black uppercase tracking-[0.3em] text-[8px] shadow-xl hover:bg-emerald-500 transition-all">Engage Boss</button>
            </div>
          )}

          {gameState === 'gameover' && (
            <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 rounded-2xl">
              <Skull className="w-16 h-16 text-white mb-4" />
              <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Entropy Wins</h3>
              <p className="text-slate-100 text-[10px] font-bold mb-6">NRG has corrupted your node. Claiming current earnings...</p>
              <button onClick={handleFinish} className="px-8 py-4 bg-white text-rose-600 rounded-xl font-black uppercase tracking-[0.3em] text-[8px] shadow-xl hover:scale-105 transition-all">Mint ↯ {(score * 0.1).toFixed(2)} CHLORO</button>
            </div>
          )}

          {gameState === 'cleared' && (
            <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 rounded-2xl">
              <Trophy className="w-16 h-16 text-white mb-4 animate-bounce" />
              <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Grid Purged</h3>
              <p className="text-slate-100 text-[10px] font-bold mb-6">NRG defeated! Level completion bonus applied to wallet.</p>
              <button onClick={handleFinish} className="px-8 py-4 bg-white text-emerald-600 rounded-xl font-black uppercase tracking-[0.3em] text-[8px] shadow-xl hover:scale-105 transition-all">Mint ↯ {(score * 0.1 + 100).toFixed(2)} CHLORO</button>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-10 text-slate-500 text-[9px] font-black uppercase tracking-widest italic opacity-50">
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_5px_#ff4444]"></div> NRG BOSS</span>
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div> GREEN SURGE</span>
      </div>
    </div>
  );
};

export default GridQuest;
