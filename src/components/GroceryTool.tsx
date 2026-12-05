import React, { useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  Receipt,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import { GroceryCategory, GroceryItem } from '../types';

interface GroceryToolProps {
  items: GroceryItem[];
  currencySymbol: string;
  onAdd: (item: Omit<GroceryItem, 'id'>) => void;
  onToggle: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onDelete: (id: string) => void;
  onClearChecked: () => void;
  onLogToBudget: (amount: number, count: number) => void;
}

const CATEGORIES: GroceryCategory[] = [
  'Produce',
  'Dairy & Eggs',
  'Bakery',
  'Pantry',
  'Beverages',
  'Household',
];

const QUICK_STAPLES: Array<{
  name: string;
  unit: string;
  category: GroceryCategory;
  price: number;
}> = [
  { name: 'Whole Milk', unit: 'carton', category: 'Dairy & Eggs', price: 68 },
  { name: 'Bananas', unit: 'bunch', category: 'Produce', price: 60 },
  { name: 'Paneer', unit: 'pack', category: 'Dairy & Eggs', price: 110 },
  { name: 'Basmati Rice', unit: 'kg', category: 'Pantry', price: 145 },
  { name: 'Dish Wash Gel', unit: 'bottle', category: 'Household', price: 135 },
  { name: 'Green Tea', unit: 'pack', category: 'Beverages', price: 190 },
];

export const GroceryTool: React.FC<GroceryToolProps> = ({
  items,
  currencySymbol,
  onAdd,
  onToggle,
  onUpdateQty,
  onDelete,
  onClearChecked,
  onLogToBudget,
}) => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [category, setCategory] = useState<GroceryCategory>('Produce');
  const [price, setPrice] = useState('');
  const [filterCategory, setFilterCategory] = useState<GroceryCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'remaining' | 'checked'>('all');
  const [loggedToast, setLoggedToast] = useState<string | null>(null);

  const stats = useMemo(() => {
    const remainingCount = items.filter((i) => !i.checked).length;
    const checkedItems = items.filter((i) => i.checked);
    const totalEstimated = items.reduce((sum, i) => sum + i.estimatedPrice * i.quantity, 0);
    const checkedTotal = checkedItems.reduce((sum, i) => sum + i.estimatedPrice * i.quantity, 0);
    return {
      totalCount: items.length,
      remainingCount,
      checkedCount: checkedItems.length,
      totalEstimated,
      checkedTotal,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        if (filterCategory !== 'All' && item.category !== filterCategory) return false;
        if (statusFilter === 'remaining' && item.checked) return false;
        if (statusFilter === 'checked' && !item.checked) return false;
        return true;
      })
      .sort((a, b) => Number(a.checked) - Number(b.checked));
  }, [items, filterCategory, statusFilter]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<GroceryCategory, GroceryItem[]>();
    filteredItems.forEach((item) => {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    });
    return Array.from(groups.entries());
  }, [filteredItems]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const parsedQty = Math.max(1, Number(quantity) || 1);
    const parsedPrice = Math.max(0, Number(price) || 0);
    onAdd({
      name: trimmed,
      quantity: parsedQty,
      unit: unit.trim() || 'pcs',
      category,
      estimatedPrice: parsedPrice,
      checked: false,
    });
    setName('');
    setQuantity('1');
    setPrice('');
  };

  const handleLogChecked = () => {
    if (stats.checkedCount === 0 || stats.checkedTotal <= 0) return;
    onLogToBudget(Number(stats.checkedTotal.toFixed(2)), stats.checkedCount);
    setLoggedToast(
      `Recorded ${currencySymbol}${stats.checkedTotal.toFixed(2)} (${stats.checkedCount} items) to Budget Tracker.`
    );
    setTimeout(() => setLoggedToast(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* KPI summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">To Pick Up</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {stats.remainingCount}
            <span className="text-sm font-sans font-normal text-slate-400"> / {stats.totalCount} items</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">In Basket</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-emerald-700 tabular-nums">
            {stats.checkedCount}
            <span className="text-sm font-sans font-normal text-slate-400"> checked</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Estimated Full List</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {currencySymbol}
            {stats.totalEstimated.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Basket Subtotal</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-indigo-700 tabular-nums">
            {currencySymbol}
            {stats.checkedTotal.toFixed(2)}
          </p>
        </div>
      </div>

      {loggedToast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center justify-between gap-4">
          <span>{loggedToast}</span>
          <button
            type="button"
            onClick={() => setLoggedToast(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add item + quick staples */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Add Grocery Item</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Organize by aisle and estimate your trip cost.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="grocery-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Item Name
              </label>
              <input
                id="grocery-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fresh Strawberries"
                required
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="grocery-qty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Quantity
                </label>
                <input
                  id="grocery-qty"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="grocery-unit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Unit
                </label>
                <select
                  id="grocery-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="pcs">pcs</option>
                  <option value="pack">pack</option>
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                  <option value="bottle">bottle</option>
                  <option value="carton">carton</option>
                  <option value="loaf">loaf</option>
                  <option value="tubs">tubs</option>
                  <option value="bunch">bunch</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="grocery-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Aisle Category
                </label>
                <select
                  id="grocery-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GroceryCategory)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="grocery-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Unit Price ({currencySymbol})
                </label>
                <input
                  id="grocery-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add to Shopping List
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">Quick-Add Everyday Staples</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_STAPLES.map((staple) => (
                <button
                  key={staple.name}
                  type="button"
                  onClick={() =>
                    onAdd({
                      name: staple.name,
                      quantity: 1,
                      unit: staple.unit,
                      category: staple.category,
                      estimatedPrice: staple.price,
                      checked: false,
                    })
                  }
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-800 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
                >
                  + {staple.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Interactive checklist */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
              {(['all', 'remaining', 'checked'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'All Items' : tab === 'remaining' ? 'To Buy' : 'In Basket'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {stats.checkedCount > 0 && stats.checkedTotal > 0 && (
                <button
                  type="button"
                  onClick={handleLogChecked}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  Log Basket ({currencySymbol}
                  {stats.checkedTotal.toFixed(2)}) to Budget
                </button>
              )}
              {stats.checkedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearChecked}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-600 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Clear Checked
                </button>
              )}
            </div>
          </div>

          {/* Category filter row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filterCategory === cat
                    ? 'bg-[#2E1AA6] text-white'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {groupedByCategory.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBasket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">Your grocery list view is empty</p>
              <p className="text-xs text-slate-500 mt-1">
                Add items on the left or switch your category filter above.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedByCategory.map(([groupName, groupItems]) => (
                <div key={groupName}>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-1">
                    <h3 className="text-xs font-display font-bold tracking-wide text-slate-500">
                      {groupName}
                    </h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {groupItems.map((item) => {
                      const lineTotal = item.estimatedPrice * item.quantity;
                      return (
                        <li
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onToggle(item.id)}
                              aria-label={item.checked ? `Uncheck ${item.name}` : `Check ${item.name}`}
                              className={`min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl transition-colors shrink-0`}
                            >
                              <span
                                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                                  item.checked
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'border-slate-300 bg-white group-hover:border-indigo-500'
                                }`}
                              >
                                {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </span>
                            </button>

                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  item.checked ? 'line-through text-slate-400' : 'text-slate-900'
                                }`}
                              >
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                {item.quantity} {item.unit}
                                {item.estimatedPrice > 0 && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    {currencySymbol}
                                    {item.estimatedPrice.toFixed(2)} each
                                  </>
                                )}
                                {item.notes && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    {item.notes}
                                  </>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50/60">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, -1)}
                                aria-label={`Decrease ${item.name} quantity`}
                                className="min-h-[36px] min-w-[32px] flex items-center justify-center text-slate-600 hover:text-slate-900"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold text-slate-900 tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, 1)}
                                aria-label={`Increase ${item.name} quantity`}
                                className="min-h-[36px] min-w-[32px] flex items-center justify-center text-slate-600 hover:text-slate-900"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="w-16 text-right text-sm font-semibold text-slate-800 tabular-nums">
                              {lineTotal > 0 ? `${currencySymbol}${lineTotal.toFixed(2)}` : '—'}
                            </span>

                            <button
                              type="button"
                              onClick={() => onDelete(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
