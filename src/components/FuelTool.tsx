import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface FuelToolProps {
  currencySymbol: string;
}

export const FuelTool: React.FC<FuelToolProps> = ({ currencySymbol }) => {
  const [distanceKm, setDistanceKm] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const [passengers, setPassengers] = useState('1');

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  const result = useMemo(() => {
    const dist = Number(distanceKm);
    const mil = Number(mileage);
    const price = Number(fuelPrice);
    const pax = Math.max(1, Number(passengers) || 1);
    if (!dist || dist <= 0 || !mil || mil <= 0 || !price || price <= 0) return null;

    const fuelNeeded = dist / mil;
    const totalCost = fuelNeeded * price;
    const costPerKm = totalCost / dist;
    const perPerson = totalCost / pax;

    return { fuelNeeded, totalCost, costPerKm, perPerson, pax };
  }, [distanceKm, mileage, fuelPrice, passengers]);

  const fmt = (n: number) =>
    `${currencySymbol}${n.toLocaleString(numLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Trip & Vehicle Info</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Estimate petrol or diesel cost for any commute or road trip.
            </p>
          </div>
          {(distanceKm || mileage || fuelPrice) && (
            <button
              type="button"
              onClick={() => {
                setDistanceKm('');
                setMileage('');
                setFuelPrice('');
                setPassengers('1');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="fuel-dist" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trip Distance (km)
            </label>
            <input
              id="fuel-dist"
              type="number"
              min={0}
              step="any"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              placeholder="Enter distance in km"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fuel-mileage" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mileage (km / Litre)
              </label>
              <input
                id="fuel-mileage"
                type="number"
                min={0}
                step="0.5"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="km/L"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="fuel-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Fuel Price ({currencySymbol} / L)
              </label>
              <input
                id="fuel-price"
                type="number"
                min={0}
                step="0.5"
                value={fuelPrice}
                onChange={(e) => setFuelPrice(e.target.value)}
                placeholder="Price per litre"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fuel-pax" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Split Between People
            </label>
            <input
              id="fuel-pax"
              type="number"
              min={1}
              max={20}
              value={passengers}
              onChange={(e) => setPassengers(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Enter distance, mileage, and fuel price</p>
            <p className="text-xs text-slate-500">
              Total fuel required, trip expense, and per-person split will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Fuel Cost</p>
              <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                {fmt(result.totalCost)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Fuel Needed</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {result.fuelNeeded.toFixed(2)} L
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Cost per km</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.costPerKm)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Per Person ({result.pax})</p>
                <p className="text-base font-mono font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {fmt(result.perPerson)}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
