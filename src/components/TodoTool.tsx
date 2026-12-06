import React, { useMemo, useState } from 'react';
import { Check, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { TodoItem, TodoPriority } from '../types';

interface TodoToolProps {
  todos: TodoItem[];
  onAdd: (item: Omit<TodoItem, 'id'>) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearCompleted: () => void;
}

const PRIORITY_TEXT: Record<TodoPriority, { label: string; color: string }> = {
  high: { label: 'High priority', color: 'text-rose-700' },
  medium: { label: 'Medium priority', color: 'text-amber-700' },
  low: { label: 'Low priority', color: 'text-slate-500' },
};

export const TodoTool: React.FC<TodoToolProps> = ({
  todos,
  onAdd,
  onToggle,
  onDelete,
  onClearCompleted,
}) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [dueTime, setDueTime] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

  const pendingCount = useMemo(() => todos.filter((t) => !t.completed).length, [todos]);
  const completedCount = todos.length - pendingCount;

  const filteredTodos = useMemo(() => {
    const rank: Record<TodoPriority, number> = { high: 0, medium: 1, low: 2 };
    return todos
      .filter((t) => {
        if (filter === 'pending' && t.completed) return false;
        if (filter === 'done' && !t.completed) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        return rank[a.priority] - rank[b.priority];
      });
  }, [todos, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({
      title: trimmed,
      priority,
      dueTime: dueTime || undefined,
      completed: false,
    });
    setTitle('');
    setDueTime('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Total Tasks</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {todos.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-indigo-700 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-emerald-700 tabular-nums">
            {completedCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Add Task</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Plan your daily tasks with priority and optional time.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="todo-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Task Description
              </label>
              <input
                id="todo-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a task"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="todo-priority" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Priority
                </label>
                <select
                  id="todo-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TodoPriority)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label htmlFor="todo-time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Time (optional)
                </label>
                <input
                  id="todo-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['all', 'pending', 'done'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'pending' ? 'Pending' : 'Completed'}
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-slate-600 transition-colors"
              >
                Clear Completed
              </button>
            )}
          </div>

          {filteredTodos.length === 0 ? (
            <div className="py-12 text-center">
              <CheckSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">No tasks in this view</p>
              <p className="text-xs text-slate-500 mt-1">
                Add a task on the left to organize your day.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredTodos.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggle(item.id)}
                      aria-label={item.completed ? `Mark ${item.title} incomplete` : `Complete ${item.title}`}
                      className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl shrink-0"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                          item.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 bg-white hover:border-indigo-500'
                        }`}
                      >
                        {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs mt-0.5 tabular-nums">
                        <span className={`font-medium ${PRIORITY_TEXT[item.priority].color}`}>
                          {PRIORITY_TEXT[item.priority].label}
                        </span>
                        {item.dueTime && (
                          <span className="text-slate-500">
                            <span aria-hidden="true"> · </span>
                            Due {item.dueTime}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
