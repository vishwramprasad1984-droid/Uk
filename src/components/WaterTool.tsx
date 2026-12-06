import React, { useState } from 'react';
import { Droplets, Plus, RotateCcw } from 'lucide-react';
import { WaterState } from '../types';

interface WaterToolProps {
  water: WaterState;
  onSetTarget: (targetMl: number) => void;
  onAddWater: (amountMl: number) => void;
  onResetToday: () => void;
}

export const WaterTool: React.FC<WaterToolProps> = ({
  water,
  onSetTarget,
  onAddWater,
  onResetToday,
}) => {
  const [targetInput, setTargetInput] = useState(water.targetMl > 0 ? String(water.targetMl) : '');
  const [customMl, setCustomMl] = useState('');

  const pct = water.targetMl > 0 ? Math.min(100, Math.round((water.consumedMl / water.targetMl) * 100)) : 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(targetInput);
    if (val > 0) {
      onSetTarget(Math.round(val));
    }
  };

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(customMl);
    if (val > 0) {
      onAddWater(Math.round(val));
      setCustomMl('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#E0F2FE" strokeWidth="14" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#0284C7"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Droplets className="w-5 h-5 text-sky-600 mb-1" />
              <span className="text-2xl font-display font-extrabold text-slate-900 tabular-nums">
                {(water.consumedMl / 1000).toFixed(2)} L
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {water.targetMl > 0 ? `${pct}% of ${(water.targetMl / 1000).toFixed(2)} L` : 'Set goal below'}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveTarget} className="space-y-2 pt-2 border-t border-slate-100">
          <label htmlFor="water-goal" className="block text-xs font-semibold text-slate-700">
            Daily Hydration Goal (mL)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="water-goal"
              type="number"
              min={250}
              step={250}
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder="e.g. 2500"
              className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold whitespace-nowrap"
            >
              Set Goal
            </button>
          </div>
        </form>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700">Quick Add Water</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '+150 mL', val: 150 },
              { label: '+250 mL', val: 250 },
              { label: '+500 mL', val: 500 },
            ].map((btn) => (
              <button
                key={btn.val}
                type="button"
                onClick={() => onAddWater(btn.val)}
                className="min-h-[44px] rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-bold tabular-nums transition-colors"
              >
                {btn.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleCustomAdd} className="flex items-center gap-2">
            <input
              type="number"
              min={10}
              step={10}
              value={customMl}
              onChange={(e) => setCustomMl(e.target.value)}
              placeholder="Custom mL"
              className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Today’s Water Log</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {water.logs.length} {water.logs.length === 1 ? 'entry' : 'entries'} · {water.consumedMl} mL total
            </p>
          </div>
          {water.consumedMl > 0 && (
            <button
              type="button"
              onClick={onResetToday}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Today
            </button>
          )}
        </div>

        {water.logs.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No water logged yet today. Tap a quick-add button on the left whenever you drink water.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {water.logs.map((entry) => (
              <li key={entry.id} className="py-3 flex items-center justify-between text-sm tabular-nums">
                <span className="font-semibold text-slate-900">+{entry.amountMl} mL</span>
                <span className="text-xs text-slate-500">{entry.time}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
