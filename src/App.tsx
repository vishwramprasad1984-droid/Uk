import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  Grid2x2,
  HeartPulse,
  Home,
  Search,
  Settings,
  ShoppingBag,
  Star,
  User,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AppSettings,
  BirthdayEntry,
  BudgetTransaction,
  GroceryItem,
  HabitItem,
  NavTab,
  NoteEntry,
  ToolId,
} from './types';
import {
  DEFAULT_BIRTHDAYS,
  DEFAULT_FAVOURITES,
  DEFAULT_GROCERIES,
  DEFAULT_HABITS,
  DEFAULT_NOTES,
  DEFAULT_SETTINGS,
  DEFAULT_TRANSACTIONS,
} from './data/defaults';
import {
  BirthdayAlarmTileIcon,
  BuddyMascotIcon,
  BudgetWalletTileIcon,
  CalculatorTileIcon,
  ConverterTileIcon,
  CrownIcon,
  GroceryCartTileIcon,
  NotesTileIcon,
  TrophyBadgeIcon,
} from './components/BuddyIcons';
import { GroceryTool } from './components/GroceryTool';
import { BirthdayTool, computeBirthdayMeta } from './components/BirthdayTool';
import { BudgetTool } from './components/BudgetTool';
import { CalculatorTool } from './components/CalculatorTool';
import { NotesTool } from './components/NotesTool';
import { ConverterTool } from './components/ConverterTool';
import { HabitsTool } from './components/HabitsTool';
import { SettingsModal } from './components/SettingsModal';
import { playAlarmTone } from './utils/alarmAudio';

function usePersistentState<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) {
        return JSON.parse(saved) as T;
      }
    } catch {
      // Fallback to defaults if storage is unavailable
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, value]);

  return [value, setValue];
}

interface ToolCatalogItem {
  id: Exclude<ToolId, 'home'>;
  name: string;
  shortDesc: string;
  category: string;
  keywords: string;
  tileBg: string;
  tileBorder: string;
  icon: React.ReactNode;
}

const TOOL_CATALOG: ToolCatalogItem[] = [
  {
    id: 'grocery',
    name: 'Shopping List',
    shortDesc: 'Groceries, quantities & basket cost',
    category: 'Shopping Tools',
    keywords: 'grocery groceries shopping list cart market produce food',
    tileBg: 'bg-gradient-to-b from-[#E6FBF3] to-[#C8F5E5]',
    tileBorder: 'border-[#7DE2C4]',
    icon: <GroceryCartTileIcon className="w-12 h-12" />,
  },
  {
    id: 'birthday',
    name: 'Birthday Alarm',
    shortDesc: 'Countdown, chimes & gift reminders',
    category: 'Personal Organizer',
    keywords: 'birthday alarm reminder clock anniversary cake gift chime',
    tileBg: 'bg-gradient-to-b from-[#F5E8FF] to-[#E6C7FF]',
    tileBorder: 'border-[#C88DFC]',
    icon: <BirthdayAlarmTileIcon className="w-12 h-12" />,
  },
  {
    id: 'budget',
    name: 'Expense Manager',
    shortDesc: 'Personal finance & monthly budget',
    category: 'Money Manager',
    keywords: 'budget tracker expense manager money finance income spending cashflow',
    tileBg: 'bg-gradient-to-b from-[#ECFBDF] to-[#D2F5B4]',
    tileBorder: 'border-[#96DF65]',
    icon: <BudgetWalletTileIcon className="w-12 h-12" />,
  },
  {
    id: 'calculator',
    name: 'Calculator',
    shortDesc: 'Standard, tip split & discounts',
    category: 'Calculator Tools',
    keywords: 'calculator math tip split discount percentage tax',
    tileBg: 'bg-gradient-to-b from-[#E5F2FF] to-[#C2E0FF]',
    tileBorder: 'border-[#84BEFA]',
    icon: <CalculatorTileIcon className="w-12 h-12" />,
  },
  {
    id: 'notes',
    name: 'Notes',
    shortDesc: 'Pinned checklists & quick thoughts',
    category: 'Personal Organizer',
    keywords: 'notes notepad memo checklist sticky pin',
    tileBg: 'bg-gradient-to-b from-[#FFF2DF] to-[#FFD8A8]',
    tileBorder: 'border-[#F7B668]',
    icon: <NotesTileIcon className="w-12 h-12" />,
  },
  {
    id: 'converter',
    name: 'Converter',
    shortDesc: 'Kitchen, weight, length & temp',
    category: 'Quick Utilities',
    keywords: 'converter units kitchen cups ml kg lb celsius fahrenheit length',
    tileBg: 'bg-gradient-to-b from-[#E4F4FF] to-[#C2E6FF]',
    tileBorder: 'border-[#7AC4FA]',
    icon: <ConverterTileIcon className="w-12 h-12" />,
  },
];

