// Builds signed-distance-field glyph files (the "glyphs" PBF format of the MapLibre and
// Mapbox style specifications) from the TTF files in docs/fonts, with no native code.
//
//   node tools/build_glyphs.mjs
//
// Output: docs/glyphs/<stack name>/<start>-<end>.pbf and docs/data/fonts.json
//
// Each glyph is drawn at 24 px with a 3 px buffer. The distance field is computed straight
// from the outline (distance to the nearest edge, sign from the winding number), using the
// convention of the usual server-side tools: radius 8 px, cutoff 0.25, so the glyph edge
// sits at value 191. Where an Arabic font has no glyph for a Basic Latin or punctuation
// code point, the glyph of Noto Sans is used, as a tile server does for a font stack.
//
// The format stores where the top of a glyph sits, and the two common tools disagree on
// what that is measured from:
//   "<family> Regular"           from a fixed line 25 px above the baseline, as MapLibre's
//                                font-maker does: every font shares one baseline;
//   "<family> Regular Ascender"  from the ascender of the glyph's own font, as node-fontnik
//                                does: two fonts in one stack get two baselines.
// The second kind is built only for the stacks that take their Latin from another font.
// The Arabic ligature blocks U+FC00 to U+FDFF are left out: no map library asks for them
// unless the label text itself contains them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import Pbf from 'pbf';
import { FONTS, FALLBACK, RANGES } from '../docs/js/fonts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SIZE = 24, BUFFER = 3, RADIUS = 8, CUTOFF = 0.25;

const load = (file) => {
  const b = fs.readFileSync(path.join(ROOT, 'docs/fonts', file));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

// Flatten a glyph outline to line segments, in pixels, y up, baseline at 0.
function outline(font, glyph) {
  const cmds = glyph.getPath(0, 0, SIZE).commands;
  const segs = [];
  let sx = 0, sy = 0, x = 0, y = 0;
  const line = (x1, y1) => { if (x1 !== x || y1 !== y) segs.push([x, y, x1, y1]); x = x1; y = y1; };
  for (const c of cmds) {
    if (c.type === 'M') { x = sx = c.x; y = sy = -c.y; }
    else if (c.type === 'L') line(c.x, -c.y);
    else if (c.type === 'Q') {
      const x0 = x, y0 = y;
      for (let i = 1; i <= 8; i++) {
        const t = i / 8, u = 1 - t;
        line(u * u * x0 + 2 * u * t * c.x1 + t * t * c.x, u * u * y0 + 2 * u * t * -c.y1 + t * t * -c.y);
      }
    } else if (c.type === 'C') {
      const x0 = x, y0 = y;
      for (let i = 1; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        line(u * u * u * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
          u * u * u * y0 + 3 * u * u * t * -c.y1 + 3 * u * t * t * -c.y2 + t * t * t * -c.y);
      }
    } else if (c.type === 'Z') line(sx, sy);
  }
  return segs;
}

function sdf(font, glyph, fixedBaseline) {
  const scale = SIZE / font.unitsPerEm;
  const ascender = fixedBaseline ? 25 : Math.round(font.ascender * scale);
  const advance = Math.round(glyph.advanceWidth * scale);
  const segs = outline(font, glyph);
  if (!segs.length) return { width: 0, height: 0, left: 0, top: -ascender, advance, bitmap: new Uint8Array(4 * BUFFER * BUFFER), empty: true };
  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  for (const [x0, y0, x1, y1] of segs) {
    xmin = Math.min(xmin, x0, x1); xmax = Math.max(xmax, x0, x1);
    ymin = Math.min(ymin, y0, y1); ymax = Math.max(ymax, y0, y1);
  }
  const left = Math.floor(xmin), right = Math.ceil(xmax), bottom = Math.floor(ymin), top = Math.ceil(ymax);
  const width = right - left, height = top - bottom;
  const w = width + 2 * BUFFER, h = height + 2 * BUFFER;
  const bitmap = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    const py = top + BUFFER - j - 0.5;
    for (let i = 0; i < w; i++) {
      const px = left - BUFFER + i + 0.5;
      let best = Infinity, wind = 0;
      for (const [x0, y0, x1, y1] of segs) {
        const dx = x1 - x0, dy = y1 - y0;
        let t = ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - px, ey = y0 + t * dy - py;
        const d = ex * ex + ey * ey;
        if (d < best) best = d;
        // non-zero winding rule
        if (y0 <= py) { if (y1 > py && dx * (py - y0) - (px - x0) * dy > 0) wind++; }
        else if (y1 <= py && dx * (py - y0) - (px - x0) * dy < 0) wind--;
      }
      let d = Math.sqrt(best);
      if (wind !== 0) d = -d;
      bitmap[j * w + i] = Math.max(0, Math.min(255, Math.round(255 - 255 * (d / RADIUS + CUTOFF))));
    }
  }
  return { width, height, left, top: top - ascender, advance, bitmap };
}

