// Checks that need no browser: the glyph files, the labels, the layout maths, the measures
// and the stored results. Run by `npm test` before the pictures are drawn.
//   node tests/unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import Pbf from 'pbf';
import crypto from 'node:crypto';
import { FALLBACK, FONTS, RANGES, TWO_FACE } from '../docs/js/fonts.js';
import { LIBS, abilities, baseDirection, configId, geometry, labelText, lineSplits, normalise, parseConfig, pluginVersion, toQuery, unproject, VIEW } from '../docs/js/layout.js';
import { Mask, likeness, verdict, LIMITS, VERDICTS } from './metrics.mjs';
import { matrix } from './matrix.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n  ${e.message}`); process.exitCode = 1; } };
const read = (p) => fs.readFileSync(path.join(ROOT, p));

function readGlyphs(buf) {
  const glyphs = [];
  let name = '', range = '';
  new Pbf(buf).readFields((tag, _, pbf) => {
    if (tag === 1) pbf.readMessage((t, __, p) => {
      if (t === 1) name = p.readString();
      else if (t === 2) range = p.readString();
      else if (t === 3) glyphs.push(p.readMessage((f, g, q) => {
        if (f === 1) g.id = q.readVarint(); else if (f === 2) g.bitmap = q.readBytes();
        else if (f === 3) g.width = q.readVarint(); else if (f === 4) g.height = q.readVarint();
        else if (f === 5) g.left = q.readSVarint(); else if (f === 6) g.top = q.readSVarint();
        else if (f === 7) g.advance = q.readVarint();
      }, {}));
    });
  });
  return { name, range, glyphs };
}

// ------------------------------------------------------------------ data
const labels = JSON.parse(read('docs/data/labels.json')).labels;
const fonts = JSON.parse(read('docs/data/fonts.json'));

test('twelve labels, each with Arabic and English', () => {
  assert.equal(labels.length, 12);
  for (const l of labels) {
    assert.match(l.ar, /^[\u0600-\u06FF0-9 \-]+$/, `${l.slug}: Arabic name has unexpected characters`);
    assert.match(l.en, /^[A-Za-z0-9 ()\-]+$/, `${l.slug}: English name has unexpected characters`);
    assert.ok(l.tests.length > 10);
  }
  assert.equal(new Set(labels.map(l => l.slug)).size, 12);
});

test('the labels cover the cases the guide talks about', () => {
  const all = labels.map(l => l.ar).join('|');
  assert.ok(/لا/.test(all), 'lam-alef'); assert.ok(/لأ/.test(all), 'lam with alef-hamza');
  assert.ok(/[0-9]/.test(all), 'a digit'); assert.ok(/-/.test(all), 'a hyphen'); assert.ok(/ة/.test(all), 'teh marbuta');
});

test('every font file is there and is listed in fonts.json', () => {
  assert.equal(fonts.length, FONTS.length);
  for (const f of FONTS) {
    assert.ok(read(`docs/fonts/${f.file}`).length > 20000, f.file);
    assert.ok(fonts.find(r => r.id === f.id && r.family === f.family), f.id);
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'docs/fonts/LICENSES.md')));
});

test('glyph files parse and hold what a label needs', () => {
  for (const f of FONTS) {
    const stacks = [`${f.family} Regular`, ...(TWO_FACE.includes(f.id) ? [`${f.family} Regular Ascender`] : [])];
    for (const stack of stacks) {
      const got = new Map();
      for (const start of RANGES) {
        const file = `docs/glyphs/${stack}/${start}-${start + 255}.pbf`;
        const { name, range, glyphs } = readGlyphs(read(file));
        assert.equal(name, stack); assert.equal(range, `${start}-${start + 255}`);
        for (const g of glyphs) {
          assert.ok(g.id >= start && g.id < start + 256, `${file}: glyph ${g.id} out of range`);
          assert.equal(g.bitmap.length, (g.width + 6) * (g.height + 6), `${file}: glyph ${g.id} bitmap size`);
          got.set(g.id, g);
        }
      }
      for (const ch of 'ابتثجحخدذرزسشصضطظعغفقكلمنهويءةى') assert.ok(got.has(ch.codePointAt(0)), `${stack}: Arabic letter ${ch}`);
      for (const ch of 'AZaz09 -()') assert.ok(got.has(ch.codePointAt(0)), `${stack}: Latin ${ch}`);
      const alef = got.get(0x0627);
      assert.ok(alef.height >= 14 && alef.height <= 24 && alef.advance >= 4 && alef.advance <= 12, `${stack}: alef has a believable size`);
      const edge = Math.max(...alef.bitmap), field = new Set(alef.bitmap);
      assert.ok(edge > 200 && field.size > 20, `${stack}: alef is a distance field, not a flat bitmap`);
    }
  }
});

