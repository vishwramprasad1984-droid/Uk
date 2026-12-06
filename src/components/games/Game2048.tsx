import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

type Grid = number[][];
type MoveDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

function createEmptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(grid: Grid): Grid {
  const next = grid.map((r) => [...r]);
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  next[rr][cc] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Grid {
  return addRandomTile(addRandomTile(createEmptyGrid()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const nonZero = row.filter((n) => n !== 0);
  const result: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      gained += merged;
      i++;
    } else {
      result.push(nonZero[i]);
    }
  }
  while (result.length < 4) result.push(0);
  return { row: result, gained };
}

function rotateClockwise(grid: Grid): Grid {
  const next = createEmptyGrid();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      next[c][3 - r] = grid[r][c];
    }
  }
  return next;
}

function moveGrid(grid: Grid, dir: MoveDir): { next: Grid; gained: number; changed: boolean } {
  let working = grid.map((r) => [...r]);
  const rotations = dir === 'LEFT' ? 0 : dir === 'DOWN' ? 1 : dir === 'RIGHT' ? 2 : 3;
  for (let i = 0; i < rotations; i++) working = rotateClockwise(working);

  let gained = 0;
  working = working.map((r) => {
    const res = slideRowLeft(r);
    gained += res.gained;
    return res.row;
  });

  const backRotations = (4 - rotations) % 4;
  for (let i = 0; i < backRotations; i++) working = rotateClockwise(working);

  let changed = false;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (working[r][c] !== grid[r][c]) changed = true;
    }
  }
  return { next: working, gained, changed };
}

function hasMovesLeft(grid: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

function tileStyle(val: number): string {
  switch (val) {
    case 0:
      return 'bg-slate-200/70 dark:bg-slate-800 text-transparent';
    case 2:
      return 'bg-[#EEE4DA] text-slate-800';
    case 4:
      return 'bg-[#EDE0C8] text-slate-800';
    case 8:
      return 'bg-[#F2B179] text-white';
    case 16:
      return 'bg-[#F59563] text-white';
    case 32:
      return 'bg-[#F67C5F] text-white';
    case 64:
      return 'bg-[#F65E3B] text-white';
    case 128:
      return 'bg-[#EDCF72] text-slate-900';
    case 256:
      return 'bg-[#EDCC61] text-slate-900';
    case 512:
      return 'bg-[#EDC850] text-slate-900';
    case 1024:
      return 'bg-[#EDC53F] text-slate-900';
    default:
      return 'bg-[#2E1AA6] text-white';
  }
}

interface Game2048Props {
  soundEnabled: boolean;
}

export const Game2048: React.FC<Game2048Props> = ({ soundEnabled }) => {
  const [grid, setGrid] = useState<Grid>(() => initBoard());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('db_game_2048_best') || '0');
    } catch {
      return 0;
    }
  });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const won = grid.some((row) => row.some((v) => v >= 2048));
  const gameOver = !hasMovesLeft(grid);

  const performMove = useCallback(
    (dir: MoveDir) => {
      setGrid((prev) => {
        const { next, gained, changed } = moveGrid(prev, dir);
        if (!changed) return prev;
        if (gained > 0) {
          if (soundEnabled && gained >= 64) playAlarmTone('chime');
          setScore((s) => {
            const updated = s + gained;
            setBestScore((best) => {
              const nextBest = Math.max(best, updated);
              try {
                window.localStorage.setItem('db_game_2048_best', String(nextBest));
              } catch {
                // Ignore storage error
              }
              return nextBest;
            });
            return updated;
          });
        }
        return addRandomTile(next);
      });
    },
    [soundEnabled]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        performMove('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        performMove('RIGHT');
      } else if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        performMove('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        performMove('DOWN');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performMove]);

  const restart = () => {
    setGrid(initBoard());
    setScore(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
            <span className="text-slate-900 dark:text-white">Score: {score}</span>
            <span className="text-indigo-700 dark:text-indigo-300">Best: {bestScore}</span>
          </div>
          <button
            type="button"
            onClick={restart}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Game
          </button>
        </div>

        {(won || gameOver) && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 p-3.5 flex items-center justify-between">
            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
              {won ? 'You reached 2048!' : 'No more moves left'}
            </p>
            <button
              type="button"
              onClick={restart}
              className="min-h-[34px] px-3 rounded-lg bg-[#1E1068] text-white text-xs font-semibold"
            >
              Play Again
            </button>
          </div>
        )}

        <div
          onTouchStart={(e) => {
            touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!touchStart.current) return;
            const dx = e.changedTouches[0].clientX - touchStart.current.x;
            const dy = e.changedTouches[0].clientY - touchStart.current.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) {
              if (Math.abs(dx) > Math.abs(dy)) {
                performMove(dx > 0 ? 'RIGHT' : 'LEFT');
              } else {
                performMove(dy > 0 ? 'DOWN' : 'UP');
              }
            }
            touchStart.current = null;
          }}
          className="bg-slate-300 dark:bg-slate-950 p-3 rounded-2xl grid grid-cols-4 gap-2.5 max-w-[380px] mx-auto select-none touch-none"
        >
          {grid.flat().map((val, idx) => (
            <div
              key={idx}
              className={`aspect-square rounded-xl flex items-center justify-center font-display font-extrabold tabular-nums transition-colors duration-150 ${
                val >= 1000 ? 'text-xl' : val >= 100 ? 'text-2xl' : 'text-3xl'
              } ${tileStyle(val)}`}
            >
              {val || ''}
            </div>
          ))}
        </div>
      </section>

      <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
        <div>
          <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">How to Play</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Swipe on the board, press Arrow/WASD keys, or tap the controls below to merge matching tiles until you build 2048.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 max-w-[210px] mx-auto">
          <div />
          <button
            type="button"
            onClick={() => performMove('UP')}
            aria-label="Slide Up"
            className="min-h-[50px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => performMove('LEFT')}
            aria-label="Slide Left"
            className="min-h-[50px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => performMove('DOWN')}
            aria-label="Slide Down"
            className="min-h-[50px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => performMove('RIGHT')}
            aria-label="Slide Right"
            className="min-h-[50px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-900 dark:text-white flex items-center justify-center"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
};