const CATEGORY_LINKS: Array<{
  label: string;
  subtitle: string;
  target: Exclude<ToolId, 'home'>;
  bg: string;
  border: string;
  icon: React.ReactNode;
}> = [
  {
    label: 'Money Manager',
    subtitle: 'Budget & cashflow',
    target: 'budget',
    bg: 'bg-gradient-to-r from-[#F0FBDC] to-[#DCF5B1]',
    border: 'border-[#B4E06B]',
    icon: <Wallet className="w-5 h-5 text-amber-700" />,
  },
  {
    label: 'Shopping Tools',
    subtitle: 'Grocery list & prices',
    target: 'grocery',
    bg: 'bg-gradient-to-r from-[#FFF1DC] to-[#FFDAA8]',
    border: 'border-[#F5B96B]',
    icon: <ShoppingBag className="w-5 h-5 text-rose-600" />,
  },
  {
    label: 'Personal Organizer',
    subtitle: 'Birthday alarms & gifts',
    target: 'birthday',
    bg: 'bg-gradient-to-r from-[#F5E7FF] to-[#E5C6FF]',
    border: 'border-[#CB91FB]',
    icon: <AlarmClock className="w-5 h-5 text-violet-700" />,
  },
  {
    label: 'Calculator Tools',
    subtitle: 'Math, tips & discounts',
    target: 'calculator',
    bg: 'bg-gradient-to-r from-[#E6F2FF] to-[#C8E2FF]',
    border: 'border-[#8FC2FA]',
    icon: <Grid2x2 className="w-5 h-5 text-blue-700" />,
  },
  {
    label: 'Health & Lifestyle',
    subtitle: 'Water, steps & routines',
    target: 'habits',
    bg: 'bg-gradient-to-r from-[#FFE8F1] to-[#FFC8DF]',
    border: 'border-[#F594BD]',
    icon: <HeartPulse className="w-5 h-5 text-rose-600" />,
  },
  {
    label: 'Notes & Converter',
    subtitle: 'Memos & kitchen units',
    target: 'notes',
    bg: 'bg-gradient-to-r from-[#E4FBF2] to-[#C6F4E3]',
    border: 'border-[#7CDCC0]',
    icon: <Calendar className="w-5 h-5 text-emerald-700" />,
  },
];

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('home');
  const [mobileTab, setMobileTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const [settings, setSettings] = usePersistentState<AppSettings>('db_settings_v2', DEFAULT_SETTINGS);
  const [favourites, setFavourites] = usePersistentState<ToolId[]>('db_favourites_v1', DEFAULT_FAVOURITES);
  const [groceries, setGroceries] = usePersistentState<GroceryItem[]>('db_groceries_v2', DEFAULT_GROCERIES);
  const [birthdays, setBirthdays] = usePersistentState<BirthdayEntry[]>('db_birthdays_v1', DEFAULT_BIRTHDAYS);
  const [transactions, setTransactions] = usePersistentState<BudgetTransaction[]>(
    'db_transactions_v2',
    DEFAULT_TRANSACTIONS
  );
  const [notes, setNotes] = usePersistentState<NoteEntry[]>('db_notes_v2', DEFAULT_NOTES);
  const [habits, setHabits] = usePersistentState<HabitItem[]>('db_habits_v1', DEFAULT_HABITS);

  const [activeAlarmBanner, setActiveAlarmBanner] = useState<BirthdayEntry | null>(null);
  const triggeredAlarmKeys = useRef<Set<string>>(new Set());

  // Live clock greeting & formatted date
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good Morning!' : hour < 17 ? 'Good Afternoon!' : 'Good Evening!';

  // Check scheduled birthday alarms every 30s
  useEffect(() => {
    const checkAlarms = () => {
      const current = new Date();
      const hh = String(current.getHours()).padStart(2, '0');
      const mm = String(current.getMinutes()).padStart(2, '0');
      const currentHM = `${hh}:${mm}`;
      const dayKey = current.toISOString().slice(0, 10);

      for (const b of birthdays) {
        if (!b.alarmEnabled) continue;
        const meta = computeBirthdayMeta(b, current);
        if (!meta.isWithinAlertWindow) continue;
        if (b.alarmTime === currentHM) {
          const triggerKey = `${b.id}-${dayKey}-${currentHM}`;
          if (!triggeredAlarmKeys.current.has(triggerKey)) {
            triggeredAlarmKeys.current.add(triggerKey);
            setActiveAlarmBanner(b);
            if (settings.soundEnabled) {
              playAlarmTone(b.tone);
            }
          }
        }
      }
    };

    checkAlarms();
    const timer = window.setInterval(checkAlarms, 30000);
    return () => window.clearInterval(timer);
  }, [birthdays, settings.soundEnabled]);

  // Computed live summaries for Home & Quick Tool tiles
  const groceryRemaining = useMemo(() => groceries.filter((g) => !g.checked), [groceries]);
  const groceryEstimatedTotal = useMemo(
    () => groceries.reduce((sum, g) => sum + g.estimatedPrice * g.quantity, 0),
    [groceries]
  );

  const computedBirthdays = useMemo(
    () => birthdays.map((b) => computeBirthdayMeta(b)).sort((a, b) => a.daysUntil - b.daysUntil),
    [birthdays]
  );
  const nextBirthday = computedBirthdays[0];

  const budgetSummary = useMemo(() => {
    const spent = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const remaining = settings.monthlyBudgetLimit - spent;
    const pct = settings.monthlyBudgetLimit > 0 ? Math.min(100, (spent / settings.monthlyBudgetLimit) * 100) : 0;
    return { spent, remaining, pct };
  }, [transactions, settings.monthlyBudgetLimit]);

  const toggleFavourite = (id: ToolId) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const openTool = (id: ToolId) => {
    setActiveTool(id);
    if (id === 'home') {
      setMobileTab('home');
    } else {
      setMobileTab('tools');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Search filtering across tools and user data
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTools = useMemo(() => {
    if (!normalizedQuery) return TOOL_CATALOG;
    return TOOL_CATALOG.filter(
      (t) =>
        t.name.toLowerCase().includes(normalizedQuery) ||
        t.shortDesc.toLowerCase().includes(normalizedQuery) ||
        t.keywords.includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const searchHits = useMemo(() => {
    if (!normalizedQuery) return { groceries: [], birthdays: [], transactions: [] };
    return {
      groceries: groceries.filter((g) => g.name.toLowerCase().includes(normalizedQuery)).slice(0, 3),
      birthdays: computedBirthdays.filter((b) => b.name.toLowerCase().includes(normalizedQuery)).slice(0, 3),
      transactions: transactions.filter((t) => t.title.toLowerCase().includes(normalizedQuery)).slice(0, 3),
    };
  }, [normalizedQuery, groceries, computedBirthdays, transactions]);

  const hasDataHits =
    searchHits.groceries.length > 0 ||
    searchHits.birthdays.length > 0 ||
    searchHits.transactions.length > 0;

  // Live metadata subtitle for each Quick Tool card
  const getToolMetaLine = (id: Exclude<ToolId, 'home'>): string => {
    switch (id) {
      case 'grocery':
        return `${groceryRemaining.length} to buy · ${settings.currencySymbol}${groceryEstimatedTotal.toFixed(0)} est.`;
      case 'birthday':
        if (!nextBirthday) return 'No alarms set';
        return nextBirthday.isToday
          ? `${nextBirthday.name} today`
          : `${nextBirthday.name} in ${nextBirthday.daysUntil}d`;
      case 'budget':
        return budgetSummary.remaining >= 0
          ? `${settings.currencySymbol}${budgetSummary.remaining.toFixed(0)} left · ${Math.round(budgetSummary.pct)}%`
          : `Over by ${settings.currencySymbol}${Math.abs(budgetSummary.remaining).toFixed(0)}`;
      case 'calculator':
        return 'Standard · Tip · Sale';
      case 'notes':
        return `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} saved`;
      case 'converter':
        return 'Kitchen · Weight · Temp';
      case 'habits':
        return `${habits.length} daily goals`;
    }
  };

  // Handlers for tools
  const handleAddGrocery = (item: Omit<GroceryItem, 'id'>) => {
    setGroceries((prev) => [{ ...item, id: `g-${Date.now()}` }, ...prev]);
  };

  const handleToggleGrocery = (id: string) => {
    setGroceries((prev) => prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)));
  };

  const handleUpdateGroceryQty = (id: string, delta: number) => {
    setGroceries((prev) =>
      prev.map((g) => (g.id === id ? { ...g, quantity: Math.max(1, g.quantity + delta) } : g))
    );
  };

  const handleDeleteGrocery = (id: string) => {
    setGroceries((prev) => prev.filter((g) => g.id !== id));
  };

  const handleClearCheckedGroceries = () => {
    setGroceries((prev) => prev.filter((g) => !g.checked));
  };

  const handleLogGroceriesToBudget = (amount: number, count: number) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setTransactions((prev) => [
      {
        id: `t-${Date.now()}`,
        title: `Grocery Trip (${count} items)`,
        amount,
        type: 'expense',
        category: 'Groceries',
        date: todayIso,
        note: 'Logged from Shopping List',
      },
      ...prev,
    ]);
  };

  const handleAddBirthday = (entry: Omit<BirthdayEntry, 'id'>) => {
    setBirthdays((prev) => [...prev, { ...entry, id: `b-${Date.now()}` }]);
  };

  const handleToggleBirthdayAlarm = (id: string) => {
    setBirthdays((prev) =>
      prev.map((b) => (b.id === id ? { ...b, alarmEnabled: !b.alarmEnabled } : b))
    );
  };

  const handleDeleteBirthday = (id: string) => {
    setBirthdays((prev) => prev.filter((b) => b.id !== id));
  };

  const handleMarkBirthdayWished = (id: string) => {
    const yr = new Date().getFullYear();
    setBirthdays((prev) => prev.map((b) => (b.id === id ? { ...b, acknowledgedYear: yr } : b)));
  };

  const handleLogGiftToBudget = (personName: string, amount: number) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setTransactions((prev) => [
      {
        id: `t-${Date.now()}`,
        title: `${personName} Birthday Gift`,
        amount,
        type: 'expense',
        category: 'Gifts & Events',
        date: todayIso,
        note: 'Logged from Birthday Alarm',
      },
      ...prev,
    ]);
  };

  const handleAddTransaction = (tx: Omit<BudgetTransaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: `t-${Date.now()}` }, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddNote = (note: Omit<NoteEntry, 'id' | 'updatedAt'>) => {
    setNotes((prev) => [
      { ...note, id: `n-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);
  };

  const handleTogglePinNote = (id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleStepHabit = (id: string, delta: number) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, current: Math.max(0, h.current + delta) } : h))
    );
  };

  const handleAddHabit = (habit: Omit<HabitItem, 'id'>) => {
    setHabits((prev) => [...prev, { ...habit, id: `h-${Date.now()}` }]);
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const handleResetHabits = () => {
    setHabits((prev) => prev.map((h) => ({ ...h, current: 0 })));
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      favourites,
      groceries,
      birthdays,
      transactions,
      notes,
      habits,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daily-buddy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemoData = () => {
    setSettings(DEFAULT_SETTINGS);
    setFavourites(DEFAULT_FAVOURITES);
    setGroceries(DEFAULT_GROCERIES);
    setBirthdays(DEFAULT_BIRTHDAYS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setNotes(DEFAULT_NOTES);
    setHabits(DEFAULT_HABITS);
  };

  const activeToolInfo: Record<ToolId, { title: string; subtitle: string }> = {
    home: { title: 'Daily Buddy', subtitle: 'Your everyday personal utility hub' },
    grocery: { title: 'Shopping & Grocery List', subtitle: 'Plan aisles, track quantities, and log trips straight to your budget' },
    birthday: { title: 'Birthday Alarm & Reminders', subtitle: 'Never miss a birthday with countdowns, custom chimes, and gift ideas' },
    budget: { title: 'Personal Budget Tracker', subtitle: 'Monitor cashflow, monthly limits, and category spending' },
    calculator: { title: 'Everyday Calculator', subtitle: 'Quick math, restaurant tip splitter, and sale discount calculator' },
    notes: { title: 'Quick Notes', subtitle: 'Pin checklists, meal ideas, and everyday reminders' },
    converter: { title: 'Unit Converter', subtitle: 'Instant conversions for kitchen volume, weight, length, and temperature' },
    habits: { title: 'Health & Daily Habits', subtitle: 'Track daily water intake, steps, reading, and routines' },
  };

  const displayedCatalogTools =
    mobileTab === 'favourites' && activeTool === 'home'
      ? filteredTools.filter((t) => favourites.includes(t.id))
      : filteredTools;

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 pb-24 lg:pb-12">
      {/* Desktop Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => openTool('home')}
            className="text-lg font-display font-extrabold tracking-tight text-[#1E1068] whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span>Daily Buddy</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'grocery', label: 'Grocery List' },
                { id: 'birthday', label: 'Birthday Alarm' },
                { id: 'budget', label: 'Budget Tracker' },
                { id: 'calculator', label: 'Calculator' },
              ] as const
            ).map((navItem) => {
              const isActive = activeTool === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => openTool(navItem.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#2E1AA6] font-semibold border-[#2E1AA6]'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {navItem.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </button>
          </div>
        </div>
      </header>

      {/* Active Ringing Alarm Banner */}
      {activeAlarmBanner && (
        <div className="bg-amber-400 text-[#1E1068] border-b border-amber-500/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlarmClock className="w-5 h-5 shrink-0" />
              <p className="text-sm font-bold">
                Birthday Alarm: {activeAlarmBanner.name} ({activeAlarmBanner.relation})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playAlarmTone(activeAlarmBanner.tone)}
                className="min-h-[36px] px-3 rounded-lg bg-[#1E1068] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Replay Chime
              </button>
              <button
                type="button"
                onClick={() => setActiveAlarmBanner(null)}
                className="min-h-[36px] px-3 rounded-lg bg-white/80 hover:bg-white text-[#1E1068] text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {activeTool === 'home' ? (
          <>
            {/* Signature Daily Buddy Royal Indigo Hero Banner */}
            <section className="rounded-3xl bg-gradient-to-br from-[#1B0E60] via-[#2E1AA6] to-[#4629DF] text-white p-6 sm:p-8 shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 flex items-center gap-5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/12 border border-white/15 flex items-center justify-center shrink-0">
                    <BuddyMascotIcon className="w-14 h-14 sm:w-16 sm:h-16" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <CrownIcon className="w-5 h-4 shrink-0" />
                      <span className="text-xs font-semibold text-amber-300">
                        Your Everyday Assistant
                      </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight leading-tight text-balance">
                      DAILY <span className="text-[#FACC15]">BUDDY</span>
                    </h1>
                    <p className="text-sm text-indigo-100 mt-1">
                      Groceries, birthday alarms, personal budget, and daily tools in one calm workspace.
                    </p>
                  </div>
                </div>

                {/* Live Search Bar */}
                <div className="lg:col-span-5">
                  <div className="relative">
                    <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search any tool, grocery, birthday, or expense..."
                      aria-label="Search tools and saved items"
                      className="w-full h-13 pl-12 pr-10 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-md focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Greeting & Daily Productivity Strip */}
              <div className="mt-6 rounded-2xl bg-white text-slate-900 px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x md:divide-slate-200">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-[#2E1AA6] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{formattedDate}</p>
                    <p className="text-base font-display font-bold text-[#2E1AA6]">
                      {greeting} {settings.userName !== 'Friend' ? settings.userName : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3.5 md:pl-5">
                  <div className="flex items-center gap-3.5">
                    <TrophyBadgeIcon className="w-10 h-10 shrink-0" />
                    <div>
                      <p className="text-sm font-display font-bold text-slate-900">
                        Be Productive Today
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {groceryRemaining.length} groceries left ·{' '}
                        {nextBirthday
                          ? nextBirthday.isToday
                            ? `${nextBirthday.name}'s birthday today`
                            : `Next birthday in ${nextBirthday.daysUntil}d`
                          : 'No upcoming birthdays'}
                      </p>
                    </div>
                  </div>
                  {nextBirthday?.isToday && (
                    <button
                      type="button"
                      onClick={() => openTool('birthday')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      View Alarm
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Instant Search Results across Personal Data */}
            {normalizedQuery && hasDataHits && (
              <section className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
                <h2 className="text-sm font-display font-bold text-slate-900">
                  Matches in Your Saved Items
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {searchHits.groceries.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">Grocery List</p>
                      {searchHits.groceries.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => openTool('grocery')}
                          className="w-full text-left text-sm font-medium text-slate-800 hover:text-indigo-700 py-1 block truncate"
                        >
                          {g.name} ({g.quantity} {g.unit})
                        </button>
                      ))}
                    </div>
                  )}
                  {searchHits.birthdays.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">Birthday Alarms</p>
                      {searchHits.birthdays.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => openTool('birthday')}
                          className="w-full text-left text-sm font-medium text-slate-800 hover:text-indigo-700 py-1 block truncate"
                        >
                          {b.name} · {b.isToday ? 'Today' : `In ${b.daysUntil} days`}
                        </button>
                      ))}
                    </div>
                  )}
                  {searchHits.transactions.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">Budget Tracker</p>
                      {searchHits.transactions.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => openTool('budget')}
                          className="w-full text-left text-sm font-medium text-slate-800 hover:text-indigo-700 py-1 block truncate tabular-nums"
                        >
                          {t.title} · {settings.currencySymbol}
                          {t.amount.toFixed(2)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Quick Tools Section (Mockup's signature pastel tiles) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-display font-extrabold text-[#1E1068]">
                    {mobileTab === 'favourites' ? 'Favourite Tools' : 'Quick Tools'}
                  </h2>
                  <span className="text-xs text-slate-500">
                    {displayedCatalogTools.length} utilities ready
                  </span>
                </div>

                {mobileTab === 'favourites' && (
                  <button
                    type="button"
                    onClick={() => setMobileTab('home')}
                    className="text-xs font-semibold text-[#2E1AA6] hover:underline"
                  >
                    Show all tools
                  </button>
                )}
              </div>

              {displayedCatalogTools.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">No matching tools found</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setMobileTab('home');
                    }}
                    className="mt-3 text-xs font-semibold text-[#2E1AA6] hover:underline"
                  >
                    Reset view
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {displayedCatalogTools.map((tool) => {
                    const isFav = favourites.includes(tool.id);
                    return (
                      <div
                        key={tool.id}
                        className={`relative rounded-2xl border-2 ${tool.tileBg} ${tool.tileBorder} transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleFavourite(tool.id)}
                          aria-label={isFav ? `Remove ${tool.name} from favourites` : `Pin ${tool.name} to favourites`}
                          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-lg flex items-center justify-center text-slate-600/70 hover:text-amber-600 hover:bg-white/60 transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => openTool(tool.id)}
                          className="w-full p-5 pt-6 flex flex-col items-center text-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E1AA6] rounded-2xl"
                        >
                          <div className="drop-shadow-xs">{tool.icon}</div>
                          <div>
                            <h3 className="text-sm font-display font-bold text-slate-900">
                              {tool.name}
                            </h3>
                            <p className="text-[11px] font-medium text-slate-600 mt-0.5 tabular-nums">
                              {getToolMetaLine(tool.id)}
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Live Everyday Snapshot — 3-column interactive widgets on desktop */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Widget 1: Grocery Quick Check */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-display font-bold text-slate-900">
                        Grocery List
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {groceryRemaining.length} remaining · {settings.currencySymbol}
                        {groceryEstimatedTotal.toFixed(2)} est.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTool('grocery')}
                      className="text-xs font-semibold text-[#2E1AA6] hover:underline whitespace-nowrap"
                    >
                      Open list
                    </button>
                  </div>

                  <ul className="divide-y divide-slate-100 mt-1">
                    {groceries.slice(0, 4).map((item) => (
                      <li key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleGrocery(item.id)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                              item.checked
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {item.checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`text-sm truncate ${
                              item.checked ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                            }`}
                          >
                            {item.name}
                          </span>
                        </button>
                        <span className="text-xs text-slate-500 tabular-nums shrink-0">
                          {item.quantity} {item.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Widget 2: Birthday Alarm Countdown */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-display font-bold text-slate-900">
                        Birthday Alarms
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {birthdays.filter((b) => b.alarmEnabled).length} active alarms
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTool('birthday')}
                      className="text-xs font-semibold text-[#2E1AA6] hover:underline whitespace-nowrap"
                    >
                      Manage
                    </button>
                  </div>

                  <ul className="divide-y divide-slate-100 mt-1">
                    {computedBirthdays.slice(0, 3).map((b) => (
                      <li key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{b.name}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {b.nextDateLabel} · Alarm {b.alarmTime}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              b.isToday ? 'text-[#2E1AA6]' : 'text-slate-600'
                            }`}
                          >
                            {b.isToday ? 'Today' : `${b.daysUntil}d`}
                          </span>
                          <button
                            type="button"
                            onClick={() => playAlarmTone(b.tone)}
                            aria-label={`Play chime for ${b.name}`}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-[#2E1AA6] flex items-center justify-center transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Widget 3: Personal Budget Pulse */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-display font-bold text-slate-900">
                        Budget Tracker
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Limit {settings.currencySymbol}
                        {settings.monthlyBudgetLimit.toLocaleString(settings.currencyCode === 'INR' ? 'en-IN' : undefined)} / mo
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTool('budget')}
                      className="text-xs font-semibold text-[#2E1AA6] hover:underline whitespace-nowrap"
                    >
                      Full ledger
                    </button>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Safe to Spend This Month</p>
                    <p
                      className={`text-2xl font-display font-extrabold tabular-nums mt-0.5 ${
                        budgetSummary.remaining < 0 ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {budgetSummary.remaining < 0 ? '-' : ''}
                      {settings.currencySymbol}
                      {Math.abs(budgetSummary.remaining).toLocaleString(
                        settings.currencyCode === 'INR' ? 'en-IN' : undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }
                      )}
                    </p>
                    <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          budgetSummary.remaining < 0
                            ? 'bg-rose-600'
                            : budgetSummary.pct >= 85
                              ? 'bg-amber-500'
                              : 'bg-[#2E1AA6]'
                        }`}
                        style={{ width: `${Math.min(100, budgetSummary.pct)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2 tabular-nums">
                      Spent {settings.currencySymbol}
                      {budgetSummary.spent.toFixed(2)} · {Math.round(budgetSummary.pct)}% of budget
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* All Categories Section (Echoing the mockup's colorful category directory) */}
            <section className="space-y-4">
              <h2 className="text-lg font-display font-extrabold text-[#1E1068]">All Categories</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {CATEGORY_LINKS.map((cat) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => openTool(cat.target)}
                    className={`min-h-[60px] px-4 py-3 rounded-2xl border ${cat.bg} ${cat.border} flex items-center justify-between gap-3 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-xs`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-display font-bold text-slate-900 truncate">
                          {cat.label}
                        </p>
                        <p className="text-xs text-slate-600 truncate">{cat.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          /* Active Utility Workspace View */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
              <div className="flex items-start sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openTool('home')}
                  aria-label="Back to Daily Buddy Home"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h1 className="text-2xl font-display font-extrabold text-[#1E1068] tracking-tight">
                    {activeToolInfo[activeTool].title}
                  </h1>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {activeToolInfo[activeTool].subtitle}
                  </p>
                </div>
              </div>

              {/* Quick tool switcher tabs on subpages */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {(
                  [
                    { id: 'grocery', label: 'Grocery' },
                    { id: 'birthday', label: 'Birthdays' },
                    { id: 'budget', label: 'Budget' },
                    { id: 'calculator', label: 'Calc' },
                    { id: 'notes', label: 'Notes' },
                    { id: 'converter', label: 'Convert' },
                    { id: 'habits', label: 'Habits' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTool(t.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      activeTool === t.id
                        ? 'bg-[#2E1AA6] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTool === 'grocery' && (
              <GroceryTool
                items={groceries}
                currencySymbol={settings.currencySymbol}
                onAdd={handleAddGrocery}
                onToggle={handleToggleGrocery}
                onUpdateQty={handleUpdateGroceryQty}
                onDelete={handleDeleteGrocery}
                onClearChecked={handleClearCheckedGroceries}
                onLogToBudget={handleLogGroceriesToBudget}
              />
            )}

            {activeTool === 'birthday' && (
              <BirthdayTool
                birthdays={birthdays}
                currencySymbol={settings.currencySymbol}
                soundEnabled={settings.soundEnabled}
                onAdd={handleAddBirthday}
                onToggleAlarm={handleToggleBirthdayAlarm}
                onDelete={handleDeleteBirthday}
                onMarkWished={handleMarkBirthdayWished}
                onLogGiftExpense={handleLogGiftToBudget}
              />
            )}

            {activeTool === 'budget' && (
              <BudgetTool
                transactions={transactions}
                monthlyLimit={settings.monthlyBudgetLimit}
                currencySymbol={settings.currencySymbol}
                onAddTransaction={handleAddTransaction}
                onDeleteTransaction={handleDeleteTransaction}
                onUpdateMonthlyLimit={(limit) =>
                  setSettings((prev) => ({ ...prev, monthlyBudgetLimit: limit }))
                }
              />
            )}

            {activeTool === 'calculator' && (
              <CalculatorTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'notes' && (
              <NotesTool
                notes={notes}
                onAdd={handleAddNote}
                onTogglePin={handleTogglePinNote}
                onDelete={handleDeleteNote}
              />
            )}

            {activeTool === 'converter' && <ConverterTool />}

            {activeTool === 'habits' && (
              <HabitsTool
                habits={habits}
                onStepHabit={handleStepHabit}
                onAddHabit={handleAddHabit}
                onDeleteHabit={handleDeleteHabit}
                onResetDay={handleResetHabits}
              />
            )}
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Royal Indigo, matching mockup, <=15% sticky height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1E1068] text-white border-t border-white/10"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTool('home');
              setMobileTab('home');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTool === 'home' && mobileTab === 'home'
                ? 'text-[#FACC15]'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileTab('tools');
              if (activeTool === 'home') {
                setActiveTool('budget');
              }
            }}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTool !== 'home' ? 'text-[#FACC15]' : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Grid2x2 className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Tools</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTool('home');
              setMobileTab('favourites');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTool === 'home' && mobileTab === 'favourites'
                ? 'text-[#FACC15]'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Star className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Favourite</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileTab('more');
              setShowSettings(true);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
              showSettings ? 'text-[#FACC15]' : 'text-indigo-200 hover:text-white'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-semibold">More</span>
          </button>
        </div>
      </nav>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={setSettings}
          onExportBackup={handleExportBackup}
          onResetDemoData={handleResetDemoData}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
