# Sources

Everything the lab draws, measures or quotes, where it comes from and on what terms.

## Place names

| What | Source | Terms |
|---|---|---|
| Twelve area names of Dubai, English and Arabic | [`taza-ae/dubai-area-names`](https://github.com/taza-ae/dubai-area-names), tag `v1.1.1`, `data/areas.csv` (sha256 checked by `tools/build_labels.py`) | The names are the Dubai Land Department's, from its open data on [Dubai Data](https://data.dubai/): Dubai Open Data Licence |
| One label point for eleven of them | the same repository, `data/area-points.csv` | CC BY 4.0, Taza |

Only names of land areas are used. The twelve were picked for what they test (a lam-alef ligature, a digit after
Arabic letters, a hyphen between two Arabic words, a long name that must wrap); the reason is the `tests` field of each
entry in [`docs/data/labels.json`](docs/data/labels.json).

## Fonts

Downloaded on 23 December 2026, kept unchanged in [`docs/fonts/`](docs/fonts/). All under the SIL Open Font License 1.1.

| File | Downloaded from | sha256 |
|---|---|---|
| `NotoSansArabic-Regular.ttf` | `https://raw.githubusercontent.com/notofonts/notofonts.github.io/main/fonts/NotoSansArabic/unhinted/ttf/NotoSansArabic-Regular.ttf` | `bd86ca02f087d7f3c3788ba458fb6b73744c7639ed276b8d870dba6def6c40d0` |
| `NotoNaskhArabic-Regular.ttf` | `https://raw.githubusercontent.com/notofonts/notofonts.github.io/main/fonts/NotoNaskhArabic/unhinted/ttf/NotoNaskhArabic-Regular.ttf` | `c34fdbd98af4dbc45ca192a23d2eeb77032add83086f5fe32957d23b3f36b221` |
| `NotoSans-Regular.ttf` | `https://raw.githubusercontent.com/notofonts/notofonts.github.io/main/fonts/NotoSans/unhinted/ttf/NotoSans-Regular.ttf` | `f3961a9cde016d41a4879aecda1474d3a36d6bf54fa0e4643de029cc2248b0e8` |
| `Vazirmatn-Regular.ttf` | `https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/fonts/ttf/Vazirmatn-Regular.ttf` | `b69fd4c680b8f3f225feabcc655a2c585d97627b8f5f5c0f9985e894069f3a56` |
| `Cairo-Regular.ttf` | Google Fonts, the static Regular file of Cairo (`https://fonts.gstatic.com/s/cairo/v31/`) | `7ecb9b6a465072bce7b0e2a6d2d0355add8151fa9f8f342b516b57b26a2914c6` |
| `Tajawal-Regular.ttf` | `https://raw.githubusercontent.com/google/fonts/main/ofl/tajawal/Tajawal-Regular.ttf` | `6882892da3e03527d5db2bbab3b48bde6ef2e878a43f522d1a4eebda90010a19` |
| `ReadexPro-Regular.ttf` | `https://raw.githubusercontent.com/ThomasJockin/readexpro/master/fonts/ttf/ReadexPro-Regular.ttf` | `0cd21fac7049bc6e2750281dc9991698ef519d14939a940d8bc0c1f883c9e806` |

The licence texts beside the fonts are the `OFL.txt` files of the same families in
[`google/fonts`](https://github.com/google/fonts/tree/main/ofl).

## Libraries under test

Not in the repository: the browser loads them from `cdn.jsdelivr.net/npm/` when a sheet is drawn.

| Package | Versions drawn | Licence |
|---|---|---|
| `maplibre-gl` | 3.6.2, 4.7.1, 5.23.0, 5.24.0, 5.24.2, 6.8.0, 6.9.0, 6.18.0, 6.19.0, 6.23.1 | BSD-3-Clause |
| `mapbox-gl` | 1.13.3, the last release under an open licence; later versions need an access token and are not drawn | BSD-3-Clause |
| `@mapbox/mapbox-gl-rtl-text` | 0.2.3 (the usual one for MapLibre before 5, Mapbox GL JS 1.x and deck.gl), 0.3.0 (MapLibre 5 and later), 0.4.0, 1.0.0 | BSD-2-Clause |
| `ol` (OpenLayers) | 10.11.0 | BSD-2-Clause |
| `leaflet` | 1.9.4 | BSD-2-Clause |
| `deck.gl` | 9.4.3 | MIT |

## Tools the tests use

`playwright` (Apache-2.0) with its Chromium build, `pngjs` (MIT), `opentype.js` (MIT), `pbf` (BSD-3-Clause),
`marked` (MIT). Versions are pinned in [`package.json`](package.json).

## Upstream reports and code the guide refers to

Read on 23 December 2026. The state of each is noted in [`upstream/README.md`](upstream/README.md).

- MapLibre GL JS: issue [#8949](https://github.com/maplibre/maplibre-gl-js/issues/8949), pull requests
  [#7436](https://github.com/maplibre/maplibre-gl-js/pull/7436), [#9009](https://github.com/maplibre/maplibre-gl-js/pull/9009),
  [#8343](https://github.com/maplibre/maplibre-gl-js/pull/8343), [#8237](https://github.com/maplibre/maplibre-gl-js/pull/8237),
  issue [#9233](https://github.com/maplibre/maplibre-gl-js/issues/9233), pull request
  [#9234](https://github.com/maplibre/maplibre-gl-js/pull/9234), and the project's
  [changelog](https://github.com/maplibre/maplibre-gl-js/blob/main/CHANGELOG.md).
- The right-to-left text plugin: the [npm page](https://www.npmjs.com/package/@mapbox/mapbox-gl-rtl-text) and the README of
  1.0.0, read on 24 December 2026.
- MapLibre Native: issue [#4513](https://github.com/maplibre/maplibre-native/issues/4513) (not reproducible in a browser).
- deck.gl: issue [#7448](https://github.com/visgl/deck.gl/issues/7448), discussion
  [#6302](https://github.com/visgl/deck.gl/discussions/6302), the
  [TextLayer documentation](https://deck.gl/docs/api-reference/layers/text-layer).
- Glyph file tools: [`mapbox/node-fontnik`](https://github.com/mapbox/node-fontnik) and
  [`maplibre/font-maker`](https://github.com/maplibre/font-maker), read for how each sets the top of a glyph.
- The Unicode Bidirectional Algorithm, [UAX #9](https://www.unicode.org/reports/tr9/), rules P2 and P3 (base direction
  from the first strong character).

None of these projects has reviewed or endorsed the lab.
