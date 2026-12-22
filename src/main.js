// Einstiegspunkt von Air Chop: verbindet Kamera, Hand-Erkennung, Spiel und Bildschirme.
// Mit ?test=klinge gibt es statt des Spiels die Zielscheiben zum Ausprobieren.
// Mit ?test=zen startet direkt der endlose Testmodus.
// Mit ?debug werden Handpunkte und Messwerte angezeigt.

import { createCamera } from './camera/camera.js';
import { createHandTracker } from './tracking/handTracker.js';
import { createHandView } from './tracking/handView.js';
import { createBlade, drawBlade, drawPointer } from './game/blade.js';
import { createBladeTest } from './game/bladeTest.js';
import { createGame, startLoop } from './game/game.js';
import { createClassicMode } from './game/modes/classic.js';
import { createTimedMode } from './game/modes/timed.js';
import { createArcadeMode } from './game/modes/arcade.js';
import { createZenMode } from './game/modes/zen.js';
import { createTutorial } from './game/tutorial.js';
import { createScreens } from './ui/screens/screens.js';
import { createStorage } from './services/storage.js';
import { createLeaderboard } from './services/leaderboard.js';
import { createRewards } from './services/rewards.js';
import { activeSkin } from './services/skins.js';
import { createSkinParticles } from './game/skinParticles.js';
import { BLADE, CAMERA, GAME, PARTICLES, UI } from './config.js';
import { createLogo, installSymbols } from './ui/art.js';
import { loadSprites } from './game/sprites.js';
import { quality } from './game/quality.js';
import { TEXTS } from './ui/texte.js';
import { createAppUpdate, createWakeLock, enableFullscreen, isAppMode, lockGestures } from './services/tablet.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const loading = document.getElementById('loading');
const screenRoot = document.getElementById('screens');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const debug = params.has('debug');

installSymbols(); // Symbole für Knöpfe und Herzen

// Vor dem Vollbild prüfen: Danach sähe auch der Browser wie eine App aus.
const appMode = isAppMode();
lockGestures(document);
enableFullscreen(document, navigator);
const wakeLock = createWakeLock();
// Schneller Start und Update-Hinweis (nur im fertigen Spiel, nicht beim Entwickeln).
const appUpdate = createAppUpdate({ enabled: import.meta.env.PROD });

// Kamera: Start-/Fehler-Bildschirm erscheint im Overlay, das Overlay (mit Titel)
// verschwindet, sobald das Kamerabild läuft.
const camera = createCamera({ screenParent: overlay });
const tracker = createHandTracker({
  video: camera.video,
  onError: () => {
    modelState = 'error';
    updateScreens();
  },
});
const handView = createHandView({ video: camera.video, tracker, debug });
const blade = createBlade();
const bladeTest = params.get('test') === 'klinge' ? createBladeTest() : null;
const zenTest = params.get('test') === 'zen';
const modes = { classic: createClassicMode, timed: createTimedMode, arcade: createArcadeMode };
if (zenTest) modes.zen = createZenMode;
const storage = createStorage();
// Erfolge und neue Klingen; jede Freischaltung wird oben eingeblendet.
const rewards = createRewards(storage, (reward) => screens.announce(reward));
let skin = activeSkin(storage.get());
const skinParticles = createSkinParticles();
const game = createGame({
  modes,
  tutorial: createTutorial,
  onRoundStart: rewards.start,
  onRoundEnd: rewards.finish,
  onTutorialEnd: () =>
    storage.update((data) => {
      data.tutorialSeen = true;
    }),
});
// Ausgeblendet wird nur optisch: Die Hand-Erkennung sieht das Bild weiter.
function showCamera(show) {
  camera.video.style.opacity = show ? CAMERA.dimBrightness : 0;
}
showCamera(storage.get().settings.showCamera);
const screens = createScreens({
  parent: screenRoot,
  game,
  storage,
  leaderboard: createLeaderboard(),
  onShowCamera: showCamera,
  appMode,
  appUpdate,
  onSkinChange: () => {
    skin = activeSkin(storage.get());
  },
});

// --- Hand-Erkennung laden (startet sofort, parallel zur Kamera) ---
let modelState = 'loading'; // loading | ready | error

// Ladebildschirm: Logo, Meldung und Balken (Grafiken und Hand-Erkennung je zur Hälfte).
const loadingLabel = document.createElement('p');
const loadingTrack = document.createElement('div');
loadingTrack.className = 'loading-track';
loadingTrack.setAttribute('role', 'progressbar');
// Ohne Hand-Erkennung gibt es keine Luft-Knöpfe: Dieser Knopf wird angetippt.
const reloadButton = document.createElement('button');
reloadButton.type = 'button';
reloadButton.className = 'camera-button';
reloadButton.textContent = TEXTS.update.reload;
reloadButton.style.pointerEvents = 'auto';
reloadButton.hidden = true;
reloadButton.addEventListener('click', () => location.reload());
loading.append(createLogo(), loadingLabel, loadingTrack, reloadButton);
let slowLoad = false;
setTimeout(() => {
  slowLoad = true;
  updateScreens();
}, UI.slowLoadMs);
let spriteShare = 0; // 0–1

function showProgress() {
  const share = (spriteShare + (modelState === 'ready' ? 1 : 0)) / 2;
  loadingTrack.style.setProperty('--progress', share);
  loadingTrack.setAttribute('aria-valuenow', Math.round(share * 100));
}

