// All canvas drawing. Layout: marquee bulbs + giant FOUND counter on top,
// two huge shop panels filling the rest of the 1280x720 frame.
import { W, H, SETS, INK, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, HEAD_H } from './config.js';
import { drawToy } from './toys.js';
import { bulbsLit, bulbsTotal, accuracy, starsFor, gradeFor, finalScore } from './state.js';

const FONT = '"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif';
const font = (px, weight = 800) => `${weight} ${px}px ${FONT}`;
export const fmtTime = s => { const t = Math.ceil(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

export function cellRect(scene, panel, cell) {
  const ix = PANEL_X[panel] + 14, iy = PANEL_Y + HEAD_H + 4;
  const iw = PANEL_W - 28, ih = PANEL_H - HEAD_H - 16;
  const cw = iw / scene.cols, ch = ih / scene.rows;
  const col = cell % scene.cols, row = Math.floor(cell / scene.cols);
  return { x: ix + col * cw, y: iy + row * ch, w: cw, h: ch, cx: ix + (col + 0.5) * cw, cy: iy + (row + 0.5) * ch - 6 };
}
export const toySizeFor = scene => {
  const r = cellRect(scene, 0, 0);
  return Math.min(r.w * 0.94, r.h * 0.84);
};

export function hudButtons(g) {
  const labels = [`HINT ${g.hintsLeft}`, g.paused ? 'RESUME' : 'PAUSE', 'SOUND', 'MAP'];
  return labels.map((label, i) => ({ id: ['hint', 'pause', 'sound', 'map'][i], label, x: 1280 - 16 - (4 - i) * 92, y: 10, w: 84, h: 36 }));
}
export function overlayButtons(g) {
  const ids = g.screen === 'won' && g.setIndex < SETS.length - 1
    ? [['next', 'NEXT SET'], ['replay', 'REPLAY'], ['map', 'MAP']]
    : [['replay', g.screen === 'lost' ? 'TRY AGAIN' : 'REPLAY'], ['map', 'MAP']];
  const bw = 172, gap = 18, total = ids.length * bw + (ids.length - 1) * gap;
  return ids.map(([id, label], i) => ({ id, label, x: (W - total) / 2 + i * (bw + gap), y: 566, w: bw, h: 56 }));
}
export function mapCards() {
  return SETS.map((s, i) => ({
    setIndex: i, x: 52 + (i % 4) * 302, y: 252 + Math.floor(i / 4) * 212, w: 282, h: 192,
  }));
}

function rr(ctx, x, y, w, h, r, fill, stroke, lw = 4) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function text(ctx, str, x, y, px, color = INK, align = 'center', weight = 800) {
  ctx.font = font(px, weight); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// One marquee bulb. Lit = glowing gold, dark = grey glass.
export function drawBulb(ctx, x, y, r, lit) {
  ctx.save();
  ctx.fillStyle = '#8d6e63'; ctx.fillRect(x - r * 0.32, y - r * 1.45, r * 0.64, r * 0.55);
  if (lit) { ctx.shadowColor = '#ffb703'; ctx.shadowBlur = r * 1.6; }
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = lit ? '#ffd60a' : '#cfc9bd'; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 3.5; ctx.strokeStyle = lit ? '#e08a00' : '#9a9484'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, 7);
  ctx.fillStyle = lit ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.45)'; ctx.fill();
  ctx.restore();
}
export function drawBulbRow(ctx, cx, y, total, lit, r = 17, spacing = 54) {
  const x0 = cx - ((total - 1) * spacing) / 2;
  ctx.beginPath();
  ctx.moveTo(x0 - spacing * 0.7, y - r * 1.5);
  ctx.quadraticCurveTo(cx, y - r * 0.4, x0 + (total - 1) * spacing + spacing * 0.7, y - r * 1.5);
  ctx.lineWidth = 3; ctx.strokeStyle = '#8d6e63'; ctx.stroke();
  for (let i = 0; i < total; i++) drawBulb(ctx, x0 + i * spacing, y, r, i < lit);
}

function drawAwning(ctx) {
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = i % 2 ? '#fff6e5' : '#ef476f';
    ctx.fillRect(i * 40, 0, 40, 6);
    ctx.beginPath(); ctx.arc(i * 40 + 20, 6, 13, 0, Math.PI); ctx.fill();
  }
}

