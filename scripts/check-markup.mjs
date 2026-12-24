#!/usr/bin/env node
/* ============================================================
   Markup-Guard: das Markup muss zu site.css und BaseLayout passen

   site.css und BaseLayout werden in abgeleiteten Projekten übernommen
   (SKILL.md §7), die Komponenten und Seiten mit dem Markup aber nie. Wo die
   Mechanik Annahmen über dieses Markup macht, bricht ein Sync still:

   1. Basisklassen. Wenn GlassKit eine Komponente mitbringt, die vorher im
      glw-Layer lebte, setzt das Template darauf auf: Das Markup trägt beide
      Klassen, site.css behält nur die Abweichungen. Fehlt die Basisklasse,
      fehlt das halbe Styling (bei .glw-prose: Zeilenhöhe, Abstände,
      Linkfarben auf jeder Rechtsseite und im Blog). Neues Paar = eine Zeile
      in PAIRS.
   2. Landmarks. BaseLayout umschließt jede Seite mit <main id="main"> und
      setzt davor den Skip-Link. Ein <main> in einer Seite oder Komponente
      ergäbe ein zweites, verschachteltes — ungültig und für Screenreader
      doppelt.
   3. Icons in Primary-Buttons. Seit GlassKit 1.45 sind sie Linien wie in
      jedem anderen Button; vorher füllte GlassKit sie. Ein Icon nur aus
      geschlossenen Formen kann beides sein: ein volles, das jetzt als
      hohler Umriss erscheint, oder ein gewollter Umriss. Das sieht nur, wer
      hinschaut — deshalb sagt das <svg> es selbst: class="glass-icon--fill"
      für voll, fill="none" für Umriss (SKILL.md §4).
   4. Klassen ohne Regel. Abgeleitete Projekte haben eigene Blöcke in
      site.css. Wer die Datei beim Update überschreibt statt zusammenführt,
      verliert deren Styling, und Build und Tests bleiben grün. Fehlt zu
      mehreren glw-Klassen im Markup jede CSS-Regel, ist genau das passiert.
   5. Eigenes Glas, das nicht wie GlassKits Karten gebaut ist. Seit GlassKit
      1.48.1 gehören im Dark-Theme zum Weiß von --gl-surface-* ein Filter, der
      die Seite darunter zügelt, sonst ist der Text darauf zu blass, und Licht
      an der Kante, sonst verschwindet die Fläche dort, wo die Seite am
      hellsten ist. Ein eigener box-shadow auf einer .glass-card löscht deren
      Kante. Im Light-Theme haben beide Tokens keinen Wert, die Ergänzung
      ändert dort nichts. Im Kontrastmodus muss der Filter weg, die Regel dafür
      steht in site.css und geht beim Zusammenführen leicht verloren.
   6. Überschriften im Footer. Er folgt auf jede Seite, also beginnt er auf
      Ebene 2 und überspringt keine; sonst fehlt Screenreadern ein Stück der
      Gliederung. Bis Template 1.9.0 waren die Spaltentitel <h4>. site.css
      stylt seitdem die Klasse .glw-footer__title, ein altes <h4> verliert
      beim Update also auch sein Aussehen.

   Aufruf: npm run check:markup   (läuft auch als Teil von npm test)
   ============================================================ */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, relative, extname, sep } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GLASSKIT = resolve(root, 'node_modules/@jungherz-de/glasskit/glasskit.css');
const SRC = resolve(root, 'src');
const LAYOUTS = resolve(SRC, 'layouts');

// override: glw-Klasse in site.css · base: GlassKit-Klasse darunter · template/glasskit: seit welcher Version ·
// note: was das Markup sonst noch braucht
const PAIRS = [
  { override: 'glw-prose', base: 'glass-prose', template: '1.1.0', glasskit: '1.14.0' },
  { override: 'glw-langmenu__panel', base: 'glass-menu', template: '1.8.0', glasskit: '1.46.0', note: 'glass-menu__item an den Links darin' },
];

// Klassen des Templates, die nur Haken für Skript oder Struktur sind und keine eigene Regel haben
const HOOKS = new Set(['glw-hero__copy', 'glw-mobilenav__toggle', 'glw-stat', 'glw-status', 'glw-window__main']);
// Einzelne Haken hat auch ein Projekt; ab hier fehlt Styling
const MAX_UNSTYLED = 5;

