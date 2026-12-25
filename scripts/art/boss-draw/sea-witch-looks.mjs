// FLOOR 180 BOSS, the ABYSS KRAKEN as a SLIM, PRETTY sea enchantress with a skirt of octopus arms (user, 2026-12-25: 'like the
// villain of little mermaid vibe', then 'slimmer and more pretty, not a fat witch', then 'artstyle looks super different
// compared to other boss'). OUR OWN character: never lilac skin + white hair + black dress together.
// STYLE = SELA / FROST WARDEN: one FLAT colour per area, an outline close to that colour, ONE light streak, slit eyes,
// about 10 colours from the old ramps (match-old-style.mjs). No round shading, no big cartoon face.
// Usage: node scripts/art/boss-draw/sea-witch-looks.mjs   -> docs/proposals/art-redraw/kraken/looks.json
import fs from 'node:fs';
import { canvas, tube, curve, line } from './kit.mjs';
import { c, C, paint, finish } from './kraken-looks.mjs';

// a flat octopus arm: base colour, soft outline, one light streak along it, a few pale suckers near the tip
export function limb(cv, pts, K, { twin = true, streak = [0.2, 0.62], cups = 0, side = 1, rings = [], spots = [], pearls = [] } = {}) {
  cv.lay(tube(pts, [K.b, K.b, K.b]), K.r, twin);
  const path = curve(pts, 30), n = path.length;
  const off = (i, q) => { const [x, y, r] = path[i], [a, b] = path[Math.min(n - 1, i + 1)], L = Math.hypot(a - x, b - y) || 1; return [Math.floor(x - ((b - y) / L) * r * q), Math.floor(y + ((a - x) / L) * r * q)]; };
  if (streak) { const cells = []; for (let k = 0; k <= 5; k++) cells.push(off(Math.floor((streak[0] + ((streak[1] - streak[0]) * k) / 5) * (n - 2)), 0.3 * -side)); cv.lay(line(cells, K.t), null, twin); }
  for (const f of spots) { const [x, y] = off(Math.floor(f * (n - 2)), 0.45 * -side); cv.lay(new Map([[`${x},${y}`, K.r]]), null, twin); }
  for (const [f, q] of pearls) { const [x, y] = off(Math.floor(f * (n - 2)), q); cv.lay(new Map([[`${x},${y}`, K.p]]), null, twin); }
  for (const f of rings) { // a gold ring round the arm: a band two pixels wide, darker at both ends
    const cells = new Map(); for (const d of [0, 1]) for (let q = -1; q <= 1; q += 0.2) { const [x, y] = off(Math.floor(f * (n - 2)) + d * 3, q * 0.8); cells.set(`${x},${y}`, Math.abs(q) > 0.7 ? c('b86a1e') : c('f2b63c')); }
    cv.lay(cells, null, twin);
  }
  for (let k = 0; k < cups; k++) { if (rings.some((f) => Math.abs(0.93 - k * 0.12 - f) < 0.09)) continue; const [x, y] = off(Math.floor((0.93 - k * 0.12) * (n - 2)), 0.25 * side); cv.lay(new Map([[`${x},${y}`, K.p], ...(k > 1 ? [[`${x + 1},${y}`, K.p]] : [])]), null, twin); }
}
export const SKIRT = {
  back: [[46, 66, 4], [38, 66, 3.6], [31, 61, 3], [28, 53, 2.4], [31, 48, 1.6]],
  side: [[46, 67, 4.4], [38, 72, 4], [30, 74, 3.2], [24, 70, 2.5], [24, 64, 1.6]],
  front: [[47, 67, 4.6], [42, 75, 4], [35, 80, 3], [28, 80.5, 2.3], [24, 78, 1.5]],
  mid: [[49.5, 68, 4], [48, 76, 3.6], [44, 80.5, 2.6], [39, 81, 1.8]],
};
const skirtBack = (cv, K) => { limb(cv, SKIRT.back, K, { cups: 4 }); limb(cv, SKIRT.side, K, { cups: 4, side: -1 }); };
const skirtFront = (cv, K) => { limb(cv, SKIRT.front, K, { cups: 4, side: -1 }); limb(cv, SKIRT.mid, K, { streak: [0.25, 0.6], cups: 2, side: -1 }); };
// neck, shoulders and gown (left half): r outline, b gown, t its light streak, g / G gold
export const TORSO = [
  '....dsss', '..ddssss', '.dssssss', 'dsssssss', 'rGgsssss', 'rbtGggss', 'rbtbbbGg', 'rbtbbbbb', '.rbtbbbb', '..rtbbbb', '..rtbbbb', '..GGgggg',
  '..rtbbbb', '.rbtbbbb', '.rbtbbbb', 'rbtbbbbb', 'rbtbbbbb', 'rbtbbbbb', '.bbbbbbb', '...bbbbb', '....bbbb'];
