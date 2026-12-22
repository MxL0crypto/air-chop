// Spitznamen prüfen (die Datenbank prüft Zeichen und Länge zusätzlich selbst).

const ALLOWED = /^[A-Za-zÄÖÜäöüß0-9 _-]{2,16}$/;

// Werden überall im Namen erkannt, auch mit Leerzeichen oder Zahlen statt Buchstaben.
const BLOCKED_ANYWHERE = [
  'arschloch', 'arschgeige', 'fotze', 'wichser', 'wixer', 'hurensohn', 'hurenso', 'nutte', 'schlampe', 'missgeburt',
  'schwuchtel', 'nigger', 'neger', 'kanake', 'hitler', 'nazi', 'fick', 'penis', 'vagina',
  'fuck', 'shit', 'bitch', 'cunt', 'asshole', 'nigga', 'faggot', 'whore', 'pussy', 'porn',
];
// Kurze Wörter nur als ganzes Wort, sonst träfe es harmlose Namen ("Klasse", "Essex").
const BLOCKED_WORDS = ['arsch', 'hure', 'sex', 'ass', 'dick', 'cock', 'slut', 'fag', 'kkk', 'hdf'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
const unleet = (text) => text.toLowerCase().replace(/[013457]/g, (digit) => LEET[digit]);

/** @returns {{ name: string, problem: null | 'format' | 'blocked' }} */
export function checkName(input) {
  const name = String(input ?? '').trim().replace(/\s+/g, ' ');
  if (!ALLOWED.test(name)) return { name, problem: 'format' };
  const words = unleet(name).split(/[ _-]+/);
  const joined = words.join('');
  const blocked =
    BLOCKED_ANYWHERE.some((bad) => joined.includes(bad)) ||
    BLOCKED_WORDS.some((bad) => joined === bad || words.includes(bad));
  return { name, problem: blocked ? 'blocked' : null };
}
