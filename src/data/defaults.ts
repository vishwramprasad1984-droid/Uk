import {
  AppSettings,
  BirthdayEntry,
  BudgetTransaction,
  GroceryItem,
  HabitItem,
  NoteEntry,
  ToolId,
} from '../types';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function getRelativeDate(offsetDays: number, birthYear?: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = birthYear ?? d.getFullYear();
  return `${year}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const DEFAULT_SETTINGS: AppSettings = {
  currencySymbol: '₹',
  currencyCode: 'INR',
  monthlyBudgetLimit: 45000,
  soundEnabled: true,
  userName: 'Friend',
};

export const DEFAULT_FAVOURITES: ToolId[] = ['grocery', 'birthday', 'budget'];

export const DEFAULT_GROCERIES: GroceryItem[] = [
  {
    id: 'g-1',
    name: 'Organic Shimla Apples',
    quantity: 1,
    unit: 'kg',
    category: 'Produce',
    estimatedPrice: 220,
    checked: false,
    notes: 'Crisp & medium sized',
  },
  {
    id: 'g-2',
    name: 'Fresh Spinach Bundle',
    quantity: 2,
    unit: 'bunch',
    category: 'Produce',
    estimatedPrice: 40,
    checked: false,
  },
  {
    id: 'g-3',
    name: 'Greek Plain Yogurt',
    quantity: 2,
    unit: 'tubs',
    category: 'Dairy & Eggs',
    estimatedPrice: 145,
    checked: false,
  },
  {
    id: 'g-4',
    name: 'Free-Range Brown Eggs',
    quantity: 1,
    unit: 'pack',
    category: 'Dairy & Eggs',
    estimatedPrice: 110,
    checked: true,
  },
  {
    id: 'g-5',
    name: 'Multigrain Bread Loaf',
    quantity: 1,
    unit: 'loaf',
    category: 'Bakery',
    estimatedPrice: 75,
    checked: false,
  },
  {
    id: 'g-6',
    name: 'Extra Virgin Olive Oil',
    quantity: 1,
    unit: 'bottle',
    category: 'Pantry',
    estimatedPrice: 680,
    checked: false,
  },
  {
    id: 'g-7',
    name: 'Filter Coffee Powder',
    quantity: 1,
    unit: 'pack',
    category: 'Beverages',
    estimatedPrice: 240,
    checked: true,
  },
];

export const DEFAULT_BIRTHDAYS: BirthdayEntry[] = [
  {
    id: 'b-1',
    name: 'Maya Patel',
    relation: 'Sister',
    birthDate: getRelativeDate(0, 1996), // Today!
    alarmEnabled: true,
    alarmTime: '09:00',
    remindDaysBefore: 0,
    tone: 'celebration',
    giftIdea: 'Ceramic pour-over coffee dripper',
    note: 'Call before brunch and drop off cake',
  },
  {
    id: 'b-2',
    name: 'Daniel Brooks',
    relation: 'Best Friend',
    birthDate: getRelativeDate(3, 1992),
    alarmEnabled: true,
    alarmTime: '08:30',
    remindDaysBefore: 1,
    tone: 'chime',
    giftIdea: 'Vinyl record — Jazz Classics',
    note: 'Dinner reservation at 7:30 PM',
  },
  {
    id: 'b-3',
    name: 'Priya Sharma',
    relation: 'Mom',
    birthDate: getRelativeDate(12, 1966),
    alarmEnabled: true,
    alarmTime: '07:45',
    remindDaysBefore: 3,
    tone: 'celebration',
    giftIdea: 'Cashmere shawl & fresh lilies',
    note: 'Order flowers 2 days ahead',
  },
  {
    id: 'b-4',
    name: 'Lucas Chen',
    relation: 'Colleague',
    birthDate: getRelativeDate(27, 1994),
    alarmEnabled: true,
    alarmTime: '10:00',
    remindDaysBefore: 1,
    tone: 'bell',
    giftIdea: 'Artisan matcha gift box',
  },
];

export const DEFAULT_TRANSACTIONS: BudgetTransaction[] = [
  {
    id: 't-1',
    title: 'Monthly Salary',
    amount: 85000,
    type: 'income',
    category: 'Salary',
    date: getRelativeDate(-4),
    note: 'Direct deposit',
  },
  {
    id: 't-2',
    title: 'Apartment Rent',
    amount: 22000,
    type: 'expense',
    category: 'Housing',
    date: getRelativeDate(-3),
    note: 'Monthly lease payment',
  },
  {
    id: 't-3',
    title: 'Fresh Market Weekly Run',
    amount: 2450,
    type: 'expense',
    category: 'Groceries',
    date: getRelativeDate(-2),
    note: 'Produce, dairy, pantry staples',
  },
  {
    id: 't-4',
    title: 'Electricity & Fiber Broadband',
    amount: 3200,
    type: 'expense',
    category: 'Utilities',
    date: getRelativeDate(-2),
  },
  {
    id: 't-5',
    title: 'Maya Birthday Gift',
    amount: 1850,
    type: 'expense',
    category: 'Gifts & Events',
    date: getRelativeDate(-1),
    note: 'Pour-over coffee set',
  },
  {
    id: 't-6',
    title: 'Metro Card & Petrol',
    amount: 2150,
    type: 'expense',
    category: 'Transport',
    date: getRelativeDate(-1),
  },
  {
    id: 't-7',
    title: 'Neighborhood Cafe Lunch',
    amount: 640,
    type: 'expense',
    category: 'Dining',
    date: getRelativeDate(0),
  },
  {
    id: 't-8',
    title: 'Weekend Design Consulting',
    amount: 12500,
    type: 'income',
    category: 'Freelance',
    date: getRelativeDate(0),
    note: 'Logo refresh invoice',
  },
];

export const DEFAULT_NOTES: NoteEntry[] = [
  {
    id: 'n-1',
    title: 'Weekend Prep Checklist',
    content: 'Pick up dry cleaning by 4 PM.\nWrap Maya’s coffee gift.\nCheck tire pressure before Sunday drive.',
    color: 'amber',
    pinned: true,
    updatedAt: getRelativeDate(0),
  },
  {
    id: 'n-2',
    title: 'Monthly Savings Goal',
    content: 'Aim to keep dining under ₹5,000 this month and move ₹15,000 into emergency savings on the 15th.',
    color: 'emerald',
    pinned: false,
    updatedAt: getRelativeDate(-1),
  },
  {
    id: 'n-3',
    title: 'Meal Ideas for the Week',
    content: 'Monday: Lemon garlic salmon & greens\nTuesday: Chickpea coconut curry\nWednesday: Sourdough avocado toast & eggs',
    color: 'sky',
    pinned: false,
    updatedAt: getRelativeDate(-2),
  },
];

export const DEFAULT_HABITS: HabitItem[] = [
  { id: 'h-1', label: 'Water Intake', target: 8, current: 5, unit: 'glasses' },
  { id: 'h-2', label: 'Daily Steps', target: 8000, current: 5400, unit: 'steps' },
  { id: 'h-3', label: 'Reading', target: 20, current: 15, unit: 'mins' },
];
