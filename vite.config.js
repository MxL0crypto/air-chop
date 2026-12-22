import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

// Große Dateien der Hand-Erkennung: eigener Zwischenspeicher, der Spiel-Updates überlebt.
const MEDIA = [
  'mediapipe/wasm/vision_wasm_module_internal.js',
  'mediapipe/wasm/vision_wasm_module_internal.wasm',
  'models/hand_landmarker.task',
];

const fingerprint = (parts) => {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part);
  return hash.digest('hex').slice(0, 12);
};

// Baut beim "npm run build" die Datei sw.js: Dateiliste und Versionsnummern + src/sw.js.
// Ändert sich irgendeine Datei, ändert sich sw.js, und der Browser merkt das Update.
function serviceWorker() {
  return {
    name: 'airchop-sw',
    apply: 'build',
    enforce: 'post', // erst nach Vite, damit index.html schon in der Liste steht
    generateBundle(_, bundle) {
      // Versteckte Dateien (.gitkeep) kommen nicht auf GitHub Pages und dürfen nicht in die Liste.
      const icons = readdirSync('public/icons').filter((name) => !name.startsWith('.')).map((name) => `icons/${name}`);
      const publicFiles = ['manifest.webmanifest', ...icons];
      const built = Object.values(bundle).sort((a, b) => a.fileName.localeCompare(b.fileName));
      const template = readFileSync('src/sw.js', 'utf8');
      const version = fingerprint([
        template,
        ...built.flatMap((file) => [file.fileName, file.code ?? file.source]),
        ...publicFiles.map((file) => readFileSync(`public/${file}`)),
      ]);
      const app = ['./', ...built.map((file) => file.fileName).filter((name) => name !== 'index.html'), ...publicFiles];
      const header = [
        `const VERSION = '${version}';`,
        `const MEDIA_VERSION = '${fingerprint(MEDIA.map((file) => readFileSync(`public/${file}`)))}';`,
        `const APP_FILES = ${JSON.stringify(app)};`,
        `const MEDIA_FILES = ${JSON.stringify(MEDIA)};`,
      ].join('\n');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `${header}\n${template}` });
    },
  };
}

// Vite-Einstellungen für Air Chop.
export default defineConfig({
  // Das Spiel liegt später unter https://<github-name>.github.io/air-chop/
  // Darum beginnen alle Pfade mit /air-chop/.
  base: '/air-chop/',
  plugins: [serviceWorker()],
  worker: { format: 'es' }, // die Hand-Erkennung läuft als Modul-Worker
});
