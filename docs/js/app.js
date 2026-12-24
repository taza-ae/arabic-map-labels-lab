// The stand: controls, the two panels, the copy buttons and the results table.
import { DEFAULTS, LIBS, PLUGIN, abilities, normalise, pluginVersion, toQuery, usualPlugin } from './layout.js';
import { FONTS, TWO_FACE } from './fonts.js';
import { loadLabels } from './render.js';
import { unsupported } from './adapters.js';
import { reproPage, reproStyle } from './repro.js';

const $ = (id) => document.getElementById(id);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
  n.append(...kids);
  return n;
};
const fill = (select, options, value) => {
  select.replaceChildren(...options.map(([v, t, disabled]) => { const o = el('option', { value: v, text: t }); if (disabled) o.disabled = true; return o; }));
  select.value = options.some(([v, , d]) => String(v) === String(value) && !d) ? value : (options.find(o => !o[2]) || options[0])[0];
};

const DELIVERY = {
  glyphs: 'Glyph files (PBF), one baseline',
  'glyphs-asc': 'Glyph files (PBF), baseline per font',
  'font-faces': 'Font file through "font-faces"',
  local: 'CSS font, no glyph files',
};
const DIR = { default: 'Not said (the page is left-to-right)', page: 'The page is right-to-left', isolate: 'Text wrapped in U+2067 \u2026 U+2069' };
const TEXT = { ar: 'Arabic name', lines: 'Arabic over English, two lines', inline: 'Arabic (English), one line' };
const GROUPS = {
  versions: ['Library version, halo width and the right-to-left plugin', 'MapLibre GL JS from 3.6.2 to 6.23.1 with glyph files of Noto Sans Arabic. Until 6.8.0 Arabic needs the right-to-left text plugin; from 6.9.0 it is built in.'],
  plugin: ['Versions of the right-to-left plugin', 'Versions of mapbox-gl-rtl-text with the libraries that need it; the usual version of each is in the other groups. 1.0.0 is an ES module and does not load through setRTLTextPlugin; with deck.gl, where the page calls its functions itself, it works.'],
  halo: ['Halo widths around 1 px', 'From 5.24.0 to 6.18.0 a constant halo of 1 px or less was drawn glyph by glyph, over the letter next to it.'],
  wrap: ['Line wrap', 'Long names broken into lines by the library. Lines must keep the reading order: first words on the first line.'],
  mixed: ['Arabic and English in one label', 'Two lines (Arabic over English) and one line with the English in brackets, with and without wrap.'],
  fonts: ['Fonts and where the glyphs come from', 'Six open Arabic fonts, each as glyph files, through "font-faces" and as a CSS font. Fonts differ in which Unicode presentation forms they carry, and that decides what a map can draw.'],
  baseline: ['Two fonts in one label', 'An Arabic font with no Latin letters borrows them from another font. Whether the two share a baseline depends on the tool that built the glyph files.'],
  other: ['Other libraries', 'Mapbox GL JS 1.13.3 (the last BSD release), OpenLayers, Leaflet and the deck.gl TextLayer. OpenLayers and Leaflet take the base direction of a label from the page, so a name that starts in Arabic and ends in English needs to be told its direction.'],
};

let labels = [];
let cfg = normalise({ ...DEFAULTS, ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) });
for (const k of ['halo', 'wrap', 'size']) cfg[k] = Number(cfg[k]);
if (!location.hash && window.innerWidth < 700) cfg.size = 22;
// A shared link can ask for a combination the library does not offer. Say so once, and show the nearest one.
let notice = unsupported(cfg);

