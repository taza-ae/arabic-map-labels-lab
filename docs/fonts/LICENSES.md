# Fonts in this folder

All seven fonts are under the SIL Open Font License 1.1. Each has its licence text, with its copyright line, in the
file named in the last column. They are here unchanged, as downloaded; the checksums are in
[`SOURCES.md`](../../SOURCES.md).

| File | Font | Version | Copyright | Licence text |
|---|---|---|---|---|
| `NotoSansArabic-Regular.ttf` | Noto Sans Arabic | 2.013 | The Noto Project Authors | [`OFL-notosansarabic.txt`](OFL-notosansarabic.txt) |
| `NotoNaskhArabic-Regular.ttf` | Noto Naskh Arabic | 2.021 | The Noto Project Authors | [`OFL-notonaskharabic.txt`](OFL-notonaskharabic.txt) |
| `NotoSans-Regular.ttf` | Noto Sans | 2.015 | The Noto Project Authors | [`OFL-notosans.txt`](OFL-notosans.txt) |
| `Vazirmatn-Regular.ttf` | Vazirmatn | 33.003 | The Vazirmatn Project Authors | [`OFL-vazirmatn.txt`](OFL-vazirmatn.txt) |
| `Cairo-Regular.ttf` | Cairo | 3.130 | The Cairo Project Authors | [`OFL-cairo.txt`](OFL-cairo.txt) |
| `Tajawal-Regular.ttf` | Tajawal | 1.700 | Boutros International | [`OFL-tajawal.txt`](OFL-tajawal.txt) |
| `ReadexPro-Regular.ttf` | Readex Pro | 1.205 | The Readex Pro Project Authors | [`OFL-readexpro.txt`](OFL-readexpro.txt) |

The glyph files in [`../glyphs/`](../glyphs/) are these fonts in the signed-distance-field format that MapLibre GL JS and
Mapbox GL JS read. They are made by [`tools/build_glyphs.mjs`](../../tools/build_glyphs.mjs) and stay under the same
licence. A stack keeps the name of its font, as the map libraries find glyphs by font name. Only Readex Pro declares a
Reserved Font Name ("RevReading Lexend"), and the lab does not use it.

A font whose licence reserves the name it is published under cannot be given to a map as glyph files under that name,
so such fonts are left out of the lab.
