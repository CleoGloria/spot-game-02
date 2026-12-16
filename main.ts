// LIGHT THE TOY SHOP — hand-in program for make.fun's spot-the-difference
// bounty. The game is static files under game/ (open game/index.html in a
// browser; it plays offline with keyboard and mouse). This program copies
// game/ and screenshots/ into the output directory and writes dossier.json
// there with buildDossier from vendor/makefun-game.ts, unchanged.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`LIGHT THE TOY SHOP: dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
