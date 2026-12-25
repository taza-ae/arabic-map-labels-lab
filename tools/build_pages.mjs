// Writes the pages that are made from other files, so that no figure in them is typed by hand:
//   RESULTS.md        the table of every sheet, from docs/results/results.json
//   docs/guide.html   GUIDE.md as a page of the stand
//
//   node tools/build_pages.mjs           write them
//   node tools/build_pages.mjs --check   fail if a written file is out of date
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { LIBS } from '../docs/js/layout.js';
import { FONTS } from '../docs/js/fonts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const stale = [];
function write(file, text) {
  const full = path.join(ROOT, file);
  const old = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  if (old === text) return;
  if (check) stale.push(file); else { fs.writeFileSync(full, text); console.log('wrote', file); }
}

// ---------------------------------------------------------------- RESULTS.md
const data = JSON.parse(read('docs/results/results.json'));
const ORDER = ['ok', 'cut', 'ltr', 'shifted', 'flaw', 'gaps', 'wrong', 'blank'];
const GROUPS = {
  versions: 'MapLibre GL JS version, halo width and the right-to-left plugin',
  plugin: 'Versions of the right-to-left plugin',
  halo: 'Halo widths around 1 px',
  wrap: 'Line wrap',
  mixed: 'Arabic and English in one label',
  fonts: 'Fonts and where the glyphs come from',
  baseline: 'Two fonts in one label',
  other: 'Other libraries',
};
const DELIVERY = { glyphs: 'glyph files', 'glyphs-asc': 'glyph files, baseline per font', 'font-faces': 'font-faces', local: 'CSS font' };
const TEXT = { ar: 'Arabic', lines: 'Arabic over English', inline: 'Arabic (English)' };
const DIR = { default: '', page: 'page right-to-left', isolate: 'text in U+2067…U+2069' };
const drawn = data.sheets.filter(s => s.status === 'drawn');
const labels = drawn.flatMap(s => s.labels);
const count = (list, key) => list.reduce((a, x) => { a[key(x)] = (a[key(x)] || 0) + 1; return a; }, {});
const byVerdict = count(labels, l => l.verdict);
const okSheets = drawn.filter(s => s.verdict === 'ok').length;
const floor = (x) => Math.min(x.precision, x.recall);
const okLabels = labels.filter(l => l.verdict === 'ok');
const flawLabels = labels.filter(l => l.verdict === 'flaw');

let md = `# Results\n\n`;
md += `Made by \`node tests/run.mjs --update\` and written out by \`node tools/build_pages.mjs\`. Do not edit by hand.\n\n`;
md += `${data.sheets.length} sheets of twelve place names: ${drawn.length} drawn, ${data.sheets.length - drawn.length} not offered by the library version. `;
md += `${okSheets} sheets are right in every name, ${drawn.length - okSheets} are not. Run with ${data.made_with.browser}, Playwright ${data.made_with.playwright}, `;
md += `pixel ratio ${data.made_with.device_pixel_ratio}, text size ${data.made_with.text_size_px} px.\n\n`;
md += `| Verdict | Labels | Share |\n|---|---:|---:|\n`;
for (const v of ORDER) if (byVerdict[v]) md += `| \`${v}\` | ${byVerdict[v].toLocaleString('en')} | ${(100 * byVerdict[v] / labels.length).toFixed(1)}% |\n`;
md += `| all | ${labels.length.toLocaleString('en')} | 100% |\n\n`;
md += `Likeness of the labels judged \`ok\`: ${okLabels.filter(l => floor(l) >= 0.995).length.toLocaleString('en')} of ${okLabels.length.toLocaleString('en')} have precision and recall of 0.995 or more; the lowest is ${Math.min(...okLabels.map(floor)).toFixed(3)}. `;
if (flawLabels.length) md += `The ${flawLabels.length} labels judged \`flaw\` lie between ${Math.min(...flawLabels.map(floor)).toFixed(3)} and ${Math.max(...flawLabels.map(floor)).toFixed(3)}. `;
md += `What the verdicts mean and how they are computed: [\`METHOD.md\`](METHOD.md).\n`;
for (const [g, title] of Object.entries(GROUPS)) {
  const rows = data.sheets.filter(s => s.group === g);
  if (!rows.length) continue;
  md += `\n## ${title}\n\n| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |\n|---|---|---|---|---:|---|---|---|---|\n`;
  for (const s of rows) {
    const c = s.cfg;
    const verdict = s.status === 'drawn'
      ? Object.entries(s.counts).sort((a, b) => ORDER.indexOf(b[0]) - ORDER.indexOf(a[0])).map(([k, n]) => `${n} ${k}`).join(', ')
      : `not offered: ${s.note}`;
    const text = [TEXT[c.text], DIR[c.dir || 'default']].filter(Boolean).join(', ');
    md += `| ${LIBS[c.lib].name.replace(' (last BSD release)', '')} ${c.v} | ${(FONTS.find(f => f.id === c.font) || {}).family} | ${DELIVERY[c.delivery]} | ${c.rtl === 'plugin' ? `${c.plugin}${s.library_errors ? ', error reported' : ''}` : 'no'} | ${c.halo} | ${c.wrap ? `${c.wrap} em` : 'off'} | ${text} | ${verdict} | ${s.status === 'drawn' ? `[png](docs/results/shots/${s.id}.png)` : ''} |\n`;
  }
}
write('RESULTS.md', md);