function writeRange(name, start, glyphs) {
  const pbf = new Pbf();
  pbf.writeMessage(1, (_, p) => {
    p.writeStringField(1, name);
    p.writeStringField(2, `${start}-${start + 255}`);
    for (const g of glyphs) {
      p.writeMessage(3, (g, p) => {
        p.writeVarintField(1, g.id);
        p.writeBytesField(2, g.bitmap);
        p.writeVarintField(3, g.width);
        p.writeVarintField(4, g.height);
        p.writeSVarintField(5, g.left);
        p.writeSVarintField(6, g.top);
        p.writeVarintField(7, g.advance);
      }, g);
    }
  }, null);
  return Buffer.from(pbf.finish());
}

const has = (font, cp) => font.charToGlyphIndex(String.fromCodePoint(cp)) > 0;
const count = (font, a, b, pred = () => true) => { let n = 0; for (let cp = a; cp <= b; cp++) if (has(font, cp) && pred(cp)) n++; return n; };
const emptyOutline = (font, cp) => has(font, cp) && font.charToGlyph(String.fromCodePoint(cp)).getPath(0, 0, SIZE).commands.length === 0;

const fallback = load(FALLBACK.file);
const report = [];

function buildStack(font, stack, fixedBaseline) {
  const dir = path.join(ROOT, 'docs/glyphs', stack);
  fs.mkdirSync(dir, { recursive: true });
  let total = 0, borrowed = 0, bytes = 0;
  for (const start of RANGES) {
    const glyphs = [];
    for (let cp = start; cp < start + 256; cp++) {
      // Control characters and the bidi and joiner marks have no picture.
      if (cp < 32 || (cp >= 127 && cp < 160) || (cp >= 0x200B && cp <= 0x200F) || (cp >= 0x202A && cp <= 0x202E)) continue;
      let src = font;
      if (!has(font, cp)) {
        if (start >= 1536 && start < 8192) continue;      // never borrow Arabic letters
        if (start >= 64256) continue;                      // nor presentation forms
        if (!has(fallback, cp)) continue;
        src = fallback; borrowed++;
      }
      glyphs.push({ id: cp, ...sdf(src, src.charToGlyph(String.fromCodePoint(cp)), fixedBaseline) }); total++;
    }
    const buf = writeRange(stack, start, glyphs);
    fs.writeFileSync(path.join(dir, `${start}-${start + 255}.pbf`), buf);
    bytes += buf.length;
  }
  console.log(`${stack}: ${total} glyphs (${borrowed} from ${FALLBACK.family}), ${(bytes / 1024).toFixed(0)} KB`);
  return { total, borrowed, bytes };
}

for (const f of FONTS) {
  const font = load(f.file);
  const stack = `${f.family} Regular`;
  const { total, borrowed, bytes } = buildStack(font, stack, true);
  const twoFaces = count(font, 0x41, 0x7A) === 0;
  if (twoFaces) buildStack(font, `${stack} Ascender`, false);
  const lamAlef = []; for (let cp = 0xFEF5; cp <= 0xFEFC; cp++) lamAlef.push(cp);
  report.push({
    id: f.id, family: f.family, file: f.file, glyph_stack: stack,
    arabic_letters_0621_064A: count(font, 0x0621, 0x064A, cp => cp < 0x063B || cp > 0x0640),
    arabic_letters_total: 36,
    presentation_forms_b_FE70_FEFC: count(font, 0xFE70, 0xFEFC),
    presentation_forms_b_total: 141,
    isolated_forms_missing: [0xFE8D, 0xFE8F, 0xFE95, 0xFEA9, 0xFEAD, 0xFEE1, 0xFEED].filter(cp => !has(font, cp)).length > 0,
    lam_alef_mapped: lamAlef.filter(cp => has(font, cp)).length,
    lam_alef_empty: lamAlef.filter(cp => emptyOutline(font, cp)).length,
    presentation_forms_a_FB50_FDFF: count(font, 0xFB50, 0xFDFF),
    basic_latin: count(font, 0x41, 0x7A),
    ascender_px_at_24: Math.round(font.ascender * SIZE / font.unitsPerEm),
    ascender_stack: twoFaces ? `${stack} Ascender` : null,
    glyphs_in_pbf: total, glyphs_borrowed_from_noto_sans: borrowed, pbf_bytes: bytes,
  });
}
fs.writeFileSync(path.join(ROOT, 'docs/data/fonts.json'), JSON.stringify(report, null, 1) + '\n');