function drawPanel(ctx, g, panel, ui) {
  const set = SETS[g.setIndex], scene = g.scene;
  let x = PANEL_X[panel];
  if (ui.now < g.shakeUntil && g.shakePanel === panel)
    x += Math.sin((g.shakeUntil - ui.now) * 60) * 7;
  rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 22, set.wall, set.accent, 6);
  rr(ctx, x, PANEL_Y, PANEL_W, HEAD_H, 22, set.accent);
  ctx.fillStyle = set.accent; ctx.fillRect(x, PANEL_Y + HEAD_H - 22, PANEL_W, 22);
  text(ctx, panel === 0 ? 'SHOP A' : 'SHOP B', x + PANEL_W / 2, PANEL_Y + HEAD_H / 2 + 1, 30, '#ffffff');
  const size = toySizeFor(scene);
  // shelves
  for (let row = 0; row < scene.rows; row++) {
    const r = cellRect(scene, panel, row * scene.cols);
    const sy = r.y + r.h - 12;
    rr(ctx, x + 10, sy, PANEL_W - 20, 15, 6, set.shelf, 'rgba(0,0,0,.25)', 2);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 14, sy + 2, PANEL_W - 28, 4);
  }
  const toys = panel === 0 ? scene.left : scene.right;
  for (let cell = 0; cell < toys.length; cell++) {
    const r = cellRect(scene, panel, cell);
    const cx = r.cx + (x - PANEL_X[panel]);
    ctx.beginPath(); ctx.ellipse(cx, r.y + r.h - 14, size * 0.36, 8, 0, 0, 7);
    ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fill();
    drawToy(ctx, toys[cell], cx, r.cy, size);
  }
  // found rings + check badges, in BOTH panels
  for (const cell of g.found) {
    const r = cellRect(scene, panel, cell);
    const cx = r.cx + (x - PANEL_X[panel]);
    ctx.beginPath(); ctx.arc(cx, r.cy, size * 0.60, 0, 7);
    ctx.lineWidth = 11; ctx.strokeStyle = '#e91e63'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, r.cy, size * 0.60, 0, 7);
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    const bx = cx + size * 0.42, by = r.cy - size * 0.42;
    ctx.beginPath(); ctx.arc(bx, by, 19, 0, 7);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#e91e63'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 9, by + 1); ctx.lineTo(bx - 2, by + 8); ctx.lineTo(bx + 10, by - 8);
    ctx.lineWidth = 6; ctx.strokeStyle = '#06a77d'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  // hint: vague dashed ring, offset from the real difference
  if (g.hintCell >= 0 && g.screen === 'play') {
    const r = cellRect(scene, panel, g.hintCell);
    const cx = r.cx + (x - PANEL_X[panel]) + 36, cy = r.cy - 28;
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(ui.now * 6);
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.62, 0, 7);
    ctx.setLineDash([16, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#f59e0b'; ctx.stroke();
    ctx.restore();
  }
  // wrong-click flash
  if (g.flash && g.flash.panel === panel && ui.now - g.flash.at < 0.5) {
    const r = cellRect(scene, panel, g.flash.cell);
    const cx = r.cx + (x - PANEL_X[panel]);
    ctx.save(); ctx.globalAlpha = 1 - (ui.now - g.flash.at) * 2;
    ctx.lineWidth = 12; ctx.strokeStyle = '#d90429'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 26, r.cy - 26); ctx.lineTo(cx + 26, r.cy + 26);
    ctx.moveTo(cx + 26, r.cy - 26); ctx.lineTo(cx - 26, r.cy + 26);
    ctx.stroke(); ctx.restore();
  }
  // keyboard reticle
  if (ui.cursor.active && ui.cursor.panel === panel && g.screen === 'play') {
    const r = cellRect(scene, panel, ui.cursor.cell);
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 5; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.roundRect(r.x + 6 + (x - PANEL_X[panel]), r.y + 4, r.w - 12, r.h - 14, 16); ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, g, ui) {
  ctx.fillStyle = '#fff6e5'; ctx.fillRect(0, 0, W, 116);
  drawAwning(ctx);
  text(ctx, 'LIGHT THE', 20, 44, 30, '#d90429', 'left');
  text(ctx, 'TOY SHOP', 20, 78, 30, INK, 'left');
  text(ctx, SETS[g.setIndex].name, 20, 104, 17, '#8d6e63', 'left', 700);
  // The twist, huge: one bulb lights per difference found.
  drawBulbRow(ctx, W / 2, 36, bulbsTotal(g), bulbsLit(g));
  const left = bulbsTotal(g) - bulbsLit(g);
  text(ctx, `FOUND ${bulbsLit(g)}/${bulbsTotal(g)}  •  ${left} LEFT`, W / 2, 88, 52, INK);
  for (const b of hudButtons(g)) {
    const dim = b.id === 'hint' && (g.hintsLeft <= 0 || ui.now < g.hintReadyAt);
    rr(ctx, b.x, b.y, b.w, b.h, 18, dim ? '#e8e0cf' : '#ffffff', dim ? '#c9bfa8' : INK, 3);
    text(ctx, b.id === 'sound' && ui.muted ? 'MUTED' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, dim ? '#a89a7d' : INK);
  }
  const urgent = g.timeLeft < 30 && g.screen === 'play';
  text(ctx, fmtTime(Math.max(0, g.timeLeft)), 1264, 74, 40, urgent ? '#d90429' : INK, 'right');
  text(ctx, g.streak >= 2 ? `SCORE ${g.score}  •  COMBO x${g.streak}` : `SCORE ${g.score}`, 1264, 104, 20, g.streak >= 2 ? '#e91e63' : '#8d6e63', 'right', 700);
  // timer bar
  const frac = Math.max(0, g.timeLeft / SETS[g.setIndex].time);
  ctx.fillStyle = '#eadfc8'; ctx.fillRect(0, 116, W, 9);
  ctx.fillStyle = frac > 0.35 ? '#06a77d' : frac > 0.15 ? '#f59e0b' : '#d90429';
  ctx.fillRect(0, 116, W * frac, 9);
}

