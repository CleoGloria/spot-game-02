// Parametric canvas toys: 14 kinds, drawn huge with thick outlines and flat
// saturated colour. No images, no emoji. Each toy: {kind, main, accent,
// pattern (button count), accessory 0..3, flip, scale, dx, dy, accScale}.
import { INK } from './config.js';

export const TOY_KINDS = ['rocket', 'teddy', 'duck', 'train', 'kite', 'drum', 'robot',
  'boat', 'ball', 'car', 'plane', 'crown', 'fish', 'umbrella'];

function shape(ctx, fill, path) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
}
const circ = (c, x, y, r, f) => shape(c, f, () => c.arc(x, y, r, 0, 7));
const ell = (c, x, y, rx, ry, f) => shape(c, f, () => c.ellipse(x, y, rx, ry, 0, 0, 7));
const rect = (c, x, y, w, h, f, r = 6) => shape(c, f, () => c.roundRect(x, y, w, h, r));
const poly = (c, pts, f) => shape(c, f, () => { c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); });
const line = (c, x1, y1, x2, y2, col, w = 6) => {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
};
const eye = (c, x, y, r = 4.5) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = INK; c.fill(); };
function star(c, x, y, r, f) {
  shape(c, f, () => {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
  });
}

// Every design is deliberately asymmetric (accent blob, patch, stripe on one
// side) so the "flip" mutation is always visible.
const DRAW = {
  rocket(c, m, a) {
    poly(c, [[-18, 18], [-38, 44], [-14, 44]], a); poly(c, [[18, 18], [38, 44], [14, 44]], a);
    ell(c, 0, -2, 21, 44, m); poly(c, [[-21, -26], [0, -52], [21, -26]], a);
    circ(c, 0, -8, 11, '#caf0f8'); circ(c, 13, 22, 6, a);
    poly(c, [[-10, 44], [0, 58], [10, 44]], '#ffb703');
  },
  teddy(c, m, a) {
    circ(c, -26, -34, 13, m); circ(c, 26, -34, 13, m);
    circ(c, -26, -34, 6, a); circ(c, 26, -34, 6, a);
    ell(c, -30, 34, 13, 10, m); ell(c, 30, 34, 13, 10, m);
    ell(c, 0, 16, 28, 30, m); ell(c, 0, 22, 16, 18, '#fff3d6');
    circ(c, 0, -20, 27, m); ell(c, 0, -10, 13, 9, '#fff3d6');
    eye(c, -10, -26); eye(c, 10, -26); ell(c, 0, -14, 5, 4, INK);
    star(c, 18, 8, 9, a);
  },
  duck(c, m, a) {
    ell(c, -4, 18, 36, 26, m); poly(c, [[-36, 6], [-52, -8], [-30, -2]], m);
    circ(c, 24, -20, 20, m); ell(c, 44, -14, 12, 7, '#fb8500');
    eye(c, 30, -26, 5); ell(c, -8, 16, 18, 12, a);
    line(c, -16, 46, 2, 46, '#fb8500', 6);
  },
  train(c, m, a) {
    rect(c, -44, -2, 56, 30, m); rect(c, 8, -30, 30, 58, a);
    rect(c, 14, -22, 18, 16, '#caf0f8'); rect(c, -38, -22, 12, 20, INK);
    circ(c, -30, 36, 11, INK); circ(c, 2, 36, 11, INK); circ(c, 28, 36, 11, INK);
    circ(c, -30, 36, 4, '#fff'); circ(c, 28, 36, 4, '#fff');
    star(c, -16, 13, 10, '#ffd166');
  },
  kite(c, m, a) {
    poly(c, [[0, -52], [34, -12], [0, 34], [-34, -12]], m);
    poly(c, [[0, -52], [34, -12], [0, -12]], a);
    line(c, 0, 34, -14, 56, INK, 4);
    poly(c, [[-14, 44], [-26, 38], [-24, 52]], a);
    poly(c, [[-8, 54], [-20, 50], [-16, 62]], m);
  },
  drum(c, m, a) {
    rect(c, -36, -18, 72, 52, m, 8); ell(c, 0, -18, 36, 11, '#fff8e7');
    poly(c, [[-36, 2], [-18, 20], [0, 2], [18, 20], [36, 2], [36, 14], [18, 32], [0, 14], [-18, 32], [-36, 14]], a);
    line(c, -34, -48, -8, -24, '#b08945', 7); circ(c, -36, -50, 7, a);
    line(c, 38, -40, 14, -22, '#b08945', 7); circ(c, 40, -42, 7, a);
  },
  robot(c, m, a) {
    line(c, 0, -38, 0, -52, INK, 5); circ(c, 0, -56, 7, a);
    rect(c, -28, -38, 56, 42, m, 10); rect(c, -40, -24, 12, 22, a); rect(c, 28, -24, 12, 22, a);
    circ(c, -13, -20, 7, '#fff'); circ(c, 13, -20, 7, '#fff'); eye(c, -13, -20, 3.5); eye(c, 13, -20, 3.5);
    rect(c, -14, -8, 28, 6, INK, 3);
    rect(c, -24, 8, 48, 34, a, 8); circ(c, 10, 22, 8, '#ffd166');
    rect(c, -46, 10, 14, 30, m, 7); rect(c, 32, 10, 14, 30, m, 7);
  },
  boat(c, m, a) {
    line(c, 0, -52, 0, 22, INK, 6);
    poly(c, [[4, -50], [4, 8], [38, 8]], '#fff8e7'); poly(c, [[-4, -38], [-4, 8], [-30, 8]], a);
    poly(c, [[0, -52], [18, -44], [0, -36]], m);
    poly(c, [[-46, 22], [46, 22], [32, 48], [-32, 48]], m);
    circ(c, 18, 34, 6, '#fff'); circ(c, -14, 34, 6, '#fff');
  },
  ball(c, m, a) {
    circ(c, 0, 0, 44, m);
    shape(c, a, () => { c.arc(0, 0, 44, -0.5, 1.1); c.arc(0, 0, 24, 1.1, -0.5, true); c.closePath(); });
    shape(c, '#fff8e7', () => { c.arc(0, 0, 44, 2.4, 3.4); c.arc(0, 0, 24, 3.4, 2.4, true); c.closePath(); });
    star(c, -6, -4, 13, '#ffd166');
  },
  car(c, m, a) {
    rect(c, -46, 4, 92, 30, m, 12);
    poly(c, [[-30, 6], [-16, -24], [20, -24], [36, 6]], a);
    rect(c, -14, -19, 15, 20, '#caf0f8', 4); rect(c, 5, -19, 15, 20, '#caf0f8', 4);
    circ(c, -28, 36, 13, INK); circ(c, 28, 36, 13, INK);
    circ(c, -28, 36, 5, '#fff'); circ(c, 28, 36, 5, '#fff');
    circ(c, 42, 16, 6, '#ffd166');
  },
  plane(c, m, a) {
    ell(c, 0, 4, 48, 17, m);
    poly(c, [[-40, 0], [-54, -26], [-34, -24], [-24, -2]], a);
    poly(c, [[-6, 12], [16, 40], [30, 40], [16, 10]], a);
    poly(c, [[-14, -6], [2, -34], [16, -34], [8, -6]], a);
    circ(c, 34, -2, 7, '#caf0f8'); circ(c, 16, -2, 6, '#caf0f8'); circ(c, -2, -2, 6, '#caf0f8');
    circ(c, -46, 6, 6, '#ffd166');
  },
  crown(c, m, a) {
    poly(c, [[-42, 34], [-42, -22], [-20, 4], [0, -38], [20, 4], [42, -22], [42, 34]], m);
    rect(c, -42, 34, 84, 14, a, 5);
    circ(c, -42, -28, 8, a); circ(c, 0, -46, 9, '#ffd166'); circ(c, 42, -28, 8, a);
    circ(c, -20, 16, 8, '#ef476f'); circ(c, 4, 10, 10, '#118ab2'); circ(c, 24, 18, 7, '#06d6a0');
  },
  fish(c, m, a) {
    poly(c, [[-28, 0], [-52, -26], [-52, 26]], a);
    ell(c, 2, 0, 42, 28, m);
    shape(c, a, () => { c.arc(16, 0, 26, -1.1, 1.1); c.arc(16, 0, 14, 1.1, -1.1, true); c.closePath(); });
    poly(c, [[-6, -24], [10, -44], [18, -22]], a);
    eye(c, 28, -8, 6); ell(c, 38, 8, 6, 4, '#ef476f');
    circ(c, -16, 10, 6, '#fff8e7');
  },
  umbrella(c, m, a) {
    shape(c, m, () => { c.arc(0, 6, 50, Math.PI, 0); c.quadraticCurveTo(36, -8, 25, 6); c.quadraticCurveTo(12, -8, 0, 6); c.quadraticCurveTo(-12, -8, -25, 6); c.quadraticCurveTo(-36, -8, -50, 6); c.closePath(); });
    poly(c, [[0, -44], [25, 4], [0, 4]], a);
    line(c, 0, -44, 0, -54, INK, 6); circ(c, 0, -56, 6, a);
    line(c, 0, 6, 0, 40, INK, 7);
    shape(c, 'rgba(0,0,0,0)', () => c.arc(10, 40, 10, Math.PI, 0, true));
    line(c, 0, 40, 2, 50, INK, 7); line(c, 2, 50, 14, 50, INK, 7); line(c, 14, 50, 16, 38, INK, 7);
  },
};

