import React, { useMemo, useState } from 'react';
import { Pin, Plus, Trash2 } from 'lucide-react';
import { NoteEntry } from '../types';

interface NotesToolProps {
  notes: NoteEntry[];
  onAdd: (note: Omit<NoteEntry, 'id' | 'updatedAt'>) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
}

const COLOR_STYLES: Record<NoteEntry['color'], string> = {
  amber: 'bg-amber-50/90 border-amber-200/90',
  sky: 'bg-sky-50/90 border-sky-200/90',
  emerald: 'bg-emerald-50/90 border-emerald-200/90',
  violet: 'bg-violet-50/90 border-violet-200/90',
  rose: 'bg-rose-50/90 border-rose-200/90',
};

const SWATCH_BG: Record<NoteEntry['color'], string> = {
  amber: 'bg-amber-300',
  sky: 'bg-sky-300',
  emerald: 'bg-emerald-300',
  violet: 'bg-violet-300',
  rose: 'bg-rose-300',
};

export const NotesTool: React.FC<NotesToolProps> = ({
  notes,
  onAdd,
  onTogglePin,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteEntry['color']>('amber');

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onAdd({
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      color,
      pinned: false,
    });
    setTitle('');
    setContent('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900">Quick Note</h2>
          <p className="text-sm text-slate-500 mt-0.5">Jot down reminders, meal ideas, or lists.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="note-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Title
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Errands for Saturday"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="note-body" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Details
            </label>
            <textarea
              id="note-body"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note here..."
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 resize-y"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">Card Tint</span>
            <div className="flex items-center gap-2.5">
              {(['amber', 'sky', 'emerald', 'violet', 'rose'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select ${c} tint`}
                  className={`w-8 h-8 rounded-full ${SWATCH_BG[c]} transition-transform ${
                    color === c ? 'ring-2 ring-offset-2 ring-[#2E1AA6] scale-105' : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Save Note
          </button>
        </form>
      </section>

      <section className="lg:col-span-8">
        {sortedNotes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-slate-500">
            No notes yet. Create one on the left.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sortedNotes.map((note) => (
              <article
                key={note.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${COLOR_STYLES[note.color]}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-display font-bold text-slate-900">{note.title}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePin(note.id)}
                        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                        className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors ${
                          note.pinned
                            ? 'bg-slate-900/10 text-slate-900'
                            : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900'
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-rose-100 hover:text-rose-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {note.content}
                  </p>
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {note.pinned ? 'Pinned · ' : ''}
                  Updated {note.updatedAt}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