function drawPopups(ctx, g, ui) {
  for (const p of g.popups) {
    const age = ui.now - p.at;
    if (age > 1.1) continue;
    ctx.save(); ctx.globalAlpha = 1 - age / 1.1;
    text(ctx, p.text, p.x, p.y - age * 46, 34, p.color);
    ctx.restore();
  }
}

function drawOverlay(ctx, g, ui) {
  ctx.fillStyle = 'rgba(38,32,24,.45)'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 340, 108, 600, 524, 30, '#fffaf0', '#ffb703', 7);
  const won = g.screen === 'won';
  drawBulbRow(ctx, W / 2, 172, bulbsTotal(g), won ? bulbsTotal(g) : bulbsLit(g), 21, 58);
  text(ctx, won ? 'SHOP LIT!' : 'LIGHTS OUT', W / 2, 238, 64, won ? '#e08a00' : '#8d6e63');
  if (won) {
    const stars = starsFor(g);
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(W / 2 + (i - 1) * 92, 318);
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? 20 : 44;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = i < stars ? '#ffd60a' : '#e3dccb'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = i < stars ? '#e08a00' : '#b8b09a'; ctx.stroke();
      ctx.restore();
    }
    text(ctx, `GRADE ${gradeFor(g)}`, W / 2, 392, 36, '#e91e63');
  } else {
    text(ctx, `You found ${bulbsLit(g)} of ${bulbsTotal(g)} differences`, W / 2, 320, 30, INK, 'center', 700);
  }
  text(ctx, `Score ${finalScore(g)}   •   Accuracy ${accuracy(g)}%   •   Time ${fmtTime(g.elapsed)}`, W / 2, 452, 27, INK, 'center', 700);
  text(ctx, `Best streak x${Math.max(1, g.bestStreak)}   •   Hints used ${g.hintsUsed}`, W / 2, 492, 24, '#8d6e63', 'center', 700);
  for (const b of overlayButtons(g)) {
    rr(ctx, b.x, b.y, b.w, b.h, 28, b.id === 'next' || b.id === 'replay' ? '#06a77d' : '#ffffff', INK, 4);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 25, b.id === 'map' ? INK : '#ffffff');
  }
}

