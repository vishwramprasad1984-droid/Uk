import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';

interface SubjectRow {
  id: string;
  name: string;
  obtained: number;
  maximum: number;
}

export const GradesTool: React.FC = () => {
  const [mode, setMode] = useState<'marks' | 'cgpa'>('marks');

  // Subject marks state (starts empty)
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [subName, setSubName] = useState('');
  const [obtained, setObtained] = useState('');
  const [maximum, setMaximum] = useState('100');

  // CGPA converter state
  const [cgpa, setCgpa] = useState('');
  const [multiplier, setMultiplier] = useState('9.5');

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const obt = Number(obtained);
    const max = Number(maximum);
    if (Number.isNaN(obt) || !max || max <= 0 || obt < 0) return;

    setSubjects((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}`,
        name: subName.trim() || `Subject ${prev.length + 1}`,
        obtained: obt,
        maximum: max,
      },
    ]);
    setSubName('');
    setObtained('');
  };

  const summary = useMemo(() => {
    if (subjects.length === 0) return null;
    const totalObt = subjects.reduce((s, r) => s + r.obtained, 0);
    const totalMax = subjects.reduce((s, r) => s + r.maximum, 0);
    const pct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
    let grade = 'F';
    if (pct >= 90) grade = 'A+';
    else if (pct >= 80) grade = 'A';
    else if (pct >= 70) grade = 'B+';
    else if (pct >= 60) grade = 'B';
    else if (pct >= 50) grade = 'C';
    else if (pct >= 35) grade = 'D';
    return { totalObt, totalMax, pct, grade };
  }, [subjects]);

  const cgpaPercent = useMemo(() => {
    const val = Number(cgpa);
    const mult = Number(multiplier);
    if (!val || val <= 0 || !mult || mult <= 0) return null;
    return Math.min(100, val * mult);
  }, [cgpa, multiplier]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setMode('marks')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'marks'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Marks Percentage
        </button>
        <button
          type="button"
          onClick={() => setMode('cgpa')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'cgpa'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          CGPA to Percentage
        </button>
      </div>

      {mode === 'marks' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900">Add Subject Marks</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your subjects to compute total score and percentage.
              </p>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label htmlFor="sub-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject Name
                </label>
                <input
                  id="sub-name"
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Enter subject name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sub-obt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Marks Scored
                  </label>
                  <input
                    id="sub-obt"
                    type="number"
                    min={0}
                    step="0.5"
                    required
                    value={obtained}
                    onChange={(e) => setObtained(e.target.value)}
                    placeholder="0"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="sub-max" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Max Marks
                  </label>
                  <input
                    id="sub-max"
                    type="number"
                    min={1}
                    step="1"
                    required
                    value={maximum}
                    onChange={(e) => setMaximum(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add Subject
              </button>
            </form>
          </section>

          <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            {!summary ? (
              <div className="py-12 text-center space-y-1">
                <p className="text-sm font-semibold text-slate-700">No subjects added yet</p>
                <p className="text-xs text-slate-500">
                  Add subjects on the left to calculate overall percentage and grade.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Overall Percentage</p>
                    <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-0.5">
                      {summary.pct.toFixed(2)}%
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Score: {summary.totalObt} / {summary.totalMax} · Grade {summary.grade}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubjects([])}
                    className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-600 flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear All
                  </button>
                </div>

                <ul className="divide-y divide-slate-100">
                  {subjects.map((sub) => {
                    const rowPct = (sub.obtained / sub.maximum) * 100;
                    return (
                      <li key={sub.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{sub.name}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {sub.obtained} / {sub.maximum} · {rowPct.toFixed(1)}%
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSubjects((prev) => prev.filter((s) => s.id !== sub.id))}
                          aria-label={`Remove ${sub.name}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">CGPA Details</h2>
            <div>
              <label htmlFor="cgpa-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your CGPA (out of 10)
              </label>
              <input
                id="cgpa-input"
                type="number"
                min={0}
                max={10}
                step="0.01"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="Enter CGPA"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="cgpa-mult" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Conversion Multiplier (CBSE default: 9.5)
              </label>
              <input
                id="cgpa-mult"
                type="number"
                min={1}
                max={20}
                step="0.1"
                value={multiplier}
                onChange={(e) => setMultiplier(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </section>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
            {cgpaPercent === null ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Enter your CGPA on the left to convert to percentage.
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-slate-500">Equivalent Percentage</p>
                <p className="text-4xl font-display font-extrabold text-[#2E1AA6] tabular-nums mt-1">
                  {cgpaPercent.toFixed(2)}%
                </p>
                <p className="text-xs text-slate-500 mt-2 tabular-nums">
                  Calculated as {cgpa} × {multiplier}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
