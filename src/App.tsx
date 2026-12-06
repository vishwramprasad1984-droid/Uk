import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlarmClock,
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  CalendarClock,
  Camera,
  CheckSquare,
  ChevronRight,
  Droplets,
  FileText,
  Fuel,
  Gamepad2,
  GraduationCap,
  Grid2x2,
  HeartPulse,
  Home,
  KeyRound,
  Landmark,
  Percent,
  Pill,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Timer,
  TrendingUp,
  User,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AppSettings,
  BirthdayEntry,
  BudgetTransaction,
  GalleryPhoto,
  GroceryItem,
  HabitItem,
  MedicineReminder,
  NavTab,
  NoteEntry,
  TodoItem,
  ToolId,
  WaterState,
} from './types';
import {
  DEFAULT_BIRTHDAYS,
  DEFAULT_FAVOURITES,
  DEFAULT_GROCERIES,
  DEFAULT_HABITS,
  DEFAULT_MEDICINES,
  DEFAULT_NOTES,
  DEFAULT_PHOTOS,
  DEFAULT_SETTINGS,
  DEFAULT_TODOS,
  DEFAULT_TRANSACTIONS,
  DEFAULT_WATER,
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
import { EmiTool } from './components/EmiTool';
import { AgeTool } from './components/AgeTool';
import { BmiTool } from './components/BmiTool';
import { TodoTool } from './components/TodoTool';
import { TimerTool } from './components/TimerTool';
import { UtilitiesTool } from './components/UtilitiesTool';
import { GstTool } from './components/GstTool';
import { SipTool } from './components/SipTool';
import { FuelTool } from './components/FuelTool';
import { GradesTool } from './components/GradesTool';
import { MedicineTool } from './components/MedicineTool';
import { WaterTool } from './components/WaterTool';
import { QrTool } from './components/QrTool';
import { SplitTool } from './components/SplitTool';
import { CameraGalleryTool } from './components/CameraGalleryTool';
import { GamesHubTool } from './components/GamesHubTool';
import { SettingsModal } from './components/SettingsModal';
import { playAlarmTone } from './utils/alarmAudio';
import { getTranslations } from './utils/i18n';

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

type ToolGroup = 'All' | 'Money' | 'Daily' | 'Health' | 'Student & Mobile' | 'Games';

interface ToolCatalogItem {
  id: Exclude<ToolId, 'home'>;
  name: string;
  shortDesc: string;
  category: Exclude<ToolGroup, 'All'>;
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
    category: 'Daily',
    keywords: 'grocery groceries shopping list cart market produce food',
    tileBg: 'bg-gradient-to-b from-[#E6FBF3] to-[#C8F5E5]',
    tileBorder: 'border-[#7DE2C4]',
    icon: <GroceryCartTileIcon className="w-12 h-12" />,
  },
  {
    id: 'birthday',
    name: 'Birthday Alarm',
    shortDesc: 'Countdown, chimes & gift reminders',
    category: 'Daily',
    keywords: 'birthday alarm reminder clock anniversary cake gift chime',
    tileBg: 'bg-gradient-to-b from-[#F5E8FF] to-[#E6C7FF]',
    tileBorder: 'border-[#C88DFC]',
    icon: <BirthdayAlarmTileIcon className="w-12 h-12" />,
  },
  {
    id: 'budget',
    name: 'Expense Manager',
    shortDesc: 'Personal finance & monthly budget',
    category: 'Money',
    keywords: 'budget tracker expense manager money finance income spending cashflow',
    tileBg: 'bg-gradient-to-b from-[#ECFBDF] to-[#D2F5B4]',
    tileBorder: 'border-[#96DF65]',
    icon: <BudgetWalletTileIcon className="w-12 h-12" />,
  },
  {
    id: 'calculator',
    name: 'Calculator',
    shortDesc: 'Standard, tip split & discounts',
    category: 'Money',
    keywords: 'calculator math tip split discount percentage tax',
    tileBg: 'bg-gradient-to-b from-[#E5F2FF] to-[#C2E0FF]',
    tileBorder: 'border-[#84BEFA]',
    icon: <CalculatorTileIcon className="w-12 h-12" />,
  },
  {
    id: 'notes',
    name: 'Notes',
    shortDesc: 'Pinned checklists & quick thoughts',
    category: 'Daily',
    keywords: 'notes notepad memo checklist sticky pin',
    tileBg: 'bg-gradient-to-b from-[#FFF2DF] to-[#FFD8A8]',
    tileBorder: 'border-[#F7B668]',
    icon: <NotesTileIcon className="w-12 h-12" />,
  },
  {
    id: 'converter',
    name: 'Converter',
    shortDesc: 'Kitchen, weight, length & temp',
    category: 'Daily',
    keywords: 'converter units kitchen cups ml kg lb celsius fahrenheit length',
    tileBg: 'bg-gradient-to-b from-[#E4F4FF] to-[#C2E6FF]',
    tileBorder: 'border-[#7AC4FA]',
    icon: <ConverterTileIcon className="w-12 h-12" />,
  },
  {
    id: 'todo',
    name: 'Daily To-Do',
    shortDesc: 'Tasks, priorities & daily checklist',
    category: 'Daily',
    keywords: 'todo tasks checklist daily work planner',
    tileBg: 'bg-gradient-to-b from-[#EEF2FF] to-[#D9E2FF]',
    tileBorder: 'border-[#94AEFF]',
    icon: <CheckSquare className="w-11 h-11 text-indigo-700" />,
  },
  {
    id: 'emi',
    name: 'EMI Calculator',
    shortDesc: 'Loan EMI & interest breakdown',
    category: 'Money',
    keywords: 'emi loan interest bank finance home car',
    tileBg: 'bg-gradient-to-b from-[#FEF9DB] to-[#FCEB9D]',
    tileBorder: 'border-[#E8C547]',
    icon: <Landmark className="w-11 h-11 text-amber-700" />,
  },
  {
    id: 'gst',
    name: 'GST Calculator',
    shortDesc: 'Add/remove GST with CGST & SGST',
    category: 'Money',
    keywords: 'gst tax cgst sgst invoice billing india percentage',
    tileBg: 'bg-gradient-to-b from-[#ECFCCB] to-[#D9F99D]',
    tileBorder: 'border-[#A3E635]',
    icon: <Percent className="w-11 h-11 text-lime-800" />,
  },
  {
    id: 'sip',
    name: 'SIP & FD Planner',
    shortDesc: 'SIP wealth & lump-sum FD returns',
    category: 'Money',
    keywords: 'sip mutual fund fd fixed deposit investment returns compound',
    tileBg: 'bg-gradient-to-b from-[#E0F2FE] to-[#BAE6FD]',
    tileBorder: 'border-[#38BDF8]',
    icon: <TrendingUp className="w-11 h-11 text-sky-700" />,
  },
  {
    id: 'split',
    name: 'Bill Splitter',
    shortDesc: 'Split group expenses & settlements',
    category: 'Money',
    keywords: 'split bill group expense trip friends settle share money',
    tileBg: 'bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A]',
    tileBorder: 'border-[#F59E0B]',
    icon: <Users className="w-11 h-11 text-amber-700" />,
  },
  {
    id: 'fuel',
    name: 'Fuel Cost',
    shortDesc: 'Trip fuel needed & cost per rider',
    category: 'Daily',
    keywords: 'fuel petrol diesel mileage trip travel cost km litre',
    tileBg: 'bg-gradient-to-b from-[#FFEDD5] to-[#FED7AA]',
    tileBorder: 'border-[#FB923C]',
    icon: <Fuel className="w-11 h-11 text-orange-700" />,
  },
  {
    id: 'age',
    name: 'Age Calculator',
    shortDesc: 'Exact age & date difference',
    category: 'Student & Mobile',
    keywords: 'age date birth dob years months days difference',
    tileBg: 'bg-gradient-to-b from-[#FCE7F3] to-[#FBCFE8]',
    tileBorder: 'border-[#F48FB1]',
    icon: <CalendarClock className="w-11 h-11 text-pink-700" />,
  },
  {
    id: 'grades',
    name: 'Marks & CGPA',
    shortDesc: 'Exam percentage & CGPA converter',
    category: 'Student & Mobile',
    keywords: 'student marks percentage cgpa gpa exam grade college school',
    tileBg: 'bg-gradient-to-b from-[#E0E7FF] to-[#C7D2FE]',
    tileBorder: 'border-[#818CF8]',
    icon: <GraduationCap className="w-11 h-11 text-indigo-700" />,
  },
  {
    id: 'qr',
    name: 'QR Generator',
    shortDesc: 'UPI payment, Wi-Fi & link QR code',
    category: 'Student & Mobile',
    keywords: 'qr code generator upi payment wifi link scan download',
    tileBg: 'bg-gradient-to-b from-[#F3E8FF] to-[#E9D5FF]',
    tileBorder: 'border-[#C084FC]',
    icon: <QrCode className="w-11 h-11 text-purple-700" />,
  },
  {
    id: 'utilities',
    name: 'Password & Text',
    shortDesc: 'Password generator & word counter',
    category: 'Student & Mobile',
    keywords: 'password generator word counter text case student security',
    tileBg: 'bg-gradient-to-b from-[#F1ECFF] to-[#DFD4FF]',
    tileBorder: 'border-[#B29AFA]',
    icon: <KeyRound className="w-11 h-11 text-violet-700" />,
  },
  {
    id: 'bmi',
    name: 'BMI Calculator',
    shortDesc: 'Body mass index & weight range',
    category: 'Health',
    keywords: 'bmi health weight height fitness body mass',
    tileBg: 'bg-gradient-to-b from-[#E6FBF3] to-[#C2F4E0]',
    tileBorder: 'border-[#6FD9B5]',
    icon: <Activity className="w-11 h-11 text-emerald-700" />,
  },
  {
    id: 'medicine',
    name: 'Medicine Tracker',
    shortDesc: 'Daily pills, meal timing & doses',
    category: 'Health',
    keywords: 'medicine pill tablet reminder health dosage prescription',
    tileBg: 'bg-gradient-to-b from-[#FFE4E6] to-[#FECDD3]',
    tileBorder: 'border-[#FB7185]',
    icon: <Pill className="w-11 h-11 text-rose-700" />,
  },
  {
    id: 'water',
    name: 'Water Tracker',
    shortDesc: 'Daily hydration goal & water log',
    category: 'Health',
    keywords: 'water hydration drink ml litre health tracker glass',
    tileBg: 'bg-gradient-to-b from-[#E0F7FF] to-[#B9EBFF]',
    tileBorder: 'border-[#38BDF8]',
    icon: <Droplets className="w-11 h-11 text-sky-700" />,
  },
  {
    id: 'habits',
    name: 'Daily Habits',
    shortDesc: 'Track custom routines & streaks',
    category: 'Health',
    keywords: 'habits routine tracker streak lifestyle goals daily',
    tileBg: 'bg-gradient-to-b from-[#FFE8F1] to-[#FFC8DF]',
    tileBorder: 'border-[#F594BD]',
    icon: <HeartPulse className="w-11 h-11 text-rose-600" />,
  },
  {
    id: 'timer',
    name: 'Timer & Stopwatch',
    shortDesc: 'Countdown timer & lap stopwatch',
    category: 'Daily',
    keywords: 'timer stopwatch focus pomodoro clock countdown lap',
    tileBg: 'bg-gradient-to-b from-[#FFEBE6] to-[#FFD0C4]',
    tileBorder: 'border-[#F59A82]',
    icon: <Timer className="w-11 h-11 text-orange-700" />,
  },
  {
    id: 'camera',
    name: 'Camera & Gallery',
    shortDesc: 'Snap filtered photos & private gallery',
    category: 'Student & Mobile',
    keywords: 'camera photo selfie gallery picture filters snapshot capture',
    tileBg: 'bg-gradient-to-b from-[#E0F2FE] to-[#C7D2FE]',
    tileBorder: 'border-[#60A5FA]',
    icon: <Camera className="w-11 h-11 text-blue-700" />,
  },
  {
    id: 'games',
    name: 'Games Zone',
    shortDesc: '6 full-screen games incl. Car Racer',
    category: 'Games',
    keywords: 'game games car racing turbo snake 2048 tic tac toe memory whack arcade play',
    tileBg: 'bg-gradient-to-b from-[#EDE9FE] to-[#DDD6FE]',
    tileBorder: 'border-[#8B5CF6]',
    icon: <Gamepad2 className="w-11 h-11 text-violet-700" />,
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
    label: 'EMI & Loan Planner',
    subtitle: 'Monthly EMI & interest',
    target: 'emi',
    bg: 'bg-gradient-to-r from-[#FEF9DB] to-[#FDEAA0]',
    border: 'border-[#E6C34A]',
    icon: <Landmark className="w-5 h-5 text-amber-700" />,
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
    label: 'Birthday Organizer',
    subtitle: 'Birthday alarms & gifts',
    target: 'birthday',
    bg: 'bg-gradient-to-r from-[#F5E7FF] to-[#E5C6FF]',
    border: 'border-[#CB91FB]',
    icon: <AlarmClock className="w-5 h-5 text-violet-700" />,
  },
  {
    label: 'Daily To-Do List',
    subtitle: 'Tasks & priorities',
    target: 'todo',
    bg: 'bg-gradient-to-r from-[#EEF2FF] to-[#D8E1FF]',
    border: 'border-[#96AEFA]',
    icon: <CheckSquare className="w-5 h-5 text-indigo-700" />,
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
    label: 'Age & Date Tools',
    subtitle: 'Exact age & day counter',
    target: 'age',
    bg: 'bg-gradient-to-r from-[#FCE7F3] to-[#FBCFE8]',
    border: 'border-[#F48FB1]',
    icon: <CalendarClock className="w-5 h-5 text-pink-700" />,
  },
  {
    label: 'BMI Calculator',
    subtitle: 'Health & ideal weight',
    target: 'bmi',
    bg: 'bg-gradient-to-r from-[#E6FBF3] to-[#C4F4E2]',
    border: 'border-[#73DAB7]',
    icon: <Activity className="w-5 h-5 text-emerald-700" />,
  },
  {
    label: 'Daily Habits',
    subtitle: 'Custom daily goals',
    target: 'habits',
    bg: 'bg-gradient-to-r from-[#FFE8F1] to-[#FFC8DF]',
    border: 'border-[#F594BD]',
    icon: <HeartPulse className="w-5 h-5 text-rose-600" />,
  },
  {
    label: 'Timer & Stopwatch',
    subtitle: 'Countdown & lap timer',
    target: 'timer',
    bg: 'bg-gradient-to-r from-[#FFEBE6] to-[#FFD2C6]',
    border: 'border-[#F59B82]',
    icon: <Timer className="w-5 h-5 text-orange-700" />,
  },
  {
    label: 'Quick Notes',
    subtitle: 'Checklists & pinned memos',
    target: 'notes',
    bg: 'bg-gradient-to-r from-[#FFF6DC] to-[#FFE5A3]',
    border: 'border-[#F2CA66]',
    icon: <FileText className="w-5 h-5 text-amber-700" />,
  },
  {
    label: 'Unit Converter',
    subtitle: 'Kitchen, weight & temp',
    target: 'converter',
    bg: 'bg-gradient-to-r from-[#E4FBF2] to-[#C6F4E3]',
    border: 'border-[#7CDCC0]',
    icon: <ArrowLeftRight className="w-5 h-5 text-emerald-700" />,
  },
  {
    label: 'GST Calculator',
    subtitle: 'CGST, SGST & net price',
    target: 'gst',
    bg: 'bg-gradient-to-r from-[#ECFCCB] to-[#D9F99D]',
    border: 'border-[#A3E635]',
    icon: <Percent className="w-5 h-5 text-lime-800" />,
  },
  {
    label: 'SIP & FD Planner',
    subtitle: 'Monthly SIP & FD returns',
    target: 'sip',
    bg: 'bg-gradient-to-r from-[#E0F2FE] to-[#BAE6FD]',
    border: 'border-[#38BDF8]',
    icon: <TrendingUp className="w-5 h-5 text-sky-700" />,
  },
  {
    label: 'Group Bill Splitter',
    subtitle: 'Split trips & settlements',
    target: 'split',
    bg: 'bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A]',
    border: 'border-[#F59E0B]',
    icon: <Users className="w-5 h-5 text-amber-700" />,
  },
  {
    label: 'Fuel Cost Calculator',
    subtitle: 'Trip fuel & cost per rider',
    target: 'fuel',
    bg: 'bg-gradient-to-r from-[#FFEDD5] to-[#FED7AA]',
    border: 'border-[#FB923C]',
    icon: <Fuel className="w-5 h-5 text-orange-700" />,
  },
  {
    label: 'Student Marks & CGPA',
    subtitle: 'Exam % & CGPA converter',
    target: 'grades',
    bg: 'bg-gradient-to-r from-[#E0E7FF] to-[#C7D2FE]',
    border: 'border-[#818CF8]',
    icon: <GraduationCap className="w-5 h-5 text-indigo-700" />,
  },
  {
    label: 'QR Code Generator',
    subtitle: 'UPI, Wi-Fi & text QR PNG',
    target: 'qr',
    bg: 'bg-gradient-to-r from-[#F3E8FF] to-[#E9D5FF]',
    border: 'border-[#C084FC]',
    icon: <QrCode className="w-5 h-5 text-purple-700" />,
  },
  {
    label: 'Medicine Tracker',
    subtitle: 'Daily dosage & meal timing',
    target: 'medicine',
    bg: 'bg-gradient-to-r from-[#FFE4E6] to-[#FECDD3]',
    border: 'border-[#FB7185]',
    icon: <Pill className="w-5 h-5 text-rose-700" />,
  },
  {
    label: 'Water Intake Tracker',
    subtitle: 'Hydration goal & daily log',
    target: 'water',
    bg: 'bg-gradient-to-r from-[#E0F7FF] to-[#B9EBFF]',
    border: 'border-[#38BDF8]',
    icon: <Droplets className="w-5 h-5 text-sky-700" />,
  },
  {
    label: 'Password & Text Tools',
    subtitle: 'Passwords & word counter',
    target: 'utilities',
    bg: 'bg-gradient-to-r from-[#F1ECFF] to-[#DFD4FF]',
    border: 'border-[#B29AFA]',
    icon: <KeyRound className="w-5 h-5 text-violet-700" />,
  },
  {
    label: 'Camera & Gallery',
    subtitle: 'Live camera, filters & photos',
    target: 'camera',
    bg: 'bg-gradient-to-r from-[#E0F2FE] to-[#C7D2FE]',
    border: 'border-[#60A5FA]',
    icon: <Camera className="w-5 h-5 text-blue-700" />,
  },
  {
    label: 'Games Zone (6 Games)',
    subtitle: 'Car Racer, Snake, 2048 & more',
    target: 'games',
    bg: 'bg-gradient-to-r from-[#EDE9FE] to-[#DDD6FE]',
    border: 'border-[#8B5CF6]',
    icon: <Gamepad2 className="w-5 h-5 text-violet-700" />,
  },
];

