# How to get Arabic labels right on a web map

A plain guide for people who put Arabic or mixed Arabic and English place names on a map in the browser. Every claim
below was measured on the [stand](https://taza-ae.github.io/arabic-map-labels-lab/) with twelve official place names of
Dubai; the sheets are listed in [`RESULTS.md`](RESULTS.md) and the way they are judged is in [`METHOD.md`](METHOD.md).
Versions are the ones on npm on 24 December 2026.

## The short version

1. **MapLibre GL JS 6.19.0 or later needs nothing extra.** Arabic is shaped and ordered by the library itself from
   6.9.0, and the halo fault described below is fixed in 6.19.0.
2. **On MapLibre GL JS before 6.9.0, and on Mapbox GL JS 1.x, load the right-to-left text plugin** before the map
   draws, and name its version in the address: 0.2.3, 0.3.0 or 0.4.0. Without the plugin every Arabic name comes out as
   separate letters in the wrong order. The newest version, 1.0.0, is an ES module and cannot be loaded this way.
3. **From MapLibre GL JS 5.24.0 to 6.18.0, do not use a constant `text-halo-width` of 1 px or less** on Arabic
   labels: the halo of each letter is painted over its neighbour and cuts the word. Use a halo wider than 1 px or no
   halo. The 5.x line still has the fault in its last release, 5.24.2.
4. **Check the font before you blame the library.** A map that draws from glyph files can only use the letter shapes
   that have their own Unicode code points (Arabic Presentation Forms-B). Noto Sans Arabic, Noto Naskh Arabic and
   Vazirmatn carry them; Cairo and Tajawal carry about two thirds; Readex Pro carries none and draws nothing.
5. **If the Latin letters come from a second font, build the glyph stack with a tool that puts both fonts on one
   baseline.** A stack made the node-fontnik way sets "Arabic (English)" at two different heights.
6. **In OpenLayers and Leaflet, tell a mixed label its direction.** They take it from the page, so on an ordinary
   left-to-right page a name that starts in Arabic and ends in English is laid out from the left.
7. **The deck.gl `TextLayer` does not shape Arabic.** Pass the string through the right-to-left text plugin's two
   functions first, or draw Arabic labels with another layer.

## 1. Why maps get Arabic wrong at all

A browser sets Arabic with a shaping engine: it picks the form of each letter from its neighbours (isolated, initial,
medial, final), joins them, builds ligatures such as lam-alef, and then orders the line with the Unicode bidirectional
algorithm. A WebGL map does not use the browser's text. It draws one small picture per glyph from an atlas, so it must
do the shaping and the ordering itself, or have a plugin do it, and then it must place glyph pictures so exactly that
the joins meet.

That gives five places where a label can break: the shaping, the order, the font's coverage, the placement of the
glyph pictures, and whatever is painted around them. The sections below take them one at a time.

## 2. Shaping and order: the plugin, and when you no longer need it

| Library | What it needs |
|---|---|
| MapLibre GL JS 6.9.0 and later | nothing: shaping is built in ([#8343](https://github.com/maplibre/maplibre-gl-js/pull/8343)), and `setRTLTextPlugin` is deprecated |
| MapLibre GL JS 5.x to 6.8.0 | `@mapbox/mapbox-gl-rtl-text` 0.3.0 or 0.4.0, set with `maplibregl.setRTLTextPlugin(url, false)` |
| MapLibre GL JS 3.x and 4.x, Mapbox GL JS 1.x | `@mapbox/mapbox-gl-rtl-text` 0.2.3, the same call |

Measured: without the plugin, MapLibre GL JS 3.6.2, 4.7.1, 5.23.0, 5.24.0, 5.24.2 and 6.8.0 and Mapbox GL JS 1.13.3
draw all twelve names wrong. With it, all twelve are right. On 6.23.1, loading the old plugin anyway changes nothing.

Load the plugin once, before the first map is created, and from your own origin or a CDN you trust: it is fetched by
the map's worker, and a map that draws before the plugin arrives shows the broken text first.

```js
// MapLibre GL JS before 6.9.0
maplibregl.setRTLTextPlugin('https://cdn.jsdelivr.net/npm/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js', false);
```

### Which version of the plugin

Up to 0.4.0 the plugin is a script that registers itself with the map library. Version 1.0.0, of 5 October 2026, is an ES
module with a separate `.wasm` file. It has the same functions but registers nothing, so `setRTLTextPlugin` has nothing
to load. Measured, Noto Sans Arabic, halo 2 px, twelve names per cell:

| Library | 0.2.3 | 0.3.0 | 0.4.0 | 1.0.0 |
|---|---|---|---|---|
| MapLibre GL JS 6.8.0 | ok | ok | ok | **wrong**, error reported |
| MapLibre GL JS 5.24.2 | ok | ok | ok | **wrong**, error reported |
| MapLibre GL JS 5.23.0 | ok | ok | ok | **wrong**, error reported |
| MapLibre GL JS 4.7.1 | ok | ok, error reported | ok, error reported | **wrong**, error reported |
| MapLibre GL JS 3.6.2 | ok | ok | ok | **blank** |
| Mapbox GL JS 1.13.3 | ok | ok | ok | **blank** |

"Wrong" is the same picture as with no plugin at all: loose letters in the wrong order. "Blank" is worse: MapLibre GL JS
3.6.2 and Mapbox GL JS 1.13.3 say that the plugin is loaded, report no error, and draw none of the twelve names. In
4.7.1 the names are right with 0.3.0 and 0.4.0, but the promise of `setRTLTextPlugin` is rejected, so code that awaits it
stops; 0.2.3 has no such trouble.

What to do:

- **write the version into the address.** An address without one asks for the newest package, where the old file is gone:
  unpkg answers 404, and jsDelivr quietly serves the file from an older version;
- if you install the plugin from npm and copy its file into your site, pin it: `npm install @mapbox/mapbox-gl-rtl-text@0.4.0`.
  1.0.0 has no `dist/mapbox-gl-rtl-text.js`;
- there is nothing to gain from 1.0.0 in an older map. All four versions turned the twelve names, in four forms and broken
  into lines, into the same letters in the same order (`node tests/plugin.mjs`). The plugin's own
  [README](https://github.com/mapbox/mapbox-gl-rtl-text#usage) names 0.4.0 for Mapbox GL JS 3, which this lab does not draw;
- 1.0.0 is the convenient one when you call the functions yourself, as with deck.gl in section 8.

## 3. The halo that cuts words

From 5.24.0 MapLibre GL JS drew the halo and the fill of a glyph in one pass
([#7436](https://github.com/maplibre/maplibre-gl-js/pull/7436)), which is faster. For Latin text it makes no
difference. In a cursive script each glyph's halo then lands on top of the glyph next to it, exactly at the join, and
the word shows a pale notch at every join. The single pass was used when `text-halo-width` is a constant of 1 px or
less. It was reported as [#8949](https://github.com/maplibre/maplibre-gl-js/issues/8949) and fixed in 6.19.0 by drawing
the halo in its own pass for cursive scripts ([#9009](https://github.com/maplibre/maplibre-gl-js/pull/9009)).

Measured, Noto Sans Arabic, twelve names per cell:

| Version | no halo | 0.5 px | 1 px | 1.01 px | 2 px |
|---|---|---|---|---|---|
| 5.23.0 | ok | | ok | | ok |
| 5.24.0 | ok | | **cut, 12 of 12** | | ok |
| 5.24.2 | ok | **cut, 10 of 12** | **cut, 12 of 12** | ok | ok |
| 6.8.0, 6.9.0 | ok | | **cut, 12 of 12** | | ok |
| 6.18.0 | ok | **cut, 10 of 12** | **cut, 12 of 12** | ok | ok |
| 6.19.0, 6.23.1 | ok | ok | ok | ok | ok |

What to do:

- on 6.x, upgrade to 6.19.0 or later;
- if you must stay between 5.24.0 and 6.18.0, give Arabic labels a halo wider than 1 px (1.01 is enough) or none;
- the fix was made on the 6.x line. 5.24.2, the last 5.x release, still cuts.

A halo is "cut" in the lab when the same label has at least two more separate pieces of ink with the halo than without
it, drawn by the same library.

## 4. The font decides more than the library

A font can hold Arabic in two ways. Every Arabic font has the letters at U+0621 to U+064A and builds the joined forms
with OpenType rules, which a shaping engine applies. Some fonts also give each ready-made form its own code point in
the block Arabic Presentation Forms-B (U+FE70 to U+FEFC, 141 forms). A map that draws from glyph files asks for glyphs
by code point, so it can only use the second kind. MapLibre GL JS, with the plugin or with its built-in shaping, turns
the text into presentation forms and asks the font for those.

What the six fonts of the lab carry (read from the font files by `tools/build_glyphs.mjs`, in
[`docs/data/fonts.json`](docs/data/fonts.json)) and what MapLibre GL JS 6.23.1 draws from their glyph files:

| Font | Presentation Forms-B, of 141 | From glyph files |
|---|---:|---|
| Noto Sans Arabic | 140 | 12 ok |
| Noto Naskh Arabic | 140 | 12 ok |
| Vazirmatn | 140 | 12 ok |
| Cairo | 89 | 2 ok, 3 with gaps, 7 wrong |
| Tajawal | 89 | 2 ok, 1 with gaps, 9 wrong |
| Readex Pro | 0 | 12 blank |

Cairo and Tajawal lack the isolated forms, so a letter that stands alone in a word is simply missing. Readex Pro is a
fine web font and an empty map font.

**Giving the map the font file instead does not rescue such a font.** With the style's `font-faces` (MapLibre GL JS
6.7.0 and later, [#8237](https://github.com/maplibre/maplibre-gl-js/pull/8237)) or with no `glyphs` URL at all, so
that text comes from CSS fonts, the library still asks for presentation forms, one glyph at a time. A form the font
lacks is then drawn from the next font in the list: on 6.23.1 nine of twelve names in Cairo and nine in Tajawal come
out with a letter or two in the fallback font, a lost lam-alef or a gap, and no name is right in Readex Pro. The mixed-font
case is reported upstream as [#9233](https://github.com/maplibre/maplibre-gl-js/issues/9233), open on the day of
writing, with a proposed change in [#9234](https://github.com/maplibre/maplibre-gl-js/pull/9234).

What to do:

- pick a font that maps the Presentation Forms-B block. To check yours, put it in `docs/fonts/`, add it to
  `docs/js/fonts.js` and run `node tools/build_glyphs.mjs`: the table it prints has the count;
- a font whose licence reserves its name cannot be shipped as glyph files under that name. Check before you convert.

A thin, high-contrast face such as Noto Naskh Arabic is drawn correctly but paler than in a browser: hairlines one
pixel wide lose weight in a distance-field glyph at 24 px. At small sizes prefer a face with sturdier joins.

## 5. Two fonts, one baseline

Noto Sans Arabic and Noto Naskh Arabic have no Latin letters. A label such as "البرشاء الاولى (Al Barsha First)" needs
them from a second font in the same glyph stack. Glyph files store, for each glyph, how far its top lies below a top
line, and the two common tools choose that line differently:

- [`node-fontnik`](https://github.com/mapbox/node-fontnik) measures from each font's own ascender. Two fonts with
  different ascenders (Noto Sans Arabic: 33 px at 24 px size; Noto Sans: 26 px) land on two baselines.
- [`font-maker`](https://github.com/maplibre/font-maker) measures from one fixed line, so every font shares a baseline.

Measured with the same two fonts built both ways, on 6.23.1 and 5.23.0: one fixed line gives twelve names right; a
line per font gives twelve names `shifted` in "Arabic (English)" and in Arabic over English: the two scripts sit at
different heights. Arabic alone is right either way.

What to do: build a combined stack with one tool that uses a fixed line, or use an Arabic font that has its own Latin
letters (Vazirmatn, Cairo), or serve the Latin from a `font-faces` font.

## 6. Mixed Arabic and English: which side does the label start on

The Unicode rule is simple: a paragraph takes its direction from its first strong character. "البرشاء الاولى (Al
Barsha First)" starts in Arabic, so the Arabic sits on the right and the English in brackets on the left.

MapLibre GL JS and Mapbox GL JS follow that rule (twelve of twelve on every version tried, with wrap as well).

OpenLayers draws text with the canvas, and Leaflet labels are HTML. Both take the base direction from the page, and
most pages are left-to-right. All twelve mixed names then come out with every letter right and the parts in the other
order: the Arabic on the left, and "4 مدينة هند" for "مدينة هند 4". Two fixes each give twelve of twelve:

```js
// 1. wrap the label text in a right-to-left isolate
const text = '\u2067' + name + '\u2069';

// 2. or make the page right-to-left
document.documentElement.dir = 'rtl';
```

In Leaflet, `dir="auto"` on the label's own element asks the browser for the first-strong rule directly; that is
standard HTML and was not measured separately. Arabic-only names need none of this.

A hard line break starts a new paragraph. "Arabic over English" in two lines gives each line its own direction, and
all libraries that wrap got it right.

## 7. Line wrap

MapLibre GL JS (6.23.1, 6.8.0, 5.23.0, 4.7.1) and Mapbox GL JS 1.13.3 wrap long Arabic names correctly at
`text-max-width`: the first words stay on the first line and each line is right. Mixed labels with wrap are right as
well. There is no known wrap fault to work around in these versions.

## 8. deck.gl

The `TextLayer` places characters one by one from a font atlas. It does not shape and does not reorder, and its
[documentation](https://deck.gl/docs/api-reference/layers/text-layer) does not say so. Measured on 9.4.3: all twelve
Arabic names are wrong in every setting, with separate letters running left to right. The maintainers confirmed in
2021 that the layer does not support right-to-left languages
([discussion #6302](https://github.com/visgl/deck.gl/discussions/6302)), and a later bug report
([#7448](https://github.com/visgl/deck.gl/issues/7448)) was closed with a pointer to it.

The workaround from that discussion works. Run the string through the two functions of
`@mapbox/mapbox-gl-rtl-text` yourself and hand the result to the layer. Measured with 0.2.3 and with 1.0.0, with the same
result: twelve of twelve Arabic names right, eleven of twelve "Arabic (English)" names right. From 1.0.0 the functions
can be imported, in a module script:

```js
import * as rtl from 'https://cdn.jsdelivr.net/npm/@mapbox/mapbox-gl-rtl-text@1.0.0/src/index.js';

const shaped = (s) => rtl.processBidirectionalText(rtl.applyArabicShaping(s), []).join('\n');

new deck.TextLayer({
  data, getText: d => shaped(d.name),
  characterSet: 'auto',          // the default set is ASCII only
  fontFamily: 'Noto Sans Arabic' // a font with Presentation Forms-B, see section 4
});
```

The font rule of section 4 applies here too, because the shaped string is made of presentation forms.

## 9. A checklist before you ship

- [ ] Open your map on a name with a lam-alef (الاولى), a name with a digit (مدينة هند 4) and a name with a hyphen
      between two Arabic words (السوق الكبير - ديرة). Compare each with the same text in an HTML element in the same
      font.
- [ ] Zoom in on a join at your smallest halo. A pale notch at every join is the halo fault.
- [ ] Check the font's Presentation Forms-B count.
- [ ] If the label mixes scripts, check which side it starts on and that both scripts sit on one line.
- [ ] If you load the right-to-left text plugin, check that its address names a version, and not 1.0.0.
- [ ] Pin the library version and repeat the check when you upgrade. The lab's test run does this for the libraries
      it covers: `node tests/run.mjs`.

## What this guide does not cover

Labels along a line, rotated labels, vertical text, Hebrew, Persian and Urdu letter variants, native (non-browser) map
engines and Mapbox GL JS 2 and later, which need an access token. The stand is built so that a font, a version or a
library can be added in a few lines; see the README.

Source: Taza (https://taza.ae), arabic-map-labels-lab.
