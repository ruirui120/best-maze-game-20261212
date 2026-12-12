import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const limits: DossierCaps = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024,
};

function packageVault(destination: string): void {
  const source = fileURLToPath(new URL('.', import.meta.url));
  // Keep the intended cover first even if an extra capture is left in the folder.
  const frames = readdirSync(join(source, 'screenshots')).sort();
  const expected = ['1-title.jpg', '2-play.jpg', '3-exit.jpg', '4-win.jpg'];
  if (frames.length !== expected.length || expected.some((name, i) => frames[i] !== name)) {
    throw new DossierError('Expected these four screenshots in order: ' + expected.join(', '));
  }
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(source, folder), join(destination, folder), { recursive: true });
  }
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
}

try {
  packageVault(resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output'));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error('Cannot package Verdigris Vault. ' + error.message);
  process.exitCode = 1;
}