function drawAccessory(c, kind, accent) {
  if (kind === 1) {            // bow
    poly(c, [[0, 0], [-20, -11], [-20, 11]], accent);
    poly(c, [[0, 0], [20, -11], [20, 11]], accent);
    circ(c, 0, 0, 7, '#ffd166');
  } else if (kind === 2) {     // star badge
    star(c, 0, 0, 17, '#ffd166');
  } else if (kind === 3) {     // cap
    shape(c, accent, () => c.arc(0, 4, 19, Math.PI, 0));
    rect(c, -4, 0, 34, 8, accent, 4);
  }
}

// Draw one toy centred at (x, y); size = full height in px (~110-150 in game).
export function drawToy(ctx, toy, x, y, size) {
  const s = (size / 120) * (toy.scale || 1);
  ctx.save();
  ctx.translate(x + (toy.dx || 0), y + (toy.dy || 0));
  ctx.scale(toy.flip ? -s : s, s);
  DRAW[toy.kind](ctx, toy.main, toy.accent);
  // Pattern: a row of big buttons — count is the pattern mutation.
  const n = toy.pattern || 0;
  for (let i = 0; i < n; i++) {
    const bx = (i - (n - 1) / 2) * 17;
    circ(ctx, bx, 52, 6.5, '#ffffff');
    eye(ctx, bx, 52, 2.4);
  }
  if (toy.accessory) {
    ctx.save();
    ctx.translate(20, -50);
    const as = toy.accScale || 1;
    ctx.scale(as, as);
    drawAccessory(ctx, toy.accessory, toy.accent);
    ctx.restore();
  }
  ctx.restore();
}
