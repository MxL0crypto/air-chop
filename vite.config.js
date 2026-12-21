import { defineConfig } from 'vite';

// Vite-Einstellungen für Air Chop.
export default defineConfig({
  // Das Spiel liegt später unter https://<github-name>.github.io/air-chop/
  // Darum beginnen alle Pfade mit /air-chop/.
  base: '/air-chop/',
});
