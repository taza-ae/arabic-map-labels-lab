// Shared by the test run and the results build: opens the lab pages in headless Chromium,
// takes the picture of a sheet and measures every label on it against the browser's own
// text. Library files come from the jsDelivr CDN once and are then kept in .cache/cdn.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { serve } from '../tools/serve.mjs';
import { COLORS, baseDirection, fontOf, geometry, labelText, lineSplits, maxLines, normalise, pickLabels, toQuery } from '../docs/js/layout.js';
import { FALLBACK, cssFamily } from '../docs/js/fonts.js';
import { DARK, SOFT, Mask, inkMask, measure } from './metrics.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache', 'cdn');

export async function open() {
  const server = await serve(0);
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--font-render-hinting=none'] });
  const context = await browser.newContext({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 1 });
  fs.mkdirSync(CACHE, { recursive: true });
  await context.route('https://cdn.jsdelivr.net/**', async (route) => {
    const url = route.request().url();
    const file = path.join(CACHE, crypto.createHash('sha1').update(url).digest('hex'));
    if (!fs.existsSync(file)) {
      const res = await route.fetch();
      if (!res.ok()) return route.fulfill({ response: res });
      fs.writeFileSync(file, await res.body());
      fs.writeFileSync(`${file}.type`, res.headers()['content-type'] || 'application/octet-stream');
    }
    return route.fulfill({ status: 200, body: fs.readFileSync(file), headers: { 'content-type': fs.readFileSync(`${file}.type`, 'utf8'), 'access-control-allow-origin': '*' } });
  });
  const labels = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/labels.json'), 'utf8')).labels;
  const refPage = await context.newPage();
  await refPage.goto(`${base}cell.html?lib=browser&labels=none`);
  const lab = { server, base, browser, context, labels, refPage, refCache: new Map(), fontsLoaded: new Set() };
  return lab;
}

export async function close(lab) {
  await lab.browser.close();
  lab.server.close();
}

// Draw one sheet and return its picture (PNG buffer) and page state.
export async function shoot(lab, config) {
  const cfg = normalise(config);
  const page = await lab.context.newPage();
  const messages = [];
  page.on('pageerror', e => messages.push(String(e)));
  try {
    await page.goto(`${lab.base}cell.html?${toQuery(cfg)}`);
    await page.waitForFunction(() => window.__lab && window.__lab.done, null, { timeout: 45000 });
    const state = await page.evaluate(() => ({ error: window.__lab.error, unsupported: window.__lab.unsupported, errors: window.__lab.errors }));
    const png = state.error || state.unsupported ? null : await page.locator('#stage').screenshot();
    return { cfg, png, ...state, messages };
  } finally {
    await page.close();
  }
}