export function drawGame(ctx, g, ui) {
  ctx.fillStyle = '#fff6e5'; ctx.fillRect(0, 0, W, H);
  drawPanel(ctx, g, 0, ui);
  drawPanel(ctx, g, 1, ui);
  drawHud(ctx, g, ui);
  drawPopups(ctx, g, ui);
  if (g.paused && g.screen === 'play') {
    ctx.fillStyle = 'rgba(38,32,24,.45)'; ctx.fillRect(0, 0, W, H);
    rr(ctx, 440, 280, 400, 160, 28, '#fffaf0', INK, 5);
    text(ctx, 'PAUSED', W / 2, 340, 52);
    text(ctx, 'Press P or RESUME to keep hunting', W / 2, 392, 21, '#8d6e63', 'center', 700);
  }
  if (g.screen === 'won' || g.screen === 'lost') drawOverlay(ctx, g, ui);
}

const CARD_TOYS = ['rocket', 'teddy', 'duck', 'train', 'robot', 'boat', 'crown', 'plane'];
export function drawMap(ctx, progress, ui) {
  ctx.fillStyle = '#fff6e5'; ctx.fillRect(0, 0, W, H);
  drawAwning(ctx);
  drawBulbRow(ctx, W / 2, 64, 10, 10, 20, 60);
  text(ctx, 'LIGHT THE TOY SHOP', W / 2, 138, 68, INK);
  text(ctx, 'Spot every difference — each one lights a marquee bulb!', W / 2, 192, 29, '#d90429', 'center', 700);
  text(ctx, 'Pick a shop:', W / 2, 228, 22, '#8d6e63', 'center', 700);
  for (const card of mapCards()) {
    const set = SETS[card.setIndex], prog = progress[card.setIndex] || {};
    const hover = ui.hover && ui.hover.x >= card.x && ui.hover.x <= card.x + card.w && ui.hover.y >= card.y && ui.hover.y <= card.y + card.h;
    rr(ctx, card.x, card.y, card.w, card.h, 24, set.wall, set.accent, hover ? 8 : 5);
    text(ctx, `SET ${card.setIndex + 1}`, card.x + 18, card.y + 28, 19, set.accent, 'left');
    const stars = prog.stars || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), card.x + card.w - 18, card.y + 28, 26, '#e08a00', 'right');
    const words = set.name.split(' ');
    const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
    const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    text(ctx, line1, card.x + card.w / 2, card.y + 66, 30);
    if (line2) text(ctx, line2, card.x + card.w / 2, card.y + 98, 30);
    drawToy(ctx, { kind: CARD_TOYS[card.setIndex], main: set.accent, accent: '#118ab2', pattern: 2, accessory: 2, flip: false, scale: 1, dx: 0, dy: 0 },
      card.x + 52, card.y + 142, 74);
    text(ctx, `${set.diffs} differences`, card.x + 168, card.y + 128, 24, INK, 'center', 700);
    text(ctx, `${set.cols * set.rows} toys a side`, card.x + 168, card.y + 156, 21, '#8d6e63', 'center', 700);
    if (prog.best) text(ctx, `Best ${prog.best}`, card.x + 168, card.y + 180, 18, '#06a77d', 'center', 700);
  }
  text(ctx, 'Click a toy that changed between SHOP A and SHOP B  •  Wrong click: −5s  •  3 hints per set  •  Arrows + Enter work too',
    W / 2, 700, 20, '#8d6e63', 'center', 700);
}
