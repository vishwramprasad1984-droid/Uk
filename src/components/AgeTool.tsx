import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export const AgeTool: React.FC = () => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState('');
  const [asOfDate, setAsOfDate] = useState(todayIso);

  const result = useMemo(() => {
    if (!birthDate || !asOfDate) return null;
    const start = new Date(`${birthDate}T00:00:00`);
    const end = new Date(`${asOfDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return { error: 'Target date must be on or after the date of birth.' as const };
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      const prevMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const totalDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const bornWeekday = start.toLocaleDateString('en-US', { weekday: 'long' });

    let nextBirthday = new Date(end.getFullYear(), start.getMonth(), start.getDate());
    if (nextBirthday < end) {
      nextBirthday = new Date(end.getFullYear() + 1, start.getMonth(), start.getDate());
    }
    const daysToNextBirthday = Math.round(
      (nextBirthday.getTime() - end.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      error: null,
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      bornWeekday,
      daysToNextBirthday,
    };
  }, [birthDate, asOfDate]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Select Dates</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Calculate exact age or duration between any two dates.
            </p>
          </div>
          {birthDate && (
            <button
              type="button"
              onClick={() => {
                setBirthDate('');
                setAsOfDate(todayIso);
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
            <label htmlFor="age-dob" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Date of Birth / Start Date
            </label>
            <input
              id="age-dob"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="age-target" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Calculate As Of Date
            </label>
            <input
              id="age-target"
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
        {!result ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-700">Pick a start date to calculate</p>
            <p className="text-xs text-slate-500">
              See exact years, months, days, weekday born, and next birthday countdown.
            </p>
          </div>
        ) : result.error ? (
          <p className="text-sm font-medium text-rose-700 py-6 text-center">{result.error}</p>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">Exact Age / Duration</p>
              <p className="text-3xl sm:text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                {result.years} yrs · {result.months} mos · {result.days} days
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Total Months</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {result.totalMonths.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Weeks</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {result.totalWeeks.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Days</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {result.totalDays.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Day of Week</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">{result.bornWeekday}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 pt-2 border-t border-slate-100 tabular-nums">
              {result.daysToNextBirthday === 0
                ? 'Anniversary / Birthday falls on this date.'
                : `Next anniversary / birthday in ${result.daysToNextBirthday} days.`}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
