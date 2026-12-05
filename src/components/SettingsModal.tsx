import React, { useState } from 'react';
import { Download, RotateCcw, Volume2, X } from 'lucide-react';
import { AppSettings } from '../types';
import { playAlarmTone } from '../utils/alarmAudio';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
  onExportBackup: () => void;
  onResetDemoData: () => void;
  onClose: () => void;
}

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (A$)' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onSave,
  onExportBackup,
  onResetDemoData,
  onClose,
}) => {
  const [userName, setUserName] = useState(settings.userName);
  const [currencyCode, setCurrencyCode] = useState(settings.currencyCode);
  const [monthlyLimit, setMonthlyLimit] = useState(String(settings.monthlyBudgetLimit));
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];
    onSave({
      userName: userName.trim() || 'Friend',
      currencyCode: chosen.code,
      currencySymbol: chosen.symbol,
      monthlyBudgetLimit: Math.max(50, Number(monthlyLimit) || settings.monthlyBudgetLimit),
      soundEnabled,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="settings-modal-title" className="text-lg font-display font-bold text-slate-900">
            Daily Buddy Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label htmlFor="pref-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Display Greeting Name
            </label>
            <input
              id="pref-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Friend"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pref-currency" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Currency
              </label>
              <select
                id="pref-currency"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pref-limit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Monthly Budget Limit
              </label>
              <input
                id="pref-limit"
                type="number"
                min={50}
                step={50}
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Birthday Alarm Audio</p>
              <p className="text-xs text-slate-500">Play melody chimes when a birthday alarm rings.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playAlarmTone('celebration')}
                className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Test
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => setSoundEnabled((prev) => !prev)}
                className={`relative w-12 h-7 rounded-full transition-colors ${
                  soundEnabled ? 'bg-[#2E1AA6]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold text-slate-600 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Data
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white"
                >
                  Confirm Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
