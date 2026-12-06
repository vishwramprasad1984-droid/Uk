import {
  AppSettings,
  BirthdayEntry,
  BudgetTransaction,
  GalleryPhoto,
  GroceryItem,
  HabitItem,
  MedicineReminder,
  NoteEntry,
  TodoItem,
  ToolId,
  WaterState,
} from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  currencySymbol: '₹',
  currencyCode: 'INR',
  monthlyBudgetLimit: 0,
  soundEnabled: true,
  userName: '',
  theme: 'light',
  language: 'en',
};

export const DEFAULT_FAVOURITES: ToolId[] = ['grocery', 'birthday', 'budget'];

export const DEFAULT_GROCERIES: GroceryItem[] = [];

export const DEFAULT_BIRTHDAYS: BirthdayEntry[] = [];

export const DEFAULT_TRANSACTIONS: BudgetTransaction[] = [];

export const DEFAULT_NOTES: NoteEntry[] = [];

export const DEFAULT_HABITS: HabitItem[] = [];

export const DEFAULT_TODOS: TodoItem[] = [];

export const DEFAULT_MEDICINES: MedicineReminder[] = [];

export const DEFAULT_WATER: WaterState = {
  targetMl: 0,
  consumedMl: 0,
  logs: [],
};

export const DEFAULT_PHOTOS: GalleryPhoto[] = [];