function syncControls() {
  const a = abilities(cfg.lib, cfg.v);
  const gl = LIBS[cfg.lib].kind === 'gl';
  fill($('c-lib'), Object.entries(LIBS).filter(([k]) => k !== 'browser').map(([k, v]) => [k, v.name]), cfg.lib);
  fill($('c-v'), LIBS[cfg.lib].versions.map(v => [v, v]), cfg.v);
  fill($('c-font'), FONTS.map(f => [f.id, f.family]), cfg.font);
  fill($('c-delivery'), gl
    ? [['glyphs', DELIVERY.glyphs], ['glyphs-asc', DELIVERY['glyphs-asc'], !TWO_FACE.includes(cfg.font)], ['font-faces', DELIVERY['font-faces'], !a.fontFaces], ['local', DELIVERY.local, !a.local]]
    : [['local', 'CSS font (the only way in this library)']], cfg.delivery);
  fill($('c-rtl'), a.plugin ? [['none', a.builtInShaping ? 'Not loaded (shaping is built in)' : 'Not loaded'],
    ...Object.keys(PLUGIN).map(v => [v, `Version ${v}${v === usualPlugin(cfg.lib, cfg.v) && !a.builtInShaping ? ' (the one to use here)' : ''}`])] : [['none', 'No such plugin']], pluginVersion(cfg) || 'none');
  fill($('c-dir'), a.pageDirection ? Object.entries(DIR) : [['default', 'Worked out by the library']], cfg.dir);
  $('c-dir').disabled = !a.pageDirection;
  fill($('c-wrap'), [[0, 'Off'], [7, 'Wrap at 7 em', !a.wrap], [9, 'Wrap at 9 em', !a.wrap]], cfg.wrap);
  fill($('c-text'), Object.entries(TEXT), cfg.text);
  fill($('c-labels'), [['all', 'All twelve names'], ...labels.map(l => [l.slug, `${l.en} · ${l.ar}`])], cfg.labels);
  $('c-halo').value = cfg.halo; $('c-size').value = cfg.size;
  for (const k of ['lib', 'v', 'font', 'delivery', 'dir', 'text', 'labels']) cfg[k] = $(`c-${k}`).value;
  cfg.wrap = Number($('c-wrap').value);
}

function show() {
  syncControls();
  const w = Math.max(300, Math.min(900, Math.floor($('panes').clientWidth - 2)));
  const side = $('panes').clientWidth >= 1000 && cfg.text === 'ar' && !cfg.wrap && cfg.labels !== 'all';
  $('panes').classList.toggle('side', side);
  const width = side ? Math.floor(w / 2) - 8 : w;
  const q = (extra) => toQuery({ ...cfg, ...extra, w: width });
  $('f-lib').src = `cell.html?${q({})}&frame=lib`;
  $('f-ref').src = `cell.html?${q({ lib: 'browser', v: '-', rtl: 'none', delivery: 'local' })}&frame=ref`;
  $('pane-lib').textContent = `${LIBS[cfg.lib].name} ${cfg.v}`;
  $('pane-state').textContent = 'drawing…'; $('pane-state').className = '';
  const style = LIBS[cfg.lib].kind === 'gl';
  $('copy-style').disabled = !style;
  $('copy-style').title = style ? '' : 'This library has no style JSON: use the one-file page';
  history.replaceState(null, '', `#${toQuery(cfg)}`);
  const label = labels.find(l => l.slug === cfg.labels);
  $('hint').replaceChildren(...(label ? [el('b', { text: `${label.en}: ` }), `this name tests ${label.tests}.`] : ['Choose one place name to see what it tests and to copy a reproduction with a single label.']));
}

window.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.lab !== 'done') return;
  const frame = d.id === 'ref' ? $('f-ref') : $('f-lib');
  if (d.geo) frame.style.height = `${d.geo.H}px`;
  if (d.id !== 'lib') return;
  $('pane-state').textContent = d.error ? `could not draw: ${d.error}` : d.unsupported ? d.unsupported : d.errors && d.errors.length ? `library reported: ${d.errors[0]}` : notice ? `Not offered: ${notice}. Showing the nearest setting.` : '';
  notice = null;
  $('pane-state').className = d.error ? 'err' : '';
  if (d.unsupported || d.error) frame.style.height = '90px';
});

for (const id of ['lib', 'v', 'font', 'delivery', 'rtl', 'dir', 'halo', 'wrap', 'text', 'labels', 'size']) {
  $(`c-${id}`).addEventListener('change', () => {
    const before = { lib: cfg.lib, v: cfg.v };
    const num = ['halo', 'wrap', 'size'].includes(id);
    cfg[id] = num ? Number($(`c-${id}`).value) : $(`c-${id}`).value;
    if (id === 'lib') { cfg.v = LIBS[cfg.lib].versions[0]; cfg.delivery = LIBS[cfg.lib].kind === 'gl' ? 'glyphs' : 'local'; }
    if (id === 'rtl') { cfg.plugin = cfg.rtl; if (cfg.rtl !== 'none') cfg.rtl = 'plugin'; }
    if (id === 'lib' || id === 'v') { cfg.rtl = 'auto'; cfg.plugin = 'auto'; }
    if (!Number.isFinite(cfg.halo) || cfg.halo < 0) cfg.halo = 0;
    if (!Number.isFinite(cfg.size) || cfg.size < 10) cfg.size = 10;
    if (cfg.size > 48) cfg.size = 48;
    cfg = normalise(cfg);
    if (before.lib !== cfg.lib) syncControls();
    show();
  });
}

