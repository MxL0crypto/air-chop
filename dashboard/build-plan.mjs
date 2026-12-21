// Erzeugt dashboard/plan.js aus den Prompt-Dateien in prompts/.
// Aufruf (im Ordner E:\Air-Chop):  node dashboard/build-plan.mjs
// Nach jeder Änderung an einer Prompt-Datei neu ausführen.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Reihenfolge, Phase, Werkzeug und Voraussetzungen aller Schritte.
// Claude Code und Codex arbeiten im selben Ordner, darum hängen ihre Schritte als Kette
// aneinander. Claude Design arbeitet außerhalb und darf nebenher laufen.
const STEPS = [
  { id: 'V-01', phase: 'Phase 0 – Vorbereitung', requires: [] },
  { id: 'CC-00', phase: 'Phase 1 – Fundament', requires: [], file: 'prompts/claude-code/00-projektstart.md' },
  { id: 'CC-01', phase: 'Phase 1 – Fundament', requires: ['CC-00', 'V-01'], file: 'prompts/claude-code/01-github-online.md' },
  { id: 'CD-01', phase: 'Phase 1 – Fundament', requires: ['CC-01'], file: 'prompts/claude-design/cd-01-look-und-bildschirme.md' },
  { id: 'CC-02', phase: 'Phase 1 – Fundament', requires: ['CC-01'], file: 'prompts/claude-code/02-kamera.md' },
  { id: 'CC-03', phase: 'Phase 1 – Fundament', requires: ['CC-02'], file: 'prompts/claude-code/03-hand-tracking.md' },
  { id: 'CC-04', phase: 'Phase 1 – Fundament', requires: ['CC-03'], file: 'prompts/claude-code/04-klinge.md' },
  { id: 'CX-01', phase: 'Phase 1 – Fundament', requires: ['CC-04', 'CD-01'], file: 'prompts/codex/cx-01-styleguide.md' },
  { id: 'CC-05', phase: 'Phase 2 – Spielbar', requires: ['CX-01'], file: 'prompts/claude-code/05-spielgeruest.md' },
  { id: 'CC-06', phase: 'Phase 2 – Spielbar', requires: ['CC-05'], file: 'prompts/claude-code/06-objekte-schneiden.md' },
  { id: 'CX-02', phase: 'Phase 2 – Spielbar', requires: ['CC-06'], file: 'prompts/codex/cx-02-obst-gemuese.md' },
  { id: 'CC-07', phase: 'Phase 2 – Spielbar', requires: ['CX-02'], file: 'prompts/claude-code/07-modus-klassisch.md' },
  { id: 'CC-08', phase: 'Phase 2 – Spielbar', requires: ['CC-07'], file: 'prompts/claude-code/08-zeitmodus.md' },
  { id: 'CX-03', phase: 'Phase 2 – Spielbar', requires: ['CC-08'], file: 'prompts/codex/cx-03-bombe-powerups-effekte.md' },
  { id: 'CC-09', phase: 'Phase 2 – Spielbar', requires: ['CX-03'], file: 'prompts/claude-code/09-arcade-powerups.md' },
  { id: 'CC-10', phase: 'Phase 2 – Spielbar', requires: ['CC-09'], file: 'prompts/claude-code/10-combos-kritisch.md' },
  { id: 'CX-04', phase: 'Phase 3 – Rund machen', requires: ['CC-10'], file: 'prompts/codex/cx-04-menues-hud.md' },
  { id: 'CC-11', phase: 'Phase 3 – Rund machen', requires: ['CX-04'], file: 'prompts/claude-code/11-menues-hud.md' },
  { id: 'CC-12', phase: 'Phase 3 – Rund machen', requires: ['CC-11'], file: 'prompts/claude-code/12-tutorial.md' },
  { id: 'CC-13', phase: 'Phase 3 – Rund machen', requires: ['CC-12'], file: 'prompts/claude-code/13-bestenliste-supabase.md' },
  { id: 'CD-02', phase: 'Phase 3 – Rund machen', requires: ['CC-13'], file: 'prompts/claude-design/cd-02-logo-icon-belohnungen.md' },
  { id: 'CX-05', phase: 'Phase 3 – Rund machen', requires: ['CD-02'], file: 'prompts/codex/cx-05-skins-abzeichen.md' },
  { id: 'CX-06', phase: 'Phase 3 – Rund machen', requires: ['CX-05'], file: 'prompts/codex/cx-06-logo-icons.md' },
  { id: 'CC-14', phase: 'Phase 3 – Rund machen', requires: ['CX-06'], file: 'prompts/claude-code/14-erfolge-skins.md' },
  { id: 'CC-15', phase: 'Phase 4 – Fertig machen', requires: ['CC-14'], file: 'prompts/claude-code/15-grafik-einbauen.md' },
  { id: 'CC-16', phase: 'Phase 4 – Fertig machen', requires: ['CC-15'], file: 'prompts/claude-code/16-tablet-feinschliff.md' },
  { id: 'CC-17', phase: 'Phase 4 – Fertig machen', requires: ['CC-16'], file: 'prompts/claude-code/17-testen-fehlerjagd.md' },
  { id: 'CC-18', phase: 'Phase 4 – Fertig machen', requires: ['CC-17'], file: 'prompts/claude-code/18-release.md' },
];

