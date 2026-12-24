# deck.gl: say in the TextLayer documentation that right-to-left scripts need shaping first

Project: [visgl/deck.gl](https://github.com/visgl/deck.gl). Kind: documentation. State: proposed in
[#11847](https://github.com/visgl/deck.gl/pull/11847), open.

**Title:** docs(TextLayer): note that Arabic and other joined scripts must be shaped first

**Text:**

`TextLayer` places characters one at a time from the font atlas, so it neither joins Arabic letters nor reorders
right-to-left text. This was confirmed in discussion #6302, and #7448 was closed with a link to it, but the
[TextLayer page](https://deck.gl/docs/api-reference/layers/text-layer) does not mention it, so people meet it as a bug.

Steps to see it on 9.4.3: open `repro-deckgl-arabic.html`. The top line is the layer, the bottom line is the same text
drawn by the browser. The letters are separate and run from left to right.

The workaround from the discussion works. `repro-deckgl-arabic-shaped.html` passes the text through the two functions
of `@mapbox/mapbox-gl-rtl-text` before the layer sees it. Of twelve Arabic place names, all twelve then match the
browser's text; without it, none do.

Suggested note for the page, under the remarks on `characterSet`:

> **Right-to-left and joined scripts.** `TextLayer` draws characters in the order they are given and does not shape
> them. Arabic text has to be shaped and reordered before it is passed to `getText`, for example with
> `applyArabicShaping` and `processBidirectionalText` from `@mapbox/mapbox-gl-rtl-text`, and drawn in a font that
> contains the Arabic Presentation Forms-B. Set `characterSet` to `'auto'` as well.
