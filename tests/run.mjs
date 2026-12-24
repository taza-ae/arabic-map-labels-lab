// Draws every sheet of the matrix, measures every label and
//   by default  compares the verdicts with docs/results/results.json and the pictures with
//               docs/results/shots/, and fails on any difference (the regression check);
//   --update    rewrites the results and the pictures.
//   --only=<text>  limits the run to the group called <text>, or to sheets whose id contains it.
//   --shard=2/3    checks only the second third of the sheets, so that several runs can
//                  share the work (not with --update).
//
//   node tests/run.mjs [--update] [--only=halo] [--shard=1/3]
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { open, close, shoot, judge, ROOT } from './harness.mjs';
import { matrix } from './matrix.mjs';
import { configId, geometry, pickLabels, pluginVersion } from '../docs/js/layout.js';
import { inkMask, likeness } from './metrics.mjs';

const args = process.argv.slice(2);
const update = args.includes('--update');
const only = (args.find(a => a.startsWith('--only=')) || '').slice(7);
const shard = (args.find(a => a.startsWith('--shard=')) || '').slice(8);
const [part, parts] = shard ? shard.split('/').map(Number) : [1, 1];
if (!(part >= 1 && part <= parts)) { console.error('--shard wants a part and a total, such as 1/3'); process.exit(2); }
if (shard && update) { console.error('--shard is for checking only'); process.exit(2); }
const RESULTS = path.join(ROOT, 'docs/results/results.json');
const SHOTS = path.join(ROOT, 'docs/results/shots');
const OUT = path.join(ROOT, 'test-output', shard ? `part-${part}` : '');
const SAME_PICTURE = 0.95;      // per label, against the stored picture
const WORKERS = Number(process.env.LAB_WORKERS || 3);

// Every id contains the word "halo", so the name of a group means that group and nothing else.
const byGroup = matrix().some(s => s.group === only);
const sheets = matrix().filter(s => !only || (byGroup ? s.group === only : s.id.includes(only)))
  .filter((_, i, all) => Math.floor(i * parts / all.length) + 1 === part);
const stored = fs.existsSync(RESULTS) ? JSON.parse(fs.readFileSync(RESULTS, 'utf8')) : { sheets: [] };
// The stored verdicts were measured on macOS. The browser's own text, which every label is
// compared with, is drawn a little differently on Linux; the labels that get another
// verdict there are listed one by one, and any other difference fails.
const onLinux = process.platform === 'linux' ? JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/verdicts-linux.json'), 'utf8')) : {};
const before = new Map(stored.sheets.map(s => [s.id, s]));

function summarise(labels) {
  const counts = {};
  for (const l of labels) counts[l.verdict] = (counts[l.verdict] || 0) + 1;
  const bad = Object.entries(counts).filter(([k]) => k !== 'ok').sort((a, b) => b[1] - a[1]);
  return { verdict: bad.length ? bad[0][0] : 'ok', counts };
}

// Every picture is taken once: a sheet with no halo is also the "plain" twin of the
// sheets that differ from it only by their halo.
const shots = new Map();
function shotOf(lab, cfg, fresh = false) {
  const id = configId(cfg);
  if (fresh || !shots.has(id)) shots.set(id, shoot(lab, cfg));
  return shots.get(id);
}

async function run(lab, sheet, fresh = false) {
  const shot = await shotOf(lab, sheet.cfg, fresh);
  const plain = sheet.cfg.halo > 0 ? await shotOf(lab, { ...sheet.cfg, halo: 0 }) : null;
  const { lib, v, font, delivery, rtl, halo, wrap, text, dir } = shot.cfg;
  const rec = { id: sheet.id, group: sheet.group, cfg: { lib, v, font, delivery, rtl, ...(rtl === 'plugin' ? { plugin: pluginVersion(shot.cfg) } : {}), halo, wrap, text, dir } };
  if (shot.error) return { rec: { ...rec, status: 'error', note: shot.error }, png: null };
  if (shot.unsupported) return { rec: { ...rec, status: 'unsupported', note: shot.unsupported }, png: null };
  const labels = await judge(lab, shot.cfg, shot.png, null, plain && plain.png);
  return { rec: { ...rec, status: 'drawn', ...summarise(labels), labels, ...(shot.errors.length ? { library_errors: [...new Set(shot.errors)].slice(0, 3) } : {}) }, png: shot.png };
}

// Is the new picture the stored picture? Compared label by label, as ink, so that a
// one-pixel difference in anti-aliasing between two machines is not a failure.
function samePicture(cfg, a, b) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return [`picture size ${A.width}x${A.height}, stored ${B.width}x${B.height}`];
  const labels = pickLabels(lab.labels, cfg), geo = geometry(cfg, labels.length), out = [];
  labels.forEach((l, i) => {
    const c = geo.cells[i], rect = { x: c.x, y: c.y, w: Math.min(c.w, A.width - c.x), h: Math.min(c.h, A.height - c.y) };
    const ma = inkMask(A, rect), mb = inkMask(B, rect);
    if (!ma.count() && !mb.count()) return;
    const s = likeness(ma, mb, { x: 2, y: 2, radius: 1 }).score;
    if (s < SAME_PICTURE) out.push(`${l.slug}: picture differs from the stored one (likeness ${s.toFixed(3)})`);
  });
  return out;
}

