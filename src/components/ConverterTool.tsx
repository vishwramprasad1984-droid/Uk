import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

type UnitGroup = 'length' | 'weight' | 'temperature' | 'cooking';

interface UnitDef {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const UNIT_GROUPS: Record<UnitGroup, { label: string; units: UnitDef[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'm', label: 'Meters (m)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'Kilometers (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cm', label: 'Centimeters (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'ft', label: 'Feet (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'in', label: 'Inches (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
      { id: 'mi', label: 'Miles (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'g', label: 'Grams (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'lb', label: 'Pounds (lb)', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
      { id: 'oz', label: 'Ounces (oz)', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  cooking: {
    label: 'Kitchen & Volume',
    units: [
      { id: 'ml', label: 'Milliliters (mL)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'l', label: 'Liters (L)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cup', label: 'US Cups', toBase: (v) => v * 236.588, fromBase: (v) => v / 236.588 },
      { id: 'tbsp', label: 'Tablespoons (tbsp)', toBase: (v) => v * 14.7868, fromBase: (v) => v / 14.7868 },
      { id: 'tsp', label: 'Teaspoons (tsp)', toBase: (v) => v * 4.92892, fromBase: (v) => v / 4.92892 },
    ],
  },
};

export const ConverterTool: React.FC = () => {
  const [group, setGroup] = useState<UnitGroup>('cooking');
  const [fromId, setFromId] = useState('cup');
  const [toId, setToId] = useState('ml');
  const [rawValue, setRawValue] = useState('1');

  const currentUnits = UNIT_GROUPS[group].units;

  const handleGroupChange = (nextGroup: UnitGroup) => {
    setGroup(nextGroup);
    setFromId(UNIT_GROUPS[nextGroup].units[0].id);
    setToId(UNIT_GROUPS[nextGroup].units[1].id);
    setRawValue('1');
  };

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const result = useMemo(() => {
    const num = Number(rawValue);
    if (Number.isNaN(num)) return '—';
    const fromDef = currentUnits.find((u) => u.id === fromId) ?? currentUnits[0];
    const toDef = currentUnits.find((u) => u.id === toId) ?? currentUnits[1];
    const converted = toDef.fromBase(fromDef.toBase(num));
    return Number(converted.toFixed(4)).toString();
  }, [rawValue, fromId, toId, currentUnits]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        {(Object.keys(UNIT_GROUPS) as UnitGroup[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleGroupChange(key)}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              group === key
                ? 'bg-[#2E1AA6] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {UNIT_GROUPS[key].label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-3xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-2">
            <label htmlFor="conv-from-val" className="block text-xs font-semibold text-slate-700">
              From Value
            </label>
            <input
              id="conv-from-val"
              type="number"
              step="any"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-lg font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
            />
            <select
              aria-label="Source unit"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="min-h-[46px] min-w-[46px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 flex items-center justify-center self-center md:mb-6 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Converted Result</span>
            <div className="w-full h-12 px-4 rounded-xl border border-indigo-200 bg-indigo-50/60 flex items-center text-lg font-mono font-bold text-[#1E1068] tabular-nums">
              {result}
            </div>
            <select
              aria-label="Target unit"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
