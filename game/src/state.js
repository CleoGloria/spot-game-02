// Pure game rules: find / wrong / hint / timer / win. No DOM — Node-testable.
// Marquee bulbs lit always equals the found count (the game's twist).
import { SETS, SCORE, HINTS_PER_SET, HINT_COOLDOWN_S } from './config.js';
import { buildScene } from './scenes.js';

export function createGame(setIndex, seed) {
  const scene = buildScene(setIndex, seed);
  return {
    screen: 'play', setIndex, seed, scene,
    found: new Set(), score: 0, streak: 0, bestStreak: 0,
    clicks: 0, wrong: 0, hintsLeft: HINTS_PER_SET, hintsUsed: 0,
    hintCell: -1, hintUntil: 0, hintReadyAt: 0,
    timeLeft: SETS[setIndex].time, elapsed: 0, paused: false,
    lastEvent: null, shakeUntil: 0, shakePanel: -1, flash: null, popups: [],
  };
}

export const bulbsLit = g => g.found.size;
export const bulbsTotal = g => g.scene.diffs.length;
export const isDiffCell = (g, cell) => g.scene.diffs.some(d => d.cell === cell);

// Click a cell in either panel (0 = SHOP A, 1 = SHOP B). Returns event type.
export function applyClick(g, panel, cell, now = g.elapsed) {
  if (g.screen !== 'play' || g.paused) return 'ignored';
  if (g.found.has(cell)) return 'already';
  g.clicks++;
  if (isDiffCell(g, cell)) {
    g.found.add(cell);
    g.streak++; g.bestStreak = Math.max(g.bestStreak, g.streak);
    const pts = SCORE.find + (g.streak - 1) * SCORE.comboStep;
    g.score += pts;
    g.lastEvent = { type: 'find', panel, cell, pts, at: now };
    if (g.hintCell === cell) g.hintCell = -1;
    if (g.found.size === g.scene.diffs.length) g.screen = 'won';
    return 'find';
  }
  g.wrong++; g.streak = 0;
  g.score = Math.max(0, g.score + SCORE.wrong);
  g.timeLeft = Math.max(0, g.timeLeft - SCORE.wrongSeconds);
  g.shakeUntil = now + 0.35; g.shakePanel = panel;
  g.flash = { panel, cell, at: now };
  g.lastEvent = { type: 'wrong', panel, cell, at: now };
  if (g.timeLeft <= 0) g.screen = 'lost';
  return 'wrong';
}

// Hint: vague ring near (not on) a random unfound difference. Costs score,
// limited per set, with a cooldown. rng injectable for tests.
export function useHint(g, rng = Math.random, now = g.elapsed) {
  if (g.screen !== 'play' || g.paused) return -1;
  if (g.hintsLeft <= 0 || now < g.hintReadyAt) return -1;
  const open = g.scene.diffs.filter(d => !g.found.has(d.cell));
  if (!open.length) return -1;
  const cell = open[Math.floor(rng() * open.length)].cell;
  g.hintsLeft--; g.hintsUsed++;
  g.score = Math.max(0, g.score + SCORE.hint);
  g.hintCell = cell; g.hintUntil = now + 4; g.hintReadyAt = now + HINT_COOLDOWN_S;
  return cell;
}

export function tick(g, dt) {
  if (g.screen !== 'play' || g.paused) return;
  g.elapsed += dt;
  g.timeLeft = Math.max(0, g.timeLeft - dt);
  if (g.hintCell >= 0 && g.elapsed > g.hintUntil) g.hintCell = -1;
  if (g.timeLeft <= 0 && g.found.size < g.scene.diffs.length) g.screen = 'lost';
}

export function accuracy(g) {
  return g.clicks ? Math.round(100 * (g.clicks - g.wrong) / g.clicks) : 100;
}
export function starsFor(g) {
  if (g.screen !== 'won') return 0;
  const timeFrac = g.timeLeft / SETS[g.setIndex].time;
  let s = 1;
  if (accuracy(g) >= 80 && g.hintsUsed <= 2) s = 2;
  if (accuracy(g) >= 92 && g.hintsUsed === 0 && timeFrac > 0.25) s = 3;
  return s;
}
export const gradeFor = g => ['—', 'C', 'B', 'S'][starsFor(g)] || 'C';
export function finalScore(g) {
  return g.score + (g.screen === 'won' ? Math.round(g.timeLeft) * 2 : 0);
}
