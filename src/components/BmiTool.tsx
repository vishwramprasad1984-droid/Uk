import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export const BmiTool: React.FC = () => {
  const [unitMode, setUnitMode] = useState<'metric' | 'imperial'>('metric');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');

  const result = useMemo(() => {
    const w = Number(weightKg);
    if (!w || w <= 0) return null;

    let meters = 0;
    if (unitMode === 'metric') {
      const cm = Number(heightCm);
      if (!cm || cm <= 0) return null;
      meters = cm / 100;
    } else {
      const ft = Number(heightFt) || 0;
      const inch = Number(heightIn) || 0;
      const totalInches = ft * 12 + inch;
      if (totalInches <= 0) return null;
      meters = totalInches * 0.0254;
    }

    const bmi = w / (meters * meters);
    let category: string;
    let colorClass: string;

    if (bmi < 18.5) {
      category = 'Underweight';
      colorClass = 'text-sky-700';
    } else if (bmi < 25) {
      category = 'Normal weight';
      colorClass = 'text-emerald-700';
    } else if (bmi < 30) {
      category = 'Overweight';
      colorClass = 'text-amber-700';
    } else {
      category = 'Obese';
      colorClass = 'text-rose-700';
    }

    const minHealthy = 18.5 * meters * meters;
    const maxHealthy = 24.9 * meters * meters;
    const markerPct = Math.min(100, Math.max(0, ((bmi - 12) / (40 - 12)) * 100));

    return {
      bmi,
      category,
      colorClass,
      minHealthy,
      maxHealthy,
      markerPct,
    };
  }, [unitMode, weightKg, heightCm, heightFt, heightIn]);

  const handleReset = () => {
    setWeightKg('');
    setHeightCm('');
    setHeightFt('');
    setHeightIn('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Your Measurements</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your height and weight to check your BMI.
            </p>
          </div>
          {(weightKg || heightCm || heightFt || heightIn) && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setUnitMode('metric')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              unitMode === 'metric'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Centimeters (cm)
          </button>
          <button
            type="button"
            onClick={() => setUnitMode('imperial')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              unitMode === 'imperial'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Feet & Inches
          </button>
        </div>

        <div className="space-y-4">
          {unitMode === 'metric' ? (
            <div>
              <label htmlFor="bmi-cm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Height (cm)
              </label>
              <input
                id="bmi-cm"
                type="number"
                min={30}
                max={260}
                step="0.5"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="Enter height in cm"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bmi-ft" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Feet (ft)
                </label>
                <input
                  id="bmi-ft"
                  type="number"
                  min={1}
                  max={8}
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                  placeholder="ft"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="bmi-in" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Inches (in)
                </label>
                <input
                  id="bmi-in"
                  type="number"
                  min={0}
                  max={11}
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                  placeholder="in"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="bmi-weight" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Weight (kg)
            </label>
            <input
              id="bmi-weight"
              type="number"
              min={10}
              max={300}
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Enter weight in kg"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Enter your height and weight</p>
            <p className="text-xs text-slate-500">
              Your BMI score, category, and healthy weight range will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">Body Mass Index (BMI)</p>
              <div className="flex items-baseline gap-3 mt-1">
                <p className="text-4xl font-display font-extrabold text-slate-900 tabular-nums">
                  {result.bmi.toFixed(1)}
                </p>
                <span className={`text-base font-display font-bold ${result.colorClass}`}>
                  {result.category}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative h-3 rounded-full overflow-hidden flex">
                <div className="w-[23%] bg-sky-400" />
                <div className="w-[23%] bg-emerald-500" />
                <div className="w-[18%] bg-amber-400" />
                <div className="flex-1 bg-rose-500" />
              </div>
              <div className="relative h-3">
                <div
                  className="absolute -top-1 w-3 h-3 rounded-full bg-slate-900 border-2 border-white shadow"
                  style={{ left: `calc(${result.markerPct}% - 6px)` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>Underweight &lt;18.5</span>
                <span>Normal 18.5–24.9</span>
                <span>Overweight 25–29.9</span>
                <span>Obese 30+</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">Healthy Weight Range for Your Height</p>
              <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                {result.minHealthy.toFixed(1)} kg – {result.maxHealthy.toFixed(1)} kg
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
