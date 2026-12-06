import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { BudgetCategory, BudgetTransaction, TransactionType } from '../types';

interface BudgetToolProps {
  transactions: BudgetTransaction[];
  monthlyLimit: number;
  currencySymbol: string;
  onAddTransaction: (tx: Omit<BudgetTransaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateMonthlyLimit: (limit: number) => void;
}

const EXPENSE_CATEGORIES: BudgetCategory[] = [
  'Groceries',
  'Housing',
  'Dining',
  'Transport',
  'Utilities',
  'Health',
  'Gifts & Events',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES: BudgetCategory[] = ['Salary', 'Freelance', 'Other'];

const CATEGORY_COLORS: Record<string, string> = {
  Groceries: '#10B981',
  Housing: '#3B82F6',
  Dining: '#F59E0B',
  Transport: '#6366F1',
  Utilities: '#06B6D4',
  Health: '#EC4899',
  'Gifts & Events': '#8B5CF6',
  Entertainment: '#F97316',
  Salary: '#16A34A',
  Freelance: '#0D9488',
  Other: '#64748B',
};

export const BudgetTool: React.FC<BudgetToolProps> = ({
  transactions,
  monthlyLimit,
  currencySymbol,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateMonthlyLimit,
}) => {
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<BudgetCategory>('Groceries');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');
  const [filterCat, setFilterCat] = useState<string>('All');
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitDraft, setLimitDraft] = useState(String(monthlyLimit));

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const netBalance = income - expenses;
    const budgetRemaining = monthlyLimit - expenses;
    const budgetPct = monthlyLimit > 0 ? Math.min(100, (expenses / monthlyLimit) * 100) : 0;
    const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;
    return { income, expenses, netBalance, budgetRemaining, budgetPct, savingsRate };
  }, [transactions, monthlyLimit]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<BudgetCategory, number>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
      });
    const entries = Array.from(map.entries())
      .map(([cat, total]) => ({
        category: cat,
        total,
        pct: totals.expenses > 0 ? (total / totals.expenses) * 100 : 0,
        color: CATEGORY_COLORS[cat] ?? '#64748B',
      }))
      .sort((a, b) => b.total - a.total);
    return entries;
  }, [transactions, totals.expenses]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        if (filterType !== 'all' && t.type !== filterType) return false;
        if (filterCat !== 'All' && t.category !== filterCat) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, filterType, filterCat]);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setTxType(nextType);
    setCategory(nextType === 'expense' ? 'Groceries' : 'Salary');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    const parsedAmount = Number(amount);
    if (!trimmed || !parsedAmount || parsedAmount <= 0) return;

    onAddTransaction({
      title: trimmed,
      amount: parsedAmount,
      type: txType,
      category,
      date,
      note: note.trim() || undefined,
    });
    setTitle('');
    setAmount('');
    setNote('');
  };

  const handleSaveLimit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(limitDraft);
    if (val > 0) {
      onUpdateMonthlyLimit(val);
    }
    setEditingLimit(false);
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'];
    const rows = transactions.map((t) => [
      t.date,
      `"${t.title.replace(/"/g, '""')}"`,
      t.type,
      t.category,
      t.type === 'expense' ? (-t.amount).toFixed(2) : t.amount.toFixed(2),
      `"${(t.note ?? '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daily-buddy-budget-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Compute SVG donut chart segments
  const donutSegments = useMemo(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return categoryBreakdown.map((item) => {
      const length = (item.pct / 100) * circumference;
      const seg = {
        ...item,
        dashArray: `${Math.max(0, length - 2)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [categoryBreakdown]);

  const hasBudgetLimit = monthlyLimit > 0;
  const budgetStatusLabel = !hasBudgetLimit
    ? 'Set your monthly limit'
    : totals.budgetRemaining < 0
      ? 'Over monthly budget'
      : totals.budgetPct >= 85
        ? 'Approaching limit'
        : 'On track';

  const numLocale = currencySymbol === '₹' ? 'en-IN' : undefined;

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Net Cashflow</p>
          <p
            className={`mt-1.5 text-2xl font-display font-bold tabular-nums ${
              totals.netBalance >= 0 ? 'text-slate-900' : 'text-rose-700'
            }`}
          >
            {totals.netBalance < 0 ? '-' : ''}
            {currencySymbol}
            {Math.abs(totals.netBalance).toLocaleString(numLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Savings rate {totals.savingsRate}%
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Total Income</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-emerald-700 tabular-nums">
            +{currencySymbol}
            {totals.income.toLocaleString(numLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Total Spent</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {currencySymbol}
            {totals.expenses.toLocaleString(numLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Safe to Spend</p>
            <button
              type="button"
              onClick={() => {
                setLimitDraft(monthlyLimit > 0 ? String(monthlyLimit) : '');
                setEditingLimit(true);
              }}
              aria-label="Edit monthly budget limit"
              className="text-xs font-semibold text-indigo-700 hover:underline flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" />
              {hasBudgetLimit ? 'Edit' : 'Set'}
            </button>
          </div>
          <p
            className={`mt-1.5 text-2xl font-display font-bold tabular-nums ${
              !hasBudgetLimit
                ? 'text-slate-400'
                : totals.budgetRemaining < 0
                  ? 'text-rose-700'
                  : 'text-indigo-700'
            }`}
          >
            {!hasBudgetLimit ? (
              'Not set'
            ) : (
              <>
                {totals.budgetRemaining < 0 ? '-' : ''}
                {currencySymbol}
                {Math.abs(totals.budgetRemaining).toLocaleString(numLocale, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </>
            )}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{budgetStatusLabel}</p>
        </div>
      </div>

      {/* Monthly Budget Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-display font-bold text-slate-900">
              Monthly Spending Limit
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {hasBudgetLimit ? (
                <>
                  {currencySymbol}
                  {totals.expenses.toLocaleString(numLocale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  spent of {currencySymbol}
                  {monthlyLimit.toLocaleString(numLocale)} limit · {Math.round(totals.budgetPct)}% used ·{' '}
                  {budgetStatusLabel}
                </>
              ) : (
                'Enter your own monthly budget limit below to track your spending progress.'
              )}
            </p>
          </div>

          {(editingLimit || !hasBudgetLimit) && (
            <form onSubmit={handleSaveLimit} className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                step={100}
                placeholder={`e.g. 25000`}
                value={limitDraft === '0' ? '' : limitDraft}
                onChange={(e) => setLimitDraft(e.target.value)}
                className="w-36 h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold whitespace-nowrap"
              >
                {hasBudgetLimit ? 'Save' : 'Set Budget'}
              </button>
              {hasBudgetLimit && (
                <button
                  type="button"
                  onClick={() => setEditingLimit(false)}
                  className="h-10 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
              )}
            </form>
          )}
        </div>

        <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              totals.budgetRemaining < 0
                ? 'bg-rose-600'
                : totals.budgetPct >= 85
                  ? 'bg-amber-500'
                  : 'bg-[#2E1AA6]'
            }`}
            style={{ width: `${Math.min(100, totals.budgetPct)}%` }}
          />
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Log Transaction + Category Chart */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">Record Transaction</h2>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeSwitch('expense')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  txType === 'expense'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('income')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  txType === 'income'
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Income
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label htmlFor="tx-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description
                </label>
                <input
                  id="tx-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={txType === 'expense' ? 'e.g. Trader Joe’s Market' : 'e.g. Client Retainer'}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tx-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Amount ({currencySymbol})
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    min={0.01}
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tx-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="tx-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BudgetCategory)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                >
                  {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tx-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Note (optional)
                </label>
                <input
                  id="tx-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Receipt details or split note"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                {txType === 'expense' ? 'Add Expense' : 'Add Income'}
              </button>
            </form>
          </section>

          {/* Category Spending Breakdown */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <h2 className="text-lg font-display font-bold text-slate-900">Spending Breakdown</h2>

            {categoryBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">Add an expense to see category insights.</p>
            ) : (
              <>
                <div className="flex items-center justify-center">
                  <div className="relative w-40 h-40">
                    <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                      <circle cx="70" cy="70" r="56" fill="none" stroke="#F1F5F9" strokeWidth="18" />
                      {donutSegments.map((seg) => (
                        <circle
                          key={seg.category}
                          cx="70"
                          cy="70"
                          r="56"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="18"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          strokeLinecap="butt"
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[11px] font-medium text-slate-500">Total Spent</span>
                      <span className="text-base font-display font-bold text-slate-900 tabular-nums">
                        {currencySymbol}
                        {totals.expenses.toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-3">
                  {categoryBreakdown.map((row) => (
                    <li key={row.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{row.category}</span>
                        <span className="text-slate-600 tabular-nums">
                          {currencySymbol}
                          {row.total.toFixed(2)} · {Math.round(row.pct)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        {/* Right: Transaction Ledger */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900">Transaction Ledger</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Showing {filteredTransactions.length} of {transactions.length} entries
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['all', 'expense', 'income'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    filterType === t
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income'}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter transactions by category"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Categories</option>
              {[...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No transactions match your current filter.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{tx.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {tx.category}
                          <span aria-hidden="true"> · </span>
                          {tx.date}
                          {tx.note && (
                            <>
                              <span aria-hidden="true"> · </span>
                              {tx.note}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-mono font-semibold tabular-nums ${
                          isIncome ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {currencySymbol}
                        {tx.amount.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`Delete ${tx.title}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
