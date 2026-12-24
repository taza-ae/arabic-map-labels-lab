# Results

Made by `node tests/run.mjs --update` and written out by `node tools/build_pages.mjs`. Do not edit by hand.

154 sheets of twelve place names: 153 drawn, 1 not offered by the library version. 100 sheets are right in every name, 53 are not. Run with Chromium 161.0.8219.4 (headless, software WebGL), Playwright 1.66.1, pixel ratio 1, text size 30 px.

| Verdict | Labels | Share |
|---|---:|---:|
| `ok` | 1,261 | 68.7% |
| `cut` | 80 | 4.4% |
| `ltr` | 24 | 1.3% |
| `shifted` | 48 | 2.6% |
| `flaw` | 77 | 4.2% |
| `gaps` | 25 | 1.4% |
| `wrong` | 273 | 14.9% |
| `blank` | 48 | 2.6% |
| all | 1,836 | 100% |

Likeness of the labels judged `ok`: 1,254 of 1,261 have precision and recall of 0.995 or more; the lowest is 0.991. The 77 labels judged `flaw` lie between 0.900 and 0.987. What the verdicts mean and how they are computed: [`METHOD.md`](METHOD.md).

## MapLibre GL JS version, halo width and the right-to-left plugin

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 1 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.19.0 | Noto Sans Arabic | glyph files | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.19.0_noto-sans-arabic_glyphs_noplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 6.19.0 | Noto Sans Arabic | glyph files | no | 1 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.19.0_noto-sans-arabic_glyphs_noplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 6.19.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.19.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.18.0 | Noto Sans Arabic | glyph files | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.18.0_noto-sans-arabic_glyphs_noplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 6.18.0 | Noto Sans Arabic | glyph files | no | 1 | off | Arabic | 12 cut | [png](docs/results/shots/maplibregl_6.18.0_noto-sans-arabic_glyphs_noplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 6.18.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.18.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.9.0 | Noto Sans Arabic | glyph files | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.9.0_noto-sans-arabic_glyphs_noplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 6.9.0 | Noto Sans Arabic | glyph files | no | 1 | off | Arabic | 12 cut | [png](docs/results/shots/maplibregl_6.9.0_noto-sans-arabic_glyphs_noplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 6.9.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.9.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 1 | off | Arabic | 12 cut | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.3.0 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.3.0 | 1 | off | Arabic | 12 cut | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.0 | Noto Sans Arabic | glyph files | 0.3.0 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.0_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 5.24.0 | Noto Sans Arabic | glyph files | 0.3.0 | 1 | off | Arabic | 12 cut | [png](docs/results/shots/maplibregl_5.24.0_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 5.24.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_5.24.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 1 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 1 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 0.2.3 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 0.2.3 | 1 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |

## Versions of the right-to-left plugin

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 1.0.0, error reported | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.4.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin0.2.3_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 1.0.0, error reported | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.4.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin0.2.3_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 1.0.0, error reported | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.4.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin0.2.3_halo2_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 1.0.0, error reported | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.4.0, error reported | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.3.0, error reported | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin0.3.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 1.0.0 | 2 | off | Arabic | 12 blank | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 0.4.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 3.6.2 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_3.6.2_noto-sans-arabic_glyphs_rtlplugin0.3.0_halo2_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 1.0.0 | 2 | off | Arabic | 12 blank | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.4.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin0.4.0_halo2_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin0.3.0_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | 1.0.0, error reported | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | 1.0.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_rtlplugin1.0.0_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | 1.0.0 | 2 | off | Arabic (English) | 1 flaw, 11 ok | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_rtlplugin1.0.0_halo2_nowrap_inline.png) |

## Halo widths around 1 px

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.3.0 | 0.5 | off | Arabic | 10 cut, 2 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin_halo0.5_nowrap_ar.png) |
| MapLibre GL JS 5.24.2 | Noto Sans Arabic | glyph files | 0.3.0 | 1.01 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.24.2_noto-sans-arabic_glyphs_rtlplugin_halo1.01_nowrap_ar.png) |
| MapLibre GL JS 6.18.0 | Noto Sans Arabic | glyph files | no | 0.5 | off | Arabic | 10 cut, 2 ok | [png](docs/results/shots/maplibregl_6.18.0_noto-sans-arabic_glyphs_noplugin_halo0.5_nowrap_ar.png) |
| MapLibre GL JS 6.18.0 | Noto Sans Arabic | glyph files | no | 1.01 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.18.0_noto-sans-arabic_glyphs_noplugin_halo1.01_nowrap_ar.png) |
| MapLibre GL JS 6.19.0 | Noto Sans Arabic | glyph files | no | 0.5 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.19.0_noto-sans-arabic_glyphs_noplugin_halo0.5_nowrap_ar.png) |
| MapLibre GL JS 6.19.0 | Noto Sans Arabic | glyph files | no | 1.01 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.19.0_noto-sans-arabic_glyphs_noplugin_halo1.01_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 0.5 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo0.5_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 1.01 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo1.01_nowrap_ar.png) |

