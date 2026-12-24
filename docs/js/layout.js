// Shared, dependency-free description of a lab sheet: which settings exist, how a setting
// string becomes a config, what text each label shows and where it sits on the stage.
// Used by the page (cell.html, index.html) and by the tests in Node.
import { FONTS } from './fonts.js';

export const PUBLIC_BASE = 'https://taza-ae.github.io/arabic-map-labels-lab/';
export const CDN = 'https://cdn.jsdelivr.net/npm/';

export const LIBS = {
  'maplibre-gl': {
    name: 'MapLibre GL JS', kind: 'gl',
    versions: ['6.23.1', '6.19.0', '6.18.0', '6.9.0', '6.8.0', '5.24.2', '5.24.0', '5.23.0', '4.7.1', '3.6.2'],
  },
  'mapbox-gl': { name: 'Mapbox GL JS (last BSD release)', kind: 'gl', versions: ['1.13.3'] },
  'ol': { name: 'OpenLayers', kind: 'canvas', versions: ['10.11.0'] },
  'leaflet': { name: 'Leaflet', kind: 'dom', versions: ['1.9.4'] },
  'deck.gl': { name: 'deck.gl TextLayer', kind: 'atlas', versions: ['9.4.3'] },
  'browser': { name: 'Browser text (reference)', kind: 'reference', versions: ['-'] },
};

// The right-to-left text plugin, @mapbox/mapbox-gl-rtl-text: the file of each version that a page
// loads. Up to 0.4.0 it is a script that registers itself with the map library. 1.0.0 is an ES
// module with the same functions and a separate .wasm file, and registers nothing.
export const PLUGIN = {
  '1.0.0': 'src/index.js',
  '0.4.0': 'dist/mapbox-gl-rtl-text.js',
  '0.3.0': 'dist/mapbox-gl-rtl-text.js',
  '0.2.3': 'mapbox-gl-rtl-text.min.js',
};

export const DEFAULTS = {
  lib: 'maplibre-gl', v: '6.23.1', font: 'noto-sans-arabic', delivery: 'glyphs', rtl: 'auto', plugin: 'auto',
  halo: 1, wrap: 0, text: 'ar', dir: 'default', size: 30, w: 900, cols: 0, labels: 'all', ref: 0,
};

// Plain greys, so that the stored pictures can be kept as small greyscale files.
export const COLORS = { background: '#e2e2e2', text: '#161616', halo: '#ffffff' };

// How a label is told its base direction in the libraries that leave it to the page
// (OpenLayers draws with canvas text, Leaflet with HTML):
//   default  nothing is said: the page is left-to-right, as most pages are
//   page     the page is right-to-left (<html dir="rtl">)
//   isolate  the label text is wrapped in U+2067 ... U+2069 (right-to-left isolate)
export const DIRS = ['default', 'page', 'isolate'];

const cmp = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};
export const atLeast = (v, min) => cmp(v, min) >= 0;

// What a library version can do. The dates and pull requests are in GUIDE.md.
export function abilities(lib, v) {
  if (lib === 'maplibre-gl') return {
    builtInShaping: atLeast(v, '6.9.0'),      // Arabic without a plugin
    plugin: true,                               // setRTLTextPlugin still exists, deprecated from 6.9.0
    fontFaces: atLeast(v, '6.7.0'),            // style "font-faces"
    local: atLeast(v, '5.11.0'),               // no "glyphs" in the style: all text from CSS fonts
    wrap: true, halo: true,
  };
  if (lib === 'mapbox-gl') return { builtInShaping: false, plugin: true, fontFaces: false, local: false, wrap: true, halo: true };
  // deck.gl has no plugin of its own; "plugin" here means the label text is passed through
  // the right-to-left text plugin's two functions before it is given to the TextLayer.
  if (lib === 'deck.gl') return { builtInShaping: false, plugin: true, preShape: true, fontFaces: false, local: true, wrap: true, halo: true };
  return { builtInShaping: true, plugin: false, fontFaces: false, local: true, wrap: lib === 'browser', halo: true, pageDirection: lib !== 'browser' };
}

// The plugin version the guide names for a library, and the one a config asks for.
export const usualPlugin = (lib, v) => (lib === 'maplibre-gl' && atLeast(v, '5.0.0') ? '0.3.0' : '0.2.3');
export const pluginVersion = (c) => (c.rtl !== 'plugin' ? null : c.plugin === 'auto' ? usualPlugin(c.lib, c.v) : c.plugin);

export function parseConfig(search) {
  const q = new URLSearchParams(search);
  const c = { ...DEFAULTS };
  for (const k of Object.keys(c)) if (q.has(k)) c[k] = typeof DEFAULTS[k] === 'number' ? Number(q.get(k)) : q.get(k);
  return normalise(c);
}

