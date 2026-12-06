import React, { useEffect, useRef, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { playAlarmTone } from '../utils/alarmAudio';

interface TimerToolProps {
  soundEnabled: boolean;
}

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

function formatSeconds(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TimerTool: React.FC<TimerToolProps> = ({ soundEnabled }) => {
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');

  // Countdown state
  const [inputMins, setInputMins] = useState('');
  const [inputSecs, setInputSecs] = useState('');
  const [remainingSec, setRemainingSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  // Stopwatch state
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const swStartRef = useRef<number>(0);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (soundEnabled) {
            playAlarmTone('bell');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, soundEnabled]);

  // Stopwatch tick
  useEffect(() => {
    if (!swRunning) return;
    swStartRef.current = Date.now() - swMs;
    const id = window.setInterval(() => {
      setSwMs(Date.now() - swStartRef.current);
    }, 30);
    return () => window.clearInterval(id);
  }, [swRunning]);

  const applyPreset = (mins: number) => {
    setTimerRunning(false);
    setTimerFinished(false);
    setInputMins(String(mins));
    setInputSecs('0');
    setRemainingSec(mins * 60);
  };

  const handleStartCountdown = () => {
    setTimerFinished(false);
    if (remainingSec > 0) {
      setTimerRunning(true);
      return;
    }
    const mins = Math.max(0, Number(inputMins) || 0);
    const secs = Math.max(0, Number(inputSecs) || 0);
    const total = mins * 60 + secs;
    if (total <= 0) return;
    setRemainingSec(total);
    setTimerRunning(true);
  };

  const handleResetCountdown = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    setRemainingSec(0);
    setInputMins('');
    setInputSecs('');
  };

  const handleLap = () => {
    if (swMs > 0) {
      setLaps((prev) => [swMs, ...prev]);
    }
  };

  const handleResetStopwatch = () => {
    setSwRunning(false);
    setSwMs(0);
    setLaps([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setMode('countdown')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'countdown'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Countdown Timer
        </button>
        <button
          type="button"
          onClick={() => setMode('stopwatch')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'stopwatch'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Stopwatch
        </button>
      </div>

      {mode === 'countdown' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-2xl space-y-6">
          <div className="rounded-2xl bg-[#1E1068] text-white p-8 text-center">
            <p className="text-5xl sm:text-6xl font-mono font-bold tracking-tight tabular-nums">
              {formatSeconds(remainingSec)}
            </p>
            <p className="text-xs text-indigo-200 mt-2">
              {timerFinished
                ? 'Time is up!'
                : timerRunning
                  ? 'Timer running'
                  : 'Set duration below or pick a quick preset'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="timer-mins" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Minutes
              </label>
              <input
                id="timer-mins"
                type="number"
                min={0}
                max={999}
                disabled={timerRunning}
                value={inputMins}
                onChange={(e) => {
                  setInputMins(e.target.value);
                  const m = Math.max(0, Number(e.target.value) || 0);
                  const s = Math.max(0, Number(inputSecs) || 0);
                  setRemainingSec(m * 60 + s);
                }}
                placeholder="0"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="timer-secs" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Seconds
              </label>
              <input
                id="timer-secs"
                type="number"
                min={0}
                max={59}
                disabled={timerRunning}
                value={inputSecs}
                onChange={(e) => {
                  setInputSecs(e.target.value);
                  const m = Math.max(0, Number(inputMins) || 0);
                  const s = Math.max(0, Number(e.target.value) || 0);
                  setRemainingSec(m * 60 + s);
                }}
                placeholder="0"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[1, 5, 10, 15, 25].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => applyPreset(m)}
                className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-800 text-xs font-semibold text-slate-700 transition-colors"
              >
                {m} min
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!timerRunning ? (
              <button
                type="button"
                onClick={handleStartCountdown}
                className="flex-1 h-12 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Timer
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTimerRunning(false)}
                className="flex-1 h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            )}
            <button
              type="button"
              onClick={handleResetCountdown}
              className="h-12 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
            <div className="rounded-2xl bg-[#1E1068] text-white p-8 text-center">
              <p className="text-5xl sm:text-6xl font-mono font-bold tracking-tight tabular-nums">
                {formatMs(swMs)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!swRunning ? (
                <button
                  type="button"
                  onClick={() => setSwRunning(true)}
                  className="flex-1 h-12 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  {swMs > 0 ? 'Resume' : 'Start'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSwRunning(false)}
                  className="flex-1 h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Pause className="w-4 h-4" />
                  Pause
                </button>
              )}
              <button
                type="button"
                onClick={handleLap}
                disabled={swMs === 0}
                className="h-12 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-sm font-semibold flex items-center gap-2"
              >
                <Flag className="w-4 h-4" />
                Lap
              </button>
              <button
                type="button"
                onClick={handleResetStopwatch}
                className="h-12 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <h3 className="text-base font-display font-bold text-slate-900">Recorded Laps</h3>
            {laps.length === 0 ? (
              <p className="text-sm text-slate-500">Tap Lap while the stopwatch runs to record splits.</p>
            ) : (
              <ul className="divide-y divide-slate-100 font-mono text-sm">
                {laps.map((lapMs, i) => (
                  <li key={`${lapMs}-${i}`} className="py-2.5 flex items-center justify-between tabular-nums">
                    <span className="text-slate-500">Lap {laps.length - i}</span>
                    <span className="font-semibold text-slate-900">{formatMs(lapMs)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
