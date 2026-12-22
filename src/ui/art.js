// =============================================================================
// Symbole und Schmuckgrafiken aus Codex' Design-Vorschau (design-vorschau/
// bildschirme.html), unverändert übernommen. Nur feste Zeichnungen, keine Texte.
// =============================================================================

const SYMBOLS = `
  <symbol id="classic" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="var(--color-text)"/><path d="M24 5v38M5 24h38M11 11l26 26M37 11 11 37"/></symbol>
  <symbol id="clock" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="var(--color-text)"/><path d="M24 12v13l9 6"/></symbol>
  <symbol id="flash" viewBox="0 0 48 48"><path d="M28 3 9 27h13l-3 18 20-26H26z" fill="var(--color-text)"/></symbol>
  <symbol id="cup" viewBox="0 0 48 48"><path d="M14 6h20v12a10 10 0 0 1-20 0z" fill="var(--color-primary)"/><path d="M14 10H6c0 8 3 12 8 12M34 10h8c0 8-3 12-8 12M24 28v8M15 42h18"/></symbol>
  <symbol id="blade" viewBox="0 0 48 48"><path d="M40 6 16 30l4 4L44 10z" fill="var(--color-blade)"/><path d="m14 32-8 8m4-12 10 10"/></symbol>
  <symbol id="star" viewBox="0 0 48 48"><path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" fill="var(--color-accent)"/></symbol>
  <symbol id="play" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="var(--color-success)"/><path d="M19 15l14 9-14 9z" fill="var(--color-text)"/></symbol>
  <symbol id="check" viewBox="0 0 48 48"><path d="m7 25 11 11 23-25" stroke-width="7"/></symbol>
  <symbol id="back" viewBox="0 0 48 48"><path d="M42 24H6l15-15M6 24l15 15"/></symbol>
  <symbol id="next" viewBox="0 0 48 48"><path d="M6 24h36L27 9m15 15L27 39"/></symbol>
  <symbol id="retry" viewBox="0 0 48 48"><path d="M8 20a17 17 0 1 1 2 15M7 7v14h14"/></symbol>
  <symbol id="camera" viewBox="0 0 48 48"><rect x="3" y="10" width="29" height="28" rx="6" fill="var(--color-text)"/><path d="M32 20 44 13v22l-12-7z"/></symbol>
  <symbol id="hand" viewBox="0 0 96 96"><path fill="currentColor" stroke="var(--color-ink)" d="M23 51V24a7 7 0 0 1 14 0v17V13a7 7 0 0 1 14 0v27-23a7 7 0 0 1 14 0v26-15a7 7 0 0 1 14 0v30Q79 89 51 89H46Q32 89 22 75L7 53Q3 45 12 43Q16 42 23 51Z"/><path stroke="var(--color-ink)" d="M24 52q14 2 15 15"/></symbol>
  <symbol id="rotate" viewBox="0 0 96 96"><rect x="9" y="33" width="78" height="49" rx="8"/><path d="M76 53v9M24 21C35 4 61 5 72 22M72 10v12H60"/></symbol>
  <symbol id="life" viewBox="0 0 24 24"><path d="M12 21C5 16 2 12.5 2 8.5 2 5.4 4.4 3 7.5 3c1.9 0 3.5 1 4.5 2.5C13 4 14.6 3 16.5 3 19.6 3 22 5.4 22 8.5c0 4-3 7.5-10 12.5z"/></symbol>
`;

export const BRAND_ORANGE = `<svg class="brand-orange" aria-hidden="true" viewBox="0 0 120 120" stroke="var(--color-ink)" stroke-width="6">
  <circle cx="60" cy="64" r="44" fill="var(--color-accent)"/>
  <path d="M60 22c0-12 10-16 20-14-2 10-8 16-20 14z" fill="var(--color-success)" stroke-width="5"/>
  <path d="M32 52a32 32 0 0 1 20-20" fill="none" stroke="var(--color-text)" stroke-width="7" stroke-linecap="round"/>
</svg>`;

export const BRAND_MELON = `<svg class="brand-melon" aria-hidden="true" viewBox="0 0 140 90" fill="var(--color-ink)">
  <path d="M10 12h120a60 60 0 0 1-120 0z" fill="var(--color-success)" stroke="var(--color-ink)" stroke-width="6"/>
  <path d="M22 12h96a48 48 0 0 1-96 0z" fill="var(--color-danger)"/>
  <path d="M22 12h96" stroke="var(--color-ink)" stroke-width="5"/>
  <ellipse cx="50" cy="32" rx="4" ry="7"/><ellipse cx="70" cy="40" rx="4" ry="7"/><ellipse cx="90" cy="32" rx="4" ry="7"/>
  <path d="M30 26a30 30 0 0 0 10 16" fill="none" stroke="var(--color-text)" stroke-width="5" stroke-linecap="round"/>
</svg>`;

export const MENU_STREAK = `<svg class="menu-streak" viewBox="0 0 240 100" aria-hidden="true" fill="none" stroke-linecap="round">
  <path d="M8 90Q110 70 230 8" stroke="var(--color-blade)" stroke-width="18" opacity=".35"/>
  <path d="M8 90Q110 70 230 8" stroke="white" stroke-width="7"/>
  <g transform="translate(70,30) rotate(-18)">
    <path d="M0 0a24 24 0 0 0 48 0z" fill="var(--color-danger)" stroke="var(--color-ink)" stroke-width="5"/>
    <path d="M10 8a14 14 0 0 0 6 10" stroke="var(--color-text)" stroke-width="4"/>
  </g>
</svg>`;

/** Baut aus festem Markup ein Element. */
export function fromMarkup(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}

/** Ein Symbol von oben, z. B. icon('clock'). */
export const icon = (id, className = 'icon') =>
  fromMarkup(`<svg class="${className}" aria-hidden="true"><use href="#${id}"></use></svg>`);

/** Einmal beim Start: Symbole unsichtbar in die Seite legen. */
export function installSymbols() {
  if (document.getElementById('symbols')) return;
  document.body.append(
    fromMarkup(`<svg id="symbols" aria-hidden="true" width="0" height="0" style="position:absolute">${SYMBOLS}</svg>`),
  );
}
