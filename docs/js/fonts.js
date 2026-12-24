// The fonts the lab tests. All are under the SIL Open Font License 1.1 and none has a
// Reserved Font Name that the lab uses (see SOURCES.md and docs/fonts/LICENSES.md).
export const FALLBACK = { id: 'noto-sans', family: 'Noto Sans', file: 'NotoSans-Regular.ttf' };

export const FONTS = [
  { id: 'noto-sans-arabic', family: 'Noto Sans Arabic', file: 'NotoSansArabic-Regular.ttf' },
  { id: 'noto-naskh-arabic', family: 'Noto Naskh Arabic', file: 'NotoNaskhArabic-Regular.ttf' },
  { id: 'vazirmatn', family: 'Vazirmatn', file: 'Vazirmatn-Regular.ttf' },
  { id: 'cairo', family: 'Cairo', file: 'Cairo-Regular.ttf' },
  { id: 'tajawal', family: 'Tajawal', file: 'Tajawal-Regular.ttf' },
  { id: 'readex-pro', family: 'Readex Pro', file: 'ReadexPro-Regular.ttf' },
];

// Glyph ranges (256 code points each) that Arabic and mixed Arabic/English labels can ask for.
export const RANGES = [0, 1536, 8192, 64256, 65024];

// Stacks that take their Latin letters from Noto Sans also exist in a second build, with
// the glyph tops measured from each font's own ascender (see tools/build_glyphs.mjs).
export const TWO_FACE = ['noto-sans-arabic', 'noto-naskh-arabic'];

// The name the lab gives a family in CSS, so that a font installed on the computer under
// the same name can never be used by accident.
export const cssFamily = (f) => `Lab ${f.family}`;
