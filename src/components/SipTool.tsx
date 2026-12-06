import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface SipToolProps {
  currencySymbol: string;
}

export const SipTool: React.FC<SipToolProps> = ({ currencySymbol }) => {
  const [mode, setMode] = useState<'sip' | 'lumpsum'>('sip');
  const [amount, setAmount] = useState('');
  const [returnRate, setReturnRate] = useState('');
  const [years, setYears] = useState('');

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  const result = useMemo(() => {
    const p = Number(amount);
    const r = Number(returnRate);
    const y = Number(years);
    if (!p || p <= 0 || !y || y <= 0 || Number.isNaN(r) || r < 0) return null;

    let invested = 0;
    let maturity = 0;

    if (mode === 'sip') {
      const months = Math.round(y * 12);
      invested = p * months;
      const i = r / 12 / 100;
      if (i === 0) {
        maturity = invested;
      } else {
        maturity = p * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
      }
    } else {
      invested = p;
      maturity = p * Math.pow(1 + r / 100, y);
    }

    const gains = Math.max(0, maturity - invested);
    const investedPct = maturity > 0 ? (invested / maturity) * 100 : 100;

    return {
      invested,
      gains,
      maturity,
      investedPct,
      gainsPct: 100 - investedPct,
    };
  }, [mode, amount, returnRate, years]);

  const fmt = (n: number) =>
    `${currencySymbol}${n.toLocaleString(numLocale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Investment Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Estimate returns for Monthly SIP or Lump-Sum / FD.
            </p>
          </div>
          {(amount || returnRate || years) && (
            <button
              type="button"
              onClick={() => {
                setAmount('');
                setReturnRate('');
                setYears('');
              }}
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
            onClick={() => setMode('sip')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'sip'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly SIP
          </button>
          <button
            type="button"
            onClick={() => setMode('lumpsum')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'lumpsum'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lump-Sum / FD
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="sip-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {mode === 'sip' ? `Monthly Investment (${currencySymbol})` : `One-Time Investment (${currencySymbol})`}
            </label>
            <input
              id="sip-amount"
              type="number"
              min={0}
              step="500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="sip-rate" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Expected Annual Return (% p.a.)
            </label>
            <input
              id="sip-rate"
              type="number"
              min={0}
              max={60}
              step="0.5"
              value={returnRate}
              onChange={(e) => setReturnRate(e.target.value)}
              placeholder="Enter expected return %"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="sip-years" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Time Period (Years)
            </label>
            <input
              id="sip-years"
              type="number"
              min={1}
              max={60}
              step="1"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              placeholder="Enter years"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Enter your investment plan</p>
            <p className="text-xs text-slate-500">
              Projected maturity value, total invested, and estimated wealth gain will appear here.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-xs font-semibold text-slate-500">Estimated Maturity Value</p>
              <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                {fmt(result.maturity)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Total Invested</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.invested)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Estimated Returns</p>
                <p className="text-base font-mono font-semibold text-emerald-700 tabular-nums mt-0.5">
                  +{fmt(result.gains)}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                <span>Invested {Math.round(result.investedPct)}%</span>
                <span>Returns {Math.round(result.gainsPct)}%</span>
              </div>
              <div className="h-3 rounded-full bg-emerald-500 overflow-hidden">
                <div
                  className="h-full bg-[#2E1AA6]"
                  style={{ width: `${result.investedPct}%` }}
                />
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
