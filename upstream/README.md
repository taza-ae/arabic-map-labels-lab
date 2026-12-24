# Where each fault stands in its own project

State of the trackers on 23 and 24 December 2026. Every fault that runs in a browser can be opened on the stand and
copied as a one-file page with the *Copy* buttons.

| Fault | Seen in the lab | State in the project | Left to report |
|---|---|---|---|
| A constant halo of 1 px or less cuts the joins | MapLibre GL JS 5.24.0 to 6.18.0, 12 of 12 names at 1 px | [#8949](https://github.com/maplibre/maplibre-gl-js/issues/8949), closed by [#9009](https://github.com/maplibre/maplibre-gl-js/pull/9009), released in 6.19.0 | nothing: upgrade |
| `font-faces` or CSS fonts: a form the font lacks is drawn from the next font | MapLibre GL JS 6.23.1, Cairo, Tajawal and Readex Pro | [#9233](https://github.com/maplibre/maplibre-gl-js/issues/9233), open, with a proposed change in [#9234](https://github.com/maplibre/maplibre-gl-js/pull/9234) | nothing: already described |
| Right-to-left glyphs reversed with `font-faces` on iOS | not tested, no browser is involved | [maplibre-native #4513](https://github.com/maplibre/maplibre-native/issues/4513), open | nothing: already described |
| Two fonts of one glyph stack sit at two heights | glyph files with a line per font, 12 of 12 mixed names | known: [mapbox-gl-js #8781](https://github.com/mapbox/mapbox-gl-js/pull/8781) and [node-fontnik #160](https://github.com/mapbox/node-fontnik/pull/160) deal with font metrics for mixed fonts | nothing: see the guide, section 5 |
| `TextLayer` draws Arabic as loose letters from left to right | deck.gl 9.4.3, 12 of 12 names | known limit: [discussion #6302](https://github.com/visgl/deck.gl/discussions/6302), [#7448](https://github.com/visgl/deck.gl/issues/7448). The documentation does not mention it | nothing: a documentation note is proposed in [#11847](https://github.com/visgl/deck.gl/pull/11847), background in [`deck-gl-textlayer-docs.md`](deck-gl-textlayer-docs.md) |
| Version 1.0.0 of the right-to-left text plugin does not load in a map | MapLibre GL JS 3.6.2 to 6.8.0 and Mapbox GL JS 1.13.3, 12 of 12 names wrong or not drawn | a change of the package: it became an ES module, and its [README](https://github.com/mapbox/mapbox-gl-rtl-text#usage) names 0.4.0 for Mapbox GL JS 3 | nothing: name an older version, see the guide, section 2 |
| A mixed label takes its direction from the page | OpenLayers 10.11.0 and Leaflet 1.9.4, 12 of 12 names | the normal behaviour of canvas and HTML text | nothing: see the guide, section 6 |

Pages in this folder:

- [`repro-maplibre-halo.html`](repro-maplibre-halo.html): 6.18.0, halo 1 px, one name
- [`repro-deckgl-arabic.html`](repro-deckgl-arabic.html): deck.gl 9.4.3 as it is
- [`repro-deckgl-arabic-shaped.html`](repro-deckgl-arabic-shaped.html): the same with the text shaped first

They load the fonts from the public copy of the stand. `node tools/build_repros.mjs` writes them again.
