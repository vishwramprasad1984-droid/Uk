import React, { useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  BellOff,
  Cake,
  CheckCircle2,
  Gift,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react';
import { AlarmTone, BirthdayEntry } from '../types';
import { playAlarmTone } from '../utils/alarmAudio';

interface BirthdayToolProps {
  birthdays: BirthdayEntry[];
  currencySymbol: string;
  soundEnabled: boolean;
  onAdd: (entry: Omit<BirthdayEntry, 'id'>) => void;
  onToggleAlarm: (id: string) => void;
  onDelete: (id: string) => void;
  onMarkWished: (id: string) => void;
  onLogGiftExpense: (name: string, amount: number) => void;
}

export interface ComputedBirthday extends BirthdayEntry {
  daysUntil: number;
  turningAge: number;
  nextDateLabel: string;
  isToday: boolean;
  isWithinAlertWindow: boolean;
  wishedThisYear: boolean;
}

export function computeBirthdayMeta(entry: BirthdayEntry, now: Date = new Date()): ComputedBirthday {
  const [yStr, mStr, dStr] = entry.birthDate.split('-');
  const birthYear = Number(yStr) || 2000;
  const birthMonth = (Number(mStr) || 1) - 1;
  const birthDay = Number(dStr) || 1;

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextDate = new Date(now.getFullYear(), birthMonth, birthDay);

  if (nextDate < todayStart) {
    nextDate = new Date(now.getFullYear() + 1, birthMonth, birthDay);
  }

  const diffMs = nextDate.getTime() - todayStart.getTime();
  const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const turningAge = Math.max(1, nextDate.getFullYear() - birthYear);

  const nextDateLabel = nextDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const currentYear = now.getFullYear();

  return {
    ...entry,
    daysUntil,
    turningAge,
    nextDateLabel,
    isToday: daysUntil === 0,
    isWithinAlertWindow: daysUntil <= entry.remindDaysBefore,
    wishedThisYear: entry.acknowledgedYear === currentYear,
  };
}

export const BirthdayTool: React.FC<BirthdayToolProps> = ({
  birthdays,
  currencySymbol,
  soundEnabled,
  onAdd,
  onToggleAlarm,
  onDelete,
  onMarkWished,
  onLogGiftExpense,
}) => {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Friend');
  const [birthDate, setBirthDate] = useState('1995-06-15');
  const [alarmTime, setAlarmTime] = useState('09:00');
  const [remindDaysBefore, setRemindDaysBefore] = useState(1);
  const [tone, setTone] = useState<AlarmTone>('celebration');
  const [giftIdea, setGiftIdea] = useState('');
  const [note, setNote] = useState('');
  const [giftModalTarget, setGiftModalTarget] = useState<ComputedBirthday | null>(null);
  const [giftCost, setGiftCost] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const computedList = useMemo(() => {
    return birthdays
      .map((b) => computeBirthdayMeta(b))
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [birthdays]);

  const todaysBirthdays = computedList.filter((b) => b.isToday);
  const upcomingMonthCount = computedList.filter((b) => b.daysUntil > 0 && b.daysUntil <= 30).length;
  const activeAlarmCount = computedList.filter((b) => b.alarmEnabled).length;
  const nextUp = computedList[0];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || !birthDate) return;
    onAdd({
      name: trimmed,
      relation: relation.trim() || 'Friend',
      birthDate,
      alarmEnabled: true,
      alarmTime,
      remindDaysBefore,
      tone,
      giftIdea: giftIdea.trim() || undefined,
      note: note.trim() || undefined,
    });
    setName('');
    setGiftIdea('');
    setNote('');
    setFeedbackMsg(`Birthday alarm set for ${trimmed} at ${alarmTime}.`);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const handleRingPreview = (selectedTone: AlarmTone, label?: string) => {
    playAlarmTone(selectedTone);
    if (label) {
      setFeedbackMsg(`Playing ${selectedTone} alarm chime for ${label}.`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const handleSaveGiftExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftModalTarget) return;
    const amount = Number(giftCost);
    if (!amount || amount <= 0) return;
    onLogGiftExpense(giftModalTarget.name, amount);
    setFeedbackMsg(
      `Logged ${currencySymbol}${amount.toFixed(2)} gift expense for ${giftModalTarget.name} in Budget Tracker.`
    );
    setGiftModalTarget(null);
    setGiftCost('');
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Today's active birthday celebration alarm banner */}
      {todaysBirthdays.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-[#2E1AA6] via-[#432AD8] to-[#5B3DF5] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-300">Birthday Alarm Active Today</p>
            <h2 className="text-xl font-display font-bold text-white">
              {todaysBirthdays.map((b) => `${b.name} turns ${b.turningAge}`).join(' & ')} today
            </h2>
            <p className="text-sm text-indigo-100">
              {todaysBirthdays[0].giftIdea
                ? `Gift idea: ${todaysBirthdays[0].giftIdea}`
                : 'Send warm wishes before the day gets busy.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleRingPreview(todaysBirthdays[0].tone, todaysBirthdays[0].name)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#1E1068] font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Ring Birthday Chime
            </button>
            {!todaysBirthdays[0].wishedThisYear && (
              <button
                type="button"
                onClick={() => onMarkWished(todaysBirthdays[0].id)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark Wished
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Next Celebration</p>
          <p className="mt-1.5 text-lg font-display font-bold text-slate-900 truncate">
            {nextUp ? nextUp.name : 'None scheduled'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {nextUp ? (nextUp.isToday ? 'Today' : `In ${nextUp.daysUntil} days`) : 'Add below'}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Active Alarms</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-indigo-700 tabular-nums">
            {activeAlarmCount}
            <span className="text-sm font-sans font-normal text-slate-400"> / {birthdays.length}</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Within 30 Days</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {upcomingMonthCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Audio Chime</p>
          <p className="mt-1.5 text-lg font-display font-bold text-slate-900">
            {soundEnabled ? 'Armed & Ready' : 'Muted in Settings'}
          </p>
          <button
            type="button"
            onClick={() => handleRingPreview('celebration')}
            className="text-xs font-semibold text-indigo-700 hover:underline mt-0.5"
          >
            Test alarm sound
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-sm font-medium text-indigo-900 flex items-center justify-between gap-4">
          <span>{feedbackMsg}</span>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="text-xs font-semibold text-indigo-700 hover:underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Birthday Alarm Form */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">New Birthday Alarm</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Schedule yearly chimes and advance reminders.
            </p>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label htmlFor="bday-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Person’s Name
              </label>
              <input
                id="bday-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mom, Brother, or Friend's name"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bday-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Birth Date
                </label>
                <input
                  id="bday-date"
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="bday-relation" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Relationship
                </label>
                <input
                  id="bday-relation"
                  type="text"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="Family, Friend..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bday-time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alarm Time
                </label>
                <input
                  id="bday-time"
                  type="time"
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="bday-advance" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Advance Alert
                </label>
                <select
                  id="bday-advance"
                  value={remindDaysBefore}
                  onChange={(e) => setRemindDaysBefore(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value={0}>On birthday</option>
                  <option value={1}>1 day before</option>
                  <option value={3}>3 days before</option>
                  <option value={7}>7 days before</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="bday-tone" className="text-xs font-semibold text-slate-700">
                  Alarm Chime Tone
                </label>
                <button
                  type="button"
                  onClick={() => handleRingPreview(tone)}
                  className="text-xs font-semibold text-indigo-700 hover:underline flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Preview
                </button>
              </div>
              <select
                id="bday-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value as AlarmTone)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="celebration">Celebration Melody</option>
                <option value="chime">Soft Harmonic Chime</option>
                <option value="bell">Classic Wake Bell</option>
              </select>
            </div>

            <div>
              <label htmlFor="bday-gift" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Gift Idea (optional)
              </label>
              <input
                id="bday-gift"
                type="text"
                value={giftIdea}
                onChange={(e) => setGiftIdea(e.target.value)}
                placeholder="e.g. Cookbook or concert tickets"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="bday-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reminder Note (optional)
              </label>
              <input
                id="bday-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Call before 10 AM"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Save Birthday Alarm
            </button>
          </form>
        </section>

        {/* Right: Upcoming Birthdays Timeline */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900">
                Upcoming Birthdays & Alarms
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Sorted automatically by closest celebration date.
              </p>
            </div>
          </div>

          {computedList.length === 0 ? (
            <div className="py-12 text-center">
              <Cake className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">No birthdays saved yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Add family and friends on the left so you never miss an important date.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {computedList.map((b) => (
                <li
                  key={b.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 tabular-nums ${
                        b.isToday
                          ? 'bg-[#2E1AA6] text-white'
                          : b.daysUntil <= 7
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      <span className="text-lg font-display font-extrabold leading-none">
                        {b.isToday ? '0' : b.daysUntil}
                      </span>
                      <span className="text-[11px] font-semibold mt-0.5">
                        {b.isToday ? 'Today' : b.daysUntil === 1 ? 'Day' : 'Days'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3 className="text-base font-display font-bold text-slate-900 truncate">
                          {b.name}
                        </h3>
                        <span className="text-xs text-slate-500">
                          {b.relation}
                          <span aria-hidden="true"> · </span>
                          Turning {b.turningAge}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        {b.nextDateLabel}
                        <span aria-hidden="true"> · </span>
                        Alarm {b.alarmTime}
                        <span aria-hidden="true"> · </span>
                        {b.remindDaysBefore === 0
                          ? 'Alert on day'
                          : `Alert ${b.remindDaysBefore}d before`}
                        {b.wishedThisYear && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-emerald-700 font-semibold">Wished</span>
                          </>
                        )}
                      </p>

                      {(b.giftIdea || b.note) && (
                        <p className="text-xs text-slate-500 mt-1.5">
                          {b.giftIdea && <span className="font-medium text-slate-700">Gift: {b.giftIdea}</span>}
                          {b.giftIdea && b.note && <span aria-hidden="true"> · </span>}
                          {b.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleRingPreview(b.tone, b.name)}
                      title="Test alarm chime"
                      aria-label={`Test alarm sound for ${b.name}`}
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                    >
                      <AlarmClock className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGiftModalTarget(b);
                        setGiftCost('');
                      }}
                      title="Log gift expense in Budget Tracker"
                      aria-label={`Log gift expense for ${b.name}`}
                      className="min-h-[42px] px-3 flex items-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-900 transition-colors whitespace-nowrap"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      Log Gift
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleAlarm(b.id)}
                      aria-label={b.alarmEnabled ? `Disable alarm for ${b.name}` : `Enable alarm for ${b.name}`}
                      className={`min-h-[42px] px-3 flex items-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        b.alarmEnabled
                          ? 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {b.alarmEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                      {b.alarmEnabled ? 'On' : 'Off'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(b.id)}
                      aria-label={`Delete ${b.name}`}
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Inline modal for logging a birthday gift expense directly to budget */}
      {giftModalTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gift-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div>
              <h3 id="gift-modal-title" className="text-lg font-display font-bold text-slate-900">
                Log Birthday Gift Expense
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Records a Gifts & Events transaction for {giftModalTarget.name} in your Budget Tracker.
              </p>
            </div>
            <form onSubmit={handleSaveGiftExpense} className="space-y-4">
              <div>
                <label htmlFor="gift-cost-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Gift Amount ({currencySymbol})
                </label>
                <input
                  id="gift-cost-input"
                  type="number"
                  min={0.01}
                  step="0.01"
                  required
                  autoFocus
                  value={giftCost}
                  onChange={(e) => setGiftCost(e.target.value)}
                  placeholder="45.00"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setGiftModalTarget(null)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold"
                >
                  Save to Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
