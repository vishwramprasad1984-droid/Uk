import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { playAlarmTone } from '../../utils/alarmAudio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface TrafficCar {
  id: number;
  lane: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;
  accent: string;
}

interface CoinItem {
  id: number;
  lane: number;
  y: number;
  collected: boolean;
}

interface CarRacingGameProps {
  soundEnabled: boolean;
}

const LANE_COUNT = 4;
const CANVAS_W = 400;
const CANVAS_H = 660;
const ROAD_LEFT = 46;
const ROAD_RIGHT = CANVAS_W - 46;
const ROAD_W = ROAD_RIGHT - ROAD_LEFT;
const LANE_W = ROAD_W / LANE_COUNT;
const PLAYER_W = 42;
const PLAYER_H = 74;
const PLAYER_Y = CANVAS_H - 118;

const TRAFFIC_PALETTE = [
  { color: '#EF4444', accent: '#FCA5A5' },
  { color: '#3B82F6', accent: '#93C5FD' },
  { color: '#10B981', accent: '#6EE7B7' },
  { color: '#F97316', accent: '#FDBA74' },
  { color: '#8B5CF6', accent: '#C4B5FD' },
  { color: '#EC4899', accent: '#F9A8D4' },
];

function laneCenterX(lane: number): number {
  return ROAD_LEFT + lane * LANE_W + LANE_W / 2;
}

