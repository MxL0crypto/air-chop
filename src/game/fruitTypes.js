// Alle Obst- und Gemüsesorten (Tabelle im Spielkonzept, Abschnitt 5).
// id = Dateiname der Grafik. width/height: Größe in Bildschirmhöhen.
// juice: Saftfarbe wie in DESIGN.md (--juice-…). skin: Farbe des Platzhalters.

const fruit = (id, name, width, height, points, juice, skin) => ({ id, name, width, height, points, juice, skin });

export const FRUIT_TYPES = [
  fruit('apfel', 'Apfel', 0.15, 0.15, 1, '#E5F8B5', '#7ED957'),
  fruit('orange', 'Orange', 0.15, 0.15, 1, '#FFAA48', '#FF9A2E'),
  fruit('tomate', 'Tomate', 0.15, 0.15, 1, '#FA5752', '#FF5A4A'),
  fruit('banane', 'Banane', 0.2, 0.09, 1, '#FFF0AD', '#FFD23F'),
  fruit('karotte', 'Karotte', 0.2, 0.08, 1, '#FF843F', '#FF7A1F'),
  fruit('aubergine', 'Aubergine', 0.17, 0.12, 1, '#E6CEF9', '#8A4FBF'),
  fruit('wassermelone', 'Wassermelone', 0.23, 0.2, 1, '#FF607A', '#3FA34D'),
  fruit('ananas', 'Ananas', 0.17, 0.23, 2, '#FFE06B', '#E8B12E'),
  fruit('erdbeere', 'Erdbeere', 0.1, 0.11, 2, '#F94B68', '#F0324F'),
  fruit('kirsche', 'Kirsche', 0.075, 0.075, 3, '#C73357', '#A8173F'),
];
