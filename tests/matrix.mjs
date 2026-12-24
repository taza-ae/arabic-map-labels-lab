// The sheets the lab draws and checks. Not every combination of every setting (that would
// be tens of thousands of pictures): a base line for each library version, then one
// setting changed at a time, plus the combinations where a known fault lives.
import { LIBS, PLUGIN, abilities, atLeast, normalise, configId } from '../docs/js/layout.js';
import { FONTS } from '../docs/js/fonts.js';

export function matrix() {
  const list = [];
  const add = (group, c) => list.push({ group, cfg: normalise(c) });
  const ML = 'maplibre-gl';

  // 1. Library version x halo width x right-to-left plugin, glyph files, Noto Sans Arabic.
  for (const v of LIBS[ML].versions) {
    const a = abilities(ML, v);
    const rtls = a.builtInShaping ? ['none'] : ['plugin', 'none'];
    for (const rtl of rtls) for (const halo of [0, 1, 2]) {
      if (rtl === 'none' && !a.builtInShaping && halo !== 2) continue;   // without shaping one picture says it all
      add('versions', { lib: ML, v, rtl, halo });
    }
  }
  // MapLibre 6.9.0 and later still accept the old plugin: does loading it change anything?
  add('versions', { lib: ML, v: '6.23.1', rtl: 'plugin', halo: 2 });

  // 2. Halo widths around the threshold of the single-pass halo (issue 8949).
  for (const v of ['5.24.2', '6.18.0', '6.19.0', '6.23.1']) for (const halo of [0.5, 1.01]) add('halo', { lib: ML, v, halo });

  // 3. Line wrap and mixed Arabic/English text, on four versions.
  for (const v of ['6.23.1', '6.8.0', '5.23.0', '4.7.1']) {
    add('wrap', { lib: ML, v, halo: 2, wrap: 7 });
    add('mixed', { lib: ML, v, halo: 2, text: 'lines' });
    add('mixed', { lib: ML, v, halo: 2, text: 'inline' });
    add('mixed', { lib: ML, v, halo: 2, text: 'inline', wrap: 9 });
  }

  // 4. Fonts x the three ways MapLibre can get glyphs.
  for (const f of FONTS) {
    for (const v of ['6.23.1', '5.23.0']) {
      for (const delivery of ['glyphs', 'font-faces', 'local']) {
        const a = abilities(ML, v);
        if (delivery === 'font-faces' && !a.fontFaces) continue;
        if (delivery === 'local' && !a.local) continue;
        if (f.id === 'noto-sans-arabic' && delivery === 'glyphs') continue;   // already in group 1
        add('fonts', { lib: ML, v, font: f.id, delivery, halo: 2 });
      }
    }
  }
  // font-faces on the first version that had it and on the last version that needed the plugin
  for (const f of ['noto-sans-arabic', 'cairo', 'readex-pro']) add('fonts', { lib: ML, v: '6.8.0', font: f, delivery: 'font-faces', halo: 2 });

  // 5. Two fonts in one glyph stack, built the way node-fontnik does (see tools/build_glyphs.mjs).
  for (const v of ['6.23.1', '5.23.0']) {
    for (const text of ['ar', 'lines', 'inline']) add('baseline', { lib: ML, v, delivery: 'glyphs-asc', halo: 2, text });
    add('baseline', { lib: ML, v, font: 'noto-naskh-arabic', delivery: 'glyphs-asc', halo: 2, text: 'inline' });
    add('baseline', { lib: ML, v, font: 'noto-naskh-arabic', delivery: 'glyphs', halo: 2, text: 'inline' });
    add('baseline', { lib: ML, v, font: 'cairo', delivery: 'font-faces', halo: 2, text: 'inline' });
  }

  // 6. The other libraries.
  for (const rtl of ['plugin', 'none']) for (const halo of rtl === 'plugin' ? [0, 1, 2] : [2]) add('other', { lib: 'mapbox-gl', v: '1.13.3', rtl, halo });
  add('other', { lib: 'mapbox-gl', v: '1.13.3', halo: 2, wrap: 7 });
  add('other', { lib: 'mapbox-gl', v: '1.13.3', halo: 2, text: 'inline' });
  for (const lib of ['ol', 'leaflet', 'deck.gl']) {
    const v = LIBS[lib].versions[0];
    for (const halo of [0, 2]) add('other', { lib, v, halo });
    for (const font of ['cairo', 'noto-naskh-arabic']) add('other', { lib, v, font, halo: 2 });
    add('other', { lib, v, halo: 2, text: 'inline' });
  }
  // OpenLayers and Leaflet take the base direction of a label from the page: the three ways to say it.
  for (const lib of ['ol', 'leaflet']) for (const dir of ['page', 'isolate']) add('other', { lib, v: LIBS[lib].versions[0], halo: 2, text: 'inline', dir });
  add('other', { lib: 'deck.gl', v: '9.4.3', halo: 2, wrap: 7 });
  // deck.gl with the text shaped and reordered beforehand by the right-to-left text plugin.
  for (const c of [{}, { text: 'inline' }, { font: 'cairo' }]) add('other', { lib: 'deck.gl', v: '9.4.3', halo: 2, rtl: 'plugin', ...c });

  // 7. Every version of the plugin with the libraries that need one (the usual version is in the
  // groups above), and the newest with a library that does not.
  for (const [lib, v] of [[ML, '6.8.0'], [ML, '5.24.2'], [ML, '5.23.0'], [ML, '4.7.1'], [ML, '3.6.2'], ['mapbox-gl', '1.13.3']]) {
    for (const plugin of Object.keys(PLUGIN)) add('plugin', { lib, v, rtl: 'plugin', plugin, halo: 2 });
  }
  add('plugin', { lib: ML, v: '6.23.1', rtl: 'plugin', plugin: '1.0.0', halo: 2 });
  for (const text of ['ar', 'inline']) add('plugin', { lib: 'deck.gl', v: '9.4.3', halo: 2, rtl: 'plugin', plugin: '1.0.0', text });

  const seen = new Set();
  return list.filter(x => { x.id = configId(x.cfg); if (seen.has(x.id)) return false; seen.add(x.id); return true; });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const m = matrix();
  const by = {}; for (const x of m) by[x.group] = (by[x.group] || 0) + 1;
  console.log(m.length, 'sheets', by);
}
