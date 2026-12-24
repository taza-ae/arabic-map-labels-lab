// Do the versions of the right-to-left text plugin shape and order a name the same way?
// Every version in PLUGIN is loaded in a browser the way it is meant to be loaded, and its two
// functions are given the twelve names in four forms, unbroken and broken into lines.
//
//   node tests/plugin.mjs
import { open, close } from './harness.mjs';
import { CDN, PLUGIN } from '../docs/js/layout.js';

const lab = await open();
const page = await lab.context.newPage();
await page.goto(`${lab.base}cell.html?lib=browser&labels=none`);
const { checks, differ } = await page.evaluate(async ({ labels, urls }) => {
  const plugins = {};
  for (const [v, url] of Object.entries(urls)) {
    plugins[v] = v.startsWith('1.') ? await import(url) : await new Promise((ok, fail) => {
      window.registerRTLTextPlugin = ok;
      const s = document.createElement('script');
      s.src = url; s.onerror = () => fail(new Error(`could not load ${url}`));
      document.head.append(s);
    });
  }
  const texts = labels.flatMap(l => [l.ar, `${l.ar}\n${l.en}`, `${l.ar} (${l.en})`, `${l.en} (${l.ar})`]);
  let checks = 0;
  const differ = [];
  for (const t of texts) {
    const spaces = [...t].flatMap((c, i) => (c === ' ' ? [i + 1] : []));
    for (const breaks of [[], spaces.slice(0, 1), spaces.slice(0, 3)]) {
      const out = Object.entries(plugins).map(([v, p]) => {
        const shaped = p.applyArabicShaping(t);
        return [v, JSON.stringify([shaped, p.processBidirectionalText(shaped, breaks)])];
      });
      checks++;
      for (const [v, o] of out) if (o !== out[0][1]) differ.push(`${v} and ${out[0][0]}: ${t} [${breaks}]`);
    }
  }
  return { checks, differ };
}, { labels: lab.labels, urls: Object.fromEntries(Object.entries(PLUGIN).map(([v, f]) => [v, `${CDN}@mapbox/mapbox-gl-rtl-text@${v}/${f}`])) });
await close(lab);
if (differ.length) { console.error(`The plugin versions differ:\n  ${differ.join('\n  ')}`); process.exit(1); }
console.log(`${checks} texts: versions ${Object.keys(PLUGIN).join(', ')} of the right-to-left text plugin give the same letters in the same order`);