// ---------------------------------------------------------------- docs/guide.html
const guide = read('GUIDE.md');
const title = guide.match(/^# (.+)$/m)[1];
let body = marked.parse(guide.replace(/^# .+$/m, ''), { gfm: true });
// Links that work in the repository must also work on the published page.
const REPO = 'https://github.com/taza-ae/arabic-map-labels-lab/blob/main/';
body = body.replace(/href="(?!https?:|#|mailto:)([^"]+)"/g, (m, href) => (href.startsWith('docs/') ? `href="${href.slice(5)}"` : `href="${REPO}${href}"`));
body = body.replace(/src="docs\//g, 'src="').replace(/src="img\//g, `src="https://raw.githubusercontent.com/taza-ae/arabic-map-labels-lab/main/img/`);
// The first section is also shown on the stand's front page.
body = body.replace(/<h2[^>]*>The short version<\/h2>([\s\S]*?)(?=<h2)/, (m, inner) => `<h2>The short version</h2><div id="short">${inner}</div>`);
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<meta name="description" content="A plain guide for map developers: what MapLibre GL JS, OpenLayers, Leaflet and deck.gl need to draw Arabic and mixed Arabic/English labels correctly, with measured evidence.">
<link rel="canonical" href="https://taza-ae.github.io/arabic-map-labels-lab/guide.html">
<link rel="stylesheet" href="lab.css">
</head>
<body>
<header class="top"><div class="in">
  <div class="brand"><a href="https://taza.ae/?utm_source=github&utm_medium=pages&utm_campaign=arabic-map-labels-lab">taza<span>.</span>ae</a><span><a href="./">Arabic map labels lab</a></span></div>
  <h1>${title}</h1>
  <nav class="jump" aria-label="Lab"><a href="./#try">Try a combination</a><a href="./#results">Which combinations work</a><a href="https://github.com/taza-ae/arabic-map-labels-lab">Source on GitHub</a></nav>
</div></header>
<main><article class="prose">
${body}
</article></main>
<footer><div class="in">
  <p>Made by <a href="https://taza.ae/?utm_source=github&utm_medium=pages&utm_campaign=arabic-map-labels-lab">Taza</a>, the best map of Dubai property: open, free, with AI chat. Text under CC BY 4.0. Credit: <code>Source: Taza (https://taza.ae), arabic-map-labels-lab</code>.</p>
</div></footer>
</body>
</html>
`;
write('docs/guide.html', html);

if (check && stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node tools/build_pages.mjs`); process.exit(1); }
if (check) console.log('RESULTS.md and docs/guide.html are up to date');
