import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface EmiToolProps {
  currencySymbol: string;
}

export const EmiTool: React.FC<EmiToolProps> = ({ currencySymbol }) => {
  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  const result = useMemo(() => {
    const p = Number(principal);
    const rAnnual = Number(annualRate);
    const t = Number(tenure);
    if (!p || p <= 0 || !t || t <= 0 || Number.isNaN(rAnnual) || rAnnual < 0) {
      return null;
    }

    const n = tenureUnit === 'years' ? Math.round(t * 12) : Math.round(t);
    if (n <= 0) return null;

    const monthlyRate = rAnnual / 12 / 100;
    let emi: number;
    if (monthlyRate === 0) {
      emi = p / n;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      emi = (p * monthlyRate * factor) / (factor - 1);
    }

    const totalPayment = emi * n;
    const totalInterest = Math.max(0, totalPayment - p);
    const principalPct = totalPayment > 0 ? (p / totalPayment) * 100 : 100;

    return {
      emi,
      totalInterest,
      totalPayment,
      months: n,
      principalPct,
      interestPct: 100 - principalPct,
    };
  }, [principal, annualRate, tenure, tenureUnit]);

  const handleReset = () => {
    setPrincipal('');
    setAnnualRate('');
    setTenure('');
  };

  const fmt = (val: number) =>
    `${currencySymbol}${val.toLocaleString(numLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Loan Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your loan amount, interest rate, and tenure.
            </p>
          </div>
          {(principal || annualRate || tenure) && (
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

        <div className="space-y-4">
          <div>
            <label htmlFor="emi-principal" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Loan Amount ({currencySymbol})
            </label>
            <input
              id="emi-principal"
              type="number"
              min={0}
              step="1000"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="Enter loan amount"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="emi-rate" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Interest Rate (% per annum)
            </label>
            <input
              id="emi-rate"
              type="number"
              min={0}
              max={60}
              step="0.1"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
              placeholder="Enter annual interest rate"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="emi-tenure" className="text-xs font-semibold text-slate-700">
                Loan Tenure
              </label>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                {(['years', 'months'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setTenureUnit(unit)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      tenureUnit === unit
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {unit === 'years' ? 'Years' : 'Months'}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="emi-tenure"
              type="number"
              min={1}
              step="1"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              placeholder={tenureUnit === 'years' ? 'Enter years' : 'Enter months'}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Enter your loan details to calculate EMI</p>
            <p className="text-xs text-slate-500">
              Monthly installment, total interest, and total payable amount will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-xs font-semibold text-slate-500">Monthly EMI ({result.months} months)</p>
              <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                {fmt(result.emi)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Principal Amount</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(Number(principal))}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Interest</p>
                <p className="text-base font-mono font-semibold text-amber-700 tabular-nums mt-0.5">
                  {fmt(result.totalInterest)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Payable</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.totalPayment)}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                <span>Principal {Math.round(result.principalPct)}%</span>
                <span>Interest {Math.round(result.interestPct)}%</span>
              </div>
              <div className="h-3 rounded-full bg-amber-400 overflow-hidden">
                <div
                  className="h-full bg-[#2E1AA6]"
                  style={{ width: `${result.principalPct}%` }}
                />
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
