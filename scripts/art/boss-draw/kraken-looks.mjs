// FLOOR 180 BOSS, the ABYSS KRAKEN (user's pick, 2026-12-25): round 1, three plain MONSTERS. Not shown: the user then
// asked for 'the villain of little mermaid vibe' (sea-witch-looks.mjs, which uses the helpers in here).
// Usage: node scripts/art/boss-draw/kraken-looks.mjs   -> docs/proposals/art-redraw/kraken/monster-looks.json
import fs from 'node:fs';
import { W, canvas, tube, curve, typed, line } from './kit.mjs';
export const c = (h) => '0x' + h, C = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(c) : c(v)]));
export const MID = W / 2;
// a round mass. `half(y)` = its half width on that row; tones = [shine, light, mid, dark]
export function mass(y0, y1, half, tones) {
  const out = new Map();
  for (let y = y0; y <= y1; y++) { const h = half((y - y0) / (y1 - y0)); for (let x = Math.ceil(MID - h - 0.5); x + 0.5 < MID + h; x++) {
    const u = (x + 0.5 - MID) / h, v = ((y - y0) / (y1 - y0)) * 2 - 1, d = Math.hypot(u * 0.95, (v + 0.5) * 0.85) + (Math.abs(u) > 0.8 ? 0.25 : 0);
    out.set(`${x},${y}`, tones[d < 0.26 ? 0 : d < 0.62 ? 1 : d < 1.12 ? 2 : 3]);
  } }
  return out;
}
// a tentacle with suckers down one side: side 1 / -1 = which side of its path they sit on
export function arm(cv, pts, K, side, twin = true, every = 13, from = 8) {
  cv.lay(tube(pts, K.skin.slice(1)), K.line, twin);
  if (!side) return;
  const path = curve(pts, 26);
  for (let i = from; i < path.length - 9; i += every) {
    const [x, y, r] = path[i], [a, b] = path[i + 1], L = Math.hypot(a - x, b - y) || 1, q = r * 0.42 * side;
    const X = Math.floor(x - ((b - y) / L) * q), Y = Math.floor(y + ((a - x) / L) * q), dot = new Map([[`${X},${Y}`, K.cup[0]], [`${X + 1},${Y}`, K.cup[0]], [`${X},${Y + 1}`, K.cup[1]], [`${X + 1},${Y + 1}`, K.cup[1]]]);
    if (r < 2) { dot.delete(`${X + 1},${Y}`); dot.delete(`${X + 1},${Y + 1}`); dot.delete(`${X},${Y + 1}`); }
    cv.lay(dot, null, twin);
  }
}
// the dark water it rises from: `front` = only the near rim, painted over the bodies standing in it
function pool(cv, K, rx, front) {
  const cy = 75.5, ry = 7.5, out = new Map();
  for (let y = 68; y <= 83; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x + 0.5 - MID) / rx, (y + 0.5 - cy) / ry); if (d > 1) continue;
    if (front && !(d > 0.74 && y > cy)) continue;
    out.set(`${x},${y}`, d > 0.86 ? K.water[1] : d > 0.5 && y > cy && (x * 3 + y * 7) % 13 < 3 ? K.water[1] : K.water[2]);
  }
  cv.lay(out, null);
  for (const [x, y, n] of [[MID - rx + 7, 79, 4], [MID - rx + 15, 81, 5], [MID - 5, 82, 4]]) cv.lay(line([[Math.round(x), y], [Math.round(x + n), y]], K.water[0]), null, true);
}
export const paint = (cv, rows, key, x, y, twin = true) => cv.lay(typed(rows, key, x, y), null, twin);
export function finish(cv) {
  const pal = [...new Set(cv.g.flat().filter(Boolean))];
  const ys = cv.g.map((r, y) => (r.some(Boolean) ? y : -1)).filter((y) => y >= 0), xs = cv.g[0].map((_, x) => (cv.g.some((r) => r[x]) ? x : -1)).filter((x) => x >= 0);
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - MID, y: -h / 2, w, h, anchor: [w / 2, h], art: { palette: pal, rows: cv.g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((q) => (q ? pal.indexOf(q).toString(36) : '.')).join('')) } };
}

