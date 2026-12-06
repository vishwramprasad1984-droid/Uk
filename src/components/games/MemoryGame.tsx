import React, { useEffect, useState } from 'react';
import {
  Anchor,
  Compass,
  Crown,
  Flame,
  Heart,
  Leaf,
  Moon,
  Music,
  RotateCcw,
  Star,
  Sun,
  Zap,
} from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

interface CardItem {
  uid: string;
  symbolId: string;
  matched: boolean;
}

const SYMBOLS = [
  { id: 'star', icon: Star, color: 'text-amber-500' },
  { id: 'heart', icon: Heart, color: 'text-rose-500' },
  { id: 'sun', icon: Sun, color: 'text-orange-500' },
  { id: 'moon', icon: Moon, color: 'text-indigo-500' },
  { id: 'leaf', icon: Leaf, color: 'text-emerald-600' },
  { id: 'zap', icon: Zap, color: 'text-yellow-500' },
  { id: 'crown', icon: Crown, color: 'text-purple-600' },
  { id: 'music', icon: Music, color: 'text-sky-600' },
  { id: 'flame', icon: Flame, color: 'text-red-500' },
  { id: 'compass', icon: Compass, color: 'text-teal-600' },
  { id: 'anchor', icon: Anchor, color: 'text-blue-700' },
];

function createDeck(pairCount: number): CardItem[] {
  const chosen = SYMBOLS.slice(0, pairCount);
  const deck: CardItem[] = [];
  chosen.forEach((sym) => {
    deck.push({ uid: `${sym.id}-a-${Math.random()}`, symbolId: sym.id, matched: false });
    deck.push({ uid: `${sym.id}-b-${Math.random()}`, symbolId: sym.id, matched: false });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

interface MemoryGameProps {
  soundEnabled: boolean;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ soundEnabled }) => {
  const [pairCount, setPairCount] = useState<6 | 8>(8);
  const [cards, setCards] = useState<CardItem[]>(() => createDeck(8));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);

  const isWon = cards.length > 0 && cards.every((c) => c.matched);

  useEffect(() => {
    if (isWon || moves === 0) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isWon, moves]);

  const startNewGame = (pairs: 6 | 8 = pairCount) => {
    setPairCount(pairs);
    setCards(createDeck(pairs));
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setLocked(false);
  };

  const handleCardClick = (index: number) => {
    if (locked || isWon) return;
    if (flipped.includes(index) || cards[index].matched) return;

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      if (cards[firstIdx].symbolId === cards[secondIdx].symbolId) {
        if (soundEnabled) playAlarmTone('chime');
        setCards((prev) =>
          prev.map((c, i) => (i === firstIdx || i === secondIdx ? { ...c, matched: true } : c))
        );
        setFlipped([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => startNewGame(6)}
            className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold ${
              pairCount === 6
                ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            4 x 3 Easy
          </button>
          <button
            type="button"
            onClick={() => startNewGame(8)}
            className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold ${
              pairCount === 8
                ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            4 x 4 Classic
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
          <span>Moves: {moves}</span>
          <span>Time: {seconds}s</span>
          <button
            type="button"
            onClick={() => startNewGame(pairCount)}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>
      </div>

      {isWon && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-display font-bold text-emerald-900 dark:text-emerald-200">
              All Pairs Matched!
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300 tabular-nums">
              Completed in {moves} moves and {seconds} seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startNewGame(pairCount)}
            className="min-h-[38px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            Play Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {cards.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          const sym = SYMBOLS.find((s) => s.id === card.symbolId);
          const IconComponent = sym?.icon ?? Star;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={isOpen ? card.symbolId : 'Hidden card'}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-transform duration-150 active:scale-95 ${
                card.matched
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700'
                  : isOpen
                    ? 'bg-white dark:bg-slate-800 border-indigo-400'
                    : 'bg-gradient-to-br from-[#2E1AA6] to-[#432AD8] border-[#1E1068] hover:brightness-110'
              }`}
            >
              {isOpen ? (
                <IconComponent className={`w-8 h-8 ${sym?.color ?? 'text-indigo-500'}`} />
              ) : (
                <span className="w-3 h-3 rounded-full bg-white/30" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
