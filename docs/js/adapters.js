// One small adapter per library. Each takes a stage element, a config and the list of
// label items ({text, x, y}) and draws the labels the way an ordinary user of that
// library would: no private API, no patched build.
import { CDN, COLORS, PLUGIN, VIEW, abilities, atLeast, baseDirection, fontOf, pluginVersion, unproject } from './layout.js';
import { FALLBACK, TWO_FACE, cssFamily } from './fonts.js';

const here = new URL('..', import.meta.url).href;   // the folder that holds fonts/ and glyphs/
const WRAP_OFF = 100;                                 // ems: wider than any label in the lab

const script = (src) => new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = src; s.onload = ok; s.onerror = () => fail(new Error(`could not load ${src}`));
  document.head.append(s);
});
const css = (href) => new Promise((ok) => {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.onload = ok; l.onerror = ok;
  document.head.append(l);
});
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const frames = (n = 2) => new Promise(r => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });

// Load the font files into the page under lab-only family names.
export async function loadCssFonts(cfg) {
  const f = fontOf(cfg);
  const faces = [[cssFamily(f), f.file], [cssFamily(FALLBACK), FALLBACK.file]];
  await Promise.all(faces.map(async ([family, file]) => {
    const face = new FontFace(family, `url("${here}fonts/${file}")`);
    document.fonts.add(await face.load());
  }));
  return `"${cssFamily(f)}", "${cssFamily(FALLBACK)}"`;
}

// ---------------------------------------------------------------- MapLibre GL JS, Mapbox GL JS
export function glStyle(cfg, items, geo, base = here) {
  const f = fontOf(cfg);
  const style = { version: 8 };
  let textFont;
  if (cfg.delivery === 'glyphs' || cfg.delivery === 'glyphs-asc') {
    style.glyphs = `${base}glyphs/{fontstack}/{range}.pbf`;
    textFont = [`${f.family} Regular${cfg.delivery === 'glyphs-asc' ? ' Ascender' : ''}`];
  } else if (cfg.delivery === 'font-faces') {
    style.glyphs = `${base}glyphs/{fontstack}/{range}.pbf`;
    style['font-faces'] = { [f.family]: `${base}fonts/${f.file}`, [FALLBACK.family]: `${base}fonts/${FALLBACK.file}` };
    textFont = [f.family, FALLBACK.family];
  } else {
    textFont = [cssFamily(f), cssFamily(FALLBACK)];   // no "glyphs": text from CSS fonts
  }
  style.sources = {
    labels: {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: items.map(it => ({
          type: 'Feature', properties: { name: it.text },
          geometry: { type: 'Point', coordinates: unproject(it.x, it.y, geo.W, geo.H) },
        })),
      },
    },
  };
  style.layers = [
    { id: 'background', type: 'background', paint: { 'background-color': COLORS.background } },
    {
      id: 'labels', type: 'symbol', source: 'labels',
      layout: {
        'text-field': ['get', 'name'], 'text-font': textFont, 'text-size': cfg.size,
        'text-max-width': cfg.wrap || WRAP_OFF, 'text-line-height': 1.2,
        'text-allow-overlap': true, 'text-ignore-placement': true,
      },
      paint: { 'text-color': COLORS.text, 'text-halo-color': COLORS.halo, 'text-halo-width': cfg.halo },
    },
  ];
  return style;
}

async function loadGl(cfg) {
  const pkg = `${CDN}${cfg.lib}@${cfg.v}/dist/`;
  if (cfg.lib === 'mapbox-gl') {
    await Promise.all([css(`${pkg}mapbox-gl.css`), script(`${pkg}mapbox-gl.js`)]);
    return window.mapboxgl;
  }
  await css(`${pkg}maplibre-gl.css`);
  if (atLeast(cfg.v, '6.0.0')) {
    const mod = await import(`${pkg}maplibre-gl.mjs`);
    return mod.default && mod.default.Map ? mod.default : mod;
  }
  await script(`${pkg}maplibre-gl.js`);
  return window.maplibregl;
}

export function rtlPluginUrl(cfg) {
  const v = pluginVersion(cfg);
  return `${CDN}@mapbox/mapbox-gl-rtl-text@${v}/${PLUGIN[v]}`;
}

