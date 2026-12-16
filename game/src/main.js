// Glue: screens (map / play / won / lost), loop, persistence, input wiring.
import { SETS } from './config.js';
import { createGame, applyClick, useHint, tick, starsFor, finalScore } from './state.js';
import { drawGame, drawMap, hudButtons, overlayButtons, mapCards, cellRect } from './render.js';
import { pointToCell, moveCursor, eventPoint, inRect } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const baseSeed = seedParam !== null ? seedParam : Math.floor(Math.random() * 1e9);

let progress = {};
try { progress = JSON.parse(localStorage.getItem('light-the-toy-shop') || '{}'); } catch { progress = {}; }
let screen = 'map', game = null, frozen = false;
const ui = { now: 0, muted: false, hover: null, cursor: { panel: 0, cell: 0, active: false } };

function saveProgress() {
  try { localStorage.setItem('light-the-toy-shop', JSON.stringify(progress)); } catch { /* private mode */ }
}
function startSet(setIndex) {
  game = createGame(setIndex, `${baseSeed}:${setIndex}:${Date.now() % 100000}`);
  if (seedParam !== null) game = createGame(setIndex, baseSeed);
  screen = 'play';
  ui.cursor = { panel: 0, cell: 0, active: false };
}
function recordWin() {
  const prev = progress[game.setIndex] || {};
  progress[game.setIndex] = {
    stars: Math.max(prev.stars || 0, starsFor(game)),
    best: Math.max(prev.best || 0, finalScore(game)),
  };
  saveProgress();
}
function popup(panel, cell, text, color) {
  const r = cellRect(game.scene, panel, cell);
  game.popups.push({ x: r.cx, y: r.cy - 64, text, color, at: game.elapsed });
}
function clickCell(panel, cell) {
  const before = game.screen;
  const result = applyClick(game, panel, cell);
  if (result === 'find') {
    sfx.find(game.streak);
    popup(panel, cell, `+${game.lastEvent.pts}`, '#06a77d');
    if (game.screen === 'won' && before === 'play') { sfx.win(); recordWin(); }
  } else if (result === 'wrong') {
    sfx.wrong();
    popup(panel, cell, '-5s', '#d90429');
    if (game.screen === 'lost') sfx.lose();
  }
}
function doHint() {
  const cell = useHint(game);
  if (cell >= 0) sfx.hint();
}
function buttonAction(id) {
  sfx.click();
  if (id === 'hint') doHint();
  else if (id === 'pause') game.paused = !game.paused;
  else if (id === 'sound') ui.muted = toggleMute();
  else if (id === 'map') { screen = 'map'; game = null; }
  else if (id === 'next') startSet(Math.min(SETS.length - 1, game.setIndex + 1));
  else if (id === 'replay') startSet(game.setIndex);
}

canvas.addEventListener('pointerdown', ev => {
  const p = eventPoint(canvas, ev);
  if (screen === 'map') {
    const card = mapCards().find(c => inRect(p.x, p.y, c));
    if (card) { sfx.click(); startSet(card.setIndex); }
    return;
  }
  if (!game) return;
  if (game.screen === 'won' || game.screen === 'lost') {
    const b = overlayButtons(game).find(b => inRect(p.x, p.y, b));
    if (b) buttonAction(b.id);
    return;
  }
  const b = hudButtons(game).find(b => inRect(p.x, p.y, b));
  if (b) { buttonAction(b.id); return; }
  const hit = pointToCell(game.scene, p.x, p.y);
  if (hit) { ui.cursor = { ...hit, active: false }; clickCell(hit.panel, hit.cell); }
});
canvas.addEventListener('pointermove', ev => { ui.hover = eventPoint(canvas, ev); });
window.addEventListener('keydown', ev => {
  if (screen !== 'play' || !game) return;
  if (ev.key.startsWith('Arrow')) {
    ev.preventDefault();
    ui.cursor = moveCursor(ui.cursor, game.scene, ev.key);
  } else if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    if (game.screen === 'play') clickCell(ui.cursor.panel, ui.cursor.cell);
  } else if (ev.key === 'h' || ev.key === 'H') doHint();
  else if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') game.paused = !game.paused;
  else if (ev.key === 'm' || ev.key === 'M') ui.muted = toggleMute();
});

// Screenshot staging: frozen deterministic state, no ticking.
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot);
  screen = staged.screen; game = staged.game; frozen = true;
  if (staged.progress.length) progress = Object.fromEntries(staged.progress.map((p, i) => [i, p]));
}

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - last) / 1000);
  last = nowMs;
  if (game && !frozen) tick(game, dt);
  ui.now = game ? game.elapsed : nowMs / 1000; // game clock drives shake/flash/popups
  ui.muted = isMuted();
  if (screen === 'map') drawMap(ctx, progress, ui);
  else if (game) drawGame(ctx, game, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/automation handle (also handy for debugging in the console).
window.__game = {
  get screen() { return screen; },
  get game() { return game; },
  startSet, clickCell,
  cellCenter(panel, cell) { const r = cellRect(game.scene, panel, cell); return { x: r.cx, y: r.cy }; },
};
