import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

const GRID_SIZE = 16;

function randomFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free.length > 0 ? free[Math.floor(Math.random() * free.length)] : { x: 0, y: 0 };
}

interface SnakeGameProps {
  soundEnabled: boolean;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ soundEnabled }) => {
  const [status, setStatus] = useState<GameStatus>('TITLE_MENU');
  const [speedMs, setSpeedMs] = useState<number>(135);
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ]);
  const [food, setFood] = useState<Point>({ x: 12, y: 8 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('db_game_snake_best') || '0');
    } catch {
      return 0;
    }
  });

  const dirRef = useRef<Direction>('RIGHT');
  const pendingDirRef = useRef<Direction>('RIGHT');

  const startGame = useCallback(() => {
    const startSnake = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ];
    dirRef.current = 'RIGHT';
    pendingDirRef.current = 'RIGHT';
    setSnake(startSnake);
    setFood(randomFood(startSnake));
    setScore(0);
    setStatus('PLAYING');
  }, []);

  const changeDirection = useCallback((next: Direction) => {
    const current = dirRef.current;
    if (
      (current === 'UP' && next === 'DOWN') ||
      (current === 'DOWN' && next === 'UP') ||
      (current === 'LEFT' && next === 'RIGHT') ||
      (current === 'RIGHT' && next === 'LEFT')
    ) {
      return;
    }
    pendingDirRef.current = next;
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (status !== 'PLAYING') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        changeDirection('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        changeDirection('DOWN');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        changeDirection('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        changeDirection('RIGHT');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [status, changeDirection]);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const interval = window.setInterval(() => {
      setSnake((prev) => {
        const dir = pendingDirRef.current;
        dirRef.current = dir;
        const head = prev[0];
        const nextHead: Point = {
          x: head.x + (dir === 'RIGHT' ? 1 : dir === 'LEFT' ? -1 : 0),
          y: head.y + (dir === 'DOWN' ? 1 : dir === 'UP' ? -1 : 0),
        };

        const hitWall =
          nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE;
        const hitSelf = prev.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);

        if (hitWall || hitSelf) {
          setStatus('GAME_OVER');
          if (soundEnabled) playAlarmTone('bell');
          return prev;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const nextSnake = ateFood ? [nextHead, ...prev] : [nextHead, ...prev.slice(0, -1)];

        if (ateFood) {
          if (soundEnabled) playAlarmTone('chime');
          setFood(randomFood(nextSnake));
          setScore((s) => {
            const updated = s + 10;
            setBestScore((best) => {
              const nextBest = Math.max(best, updated);
              try {
                window.localStorage.setItem('db_game_snake_best', String(nextBest));
              } catch {
                // Ignore storage errors
              }
              return nextBest;
            });
            return updated;
          });
        }

        return nextSnake;
      });
    }, speedMs);

    return () => window.clearInterval(interval);
  }, [status, speedMs, food, soundEnabled]);

  const snakeMap = new Map<string, number>();
  snake.forEach((p, idx) => snakeMap.set(`${p.x},${p.y}`, idx));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Arena */}
      <section className="lg:col-span-7 bg-[#0F2A22] rounded-2xl border border-emerald-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
            <span>Score: {score}</span>
            <span className="text-emerald-300">Best: {bestScore}</span>
          </div>
          <div className="flex items-center gap-2">
            {status === 'PLAYING' && (
              <button
                type="button"
                onClick={() => setStatus('PAUSED')}
                className="min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause
              </button>
            )}
            {status === 'PAUSED' && (
              <button
                type="button"
                onClick={() => setStatus('PLAYING')}
                className="min-h-[36px] px-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-xs font-semibold flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Resume
              </button>
            )}
            <button
              type="button"
              onClick={startGame}
              className="min-h-[36px] px-3 rounded-lg bg-[#FACC15] text-[#1E1068] text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {status === 'TITLE_MENU' ? 'Start' : 'Restart'}
            </button>
          </div>
        </div>

        <div className="relative aspect-square w-full max-w-[420px] mx-auto rounded-xl overflow-hidden bg-[#0A1F19] border border-emerald-800/70">
          <div
            className="grid w-full h-full"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
              const x = idx % GRID_SIZE;
              const y = Math.floor(idx / GRID_SIZE);
              const snakeIdx = snakeMap.get(`${x},${y}`);
              const isFood = food.x === x && food.y === y;
              return (
                <div
                  key={idx}
                  className={`border-[0.5px] border-emerald-950/40 flex items-center justify-center ${
                    snakeIdx === 0
                      ? 'bg-emerald-300 rounded-xs'
                      : snakeIdx !== undefined
                        ? 'bg-emerald-500 rounded-[2px]'
                        : ''
                  }`}
                >
                  {isFood && <span className="w-3/4 h-3/4 rounded-full bg-amber-400 shadow-xs" />}
                </div>
              );
            })}
          </div>

          {status !== 'PLAYING' && (
            <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
              <p className="text-xl font-display font-extrabold">
                {status === 'TITLE_MENU'
                  ? 'Snake Arcade'
                  : status === 'PAUSED'
                    ? 'Game Paused'
                    : 'Game Over'}
              </p>
              <p className="text-xs text-slate-300 max-w-xs">
                {status === 'GAME_OVER'
                  ? `Final Score: ${score} · Best Score: ${bestScore}`
                  : 'Collect golden fruit to grow longer. Avoid hitting the walls or your own tail.'}
              </p>
              <button
                type="button"
                onClick={status === 'PAUSED' ? () => setStatus('PLAYING') : startGame}
                className="min-h-[44px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold"
              >
                {status === 'PAUSED' ? 'Resume Game' : status === 'GAME_OVER' ? 'Play Again' : 'Start Game'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Speed & Touch Controls */}
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
        <div className="space-y-2">
          <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">Speed Mode</h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Chill', ms: 180 },
              { label: 'Normal', ms: 135 },
              { label: 'Fast', ms: 90 },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSpeedMs(s.ms)}
                className={`min-h-[40px] rounded-xl border text-xs font-semibold ${
                  speedMs === s.ms
                    ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Touch D-Pad (or Arrow / WASD keys)
          </p>
          <div className="grid grid-cols-3 gap-2 max-w-[210px] mx-auto">
            <div />
            <button
              type="button"
              onClick={() => changeDirection('UP')}
              aria-label="Move Up"
              className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => changeDirection('LEFT')}
              aria-label="Move Left"
              className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => changeDirection('DOWN')}
              aria-label="Move Down"
              className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => changeDirection('RIGHT')}
              aria-label="Move Right"
              className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