test('presentation form counts in fonts.json match the glyph files', () => {
  for (const r of fonts) {
    const { glyphs } = readGlyphs(read(`docs/glyphs/${r.glyph_stack}/65024-65279.pbf`));
    const n = glyphs.filter(g => g.id >= 0xFE70 && g.id <= 0xFEFC).length;
    assert.equal(n, r.presentation_forms_b_FE70_FEFC, r.family);
  }
  const by = Object.fromEntries(fonts.map(r => [r.id, r.presentation_forms_b_FE70_FEFC]));
  assert.equal(by['noto-sans-arabic'], 140); assert.equal(by.cairo, 89); assert.equal(by['readex-pro'], 0);
});

test('the two baseline builds differ only in the glyph tops, by the font ascender', () => {
  for (const id of TWO_FACE) {
    const f = fonts.find(r => r.id === id);
    const a = readGlyphs(read(`docs/glyphs/${f.glyph_stack}/1536-1791.pbf`)).glyphs;
    const b = readGlyphs(read(`docs/glyphs/${f.ascender_stack}/1536-1791.pbf`)).glyphs;
    assert.equal(a.length, b.length);
    a.forEach((g, i) => {
      assert.equal(g.advance, b[i].advance); assert.equal(g.left, b[i].left);
      if (g.width) assert.equal(g.top - b[i].top, f.ascender_px_at_24 - 25, `${id} glyph ${g.id}`);
    });
  }
  const sans = fonts.find(r => r.id === 'noto-sans-arabic');
  assert.ok(sans.ascender_px_at_24 > 28, 'Noto Sans Arabic: the ascender is well above the 25 px line, so the two builds differ visibly');
});

// ------------------------------------------------------------------ layout
test('config round trip and names', () => {
  const c = parseConfig('?v=5.23.0&halo=1.01&wrap=7&text=inline');
  assert.equal(c.rtl, 'plugin'); assert.equal(c.halo, 1.01);
  assert.deepEqual(parseConfig(`?${toQuery(c)}`), c);
  assert.equal(normalise({ lib: 'maplibre-gl', v: '6.9.0' }).rtl, 'none');
  assert.equal(normalise({ lib: 'leaflet', v: '1.9.4', delivery: 'glyphs' }).delivery, 'local');
  assert.equal(configId(c), 'maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo1.01_wrap7_inline');
});

test('the plugin version: the usual one stays out of names, another one is named', () => {
  const usual = normalise({ lib: 'maplibre-gl', v: '5.23.0', plugin: '0.3.0' });
  assert.equal(usual.plugin, 'auto'); assert.equal(pluginVersion(usual), '0.3.0');
  assert.equal(pluginVersion(normalise({ lib: 'mapbox-gl', v: '1.13.3' })), '0.2.3');
  assert.equal(pluginVersion(normalise({ lib: 'maplibre-gl', v: '6.23.1' })), null);
  const c = parseConfig('?v=5.23.0&plugin=1.0.0&halo=2');
  assert.equal(pluginVersion(c), '1.0.0'); assert.deepEqual(parseConfig(`?${toQuery(c)}`), c);
  assert.equal(configId(c), 'maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar');
  assert.equal(parseConfig('?v=5.23.0&plugin=9.9.9').plugin, 'auto');
});

test('abilities follow the release history', () => {
  assert.equal(abilities('maplibre-gl', '6.8.0').builtInShaping, false);
  assert.equal(abilities('maplibre-gl', '6.9.0').builtInShaping, true);
  assert.equal(abilities('maplibre-gl', '6.6.0').fontFaces, false);
  assert.equal(abilities('maplibre-gl', '6.7.0').fontFaces, true);
  assert.equal(abilities('maplibre-gl', '5.10.0').local, false);
  assert.equal(abilities('maplibre-gl', '5.11.0').local, true);
});

test('geometry keeps every label in its own cell', () => {
  for (const q of ['', '?wrap=7', '?text=lines', '?text=inline', '?text=inline&wrap=9', '?w=360&size=22']) {
    const c = parseConfig(q), g = geometry(c, 12);
    assert.equal(g.cells.length, 12);
    assert.ok(g.W <= c.w && g.H === g.rows * g.cellH);
    for (const cell of g.cells) assert.ok(cell.cx > cell.x && cell.cx < cell.x + cell.w && cell.cy > cell.y && cell.cy < cell.y + cell.h);
  }
});

