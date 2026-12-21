'use strict';
// Air Chop Bauplan: liest plan.js (alle Schritte) und status.js (wer wo steht).
// Die Seite selbst ändert nichts: Status wechselt nur über dashboard/status.mjs.
const $ = (id) => document.getElementById(id);
const jobs = window.AIRCHOP || [];
const help = window.AIRCHOP_HELP || [];
const lookup = new Map(jobs.map((j) => [j.id, j]));
const project = window.AIRCHOP_STATUS || {};

const MOVES = { todo: ['active', 'approved'], active: ['review', 'approved'], review: ['approved', 'active'], approved: [] };
const NAMES = { ready: 'Startklar', locked: 'Wartet', active: 'In Arbeit', review: 'Zur Abnahme', approved: 'Abgenommen' };
const VERBS = { active: 'Starten', review: 'Fertig – zur Abnahme', approved: 'Abnehmen / abhaken' };
const SAY = { active: 'starte', review: 'ist fertig', approved: 'ist abgehakt' };
const TOOL_CLASS = { 'Claude Code': 'tool-cc', Codex: 'tool-cx', 'Claude Design': 'tool-cd', Du: 'tool-du' };
const WHERE = {
  'Claude Code': 'Claude-App → Tab „Code“ → Ordner E:\\Air-Chop → neue Sitzung',
  Codex: 'Codex → Ordner E:\\Air-Chop (Claude Code darf gerade nicht arbeiten)',
  'Claude Design': 'claude.ai → Design (im selben Design-Projekt weitermachen)',
  Du: 'Machst du selbst, ohne KI',
};
const VALID = new Set(Object.keys(MOVES));
let toastTimer;

const state = (id) => (VALID.has(project[id]) ? project[id] : 'todo');
const pending = (j) => j.requires.filter((id) => state(id) !== 'approved');
const status = (j) => (state(j.id) !== 'todo' ? state(j.id) : pending(j).length ? 'locked' : 'ready');

function node(tag, text = '', cls = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.textContent = text;
  return el;
}
function btn(text, fn, cls = '') {
  const el = node('button', text, cls);
  el.type = 'button';
  el.onclick = fn;
  return el;
}
const toolTag = (j) => node('span', j.tool, 'tool ' + (TOOL_CLASS[j.tool] || ''));

function alertUser(text) {
  $('alert').textContent = text;
  $('alert').hidden = false;
}
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.hidePopover(), 2600);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Kopiert');
  } catch {
    const area = node('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    toast(document.execCommand('copy') ? 'Kopiert' : 'Bitte mit Strg+C kopieren');
    area.remove();
  }
}

function card(j) {
  const s = status(j);
  const el = btn('', () => show(j.id), 'task ' + s);
  const meta = node('span', '', 'small');
  meta.append(toolTag(j), ' ', j.duration || '');
  el.append(node('span', j.id, 'id'), node('b', j.title), meta, node('span', NAMES[s], 'status ' + s));
  return el;
}

function row(j) {
  const s = status(j);
  const el = btn('', () => show(j.id), 'row' + (s === 'approved' ? ' done' : ''));
  el.append(node('span', j.id, 'id'), node('span', j.title, 'title'), toolTag(j), node('span', NAMES[s], 'status ' + s));
  return el;
}

function list() {
  const q = $('query').value.toLowerCase().trim();
  const f = $('filter').value;
  const t = $('tool').value;
  const shown = jobs.filter(
    (j) => (!q || [j.id, j.title, j.tool, j.phase].join(' ').toLowerCase().includes(q)) && (!f || status(j) === f) && (!t || j.tool === t),
  );
  $('found').textContent = shown.length + ' von ' + jobs.length;
  const groups = new Map();
  for (const j of shown) {
    if (!groups.has(j.phase)) groups.set(j.phase, []);
    groups.get(j.phase).push(j);
  }
  $('list').replaceChildren();
  for (const [phase, items] of groups) {
    const g = node('details', '', 'group');
    g.open = true;
    const sum = node('summary', phase);
    sum.append(node('span', items.filter((j) => status(j) === 'approved').length + ' / ' + items.length, 'small'));
    g.append(sum, ...items.map(row));
    $('list').append(g);
  }
  if (!shown.length)
    $('list').append(
      btn('Alle Filter löschen', () => {
        for (const id of ['query', 'filter', 'tool']) $(id).value = '';
        list();
      }),
    );
}

