// Writes the one-file reproduction pages of upstream/, the same pages the stand's copy button gives.
//
//   node tools/build_repros.mjs [--check]
import fs from 'node:fs';
import { DEFAULTS } from '../docs/js/layout.js';
import { reproPage } from '../docs/js/repro.js';

const root = new URL('../', import.meta.url);
const { labels } = JSON.parse(fs.readFileSync(new URL('docs/data/labels.json', root), 'utf8'));
const base = { ...DEFAULTS, font: 'noto-sans-arabic', labels: 'al-barsha-first', text: 'ar', wrap: 0 };
const pages = {
  'repro-maplibre-halo': { lib: 'maplibre-gl', v: '6.18.0', delivery: 'glyphs', rtl: 'none', halo: 1 },
  'repro-deckgl-arabic': { lib: 'deck.gl', v: '9.4.3', delivery: 'local', rtl: 'none', halo: 2 },
  'repro-deckgl-arabic-shaped': { lib: 'deck.gl', v: '9.4.3', delivery: 'local', rtl: 'plugin', halo: 2 },
};
for (const [name, cfg] of Object.entries(pages)) {
  const file = new URL(`upstream/${name}.html`, root), html = reproPage({ ...base, ...cfg }, labels);
  if (!process.argv.includes('--check')) fs.writeFileSync(file, html);
  else if (fs.readFileSync(file, 'utf8') !== html) { console.error(`upstream/${name}.html is out of date: run node tools/build_repros.mjs`); process.exitCode = 1; }
}
if (!process.exitCode) console.log('upstream/: reproduction pages are up to date');