const EXT = new Set(['.astro', '.html', '.md', '.mdx', '.jsx', '.tsx', '.svelte', '.vue']);
const files = [];
const styles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = resolve(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (EXT.has(extname(name))) files.push(p);
    else if (/\.(css|scss)$/.test(name)) styles.push(p);
  }
})(SRC);
const text = new Map(files.map((f) => [f, readFileSync(f, 'utf8')]));
const lineOf = (src, index) => src.slice(0, index).split('\n').length;

// class="…", class='…', class={`…`}, class:list={[…]} — Klassenlisten grob, aber ohne Fehlalarm:
// gezählt werden nur ganze Klassennamen, Modifier wie glw-prose--article zählen nicht als Override.
const ATTR = /\bclass(?::list)?=(?:"([^"]*)"|'([^']*)'|\{([\s\S]*?)\}(?=[\s/>]))/g;
const hasClass = (value, cls) => new RegExp(`(^|[\\s"'\`\\[,{])${cls}(?=$|[\\s"'\`\\],}])`).test(value);

const glasskit = readFileSync(GLASSKIT, 'utf8');
const version = glasskit.match(/v(\d+\.\d+\.\d+)/)?.[1] ?? '?';

// 1. Basisklassen
const classProblems = [];
let checked = 0;
for (const pair of PAIRS) {
  let used = false;
  for (const [file, src] of text) {
    for (const m of src.matchAll(ATTR)) {
      const value = m[1] ?? m[2] ?? m[3];
      if (!hasClass(value, pair.override)) continue;
      used = true;
      checked++;
      if (!hasClass(value, pair.base)) {
        classProblems.push(`    ${relative(root, file)}:${lineOf(src, m.index)}  „${pair.override}" ohne „${pair.base}" → ${pair.base} ergänzen${pair.note ? `, dazu ${pair.note}` : ''}`);
      }
    }
  }
  if (used && !new RegExp(`\\.${pair.base}\\b`).test(glasskit)) {
    classProblems.push(`    GlassKit ${version} kennt .${pair.base} noch nicht → @jungherz-de/glasskit mindestens auf ${pair.glasskit} heben`);
  }
}

// 2. Landmarks: <main> nur im Layout, dort mit Skip-Link
const landmarkProblems = [];
const MAIN = /<main[\s>]/g;
const inLayout = (file) => file.startsWith(LAYOUTS + sep);
const layoutSources = [...text].filter(([f]) => inLayout(f)).map(([, src]) => src);
if (!layoutSources.some((src) => /<main[\s>]/.test(src))) {
  landmarkProblems.push('    src/layouts: kein <main> → <main id="main"> und den Skip-Link aus der Template-BaseLayout übernehmen (seit Template 1.2.1)');
} else if (!layoutSources.some((src) => /glw-skip/.test(src) && /href="#main"/.test(src))) {
  landmarkProblems.push('    src/layouts: <main> ohne Skip-Link → <a class="… glw-skip" href="#main"> aus der Template-BaseLayout übernehmen');
}
for (const [file, src] of text) {
  if (inLayout(file)) continue;
  for (const m of src.matchAll(MAIN)) {
    landmarkProblems.push(`    ${relative(root, file)}:${lineOf(src, m.index)}  eigenes <main> → Tag entfernen, BaseLayout umschließt jede Seite schon (der Inhalt bleibt)`);
  }
}

// 3. Icons in Primary-Buttons: nur geschlossene Formen → voll oder Umriss, das <svg> muss es sagen
const iconProblems = [];
let primaryIcons = 0;
const PRIMARY = /<(button|a|span)\b[^>]*\bclass=(?:"[^"]*\bglass-btn--primary\b[^"]*"|'[^']*\bglass-btn--primary\b[^']*')[^>]*>/g;
for (const [file, src] of text) {
  for (const m of src.matchAll(PRIMARY)) {
    const close = src.indexOf(`</${m[1]}>`, m.index);
    const inner = src.slice(m.index, close === -1 ? undefined : close);
    const svg = inner.match(/<svg[\s\S]*?<\/svg>/);
    if (!svg) continue;
    primaryIcons++;
    const tag = svg[0].match(/<svg\b[^>]*>/)[0];
    if (/\sfill=/.test(tag) || /glass-icon--fill/.test(tag)) continue;
    const paths = [...svg[0].matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].flatMap((d) => d[1].split(/(?=[Mm])/).map((x) => x.trim()).filter(Boolean));
    if (/<(line|polyline)\b/.test(svg[0]) || paths.some((sp) => !/[zZ]$/.test(sp))) continue; // offene Linie: eindeutig ein Linien-Icon
    iconProblems.push(`    ${relative(root, file)}:${lineOf(src, m.index)}  nur geschlossene Formen → am <svg> class="glass-icon--fill" (volles Icon) oder fill="none" (Umriss)`);
  }
}