// Some lines of text set by the browser itself (canvas text: full shaping and bidi), as a
// grey picture. `dirs` gives the base direction of each line.
async function refPicture(lab, cfg, lines, dirs) {
  const f = fontOf(cfg);
  const key = JSON.stringify([f.id, cfg.size, lines, dirs]);
  if (lab.refCache.has(key)) return lab.refCache.get(key);
  if (!lab.fontsLoaded.has(f.id)) {
    await lab.refPage.evaluate(async ({ faces }) => {
      for (const [family, url] of faces) document.fonts.add(await new FontFace(family, `url("${url}")`).load());
    }, { faces: [[cssFamily(f), `${lab.base}fonts/${f.file}`], [cssFamily(FALLBACK), `${lab.base}fonts/${FALLBACK.file}`]] });
    lab.fontsLoaded.add(f.id);
  }
  const out = await lab.refPage.evaluate(({ family, size, lines, dirs, bg, fg }) => {
    const lh = size * 1.2, pad = size;
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.font = `${size}px ${family}`;
    const widths = lines.map(l => ctx.measureText(l).width);
    c.width = Math.ceil(Math.max(...widths)) + 2 * pad;
    c.height = Math.ceil(lh * lines.length) + 2 * pad;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = `${size}px ${family}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = fg;
    lines.forEach((l, i) => { ctx.direction = dirs[i]; ctx.fillText(l, c.width / 2, pad + size + i * lh); });
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let s = '';
    for (let i = 0; i < d.length; i += 4) s += String.fromCharCode(Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]));
    return { w: c.width, h: c.height, luma: btoa(s), widths };
  }, { family: `"${cssFamily(f)}", "${cssFamily(FALLBACK)}"`, size: cfg.size, lines, dirs, bg: COLORS.background, fg: COLORS.text });
  const luma = Uint8Array.from(Buffer.from(out.luma, 'base64'));
  const at = (dark) => new Mask(out.w, out.h, luma.map(v => (v < dark ? 1 : 0)));
  const ref = { lines, dirs, mask: at(DARK), at, width: Math.max(...out.widths) };
  lab.refCache.set(key, ref);
  return ref;
}

// A hard line break starts a new paragraph, with its own base direction; a wrapped line
// keeps the direction of its paragraph.
function directions(text, lines) {
  if (text.includes('\n')) return lines.map(baseDirection);
  return lines.map(() => baseDirection(text));
}

// Measure every label of a sheet picture.
// `plainBuffer`: the picture of the same sheet drawn with no halo, when this one has a halo.
export async function judge(lab, cfg, pngBuffer, keep = null, plainBuffer = null) {
  const png = PNG.sync.read(pngBuffer);
  const plainPng = plainBuffer ? PNG.sync.read(plainBuffer) : null;
  const usable = plainPng && plainPng.width === png.width && plainPng.height === png.height;
  const labels = pickLabels(lab.labels, cfg);
  const geo = geometry(cfg, labels.length);
  const lh = cfg.size * 1.2;
  const out = [];
  for (let i = 0; i < labels.length; i++) {
    const text = labelText(labels[i], cfg);
    const cell = geo.cells[i];
    const rect = { x: cell.x, y: cell.y, w: Math.min(cell.w, png.width - cell.x), h: Math.min(cell.h, png.height - cell.y) };
    const map = inkMask(png, rect);
    const dir = baseDirection(text);
    let splits = lineSplits(text, maxLines(cfg));
    if (splits.length > 1) {
      // Keep the line breaks whose size fits what the library drew: same number of lines,
      // close to the same width. Word widths do not depend on where the line breaks are.
      const box = map.bbox();
      if (box) {
        const n = Math.max(1, Math.round((box.h - cfg.size * 0.9) / lh) + 1);
        const sameCount = splits.filter(s => Math.abs(s.length - n) <= 1);
        if (sameCount.length) splits = sameCount;
        if (splits.length > 12) {
          const word = new Map();
          for (const w of text.split(/[ \n]/)) if (!word.has(w)) word.set(w, (await refPicture(lab, cfg, [w], [dir])).width);
          const space = (await refPicture(lab, cfg, ['ا ا'], [dir])).width - 2 * (await refPicture(lab, cfg, ['ا'], [dir])).width;
          const width = (s) => Math.max(...s.map(line => line.split(' ').reduce((a, w) => a + word.get(w), 0) + space * (line.split(' ').length - 1)));
          splits = splits.map(s => ({ s, d: Math.abs(width(s) - box.w) + 40 * Math.abs(s.length - n) })).sort((a, b) => a.d - b.d).slice(0, 12).map(x => x.s);
        }
      }
    }
    const refs = [];
    for (const lines of splits) refs.push(await refPicture(lab, cfg, lines, directions(text, lines)));
    // A label that starts in Arabic and also has Latin letters looks different when the
    // library lays the line out left to right: measured against that picture as well.
    const ltr = [];
    if (dir === 'rtl' && !text.includes('\n') && /[A-Za-z]/.test(text)) {
      for (const lines of splits) ltr.push(await refPicture(lab, cfg, lines, lines.map(() => 'ltr')));
    }
    const plain = usable ? { at: (dark) => inkMask(plainPng, rect, dark) } : null;
    const { ref, ...m } = measure(map, refs, inkMask(png, rect, SOFT), ltr, plain && plain.at(DARK).count() ? plain : null);
    out.push({ slug: labels[i].slug, ...m });
    if (keep) keep.push({ slug: labels[i].slug, map, ref });
  }
  return out;
}
