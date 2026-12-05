import React, { useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';

interface CalculatorToolProps {
  currencySymbol: string;
}

export const CalculatorTool: React.FC<CalculatorToolProps> = ({ currencySymbol }) => {
  const [mode, setMode] = useState<'standard' | 'tip' | 'discount'>('standard');

  // Standard calculator state
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  // Tip splitter state
  const [billAmount, setBillAmount] = useState('1250');
  const [tipPct, setTipPct] = useState(10);
  const [splitPeople, setSplitPeople] = useState(2);

  // Discount calculator state
  const [origPrice, setOrigPrice] = useState('2499');
  const [discountPct, setDiscountPct] = useState('20');
  const [taxPct, setTaxPct] = useState('18');

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display.length < 14 ? display + digit : display);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const backspace = () => {
    if (waitingForOperand) return;
    if (display.length <= 1) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const compute = (left: number, right: number, op: string): number => {
    switch (op) {
      case '+':
        return left + right;
      case '-':
        return left - right;
      case '×':
        return left * right;
      case '÷':
        return right === 0 ? 0 : left / right;
      default:
        return right;
    }
  };

  const handleOperator = (nextOp: string) => {
    const currentVal = parseFloat(display);
    if (prevValue === null) {
      setPrevValue(currentVal);
    } else if (operator && !waitingForOperand) {
      const result = compute(prevValue, currentVal, operator);
      const formatted = Number(result.toFixed(8)).toString();
      setDisplay(formatted);
      setPrevValue(result);
    }
    setWaitingForOperand(true);
    setOperator(nextOp);
  };

  const handleEquals = () => {
    if (operator === null || prevValue === null) return;
    const currentVal = parseFloat(display);
    const result = compute(prevValue, currentVal, operator);
    const formatted = Number(result.toFixed(8)).toString();
    setHistory((prev) => [`${prevValue} ${operator} ${currentVal} = ${formatted}`, ...prev].slice(0, 8));
    setDisplay(formatted);
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  const handlePercent = () => {
    const val = parseFloat(display) / 100;
    setDisplay(Number(val.toFixed(8)).toString());
  };

  const handleToggleSign = () => {
    const val = parseFloat(display) * -1;
    setDisplay(String(val));
  };

  // Tip calculations
  const parsedBill = Math.max(0, Number(billAmount) || 0);
  const tipValue = (parsedBill * tipPct) / 100;
  const totalWithTip = parsedBill + tipValue;
  const perPerson = splitPeople > 0 ? totalWithTip / splitPeople : totalWithTip;

  // Discount calculations
  const parsedOrig = Math.max(0, Number(origPrice) || 0);
  const parsedDisc = Math.min(100, Math.max(0, Number(discountPct) || 0));
  const parsedTax = Math.max(0, Number(taxPct) || 0);
  const savings = (parsedOrig * parsedDisc) / 100;
  const afterDiscount = parsedOrig - savings;
  const finalPrice = afterDiscount * (1 + parsedTax / 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        {[
          { id: 'standard', label: 'Standard' },
          { id: 'tip', label: 'Tip & Split' },
          { id: 'discount', label: 'Shopping Discount' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as typeof mode)}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-[#2E1AA6] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'standard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="rounded-2xl bg-[#1E1068] text-white p-5 text-right">
              <p className="text-xs font-mono text-indigo-200 h-5 truncate">
                {prevValue !== null && operator ? `${prevValue} ${operator}` : ''}
              </p>
              <p className="text-4xl font-mono font-bold tracking-tight tabular-nums truncate mt-1">
                {display}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={clearAll}
                className="h-14 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm"
              >
                AC
              </button>
              <button
                type="button"
                onClick={handleToggleSign}
                className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                +/-
              </button>
              <button
                type="button"
                onClick={handlePercent}
                className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                %
              </button>
              <button
                type="button"
                onClick={() => handleOperator('÷')}
                className="h-14 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-lg"
              >
                ÷
              </button>

              {['7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => inputDigit(d)}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 font-mono font-semibold text-lg"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleOperator('×')}
                className="h-14 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-lg"
              >
                ×
              </button>

              {['4', '5', '6'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => inputDigit(d)}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 font-mono font-semibold text-lg"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleOperator('-')}
                className="h-14 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-lg"
              >
                -
              </button>

              {['1', '2', '3'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => inputDigit(d)}
                  className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 font-mono font-semibold text-lg"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleOperator('+')}
                className="h-14 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-lg"
              >
                +
              </button>

              <button
                type="button"
                onClick={() => inputDigit('0')}
                className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 font-mono font-semibold text-lg"
              >
                0
              </button>
              <button
                type="button"
                onClick={inputDecimal}
                className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 font-mono font-semibold text-lg"
              >
                .
              </button>
              <button
                type="button"
                onClick={backspace}
                aria-label="Backspace"
                className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
              >
                <Delete className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleEquals}
                className="h-14 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-bold text-xl"
              >
                =
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-slate-900">Recent Calculations</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">Your recent results will appear here.</p>
            ) : (
              <ul className="divide-y divide-slate-100 font-mono text-sm">
                {history.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="py-2.5 text-slate-700 tabular-nums">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {mode === 'tip' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <h3 className="text-lg font-display font-bold text-slate-900">Restaurant Tip & Split</h3>
            <div>
              <label htmlFor="bill-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Bill Total ({currencySymbol})
              </label>
              <input
                id="bill-input"
                type="number"
                min={0}
                step="0.01"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">Tip Percentage</span>
              <div className="grid grid-cols-5 gap-2">
                {[10, 15, 18, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTipPct(pct)}
                    className={`min-h-[42px] rounded-xl text-xs font-bold tabular-nums transition-colors ${
                      tipPct === pct
                        ? 'bg-[#2E1AA6] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="split-count" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Split Between ({splitPeople} {splitPeople === 1 ? 'person' : 'people'})
              </label>
              <input
                id="split-count"
                type="range"
                min={1}
                max={12}
                value={splitPeople}
                onChange={(e) => setSplitPeople(Number(e.target.value))}
                className="w-full accent-[#2E1AA6]"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <p className="text-xs font-semibold text-slate-500">Per Person Share</p>
            <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums">
              {currencySymbol}
              {perPerson.toFixed(2)}
            </p>
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Tip Amount ({tipPct}%)</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {currencySymbol}
                  {tipValue.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Grand Total</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {currencySymbol}
                  {totalWithTip.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'discount' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-slate-900">Sale Price & Savings</h3>
            <div>
              <label htmlFor="orig-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Original Price ({currencySymbol})
              </label>
              <input
                id="orig-price"
                type="number"
                min={0}
                step="0.01"
                value={origPrice}
                onChange={(e) => setOrigPrice(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="disc-pct" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Discount (%)
                </label>
                <input
                  id="disc-pct"
                  type="number"
                  min={0}
                  max={100}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="tax-pct" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sales Tax (%)
                </label>
                <input
                  id="tax-pct"
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  value={taxPct}
                  onChange={(e) => setTaxPct(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <p className="text-xs font-semibold text-slate-500">Final Checkout Price</p>
            <p className="text-4xl font-display font-extrabold text-emerald-700 tabular-nums">
              {currencySymbol}
              {finalPrice.toFixed(2)}
            </p>
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">You Save</p>
                <p className="font-mono font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {currencySymbol}
                  {savings.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Pre-Tax Subtotal</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {currencySymbol}
                  {afterDiscount.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
