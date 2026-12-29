// GLAZE LINE curling hand-in program (Node 22, standard library only).
// Sweeping polishes a glaze lane (friction x0.52), curl handle bends the draw,
// elastic takeouts, AI skip, 3 ends x 4 stones, hammer and nearest-stone scoring.
// Copies game/ and screenshots/ beside this file into the output directory
// and writes dossier.json with the vendored make.fun game library, exactly
// as the competition requires. MAKEFUN_OUTPUT_DIR stands in for /output
// when running locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('GLAZE LINE dossier written to', join(out, 'dossier.json'));
