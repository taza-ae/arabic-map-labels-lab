// "Copy a minimal reproduction": a style JSON for the style-driven libraries, and a
// complete one-file page for every library. Both point at the public copy of the lab's
// glyph and font files, so they work from a bug tracker, a pastebin or a local file.
import { CDN, COLORS, PUBLIC_BASE, VIEW, atLeast, fontOf, geometry, labelText, normalise, pickLabels, pluginVersion } from './layout.js';
import { glStyle, rtlPluginUrl } from './adapters.js';
import { FALLBACK } from './fonts.js';

function sheet(config, labels) {
  const cfg = normalise({ ...config, w: 600, cols: 1 });
  const chosen = pickLabels(labels, cfg);
  const geo = geometry(cfg, chosen.length);
  const items = chosen.map((l, i) => ({ text: labelText(l, cfg), x: geo.cells[i].cx, y: geo.cells[i].cy }));
  return { cfg, geo, items };
}

const cssFonts = (cfg) => {
  const f = fontOf(cfg);
  return `@font-face { font-family: "${f.family}"; src: url("${PUBLIC_BASE}fonts/${f.file}"); }\n` +
    `  @font-face { font-family: "${FALLBACK.family}"; src: url("${PUBLIC_BASE}fonts/${FALLBACK.file}"); }`;
};

export function reproStyle(config, labels) {
  const { cfg, geo, items } = sheet(config, labels);
  if (cfg.lib !== 'maplibre-gl' && cfg.lib !== 'mapbox-gl') return null;
  const style = glStyle(cfg, items, geo, PUBLIC_BASE);
  if (cfg.delivery === 'local') {
    const f = fontOf(cfg);
    style.layers[1].layout['text-font'] = [f.family, FALLBACK.family];
  }
  return {
    version: 8,
    metadata: {
      'lab:library': `${cfg.lib}@${cfg.v}`,
      'lab:right-to-left-plugin': cfg.rtl === 'plugin' ? rtlPluginUrl(cfg) : 'not loaded',
      'lab:view': { center: VIEW.center, zoom: VIEW.zoom, width: geo.W, height: geo.H },
      'lab:made-with': PUBLIC_BASE,
    },
    ...Object.fromEntries(Object.entries(style).filter(([k]) => k !== 'version')),
  };
}