## Line wrap

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 2 | 7 em | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_wrap7_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | 7 em | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap7_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | 7 em | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap7_ar.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | 7 em | Arabic | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap7_ar.png) |

## Arabic and English in one label

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic over English | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files | no | 2 | 9 em | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs_noplugin_halo2_wrap9_inline.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic over English | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | 9 em | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap9_inline.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic over English | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files | 0.3.0 | 2 | 9 em | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap9_inline.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic over English | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 4.7.1 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | 9 em | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_4.7.1_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap9_inline.png) |

## Fonts and where the glyphs come from

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | font-faces | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | CSS font | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Naskh Arabic | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-naskh-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Naskh Arabic | font-faces | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-naskh-arabic_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Naskh Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-naskh-arabic_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Naskh Arabic | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-naskh-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Naskh Arabic | CSS font | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-naskh-arabic_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Vazirmatn | glyph files | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_vazirmatn_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Vazirmatn | font-faces | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_vazirmatn_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Vazirmatn | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_vazirmatn_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Vazirmatn | glyph files | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_vazirmatn_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Vazirmatn | CSS font | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_vazirmatn_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Cairo | glyph files | no | 2 | off | Arabic | 7 wrong, 3 gaps, 2 ok | [png](docs/results/shots/maplibregl_6.23.1_cairo_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Cairo | font-faces | no | 2 | off | Arabic | 1 gaps, 8 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.23.1_cairo_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Cairo | CSS font | no | 2 | off | Arabic | 1 gaps, 8 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.23.1_cairo_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Cairo | glyph files | 0.3.0 | 2 | off | Arabic | 7 wrong, 3 gaps, 2 ok | [png](docs/results/shots/maplibregl_5.23.0_cairo_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Cairo | CSS font | 0.3.0 | 2 | off | Arabic | 2 gaps, 7 flaw, 3 ok | [png](docs/results/shots/maplibregl_5.23.0_cairo_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Tajawal | glyph files | no | 2 | off | Arabic | 9 wrong, 1 gaps, 2 ok | [png](docs/results/shots/maplibregl_6.23.1_tajawal_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Tajawal | font-faces | no | 2 | off | Arabic | 9 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.23.1_tajawal_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Tajawal | CSS font | no | 2 | off | Arabic | 9 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.23.1_tajawal_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Tajawal | glyph files | 0.3.0 | 2 | off | Arabic | 9 wrong, 1 gaps, 2 ok | [png](docs/results/shots/maplibregl_5.23.0_tajawal_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Tajawal | CSS font | 0.3.0 | 2 | off | Arabic | 9 flaw, 3 ok | [png](docs/results/shots/maplibregl_5.23.0_tajawal_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Readex Pro | glyph files | no | 2 | off | Arabic | 12 blank | [png](docs/results/shots/maplibregl_6.23.1_readex-pro_glyphs_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Readex Pro | font-faces | no | 2 | off | Arabic | 9 wrong, 2 gaps, 1 flaw | [png](docs/results/shots/maplibregl_6.23.1_readex-pro_font-faces_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Readex Pro | CSS font | no | 2 | off | Arabic | 9 wrong, 2 gaps, 1 flaw | [png](docs/results/shots/maplibregl_6.23.1_readex-pro_local_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Readex Pro | glyph files | 0.3.0 | 2 | off | Arabic | 12 blank | [png](docs/results/shots/maplibregl_5.23.0_readex-pro_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Readex Pro | CSS font | 0.3.0 | 2 | off | Arabic | 9 wrong, 3 gaps | [png](docs/results/shots/maplibregl_5.23.0_readex-pro_local_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Noto Sans Arabic | font-faces | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.8.0_noto-sans-arabic_font-faces_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Cairo | font-faces | 0.3.0 | 2 | off | Arabic | 1 gaps, 8 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.8.0_cairo_font-faces_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.8.0 | Readex Pro | font-faces | 0.3.0 | 2 | off | Arabic | 9 wrong, 2 gaps, 1 flaw | [png](docs/results/shots/maplibregl_6.8.0_readex-pro_font-faces_rtlplugin_halo2_nowrap_ar.png) |

## Two fonts in one label

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files, baseline per font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs-asc_noplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files, baseline per font | no | 2 | off | Arabic over English | 12 shifted | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs-asc_noplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 6.23.1 | Noto Sans Arabic | glyph files, baseline per font | no | 2 | off | Arabic (English) | 12 shifted | [png](docs/results/shots/maplibregl_6.23.1_noto-sans-arabic_glyphs-asc_noplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 6.23.1 | Noto Naskh Arabic | glyph files, baseline per font | no | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-naskh-arabic_glyphs-asc_noplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 6.23.1 | Noto Naskh Arabic | glyph files | no | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_6.23.1_noto-naskh-arabic_glyphs_noplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 6.23.1 | Cairo | font-faces | no | 2 | off | Arabic (English) | 1 wrong, 8 flaw, 3 ok | [png](docs/results/shots/maplibregl_6.23.1_cairo_font-faces_noplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files, baseline per font | 0.3.0 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs-asc_rtlplugin_halo2_nowrap_ar.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files, baseline per font | 0.3.0 | 2 | off | Arabic over English | 12 shifted | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs-asc_rtlplugin_halo2_nowrap_lines.png) |
| MapLibre GL JS 5.23.0 | Noto Sans Arabic | glyph files, baseline per font | 0.3.0 | 2 | off | Arabic (English) | 12 shifted | [png](docs/results/shots/maplibregl_5.23.0_noto-sans-arabic_glyphs-asc_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 5.23.0 | Noto Naskh Arabic | glyph files, baseline per font | 0.3.0 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-naskh-arabic_glyphs-asc_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 5.23.0 | Noto Naskh Arabic | glyph files | 0.3.0 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/maplibregl_5.23.0_noto-naskh-arabic_glyphs_rtlplugin_halo2_nowrap_inline.png) |
| MapLibre GL JS 5.23.0 | Cairo | font-faces | 0.3.0 | 2 | off | Arabic (English) | not offered: maplibre-gl 5.23.0 has no "font-faces" (added in MapLibre GL JS 6.7.0) |  |

## Other libraries

| Library | Font | Glyphs from | Plugin | Halo | Wrap | Text | Verdict, of 12 names | Picture |
|---|---|---|---|---:|---|---|---|---|
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.2.3 | 0 | off | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin_halo0_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.2.3 | 1 | off | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin_halo1_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_noplugin_halo2_nowrap_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | 7 em | Arabic | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin_halo2_wrap7_ar.png) |
| Mapbox GL JS 1.13.3 | Noto Sans Arabic | glyph files | 0.2.3 | 2 | off | Arabic (English) | 12 ok | [png](docs/results/shots/mapboxgl_1.13.3_noto-sans-arabic_glyphs_rtlplugin_halo2_nowrap_inline.png) |
| OpenLayers 10.11.0 | Noto Sans Arabic | CSS font | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/ol_10.11.0_noto-sans-arabic_local_noplugin_halo0_nowrap_ar.png) |
| OpenLayers 10.11.0 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/ol_10.11.0_noto-sans-arabic_local_noplugin_halo2_nowrap_ar.png) |
| OpenLayers 10.11.0 | Cairo | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/ol_10.11.0_cairo_local_noplugin_halo2_nowrap_ar.png) |
| OpenLayers 10.11.0 | Noto Naskh Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/ol_10.11.0_noto-naskh-arabic_local_noplugin_halo2_nowrap_ar.png) |
| OpenLayers 10.11.0 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English) | 12 ltr | [png](docs/results/shots/ol_10.11.0_noto-sans-arabic_local_noplugin_halo2_nowrap_inline.png) |
| Leaflet 1.9.4 | Noto Sans Arabic | CSS font | no | 0 | off | Arabic | 12 ok | [png](docs/results/shots/leaflet_1.9.4_noto-sans-arabic_local_noplugin_halo0_nowrap_ar.png) |
| Leaflet 1.9.4 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/leaflet_1.9.4_noto-sans-arabic_local_noplugin_halo2_nowrap_ar.png) |
| Leaflet 1.9.4 | Cairo | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/leaflet_1.9.4_cairo_local_noplugin_halo2_nowrap_ar.png) |
| Leaflet 1.9.4 | Noto Naskh Arabic | CSS font | no | 2 | off | Arabic | 12 ok | [png](docs/results/shots/leaflet_1.9.4_noto-naskh-arabic_local_noplugin_halo2_nowrap_ar.png) |
| Leaflet 1.9.4 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English) | 12 ltr | [png](docs/results/shots/leaflet_1.9.4_noto-sans-arabic_local_noplugin_halo2_nowrap_inline.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | no | 0 | off | Arabic | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_noplugin_halo0_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_noplugin_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Cairo | CSS font | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_cairo_local_noplugin_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Naskh Arabic | CSS font | no | 2 | off | Arabic | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_noto-naskh-arabic_local_noplugin_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English) | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_noplugin_halo2_nowrap_inline.png) |
| OpenLayers 10.11.0 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English), page right-to-left | 12 ok | [png](docs/results/shots/ol_10.11.0_noto-sans-arabic_local_noplugin_halo2_nowrap_inline_dirpage.png) |
| OpenLayers 10.11.0 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English), text in U+2067…U+2069 | 12 ok | [png](docs/results/shots/ol_10.11.0_noto-sans-arabic_local_noplugin_halo2_nowrap_inline_dirisolate.png) |
| Leaflet 1.9.4 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English), page right-to-left | 12 ok | [png](docs/results/shots/leaflet_1.9.4_noto-sans-arabic_local_noplugin_halo2_nowrap_inline_dirpage.png) |
| Leaflet 1.9.4 | Noto Sans Arabic | CSS font | no | 2 | off | Arabic (English), text in U+2067…U+2069 | 12 ok | [png](docs/results/shots/leaflet_1.9.4_noto-sans-arabic_local_noplugin_halo2_nowrap_inline_dirisolate.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | no | 2 | 7 em | Arabic | 12 wrong | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_noplugin_halo2_wrap7_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | 0.2.3 | 2 | off | Arabic | 12 ok | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_rtlplugin_halo2_nowrap_ar.png) |
| deck.gl TextLayer 9.4.3 | Noto Sans Arabic | CSS font | 0.2.3 | 2 | off | Arabic (English) | 1 flaw, 11 ok | [png](docs/results/shots/deckgl_9.4.3_noto-sans-arabic_local_rtlplugin_halo2_nowrap_inline.png) |
| deck.gl TextLayer 9.4.3 | Cairo | CSS font | 0.2.3 | 2 | off | Arabic | 3 gaps, 6 flaw, 3 ok | [png](docs/results/shots/deckgl_9.4.3_cairo_local_rtlplugin_halo2_nowrap_ar.png) |
