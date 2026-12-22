// Service Worker von Air Chop: speichert das Spiel auf dem Gerät, damit es schneller startet.
// Die Werte VERSION, MEDIA_VERSION, APP_FILES und MEDIA_FILES setzt vite.config.js beim Bauen davor.
// Anfragen an andere Server (Supabase-Bestenliste) fasst er nie an.

const APP_CACHE = `airchop-app-${VERSION}`;
const MEDIA_CACHE = `airchop-media-${MEDIA_VERSION}`;
const absolute = (file) => new URL(file, self.location).href;
const START_PAGE = absolute('./');
const FILES = new Set([...APP_FILES, ...MEDIA_FILES].map(absolute));

async function install() {
  const app = await caches.open(APP_CACHE);
  // 'reload' / 'no-cache': nie eine veraltete Kopie aus dem Browser-Speicher übernehmen.
  await app.addAll(APP_FILES.map((file) => new Request(absolute(file), { cache: 'reload' })));
  const media = await caches.open(MEDIA_CACHE);
  for (const url of MEDIA_FILES.map(absolute)) {
    if (!(await media.match(url))) await media.add(new Request(url, { cache: 'no-cache' }));
  }
}

async function removeOld() {
  for (const name of await caches.keys()) {
    // Nur eigene Speicher: Unter derselben Adresse können weitere Seiten liegen.
    if (name.startsWith('airchop-') && name !== APP_CACHE && name !== MEDIA_CACHE) await caches.delete(name);
  }
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(removeOld()));

// "Neu laden" wurde gewählt: die wartende neue Version sofort übernehmen.
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  let url = request.url;
  if (request.mode === 'navigate') {
    const page = url.split(/[?#]/)[0]; // auch mit ?debug dieselbe Startseite
    if (page !== START_PAGE && page !== `${START_PAGE}index.html`) return;
    url = START_PAGE;
  }
  if (url !== START_PAGE && !FILES.has(url)) return;
  event.respondWith(
    caches.match(url, { ignoreVary: true }).then((hit) => hit ?? fetch(request)),
  );
});
