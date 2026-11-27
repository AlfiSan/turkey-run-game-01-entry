// Turkey Run — all sound is synthesized with WebAudio. No audio files,
// no network: every gobble, boing and sting is an oscillator built here.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A tiny autumn jig: C major pentatonic, bouncy and a little frantic.
const MELODY = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 0, 523];
const BASS = [131, 131, 175, 196, 175, 131, 98, 131];

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.15, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  jump() {
    tone(280, 0.16, 'square', 0.08, 0, 620);
  },
  land() {
    tone(140, 0.08, 'triangle', 0.1, 0, 90);
  },
  corn() {
    tone(880, 0.07, 'sine', 0.12);
    tone(1318, 0.1, 'sine', 0.12, 0.06);
  },
  hurt() {
    tone(220, 0.25, 'sawtooth', 0.14, 0, 70);
  },
  gobble() {
    // Two quick descending clucks, the turkey's signature panic call.
    tone(420, 0.09, 'square', 0.12, 0, 300);
    tone(380, 0.09, 'square', 0.12, 0.1, 260);
    tone(340, 0.12, 'square', 0.12, 0.2, 220);
  },
  spotted() {
    tone(1100, 0.1, 'square', 0.1);
    tone(1100, 0.1, 'square', 0.1, 0.12);
  },
  hide() {
    tone(520, 0.12, 'triangle', 0.1, 0, 780);
  },
  caught() {
    // A sad little descending sting: dinner is served.
    tone(392, 0.3, 'sawtooth', 0.12, 0, 370);
    tone(311, 0.3, 'sawtooth', 0.12, 0.28, 294);
    tone(233, 0.6, 'sawtooth', 0.12, 0.56, 220);
  },
  escaped() {
    // A bright victory jingle.
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.13));
    tone(1319, 0.5, 'triangle', 0.14, 0.55);
  },
  stage() {
    tone(659, 0.12, 'triangle', 0.12);
    tone(784, 0.12, 'triangle', 0.12, 0.1);
    tone(1047, 0.2, 'triangle', 0.12, 0.2);
  },
};

export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
    if (note > 0) tone(note, 0.16, 'triangle', 0.05);
    if (musicStep % 2 === 0) tone(bass, 0.3, 'sine', 0.06);
    musicStep += 1;
  }, 170);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
