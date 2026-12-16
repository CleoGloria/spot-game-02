// Pointer + keyboard mapping. Pure hit-tests (Node-testable) plus DOM attach.
import { PANEL_X, PANEL_Y, PANEL_W, PANEL_H } from './config.js';
import { cellRect } from './render.js';

export const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Which panel/cell is under a canvas point? null outside the shelves.
export function pointToCell(scene, x, y) {
  for (let panel = 0; panel < 2; panel++) {
    if (x < PANEL_X[panel] || x > PANEL_X[panel] + PANEL_W || y < PANEL_Y || y > PANEL_Y + PANEL_H) continue;
    for (let cell = 0; cell < scene.left.length; cell++) {
      if (inRect(x, y, cellRect(scene, panel, cell))) return { panel, cell };
    }
    return null; // inside panel frame but on the label strip / margin
  }
  return null;
}

// Arrow-key reticle: moves within a panel, crossing the edge swaps panels.
export function moveCursor(cursor, scene, key) {
  let { panel, cell } = cursor;
  let col = cell % scene.cols, row = Math.floor(cell / scene.cols);
  if (key === 'ArrowLeft') { if (col > 0) col--; else if (panel === 1) { panel = 0; col = scene.cols - 1; } }
  if (key === 'ArrowRight') { if (col < scene.cols - 1) col++; else if (panel === 0) { panel = 1; col = 0; } }
  if (key === 'ArrowUp') row = Math.max(0, row - 1);
  if (key === 'ArrowDown') row = Math.min(scene.rows - 1, row + 1);
  return { panel, cell: row * scene.cols + col, active: true };
}

// Convert a pointer event to 1280x720 canvas coordinates (responsive scale).
export function eventPoint(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
}
