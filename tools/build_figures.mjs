// Makes the two evidence pictures of the README from the stored pictures of the sheets.
// Nothing is redrawn: each label is cut out of docs/results/shots/ and enlarged.
//
//   node tools/build_figures.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { geometry, normalise, pickLabels } from '../docs/js/layout.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const labels = read('docs/data/labels.json').labels;
const sheets = new Map(read('docs/results/results.json').sheets.map(s => [s.id, s]));
const uri = (f) => `data:image/png;base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}`;

function crop(id, slug) {
  const sheet = sheets.get(id);
  if (!sheet || sheet.status !== 'drawn') throw new Error(`no drawn sheet ${id}`);
  const cfg = normalise(sheet.cfg), list = pickLabels(labels, cfg), i = list.findIndex(l => l.slug === slug);
  const c = geometry(cfg, list.length).cells[i];
  const verdict = sheet.labels[i].verdict;
  return { verdict, id, x: c.x, y: c.y, w: c.w, h: c.h, src: uri(`docs/results/shots/${id}.png`) };
}
const tile = (c, close = false) => `<figure class="${c.verdict}"><div class="x${close ? ' close' : ''}" data-c='${JSON.stringify({ x: c.x, y: c.y, w: c.w, h: c.h })}'><img src="${c.src}"></div><figcaption><b>${c.verdict === 'ok' ? 'right' : { cut: 'cut', wrong: 'wrong', ltr: 'wrong side first', shifted: 'two heights', gaps: 'letters missing' }[c.verdict] || c.verdict}</b></figcaption></figure>`;

const css = `*{margin:0;box-sizing:border-box}body{width:1200px;padding:40px 44px 34px;background:#f7f6f2;color:#0b334f;font:500 17px/1.4 "Helvetica Neue",Arial,sans-serif}
h1{font-size:32px;letter-spacing:-.6px;line-height:1.2}h1+p{margin:6px 0 24px;color:#4b6475;font-size:18px}
.g{display:grid;gap:12px;align-items:center}.h{font-weight:700;font-size:17px;color:#4b6475;text-align:center}.r{font-weight:700;font-size:20px;line-height:1.25}.r small{display:block;font-weight:500;font-size:15px;color:#4b6475}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:26px}.two p{font-weight:700;font-size:20px;margin-bottom:8px}figure{position:relative;border-radius:10px;overflow:hidden;background:#fff;border:2px solid #d9dfe2}figure:not(.ok){border-color:#e2552d}
figcaption{font-size:14px;color:#24705c;background:#fff;padding:2px 8px;text-align:center}figure:not(.ok) figcaption{background:#e2552d;color:#fff}
.x{position:relative;overflow:hidden;margin:auto}.x img{position:absolute;image-rendering:auto}
footer{margin-top:22px;display:flex;justify-content:space-between;color:#4b6475;font-size:15px}footer b{color:#e2552d;font-size:17px}`;
const foot = (t) => `<footer><span>${t}</span><b>taza.ae</b></footer>`;

const ML = (v, halo, plugin) => `maplibregl_${v}_noto-sans-arabic_glyphs_${plugin ? 'rtlplugin' : 'noplugin'}_halo${halo}_nowrap_ar`;
const halo = `<h1>One pixel of halo cuts the word at its joins</h1><p>The name البرشاء الاولى (Al Barsha First) drawn by MapLibre GL JS, by version and halo width</p>
<div class="two">${[['6.18.0', 'halo 1 px, close up'], ['6.19.0', 'the same, after the fix']].map(([v, t]) => `<div><p>${v}, ${t}</p>${tile(crop(ML(v, 1, 0), 'al-barsha-first'), true)}</div>`).join('')}</div>
<div class="g" style="grid-template-columns:84px repeat(3,1fr)"><span></span><span class="h">no halo</span><span class="h">halo 1 px</span><span class="h">halo 2 px</span>
${[['5.23.0', 1], ['5.24.2', 1], ['6.18.0', 0], ['6.19.0', 0]].map(([v, p]) => `<span class="r">${v}</span>${[0, 1, 2].map(h => tile(crop(ML(v, h, p), 'al-barsha-first'))).join('')}`).join('')}</div>${foot('Pictures cut from the stored sheets of the lab, enlarged')}`;

