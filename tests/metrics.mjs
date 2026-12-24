// Measures on label pictures. A picture is reduced to an "ink mask": 1 where the text
// colour is, 0 elsewhere. Two masks are compared after sliding one over the other, so a
// label that sits a few pixels higher or lower still counts as the same label.

export class Mask {
  constructor(w, h, data) { this.w = w; this.h = h; this.data = data || new Uint8Array(w * h); }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.data[y * this.w + x] : 0; }
  count() { let n = 0; for (const v of this.data) n += v; return n; }
  bbox() {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.data[y * this.w + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  // The mask cut to its ink, with `pad` empty pixels around it.
  trim(pad = 0) {
    const b = this.bbox();
    if (!b) return new Mask(1, 1);
    const out = new Mask(b.w + 2 * pad, b.h + 2 * pad);
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) out.data[(y + pad) * out.w + x + pad] = this.data[(y + b.y0) * this.w + x + b.x0];
    return out;
  }
  dilate(r = 1) {
    const out = new Mask(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!this.data[y * this.w + x]) continue;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h) out.data[yy * this.w + xx] = 1;
      }
    }
    return out;
  }
  // Connected pieces of ink (8 neighbours), ignoring specks smaller than `min` pixels.
  parts(min = 4) {
    const seen = new Uint8Array(this.w * this.h); const stack = []; let n = 0;
    for (let i = 0; i < seen.length; i++) {
      if (!this.data[i] || seen[i]) continue;
      let size = 0; stack.push(i); seen[i] = 1;
      while (stack.length) {
        const p = stack.pop(); size++;
        const x = p % this.w, y = (p - x) / this.w;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
          const q = yy * this.w + xx;
          if (this.data[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
        }
      }
      if (size >= min) n++;
    }
    return n;
  }
}

// Ink mask of a rectangle of an RGBA picture: pixels darker than `dark` (0..255 luma).
export const DARK = 125;   // half way between the text colour and the background
export function inkMask(png, rect, dark = DARK) {
  const m = new Mask(rect.w, rect.h);
  for (let y = 0; y < rect.h; y++) for (let x = 0; x < rect.w; x++) {
    const i = ((y + rect.y) * png.width + x + rect.x) * 4;
    const luma = 0.299 * png.data[i] + 0.587 * png.data[i + 1] + 0.114 * png.data[i + 2];
    if (png.data[i + 3] > 127 && luma < dark) m.data[y * m.w + x] = 1;
  }
  return m;
}

// How alike two ink masks are. Both pictures are cut into their connected pieces of ink
// (a group of joined letters, a dot, a Latin letter). Each piece of one picture may slide a
// few pixels to find its place in the other picture, because map libraries round glyph
// advances and do not kern, so a correct label can be a few pixels wider or narrower than
// the browser's. A piece that has no place in the other picture, in any nearby position,
// is ink of the wrong shape or in the wrong place.
//   precision: share of the library's ink that has a place in the reference
//   recall:    share of the reference's ink that the library drew
export function pieces(mask, min = 1) {
  const seen = new Uint8Array(mask.w * mask.h); const out = []; const stack = [];
  for (let i = 0; i < seen.length; i++) {
    if (!mask.data[i] || seen[i]) continue;
    const px = []; stack.push(i); seen[i] = 1;
    while (stack.length) {
      const p = stack.pop(); px.push(p);
      const x = p % mask.w, y = (p - x) / mask.w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= mask.w || yy >= mask.h) continue;
        const q = yy * mask.w + xx;
        if (mask.data[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
      }
    }
    if (px.length >= min) out.push(px);
  }
  return out;
}

function placed(from, into, ox, oy, sx, sy) {
  // `into` is already dilated. (ox, oy): where from's origin sits in into's frame.
  let total = 0, hit = 0;
  for (const px of pieces(from)) {
    total += px.length;
    let best = 0;
    for (let dy = -sy; dy <= sy; dy++) for (let dx = -sx; dx <= sx; dx++) {
      let n = 0;
      for (const p of px) {
        const x = p % from.w + ox + dx, y = (p - p % from.w) / from.w + oy + dy;
        if (x >= 0 && y >= 0 && x < into.w && y < into.h && into.data[y * into.w + x]) n++;
      }
      if (n > best) { best = n; if (best === px.length) break; }
    }
    hit += best;
  }
  return total ? hit / total : 0;
}

export const SLIDE = { x: 6, y: 2, radius: 1 };
export const SLIDE_TALL = { x: 6, y: 12, radius: 1 };
export function likeness(a, b, opt = SLIDE) {
  const pad = Math.max(opt.x, opt.y) + opt.radius;
  const A = a.trim(pad), B = b.trim(pad);
  if (!A.count() || !B.count()) return { precision: 0, recall: 0, score: 0 };
  const Ad = A.dilate(opt.radius), Bd = B.dilate(opt.radius);
  const ox = Math.round((B.w - A.w) / 2), oy = Math.round((B.h - A.h) / 2);   // A's origin in B's frame
  const precision = placed(A, Bd, ox, oy, opt.x, opt.y);
  const recall = placed(B, Ad, -ox, -oy, opt.x, opt.y);
  return { precision, recall, score: precision + recall ? 2 * precision * recall / (precision + recall) : 0 };
}

