// Static configuration: canvas size, the 8 shop sets, palettes, scoring.
export const W = 1280, H = 720;
export const HUD_H = 116;               // marquee bulbs + giant FOUND counter
export const PANEL_Y = 128, PANEL_H = 576, PANEL_W = 616;
export const PANEL_X = [16, 648];       // SHOP A, SHOP B
export const HEAD_H = 40;               // panel label strip

export const TOY_COLORS = ['#ef476f', '#ffb703', '#06d6a0', '#118ab2', '#9b5de5',
  '#f15bb5', '#00a8e8', '#fb8500', '#43aa8b', '#e63946', '#4361ee', '#90be6d'];
export const INK = '#263238';

// 8 sets: differences 5->10, grid 12->20 toys per panel, all bright shops.
export const SETS = [
  { name: 'Sunny Corner Toys', wall: '#fff3d6', shelf: '#c98a4b', accent: '#ef476f', diffs: 5, cols: 4, rows: 3, time: 150 },
  { name: 'Lemon Shelf',       wall: '#fff9db', shelf: '#b08945', accent: '#f4a259', diffs: 6, cols: 4, rows: 3, time: 165 },
  { name: 'Berry Arcade',      wall: '#ffe5ec', shelf: '#a26769', accent: '#d90429', diffs: 7, cols: 4, rows: 3, time: 180 },
  { name: 'Mint Window',       wall: '#e0fbfc', shelf: '#7f5539', accent: '#06d6a0', diffs: 7, cols: 5, rows: 3, time: 195 },
  { name: 'Peach Parade',      wall: '#ffe8d6', shelf: '#9c6644', accent: '#fb8500', diffs: 8, cols: 5, rows: 3, time: 210 },
  { name: 'Sky Counter',       wall: '#e3f2fd', shelf: '#8d6e63', accent: '#118ab2', diffs: 8, cols: 5, rows: 4, time: 225 },
  { name: 'Grape Gallery',     wall: '#f3e8ff', shelf: '#7f5539', accent: '#9b5de5', diffs: 9, cols: 5, rows: 4, time: 240 },
  { name: 'Rainbow Grand Opening', wall: '#fff7e6', shelf: '#a9714b', accent: '#e63946', diffs: 10, cols: 5, rows: 4, time: 270 },
];

// How subtle a mutation is, by set. Every knob moves monotonically toward
// "harder to spot" as the set number rises (asserted in the logic tests).
export function difficultyParams(setIndex) {
  const t = setIndex / (SETS.length - 1);          // 0 easiest .. 1 hardest
  return {
    resizeFactor: 1.38 - 0.20 * t,                 // 1.38x -> 1.18x
    shiftPx: Math.round(30 - 14 * t),              // 30px -> 16px
    shadeDelta: 0.38 - 0.16 * t,                   // recolor shade shift late on
    farRecolor: t < 0.45,                          // early: whole new colour
    patternDelta: t < 0.5 ? 2 : 1,                 // button count change
    accessoryScale: 1 - 0.25 * t,
  };
}

export const SCORE = { find: 100, comboStep: 20, wrong: -30, wrongSeconds: 5, hint: -50 };
export const HINTS_PER_SET = 3, HINT_COOLDOWN_S = 8;
