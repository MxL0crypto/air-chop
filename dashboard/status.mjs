// Ändert den Status eines Schritts im Dashboard.
// Aufruf (im Ordner E:\Air-Chop):
//   node dashboard/status.mjs                  → zeigt, was gerade offen und dran ist
//   node dashboard/status.mjs CC-03 active     → Schritt gestartet ("In Arbeit")
//   node dashboard/status.mjs CC-03 review     → fertig, wartet auf deine Prüfung ("Zur Abnahme")
//   node dashboard/status.mjs CC-03 approved   → von dir geprüft und abgehakt ("Abgenommen")
//   node dashboard/status.mjs CC-03 todo       → zurück auf "Offen" (nur aus "In Arbeit")
// Bei "review" und "approved" wird der Schritt auch in docs/04-checkliste.md abgehakt.
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const statusFile = join(root, 'dashboard/status.js');
const checklistFile = join(root, 'docs/04-checkliste.md');

// Erlaubte Wechsel. "approved" geht auch direkt, wenn du einen Schritt selbst erledigt hast.
const MOVES = {
  todo: ['active', 'review', 'approved'],
  active: ['review', 'approved', 'todo'],
  review: ['approved', 'active'],
  approved: [],
};
const NAMES = { todo: 'Offen', active: 'In Arbeit', review: 'Zur Abnahme', approved: 'Abgenommen' };

function readAssigned(file, name) {
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = text.match(new RegExp('window\\.' + name + '\\s*=\\s*([\\s\\S]*?);\\s*(?:window\\.|$)'));
  if (!m) throw new Error(`${file}: window.${name} nicht gefunden`);
  return JSON.parse(m[1]);
}

const plan = readAssigned(join(root, 'dashboard/plan.js'), 'AIRCHOP');
const jobs = new Map(plan.map((j) => [j.id, j]));
const status = existsSync(statusFile) ? readAssigned(statusFile, 'AIRCHOP_STATUS') : {};
const get = (id) => status[id] || 'todo';
const missing = (id) => jobs.get(id).requires.filter((r) => get(r) !== 'approved');

function save() {
  const tmp = statusFile + '.tmp';
  const sorted = Object.fromEntries(Object.entries(status).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(tmp, '// Wird von dashboard/status.mjs geschrieben.\nwindow.AIRCHOP_STATUS = ' + JSON.stringify(sorted, null, 1) + ';\n', 'utf8');
  renameSync(tmp, statusFile);
}

function tickChecklist(id) {
  if (!existsSync(checklistFile)) return;
  const text = readFileSync(checklistFile, 'utf8');
  const next = text.replace(new RegExp('^- \\[ \\] ' + id + ' ', 'm'), `- [x] ${id} `);
  if (next !== text) writeFileSync(checklistFile, next, 'utf8');
}

const [id, target] = process.argv.slice(2);

if (!id) {
  // Übersicht: alles, was nicht abgenommen ist und entweder läuft oder startklar ist
  let shown = 0;
  for (const j of plan) {
    const s = get(j.id);
    if (s === 'approved') continue;
    if (s === 'todo' && missing(j.id).length) continue;
    console.log(`${j.id.padEnd(6)} ${(s === 'todo' ? 'Startklar' : NAMES[s]).padEnd(12)} ${j.tool.padEnd(13)} ${j.title}`);
    shown++;
  }
  const done = plan.filter((j) => get(j.id) === 'approved').length;
  console.log(shown ? `\n${done} von ${plan.length} abgenommen.` : `Alle ${plan.length} Schritte abgenommen. 🎉`);
  process.exit(0);
}

if (!jobs.has(id) || !(target in MOVES)) {
  console.error('Aufruf: node dashboard/status.mjs <ID> active|review|approved|todo');
  console.error('IDs: ' + plan.map((j) => j.id).join(', '));
  process.exit(1);
}
const old = get(id);
if (old === target) {
  console.log(`${id} ist schon "${NAMES[target]}".`);
  process.exit(0);
}
if (!MOVES[old].includes(target)) {
  console.error(`Wechsel nicht erlaubt: ${id} von "${NAMES[old]}" nach "${NAMES[target]}".`);
  process.exit(1);
}
if (target !== 'todo' && missing(id).length) {
  console.error(`${id} wartet noch auf: ${missing(id).join(', ')}. Diese erst abnehmen.`);
  process.exit(1);
}
if (target === 'todo') delete status[id];
else status[id] = target;
save();
if (target === 'review' || target === 'approved') tickChecklist(id);
console.log(`${id} → ${NAMES[target]}`);
if (target === 'approved') {
  const freed = plan.filter((j) => j.requires.includes(id) && get(j.id) === 'todo' && !missing(j.id).length);
  if (freed.length) console.log('Jetzt startklar: ' + freed.map((j) => `${j.id} ${j.title}`).join(', '));
}