test('the stage centre is the map centre, and pixels map to degrees the right way round', () => {
  assert.deepEqual(unproject(450, 210, 900, 420), VIEW.center);
  const [lngE, latN] = unproject(460, 200, 900, 420);
  assert.ok(lngE > VIEW.center[0] && latN > VIEW.center[1]);
  // 512 px tiles at zoom 10: one pixel is 360 / (512 * 1024) degrees of longitude
  assert.ok(Math.abs((lngE - VIEW.center[0]) - 10 * 360 / (512 * 1024)) < 1e-5);
});

test('text variants and base direction', () => {
  const l = labels.find(x => x.slug === 'madinat-hind-4');
  assert.equal(labelText(l, { text: 'ar' }), 'مدينة هند 4');
  assert.equal(labelText(l, { text: 'lines' }), 'مدينة هند 4\nMadinat Hind 4');
  assert.equal(labelText(l, { text: 'inline' }), 'مدينة هند 4 (Madinat Hind 4)');
  assert.equal(baseDirection('مدينة هند 4'), 'rtl'); assert.equal(baseDirection('Madinat Hind 4'), 'ltr');
  assert.equal(baseDirection('4 مدينة'), 'rtl'); assert.equal(baseDirection('(Deira) ديرة'), 'ltr');
});

test('line splits keep word order and respect the limit', () => {
  assert.deepEqual(lineSplits('a b c', 2), [['a', 'b c'], ['a b', 'c'], ['a b c']]);
  assert.equal(lineSplits('a b c d', 4).length, 8);
  assert.deepEqual(lineSplits('x y\nz', 2), [['x y', 'z']]);
  for (const s of lineSplits('a b c d e', 3)) assert.equal(s.join(' '), 'a b c d e');
});

// ------------------------------------------------------------------ measures
const draw = (w, h, rects) => { const m = new Mask(w, h); for (const [x, y, rw, rh] of rects) for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) m.data[j * w + i] = 1; return m; };

test('likeness: same ink, moved a little, is the same label', () => {
  const a = draw(120, 40, [[10, 10, 30, 8], [50, 8, 6, 20], [70, 12, 25, 6]]);
  const b = draw(120, 40, [[12, 11, 30, 8], [53, 9, 6, 20], [75, 13, 25, 6]]);
  const l = likeness(a, b);
  assert.ok(l.precision > 0.97 && l.recall > 0.97, JSON.stringify(l));
});

test('likeness: letters in another order are not the same label', () => {
  const a = draw(160, 40, [[10, 10, 40, 6], [70, 5, 5, 28], [100, 20, 30, 12]]);
  const b = draw(160, 40, [[10, 20, 30, 12], [60, 5, 5, 28], [90, 10, 40, 6]]);
  const l = likeness(a, b);
  assert.ok(l.precision < 0.8 || l.recall < 0.8, JSON.stringify(l));
});

test('likeness: a missing piece lowers recall, not precision', () => {
  const full = draw(120, 40, [[10, 10, 30, 8], [50, 8, 6, 20], [70, 12, 25, 6]]);
  const part = draw(120, 40, [[10, 10, 30, 8], [50, 8, 6, 20]]);
  const l = likeness(part, full);
  assert.ok(l.precision < 1.01 && l.recall < 0.75, JSON.stringify(l));
});

test('pieces: a one-pixel cut through a stroke makes one more piece', () => {
  const whole = draw(60, 20, [[5, 8, 50, 4]]);
  const cutM = draw(60, 20, [[5, 8, 24, 4], [31, 8, 24, 4]]);
  assert.equal(whole.parts(), 1); assert.equal(cutM.parts(), 2);
});

test('verdict rules', () => {
  const base = { precision: 1, recall: 1, parts_map: 10, parts_ref: 10, ink: 0.9 };
  assert.equal(verdict(base), 'ok');
  assert.equal(verdict({ ...base, parts_map: 11 }), 'ok');
  // no halo: split against the reference, unless faint ink joins the pieces again
  assert.equal(verdict({ ...base, parts_map: 14 }), 'cut');
  assert.equal(verdict({ ...base, parts_map: 14, soft_map: 14, soft_ref: 10 }), 'cut');
  assert.equal(verdict({ ...base, parts_map: 14, soft_map: 10, soft_ref: 10 }), 'ok');
  // with a halo: split against the same label without a halo, whatever the reference says
  assert.equal(verdict({ ...base, parts_map: 14, parts_plain: 14 }), 'ok');
  assert.equal(verdict({ ...base, parts_map: 12, parts_ref: 12, parts_plain: 10 }), 'cut');
  assert.equal(verdict({ ...base, precision: 0.97, recall: 0.95 }), 'flaw');
  assert.equal(verdict({ ...base, recall: 0.6 }), 'gaps');
  assert.equal(verdict({ ...base, precision: 0.5, recall: 0.6 }), 'wrong');
  assert.equal(verdict({ ...base, precision: 0.7, recall: 0.7, ltr_precision: 1, ltr_recall: 0.995 }), 'ltr');
  assert.equal(verdict({ ...base, precision: 0.7, recall: 0.7, loose_precision: 0.98, loose_recall: 0.97 }), 'shifted');
  // sliding up and down must help, or it is not a shift
  assert.equal(verdict({ ...base, precision: 0.96, recall: 0.95, loose_precision: 0.97, loose_recall: 0.96 }), 'flaw');
  assert.equal(verdict({ ...base, ink: 0.1 }), 'blank');
  assert.ok(LIMITS.near < LIMITS.same && LIMITS.same < 1);
  for (const v of ['ok', 'cut', 'ltr', 'shifted', 'flaw', 'gaps', 'wrong', 'blank']) assert.ok(VERDICTS.includes(v));
});