async function gl(stage, cfg, items, geo) {
  const lib = await loadGl(cfg);
  const errors = [];
  // A plugin that does not load is not the end of the sheet: the map goes on without it, and
  // the sheet shows what a visitor would see. The library's own message is kept with it.
  if (cfg.rtl === 'plugin') try {
    const url = rtlPluginUrl(cfg);
    const r = lib.setRTLTextPlugin.length >= 3 || cfg.lib === 'mapbox-gl' || !atLeast(cfg.v, '4.0.0')
      ? lib.setRTLTextPlugin(url, () => {}, false) : lib.setRTLTextPlugin(url, false);
    if (r && r.then) await r;
    for (let i = 0; i < 100 && lib.getRTLTextPluginStatus() !== 'loaded'; i++) await sleep(50);
    if (lib.getRTLTextPluginStatus() !== 'loaded') throw new Error(`status: ${lib.getRTLTextPluginStatus()}`);
  } catch (e) { errors.push(`right-to-left plugin: ${e.message || e}`); }
  if (cfg.delivery === 'local') await loadCssFonts(cfg);
  const style = glStyle(cfg, items, geo);
  const map = new lib.Map({
    container: stage, style, center: VIEW.center, zoom: VIEW.zoom, interactive: false,
    attributionControl: false, fadeDuration: 0, pixelRatio: window.devicePixelRatio,
    preserveDrawingBuffer: true, canvasContextAttributes: { preserveDrawingBuffer: true },
  });
  map.on('error', (e) => errors.push((e.error && e.error.message) || String(e)));
  await new Promise((ok) => map.once('load', ok));
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  for (let i = 0; i < 40; i++) {
    if (map.loaded() && (!map.areTilesLoaded || map.areTilesLoaded())) break;
    await sleep(100);
  }
  await new Promise((ok) => { map.once('idle', ok); map.triggerRepaint(); setTimeout(ok, 4000); });
  await frames(3);
  return { style, errors, map };
}

// ---------------------------------------------------------------- OpenLayers
async function openlayers(stage, cfg, items, geo) {
  await Promise.all([css(`${CDN}ol@${cfg.v}/ol.css`), script(`${CDN}ol@${cfg.v}/dist/ol.js`)]);
  const family = await loadCssFonts(cfg);
  if (cfg.dir === 'page') document.documentElement.dir = 'rtl';
  const ol = window.ol;
  const features = items.map(it => {
    const f = new ol.Feature(new ol.geom.Point([it.x - geo.W / 2, geo.H / 2 - it.y]));
    f.setStyle(new ol.style.Style({
      text: new ol.style.Text({
        text: it.text, font: `${cfg.size}px ${family}`, textAlign: 'center', textBaseline: 'middle',
        fill: new ol.style.Fill({ color: COLORS.text }),
        stroke: cfg.halo ? new ol.style.Stroke({ color: COLORS.halo, width: cfg.halo * 2 }) : undefined,
      }),
    }));
    return f;
  });
  stage.style.background = COLORS.background;
  const map = new ol.Map({
    target: stage, controls: [], interactions: [], pixelRatio: window.devicePixelRatio,
    layers: [new ol.layer.Vector({ source: new ol.source.Vector({ features }), declutter: false })],
    view: new ol.View({ center: [0, 0], resolution: 1, projection: new ol.proj.Projection({ code: 'stage', units: 'pixels', extent: [-1e4, -1e4, 1e4, 1e4] }) }),
  });
  await new Promise(ok => { map.once('rendercomplete', ok); setTimeout(ok, 4000); });
  await frames(2);
  return { errors: [], map };
}

// ---------------------------------------------------------------- Leaflet
async function leaflet(stage, cfg, items, geo) {
  await Promise.all([css(`${CDN}leaflet@${cfg.v}/dist/leaflet.css`), script(`${CDN}leaflet@${cfg.v}/dist/leaflet.js`)]);
  const family = await loadCssFonts(cfg);
  if (cfg.dir === 'page') document.documentElement.dir = 'rtl';
  const L = window.L;
  stage.style.background = COLORS.background;
  const map = L.map(stage, {
    crs: L.CRS.Simple, center: [-geo.H / 2, geo.W / 2], zoom: 0, zoomControl: false, attributionControl: false,
    dragging: false, scrollWheelZoom: false, doubleClickZoom: false, keyboard: false, zoomAnimation: false,
  });
  for (const it of items) {
    const html = `<span class="lab-label" style="font:${cfg.size}px/1.2 ${family.replace(/"/g, "'")};color:${COLORS.text};` +
      `-webkit-text-stroke:${cfg.halo * 2}px ${COLORS.halo};paint-order:stroke fill">${it.text.replace(/\n/g, '<br>')}</span>`;
    L.marker([-it.y, it.x], { icon: L.divIcon({ className: 'lab-icon', html, iconSize: [0, 0] }), interactive: false }).addTo(map);
  }
  await frames(3);
  return { errors: [], map };
}