// 4. glw-Klassen im Markup, zu denen es nirgends eine Regel gibt
const css = [...styles.map((f) => readFileSync(f, 'utf8')), ...[...text.values()].flatMap((src) => [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]))]
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const styled = new Set([...css.matchAll(/\.(glw-[\w-]+)/g)].map((m) => m[1]));
const unstyled = new Map();
for (const [file, src] of text) {
  for (const m of src.matchAll(ATTR)) {
    for (const [cls] of (m[1] ?? m[2] ?? m[3]).matchAll(/(?<![\w$-])glw-[a-z0-9]+(?:(?:__|--|-)[a-z0-9]+)*(?![\w-]|\$)/g)) {
      if (!styled.has(cls) && !HOOKS.has(cls) && !unstyled.has(cls)) unstyled.set(cls, `${relative(root, file)}:${lineOf(src, m.index)}`);
    }
  }
}
const lostStyles = unstyled.size > MAX_UNSTYLED;

// 5. Glas des Projekts: Blur und Weiß aus --gl-surface-* brauchen ein Dimm-Token und das Licht an der Kante.
// Ein eigener Grund (.glw-media__bar) zählt nicht. Was schwebt (--gl-float-dim) oder als Mulde auf Glas liegt
// (--gl-nested-dim), hat kein Kantenlicht
const glassProblems = [];
let panes = 0;
const onCard = new Set(['glass-card']); // Klassen, die im Markup neben .glass-card stehen
for (const src of text.values()) {
  for (const m of src.matchAll(ATTR)) {
    const value = m[1] ?? m[2] ?? m[3];
    if (hasClass(value, 'glass-card') && !hasClass(value, 'glass-card--nested')) for (const [cls] of value.matchAll(/(?<![\w-])glw-[\w-]+/g)) onCard.add(cls);
  }
}
const sheets = [
  ...styles.map((f) => [f, 0, readFileSync(f, 'utf8')]),
  ...[...text].flatMap(([f, src]) => [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => [f, lineOf(src, m.index + m[0].indexOf('>') + 1) - 1, m[1]])),
];
for (const [file, offset, source] of sheets) {
  const src = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')); // Kommentare leeren, Zeilen behalten
  for (const m of src.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const values = (prop) => [...m[2].matchAll(new RegExp(`(?<![\\w-])(?:-webkit-)?${prop}\\s*:\\s*([^;]+)`, 'g'))].map((d) => d[1]);
    const filters = values('backdrop-filter').filter((v) => /\bblur\(/.test(v));
    const shadow = values('box-shadow').at(-1);
    const edge = /--gl-pane-edge\b/.test(shadow ?? '');
    const missing = [];
    if (filters.length && values('background(?:-color)?').some((v) => /var\(--gl-surface-/.test(v))) {
      panes++;
      if (!filters.every((v) => /--gl-[\w-]*dim\b/.test(v))) missing.push('dimmt die Seite nicht');
      if (!edge && !filters.some((v) => /--gl-(?:float|nested)-dim\b/.test(v))) missing.push('ohne Licht an der Kante');
    } else if (shadow && !edge && !/^\s*(?:none|inherit|initial|unset|revert)\b/.test(shadow)) {
      const subjects = m[1].replace(/:not\([^)]*\)/g, '').split(',').flatMap((x) => [...x.trim().split(/[\s>+~]+/).pop().matchAll(/\.([\w-]+)/g)].map((c) => c[1]));
      if (subjects.some((c) => onCard.has(c))) missing.push('eigener Schatten löscht das Licht an der Kante der Karte');
    }
    if (!missing.length) continue;
    glassProblems.push(`    ${relative(root, file)}:${lineOf(src, m.index + m[1].search(/\S/)) + offset}  ${m[1].trim().replace(/\s+/g, ' ')}  → ${missing.join(', ')}`);
  }
}
const unsetInForcedColors = /@media[^{]*forced-colors[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\{[^{}]*--gl-pane-dim\s*:\s*initial/;
if (panes && !sheets.some(([, , source]) => unsetInForcedColors.test(source.replace(/\/\*[\s\S]*?\*\//g, '')))) {
  glassProblems.push('    src/styles/site.css  @media (forced-colors: active)  → Regel fehlt, der Filter färbt den Grund des Systems grau');
}

// 6. Überschriften im Footer: ab Ebene 2, keine übersprungen
const headingProblems = [];
for (const [file, src] of text) {
  for (const footer of src.matchAll(/<footer\b[^>]*\bglw-footer(?![\w-])[\s\S]*?<\/footer>/g)) {
    let last = 1;
    for (const m of footer[0].matchAll(/<h([1-6])\b/g)) {
      const level = Number(m[1]);
      if (level <= last + 1) last = level;
      else headingProblems.push(`    ${relative(root, file)}:${lineOf(src, footer.index + m.index)}  <h${level}> → <h2 class="glw-footer__title">`);
    }
  }
}

if (classProblems.length || landmarkProblems.length || iconProblems.length || lostStyles || glassProblems.length || headingProblems.length) {
  if (classProblems.length) {
    console.error('\n✗ Override-Klassen ohne ihre GlassKit-Basis:\n');
    console.error(classProblems.join('\n'));
    console.error('\n  site.css stylt diese Blöcke nur noch als Abweichung von GlassKit; ohne die');
    console.error('  Basisklasse fehlt das Grundstyling still. Paare und Herkunft: PAIRS in diesem Skript.');
  }
  if (landmarkProblems.length) {
    console.error('\n✗ Landmarks passen nicht zur BaseLayout:\n');
    console.error(landmarkProblems.join('\n'));
    console.error('\n  Jede Seite braucht genau ein <main> — das aus der BaseLayout, mit dem Skip-Link davor.');
  }
  if (iconProblems.length) {
    console.error('\n✗ Icons in Primary-Buttons, die voll oder Umriss sein können — GlassKit zeichnet sie seit 1.45 als Umriss:\n');
    console.error(iconProblems.join('\n'));
  }
  if (lostStyles) {
    console.error(`\n✗ ${unstyled.size} glw-Klassen im Markup ohne eine einzige CSS-Regel — wurde site.css überschrieben?\n`);
    console.error([...unstyled].slice(0, 12).map(([cls, at]) => `    .${cls}  (${at})`).join('\n') + (unstyled.size > 12 ? `\n    … und ${unstyled.size - 12} weitere` : ''));
    console.error('\n  Die eigenen Blöcke des Projekts fehlen. site.css nie überschreiben, sondern zusammenführen:');
    console.error('  SKILL.md §7, Schritt 4 (git merge-file mit dem Template-Stand vom letzten Sync).');
  }
  if (glassProblems.length) {
    console.error('\n✗ Eigenes Glas, das nicht wie GlassKits Karten gebaut ist — im Dark-Theme ist der Text blass oder die Fläche verschwindet:\n');
    console.error(glassProblems.join('\n'));
    console.error('\n  Dimmen: in backdrop-filter und -webkit-backdrop-filter nach dem Blur var(--gl-pane-dim, brightness(1)), ab --gl-surface-3 --gl-pane-dim-deep.');
    console.error('  Kante:  im box-shadow eine Lage mehr, var(--gl-pane-edge, 0 0 transparent).');
    console.error('  Kontrastmodus: den Block „Forced Colors“ am Anfang von site.css aus dem Template übernehmen.');
    console.error('  Was auf eigenem Glas liegt, ist eine Mulde (--gl-nested-*), was schwebt, nimmt --gl-float-dim-deep (SKILL.md §4).');
  }
  if (headingProblems.length) {
    console.error('\n✗ Überschriften im Footer überspringen eine Ebene:\n');
    console.error(headingProblems.join('\n'));
    console.error('\n  Der Footer folgt auf jede Seite, seine Spaltentitel stehen auf Ebene 2. Das Aussehen trägt die');
    console.error('  Klasse, site.css stylt kein <h4> mehr (seit Template 1.9.1).');
  }
  console.error('\n  Hintergrund: SKILL.md §3 (Landmarks), §4 (Regeln) und §7 (Updates).\n');
  process.exit(1);
}

console.log(
  `✓ Markup: ${checked} Override-Vorkommen mit GlassKit-Basis, <main> nur aus dem Layout, ` +
    `Skip-Link vorhanden, Überschriften im Footer lückenlos, ${primaryIcons} ${primaryIcons === 1 ? 'Icon' : 'Icons'} in Primary-Buttons eindeutig, ` +
    `${panes} eigene Glasflächen gebaut wie GlassKits (GlassKit ${version}).`
);
