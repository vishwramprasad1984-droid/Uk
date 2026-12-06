import React, { useEffect, useState } from 'react';
import { Bot, RotateCcw, Users } from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

type Cell = 'X' | 'O' | null;
type GameMode = 'bot' | 'pvp';
type Difficulty = 'easy' | 'hard';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getWinner(board: Cell[]): { winner: 'X' | 'O' | 'DRAW' | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'DRAW', line: [] };
  }
  return { winner: null, line: [] };
}

function minimax(board: Cell[], isMaximizing: boolean): number {
  const { winner } = getWinner(board);
  if (winner === 'O') return 10;
  if (winner === 'X') return -10;
  if (winner === 'DRAW') return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, false));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, true));
        board[i] = null;
      }
    }
    return best;
  }
}

function pickBotMove(board: Cell[], difficulty: Difficulty): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;
  if (difficulty === 'easy' && Math.random() < 0.45) {
    return empty[Math.floor(Math.random() * empty.length)];
  }
  let bestScore = -Infinity;
  let move = empty[0];
  for (const idx of empty) {
    const next = [...board];
    next[idx] = 'O';
    const score = minimax(next, false);
    if (score > bestScore) {
      bestScore = score;
      move = idx;
    }
  }
  return move;
}

interface TicTacToeGameProps {
  soundEnabled: boolean;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({ soundEnabled }) => {
  const [mode, setMode] = useState<GameMode>('bot');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const [scoredThisRound, setScoredThisRound] = useState(false);

  const { winner, line } = getWinner(board);

  useEffect(() => {
    if (winner && !scoredThisRound) {
      setScoredThisRound(true);
      setScores((prev) => ({
        X: prev.X + (winner === 'X' ? 1 : 0),
        O: prev.O + (winner === 'O' ? 1 : 0),
        draw: prev.draw + (winner === 'DRAW' ? 1 : 0),
      }));
      if (soundEnabled && winner !== 'DRAW') {
        playAlarmTone('chime');
      }
    }
  }, [winner, scoredThisRound, soundEnabled]);

  useEffect(() => {
    if (mode !== 'bot' || xTurn || winner) return;
    const timer = window.setTimeout(() => {
      const move = pickBotMove(board, difficulty);
      if (move >= 0) {
        setBoard((prev) => {
          if (prev[move] !== null) return prev;
          const next = [...prev];
          next[move] = 'O';
          return next;
        });
        setXTurn(true);
      }
    }, 420);
    return () => window.clearTimeout(timer);
  }, [mode, xTurn, winner, board, difficulty]);

  const handleCellClick = (index: number) => {
    if (board[index] || winner) return;
    if (mode === 'bot' && !xTurn) return;
    const next = [...board];
    next[index] = xTurn ? 'X' : 'O';
    setBoard(next);
    setXTurn(!xTurn);
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setXTurn(true);
    setScoredThisRound(false);
  };

  const switchMode = (nextMode: GameMode) => {
    setMode(nextMode);
    setScores({ X: 0, O: 0, draw: 0 });
    resetRound();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
        <div>
          <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">Game Setup</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Play against a smart AI opponent or challenge a friend on the same device.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchMode('bot')}
            className={`min-h-[44px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === 'bot'
                ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Bot className="w-4 h-4" />
            Vs Bot
          </button>
          <button
            type="button"
            onClick={() => switchMode('pvp')}
            className={`min-h-[44px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === 'pvp'
                ? 'bg-[#2E1AA6] text-white border-[#2E1AA6]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            2 Players
          </button>
        </div>

        {mode === 'bot' && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Bot Difficulty</p>
            <div className="grid grid-cols-2 gap-2">
              {(['easy', 'hard'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setDifficulty(level);
                    resetRound();
                  }}
                  className={`min-h-[38px] rounded-xl border text-xs font-semibold capitalize ${
                    difficulty === level
                      ? 'bg-indigo-50 dark:bg-indigo-950/70 text-[#2E1AA6] dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {level === 'hard' ? 'Unbeatable' : 'Casual'}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center tabular-nums">
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 p-3">
            <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
              {mode === 'bot' ? 'You (X)' : 'Player X'}
            </p>
            <p className="text-xl font-display font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scores.X}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Draws</p>
            <p className="text-xl font-display font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scores.draw}
            </p>
          </div>
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 p-3">
            <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
              {mode === 'bot' ? 'Bot (O)' : 'Player O'}
            </p>
            <p className="text-xl font-display font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scores.O}
            </p>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col items-center space-y-5">
        <div className="w-full flex items-center justify-between">
          <p className="text-sm font-display font-bold text-slate-900 dark:text-white">
            {winner === 'DRAW'
              ? 'Round Draw'
              : winner
                ? `${winner === 'X' ? (mode === 'bot' ? 'You Win' : 'Player X Wins') : mode === 'bot' ? 'Bot Wins' : 'Player O Wins'}`
                : xTurn
                  ? mode === 'bot'
                    ? 'Your Turn (X)'
                    : 'Player X Turn'
                  : mode === 'bot'
                    ? 'Bot Thinking...'
                    : 'Player O Turn'}
          </p>
          <button
            type="button"
            onClick={resetRound}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Play Again
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-[340px]">
          {board.map((cell, idx) => {
            const isWinCell = line.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                aria-label={`Square ${idx + 1}${cell ? `, ${cell}` : ''}`}
                className={`aspect-square rounded-2xl border-2 text-4xl font-display font-extrabold flex items-center justify-center transition-transform duration-150 active:scale-95 ${
                  isWinCell
                    ? 'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-500 text-emerald-700 dark:text-emerald-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                } ${cell === 'X' && !isWinCell ? 'text-[#2E1AA6] dark:text-indigo-300' : ''} ${
                  cell === 'O' && !isWinCell ? 'text-rose-600 dark:text-rose-400' : ''
                }`}
              >
                {cell}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