// ---------------------------------------------------------------- deck.gl
async function deckgl(stage, cfg, items, geo) {
  await script(`${CDN}deck.gl@${cfg.v}/dist.min.js`);
  const family = await loadCssFonts(cfg);
  const deck = window.deck;
  if (cfg.rtl === 'plugin') {
    // The workaround from deck.gl discussion 6302: shape and reorder the string first.
    let plugin = null;
    if (atLeast(pluginVersion(cfg), '1.0.0')) plugin = await import(rtlPluginUrl(cfg));
    else {
      window.registerRTLTextPlugin = (p) => { plugin = p; };
      await script(rtlPluginUrl(cfg));
    }
    if (!plugin) throw new Error('the right-to-left text plugin did not register');
    items = items.map(it => ({ ...it, text: plugin.processBidirectionalText(plugin.applyArabicShaping(it.text), []).join('\n') }));
  }
  const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  stage.style.background = COLORS.background;
  const layer = new deck.TextLayer({
    id: 'labels', data: items, getPosition: d => [d.x, d.y], getText: d => d.text,
    getSize: cfg.size, sizeUnits: 'pixels', getColor: rgb(COLORS.text), fontFamily: family,
    characterSet: 'auto', getTextAnchor: 'middle', getAlignmentBaseline: 'center', lineHeight: 1.2,
    fontSettings: { sdf: cfg.halo > 0, fontSize: 64, buffer: 8 },
    outlineWidth: cfg.halo, outlineColor: rgb(COLORS.halo),
    ...(cfg.wrap ? { wordBreak: 'break-word', maxWidth: cfg.wrap } : {}),
  });
  let done; const loaded = new Promise(r => { done = r; });
  const instance = new deck.Deck({
    parent: stage, width: geo.W, height: geo.H, controller: false, useDevicePixels: true,
    deviceProps: { webgl: { preserveDrawingBuffer: true } }, glOptions: { preserveDrawingBuffer: true },
    views: new deck.OrthographicView({ flipY: true }),
    initialViewState: { target: [geo.W / 2, geo.H / 2, 0], zoom: 0 },
    layers: [layer], onAfterRender: () => done(),
  });
  await Promise.race([loaded, sleep(5000)]);
  await sleep(300); await frames(3);
  return { errors: [], map: instance };
}

// ---------------------------------------------------------------- the browser itself
// The reference: the same strings set by the browser's own text engine (HarfBuzz and the
// Unicode bidi algorithm), which is what a correct map label has to look like.
async function browser(stage, cfg, items, geo) {
  const family = await loadCssFonts(cfg);
  stage.style.background = COLORS.background;
  for (const it of items) {
    const el = document.createElement('div');
    el.className = 'lab-ref';
    el.dir = baseDirection(it.text);
    el.style.cssText = `position:absolute;left:${it.x}px;top:${it.y}px;transform:translate(-50%,-50%);text-align:center;` +
      `font:${cfg.size}px/1.2 ${family};color:${COLORS.text};white-space:${cfg.wrap ? 'pre-line' : 'pre'};` +
      `${cfg.wrap ? `width:${cfg.wrap * cfg.size}px;` : ''}-webkit-text-stroke:${cfg.halo * 2}px ${COLORS.halo};paint-order:stroke fill;` +
      'unicode-bidi:plaintext';
    el.textContent = it.text;
    stage.append(el);
  }
  await frames(2);
  return { errors: [] };
}

export const ADAPTERS = { 'maplibre-gl': gl, 'mapbox-gl': gl, ol: openlayers, leaflet, 'deck.gl': deckgl, browser };

export function unsupported(cfg) {
  const a = abilities(cfg.lib, cfg.v);
  if (cfg.delivery === 'glyphs-asc' && !TWO_FACE.includes(cfg.font)) return `${fontOf(cfg).family} has its own Latin letters, so its stack has one baseline whichever tool builds it`;
  if (cfg.delivery === 'font-faces' && !a.fontFaces) return `${cfg.lib} ${cfg.v} has no "font-faces" (added in MapLibre GL JS 6.7.0)`;
  if (cfg.delivery === 'local' && !a.local) return `${cfg.lib} ${cfg.v} cannot draw all text from CSS fonts (added in MapLibre GL JS 5.11.0)`;
  if (cfg.wrap && !a.wrap) return `${cfg.lib} has no automatic line wrap for labels`;
  return null;
}
