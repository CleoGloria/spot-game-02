// Tiny WebAudio synth: pops, buzz, hint sparkle, win chime. No audio files.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  find: streak => { tone(520 + streak * 60, 0.14, 'sine', 0.2, 880 + streak * 60); tone(1320, 0.1, 'triangle', 0.1, null, 0.05); },
  wrong: () => tone(180, 0.22, 'sawtooth', 0.08, 110),
  hint: () => { tone(990, 0.12, 'triangle', 0.14); tone(1480, 0.16, 'triangle', 0.12, null, 0.09); },
  click: () => tone(660, 0.06, 'triangle', 0.1),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, 'triangle', 0.18, null, i * 0.11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, null, i * 0.16)),
};
