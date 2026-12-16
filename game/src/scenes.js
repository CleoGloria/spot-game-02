// Pure scene generation: identical shelves, then N measurable mutations on
// SHOP B. No DOM here — importable from Node tests.
import { SETS, TOY_COLORS, difficultyParams } from './config.js';
import { makeRng, shuffle, pick, randInt } from './random.js';
import { TOY_KINDS } from './toys.js';

export const MUTATION_TYPES = ['recolor', 'vanish', 'resize', 'flip', 'pattern', 'accessory', 'shift'];

export function shade(hex, amt) {           // amt -1..1 lighten/darken
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map(v =>
    Math.max(0, Math.min(255, Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)))));
  return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
}
export function colorDistance(a, b) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  return Math.hypot((pa >> 16) - (pb >> 16), ((pa >> 8) & 255) - ((pb >> 8) & 255), (pa & 255) - (pb & 255));
}

function randomToy(rng, kind) {
  const main = pick(rng, TOY_COLORS);
  let accent = pick(rng, TOY_COLORS);
  if (accent === main) accent = TOY_COLORS[(TOY_COLORS.indexOf(main) + 5) % TOY_COLORS.length];
  return {
    kind, main, accent,
    pattern: randInt(rng, 1, 4),
    accessory: rng() < 0.65 ? randInt(rng, 1, 3) : 0,
    flip: rng() < 0.5, scale: 1, dx: 0, dy: 0, accScale: 1,
  };
}

// Apply one mutation to a copy; returns {toy, magnitude} where magnitude is a
// measurable size of the change (used by tests to prove fairness).
function mutate(rng, base, type, dp) {
  const toy = { ...base };
  let magnitude = 0;
  if (type === 'recolor') {
    if (dp.farRecolor) {
      const far = TOY_COLORS.filter(col => colorDistance(col, base.main) > 180);
      toy.main = pick(rng, far.length ? far : TOY_COLORS);
    } else {
      toy.main = shade(base.main, rng() < 0.5 ? dp.shadeDelta : -dp.shadeDelta);
    }
    magnitude = colorDistance(base.main, toy.main);
  } else if (type === 'vanish') {
    toy.accessory = 0; magnitude = 1;
  } else if (type === 'accessory') {
    toy.accessory = base.accessory ? (base.accessory % 3) + 1 : randInt(rng, 1, 3);
    magnitude = 1;
  } else if (type === 'resize') {
    toy.scale = rng() < 0.5 ? dp.resizeFactor : 1 / dp.resizeFactor;
    magnitude = Math.abs(toy.scale - 1);
  } else if (type === 'flip') {
    toy.flip = !base.flip; magnitude = 1;
  } else if (type === 'pattern') {
    toy.pattern = base.pattern + dp.patternDelta <= 5
      ? base.pattern + dp.patternDelta : base.pattern - dp.patternDelta;
    magnitude = Math.abs(toy.pattern - base.pattern);
  } else if (type === 'shift') {
    toy.dx = (rng() < 0.5 ? -1 : 1) * dp.shiftPx;
    magnitude = Math.abs(toy.dx);
  }
  if (toy.accessory) toy.accScale = dp.accessoryScale;
  return { toy, magnitude };
}

// buildScene(setIndex, seed) -> {setIndex, cols, rows, left, right, diffs}
// diffs: [{cell, type, magnitude}] — right[cell] differs from left[cell].
export function buildScene(setIndex, seed) {
  const set = SETS[setIndex];
  const rng = makeRng(`toy-shop:${setIndex}:${seed}`);
  const cells = set.cols * set.rows;
  const kinds = shuffle(rng, TOY_KINDS);
  const left = [];
  for (let i = 0; i < cells; i++) left.push(randomToy(rng, kinds[i % kinds.length]));
  const right = left.map(t => ({ ...t }));

  const dp = difficultyParams(setIndex);
  const diffCells = shuffle(rng, [...Array(cells).keys()]).slice(0, set.diffs);
  const types = shuffle(rng, MUTATION_TYPES);
  const diffs = diffCells.map((cell, i) => {
    const type = types[i % types.length];
    if (type === 'vanish' && !left[cell].accessory) left[cell].accessory = randInt(rng, 1, 3), right[cell].accessory = left[cell].accessory;
    const { toy, magnitude } = mutate(rng, left[cell], type, dp);
    right[cell] = toy;
    return { cell, type, magnitude };
  });
  return { setIndex, cols: set.cols, rows: set.rows, left, right, diffs };
}