function updateScreens() {
  const state = camera.getState();
  const cameraOn = state === 'running' || state === 'paused';
  const loaded = modelState === 'ready' && spriteShare === 1;
  overlay.hidden = cameraOn;
  screenRoot.hidden = !cameraOn || bladeTest !== null;
  // Ladebildschirm: erst zeigen, wenn die Kamera läuft (vorher gibt es den Start-Bildschirm).
  loading.hidden = !(state === 'running' && !loaded);
  const failed = modelState === 'error';
  loadingLabel.className = failed ? 'error-message' : 'loading-label';
  if (failed) loadingLabel.setAttribute('role', 'alert');
  loadingLabel.textContent = failed ? TEXTS.loading.modelError : TEXTS.loading.model;
  loadingTrack.hidden = failed;
  reloadButton.hidden = !(failed || slowLoad);
  showProgress();
  if (state === 'running' && loaded && game.getState() === 'loading') {
    // Die Testseiten (?test=…) überspringen das Tutorial.
    game.finishLoading({ showTutorial: !storage.get().tutorialSeen && !zenTest && !bladeTest });
    if (zenTest) game.startRound('zen');
  }
}

loadSprites(window.innerHeight, (share) => {
  spriteShare = share;
  if (share === 1) updateScreens();
  else showProgress();
}).catch((error) => {
  console.error('Grafiken: Laden fehlgeschlagen, es werden Platzhalter benutzt.', error);
  spriteShare = 1;
  updateScreens();
});

camera.onStateChange(updateScreens);
// Solange die Kamera läuft, wird niemand den Bildschirm berühren: nicht abdunkeln lassen.
camera.onStateChange((state) => wakeLock.set(state === 'running'));
updateScreens();

tracker
  .load()
  .then(() => {
    modelState = 'ready';
    tracker.start();
  })
  .catch((error) => {
    console.error('Hand-Erkennung: Laden fehlgeschlagen.', error);
    modelState = 'error';
  })
  .finally(updateScreens);

// --- Automatische Pause ---
const portrait = window.matchMedia('(orientation: portrait)');
// Im Hintergrund läuft die Spielschleife nicht, darum hier sofort pausieren.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) game.pause();
});

// --- Zeichenfläche ---
// Canvas an die Fenstergröße anpassen (scharf auf Retina-Bildschirmen, höchstens 2-fach).
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, GAME.maxPixelRatio);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Läuft mit der Bildwiederholrate des Geräts, unabhängig von der Erkennung.
startLoop((seconds, now) => {
  const ratio = canvas.width / window.innerWidth;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // ab hier in CSS-Pixeln zeichnen
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const sample = handView.update(width, height);
  const { segments } = blade.update(sample, now, Math.hypot(width, height));
  const handPresent = sample.point !== null && now - sample.time <= GAME.handStaleMs;
  const blocked = document.hidden || portrait.matches || camera.getState() !== 'running';

  if (bladeTest) {
    if (camera.getState() === 'running') {
      bladeTest.hit(segments, width, height, now);
      bladeTest.draw(ctx, width, height, now, blade);
    }
  } else {
    game.getMode()?.field?.resize(width, height);
    const alpha = game.update(seconds, { handPresent, blocked });
    const field = game.getMode()?.field;
    const state = game.getState();
    if (state === 'playing') quality.update(seconds, tracker.getStats().detectionsPerSecond);
    if (state === 'tutorial') {
      const tutorial = game.getMode();
      if (!blocked) {
        tutorial.update(Math.min(seconds, GAME.maxFrameSeconds) * 1000, {
          point: handPresent ? sample.point : null,
          segments,
          sharp: blade.isSharp(),
          cutId: blade.getCutId(),
          width,
          height,
        });
      }
      // Am Ende des Tutorials ist hier schon das Menü dran.
      if (game.getState() === 'tutorial') {
        tutorial.draw(ctx, width, height);
        tutorial.field.draw(ctx, height, 1);
      }
    }
    if (field && (state === 'playing' || state === 'paused')) {
      if (state === 'playing') field.cut(segments, height, blade.isSharp() ? blade.getCutId() : null);
      // In der Pause nur blass, damit die Schrift lesbar bleibt.
      ctx.globalAlpha = state === 'paused' ? 0.25 : 1;
      field.draw(ctx, height, alpha);
      ctx.globalAlpha = 1;
    }
    if (game.getState() === 'playing') rewards.check(game.getMode().result());
    screens.update(handPresent && !blocked ? sample.point : null, seconds * 1000);
  }
  const scale = height / BLADE.designHeight;
  drawBlade(ctx, blade, now, skin, scale);
  skinParticles.emit(segments, skin, scale, now);
  // Saft und Klingen-Partikel zählen zusammen zur Grenze.
  skinParticles.draw(ctx, now, PARTICLES.max * quality.getFactor() - (game.getMode()?.field?.getParticleCount() ?? 0));
  // Außerhalb des Spiels ist die Fingerspitze immer deutlich zu sehen.
  if (!bladeTest && game.getState() !== 'playing' && handPresent && !blocked) drawPointer(ctx, sample.point, height);
  handView.drawDebug(ctx, blade.getSpeed(), quality.getFactor()); // zuletzt, damit die Messpunkte oben liegen
});
