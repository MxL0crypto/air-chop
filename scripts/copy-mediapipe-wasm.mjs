// Kopiert die MediaPipe-WASM-Dateien aus node_modules nach public/mediapipe/wasm/.
// Läuft automatisch vor "npm run dev" und "npm run build" (siehe package.json),
// damit die Dateien immer zur installierten Version passen und wir kein CDN brauchen.
// Nur die Dateien für die Hand-Erkennung ("vision_wasm_*"); die "mask_tracker"-Dateien
// brauchen wir nicht und sparen so ca. 23 MB.

import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const to = join(root, 'public', 'mediapipe', 'wasm');

if (!existsSync(from)) {
  console.error('MediaPipe ist nicht installiert. Bitte zuerst "npm install" ausführen.');
  process.exit(1);
}

mkdirSync(to, { recursive: true });
// Beide Varianten: "_module_" braucht der Web Worker, die andere ist der Ersatz ohne Worker.
// Jedes Gerät lädt nur eine davon.
const files = readdirSync(from).filter((name) => name.startsWith('vision_wasm_'));
if (files.length === 0) {
  console.error('Keine vision_wasm_*-Dateien gefunden – hat sich das MediaPipe-Paket geändert?');
  process.exit(1);
}
for (const name of files) copyFileSync(join(from, name), join(to, name));
console.log(`MediaPipe: ${files.length} WASM-Dateien nach public/mediapipe/wasm/ kopiert.`);
