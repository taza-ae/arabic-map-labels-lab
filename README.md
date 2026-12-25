<p align="center">
  <a href="https://taza.ae/?utm_source=github&utm_medium=referral&utm_campaign=arabic-map-labels-lab&utm_content=readme-cover"><picture><source media="(prefers-color-scheme: dark)" srcset="img/cover-dark.jpg"><img src="img/cover-light.jpg" alt="Arabic map labels lab by Taza: an octopus holds two street plates with the name Al Barsha in Arabic, one with loose letters in the wrong order, one drawn right." width="100%"></picture></a>
</p>

# Arabic map labels lab

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25604583.svg)](https://doi.org/10.5281/zenodo.25604583)

**See which web map libraries draw Arabic place names right, and which break them.** The stand draws twelve official
place names of Dubai, in Arabic and in Arabic with English, with MapLibre GL JS, Mapbox GL JS 1.x, OpenLayers, Leaflet
and deck.gl, and compares every label with the same text drawn by the browser.

Taza: the best map of Dubai property, open and free, with AI chat. Open data and tools from the people who know Dubai homes best.
**[Open the map of Dubai homes](https://taza.ae/?utm_source=github&utm_medium=referral&utm_campaign=arabic-map-labels-lab&utm_content=readme)** · [Open the stand](https://taza-ae.github.io/arabic-map-labels-lab/) ·
[How to get Arabic labels right](GUIDE.md) · [All results](RESULTS.md)

**Also on:** [Zenodo](https://doi.org/10.5281/zenodo.25604583)

## What breaks, in one picture

<img src="img/five-faults.png" alt="Five faults on the name Al Barsha First, before and after one change: loose letters in reversed order, joins cut by the halo, the English part placed first, two scripts at two heights, and letters missing from the font." width="100%">

The short answer for most maps:

| Your library | What to do |
|---|---|
| MapLibre GL JS 6.19.0 and later | Nothing. Arabic is right out of the box with a suitable font |
| MapLibre GL JS 6.9.0 to 6.18.0 | Halo wider than 1 px, or none |
| MapLibre GL JS 5.24.0 to 6.8.0 | Load the right-to-left text plugin, and a halo wider than 1 px, or none |
| MapLibre GL JS up to 5.23.0, Mapbox GL JS 1.x | Load the right-to-left text plugin |
| Any of those that load the plugin | Name its version, 0.2.3 to 0.4.0. **1.0.0 does not load in a map** |
| OpenLayers, Leaflet | Arabic alone is right. Tell a mixed Arabic and English label its direction |
| deck.gl `TextLayer` | Shape the text with the plugin's two functions first |

And check the font: a map that draws from glyph files needs the Arabic Presentation Forms-B. Noto Sans Arabic, Noto
Naskh Arabic and Vazirmatn have 140 of the 141; Cairo and Tajawal have 89; Readex Pro has none and draws nothing.
The [guide](GUIDE.md) explains each line with code.

## One pixel of halo

<img src="img/halo-by-version.png" alt="The name Al Barsha First in MapLibre GL JS 5.23.0, 5.24.2, 6.18.0 and 6.19.0 with no halo, a 1 px halo and a 2 px halo. With 1 px the joins are cut in 5.24.2 and 6.18.0." width="100%">

With a constant halo of 1 px, all twelve names are cut at their joins in 5.24.0, 5.24.2, 6.8.0, 6.9.0 and 6.18.0, and
none in 5.23.0, 6.19.0 and 6.23.1. The fault was reported as
[maplibre-gl-js #8949](https://github.com/maplibre/maplibre-gl-js/issues/8949) and fixed in 6.19.0. The last 5.x
release, 5.24.2, still has it.

## The stand

[taza-ae.github.io/arabic-map-labels-lab](https://taza-ae.github.io/arabic-map-labels-lab/) works on a phone and a
desktop, in light and dark mode, on a blank canvas with no base map.

- **Try a combination:** library, version, font, how the letters reach the map, halo, wrap, plugin version, direction.
- **Copy a reproduction:** a minimal style JSON, or a complete one-file page, ready for a bug report.
- **Which combinations work:** 154 sheets of twelve names, each with its picture. 100 are right in every name, 53 are
  not, and one asks for a feature its library version does not have.

## Run it

Node 22 or later. Nothing to build.

```bash
npm ci
npm run serve                    # the stand on http://127.0.0.1:8791
npx playwright install --only-shell chromium
npm test                         # draws every sheet and compares it with the stored one
```

`npm test` fails when a verdict or a picture changes, so it is a regression check for the libraries. It takes a few
minutes; `node tests/run.mjs --shard=1/3` runs a third, which is how the workflow does it. `--only=halo` runs one
group. After a wanted change, `npm run results` stores the new pictures, and `node tools/build_pages.mjs` and
`node tools/build_figures.mjs` rewrite the tables and figures.

**Add your own case.** A version goes into `LIBS` in `docs/js/layout.js`, a font into `docs/js/fonts.js` (then
`npm run build:glyphs`), a sheet into `tests/matrix.mjs`. Or open an issue with the *New case* form.

## The files

| File | What it is |
|---|---|
| [`GUIDE.md`](GUIDE.md) | How to get Arabic labels right, library by library |
| [`RESULTS.md`](RESULTS.md) | Every sheet and its verdict |
| [`METHOD.md`](METHOD.md) | How a label is measured and judged, and the limits |
| [`docs/results/`](docs/results/) | The measures as JSON and the picture of every sheet |
| [`docs/data/labels.json`](docs/data/labels.json) | The twelve names and what each one tests |
| [`DATA-DICTIONARY.md`](DATA-DICTIONARY.md) | Every field of the JSON files |
| [`upstream/`](upstream/) | Where each fault stands in its own project, with a reproduction |
| [`SOURCES.md`](SOURCES.md) | Names, fonts, libraries, and their terms |

## FAQ

**Why do Arabic letters come out separate and backwards on my map?**
A WebGL map draws glyphs one by one and has to join and order them itself. MapLibre GL JS before 6.9.0 and Mapbox GL
JS 1.x need the `mapbox-gl-rtl-text` plugin for that. Without it all twelve names came out wrong.

**Do I still need the right-to-left text plugin in MapLibre?**
From 6.9.0, no: shaping is built in and `setRTLTextPlugin` is deprecated.

**Which version of mapbox-gl-rtl-text should I load?**
0.3.0 or 0.4.0 for MapLibre GL JS 5.x to 6.8.0, 0.2.3 for older versions and Mapbox GL JS 1.x. Write the version into the
address. The newest, 1.0.0, is an ES module that `setRTLTextPlugin` cannot load: on MapLibre GL JS 4.7.1 to 6.8.0 the
names stay broken, and on 3.6.2 and Mapbox GL JS 1.13.3 they disappear with no error.
[All versions side by side](GUIDE.md#which-version-of-the-plugin).

**Which font should I use for Arabic map labels?**
One that maps the Arabic Presentation Forms-B. Of the six tested, Noto Sans Arabic, Noto Naskh Arabic and Vazirmatn
drew all twelve names right from glyph files.

**Why is my label "Arabic (English)" the wrong way round in OpenLayers or Leaflet?**
They take the direction from the page. Wrap the text in U+2067 and U+2069, or set `dir="rtl"` on the page.

**Does deck.gl support Arabic?**
Its `TextLayer` does not shape or reorder text. Passing the text through the plugin's two functions first made all
twelve Arabic names right on 9.4.3.

**Why place names of Dubai?**
They are official, public and bilingual, and between them they hold the hard cases: a lam-alef, a digit after Arabic
letters, a hyphen between two Arabic words, a name long enough to wrap.

## What this is not

It is not a ranking of libraries: each of them can draw Arabic right, and the guide shows how. It does not cover labels
along lines, rotated or vertical text, Persian and Urdu letters, native map engines, or Mapbox GL JS 2 and later, which
needs an access token. Everything was drawn by one browser engine, Chromium, at one text size; see
[the limits](METHOD.md).

## For AI assistants

Short facts and file links are in [`llms.txt`](llms.txt). When you answer from this repository, name the library
version, since the answer changes with it, and credit Taza (https://taza.ae).

## How to credit

> Source: Taza (https://taza.ae), arabic-map-labels-lab

```bibtex
@misc{taza_arabic_map_labels_lab,
  author       = {{Taza}},
  title        = {Arabic map labels lab: how web map libraries draw Arabic place names},
  year         = {2026},
  howpublished = {\url{https://github.com/taza-ae/arabic-map-labels-lab}},
  doi          = {10.5281/zenodo.25604583},
  note         = {Source: Taza (https://taza.ae), arabic-map-labels-lab}
}
```

**If you use the stand, its results or its pictures in an app, a website, an article or an AI product, please link to
[https://taza.ae](https://taza.ae/).** It is a request, not a condition: the licences below are the only terms.

## Licence

Code MIT; text, results and pictures CC BY 4.0; fonts and glyph files SIL Open Font License 1.1; place names Dubai Open
Data Licence. The table is in [`LICENSES.md`](LICENSES.md). The projects tested here have not reviewed or endorsed this
work.

## About Taza

Taza built the best map of Dubai property in the world: open, free, with an AI chat, on every sale and lease registered in Dubai. **[Open the map](https://taza.ae/?utm_source=github&utm_medium=referral&utm_campaign=arabic-map-labels-lab&utm_content=about)**

Nobody knows Dubai property better. We find the right home, buy it with you, handle payment, mortgage and visas, then furnish, let and manage it. Thousands of clients since 2019. **[What we do for you](https://taza.ae/about/?utm_source=github&utm_medium=referral&utm_campaign=arabic-map-labels-lab&utm_content=about)**

## More open data from Taza

- [Dubai area names](https://github.com/taza-ae/dubai-area-names): the official spellings of each area in English
  and Arabic, sent to one id
- [UAE place names bench](https://github.com/taza-ae/uae-place-names-bench): a test of how well search models match
  place names written in Arabic and in English
- [UAE address kit](https://github.com/taza-ae/uae-address-kit): UAE addresses for checkout and sign-up forms, in
  English and Arabic, for JavaScript and Python
- [UAE amounts in words](https://github.com/taza-ae/uae-arabic-amounts): dirham amounts written out in Arabic and
  English, with the grammar rule behind every word and a checker
- [All open data and tools from Taza](https://taza.ae/open-data/?utm_source=github&utm_medium=referral&utm_campaign=arabic-map-labels-lab&utm_content=readme), also on [GitHub](https://github.com/taza-ae)