// Der einzige Schritt ohne Prompt-Datei: den machst du selbst.
const MANUAL = {
  'V-01': {
    title: 'GitHub-Account bereit',
    tool: 'Du',
    duration: 'ca. 5 Min',
    about: 'Auf github.com einloggen oder einen Account anlegen. Den Benutzernamen merken: Er steht später in der Spiel-Adresse. Alles Weitere steht in docs/03-einrichtung.md, Punkt 1.',
    file: 'docs/03-einrichtung.md',
    prompt: '',
    checks: ['Du kannst dich auf github.com einloggen.', 'Du kennst deinen GitHub-Benutzernamen.'],
  },
};

const TOOLS = { CC: 'Claude Code', CX: 'Codex', CD: 'Claude Design' };

function read(file) {
  return readFileSync(join(root, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

function section(text, heading) {
  // Inhalt unter "## <heading…>" bis zur nächsten "## "-Überschrift
  const start = text.search(new RegExp('^## ' + heading, 'm'));
  if (start < 0) return '';
  const rest = text.slice(start).split('\n').slice(1).join('\n');
  const end = rest.search(/^## /m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

function parsePrompt(step) {
  const text = read(step.file);
  const head = text.match(/^# (\S+) · (.+)$/m);
  if (!head || head[1] !== step.id) throw new Error(`${step.file}: Überschrift passt nicht zu ${step.id}`);
  const meta = text.match(/\*\*Dauer:\*\*\s*([^·\n]+)/);
  const prompt = text.match(/```text\n([\s\S]*?)\n```/);
  if (!prompt) throw new Error(`${step.file}: kein Prompt-Block gefunden`);
  const after = section(text, 'Danach');
  let checks = after
    .split('\n')
    .filter((l) => /^- \[ \]/.test(l))
    .map((l) => l.replace(/^- \[ \]\s*/, '').replace(/`/g, '').trim());
  // Ohne Abhak-Punkte: den Text des "Danach"-Abschnitts als einen Punkt zeigen
  if (!checks.length && after) checks = [after.replace(/\s*\n\s*/g, ' ').replace(/`/g, '')];
  const about = section(text, 'Was passiert').replace(/\s*\n\s*/g, ' ');
  return {
    title: head[2].trim(),
    tool: TOOLS[step.id.slice(0, 2)],
    duration: meta ? meta[1].trim() : '',
    about,
    file: step.file,
    prompt: prompt[1],
    checks,
  };
}

function parseHelp() {
  const text = read('prompts/claude-code/hilfe-prompts.md');
  const out = [];
  const re = /^## (.+)\n+```text\n([\s\S]*?)\n```/gm;
  for (let m; (m = re.exec(text)); ) out.push({ title: m[1].trim(), prompt: m[2] });
  return out;
}

const ids = new Set(STEPS.map((s) => s.id));
for (const s of STEPS) for (const r of s.requires) if (!ids.has(r)) throw new Error(`${s.id}: unbekannte Voraussetzung ${r}`);

const plan = STEPS.map((s) => ({ id: s.id, phase: s.phase, requires: s.requires, ...(MANUAL[s.id] || parsePrompt(s)) }));
const help = parseHelp();

writeFileSync(
  join(root, 'dashboard/plan.js'),
  '// Automatisch erzeugt von dashboard/build-plan.mjs – nicht von Hand ändern.\n' +
    'window.AIRCHOP = ' + JSON.stringify(plan, null, 1) + ';\n' +
    'window.AIRCHOP_HELP = ' + JSON.stringify(help, null, 1) + ';\n',
  'utf8',
);
console.log(`plan.js geschrieben: ${plan.length} Schritte, ${help.length} Hilfe-Prompts`);