async function copy(text, what) {
  try { await navigator.clipboard.writeText(text); $('copied').textContent = `${what} copied`; }
  catch { $('copied').textContent = 'Copying is blocked here: use the page from the same site over https'; }
  setTimeout(() => { $('copied').textContent = ''; }, 4000);
}
$('copy-style').addEventListener('click', () => copy(JSON.stringify(reproStyle(cfg, labels), null, 2), 'Style JSON'));
$('copy-page').addEventListener('click', () => copy(reproPage(cfg, labels), 'Repro page'));
$('copy-link').addEventListener('click', () => copy(location.href, 'Link'));

// ---------------------------------------------------------------- results
const VERDICT = {
  ok: 'same as the browser\u2019s text',
  cut: 'joined letters split apart',
  ltr: 'laid out left to right: the Arabic does not start at the right',
  shifted: 'parts of the label sit at different heights',
  flaw: 'a letter or two differ: another font, a lost ligature',
  gaps: 'part of the label is not drawn',
  wrong: 'wrong letter shapes or wrong order',
  blank: 'nothing drawn',
};
const ORDER = Object.keys(VERDICT);

function chips(sheet) {
  if (sheet.status !== 'drawn') return [el('span', { class: `chip ${sheet.status}`, text: sheet.status === 'unsupported' ? 'not offered' : 'error' })];
  return Object.entries(sheet.counts).sort((a, b) => ORDER.indexOf(b[0]) - ORDER.indexOf(a[0])).map(([k, n]) => el('span', { class: `chip ${k}`, title: VERDICT[k], text: `${n} ${k}` }));
}

function openInLab(c) {
  cfg = normalise({ ...DEFAULTS, ...c, size: cfg.size }); show(); $('try').scrollIntoView();
}

function row(s) {
  const c = s.cfg;
  const open = el('a', { href: `#${toQuery(c)}`, text: 'open in the lab' });
  open.addEventListener('click', (e) => { e.preventDefault(); openInLab(c); });
  const gl = LIBS[c.lib].kind === 'gl';
  const bits = [(FONTS.find(f => f.id === c.font) || {}).family || c.font];
  if (gl) bits.push(DELIVERY[c.delivery].replace(' (PBF)', '').toLowerCase(), c.rtl === 'plugin' ? `plugin ${pluginVersion(c)}` : 'no plugin');
  else if (c.rtl === 'plugin') bits.push(`text through plugin ${pluginVersion(c)}`);
  bits.push(`halo ${c.halo}`);
  if (c.wrap) bits.push(`wrap ${c.wrap} em`);
  if (c.text !== 'ar') bits.push(TEXT[c.text].toLowerCase());
  if (c.dir && c.dir !== 'default') bits.push(DIR[c.dir].toLowerCase());
  if (s.library_errors) bits.push('the library reports an error');
  const links = s.status === 'drawn'
    ? [el('a', { href: `results/shots/${s.id}.png`, target: '_blank', rel: 'noopener', text: 'picture' }), open]
    : [el('span', { text: s.note || '' })];
  return el('li', {},
    el('div', { class: 'what' }, el('b', { text: `${LIBS[c.lib].name.replace(' (last BSD release)', '')} ${c.v}` }), el('span', { text: bits.join(' \u00b7 ') })),
    el('div', { class: 'v' }, ...chips(s)),
    el('div', { class: 'links' }, ...links));
}