export function reproPage(config, labels) {
  const { cfg, geo, items } = sheet(config, labels);
  const f = fontOf(cfg);
  const family = `"${f.family}", "${FALLBACK.family}"`;
  const head = (extra) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${cfg.lib} ${cfg.v}: Arabic label reproduction</title>
<style>
  ${cssFonts(cfg)}
  body { margin: 0; font: 14px system-ui, sans-serif; }
  #map { position: relative; width: ${geo.W}px; height: ${geo.H}px; background: ${COLORS.background}; }
  .ref { width: ${geo.W}px; box-sizing: border-box; unicode-bidi: plaintext; text-align: center; padding: 8px 16px; font: ${cfg.size}px/1.4 ${family.replace(/"/g, "'")}; white-space: pre-line; }
  p { margin: 8px 16px; }
</style>${extra || ''}
</head>
<body>
<p>Top: ${cfg.lib} ${cfg.v}. Bottom: the same text drawn by the browser in the same font file.</p>
<div id="map"></div>
<div class="ref">${items.map(i => i.text).join('\n')}</div>`;
  const tail = '\n</body>\n</html>\n';
  const pageDir = cfg.dir === 'page' ? "  document.documentElement.dir = 'rtl';\n" : '';
  const data = JSON.stringify(items.map(i => ({ text: i.text, x: i.x, y: i.y })), null, 1);

  if (cfg.lib === 'maplibre-gl' || cfg.lib === 'mapbox-gl') {
    const style = reproStyle(config, labels);
    const g = cfg.lib === 'mapbox-gl' ? 'mapboxgl' : 'maplibregl';
    const esm = cfg.lib === 'maplibre-gl' && atLeast(cfg.v, '6.0.0');
    const pkg = `${CDN}${cfg.lib}@${cfg.v}/dist/${cfg.lib}`;
    const plugin = cfg.rtl === 'plugin'
      ? (cfg.lib === 'mapbox-gl' || !atLeast(cfg.v, '4.0.0')
        ? `  ${g}.setRTLTextPlugin(${JSON.stringify(rtlPluginUrl(cfg))}, null, false);\n`
        : `  await ${g}.setRTLTextPlugin(${JSON.stringify(rtlPluginUrl(cfg))}, false).catch(e => console.error(e));\n`)
      : '';
    const fonts = cfg.delivery === 'local' ? `  await Promise.all([document.fonts.load('${cfg.size}px "${f.family}"', 'ا'), document.fonts.load('${cfg.size}px "${FALLBACK.family}"', 'A')]);\n` : '';
    const body = `${plugin}${fonts}  new ${g}.Map({ container: 'map', center: ${JSON.stringify(VIEW.center)}, zoom: ${VIEW.zoom}, interactive: false, fadeDuration: 0, style });`;
    return head(`\n<link rel="stylesheet" href="${pkg}.css">${esm ? '' : `\n<script src="${pkg}.js"></script>`}`) +
      `\n<script type="module">\n${esm ? `  import * as ${g} from '${pkg}.mjs';\n` : ''}  const style = ${JSON.stringify(style, null, 1).replace(/\n/g, '\n  ')};\n${body}\n</script>` + tail;
  }
  if (cfg.lib === 'ol') {
    return head(`\n<script src="${CDN}ol@${cfg.v}/dist/ol.js"></script>`) + `
<script type="module">
${pageDir}  await document.fonts.load('${cfg.size}px "${f.family}"', 'ا');
  const items = ${data};
  const features = items.map(it => {
    const f = new ol.Feature(new ol.geom.Point([it.x - ${geo.W / 2}, ${geo.H / 2} - it.y]));
    f.setStyle(new ol.style.Style({ text: new ol.style.Text({
      text: it.text, font: "${cfg.size}px ${family.replace(/"/g, "'")}", textAlign: 'center', textBaseline: 'middle',
      fill: new ol.style.Fill({ color: '${COLORS.text}' }),
      stroke: new ol.style.Stroke({ color: '${COLORS.halo}', width: ${cfg.halo * 2} }) }) }));
    return f;
  });
  new ol.Map({ target: 'map', controls: [], interactions: [],
    layers: [new ol.layer.Vector({ source: new ol.source.Vector({ features }) })],
    view: new ol.View({ center: [0, 0], resolution: 1, projection: new ol.proj.Projection({ code: 'stage', units: 'pixels', extent: [-1e4, -1e4, 1e4, 1e4] }) }) });
</script>` + tail;
  }
  if (cfg.lib === 'leaflet') {
    return head(`\n<link rel="stylesheet" href="${CDN}leaflet@${cfg.v}/dist/leaflet.css">\n<script src="${CDN}leaflet@${cfg.v}/dist/leaflet.js"></script>\n<style>.lab-icon { background: none; border: 0; } .lab-label { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); white-space: pre; font: ${cfg.size}px/1.2 ${family.replace(/"/g, "'")}; color: ${COLORS.text}; -webkit-text-stroke: ${cfg.halo * 2}px ${COLORS.halo}; paint-order: stroke fill; }</style>`) + `
<script type="module">
${pageDir}  const items = ${data};
  const map = L.map('map', { crs: L.CRS.Simple, center: [${-geo.H / 2}, ${geo.W / 2}], zoom: 0, zoomControl: false, attributionControl: false });
  for (const it of items) L.marker([-it.y, it.x], { icon: L.divIcon({ className: 'lab-icon', iconSize: [0, 0], html: '<span class="lab-label">' + it.text + '</span>' }) }).addTo(map);
</script>` + tail;
  }
  if (cfg.lib === 'deck.gl') {
    const pre = cfg.rtl === 'plugin';
    const esm = pre && atLeast(pluginVersion(cfg), '1.0.0');   // an ES module: imported, not registered
    return head(`\n<script src="${CDN}deck.gl@${cfg.v}/dist.min.js"></script>${pre && !esm ? `\n<script>let rtl; self.registerRTLTextPlugin = (p) => { rtl = p; };</script>\n<script src="${rtlPluginUrl(cfg)}"></script>` : ''}`) + `
<script type="module">
${esm ? `  import * as rtl from '${rtlPluginUrl(cfg)}';\n` : ''}  await document.fonts.load('${cfg.size}px "${f.family}"', 'ا');
  const items = ${data};${pre ? `
  // Shape and reorder the text before the TextLayer sees it.
  for (const it of items) it.text = rtl.processBidirectionalText(rtl.applyArabicShaping(it.text), []).join('\\n');` : ''}
  new deck.Deck({
    parent: document.getElementById('map'), width: ${geo.W}, height: ${geo.H},
    views: new deck.OrthographicView({ flipY: true }),
    initialViewState: { target: [${geo.W / 2}, ${geo.H / 2}, 0], zoom: 0 },
    layers: [new deck.TextLayer({
      id: 'labels', data: items, getPosition: d => [d.x, d.y], getText: d => d.text,
      getSize: ${cfg.size}, getColor: [22, 22, 22], fontFamily: "${family.replace(/"/g, "'")}",
      characterSet: 'auto', fontSettings: { sdf: ${cfg.halo > 0} }, outlineWidth: ${cfg.halo}, outlineColor: [255, 255, 255],
    })],
  });
</script>` + tail;
  }
  return null;
}
