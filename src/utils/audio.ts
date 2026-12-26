let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay restriction errors until next gesture
    });
  }
  return sharedCtx;
}

export function playTone(
  enabled: boolean,
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'sine',
  volume = 0.06,
  slideTo?: number
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPaperClick(enabled: boolean): void {
  playTone(enabled, 420, 0.055, 'triangle', 0.045, 290);
}

export function playStickerPop(enabled: boolean): void {
  playTone(enabled, 340, 0.09, 'sine', 0.055, 620);
}

export function playWaxStamp(enabled: boolean): void {
  playTone(enabled, 145, 0.16, 'triangle', 0.11, 58);
  setTimeout(() => {
    playTone(enabled, 280, 0.09, 'sine', 0.04, 190);
  }, 45);
}

export function playEnvelopeToggle(enabled: boolean, opening: boolean): void {
  if (opening) {
    playTone(enabled, 260, 0.18, 'sine', 0.045, 470);
  } else {
    playTone(enabled, 440, 0.16, 'sine', 0.045, 240);
  }
}

export function playSuccessChime(enabled: boolean, stars: number): void {
  const notes = stars >= 3 ? [523.25, 659.25, 783.99, 1046.5] : stars === 2 ? [440, 554.37, 659.25] : [392, 493.88];
  notes.forEach((n, idx) => {
    setTimeout(() => {
      playTone(enabled, n, 0.24, 'triangle', 0.06);
    }, idx * 85);
  });
}

export function playUnlockSound(enabled: boolean): void {
  playTone(enabled, 587.33, 0.12, 'sine', 0.055);
  setTimeout(() => playTone(enabled, 880, 0.2, 'triangle', 0.06), 80);
}
