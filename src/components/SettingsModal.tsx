import React, { useState } from 'react';
import {
  Download,
  Globe,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { AppLanguage, AppSettings, AppTheme } from '../types';
import { playAlarmTone } from '../utils/alarmAudio';
import { getTranslations } from '../utils/i18n';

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

const LANGUAGES: Array<{ code: AppLanguage; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी (Hindi)' },
  { code: 'hinglish', label: 'Hinglish' },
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
  const [theme, setTheme] = useState<AppTheme>(settings.theme ?? 'light');
  const [language, setLanguage] = useState<AppLanguage>(settings.language ?? 'en');
  const [confirmReset, setConfirmReset] = useState(false);

  const t = getTranslations(language);

  const applyThemeImmediately = (nextTheme: AppTheme) => {
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  const handleClose = () => {
    // Restore persisted theme if user cancels without saving
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];
    onSave({
      userName: userName.trim(),
      currencyCode: chosen.code,
      currencySymbol: chosen.symbol,
      monthlyBudgetLimit: Math.max(0, Number(monthlyLimit) || 0),
      soundEnabled,
      theme,
      language,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h2 id="settings-modal-title" className="text-lg font-display font-bold text-slate-900 dark:text-white">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close settings"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Change Theme */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.changeTheme}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => applyThemeImmediately('light')}
                className={`min-h-[46px] px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  theme === 'light'
                    ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Sun className="w-4 h-4" />
                {t.lightTheme}
              </button>
              <button
                type="button"
                onClick={() => applyThemeImmediately('dark')}
                className={`min-h-[46px] px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Moon className="w-4 h-4" />
                {t.darkTheme}
              </button>
            </div>
          </div>

          {/* Change Language */}
          <div>
            <label htmlFor="pref-language" className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{t.changeLanguage}</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === lang.code
                      ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Preferences */}
          <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label htmlFor="pref-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.displayName}
              </label>
              <input
                id="pref-name"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pref-currency" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.preferredCurrency}
                </label>
                <select
                  id="pref-currency"
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pref-limit" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.monthlyBudgetLimit}
                </label>
                <input
                  id="pref-limit"
                  type="number"
                  min={0}
                  step={100}
                  placeholder="Enter monthly budget"
                  value={monthlyLimit === '0' ? '' : monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.alarmAudio}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.alarmAudioDesc}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playAlarmTone('celebration')}
                  className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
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
                    soundEnabled ? 'bg-[#2E1AA6]' : 'bg-slate-300 dark:bg-slate-600'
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
          </div>

          {/* Owner Details Section */}
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/40 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.ownerDetails}</span>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#2E1AA6] text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                UK
              </div>
              <div className="min-w-0">
                <p className="text-base font-display font-bold text-slate-900 dark:text-white">
                  Utkarsh Kumar
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t.ownerRole}
                </p>
              </div>
            </div>
          </div>

          {/* Data Actions & Save */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {t.exportJson}
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-3 rounded-xl border border-rose-200 dark:border-rose-900/70 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.resetData}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white whitespace-nowrap"
                >
                  {t.confirmReset}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold whitespace-nowrap"
              >
                {t.savePreferences}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
