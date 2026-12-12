// MIRRORDEBT entrypoint: hand the game and its screenshots to the output
// directory and seal them with the dossier the scorer rebuilds byte for byte.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), 'out'));

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(here, part), join(outDir, part), { recursive: true });
}

const caps = {
  title:
    'MIRRORDEBT — every card you cast is taught to the foe who survives it, and returns against you next room. 144 card forms, 36 foes, 18 relics, 24 events, 15 rooms, 3 bosses',
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier, { mode: 0o644 });
console.log(`mirrordebt: dossier sealed in ${outDir} (${dossier.length} bytes)`);
