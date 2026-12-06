import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Trash2, Users } from 'lucide-react';

interface SplitToolProps {
  currencySymbol: string;
}

interface Participant {
  id: string;
  name: string;
  paid: number;
}

export const SplitTool: React.FC<SplitToolProps> = ({ currencySymbol }) => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [name, setName] = useState('');
  const [paid, setPaid] = useState('');

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const paidNum = Math.max(0, Number(paid) || 0);
    setParticipants((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, name: trimmed, paid: paidNum },
    ]);
    setName('');
    setPaid('');
  };

  const summary = useMemo(() => {
    if (participants.length === 0) return null;
    const total = participants.reduce((s, p) => s + p.paid, 0);
    const share = total / participants.length;

    const debtors: Array<{ name: string; amount: number }> = [];
    const creditors: Array<{ name: string; amount: number }> = [];

    participants.forEach((p) => {
      const diff = Number((p.paid - share).toFixed(2));
      if (diff < -0.01) {
        debtors.push({ name: p.name, amount: Math.abs(diff) });
      } else if (diff > 0.01) {
        creditors.push({ name: p.name, amount: diff });
      }
    });

    const settlements: Array<{ from: string; to: string; amount: number }> = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const payAmt = Math.min(debtors[i].amount, creditors[j].amount);
      if (payAmt > 0.01) {
        settlements.push({
          from: debtors[i].name,
          to: creditors[j].name,
          amount: payAmt,
        });
      }
      debtors[i].amount -= payAmt;
      creditors[j].amount -= payAmt;
      if (debtors[i].amount <= 0.01) i += 1;
      if (creditors[j].amount <= 0.01) j += 1;
    }

    return { total, share, settlements };
  }, [participants]);

  const fmt = (n: number) =>
    `${currencySymbol}${n.toLocaleString(numLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900">Add Person & Paid Amount</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter each person and how much they paid (enter 0 if they haven’t paid yet).
          </p>
        </div>

        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label htmlFor="split-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Person Name
            </label>
            <input
              id="split-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter person name"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="split-paid" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Amount Paid ({currencySymbol})
            </label>
            <input
              id="split-paid"
              type="number"
              min={0}
              step="0.01"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              placeholder="0"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Person
          </button>
        </form>
      </section>

      <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6">
        {!summary ? (
          <div className="py-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No people added yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Add group members on the left to calculate equal shares and settlements.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap gap-6">
                <div>
                  <p className="text-xs text-slate-500">Total Group Spend</p>
                  <p className="text-2xl font-display font-extrabold text-slate-900 tabular-nums mt-0.5">
                    {fmt(summary.total)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Equal Share / Person</p>
                  <p className="text-2xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-0.5">
                    {fmt(summary.share)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setParticipants([])}
                className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-600 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Group
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-display font-bold text-slate-900">Participants</h3>
              <ul className="divide-y divide-slate-100">
                {participants.map((p) => (
                  <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-900 truncate">{p.name}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-mono font-semibold text-slate-700 tabular-nums">
                        Paid {fmt(p.paid)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setParticipants((prev) => prev.filter((item) => item.id !== p.id))}
                        aria-label={`Remove ${p.name}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <h3 className="text-sm font-display font-bold text-slate-900">Settlement Plan</h3>
              {summary.settlements.length === 0 ? (
                <p className="text-xs text-emerald-700 font-medium">
                  Everyone is settled up equally.
                </p>
              ) : (
                <ul className="space-y-2">
                  {summary.settlements.map((s, idx) => (
                    <li
                      key={`${s.from}-${s.to}-${idx}`}
                      className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-800 min-w-0 truncate">
                        <span className="truncate">{s.from}</span>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{s.to}</span>
                      </span>
                      <span className="font-mono font-bold text-[#2E1AA6] tabular-nums shrink-0">
                        {fmt(s.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
