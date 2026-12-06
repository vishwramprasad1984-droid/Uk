import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface GstToolProps {
  currencySymbol: string;
}

export const GstTool: React.FC<GstToolProps> = ({ currencySymbol }) => {
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('18');

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  const result = useMemo(() => {
    const val = Number(amount);
    const gstPct = Number(rate);
    if (!val || val <= 0 || Number.isNaN(gstPct) || gstPct < 0) return null;

    if (mode === 'exclusive') {
      const gstAmount = (val * gstPct) / 100;
      const total = val + gstAmount;
      return {
        netAmount: val,
        gstAmount,
        cgst: gstAmount / 2,
        sgst: gstAmount / 2,
        totalAmount: total,
      };
    }

    const netAmount = val / (1 + gstPct / 100);
    const gstAmount = val - netAmount;
    return {
      netAmount,
      gstAmount,
      cgst: gstAmount / 2,
      sgst: gstAmount / 2,
      totalAmount: val,
    };
  }, [amount, rate, mode]);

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
            <h2 className="text-lg font-display font-bold text-slate-900">GST Inputs</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add GST to a base price or extract GST from a total bill.
            </p>
          </div>
          {amount && (
            <button
              type="button"
              onClick={() => setAmount('')}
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
            onClick={() => setMode('exclusive')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'exclusive'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Add GST (+GST)
          </button>
          <button
            type="button"
            onClick={() => setMode('inclusive')}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'inclusive'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Remove GST (Incl.)
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="gst-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {mode === 'exclusive' ? `Base Amount (${currencySymbol})` : `Total Inclusive Amount (${currencySymbol})`}
            </label>
            <input
              id="gst-amount"
              type="number"
              min={0}
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">GST Rate (%)</span>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {['5', '12', '18', '28'].map((slab) => (
                <button
                  key={slab}
                  type="button"
                  onClick={() => setRate(slab)}
                  className={`min-h-[40px] rounded-xl text-xs font-bold tabular-nums transition-colors ${
                    rate === slab
                      ? 'bg-[#2E1AA6] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
            <input
              aria-label="Custom GST percentage"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="Custom GST %"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Enter an amount to calculate GST</p>
            <p className="text-xs text-slate-500">
              Net price, CGST, SGST, total tax, and final payable amount will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {mode === 'exclusive' ? 'Final Amount (With GST)' : 'Original Base Price (Before GST)'}
              </p>
              <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                {fmt(mode === 'exclusive' ? result.totalAmount : result.netAmount)}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Net Price</p>
                <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.netAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">CGST ({Number(rate) / 2}%)</p>
                <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.cgst)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">SGST ({Number(rate) / 2}%)</p>
                <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {fmt(result.sgst)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total GST ({rate}%)</p>
                <p className="text-sm font-mono font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {fmt(result.gstAmount)}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
