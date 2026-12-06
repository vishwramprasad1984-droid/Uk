export type ToolId =
  | 'home'
  | 'grocery'
  | 'birthday'
  | 'budget'
  | 'calculator'
  | 'notes'
  | 'converter'
  | 'habits'
  | 'emi'
  | 'age'
  | 'bmi'
  | 'todo'
  | 'timer'
  | 'utilities'
  | 'gst'
  | 'sip'
  | 'fuel'
  | 'grades'
  | 'medicine'
  | 'water'
  | 'qr'
  | 'split'
  | 'camera'
  | 'games';

export type GameId = 'car' | 'tictactoe' | 'snake' | 'memory' | '2048' | 'whack';

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'en' | 'hi' | 'hinglish';

export interface GalleryPhoto {
  id: string;
  dataUrl: string;
  capturedAt: string;
  filter: string;
}

export type TodoPriority = 'low' | 'medium' | 'high';

export interface TodoItem {
  id: string;
  title: string;
  priority: TodoPriority;
  dueTime?: string;
  completed: boolean;
}

export interface MedicineReminder {
  id: string;
  name: string;
  dosage: string;
  time: string;
  timing: 'Before meal' | 'After meal' | 'Empty stomach' | 'Anytime';
  takenToday: boolean;
}

export interface WaterState {
  targetMl: number;
  consumedMl: number;
  logs: Array<{ id: string; amountMl: number; time: string }>;
}

export type NavTab = 'home' | 'tools' | 'favourites' | 'more';

export type GroceryCategory =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Pantry'
  | 'Bakery'
  | 'Beverages'
  | 'Household';

export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: GroceryCategory;
  estimatedPrice: number;
  checked: boolean;
  notes?: string;
}

export type AlarmTone = 'celebration' | 'chime' | 'bell';

export interface BirthdayEntry {
  id: string;
  name: string;
  relation: string;
  birthDate: string; // YYYY-MM-DD
  alarmEnabled: boolean;
  alarmTime: string; // HH:MM (24-hour)
  remindDaysBefore: number; // 0 = day of, 1 = 1 day before, 3, 7
  tone: AlarmTone;
  giftIdea?: string;
  note?: string;
  acknowledgedYear?: number;
}

export type TransactionType = 'expense' | 'income';

export type BudgetCategory =
  | 'Groceries'
  | 'Dining'
  | 'Housing'
  | 'Transport'
  | 'Utilities'
  | 'Health'
  | 'Gifts & Events'
  | 'Entertainment'
  | 'Salary'
  | 'Freelance'
  | 'Other';

export interface BudgetTransaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: BudgetCategory;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface NoteEntry {
  id: string;
  title: string;
  content: string;
  color: 'amber' | 'sky' | 'emerald' | 'violet' | 'rose';
  pinned: boolean;
  updatedAt: string;
}

export interface HabitItem {
  id: string;
  label: string;
  target: number;
  current: number;
  unit: string;
}

export interface AppSettings {
  currencySymbol: string;
  currencyCode: string;
  monthlyBudgetLimit: number;
  soundEnabled: boolean;
  userName: string;
  theme: AppTheme;
  language: AppLanguage;
}
