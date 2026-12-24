# Data dictionary

## `docs/data/labels.json`

Made by `tools/build_labels.py` from [`dubai-area-names`](https://github.com/taza-ae/dubai-area-names).

| Field | Type | Meaning |
|---|---|---|
| `source`, `source_url` | text | where the names come from |
| `labels[].slug` | text | the area's id in `dubai-area-names` |
| `labels[].en` | text | official English name |
| `labels[].ar` | text | official Arabic name, as the Dubai Land Department writes it |
| `labels[].tests` | text | what this name tests in a map label |
| `labels[].lon`, `labels[].lat` | number | a label point inside the area (WGS 84), where the source has one |

## `docs/data/fonts.json`

Made by `tools/build_glyphs.mjs`: what each font carries, read from the font file.

| Field | Meaning |
|---|---|
| `id`, `family`, `file` | the font and its file in `docs/fonts/` |
| `glyph_stack` | name of its glyph stack in `docs/glyphs/` |
| `arabic_letters_0621_064A`, `arabic_letters_total` | Arabic letters U+0621 to U+064A that the font maps, of 36 |
| `presentation_forms_b_FE70_FEFC`, `presentation_forms_b_total` | Arabic Presentation Forms-B that the font maps, of 141: the isolated, initial, medial and final shapes a glyph-file map draws |
| `isolated_forms_missing` | true when the font maps none of them |
| `lam_alef_mapped`, `lam_alef_empty` | lam-alef ligatures U+FEF5 to U+FEFC mapped, and how many of those have no outline |
| `presentation_forms_a_FB50_FDFF` | Presentation Forms-A mapped |
| `basic_latin` | Basic Latin letters and digits the font has of its own |
| `ascender_px_at_24` | the font's ascender at 24 px, which node-fontnik uses as the top line of a glyph |
| `ascender_stack` | name of the second build of the stack, with glyph tops measured from each font's own ascender (two fonts only) |
| `glyphs_in_pbf`, `glyphs_borrowed_from_noto_sans`, `pbf_bytes` | size of the glyph stack |

## `docs/glyphs/<stack>/<range>.pbf`

Glyph files in the format MapLibre GL JS and Mapbox GL JS read: one file per 256 code points, each glyph a
signed-distance-field bitmap at 24 px with a 3 px border. Ranges built: 0, 1536, 8192, 64256, 65024.

## `docs/results/results.json`

Made by `node tests/run.mjs --update`. The measures are defined in [`METHOD.md`](METHOD.md).

| Field | Meaning |
|---|---|
| `made_with` | browser build, Playwright version, pixel ratio and text size of the run |
| `sheets[].id` | name of the sheet; its picture is `docs/results/shots/<id>.png` |
| `sheets[].group` | part of the matrix: `versions`, `halo`, `wrap`, `mixed`, `fonts`, `baseline`, `other`, `plugin` |
| `sheets[].cfg.lib`, `.v` | npm package and version |
| `sheets[].cfg.font` | font id |
| `sheets[].cfg.delivery` | `glyphs` (glyph files, one baseline), `glyphs-asc` (glyph files, a baseline per font), `font-faces` (font file through the style's `font-faces`), `local` (CSS font, no glyph files) |
| `sheets[].cfg.rtl` | `plugin` when the sheet asks for the right-to-left text plugin, else `none` |
| `sheets[].cfg.plugin` | version of `@mapbox/mapbox-gl-rtl-text` asked for (sheets with `rtl` = `plugin`) |
| `sheets[].cfg.halo` | halo width in px |
| `sheets[].cfg.wrap` | wrap width in em, 0 for none |
| `sheets[].cfg.text` | `ar`, `lines` (Arabic over English) or `inline` (Arabic, English in brackets) |
| `sheets[].cfg.dir` | `default`, `page` (the page is right-to-left) or `isolate` (text wrapped in U+2067 and U+2069) |
| `sheets[].status` | `drawn`, `unsupported` (the version does not offer the setting) or `error`; `note` says why |
| `sheets[].verdict`, `.counts` | the sheet's verdict and the number of labels with each verdict |
| `sheets[].labels[].slug` | the place name |
| `…precision`, `…recall` | likeness to the reference, 0 to 1 |
| `…parts_map`, `…parts_ref` | pieces of ink in the library's picture and in the reference at the same boldness |
| `…parts_plain` | pieces of the same label drawn without a halo (sheets with a halo) |
| `…soft_map`, `…soft_ref` | pieces when faint ink counts (sheets without a halo, when the piece counts differ) |
| `…ltr_precision`, `…ltr_recall` | likeness to the left-to-right reference (mixed labels that are not `ok`) |
| `…loose_precision`, `…loose_recall` | likeness with pieces free to move up and down (labels that are not `ok`) |
| `…ink` | library ink divided by reference ink |
| `…lines` | lines in the closest reference |
| `…verdict` | `ok`, `cut`, `ltr`, `shifted`, `flaw`, `gaps`, `wrong` or `blank` |
| `sheets[].library_errors` | messages the library reported while drawing or while loading the plugin, if any |
