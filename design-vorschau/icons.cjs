// Aus dem Projektordner: npm exec --yes --package=sharp@0.35.6 -- node design-vorschau/icons.cjs
const fs = require('node:fs');
const path = require('node:path');
// npm exec fügt den temporären Ordner node_modules/.bin zum Suchpfad hinzu.
const sharp = require(require.resolve('sharp', {
  paths: [__dirname, ...process.env.PATH.split(path.delimiter)]
}));

const ordner = path.resolve(__dirname, '../public/icons');
const svg = fs.readFileSync(path.join(ordner, 'icon.svg'), 'utf8');
if (!svg.includes('rx="57"') || !svg.includes('<g id="motiv">')) {
  throw new Error('Rahmen oder Motiv in icon.svg geändert. Bitte den Export anpassen.');
}

// Die Plattformen beschneiden die Ecken selbst. Das Grün reicht bis zum Rand.
const eckig = svg.replace('rx="57"', 'rx="0"');
// Größter Radius mit Klingenschein ≈ 142. 71 % davon liegen im sicheren Kreis (r = 102,4).
const android = eckig.replace('<g id="motiv">',
  '<g id="motiv" transform="translate(128 128) scale(.71) translate(-128 -128)">');

async function exportiere(quelle, datei, groesse) {
  const bild = sharp(Buffer.from(quelle), { density: 288 }).resize(groesse, groesse);
  if (quelle !== svg) bild.removeAlpha();
  await bild.png({ compressionLevel: 9 }).toFile(path.join(ordner, datei));
  console.log(datei, groesse + ' × ' + groesse);
}

async function start() {
  await exportiere(svg, 'icon-192.png', 192);
  await exportiere(svg, 'icon-512.png', 512);
  await exportiere(android, 'icon-maskable-512.png', 512);
  await exportiere(eckig, 'apple-touch-icon.png', 180);
  await exportiere(svg, 'favicon-32.png', 32);
}

start().catch(fehler => {
  console.error(fehler);
  process.exitCode = 1;
});
