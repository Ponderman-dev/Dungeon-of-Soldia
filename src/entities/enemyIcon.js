// A small still picture of an enemy in a square box (the run summary: who a hero fell to, the bosses beaten). Its head; an
// enemy without a head part (slime, bat...) or listed in gameOver.json `iconWhole` is shown whole; `iconClose` = a close-up of some parts. Drawn from its own pixels,
// centred on what is really there, in whole pixel steps: small ones are drawn 2x / 3x so all look about equally big
// (user: 'not tidy and balance'), and nothing is ever drawn over the frame.
import { partArt, artPixels } from '../systems/pixelArt.js';
import { eliteSprite, eliteBodyColor } from '../systems/eliteFx.js';
import enemies from '../data/enemies.json';
import G from '../data/gameOver.json';

export const hasEnemyIcon = (id) => !!(enemies[id] && enemies[id].parts);

// (x, y) = the box's top left, `size` = its side, `line` = the frame colour, `element` = an elite's element (its colours).
export function enemyIcon(scene, id, x, y, size, line, element = null) {
  const I = G.icon, g = scene.add.graphics();
  g.fillStyle(line, 1).fillRect(x + 1, y, size - 2, size).fillRect(x, y + 1, size, size - 2); // corners nicked like the item icons
  g.fillStyle(Number(I.fill), 1).fillRect(x + I.frame, y + I.frame, size - 2 * I.frame, size - 2 * I.frame);
  const all = enemies[id].parts, head = all.head && !G.iconWhole.includes(id);
  const close = G.iconClose[id]; // a head that says too little alone (Ignatius): a close-up { parts, x, y, scale } round that spot of the body
  const names = close ? close.parts : head ? ['head', 'crown'] : Object.keys(all);
  const parts = Object.fromEntries(Object.keys(all).filter((k) => names.includes(k)).map((k) => [k, all[k]])); // (kept in drawing order)
  const s = eliteSprite(parts, (p) => artPixels(partArt(p)));
  const dots = [...s.at].map(([k, p]) => { const [px, py] = k.split(',').map(Number); return { px, py, c: element ? eliteBodyColor(element, p.c, p, 0) : p.c }; });
  const xs = dots.map((d) => d.px), ys = dots.map((d) => d.py), l = Math.min(...xs), t = Math.min(...ys);
  const w = Math.max(...xs) - l + 1, h = Math.max(...ys) - t + 1, inner = size - 2 * I.frame;
  // The biggest whole step that fits; a little over the edge is fine (cut off there, like a close-up).
  const k = close ? close.scale : Math.max(1, Math.min(I.maxScale, Math.floor((inner * I.over) / Math.max(w, h))));
  const ox = x + I.frame + Math.round(close ? inner / 2 + (l - close.x) * k : (inner - w * k) / 2);
  const oy = y + I.frame + Math.round(close ? inner / 2 + (t - close.y) * k : (inner - h * k) / 2);
  const x0 = x + I.frame, y0 = y + I.frame, x1 = x0 + inner, y1 = y0 + inner;
  for (const d of dots) {
    const a = Math.max(x0, ox + (d.px - l) * k), b = Math.max(y0, oy + (d.py - t) * k);
    const c = Math.min(x1, ox + (d.px - l + 1) * k), e = Math.min(y1, oy + (d.py - t + 1) * k);
    if (c > a && e > b) g.fillStyle(d.c, 1).fillRect(a, b, c - a, e - b);
  }
  return g;
}