export const CarRacingGame: React.FC<CarRacingGameProps> = ({ soundEnabled }) => {
  const [status, setStatus] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(80);
  const [turboActive, setTurboActive] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('db_game_car_best') || '0');
    } catch {
      return 0;
    }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusRef = useRef<GameState>('TITLE_MENU');
  const playerLaneRef = useRef<number>(1);
  const playerXRef = useRef<number>(laneCenterX(1));
  const turboRef = useRef<boolean>(false);
  const scoreRef = useRef<number>(0);
  const coinsRef = useRef<number>(0);
  const speedRef = useRef<number>(4.8);
  const dashOffsetRef = useRef<number>(0);
  const trafficRef = useRef<TrafficCar[]>([]);
  const coinItemsRef = useRef<CoinItem[]>([]);
  const spawnTimerRef = useRef<number>(0);
  const coinTimerRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);
  const rafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const soundRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const moveLane = useCallback((delta: -1 | 1) => {
    if (statusRef.current !== 'PLAYING') return;
    playerLaneRef.current = Math.max(0, Math.min(LANE_COUNT - 1, playerLaneRef.current + delta));
  }, []);

  const setTurbo = useCallback((active: boolean) => {
    if (statusRef.current !== 'PLAYING') {
      turboRef.current = false;
      setTurboActive(false);
      return;
    }
    turboRef.current = active;
    setTurboActive(active);
  }, []);

  const startGame = useCallback(() => {
    playerLaneRef.current = 1;
    playerXRef.current = laneCenterX(1);
    turboRef.current = false;
    setTurboActive(false);
    scoreRef.current = 0;
    coinsRef.current = 0;
    speedRef.current = 5.0;
    dashOffsetRef.current = 0;
    trafficRef.current = [];
    coinItemsRef.current = [];
    spawnTimerRef.current = 0;
    coinTimerRef.current = 0;
    lastFrameRef.current = performance.now();
    setScore(0);
    setCoins(0);
    setSpeedKmh(80);
    setStatus('PLAYING');
  }, []);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (statusRef.current === 'PLAYING') {
          e.preventDefault();
          setTurbo(true);
        }
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (statusRef.current === 'PLAYING') setStatus('PAUSED');
        else if (statusRef.current === 'PAUSED') {
          lastFrameRef.current = performance.now();
          setStatus('PLAYING');
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        setTurbo(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [moveLane, setTurbo]);

  // Draw helper
  const drawCar = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    bodyColor: string,
    accentColor: string,
    isPlayer: boolean,
    tilt = 0
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w, h, 10);
    ctx.fill();

    // Wheels
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-w / 2 - 3, -h / 2 + 10, 5, 16);
    ctx.fillRect(w / 2 - 2, -h / 2 + 10, 5, 16);
    ctx.fillRect(-w / 2 - 3, h / 2 - 26, 5, 16);
    ctx.fillRect(w / 2 - 2, h / 2 - 26, 5, 16);

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();

    // Racing stripe for player
    if (isPlayer) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-3, -h / 2 + 2, 6, h - 4);
    }

    // Windshield & Cabin
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 16, w - 12, h - 34, 6);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 8, -h / 2 + 25, w - 16, h - 50, 4);
    ctx.fill();

    // Headlights / Taillights
    if (isPlayer) {
      // Headlight beams
      ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 6, -h / 2);
      ctx.lineTo(-w / 2 - 8, -h / 2 - 48);
      ctx.lineTo(-w / 2 + 18, -h / 2 - 48);
      ctx.lineTo(-w / 2 + 14, -h / 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w / 2 - 14, -h / 2);
      ctx.lineTo(w / 2 - 18, -h / 2 - 48);
      ctx.lineTo(w / 2 + 8, -h / 2 - 48);
      ctx.lineTo(w / 2 - 6, -h / 2);
      ctx.fill();

      // Headlights
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-w / 2 + 5, -h / 2 + 1, 9, 4);
      ctx.fillRect(w / 2 - 14, -h / 2 + 1, 9, 4);

      // Nitro exhaust flame
      if (turboRef.current) {
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.moveTo(-7, h / 2);
        ctx.lineTo(0, h / 2 + 22 + Math.random() * 10);
        ctx.lineTo(7, h / 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(-3.5, h / 2);
        ctx.lineTo(0, h / 2 + 12 + Math.random() * 6);
        ctx.lineTo(3.5, h / 2);
        ctx.fill();
      }
    } else {
      // Traffic rear lights
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-w / 2 + 5, h / 2 - 4, 8, 3);
      ctx.fillRect(w / 2 - 13, h / 2 - 4, 8, 3);
    }

    ctx.restore();
  };

  // Main animation loop
  useEffect(() => {
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min(2.2, Math.max(0.4, (now - lastFrameRef.current) / 16.67));
      lastFrameRef.current = now;

      const isPlaying = statusRef.current === 'PLAYING';
      const activeSpeed = speedRef.current * (turboRef.current ? 1.55 : 1);

      if (isPlaying) {
        // Accelerate gradually
        speedRef.current = Math.min(11.5, speedRef.current + 0.0014 * dt);
        dashOffsetRef.current = (dashOffsetRef.current + activeSpeed * 2.2 * dt) % 56;

        // Smooth lane glide
        const targetX = laneCenterX(playerLaneRef.current);
        const diffX = targetX - playerXRef.current;
        playerXRef.current += diffX * Math.min(1, 0.24 * dt);

        // Score & HUD sync
        scoreRef.current += activeSpeed * 0.25 * dt;
        const intScore = Math.floor(scoreRef.current);
        setScore(intScore);
        setSpeedKmh(Math.round(activeSpeed * 18));

        // Spawn traffic cars cleanly with guaranteed open lane
        spawnTimerRef.current += dt * activeSpeed;
        const spawnGap = Math.max(155, 250 - speedRef.current * 8);
        if (spawnTimerRef.current >= spawnGap) {
          spawnTimerRef.current = 0;
          const lane = Math.floor(Math.random() * LANE_COUNT);
          const nearTopSameLane = trafficRef.current.some((c) => c.lane === lane && c.y < 140);
          const blockedCountNearTop = new Set(
            trafficRef.current.filter((c) => c.y < 170).map((c) => c.lane)
          ).size;

          if (!nearTopSameLane && blockedCountNearTop < LANE_COUNT - 1) {
            const palette = TRAFFIC_PALETTE[Math.floor(Math.random() * TRAFFIC_PALETTE.length)];
            trafficRef.current.push({
              id: nextIdRef.current++,
              lane,
              y: -90,
              width: 40,
              height: 70 + Math.floor(Math.random() * 14),
              speed: activeSpeed * (0.52 + Math.random() * 0.22),
              color: palette.color,
              accent: palette.accent,
            });
          }
        }

        // Spawn coins
        coinTimerRef.current += dt * activeSpeed;
        if (coinTimerRef.current >= 190) {
          coinTimerRef.current = 0;
          const lane = Math.floor(Math.random() * LANE_COUNT);
          const collidesTop = trafficRef.current.some((c) => c.lane === lane && c.y < 110);
          if (!collidesTop) {
            coinItemsRef.current.push({
              id: nextIdRef.current++,
              lane,
              y: -30,
              collected: false,
            });
          }
        }

        // Move traffic & detect crash
        const nextTraffic: TrafficCar[] = [];
        let crashed = false;
        for (const car of trafficRef.current) {
          car.y += (activeSpeed - car.speed * 0.35 + 2.4) * dt;
          if (car.y < CANVAS_H + 100) {
            nextTraffic.push(car);
            const carX = laneCenterX(car.lane);
            const overlapX = Math.abs(playerXRef.current - carX) < (PLAYER_W + car.width) * 0.42;
            const overlapY = Math.abs(PLAYER_Y - car.y) < (PLAYER_H + car.height) * 0.44;
            if (overlapX && overlapY) {
              crashed = true;
            }
          }
        }
        trafficRef.current = nextTraffic;

        // Move coins & collect
        const nextCoins: CoinItem[] = [];
        for (const coin of coinItemsRef.current) {
          coin.y += activeSpeed * 1.45 * dt;
          if (!coin.collected && coin.y < CANVAS_H + 40) {
            const cx = laneCenterX(coin.lane);
            if (Math.abs(playerXRef.current - cx) < 30 && Math.abs(PLAYER_Y - coin.y) < 42) {
              coin.collected = true;
              coinsRef.current += 1;
              scoreRef.current += 50;
              setCoins(coinsRef.current);
              if (soundRef.current) playAlarmTone('chime');
            } else {
              nextCoins.push(coin);
            }
          }
        }
        coinItemsRef.current = nextCoins;

        if (crashed) {
          statusRef.current = 'GAME_OVER';
          turboRef.current = false;
          setTurboActive(false);
          setStatus('GAME_OVER');
          if (soundRef.current) playAlarmTone('bell');
          const finalScore = Math.floor(scoreRef.current);
          setScore(finalScore);
          setBestScore((prev) => {
            const nextBest = Math.max(prev, finalScore);
            try {
              window.localStorage.setItem('db_game_car_best', String(nextBest));
            } catch {
              // Ignore storage error
            }
            return nextBest;
          });
        }
      }

      // --- RENDER SCENE ---
      // Grass shoulders
      ctx.fillStyle = '#14532D';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Shoulder texture stripes
      ctx.fillStyle = '#166534';
      for (let y = (dashOffsetRef.current % 56) - 56; y < CANVAS_H; y += 56) {
        ctx.fillRect(0, y, ROAD_LEFT - 6, 26);
        ctx.fillRect(ROAD_RIGHT + 6, y, ROAD_LEFT - 6, 26);
      }

      // Curb guardrails
      for (let y = (dashOffsetRef.current % 40) - 40; y < CANVAS_H; y += 40) {
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(ROAD_LEFT - 6, y, 6, 20);
        ctx.fillRect(ROAD_RIGHT, y, 6, 20);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(ROAD_LEFT - 6, y + 20, 6, 20);
        ctx.fillRect(ROAD_RIGHT, y + 20, 6, 20);
      }

      // Asphalt highway
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

      // Lane dashed lines
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 32]);
      ctx.lineDashOffset = -dashOffsetRef.current;
      for (let i = 1; i < LANE_COUNT; i++) {
        const lx = ROAD_LEFT + i * LANE_W;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Coins
      for (const coin of coinItemsRef.current) {
        const cx = laneCenterX(coin.lane);
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(cx, coin.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#CA8A04';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#713F12';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', cx, coin.y + 0.5);
      }

      // Traffic cars
      for (const car of trafficRef.current) {
        drawCar(ctx, laneCenterX(car.lane), car.y, car.width, car.height, car.color, car.accent, false);
      }

      // Player car
      const targetX = laneCenterX(playerLaneRef.current);
      const tilt = Math.max(-0.18, Math.min(0.18, (targetX - playerXRef.current) * 0.004));
      drawCar(ctx, playerXRef.current, PLAYER_Y, PLAYER_W, PLAYER_H, '#2E1AA6', '#60A5FA', true, tilt);

      rafRef.current = requestAnimationFrame(render);
    };

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== 'PLAYING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    if (tapX < rect.width / 2) {
      moveLane(-1);
    } else {
      moveLane(1);
    }
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-between gap-2.5 max-w-md mx-auto py-1 game-canvas-lock">
      {/* Compact Top Telemetry HUD */}
      <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-white shrink-0">
        <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
          <span>Score: {score}</span>
          <span className="text-amber-300">Coins: {coins}</span>
          <span className="text-emerald-300">{speedKmh} km/h</span>
        </div>
        <div className="flex items-center gap-1.5">
          {status === 'PLAYING' && (
            <button
              type="button"
              onClick={() => setStatus('PAUSED')}
              aria-label="Pause"
              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center"
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
          {status === 'PAUSED' && (
            <button
              type="button"
              onClick={() => {
                lastFrameRef.current = performance.now();
                setStatus('PLAYING');
              }}
              aria-label="Resume"
              className="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center"
            >
              <Play className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            aria-label="Restart"
            className="w-8 h-8 rounded-lg bg-[#FACC15] text-[#1E1068] flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Responsive Full-Height Canvas Arena */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handleCanvasTap}
          className="max-h-full max-w-full w-auto h-full object-contain block cursor-pointer"
        />

        {status !== 'PLAYING' && (
          <div className="absolute inset-0 bg-slate-950/78 flex flex-col items-center justify-center p-6 text-center text-white space-y-3.5">
            <p className="text-2xl font-display font-extrabold tracking-tight">
              {status === 'TITLE_MENU'
                ? 'Highway Turbo Racer'
                : status === 'PAUSED'
                  ? 'Race Paused'
                  : 'Crash! Game Over'}
            </p>
            <p className="text-xs text-slate-300 max-w-xs tabular-nums">
              {status === 'GAME_OVER'
                ? `Score: ${score} · Coins: ${coins} · Best: ${bestScore}`
                : 'Dodge traffic across 4 lanes, collect ₹ coins, and hold Nitro for top speed.'}
            </p>
            <button
              type="button"
              onClick={
                status === 'PAUSED'
                  ? () => {
                      lastFrameRef.current = performance.now();
                      setStatus('PLAYING');
                    }
                  : startGame
              }
              className="min-h-[46px] px-7 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-[#1E1068] text-sm font-extrabold"
            >
              {status === 'PAUSED' ? 'Resume Race' : status === 'GAME_OVER' ? 'Race Again' : 'Start Race'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Touch Controls Bar (Zero Zoom, Instant Response) */}
      <div className="w-full grid grid-cols-3 gap-2.5 shrink-0 pb-1">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            moveLane(-1);
          }}
          className="min-h-[54px] rounded-xl bg-slate-800 active:bg-indigo-700 border border-slate-700 text-white font-bold text-sm flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="w-5 h-5" />
          Left
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            setTurbo(true);
          }}
          onPointerUp={() => setTurbo(false)}
          onPointerLeave={() => setTurbo(false)}
          onPointerCancel={() => setTurbo(false)}
          className={`min-h-[54px] rounded-xl border font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors ${
            turboActive
              ? 'bg-orange-500 border-amber-300 text-white'
              : 'bg-amber-500/20 border-amber-500/50 text-amber-300'
          }`}
        >
          <Flame className="w-5 h-5" />
          Nitro
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            moveLane(1);
          }}
          className="min-h-[54px] rounded-xl bg-slate-800 active:bg-indigo-700 border border-slate-700 text-white font-bold text-sm flex items-center justify-center gap-1.5"
        >
          Right
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
