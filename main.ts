// Turkey Run — the hand-in program (Node 22, standard library only).
//
// The game lives in game/ as plain static files and the pictures live in
// screenshots/. This program copies both into the grader's output folder
// and writes dossier.json there, the summary the judge reads, using the
// vendored make.fun library. It runs twice in the grader and both runs
// must write the same bytes, so it does nothing time- or random-based.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output, from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the kit's RULES.txt: game/ holds at most
// 993 files and directories and 48 MiB in all, index.html at most 1 MiB,
// at most 4 screenshots of at most 256 KiB each, and the whole of
// /output shares the platform cap of 1,000 entries and 64 MiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countGameFiles(dir) {
  let files = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files += countGameFiles(p);
    else files += 1;
  }
  return files;
}

function handIn() {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html is missing: the game cannot be handed in without it.');
  }
  const gameFiles = countGameFiles(gameDir);
  if (gameFiles > DOSSIER_LIMITS.game_max_files) {
    throw new Error(`game/ holds ${gameFiles} files, over the scorer's cap of ${DOSSIER_LIMITS.game_max_files}.`);
  }

  mkdirSync(outDir, { recursive: true });
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  }

  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, DOSSIER_LIMITS));
  const written = statSync(join(outDir, 'dossier.json'));
  if (written.size === 0) {
    throw new Error('dossier.json was written empty: the hand-in is incomplete.');
  }
}

handIn();
