import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Gamepad2,
  Grid2x2,
  Grid3x3,
  Layers,
  Maximize2,
  Minimize2,
  Play,
  Target,
} from 'lucide-react';
import { GameId } from '../types';
import { CarRacingGame } from './games/CarRacingGame';
import { TicTacToeGame } from './games/TicTacToeGame';
import { SnakeGame } from './games/SnakeGame';
import { MemoryGame } from './games/MemoryGame';
import { Game2048 } from './games/Game2048';
import { WhackAMoleGame } from './games/WhackAMoleGame';

interface GamesHubToolProps {
  soundEnabled: boolean;
}

interface GameEntry {
  id: GameId;
  title: string;
  genre: string;
  description: string;
  cardBg: string;
  cardBorder: string;
  icon: React.ReactNode;
}

const GAMES_LIST: GameEntry[] = [
  {
    id: 'car',
    title: 'Highway Turbo Racer',
    genre: 'Racing · Full Screen',
    description: '4-lane highway car racing with traffic dodging, ₹ coins, and Nitro boost.',
    cardBg: 'bg-gradient-to-br from-[#DBEAFE] to-[#BFDBFE]',
    cardBorder: 'border-[#60A5FA]',
    icon: <Car className="w-10 h-10 text-blue-800" />,
  },
  {
    id: 'snake',
    title: 'Snake Arcade',
    genre: 'Arcade · Classic',
    description: 'Retro snake gameplay with speed modes, touch D-pad, and high scores.',
    cardBg: 'bg-gradient-to-br from-[#DCFCE7] to-[#BBF7D0]',
    cardBorder: 'border-[#4ADE80]',
    icon: <Gamepad2 className="w-10 h-10 text-emerald-800" />,
  },
  {
    id: '2048',
    title: '2048 Puzzle',
    genre: 'Puzzle · Swipe',
    description: 'Slide and merge matching number tiles until you reach 2048.',
    cardBg: 'bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A]',
    cardBorder: 'border-[#F59E0B]',
    icon: <Grid2x2 className="w-10 h-10 text-amber-800" />,
  },
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe',
    genre: 'Board · AI & 2P',
    description: 'Challenge an unbeatable minimax AI bot or play 2-player local mode.',
    cardBg: 'bg-gradient-to-br from-[#EEF2FF] to-[#C7D2FE]',
    cardBorder: 'border-[#818CF8]',
    icon: <Grid3x3 className="w-10 h-10 text-indigo-800" />,
  },
  {
    id: 'memory',
    title: 'Memory Match',
    genre: 'Brain · Cards',
    description: 'Flip cards and match all hidden symbol pairs in the fewest moves.',
    cardBg: 'bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8]',
    cardBorder: 'border-[#F472B6]',
    icon: <Layers className="w-10 h-10 text-pink-800" />,
  },
  {
    id: 'whack',
    title: 'Whack-a-Mole',
    genre: 'Reflex · 30s',
    description: 'Fast 30-second reflex challenge with combo streaks and speed levels.',
    cardBg: 'bg-gradient-to-br from-[#FFE4E6] to-[#FECDD3]',
    cardBorder: 'border-[#FB7185]',
    icon: <Target className="w-10 h-10 text-rose-800" />,
  },
];

export const GamesHubTool: React.FC<GamesHubToolProps> = ({ soundEnabled }) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeEntry = GAMES_LIST.find((g) => g.id === activeGame) ?? null;

  // Lock body scroll and block pinch-zoom / Ctrl+wheel zoom while a full-screen game is active
  useEffect(() => {
    if (!activeGame) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const preventCtrlWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };
    const preventPinch = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('wheel', preventCtrlWheel, { passive: false });
    window.addEventListener('touchmove', preventPinch, { passive: false });
    window.addEventListener('gesturestart', preventGesture);
    document.addEventListener('fullscreenchange', handleFsChange);

    // Attempt native browser fullscreen automatically when entering a game
    const stageEl = stageRef.current;
    if (stageEl && stageEl.requestFullscreen && !document.fullscreenElement) {
      stageEl.requestFullscreen().catch(() => {
        // Fallback smoothly to fixed inset-0 100dvh viewport fullscreen
      });
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('wheel', preventCtrlWheel);
      window.removeEventListener('touchmove', preventPinch);
      window.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('fullscreenchange', handleFsChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [activeGame]);

  const toggleNativeFullscreen = () => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    if (!document.fullscreenElement && stageEl.requestFullscreen) {
      stageEl.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const exitGame = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setActiveGame(null);
  };

  return (
    <>
      {/* Dedicated Games Zone Hub */}
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#1B0E60] via-[#2E1AA6] to-[#432AD8] text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-300">6 Playable Arcade &amp; Puzzle Games</p>
            <h3 className="text-2xl font-display font-extrabold tracking-tight">
              Full-Screen Games Zone
            </h3>
            <p className="text-xs sm:text-sm text-indigo-100">
              Tap any game below to play in distraction-free full screen with zero zoom.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveGame('car')}
            className="min-h-[44px] px-5 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#1E1068] text-sm font-extrabold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Car className="w-4 h-4" />
            Play Car Racer
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_LIST.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => setActiveGame(game.id)}
              className={`rounded-2xl border-2 ${game.cardBg} ${game.cardBorder} p-5 text-left flex flex-col justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/85 flex items-center justify-center shrink-0">
                  {game.icon}
                </div>
                <span className="text-xs font-semibold text-slate-700">{game.genre}</span>
              </div>

              <div>
                <h4 className="text-lg font-display font-extrabold text-slate-900">{game.title}</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{game.description}</p>
              </div>

              <div className="pt-2 border-t border-black/10 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1E1068]">Launch Full Screen</span>
                <span className="w-9 h-9 rounded-xl bg-[#1E1068] text-white flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen No-Zoom Game Stage Overlay */}
      {activeGame && activeEntry && (
        <div
          ref={stageRef}
          className="fixed inset-0 z-50 h-dvh w-screen overflow-hidden bg-slate-950 text-white flex flex-col game-no-zoom"
          role="dialog"
          aria-modal="true"
          aria-label={activeEntry.title}
        >
          {/* Compact 52px Full-Screen Game Header */}
          <div className="h-13 px-3 sm:px-5 bg-[#1B0E60] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={exitGame}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Games</span>
            </button>

            <h2 className="text-sm sm:text-base font-display font-extrabold text-white truncate">
              {activeEntry.title}
            </h2>

            <button
              type="button"
              onClick={toggleNativeFullscreen}
              aria-label={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
              className="min-h-[38px] min-w-[38px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
            >
              {isNativeFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Full-Screen Playable Body */}
          <div
            className={`flex-1 min-h-0 w-full ${
              activeGame === 'car'
                ? 'overflow-hidden p-2 sm:p-4 flex items-center justify-center'
                : 'overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center'
            }`}
          >
            {activeGame === 'car' && <CarRacingGame soundEnabled={soundEnabled} />}

            {activeGame !== 'car' && (
              <div className="w-full max-w-4xl">
                {activeGame === 'tictactoe' && <TicTacToeGame soundEnabled={soundEnabled} />}
                {activeGame === 'snake' && <SnakeGame soundEnabled={soundEnabled} />}
                {activeGame === 'memory' && <MemoryGame soundEnabled={soundEnabled} />}
                {activeGame === '2048' && <Game2048 soundEnabled={soundEnabled} />}
                {activeGame === 'whack' && <WhackAMoleGame soundEnabled={soundEnabled} />}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