function render() {
  const count = (s) => jobs.filter((j) => status(j) === s).length;
  const done = count('approved');
  const total = jobs.length;
  $('summary').textContent = total ? Math.floor((done / total) * 100) + ' % abgehakt' : 'Bauplan fehlt';
  $('counts').textContent = `${done} von ${total} erledigt · ${count('active')} in Arbeit · ${count('review')} zur Abnahme`;
  $('track').replaceChildren();
  for (const [s, color] of [['approved', '#69db7c'], ['review', '#ffc078'], ['active', '#74a7ff']]) {
    const bar = node('span');
    bar.style.width = (count(s) / (total || 1)) * 100 + '%';
    bar.style.background = color;
    $('track').append(bar);
  }
  // Als Nächstes: erst Abnahmen, dann Laufendes, dann alles Startklare (in Plan-Reihenfolge)
  const order = ['review', 'active', 'ready'];
  const picks = jobs.filter((j) => order.includes(status(j))).sort((a, b) => order.indexOf(status(a)) - order.indexOf(status(b)));
  $('next').replaceChildren(...picks.map(card));
  if (!picks.length) $('next').append(node('div', total && done === total ? 'Alle Schritte abgehakt. Air Chop ist fertig! 🎉' : 'Kein freier Schritt. Bitte Plan prüfen.', 'note'));
  list();
}

function show(id) {
  const j = lookup.get(id);
  if (!j) return;
  const s = status(j);
  $('meta').textContent = [j.id, j.tool, j.duration, NAMES[s]].filter(Boolean).join(' · ');
  $('dt').textContent = j.title;
  $('about').textContent = j.about || '';
  $('about').hidden = !j.about;

  const deps = $('deps');
  deps.replaceChildren();
  if (j.requires.length) {
    deps.append('Voraussetzungen ');
    for (const d of j.requires) deps.append(btn(d + (state(d) === 'approved' ? ' ✓' : ''), () => show(d)));
  } else deps.textContent = 'Keine Voraussetzungen';

  const panel = $('actions');
  panel.replaceChildren();
  if (s === 'locked') {
    panel.append(node('p', 'Wartet auf ' + pending(j).join(', ') + '. Erst wenn das abgehakt ist, geht es hier los.'));
  } else if (s === 'approved') {
    panel.append(node('p', 'Abgehakt. ✓'));
  } else {
    panel.append(node('p', 'Wo: ' + WHERE[j.tool]));
    panel.append(node('p', 'Status ändern: Befehl kopieren und in PowerShell im Ordner E:\\Air-Chop ausführen, danach hier „Aktualisieren“.'));
    for (const target of MOVES[state(j.id)]) {
      const command = `node dashboard/status.mjs ${j.id} ${target}`;
      const c = node('div', '', 'controls');
      const verb = state(j.id) === 'review' && target === 'active' ? 'Nacharbeiten' : VERBS[target];
      c.append(btn(verb + ' · Befehl kopieren', () => copy(command), target === 'approved' ? 'primary' : ''), node('code', command));
      panel.append(c);
    }
    panel.append(node('p', `Oder einfach Claude Code sagen: „${j.id} ${SAY[MOVES[state(j.id)][0]]}“.`, 'hint'));
  }

  $('preview').textContent = j.prompt || 'Kein Prompt – diesen Schritt machst du selbst. Die Anleitung steht in ' + j.file + '.';
  $('preview').scrollTop = 0;
  $('copy').hidden = !j.prompt;
  $('copy').onclick = () => copy(j.prompt);
  $('open').href = '../' + j.file;

  $('checks').replaceChildren(...j.checks.map((c) => node('li', c)));
  $('checks').previousElementSibling.hidden = !j.checks.length;

  if (!$('detail').open) $('detail').showModal();
  $('detail').scrollTop = 0;
}

function renderHelp() {
  $('help').replaceChildren(
    ...help.map((h) => {
      const el = node('div', '', 'helpitem');
      el.append(node('b', h.title), btn('Prompt kopieren', () => copy(h.prompt)));
      return el;
    }),
  );
}

for (const t of new Set(jobs.map((j) => j.tool))) $('tool').add(new Option(t, t));
for (const id of ['query', 'filter', 'tool']) $(id).oninput = list;
$('refresh').onclick = () => location.reload();

if (!jobs.length) alertUser('dashboard/plan.js fehlt. Im Ordner E:\\Air-Chop ausführen: node dashboard/build-plan.mjs');
if (!window.AIRCHOP_STATUS) alertUser('dashboard/status.js fehlt oder ist kaputt. Alle Schritte werden als „Offen“ gezeigt.');
const unknown = Object.entries(project).filter(([id, s]) => !lookup.has(id) || !VALID.has(s));
if (unknown.length) alertUser('Unbekannte Einträge in status.js werden ignoriert: ' + unknown.map(([id]) => id).join(', '));

render();
renderHelp();