export const torso = (cv, K) => paint(cv, TORSO, key(K), 44, 48);
export const key = (K) => ({ ...K, G: c('b86a1e'), g: c('f2b63c'), w: c('f4f2ea') });
// slim arms with a gold band: hand on the hip / held out
export const HIP = ['....ddd', '...dssd', '..dssd.', '..dssd.', '.dssd..', '.dssd..', '.GggG..', '.dssd..', '.dssd..', '..dssd.', '...dssd', '....ddd'];
const UP = ['.d.d......', 'dsdsd.....', 'dsssd.....', '.dsd......', '.GgG......', '.dssd...dd', '..dssddsss', '..dsssssss', '...dssssd.', '....dddd..'];
// the face (left half): a dark lash line, a slit of light, small lips
const FACE = ['ssssss', 'ssssss', 'sssssw', 'skkkss', 'sseees', 'ssssss', 'ssssss', 'dssssx', '.dssss', '..dddd'];
export const face = (cv, K, x = 46, y = 39) => paint(cv, FACE, { ...key(K), w: K.s }, x, y);

// A: THE SEA QUEEN: long coral hair, a gold band with a pearl
function A() {
  const cv = canvas(), K = C({ b: '44385f', r: '2c2238', t: '5a4c78', p: 'e986b2', s: 'a4dfe4', d: '5fa3b0', k: '24306e', e: 'ffe880', x: 'c8403a', o: '7a2030', h: 'c8403a', l: 'f07850' });
  skirtBack(cv, K);
  paint(cv, ['...ohhlhhhhhhhh', '...ohhlhhhhhhhh', '..ohhlhhhhhhhhh', '..ohhlhhhhhhhhh', '..ohhlhhhhhhhhh', '.ohhhlhhhhhhhhh', '.ohhlhhhohhhhhh', '.ohhlhhhohhhhhh', '.ohhlhhhohhhhhh', 'ohhhlhhohhhhhhh', 'ohhlhhhohhhhhhh', 'ohhlhhohhhhhhhh', '.ohhlhohhhhhh..', '.ohhhhoohhhh...', '..ohho..ohho...', '...oo....oo....'], key(K), 37, 46);
  torso(cv, K); skirtFront(cv, K); torso2(cv, K);
  paint(cv, HIP, key(K), 39, 51); face(cv, K);
  paint(cv, ['.......ooooo', '.....oohhhhh', '....ohhllhhh', '...ohhlhhhhh', '..ohhlhhhhhh', '..ohhGgggggg', '..ohhhhhhGgw', '..ohlhhhhoGg', '..ohlhhoo...', '..ohlhh.....', '..ohlhh.....', '..ohlhh.....', '..ohlhh.....', '.ohhlhh.....', '.ohhlhhh....', '.ohhlhhho...', '.ohhlhhoo...'], key(K), 40, 32);
  return finish(cv);
}
// the gown again over the tops of the front arms, so there is no hem
export function torso2(cv, K) { paint(cv, TORSO.slice(12, 20).map((r) => r.replace(/^(\.*)r/, '$1.')), key(K), 44, 60); }
// B: THE KRAKEN EMPRESS: octopus arms for hair, a gold crown, a trident
function B() {
  const cv = canvas(), K = C({ b: 'c8403a', r: '7a2030', t: 'f07850', p: 'f4ecd7', s: 'c2a7e3', d: '7a4fc0', k: '4a2e80', e: 'f4f2ea', x: '7a2030' });
  skirtBack(cv, K);
  limb(cv, [[47, 41, 3.6], [41, 46, 3.4], [39, 54, 3], [36, 60, 2.4], [32, 60, 1.6]], K, { cups: 3 });
  torso(cv, K); skirtFront(cv, K); torso2(cv, K);
  cv.lay(typedWhole(HIP), null); // left arm only
  function typedWhole(rows) { const m = new Map(), q = key(K); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (q[ch]) m.set(`${39 + i},${51 + j}`, q[ch]); })); return m; }
  face(cv, K);
  limb(cv, [[51, 37, 3], [46, 38, 3], [43, 43, 2.6], [43, 49, 2.2], [41, 53, 1.6]], K, { cups: 0, streak: [0.3, 0.8] });
  const q = key(K), put = (rows, x, y) => { const m = new Map(); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (q[ch]) m.set(`${x + i},${y + j}`, q[ch]); })); cv.lay(m, null); };
  put(['..g...g...g..', '.Gg..GgG..gG.', '.Gg..GgG..gG.', '.Gg..GgG..gG.', '.GggGGgGGggG.', '..GggggggGG..', '....GgG......', ...Array(42).fill('....GgG......')].map((r, i) => (i > 5 ? '.....GgG.....' : r)), 63, 34);
  put(['ddd.........', 'dssdd.......', '.dsssdd..dd.', '..ddsssddssd', '....dssGgssd', '.....ddGgdd.'], 58, 51);
  paint(cv, ['....g....g', '...Gg...Gg', '.g.Gg..Ggg', '.gGggGGggg', '.Ggggggggw', '..GGGGGGGG'], q, 42, 30);
  return finish(cv);
}
// C: THE INK WITCH: a round octopus cap for hair with two arms falling beside her face, a glow in both raised hands
function D() {
  const cv = canvas(), K = C({ b: 'e0559a', r: '8a2f66', t: 'e986b2', p: 'f4ecd7', s: 'f4ecd7', d: 'b8ac90', k: '8a2f66', e: '4f8f3a', x: 'c8403a' });
  skirtBack(cv, K);
  limb(cv, [[46, 43, 3.4], [41, 48, 3], [40, 54, 2.5], [36, 58, 1.7]], K, { cups: 2 });
  torso(cv, K); skirtFront(cv, K); torso2(cv, K);
  paint(cv, UP, key(K), 34, 44);
  paint(cv, ['...j...', '..jj.j.', '.jyjjj.', '.jyyyj.', '.jywyj.', '..jjj..'], { j: c('4f8f3a'), y: c('c8e87a'), w: c('f4f2ea') }, 33, 38);
  face(cv, K);
  paint(cv, ['......oooooo', '....oohhhhhh', '..oohhhhhhhh', '.ohhllhhhhoo', '.ohllhhhhhoo', 'ohhlhhoohhhh', 'ohhlhhoohhhh', 'ohhhhhhhhhhh', 'ohhohhhhhhhh', '.ohhhhhhhhoo', '..ohhhhhoo..', '..ohlhoo....', '..ohlho.....', '..ohlho.....', '..ohlho.....', '..ohlho.....', '...ohho.....', '...ohho.....', '...ohhho....', '....ohho....', '.....oo.....'].map((r) => r.replace(/o/g, 'r').replace(/h/g, 'b').replace(/l/g, 't')), key(K), 40, 29);
  return finish(cv);
}
export const options = [
  ['A', 'Sea Queen: pale sea-green skin, long coral hair, a gold band, hands on her hips, a dark skirt of octopus arms.', A()],
  ['B', 'Kraken Empress: violet skin, red octopus arms for hair as well, a gold crown and a trident.', B()],
  ['C', 'Ink Witch: pale skin, a pink octopus cap instead of hair, a green glow in both hands.', D()],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/looks.json', import.meta.url), JSON.stringify({ id: 'kraken', name: 'Abyss Kraken (floor 180): pick a look', zoom: 3, options }, null, 1));
}
