import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Target } from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

interface WhackAMoleGameProps {
  soundEnabled: boolean;
}

export const WhackAMoleGame: React.FC<WhackAMoleGameProps> = ({ soundEnabled }) => {
  const [status, setStatus] = useState<GameState>('TITLE_MENU');
  const [speed, setSpeed] = useState<'normal' | 'fast'>('normal');
  const [activeHole, setActiveHole] = useState<number>(-1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('db_game_whack_best') || '0');
    } catch {
      return 0;
    }
  });

  const startGame = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setActiveHole(Math.floor(Math.random() * 9));
    setStatus('PLAYING');
  };

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('GAME_OVER');
          setActiveHole(-1);
          if (soundEnabled) playAlarmTone('celebration');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(countdown);
  }, [status, soundEnabled]);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const intervalMs = speed === 'fast' ? 620 : 880;
    const popTimer = window.setInterval(() => {
      setActiveHole((prev) => {
        let next = Math.floor(Math.random() * 9);
        if (next === prev) next = (next + 1) % 9;
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(popTimer);
  }, [status, speed]);

  const handleTap = (idx: number) => {
    if (status !== 'PLAYING') return;
    if (idx === activeHole) {
      if (soundEnabled) playAlarmTone('chime');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const bonus = nextStreak >= 5 ? 2 : 1;
      setScore((prev) => {
        const updated = prev + bonus;
        setBestScore((best) => {
          const nextBest = Math.max(best, updated);
          try {
            window.localStorage.setItem('db_game_whack_best', String(nextBest));
          } catch {
            // Ignore storage error
          }
          return nextBest;
        });
        return updated;
      });
      setActiveHole(-1);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">
          <span>Score: {score}</span>
          <span>Streak: {streak}x</span>
          <span className="text-indigo-700 dark:text-indigo-300">Best: {bestScore}</span>
          <span className={timeLeft <= 5 && status === 'PLAYING' ? 'text-rose-600' : ''}>
            Time: {timeLeft}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(['normal', 'fast'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSpeed(lvl)}
              className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold capitalize ${
                speed === lvl
                  ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {lvl}
            </button>
          ))}
          <button
            type="button"
            onClick={startGame}
            className="min-h-[36px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            {status === 'PLAYING' ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {status === 'PLAYING' ? 'Restart' : 'Start'}
          </button>
        </div>
      </div>

      {status === 'GAME_OVER' && (
        <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-display font-bold text-indigo-950 dark:text-indigo-100">
              Time Up! Final Score: {score}
            </p>
            <p className="text-xs text-indigo-700 dark:text-indigo-300">
              Best Score: {bestScore} · Hit 5+ in a row for double points!
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="min-h-[38px] px-4 rounded-xl bg-[#2E1AA6] text-white text-xs font-semibold"
          >
            Play Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3.5 max-w-[360px] mx-auto">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isTarget = status === 'PLAYING' && activeHole === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTap(idx)}
              aria-label={isTarget ? 'Hit target' : `Pad ${idx + 1}`}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-transform duration-100 active:scale-95 ${
                isTarget
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-amber-600 text-[#1E1068] shadow-md scale-[1.03]'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600'
              }`}
            >
              {isTarget ? (
                <Target className="w-10 h-10 stroke-[2.5]" />
              ) : (
                <span className="w-4 h-4 rounded-full bg-slate-300/80 dark:bg-slate-700" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