const VALID_TOOLS: ToolId[] = [
  'home',
  'grocery',
  'birthday',
  'budget',
  'calculator',
  'notes',
  'converter',
  'habits',
  'emi',
  'age',
  'bmi',
  'todo',
  'timer',
  'utilities',
  'gst',
  'sip',
  'fuel',
  'grades',
  'medicine',
  'water',
  'qr',
  'split',
  'camera',
  'games',
];

function getToolFromHash(): ToolId {
  if (typeof window === 'undefined') return 'home';
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim() as ToolId;
  return VALID_TOOLS.includes(cleaned) ? cleaned : 'home';
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>(() => getToolFromHash());
  const [mobileTab, setMobileTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [toolGroupFilter, setToolGroupFilter] = useState<ToolGroup>('All');
  const [showSettings, setShowSettings] = useState(false);

  // Keep active page synced with browser hash & hardware/browser Back button
  useEffect(() => {
    const handleHashChange = () => {
      const nextTool = getToolFromHash();
      setActiveTool(nextTool);
      if (nextTool === 'home') {
        setMobileTab((prev) => (prev === 'favourites' ? 'favourites' : 'home'));
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const [settings, setSettings] = usePersistentState<AppSettings>('db_settings_v5', DEFAULT_SETTINGS);
  const [favourites, setFavourites] = usePersistentState<ToolId[]>('db_favourites_v1', DEFAULT_FAVOURITES);
  const [groceries, setGroceries] = usePersistentState<GroceryItem[]>('db_groceries_v3', DEFAULT_GROCERIES);
  const [birthdays, setBirthdays] = usePersistentState<BirthdayEntry[]>('db_birthdays_v2', DEFAULT_BIRTHDAYS);
  const [transactions, setTransactions] = usePersistentState<BudgetTransaction[]>(
    'db_transactions_v3',
    DEFAULT_TRANSACTIONS
  );
  const [notes, setNotes] = usePersistentState<NoteEntry[]>('db_notes_v3', DEFAULT_NOTES);
  const [habits, setHabits] = usePersistentState<HabitItem[]>('db_habits_v3', DEFAULT_HABITS);
  const [todos, setTodos] = usePersistentState<TodoItem[]>('db_todos_v1', DEFAULT_TODOS);
  const [medicines, setMedicines] = usePersistentState<MedicineReminder[]>('db_medicines_v1', DEFAULT_MEDICINES);
  const [water, setWater] = usePersistentState<WaterState>('db_water_v1', DEFAULT_WATER);
  const [photos, setPhotos] = usePersistentState<GalleryPhoto[]>('db_photos_v1', DEFAULT_PHOTOS);

  const [activeAlarmBanner, setActiveAlarmBanner] = useState<BirthdayEntry | null>(null);
  const triggeredAlarmKeys = useRef<Set<string>>(new Set());

  // Sync Dark/Light theme class on root HTML element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  const t = getTranslations(settings.language ?? 'en');

  // Live clock greeting & formatted date
  const now = new Date();
  const formattedDate = now.toLocaleDateString(settings.language === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const hour = now.getHours();
  const greeting =
    hour < 12 ? t.goodMorning : hour < 17 ? t.goodAfternoon : t.goodEvening;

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

  const openTool = useCallback((id: ToolId) => {
    const nextHash = id === 'home' ? '#/' : `#/${id}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveTool(id);
    if (id === 'home') {
      setMobileTab('home');
    } else {
      setMobileTab('tools');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBackHome = useCallback(() => {
    openTool('home');
  }, [openTool]);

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
        return groceries.length === 0
          ? 'Add your items'
          : `${groceryRemaining.length} to buy · ${settings.currencySymbol}${groceryEstimatedTotal.toFixed(0)} est.`;
      case 'birthday':
        if (!nextBirthday) return 'No alarms set';
        return nextBirthday.isToday
          ? `${nextBirthday.name} today`
          : `${nextBirthday.name} in ${nextBirthday.daysUntil}d`;
      case 'budget':
        if (settings.monthlyBudgetLimit <= 0) {
          return transactions.length === 0
            ? 'Set income & budget'
            : `${settings.currencySymbol}${budgetSummary.spent.toFixed(0)} spent`;
        }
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
        return habits.length === 0 ? 'Add daily goals' : `${habits.length} daily goals`;
      case 'todo': {
        const pending = todos.filter((t) => !t.completed).length;
        return todos.length === 0 ? 'Add daily tasks' : `${pending} pending`;
      }
      case 'emi':
        return 'Loan EMI & interest';
      case 'age':
        return 'DOB & date diff';
      case 'bmi':
        return 'BMI & weight check';
      case 'timer':
        return 'Countdown & laps';
      case 'utilities':
        return 'Password & words';
      case 'gst':
        return 'Add / Remove GST';
      case 'sip':
        return 'SIP & FD returns';
      case 'fuel':
        return 'Trip & mileage cost';
      case 'grades':
        return 'Marks % & CGPA';
      case 'medicine': {
        if (medicines.length === 0) return 'Add daily pills';
        const taken = medicines.filter((m) => m.takenToday).length;
        return `${taken}/${medicines.length} taken today`;
      }
      case 'water':
        if (water.consumedMl === 0 && water.targetMl === 0) return 'Set hydration goal';
        return water.targetMl > 0
          ? `${(water.consumedMl / 1000).toFixed(1)}L / ${(water.targetMl / 1000).toFixed(1)}L`
          : `${(water.consumedMl / 1000).toFixed(2)}L today`;
      case 'qr':
        return 'UPI, Wi-Fi & text';
      case 'split':
        return 'Group bill split';
      case 'camera':
        return photos.length === 0 ? 'Snap & save photos' : `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}`;
      case 'games':
        return '6 full-screen games';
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

  const handleAddTodo = (item: Omit<TodoItem, 'id'>) => {
    setTodos((prev) => [{ ...item, id: `td-${Date.now()}` }, ...prev]);
  };

  const handleToggleTodo = (id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleDeleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearCompletedTodos = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const handleAddMedicine = (med: Omit<MedicineReminder, 'id'>) => {
    setMedicines((prev) => [...prev, { ...med, id: `med-${Date.now()}` }]);
  };

  const handleToggleMedicineTaken = (id: string) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, takenToday: !m.takenToday } : m))
    );
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetMedicines = () => {
    setMedicines((prev) => prev.map((m) => ({ ...m, takenToday: false })));
  };

  const handleSetWaterTarget = (targetMl: number) => {
    setWater((prev) => ({ ...prev, targetMl }));
  };

  const handleAddWater = (amountMl: number) => {
    const timeStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setWater((prev) => ({
      ...prev,
      consumedMl: prev.consumedMl + amountMl,
      logs: [{ id: `w-${Date.now()}`, amountMl, time: timeStr }, ...prev.logs],
    }));
  };

  const handleResetWater = () => {
    setWater((prev) => ({ ...prev, consumedMl: 0, logs: [] }));
  };

  const handleAddPhoto = (photo: Omit<GalleryPhoto, 'id'>) => {
    setPhotos((prev) => [{ ...photo, id: `ph-${Date.now()}` }, ...prev]);
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearGallery = () => {
    setPhotos([]);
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
      todos,
      medicines,
      water,
      photosCount: photos.length,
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
    setTodos(DEFAULT_TODOS);
    setMedicines(DEFAULT_MEDICINES);
    setWater(DEFAULT_WATER);
    setPhotos(DEFAULT_PHOTOS);
    try {
      window.localStorage.removeItem('db_game_car_best');
      window.localStorage.removeItem('db_game_snake_best');
      window.localStorage.removeItem('db_game_2048_best');
      window.localStorage.removeItem('db_game_whack_best');
    } catch {
      // Ignore storage errors
    }
  };

  const activeToolInfo: Record<ToolId, { title: string; subtitle: string }> = {
    home: { title: 'Daily Buddy', subtitle: 'Your everyday personal utility hub' },
    grocery: { title: 'Shopping & Grocery List', subtitle: 'Plan aisles, track quantities, and log trips straight to your budget' },
    birthday: { title: 'Birthday Alarm & Reminders', subtitle: 'Never miss a birthday with countdowns, custom chimes, and gift ideas' },
    budget: { title: 'Personal Budget Tracker', subtitle: 'Monitor cashflow, monthly limits, and category spending' },
    calculator: { title: 'Everyday Calculator', subtitle: 'Quick math, restaurant tip splitter, and sale discount calculator' },
    notes: { title: 'Quick Notes', subtitle: 'Pin checklists, meal ideas, and everyday reminders' },
    converter: { title: 'Unit Converter', subtitle: 'Instant conversions for kitchen volume, weight, length, and temperature' },
    habits: { title: 'Health & Daily Habits', subtitle: 'Track daily routines, steps, reading, and personal streaks' },
    emi: { title: 'EMI & Loan Calculator', subtitle: 'Calculate monthly EMI, total interest, and principal breakdown' },
    age: { title: 'Age & Date Calculator', subtitle: 'Find exact years, months, days, and upcoming anniversary countdown' },
    bmi: { title: 'BMI Calculator', subtitle: 'Check your Body Mass Index and healthy weight range' },
    todo: { title: 'Daily To-Do List', subtitle: 'Organize your daily tasks by priority and schedule' },
    timer: { title: 'Timer & Stopwatch', subtitle: 'Custom countdown timer with chime and precision lap stopwatch' },
    utilities: { title: 'Password & Text Tools', subtitle: 'Generate secure passwords, count words, and convert text case' },
    gst: { title: 'GST Calculator', subtitle: 'Add or remove GST instantly with CGST and SGST breakdown' },
    sip: { title: 'SIP & FD Investment Planner', subtitle: 'Estimate monthly SIP wealth or lump-sum FD maturity returns' },
    fuel: { title: 'Fuel & Trip Cost Calculator', subtitle: 'Calculate petrol/diesel needed and split travel cost per person' },
    grades: { title: 'Student Marks & CGPA Calculator', subtitle: 'Calculate subject-wise exam percentage and convert CGPA' },
    medicine: { title: 'Daily Medicine Tracker', subtitle: 'Manage your daily pill schedule, meal instructions, and doses' },
    water: { title: 'Water Intake Tracker', subtitle: 'Set your daily hydration target and log every glass of water' },
    qr: { title: 'QR Code Generator', subtitle: 'Create scannable QR codes for UPI payments, Wi-Fi, or text links' },
    split: { title: 'Group Bill & Expense Splitter', subtitle: 'Split group expenses fairly with an instant settlement plan' },
    camera: { title: 'Camera & Photo Gallery', subtitle: 'Capture live filtered photos or import images into your private gallery' },
    games: { title: 'Games Zone', subtitle: 'Play 6 full-screen arcade & puzzle games with zero zoom' },
  };

  const displayedCatalogTools = useMemo(() => {
    let list = filteredTools;
    if (mobileTab === 'favourites' && activeTool === 'home') {
      list = list.filter((t) => favourites.includes(t.id));
    } else if (!normalizedQuery && toolGroupFilter !== 'All') {
      list = list.filter((t) => t.category === toolGroupFilter);
    }
    return list;
  }, [filteredTools, mobileTab, activeTool, favourites, normalizedQuery, toolGroupFilter]);

  const activeToolCatalogEntry = useMemo(
    () => TOOL_CATALOG.find((t) => t.id === activeTool),
    [activeTool]
  );

  return (
    <div className={`min-h-screen bg-[#F6F7FB] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors ${activeTool === 'home' ? 'pb-24 lg:pb-12' : 'pb-12'}`}>
      {/* Top Header: Clean 3-Zone Bar on Home, Dedicated Page Bar with Back Button inside each Tool */}
      {activeTool === 'home' ? (
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line wordmark */}
            <button
              type="button"
              onClick={() => openTool('home')}
              className="text-lg font-display font-extrabold tracking-tight text-[#1E1068] dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <span>Daily Buddy</span>
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300" aria-label="Primary">
              {(
                [
                  { id: 'home', label: t.home },
                  { id: 'grocery', label: 'Grocery List' },
                  { id: 'birthday', label: 'Birthday Alarm' },
                  { id: 'budget', label: 'Budget Tracker' },
                  { id: 'games', label: 'Games Zone' },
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
                        ? 'text-[#2E1AA6] dark:text-[#FACC15] font-semibold border-[#2E1AA6] dark:border-[#FACC15]'
                        : 'border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {navItem.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Upper-Right Settings Button */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Settings className="w-4 h-4" />
                <span>{t.settings}</span>
              </button>
            </div>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-30 bg-[#1E1068] text-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={goBackHome}
                className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.back}</span>
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-display font-bold text-white truncate">
                  {activeToolInfo[activeTool].title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeToolCatalogEntry && (
                <button
                  type="button"
                  onClick={() => toggleFavourite(activeTool)}
                  aria-label={
                    favourites.includes(activeTool)
                      ? `Remove ${activeToolInfo[activeTool].title} from favourites`
                      : `Pin ${activeToolInfo[activeTool].title} to favourites`
                  }
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-white/12 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <Star
                    className={`w-4 h-4 ${
                      favourites.includes(activeTool) ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white'
                    }`}
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                aria-label="Open Settings"
                className="min-h-[42px] px-3 rounded-xl bg-white/12 hover:bg-white/20 flex items-center gap-1.5 text-xs font-semibold text-white transition-colors"
              >
                <Settings className="w-4 h-4 text-white" />
                <span className="hidden sm:inline">{t.settings}</span>
              </button>
            </div>
          </div>
        </header>
      )}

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
                        {t.appTagline}
                      </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight leading-tight text-balance">
                      DAILY <span className="text-[#FACC15]">BUDDY</span>
                    </h1>
                    <p className="text-sm text-indigo-100 mt-1">
                      {t.heroSubtitle}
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
                      placeholder={t.searchPlaceholder}
                      aria-label="Search tools and saved items"
                      className="w-full h-13 pl-12 pr-10 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium shadow-md focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Greeting & Daily Productivity Strip */}
              <div className="mt-6 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x md:divide-slate-200 dark:md:divide-slate-800">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-[#2E1AA6] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{formattedDate}</p>
                    <p className="text-base font-display font-bold text-[#2E1AA6] dark:text-indigo-300">
                      {greeting} {settings.userName ? settings.userName : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3.5 md:pl-5">
                  <div className="flex items-center gap-3.5">
                    <TrophyBadgeIcon className="w-10 h-10 shrink-0" />
                    <div>
                      <p className="text-sm font-display font-bold text-slate-900 dark:text-white">
                        {t.beProductive}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-display font-extrabold text-[#1E1068] dark:text-white">
                    {mobileTab === 'favourites' ? t.favouriteTools : t.quickTools}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {displayedCatalogTools.length} {t.utilitiesReady}
                  </span>
                </div>

                {mobileTab === 'favourites' ? (
                  <button
                    type="button"
                    onClick={() => setMobileTab('home')}
                    className="text-xs font-semibold text-[#2E1AA6] dark:text-indigo-300 hover:underline"
                  >
                    {t.showAllTools}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'All', label: t.groupAll },
                        { id: 'Money', label: t.groupMoney },
                        { id: 'Daily', label: t.groupDaily },
                        { id: 'Health', label: t.groupHealth },
                        { id: 'Student & Mobile', label: t.groupStudentMobile },
                        { id: 'Games', label: t.groupGames },
                      ] as Array<{ id: ToolGroup; label: string }>
                    ).map((group) => (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setToolGroupFilter(group.id)}
                        className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                          toolGroupFilter === group.id
                            ? 'bg-[#2E1AA6] text-white'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {group.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {displayedCatalogTools.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-10 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t.noMatchingTools}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setToolGroupFilter('All');
                      setMobileTab('home');
                    }}
                    className="mt-3 text-xs font-semibold text-[#2E1AA6] dark:text-indigo-300 hover:underline"
                  >
                    {t.resetView}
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

            {/* All Categories Section (Each category opens its own separate tool page) */}
            <section className="space-y-4">
              <h2 className="text-lg font-display font-extrabold text-[#1E1068] dark:text-white">{t.allCategories}</h2>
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
          /* Dedicated Separate Tool Page */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-[#1E1068] dark:text-white tracking-tight">
                  {activeToolInfo[activeTool].title}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeToolInfo[activeTool].subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={goBackHome}
                className="min-h-[42px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.backToAllTools}
              </button>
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

            {activeTool === 'emi' && (
              <EmiTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'age' && <AgeTool />}

            {activeTool === 'bmi' && <BmiTool />}

            {activeTool === 'todo' && (
              <TodoTool
                todos={todos}
                onAdd={handleAddTodo}
                onToggle={handleToggleTodo}
                onDelete={handleDeleteTodo}
                onClearCompleted={handleClearCompletedTodos}
              />
            )}

            {activeTool === 'timer' && (
              <TimerTool soundEnabled={settings.soundEnabled} />
            )}

            {activeTool === 'utilities' && <UtilitiesTool />}

            {activeTool === 'gst' && (
              <GstTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'sip' && (
              <SipTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'fuel' && (
              <FuelTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'grades' && <GradesTool />}

            {activeTool === 'medicine' && (
              <MedicineTool
                medicines={medicines}
                onAdd={handleAddMedicine}
                onToggleTaken={handleToggleMedicineTaken}
                onDelete={handleDeleteMedicine}
                onResetDay={handleResetMedicines}
              />
            )}

            {activeTool === 'water' && (
              <WaterTool
                water={water}
                onSetTarget={handleSetWaterTarget}
                onAddWater={handleAddWater}
                onResetToday={handleResetWater}
              />
            )}

            {activeTool === 'qr' && (
              <QrTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'split' && (
              <SplitTool currencySymbol={settings.currencySymbol} />
            )}

            {activeTool === 'camera' && (
              <CameraGalleryTool
                photos={photos}
                onAddPhoto={handleAddPhoto}
                onDeletePhoto={handleDeletePhoto}
                onClearGallery={handleClearGallery}
              />
            )}

            {activeTool === 'games' && (
              <GamesHubTool soundEnabled={settings.soundEnabled} />
            )}
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar shown only on Home Hub so each tool is a full dedicated page */}
      {activeTool === 'home' && (
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1E1068] text-white border-t border-white/10"
        >
          <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => {
                openTool('home');
                setMobileTab('home');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                mobileTab === 'home'
                  ? 'text-[#FACC15]'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] font-semibold">{t.home}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileTab('tools');
                window.scrollTo({ top: 320, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                mobileTab === 'tools' ? 'text-[#FACC15]' : 'text-indigo-200 hover:text-white'
              }`}
            >
              <Grid2x2 className="w-5 h-5" />
              <span className="text-[11px] font-semibold">{t.tools}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileTab('favourites');
                window.scrollTo({ top: 280, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                mobileTab === 'favourites'
                  ? 'text-[#FACC15]'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              <Star className="w-5 h-5" />
              <span className="text-[11px] font-semibold">{t.favourite}</span>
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
              <span className="text-[11px] font-semibold">{t.more}</span>
            </button>
          </div>
        </nav>
      )}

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