test('the checksums in SOURCES.md are those of the font files', () => {
  const sources = fs.readFileSync(path.join(ROOT, 'SOURCES.md'), 'utf8');
  for (const f of [...FONTS, FALLBACK]) {
    const sum = crypto.createHash('sha256').update(read(`docs/fonts/${f.file}`)).digest('hex');
    assert.ok(sources.includes(`\`${f.file}\``) && sources.includes(sum), `${f.file}: ${sum}`);
  }
});

// ------------------------------------------------------------------ matrix and stored results
test('the matrix names every sheet once and only uses known versions and fonts', () => {
  const m = matrix();
  assert.equal(new Set(m.map(s => s.id)).size, m.length);
  for (const s of m) {
    assert.ok(LIBS[s.cfg.lib].versions.includes(s.cfg.v), s.id);
    assert.ok(FONTS.some(f => f.id === s.cfg.font), s.id);
  }
});

test('stored results cover the matrix, and every drawn sheet has its picture', () => {
  const file = path.join(ROOT, 'docs/results/results.json');
  if (!fs.existsSync(file)) { console.log('  (no stored results yet)'); return; }
  const stored = JSON.parse(fs.readFileSync(file, 'utf8')).sheets;
  const ids = new Set(stored.map(s => s.id));
  for (const s of matrix()) assert.ok(ids.has(s.id), `no stored result for ${s.id}`);
  for (const s of stored) {
    if (s.status !== 'drawn') continue;
    assert.equal(s.labels.length, 12, s.id);
    assert.ok(fs.existsSync(path.join(ROOT, 'docs/results/shots', `${s.id}.png`)), `no picture for ${s.id}`);
    for (const l of s.labels) assert.equal(l.verdict, verdict(l), `${s.id} ${l.slug}: stored verdict does not follow from the stored measures`);
  }
});

test('the plugin table of the guide says what the stored sheets say', () => {
  const guide = fs.readFileSync(path.join(ROOT, 'GUIDE.md'), 'utf8').split('### Which version of the plugin')[1].split('\n## ')[0];
  const stored = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/results/results.json'), 'utf8')).sheets;
  const rows = guide.split('\n').filter(l => /^\| Map(Libre|box) GL JS \d/.test(l)).map(l => l.split('|').slice(1, -1).map(x => x.trim()));
  assert.equal(rows.length, 6);
  for (const [name, ...cells] of rows) {
    const lib = name.startsWith('Mapbox') ? 'mapbox-gl' : 'maplibre-gl', v = name.split(' ').pop();
    ['0.2.3', '0.3.0', '0.4.0', '1.0.0'].forEach((plugin, i) => {
      const s = stored.find(x => x.id === configId({ lib, v, rtl: 'plugin', plugin, halo: 2 }));
      assert.equal(s.counts[s.verdict], 12, s.id);
      assert.equal(cells[i].replaceAll('*', ''), s.verdict + (s.library_errors ? ', error reported' : ''), `${name}, plugin ${plugin}`);
    });
  }
});

test('the counts in the texts are those of the stored results', () => {
  const sheets = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/results/results.json'), 'utf8')).sheets;
  const drawn = sheets.filter(s => s.status === 'drawn'), ok = drawn.filter(s => s.verdict === 'ok').length;
  const text = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\s+/g, ' ');
  assert.ok(text('README.md').includes(`${sheets.length} sheets of twelve names, each with its picture. ${ok} are right in every name, ${drawn.length - ok} are not`));
  const linux = JSON.parse(text('tests/verdicts-linux.json'));
  const labels = Object.values(linux).reduce((n, x) => n + Object.keys(x).length, 0);
  assert.ok(text('METHOD.md').includes(`${labels} labels on ${Object.keys(linux).length} of the ${sheets.length} sheets`));
  for (const id of Object.keys(linux)) assert.ok(sheets.some(s => s.id === id), id);
});

console.log(process.exitCode ? 'unit checks FAILED' : `${passed} unit checks passed`);
