// Draw one sheet: every chosen label, with one setting per dimension, on a plain stage.
import { geometry, labelText, normalise, pickLabels } from './layout.js';
import { ADAPTERS, unsupported } from './adapters.js';

export async function loadLabels() {
  const res = await fetch(new URL('../data/labels.json', import.meta.url));
  return (await res.json()).labels;
}

export async function renderSheet(stage, config, allLabels) {
  const cfg = normalise(config);
  const labels = pickLabels(allLabels, cfg);
  const geo = geometry(cfg, labels.length);
  const items = labels.map((l, i) => ({ slug: l.slug, text: labelText(l, cfg), x: geo.cells[i].cx, y: geo.cells[i].cy }));
  stage.style.width = `${geo.W}px`;
  stage.style.height = `${geo.H}px`;
  const why = unsupported(cfg);
  if (why) return { cfg, geo, items, unsupported: why, errors: [] };
  const out = await ADAPTERS[cfg.lib](stage, cfg, items, geo);
  return { cfg, geo, items, ...out };
}
