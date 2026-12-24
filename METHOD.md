# Method: how a label gets its verdict

No verdict in the lab is given by eye. Every sheet is drawn in a headless browser, every label on it is cut out and
measured against the same string drawn by the browser's own text engine, and the numbers decide. The code is in
[`tests/metrics.mjs`](tests/metrics.mjs) and [`tests/harness.mjs`](tests/harness.mjs); the limits below are the
constants in those files.

## 1. The sheet

A sheet is twelve place names on a plain grey stage, each centred in its own cell, drawn by one library with one
setting per dimension: version, font, where the glyphs come from, right-to-left plugin, halo width, line wrap, label
text (Arabic only, Arabic over English, Arabic with English in brackets) and, for the libraries that leave it to the
page, how the label is told its direction. There is no base map and no tiles: nothing but the labels.

The stage is drawn in three greys (background `#e2e2e2`, text `#161616`, halo `#ffffff`) at 30 px text size and device
pixel ratio 1, in Chromium with software WebGL, so the picture does not depend on a graphics card.

The matrix is not every combination of every setting. It is a base line for each library version, then one setting
changed at a time, plus the combinations where a known fault lives: 154 sheets, listed in
[`tests/matrix.mjs`](tests/matrix.mjs).

When a library cannot load the plugin version a sheet asks for, the map is drawn all the same, as a visitor would see it,
and the library's own message is kept with the result.

## 2. The reference

For each label the browser draws the same string in the same font file with canvas text, which means HarfBuzz shaping
and the Unicode bidirectional algorithm. That picture is the reference. Its base direction is the one the first strong
character gives (UAX #9, rules P2 and P3): a label that starts in Arabic runs from the right. A hard line break starts
a new paragraph with its own direction.

When the library wraps a label, the lab does not know where the library chose to break. It tries every way to break
the words into lines, keeps those with the number of lines and the width the library drew, and takes the closest one.
A library is never marked down for where it wraps, only for what the lines look like.

## 3. The measures

Both pictures are reduced to ink: pixels darker than the middle grey between text and background (luma under 125).

- **Likeness.** Each connected piece of ink (a group of joined letters, a dot, a Latin letter) may slide up to 6 px
  sideways and 2 px up or down to find its place in the other picture, with 1 px of tolerance around the ink. Map
  libraries round glyph advances and do not kern, so a correct label can be a few pixels wider than the browser's.
  `precision` is the share of the library's ink that finds a place in the reference; `recall` is the share of the
  reference's ink that the library drew.
- **Pieces.** The number of connected pieces of ink, counted for the library's picture and for the reference at the
  same boldness (the reference is thresholded so that it has the same amount of ink).
- **Pieces without a halo.** A sheet with a halo is drawn a second time with the halo set to 0, by the same library
  with the same settings. `parts_plain` is the number of pieces of that picture at the same boldness.
- **Loose likeness.** The same as likeness, with pieces free to slide 12 px up or down.
- **Left-to-right likeness.** For a one-paragraph label that starts in Arabic and also has Latin letters: likeness
  against the browser's picture of the same string with a left-to-right base direction.
- **Ink.** The library's ink divided by the reference's.

## 4. The verdict

Read in this order; the first rule that fits gives the verdict.

| Verdict | Rule | What it looks like |
|---|---|---|
| `blank` | ink under 0.25 | nothing, or next to nothing, is drawn |
| `ok` | precision and recall at least 0.99, not split | the reference |
| `cut` | precision and recall at least 0.9, and split | joined letters are split apart |
| `ltr` | left-to-right likeness at least 0.99 | every letter is right, but the line is laid out left to right: the Arabic does not start at the right |
| `shifted` | loose likeness at least 0.93 and at least 0.05 better than likeness | parts of the label sit at different heights |
| `flaw` | precision and recall at least 0.9 | nearly the reference: a letter or two come from another font, or a ligature is lost |
| `gaps` | precision at least 0.9 | what is drawn is right, but part of the label is missing |
| `wrong` | anything else | letters of the wrong shape or in the wrong order |

**Split** means: with a halo, at least 2 more pieces than the same label without a halo. Without a halo, at least 2
more pieces and 15% more pieces than the reference, both at normal darkness and when faint ink (luma under 185) counts
as ink. The second half of that rule keeps a thin font, whose hairlines come out paler in a distance-field renderer,
from being called cut.

The verdict of a sheet is the verdict that most of its faulty labels share; the count of every verdict is kept.

Where the limits sit: labels drawn with fonts that carry every form a map needs score 0.99 or more, almost all of
them 0.995 or more, while labels with one letter from the wrong font score under 0.99. The counts of the current run
are at the top of [`RESULTS.md`](RESULTS.md).

## 5. The regression check

`node tests/run.mjs` draws the whole matrix again and fails when

- a sheet's status changes (drawn, not offered by this version, error);
- a label's verdict differs from [`docs/results/results.json`](docs/results/results.json) and its measures moved too
  (precision or recall by more than 0.015, or pieces by more than 1). A label that sits on a limit and tips over with
  unchanged measures is reported, not failed;
- a label in the new picture is not the label in the stored picture (likeness under 0.95, pieces free to slide 2 px).

A sheet that differs is drawn a second time before it counts. The new pictures of failed sheets are written to
`test-output/`. `node tests/run.mjs --update` rewrites the results and pictures.

`node tests/unit.mjs` needs no browser: it checks the label and font data, parses every glyph file, re-counts the
presentation forms of each font, and tests the measures and the verdict rules on synthetic pictures.

## 6. Limits of the method

- The reference is Chromium's text. A fault that Chromium itself has would pass unseen.
- The stored pictures and verdicts were made on macOS. Chromium draws text a little differently on Linux, and 31
  labels on 17 of the 154 sheets get another verdict there. All 31 have a 2 px halo. For 26 only the kind or degree of the
  fault changes; five move between "ok" and "flaw". They are listed one by one in `tests/verdicts-linux.json`. The
  picture check in CI runs on Linux, accepts exactly those verdicts and fails on any other difference. Run
  `--update` on macOS.
- Software WebGL at pixel ratio 1 is the hardest case for thin strokes. On a phone screen at ratio 3 a thin halo
  fault is smaller in millimetres, not absent.
- One size (30 px) and one weight (Regular) of each font are drawn.
- Twelve names are a sample of Arabic, chosen to include the hard cases of Dubai's place names. They do not cover
  every letter pair, and no label is drawn along a line or rotated.
- The matrix covers browser libraries. Native map engines are out of reach of a web page.
