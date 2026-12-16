// Screenshot staging (?shot=cover|map|hard|won): deterministic seed, states
// reached through the real find/hint rules so shots show true gameplay.
import { createGame, applyClick, useHint } from './state.js';
import { cellRect } from './render.js';

export const SHOT_SEED = 20261216;

function preFind(g, count) {
  g.scene.diffs.slice(0, count).forEach((d, i) => {
    g.elapsed += 14;
    applyClick(g, i % 2, d.cell);           // alternate SHOP A / SHOP B clicks
  });
}

export function stageShot(kind) {
  if (kind === 'map') {
    return {
      screen: 'map', game: null,
      progress: [{ stars: 3, best: 1240 }, { stars: 2, best: 980 }, { stars: 1, best: 760 }],
    };
  }
  if (kind === 'hard') {
    const g = createGame(7, SHOT_SEED);     // Rainbow Grand Opening, 10 diffs
    preFind(g, 4);
    g.elapsed += 30; g.timeLeft = 151;
    useHint(g, () => 0);                    // hint ring on next open difference
    g.hintUntil = g.elapsed + 999;          // freeze for the still
    return { screen: 'play', game: g, progress: [] };
  }
  if (kind === 'won') {
    const g = createGame(2, SHOT_SEED);
    preFind(g, g.scene.diffs.length);       // every bulb lit via real finds
    g.elapsed = 106; g.timeLeft = 74;
    return { screen: 'play', game: g, progress: [] };
  }
  // cover: Berry Arcade mid-hunt, 3 of 7 found, 3 bulbs lit, rings showing
  const g = createGame(2, SHOT_SEED);
  preFind(g, 3);
  g.elapsed = 62; g.timeLeft = 118;
  const last = g.scene.diffs[2];
  const r = cellRect(g.scene, 0, last.cell);
  g.popups.push({ x: r.cx, y: r.cy - 70, text: '+140', color: '#06a77d', at: g.elapsed - 0.25 });
  return { screen: 'play', game: g, progress: [] };
}
