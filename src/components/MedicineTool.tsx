import React, { useState } from 'react';
import { Check, Pill, Plus, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { MedicineReminder } from '../types';
import { playAlarmTone } from '../utils/alarmAudio';

interface MedicineToolProps {
  medicines: MedicineReminder[];
  onAdd: (med: Omit<MedicineReminder, 'id'>) => void;
  onToggleTaken: (id: string) => void;
  onDelete: (id: string) => void;
  onResetDay: () => void;
}

export const MedicineTool: React.FC<MedicineToolProps> = ({
  medicines,
  onAdd,
  onToggleTaken,
  onDelete,
  onResetDay,
}) => {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('09:00');
  const [timing, setTiming] = useState<MedicineReminder['timing']>('After meal');

  const takenCount = medicines.filter((m) => m.takenToday).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      dosage: dosage.trim() || '1 dose',
      time,
      timing,
      takenToday: false,
    });
    setName('');
    setDosage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900">Add Medicine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your daily dosage schedule and mark doses taken.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="med-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Medicine Name
            </label>
            <input
              id="med-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter medicine name"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="med-dose" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Dosage
              </label>
              <input
                id="med-dose"
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g. 1 tablet"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="med-time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Time
              </label>
              <input
                id="med-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="med-timing" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Meal Instruction
            </label>
            <select
              id="med-timing"
              value={timing}
              onChange={(e) => setTiming(e.target.value as MedicineReminder['timing'])}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            >
              <option value="After meal">After meal</option>
              <option value="Before meal">Before meal</option>
              <option value="Empty stomach">Empty stomach</option>
              <option value="Anytime">Anytime</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Save Medicine
          </button>
        </form>
      </section>

      <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Today’s Schedule</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {takenCount} of {medicines.length} doses taken today
            </p>
          </div>
          {medicines.length > 0 && (
            <button
              type="button"
              onClick={onResetDay}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Today
            </button>
          )}
        </div>

        {medicines.length === 0 ? (
          <div className="py-12 text-center">
            <Pill className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No medicines scheduled</p>
            <p className="text-xs text-slate-500 mt-1">
              Add your daily prescriptions or vitamins on the left.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {[...medicines]
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((m) => (
                <li key={m.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleTaken(m.id)}
                      aria-label={m.takenToday ? `Unmark ${m.name}` : `Mark ${m.name} taken`}
                      className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl shrink-0"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                          m.takenToday
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 bg-white hover:border-indigo-500'
                        }`}
                      >
                        {m.takenToday && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          m.takenToday ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {m.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {m.time} · {m.dosage} · {m.timing}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => playAlarmTone('chime')}
                      aria-label={`Test chime for ${m.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(m.id)}
                      aria-label={`Delete ${m.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
};
