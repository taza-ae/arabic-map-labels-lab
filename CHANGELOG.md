# Changelog

## 1.1.1

No change to the data, the tables or the code: the release that is archived on Zenodo, so that this work can be cited
by DOI.

## 1.1.0

- Version 1.0.0 of `mapbox-gl-rtl-text` tested with every library that needs the plugin. It is an ES module and does not
  load through `setRTLTextPlugin`: the names stay broken on MapLibre GL JS 4.7.1 to 6.8.0, and are not drawn at all on
  3.6.2 and Mapbox GL JS 1.13.3. With deck.gl it works.
- 21 new sheets: plugin versions 0.2.3, 0.3.0, 0.4.0 and 1.0.0 side by side, 154 sheets in all. No older verdict changed.
- The guide says which version to load, and to write it into the address of the file.
- The stand has a choice of plugin version. A plugin that does not load no longer stops the sheet: the map is drawn as a
  visitor would see it, with the library's message above it.
- `tests/plugin.mjs` checks that all four versions shape and order the names the same way.
- The results name the plugin version of every sheet.

## 1.0.0

- The stand: MapLibre GL JS, Mapbox GL JS 1.13.3, OpenLayers, Leaflet and the deck.gl TextLayer, six Arabic fonts,
  twelve bilingual place names, and a button that copies a minimal reproduction.
- 133 measured sheets with a stored picture each, and a check that draws them again and fails on a change.
- The guide "How to get Arabic labels right on a web map".
- The state of each fault in its own project, in `upstream/`.