// A: RED OCTOPUS KING. A big round head, heavy brow, a beard of short arms where the mouth would be.
function A() {
  const cv = canvas(), K = C({ skin: ['f49f7e', 'e8604a', 'c8403a', '9c2c38'], line: '5a1a30', cup: ['f4d2b4', 'c98a78'], water: ['8fb8d8', '3a4f86', '1f2850'] });
  pool(cv, K, 34);
  arm(cv, [[37, 75, 5], [29, 68, 4.6], [25, 58, 4], [28, 48, 3.2], [24, 41, 2.4], [19, 43, 1.5]], K, 1);
  cv.lay(mass(31, 74, (t) => (t < 0.6 ? 18.5 * Math.sqrt(Math.max(0.03, 1 - ((0.42 - t) / 0.425) ** 2)) : 16.8 - (t - 0.6) * 9), K.skin), K.line);
  // spots on the crown
  for (const [x, y, w] of [[41, 40, 3], [47, 34, 2], [37, 47, 2], [45, 47, 2]]) cv.lay(typed(w === 3 ? ['.dd.', 'dddd', '.dd.'] : ['dd', 'dd'], { d: K.skin[2] }, x, y), null, true);
  // brow over solid burning eyes
  paint(cv, ['oo..........', 'ollooo......', '.olllllooo..', '..oddddlllo.', '..oyyooddddo', '..oYyyyoooo.', '...oYYyyyo..', '....oooooo..'], { o: K.line, l: K.skin[1], d: K.skin[3], y: c('ffe880'), Y: c('f2b63c') }, 38, 52);
  arm(cv, [[34, 76, 4.6], [27, 75, 4.4], [20, 71, 3.6], [17, 64, 2.6], [20, 60, 1.6]], K, -1);
  // the beard
  arm(cv, [[40, 65, 3.4], [37, 71, 3.2], [36, 77, 2.6], [32, 79, 1.7]], K, 0);
  arm(cv, [[49, 65, 3.4], [49, 72, 3.1], [47, 78, 2.4], [44, 80, 1.6]], K, 0);
  arm(cv, [[44.5, 64, 3.6], [43.5, 70, 3.3], [42, 76, 2.6], [39, 77, 1.6]], K, 0);
  pool(cv, K, 34, true);
  return finish(cv);
}
// B: THE MAW. Midnight blue with glowing sea-green spots, one wide mouth full of teeth.
function B() {
  const cv = canvas(), K = C({ skin: ['7f78c8', '5a4c9c', '40366f', '2e2652'], line: '1a1636', cup: ['8ff4d8', '2fae9c'], water: ['5fd8c4', '24506a', '141c38'] });
  pool(cv, K, 34);
  arm(cv, [[37, 74, 5], [31, 66, 4.6], [24, 60, 4], [20, 51, 3.2], [23, 43, 2.3], [28, 45, 1.5]], K, -1);
  cv.lay(mass(37, 77, (t) => 6 + 16.5 * Math.sin(Math.min(1, t * 1.25 + 0.06) * Math.PI / 2), K.skin), K.line);
  // back ridge of spines
  for (const [x, y, h] of [[52, 28, 11], [44, 32, 9], [37, 39, 8]]) cv.lay(tube(x === 52 ? [[52, y + h, 3], [52, y + h / 2, 2.2], [52, y, 1]] : [[x + 2, y + h, 2.8], [x, y + h / 2, 2.1], [x - 2, y, 0.8]], K.skin.slice(0, 3)), K.line, x !== 52);
  for (const [x, y] of [[44, 43], [49, 41], [40, 47], [36, 53], [47, 47]]) { cv.lay(typed(['ab', 'bb'], { a: K.cup[0], b: K.cup[1] }, x, y), null, true); }
  paint(cv, ['oo........', 'ogoo......', 'oggGoo....', '.oggGGoo..', '..ogggGGo.', '...ooooo..'], { o: K.line, g: c('d8fff0'), G: K.cup[0] }, 37, 52);
  // mouth: left half, joined in the middle
  paint(cv, ['.oo..............', 'olloooooooooo....', 'omwoowwoowwoooooo', 'omwwmwwmmwwmmwwmm', '.omwmmwmmwwmmwwmm', '.ommmrrmmmwmmmwmm', '..ommrrrrrrrrrrrr', '..omwmrrrrrrrrrrr', '...owwmwmmrrrrrrr', '....owwwwmwwmmwwm', '.....ooowwwwowwoo', '........ooooooooo'], { o: K.line, l: K.skin[1], m: c('100c22'), w: c('f4f2ea'), r: c('c23a62') }, 35, 60);
  arm(cv, [[35, 77, 4.6], [28, 74, 4.4], [21, 75, 3.6], [16, 70, 2.8], [18, 64, 1.7]], K, -1);
  pool(cv, K, 34, true);
  return finish(cv);
}
// C: THE SUNKEN TYRANT. A tall squid hood with side fins, coral growing like a crown, a gold beak.
function D() {
  const cv = canvas(), K = C({ skin: ['a8e0b0', '5cb48c', '358a76', '226058'], line: '143c44', cup: ['f4ecc8', 'b8ac70'], water: ['a4dfe4', '2c6a80', '173a52'] });
  const coral = C({ t: ['ffb0a0', 'e8705c', 'b04450'], o: '6a2438' });
  pool(cv, K, 34);
  arm(cv, [[37, 75, 4.8], [29, 71, 4.4], [24, 64, 3.8], [24, 56, 3], [20, 51, 2.2], [16, 53, 1.4]], K, 1);
  // fins on the hood
  cv.lay(tube([[41, 53, 4], [34, 50, 3.6], [28, 45, 2.4], [25, 40, 1]], [K.skin[1], K.skin[2], K.skin[3]]), K.line, true);
  cv.lay(mass(24, 75, (t) => 2 + 14.5 * Math.sin(Math.min(1, t / 0.72) * Math.PI / 2) ** 1.15 - Math.max(0, t - 0.72) * 5, K.skin), K.line);
  // coral crown
  for (const p of [[[44, 46, 2.6], [40, 40, 2.2], [38, 33, 1.5]], [[41, 41, 2], [36, 39, 1.8], [33, 35, 1.3]], [[40, 38, 1.8], [43, 34, 1.6], [43, 29, 1.3]]]) cv.lay(tube(p, coral.t), coral.o, true);
  for (const [x, y] of [[49, 36], [48, 43], [50, 49]]) cv.lay(typed(['.dd', 'dd.'], { d: K.skin[2] }, x, y), null, true);
  paint(cv, ['ooo.........', 'ollloo......', '.oddlllooo..', '..ooddddlllo', '..oryoooddo.', '..orryyyoo..', '...ooooo....'], { o: K.line, l: K.skin[0], d: K.skin[3], y: c('ffd27a'), r: c('f07850') }, 38, 52);
  // beak: one hooked piece
  arm(cv, [[34, 77, 4.4], [27, 78, 4.2], [20, 76, 3.4], [16, 70, 2.6], [19, 66, 1.6]], K, -1);
  arm(cv, [[42, 67, 3.4], [39, 72, 3.2], [37, 77, 2.6], [33, 79, 1.6]], K, 0);
  arm(cv, [[47, 69, 3], [46, 74, 2.8], [44, 79, 2], [41, 80, 1.3]], K, 0);
  paint(cv, ['....oooo', '..oogGyy', '.ogGGyyy', 'ogGGGyyy', 'ogggGGyy', 'ogooggGG', '.oo.ogGG', '....oogG', '.....ogg', '......oo'], { o: c('5a3420'), g: c('b86a1e'), G: c('f2b63c'), y: c('ffe880') }, 44, 58);
  pool(cv, K, 34, true);
  return finish(cv);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
const options = [
  ['A', 'Red King: a big round octopus head with a heavy brow, and a beard of short arms where the mouth would be. The simplest shape.', A()],
  ['B', 'The Maw: midnight blue from the deepest water, glowing sea-green spots, spines on its back and one huge mouth. The scariest.', B()],
  ['C', 'Sunken Tyrant: a tall pointed squid hood with fins, coral growing on it like a crown, and a gold beak.', D()],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/monster-looks.json', import.meta.url), JSON.stringify({ id: 'kraken', name: 'Abyss Kraken: pick a look', zoom: 3, options }, null, 1));
}
