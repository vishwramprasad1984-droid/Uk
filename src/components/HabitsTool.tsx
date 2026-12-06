import React, { useState } from 'react';
import { Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { HabitItem } from '../types';

interface HabitsToolProps {
  habits: HabitItem[];
  onStepHabit: (id: string, delta: number) => void;
  onAddHabit: (habit: Omit<HabitItem, 'id'>) => void;
  onDeleteHabit: (id: string) => void;
  onResetDay: () => void;
}

export const HabitsTool: React.FC<HabitsToolProps> = ({
  habits,
  onStepHabit,
  onAddHabit,
  onDeleteHabit,
  onResetDay,
}) => {
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState('8');
  const [unit, setUnit] = useState('glasses');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onAddHabit({
      label: label.trim(),
      target: Math.max(1, Number(target) || 1),
      current: 0,
      unit: unit.trim() || 'times',
    });
    setLabel('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900">Add Daily Goal</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track hydration, steps, reading, or personal routines.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="habit-label" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Routine Name
            </label>
            <input
              id="habit-label"
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Stretch Break"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="habit-target" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Daily Target
              </label>
              <input
                id="habit-target"
                type="number"
                min={1}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="habit-unit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Unit
              </label>
              <input
                id="habit-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="mins, glasses..."
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Routine
          </button>
        </form>
      </section>

      <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Today’s Wellness Check-In</h2>
            <p className="text-xs text-slate-500 mt-0.5">Tap + to log progress through the day.</p>
          </div>
          {habits.length > 0 && (
            <button
              type="button"
              onClick={onResetDay}
              className="min-h-[38px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Today
            </button>
          )}
        </div>

        {habits.length === 0 ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">No daily goals added yet</p>
            <p className="text-xs text-slate-500">
              Add your own routines like water intake, walking, or reading on the left.
            </p>
          </div>
        ) : (
        <div className="space-y-4">
          {habits.map((h) => {
            const pct = Math.min(100, Math.round((h.current / Math.max(1, h.target)) * 100));
            const stepSize = h.target >= 1000 ? 500 : h.target >= 30 ? 5 : 1;
            const done = h.current >= h.target;
            return (
              <div key={h.id} className="rounded-xl border border-slate-200/80 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-display font-bold text-slate-900">{h.label}</h3>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {h.current.toLocaleString()} / {h.target.toLocaleString()} {h.unit} · {pct}%
                      {done ? ' · Goal reached' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onStepHabit(h.id, -stepSize)}
                      aria-label={`Decrease ${h.label}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepHabit(h.id, stepSize)}
                      aria-label={`Increase ${h.label}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHabit(h.id)}
                      aria-label={`Remove ${h.label}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      done ? 'bg-emerald-600' : 'bg-[#2E1AA6]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
};