const PAIRS = [
  ['Letters not joined, order reversed', 'MapLibre 6.8.0 without the text plugin, and with it', ML('6.8.0', 2, false), ML('6.8.0', 2, true), 'al-barsha-first'],
  ['Halo cuts the joins', 'MapLibre 6.18.0 and 6.19.0, halo 1 px', ML('6.18.0', 1, false), ML('6.19.0', 1, false), 'al-barsha-first'],
  ['The wrong part comes first', 'OpenLayers on a left-to-right page, and with an isolate', 'ol_10.11.0_noto-sans-arabic_local_noplugin_halo2_nowrap_inline', 'OLFIX', 'al-barsha-first'],
  ['Two scripts, two heights', 'Glyph stack with a line per font, and with one line', 'ASC', 'maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_inline', 'al-barsha-first'],
  ['The font lacks the letter shapes', 'Tajawal and Noto Sans Arabic glyph files', 'maplibregl_6.23.1_tajawal_glyphs_noplugin_halo2_nowrap_ar', ML('6.23.1', 2, false), 'al-barsha-first'],
];
const find = (f) => { const s = [...sheets.values()].find(f); if (!s) throw new Error('sheet not found'); return s.id; };
const alias = {
  OLFIX: () => find(s => s.cfg.lib === 'ol' && s.cfg.text === 'inline' && s.cfg.dir === 'isolate'),
  ASC: () => find(s => s.cfg.delivery === 'glyphs-asc' && s.cfg.text === 'inline' && s.cfg.v === '6.23.1' && s.cfg.font === 'noto-sans-arabic'),
};
const id = (k) => alias[k] ? alias[k]() : k;
const faults = `<h1>Five ways a map breaks an Arabic name</h1><p>The same name before and after one change. Left: what the library drew. Right: what it draws once fixed</p>
<div class="g" style="grid-template-columns:300px repeat(2,1fr)">${PAIRS.map(([t, sub, bad, good, slug]) => {
  const a = crop(id(bad), slug), b = crop(id(good), slug);
  if (a.verdict === 'ok' || b.verdict !== 'ok') throw new Error(`${t}: verdicts are ${a.verdict} and ${b.verdict}`);
  return `<span class="r">${t}<small>${sub}</small></span>${tile(a)}${tile(b)}`; }).join('')}</div>${foot('Pictures cut from the stored sheets of the lab, enlarged')}`;

const browser = await chromium.launch();
for (const [name, html] of [['halo-by-version', halo], ['five-faults', faults]]) {
  const p = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
  await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body>${html}</body>`);
  await p.evaluate(async () => {
    await Promise.all([...document.images].map(i => i.decode()));
    // Trim every cell to its ink, with one frame for the whole figure row, so labels are as large as they can be.
    for (const x of document.querySelectorAll('.x')) {
      const c = JSON.parse(x.dataset.c), img = x.firstChild, k = document.createElement('canvas');
      k.width = c.w; k.height = c.h; const g = k.getContext('2d'); g.drawImage(img, -c.x, -c.y);
      const d = g.getImageData(0, 0, c.w, c.h).data, bg = d[0]; let x0 = c.w, x1 = 0, y0 = c.h, y1 = 0;
      for (let y = 0; y < c.h; y++) for (let i = 0; i < c.w; i++) if (Math.abs(d[(y * c.w + i) * 4] - bg) > 60) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const close = x.classList.contains('close');
      if (close) x0 = Math.round(x1 - (x1 - x0) * 0.52);      // the first word only
      const W = x.parentNode.clientWidth, H = close ? 230 : 104, s = Math.min((W - 40) / (x1 - x0 + 9), (H - 14) / (y1 - y0 + 9), close ? 9 : 2.6);
      x.style.height = `${H}px`; x.style.background = `rgb(${d[0]},${d[1]},${d[2]})`;
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'absolute', overflow: 'hidden', width: `${(x1 - x0 + 9) * s}px`, height: `${(y1 - y0 + 9) * s}px`, left: `${(W - (x1 - x0 + 9) * s) / 2}px`, top: `${(H - (y1 - y0 + 9) * s) / 2}px` });
      Object.assign(img.style, { width: `${img.naturalWidth * s}px`, left: `${-(c.x + x0 - 4) * s}px`, top: `${-(c.y + y0 - 4) * s}px` });
      x.append(box); box.append(img);
    }
  });
  await p.locator('body').screenshot({ path: path.join(ROOT, 'img', `${name}.png`) });
  await p.close();
}
await browser.close();
console.log('img/halo-by-version.png and img/five-faults.png written');
