import { AlarmTone } from '../types';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a gentle, pleasant synthesized alarm melody using Web Audio API.
 * Safe to invoke on user interaction or active alarm triggers.
 */
export function playAlarmTone(tone: AlarmTone = 'celebration'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Frequencies in Hz
  const patterns: Record<AlarmTone, Array<{ freq: number; start: number; dur: number; type: OscillatorType }>> = {
    // Cheerful birthday arpeggio motif
    celebration: [
      { freq: 523.25, start: 0.0, dur: 0.16, type: 'triangle' }, // C5
      { freq: 523.25, start: 0.18, dur: 0.14, type: 'triangle' }, // C5
      { freq: 587.33, start: 0.34, dur: 0.28, type: 'triangle' }, // D5
      { freq: 523.25, start: 0.66, dur: 0.28, type: 'triangle' }, // C5
      { freq: 698.46, start: 0.98, dur: 0.28, type: 'triangle' }, // F5
      { freq: 659.25, start: 1.3, dur: 0.45, type: 'sine' }, // E5
    ],
    // Soft harmonic marimba chime
    chime: [
      { freq: 587.33, start: 0.0, dur: 0.25, type: 'sine' },
      { freq: 880.0, start: 0.2, dur: 0.28, type: 'sine' },
      { freq: 1174.66, start: 0.42, dur: 0.5, type: 'sine' },
    ],
    // Crisp classic alarm double ring
    bell: [
      { freq: 880, start: 0.0, dur: 0.12, type: 'sine' },
      { freq: 1046.5, start: 0.13, dur: 0.12, type: 'sine' },
      { freq: 880, start: 0.26, dur: 0.12, type: 'sine' },
      { freq: 1046.5, start: 0.39, dur: 0.18, type: 'sine' },
      { freq: 880, start: 0.7, dur: 0.12, type: 'sine' },
      { freq: 1046.5, start: 0.83, dur: 0.25, type: 'sine' },
    ],
  };

  const notes = patterns[tone] ?? patterns.celebration;

  notes.forEach((n) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, now + n.start);

    gain.gain.setValueAtTime(0.001, now + n.start);
    gain.gain.exponentialRampToValueAtTime(0.18, now + n.start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.02);
  });
}