// The verdict on one label. `map` is what the library drew, `ref` what the browser's own
// text engine draws for the same string in the same font (the best of the allowed line
// breaks). The limits are explained in METHOD.md.
//   ok      the label is the reference, give or take the sliding above
//   cut     the right letters in the right places, but joined letters are split apart
//   ltr     the right letters, but the line is laid out left to right: a label that starts
//           in Arabic does not start at the right
//   shifted the right letters, but parts of the label sit at different heights
//   flaw    nearly the reference: one or two letters differ (another font, a lost ligature)
//   gaps    what is drawn is right, but part of the label is not drawn
//   wrong   letters of the wrong shape or in the wrong order
//   blank   nothing, or next to nothing, is drawn
export const VERDICTS = ['ok', 'cut', 'ltr', 'shifted', 'flaw', 'gaps', 'wrong', 'blank'];
export const LIMITS = { blank: 0.25, same: 0.99, near: 0.9, extraParts: 2, extraShare: 0.15, shifted: 0.93, shiftGain: 0.05 };
const both = (p, r, limit) => p !== undefined && p >= limit && r >= limit;
const more = (a, b) => a - b >= LIMITS.extraParts && a - b >= LIMITS.extraShare * b;
export function verdict(m) {
  if (m.ink < LIMITS.blank) return 'blank';
  // Split apart: more pieces of ink than the same label drawn by the same library without
  // a halo. Without a halo there is nothing of the library's own to compare with, so the
  // browser's text is the measure, and faint ink counts too: a hairline that only got
  // paler is not a cut.
  const split = m.parts_plain !== undefined ? m.parts_map - m.parts_plain >= LIMITS.extraParts
    : more(m.parts_map, m.parts_ref) && (m.soft_map === undefined || more(m.soft_map, m.soft_ref));
  if (both(m.precision, m.recall, LIMITS.same)) return split ? 'cut' : 'ok';
  if (both(m.ltr_precision, m.ltr_recall, LIMITS.same)) return 'ltr';
  // Shifted: the label falls into place once its pieces may slide up or down by a third of
  // a line, and not before.
  if (both(m.loose_precision, m.loose_recall, LIMITS.shifted) && !split &&
    Math.min(m.loose_precision, m.loose_recall) - Math.min(m.precision, m.recall) >= LIMITS.shiftGain) return 'shifted';
  if (both(m.precision, m.recall, LIMITS.near)) return split ? 'cut' : 'flaw';
  if (m.precision >= LIMITS.near && !split) return 'gaps';
  return 'wrong';
}

// Count the reference's pieces at the boldness of the library's drawing: a library that
// draws thinner strokes than the browser would otherwise seem to have more pieces.
const DARKS = [215, 200, 185, 170, 155, 140, 125, 110, 95, 80, 65, 50];
function partsAtSameWeight(ref, ink) {
  let best = null;
  for (const dark of DARKS) {
    const m = ref.at(dark); const d = Math.abs(m.count() - ink);
    if (!best || d < best.d) best = { d, m };
  }
  return best.m.parts();
}

const round = (x) => Number(x.toFixed(3));
function closest(map, refs, opt) {
  let best = null;
  for (const ref of refs) {
    const l = likeness(map, ref.mask, opt);
    if (!best || l.score > best.l.score) best = { l, ref };
  }
  return best;
}

// `soft`: the same label with faint ink counted as ink (see SOFT). `ltrRefs`: the same
// string set by the browser with a left-to-right base direction, for labels that mix
// Arabic and Latin letters. `plain`: the same label drawn by the same library with no
// halo, as { at(dark) -> Mask }.
export const SOFT = 185;
export function measure(map, refs, soft = null, ltrRefs = null, plain = null) {
  const inkMap = map.count();
  if (!inkMap) return { precision: 0, recall: 0, parts_map: 0, parts_ref: refs[0].mask.parts(), ink: 0, lines: refs[0].lines.length, verdict: 'blank', ref: refs[0] };
  const best = closest(map, refs);
  const m = {
    precision: round(best.l.precision), recall: round(best.l.recall),
    parts_map: map.parts(), parts_ref: best.ref.at ? partsAtSameWeight(best.ref, inkMap) : best.ref.mask.parts(),
    ink: Number((inkMap / Math.max(1, best.ref.mask.count())).toFixed(2)),
    lines: best.ref.lines.length,
  };
  if (plain) m.parts_plain = partsAtSameWeight(plain, inkMap);
  else if (soft && best.ref.at && more(m.parts_map, m.parts_ref)) {
    m.soft_map = soft.parts(); m.soft_ref = partsAtSameWeight(best.ref, soft.count());
  }
  if (!both(m.precision, m.recall, LIMITS.same)) {
    if (ltrRefs && ltrRefs.length) {
      const l = closest(map, ltrRefs).l;
      m.ltr_precision = round(l.precision); m.ltr_recall = round(l.recall);
    }
    const loose = likeness(map, best.ref.mask, SLIDE_TALL);
    m.loose_precision = round(loose.precision); m.loose_recall = round(loose.recall);
  }
  m.verdict = verdict(m);
  return { ...m, ref: best.ref };
}