// MapLibre versions against halo widths: the whole story of the halo fault in one table.
function versionGrid(sheets) {
  const cols = [['0', 'no halo'], ['0.5', '0.5 px'], ['1', '1 px'], ['1.01', '1.01 px'], ['2', '2 px']];
  const pick = (v, halo, shaped) => sheets.find(s => s.cfg.lib === 'maplibre-gl' && s.cfg.v === v && String(s.cfg.halo) === halo &&
    s.cfg.font === 'noto-sans-arabic' && s.cfg.delivery === 'glyphs' && s.cfg.text === 'ar' && !s.cfg.wrap && (s.cfg.rtl !== 'plugin' || s.cfg.plugin === usualPlugin(s.cfg.lib, v)) &&
    (shaped ? (s.cfg.rtl === 'plugin' || abilities('maplibre-gl', v).builtInShaping) : (s.cfg.rtl === 'none' && !abilities('maplibre-gl', v).builtInShaping)));
  const cell = (s) => {
    if (!s || s.status !== 'drawn') return el('td', { text: '\u2013', title: 'not in the matrix' });
    const a = el('a', { href: `#${toQuery(s.cfg)}`, text: s.verdict, title: `${Object.entries(s.counts).map(([k, n]) => `${n} ${k}`).join(', ')}: open in the lab` });
    a.addEventListener('click', (e) => { e.preventDefault(); openInLab(s.cfg); });
    return el('td', { class: s.verdict === 'ok' ? 'ok' : s.verdict === 'cut' ? 'cut' : 'wrong' }, a);
  };
  const table = el('table', { class: 'vgrid' },
    el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'MapLibre GL JS' }), ...cols.map(([, t]) => el('th', { scope: 'col', text: t })), el('th', { scope: 'col', text: 'no plugin' }))),
    el('tbody', {}, ...LIBS['maplibre-gl'].versions.map(v => el('tr', {}, el('th', { scope: 'row', text: v }),
      ...cols.map(([h]) => cell(pick(v, h, true))),
      abilities('maplibre-gl', v).builtInShaping ? el('td', { text: 'built in', title: 'Arabic shaping is built in from 6.9.0' }) : cell(pick(v, '2', false))))));
  return el('div', { class: 'grid-card' },
    el('h3', { text: 'MapLibre GL JS: version against halo width' }),
    el('p', { text: 'Arabic names in Noto Sans Arabic glyph files, twelve names per cell. A constant halo of 1 px or less cuts joined letters from 5.24.0 to 6.18.0, and in the 5.x line to its last release. The last column is the same text with no right-to-left plugin loaded.' }),
    el('div', { class: 'scroll' }, table));
}

async function results() {
  const box = $('groups');
  $('legend').replaceChildren(...ORDER.map(k => el('li', {}, el('span', { class: `chip ${k}`, text: k }), VERDICT[k])));
  let data;
  try {
    const res = await fetch('results/results.json');
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    box.replaceChildren(el('p', { class: 'hint', text: 'The stored results could not be loaded. The stand above still works: every sheet is drawn in your browser.' }));
    return;
  }
  const drawn = data.sheets.filter(s => s.status === 'drawn');
  const allOk = drawn.filter(s => s.verdict === 'ok').length;
  $('res-lead').append(` ${drawn.length} sheets are stored: ${allOk} are right in every name and ${drawn.length - allOk} are not. Made with ${data.made_with.browser}.`);
  $('grid').replaceChildren(versionGrid(data.sheets));
  const nodes = [];
  for (const [key, [title, about]] of Object.entries(GROUPS)) {
    const rows = data.sheets.filter(s => s.group === key);
    if (!rows.length) continue;
    const bad = rows.filter(s => s.status === 'drawn' && s.verdict !== 'ok').length;
    const d = el('details', { class: 'group' },
      el('summary', {}, title, el('small', { text: `${rows.length} sheets, ${bad} with a fault` })),
      el('p', { class: 'about', text: about }), el('ul', { class: 'rows' }, ...rows.map(row)));
    if (key === 'halo') d.open = true;
    nodes.push(d);
  }
  box.replaceChildren(...nodes);
}

async function guide() {
  try {
    const html = await (await fetch('guide.html')).text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const short = doc.getElementById('short');
    if (short) { $('guide-short').replaceChildren(...[...short.children].map(n => document.importNode(n, true)), el('p', {}, el('a', { href: 'guide.html', text: 'Read the full guide, with the reasons and the evidence' }))); }
  } catch { /* the guide link in the header still works */ }
}

labels = await loadLabels();
show();
let timer; window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(show, 250); });
results(); guide();