export function normalise(c) {
  c = { ...DEFAULTS, ...c };
  const a = abilities(c.lib, c.v);
  if (LIBS[c.lib].kind !== 'gl') c.delivery = 'local';
  if (c.rtl === 'auto') c.rtl = a.plugin && !a.builtInShaping && !a.preShape ? 'plugin' : 'none';
  if (!a.plugin) c.rtl = 'none';
  if (c.rtl !== 'plugin' || !PLUGIN[c.plugin] || c.plugin === usualPlugin(c.lib, c.v)) c.plugin = 'auto';
  if (!a.pageDirection || !DIRS.includes(c.dir)) c.dir = 'default';
  return c;
}

export function toQuery(c) {
  const q = new URLSearchParams();
  for (const k of Object.keys(DEFAULTS)) if (c[k] !== undefined && String(c[k]) !== String(DEFAULTS[k])) q.set(k, c[k]);
  return q.toString();
}

// A short, stable name for a config: used for screenshot file names.
export function configId(c) {
  c = normalise(c);
  const parts = [c.lib.replace(/[^a-z]/g, ''), c.v, c.font, c.delivery, c.rtl === 'plugin' ? `rtlplugin${c.plugin === 'auto' ? '' : c.plugin}` : 'noplugin',
    `halo${c.halo}`, c.wrap ? `wrap${c.wrap}` : 'nowrap', c.text, ...(c.dir !== 'default' ? [`dir${c.dir}`] : [])];
  return parts.join('_').replace(/[^a-zA-Z0-9._-]/g, '');
}

export const fontOf = (c) => FONTS.find(f => f.id === c.font) || FONTS[0];

export function labelText(label, c) {
  const iso = (t) => (c.dir === 'isolate' ? `\u2067${t}\u2069` : t);
  if (c.text === 'lines') return `${iso(label.ar)}\n${label.en}`;
  if (c.text === 'inline') return iso(`${label.ar} (${label.en})`);
  return iso(label.ar);
}

export function maxLines(c) {
  if (c.text === 'lines') return 2;
  if (!c.wrap) return 1;
  return c.text === 'inline' ? 6 : 4;
}

// Where each label sits. The stage is a plain rectangle; every label is centred in its own cell.
export function geometry(c, n) {
  const W = c.w;
  let cols = c.cols || (W < 700 ? 1 : 2);
  if (c.text === 'inline' && !c.wrap) cols = 1;
  if (c.text === 'lines') cols = 1;
  const rows = Math.ceil(n / cols);
  const cellW = Math.floor(W / cols);
  const cellH = Math.round(c.size * (1.2 * maxLines(c) + 1.1));
  const cells = [];
  for (let i = 0; i < n; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    cells.push({ x: col * cellW, y: row * cellH, w: cellW, h: cellH, cx: col * cellW + cellW / 2, cy: row * cellH + cellH / 2 });
  }
  return { W: cellW * cols, H: rows * cellH, cols, rows, cellW, cellH, cells };
}

export function pickLabels(all, c) {
  if (!c.labels || c.labels === 'all') return all;
  const want = c.labels.split(',');
  return all.filter(l => want.includes(l.slug));
}

// First strong character decides the base direction of a paragraph (Unicode bidi rule P2/P3).
export function baseDirection(text) {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if ((cp >= 0x0590 && cp <= 0x08FF) || (cp >= 0xFB1D && cp <= 0xFDFF) || (cp >= 0xFE70 && cp <= 0xFEFF)) return 'rtl';
    if ((cp >= 0x41 && cp <= 0x5A) || (cp >= 0x61 && cp <= 0x7A) || (cp >= 0xC0 && cp <= 0x24F)) return 'ltr';
  }
  return 'ltr';
}

// Every way to break a paragraph into at most `max` lines at spaces, keeping word order.
export function lineSplits(text, max) {
  const out = [];
  const paragraphs = text.split('\n').map(p => p.split(' ').filter(Boolean));
  const one = (words, limit) => {
    const res = [];
    const rec = (start, lines) => {
      if (start === words.length) { res.push(lines); return; }
      if (lines.length === limit) return;
      for (let end = start + 1; end <= words.length; end++) rec(end, [...lines, words.slice(start, end).join(' ')]);
    };
    rec(0, []);
    return res;
  };
  if (paragraphs.length === 1) return one(paragraphs[0], max);
  // Hard line breaks: the lab only breaks such labels at the hard breaks.
  return [text.split('\n')];
}

// Web Mercator, 512 px tiles: the longitude and latitude of a stage pixel when the map is
// centred on `center` at `zoom` and the stage is W x H pixels.
export const VIEW = { center: [55.27, 25.2], zoom: 10 };
export function unproject(x, y, W, H, view = VIEW) {
  const world = 512 * 2 ** view.zoom;
  const cx = (view.center[0] + 180) / 360 * world;
  const s = Math.sin(view.center[1] * Math.PI / 180);
  const cy = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world;
  const wx = cx + x - W / 2, wy = cy + y - H / 2;
  const lng = wx / world * 360 - 180;
  const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * wy / world))) * 180 / Math.PI;
  return [Number(lng.toFixed(6)), Number(lat.toFixed(6))];
}
