// Modern Web Audio feedback with rising streak pitch and unlock fanfare

let audioCtx: AudioContext | null = null;
let muted = false;

const getContext = (): AudioContext | null => {
  if (muted) return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

export const setAudioMuted = (nextMuted: boolean) => {
  muted = nextMuted;
};

export const isAudioMuted = () => muted;

export const initAudio = () => {
  getContext();
};

const playTone = (
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFreq?: number
) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const startTime = ctx.currentTime + startOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
};

// Pentatonic rising notes for juicy streak feedback
const STREAK_BASE_FREQS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

export const playSuccess = (streak = 1) => {
  const ctx = getContext();
  if (!ctx) return;
  const idx = Math.min(STREAK_BASE_FREQS.length - 1, Math.max(0, streak - 1));
  const root = STREAK_BASE_FREQS[idx];
  playTone(ctx, root, 0, 0.13, 0.09, 'sine');
  playTone(ctx, root * 1.25, 0.055, 0.2, 0.08, 'triangle');
  if (streak >= 4) {
    playTone(ctx, root * 1.5, 0.11, 0.24, 0.06, 'sine');
  }
};

export const playUnlock = () => {
  const ctx = getContext();
  if (!ctx) return;
  // Bright celebratory unlock fanfare
  playTone(ctx, 523.25, 0, 0.16, 0.08, 'triangle');
  playTone(ctx, 659.25, 0.07, 0.16, 0.08, 'triangle');
  playTone(ctx, 783.99, 0.14, 0.18, 0.08, 'sine');
  playTone(ctx, 1046.5, 0.22, 0.36, 0.09, 'sine');
};

export const playBonus = () => {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.16, 0.07, 'sine');
  playTone(ctx, 659.25, 0.06, 0.18, 0.07, 'sine');
  playTone(ctx, 783.99, 0.12, 0.2, 0.07, 'triangle');
  playTone(ctx, 1046.5, 0.18, 0.28, 0.06, 'sine');
};

export const playFailure = () => {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 220, 0, 0.18, 0.08, 'triangle', 140);
  playTone(ctx, 165, 0.04, 0.2, 0.05, 'sine', 110);
};

export const playGameOver = () => {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 440, 0, 0.24, 0.07, 'sine');
  playTone(ctx, 349.23, 0.16, 0.28, 0.07, 'sine');
  playTone(ctx, 293.66, 0.34, 0.45, 0.07, 'triangle', 261.63);
};