// A label that sits on a limit can change its verdict from one machine to the next while
// its picture and its measures stay where they were. That is reported, not failed.
const DRIFT = { share: 0.015, parts: 1 };
const drift = [];
function sameMeasures(o, l) {
  return Math.abs(o.precision - l.precision) <= DRIFT.share && Math.abs(o.recall - l.recall) <= DRIFT.share &&
    Math.abs(o.parts_map - l.parts_map) <= DRIFT.parts && Math.abs((o.parts_plain || 0) - (l.parts_plain || 0)) <= DRIFT.parts;
}

function compare(rec, png) {
  const old = before.get(rec.id);
  if (!old) return ['no stored result for this sheet: run with --update'];
  const out = [];
  if (old.status !== rec.status) out.push(`status ${rec.status}, stored ${old.status}${rec.note ? ` (${rec.note})` : ''}`);
  if (rec.status !== 'drawn' || old.status !== 'drawn') return out;
  rec.labels.forEach((l, i) => {
    const o = old.labels[i];
    const known = (onLinux[rec.id] || {})[l.slug];
    if (known) { if (known !== l.verdict) out.push(`${l.slug}: verdict ${l.verdict}, on Linux ${known} is expected`); return; }
    if (o && o.verdict !== l.verdict && sameMeasures(o, l)) { drift.push(`${rec.id} ${l.slug}: ${o.verdict} -> ${l.verdict}`); return; }
    if (!o || o.verdict !== l.verdict) out.push(`${l.slug}: verdict ${l.verdict}, stored ${o ? o.verdict : 'none'} (precision ${l.precision}, recall ${l.recall}, pieces ${l.parts_map}:${l.parts_ref})`);
  });
  const file = path.join(SHOTS, `${rec.id}.png`);
  if (!fs.existsSync(file)) out.push('no stored picture');
  else out.push(...samePicture(rec.cfg, png, fs.readFileSync(file)));
  return out;
}

// The stage is drawn in greys only, so a greyscale file holds the same picture in a
// third of the bytes.
const grey = (buffer) => PNG.sync.write(PNG.sync.read(buffer), { colorType: 0, inputHasAlpha: true, deflateLevel: 9 });

const lab = await open();
const done = [];
const failures = [];
let next = 0;
const started = Date.now();
async function worker() {
  while (next < sheets.length) {
    const sheet = sheets[next++];
    let res = await run(lab, sheet);
    if (!update) {
      let diff = compare(res.rec, res.png);
      if (diff.length) { res = await run(lab, sheet, true); diff = compare(res.rec, res.png); }    // one retry
      if (diff.length) {
        failures.push({ id: sheet.id, diff });
        fs.mkdirSync(OUT, { recursive: true });
        if (res.png) fs.writeFileSync(path.join(OUT, `${sheet.id}.png`), res.png);
      }
    } else if (res.png) {
      fs.mkdirSync(SHOTS, { recursive: true });
      const file = path.join(SHOTS, `${sheet.id}.png`);
      // Keep the stored picture when the new one is the same label for label: no churn in git.
      if (!fs.existsSync(file) || samePicture(res.rec.cfg, res.png, fs.readFileSync(file)).length) fs.writeFileSync(file, grey(res.png));
    }
    done.push(res.rec);
    const r = res.rec;
    console.log(`${String(done.length).padStart(3)}/${sheets.length} ${r.status === 'drawn' ? r.verdict.padEnd(7) : r.status.padEnd(7)} ${r.id}`);
  }
}
await Promise.all(Array.from({ length: WORKERS }, worker));
const version = lab.browser.version();
await close(lab);

const order = new Map(sheets.map((s, i) => [s.id, i]));
done.sort((a, b) => order.get(a.id) - order.get(b.id));
if (update) {
  let all = done;
  if (only) { const fresh = new Map(done.map(d => [d.id, d])); all = matrix().map(s => fresh.get(s.id) || before.get(s.id)).filter(Boolean); }
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/playwright/package.json'), 'utf8'));
  fs.mkdirSync(path.dirname(RESULTS), { recursive: true });
  fs.writeFileSync(RESULTS, JSON.stringify({
    made_with: { browser: `Chromium ${version} (headless, software WebGL)`, playwright: pkg.version, device_pixel_ratio: 1, text_size_px: 30 },
    sheets: all,
  }, null, 1) + '\n');
  const keep = new Set(all.map(s => `${s.id}.png`));
  if (!only && fs.existsSync(SHOTS)) for (const f of fs.readdirSync(SHOTS)) if (!keep.has(f)) fs.unlinkSync(path.join(SHOTS, f));
  console.log(`\n${all.length} sheets written to docs/results in ${Math.round((Date.now() - started) / 1000)} s`);
} else {
  if (fs.existsSync(OUT) && !failures.length) fs.rmSync(OUT, { recursive: true });
  if (failures.length) {
    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(failures, null, 1));
    console.error(`\n${failures.length} of ${sheets.length} sheets differ from the stored results:`);
    for (const f of failures) console.error(`  ${f.id}\n    ${f.diff.join('\n    ')}`);
    console.error('\nThe new pictures are in test-output/. If the change is right, run: node tests/run.mjs --update');
    process.exit(1);
  }
  if (drift.length) console.log(`\n${drift.length} label(s) sit on a limit and changed verdict with unchanged measures (not a failure):\n  ${drift.join('\n  ')}`);
  console.log(`\n${sheets.length} sheets drawn, every verdict and picture matches the stored results (${Math.round((Date.now() - started) / 1000)} s)`);
}
