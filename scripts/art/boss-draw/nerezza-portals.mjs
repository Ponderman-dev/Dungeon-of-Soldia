// NEREZZA'S PORTALS (floor 180, user 2026-12-30: 'Enemies coming from portal left and right'): three looks to pick from. Real things
// from the sea (no abstract rings), soft edges in each part's own colour. 5 opening pictures (0 = shut), then 8 of the turning water.
// Usage: node scripts/art/boss-draw/nerezza-portals.mjs   -> docs/proposals/art-redraw/kraken/portals.json
import fs from 'node:fs';
import { W, canvas, tube, curve, typed } from './kit.mjs';

const M = W / 2, FOOT = 80, OPEN = 5, LOOP = 8;
const WATER = ['14204a', '1f3f74', '2f6f94', '5fb0bc', 'c4f0ec'];
// Turning water inside `inside(x, y)`: arms of light wind into a dark middle, foam where it touches the edge.
function water(cv, inside, cx, cy, rx, ry, turn) {
  const out = new Map();
  for (let y = 20; y < 84; y++) for (let x = 20; x < 84; x++) {
    if (!inside(x, y)) continue;
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.hypot(dx, dy);
    const v = (((Math.atan2(dy, dx) / Math.PI) * 1.5 + d * 1.7 - turn * 3) % 3 + 3) % 1; // three arms
    const rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    let t = d < 0.26 ? 0 : v < 0.18 ? 3 : v < 0.42 ? 2 : v < 0.72 ? 1 : 0;
    if (d > 0.3 && v < 0.07) t = 4;
    if (rim) t = (x * 5 + y * 3 + Math.round(turn * LOOP) * 2) % 7 < 3 ? 4 : 3;
    out.set(`${x},${y}`, WATER[t]);
  }
  cv.lay(out, null);
}
// drops thrown up round the mouth
function drops(cv, list, turn) {
  for (const [x, y, p] of list) { const u = (turn + p) % 1; if (u < 0.75) cv.put(x, Math.round(y - u * 7), u < 0.4 ? WATER[4] : WATER[3]); }
}
const S = { w: 'f8e6dc', l: 'f0b4b8', m: 'd88a9c', d: 'b0647e', e: '94506c', g: 'f2b63c', G: 'b87a2a', p: 'f4f2ea', q: 'c4d4e0' };
const put = (cv, rows, key, x, y, twin) => cv.lay(typed(rows, key, x, y), null, twin);

// A: GIANT CLAM. The ribbed upper shell lifts, the sea turns between the shells, the wavy lower lip lies in front.
function clam(open, turn) {
  const cv = canvas(), rise = 5 + 23 * open, R = 21, hy = 66, back = new Map();
  for (let y = 25; y < 72; y++) for (let x = 24; x < 80; x++) {
    const dx = x + 0.5 - M, dy = (hy - y - 0.5) / rise; if (dy < -0.12) continue;
    const a = Math.atan2(Math.max(0, dy), dx / R), d = Math.hypot(dx / R, dy), rib = (a / Math.PI) * 7, f = rib - Math.floor(rib);
    if (d > 0.9 + 0.13 * Math.sin(f * Math.PI)) continue;
    const growth = Math.abs(d - 0.66) < 0.025 || Math.abs(d - 0.84) < 0.02;
    back.set(`${x},${y}`, f < 0.13 || f > 0.9 ? S.d : growth ? S.m : f < 0.42 ? (d > 0.6 ? S.w : S.l) : f < 0.7 ? S.l : S.m);
  }
  cv.lay(back, S.e);
  const ry = 2.5 + 8 * open, cy = hy - 2 - 4 * open;
  if (open > 0.15) { water(cv, (x, y) => Math.hypot((x + 0.5 - M) / 17, (y + 0.5 - cy) / ry) < 1, M, cy, 17, ry, turn); }
  const low = new Map();
  for (let y = 60; y < 81; y++) for (let x = 28; x < 76; x++) {
    const dx = (x + 0.5 - M) / 23, v = (y + 0.5 - hy) / 13.5, top = Math.round(hy + 0.6 + 1.8 * Math.sin(((x - 28) / 48) * Math.PI * 7) - 3 * dx * dx);
    if (y < top || Math.abs(dx) > 0.97 || (v > 0 && dx * dx + v * v > 1)) continue;
    const u = dx / Math.sqrt(Math.max(0.12, 1 - Math.max(0, v) ** 2 * 0.8)), f = ((Math.max(-1, Math.min(1, u)) + 1) * 3.5) % 1; // ribs run together below
    const growth = Math.abs(Math.hypot(dx * 0.75, v) - 0.55) < 0.045;
    low.set(`${x},${y}`, y < top + 2 ? S.w : f < 0.13 ? S.d : v > 0.72 ? S.m : growth ? S.m : f < 0.5 ? S.l : S.m);
  }
  cv.lay(low, S.e);
  put(cv, ['.ppq.', 'pwppq', 'ppppq', 'qppqq', '.qqq.'], { p: S.p, w: 'ffffff', q: S.q }, 33, 73); // a pearl and a little weed at its foot
  put(cv, ['..3..', '3.3..', '3.23.', '.323.', '.22..', '..2..'], { 3: '4fa08a', 2: '35786e' }, 67, 73);
  if (open > 0.6) drops(cv, [[38, 60, 0], [64, 59, 0.4], [45, 56, 0.7], [58, 55, 0.2]], turn);
  return cv;
}
// B: CORAL GATE. Two old corals grown together over a drop into the deep, shells and a starfish on them.
function coral(open, turn) {
  const cv = canvas(), K = ['f28a86', 'd45a68', 'a83e58'], E = '8a3450', cy = 58, rx = 14 * Math.max(0.12, open), ry = 20;
  const limb = (pts, twin = true) => cv.lay(tube(pts, K), E, twin);
  limb([[40, 49, 2.2], [32, 43, 2], [30, 34, 1.7]]); limb([[34, 44, 1.7], [27, 41, 1.6], [24, 36, 1.3]]); // branches behind
  limb([[46, 40, 2], [42, 33, 1.8], [43, 26, 1.5]]); limb([[42, 34, 1.5], [37, 31, 1.4], [36, 26, 1.2]]);
  limb([[36, 62, 2.1], [29, 59, 1.9], [26, 52, 1.6]]); limb([[29, 59, 1.6], [24, 61, 1.5], [21, 57, 1.2]]);
  if (open > 0.05) water(cv, (x, y) => (y < FOOT - 1 && Math.hypot((x + 0.5 - M) / rx, (y + 0.5 - cy) / ry) < 1) || (open > 0.9 && y >= cy && y < FOOT - 1 && Math.abs(x + 0.5 - M) < rx), M, cy, 14, ry, turn);
  limb([[37, 80, 4.4], [35.5, 69, 3.8], [36, 57, 3.6], [39, 46, 3.3], [45, 39, 3], [52, 37.5, 2.8]]);
  limb([[34, 80, 2.8], [31, 75, 2.2], [29, 70, 1.6]]);
  limb([[50, 38, 2], [51, 32, 1.8], [49, 27, 1.4]], false); limb([[53, 38, 1.8], [56, 31, 1.6], [55, 23, 1.3]], false);
  for (const [x, y] of [[36, 73], [35, 65], [37, 54], [41, 46], [47, 39], [34, 60], [38, 68]]) { cv.lay(new Map([[`${x},${y}`, 'fcc4b4']]), null, true); }
  put(cv, ['..g..', '.gwg.', 'gwggg', '.ggG.', 'gG.Gg', 'G...G'], { g: S.g, w: 'ffe49a', G: S.G }, 64, 58); // starfish
  put(cv, ['.wlw.', 'wlmlw', 'lmdml', '.ded.'], S, 34, 49); put(cv, ['.ww.', 'wlmw', 'lmdl', '.dd.'], S, 41, 77); put(cv, ['.wlw.', 'wlmlw', '.ded.'], S, 62, 77);
  if (open > 0.6) drops(cv, [[43, 78, 0], [60, 77, 0.35], [47, 79, 0.65], [56, 79, 0.85]], turn);
  return cv;
}
// C: HER OWN ARMS. Two of her octopus arms come up, cross their tips and hold the sea open between them.
function arms(open, turn) {
  const cv = canvas(), K = ['7a6a98', '5a4c78', '44385f'], E = '3d3158', sway = open > 0.9 ? Math.sin(turn * Math.PI * 2) * 0.8 : 0;
  const h = 0.25 + 0.75 * open, y = (v) => FOOT - (FOOT - v) * h, cy = 58;
  if (open > 0.35) { const rx = 15 * open; water(cv, (a, b) => b < FOOT - 1 && Math.hypot((a + 0.5 - M) / rx, (b + 0.5 - cy) / (20 * open)) < 1 || (open > 0.9 && b > cy && b < FOOT - 1 && Math.abs(a + 0.5 - M) < rx - 0.5), M, cy, 15, 20, turn); }
  const path = (s, tip) => [[M - s * 14, y(82), 6], [M - s * 17.5, y(70), 5.3], [M - s * 17.5, y(56), 4.6], [M - s * (13 - sway), y(44), 3.8], [M - s * 3, y(37), 3], ...tip.map(([a, b, r]) => [M + s * (a + sway), y(b), r])];
  const draw = (s, tip) => {
    const pts = path(s, tip), line = curve(pts, 24);
    cv.lay(tube(pts, K), E);
    for (let i = 14; i < line.length - 8; i += 11) { // suckers along the inner side
      const [a, b, r] = line[i], [c, d] = line[i + 1], L = Math.hypot(c - a, d - b) || 1, X = Math.floor(a - ((d - b) / L) * r * 0.5 * s), Y = Math.floor(b + ((c - a) / L) * r * 0.5 * s);
      cv.lay(new Map(r < 2.4 ? [[`${X},${Y}`, 'e986b2']] : [[`${X},${Y}`, 'e986b2'], [`${X},${Y + 1}`, 'c0608e']]), null);
    }
    for (const at of [0.34]) { // gold bands, as on the big arms behind her
      const n = Math.floor(line.length * at * 0.8), [a, b, r] = line[n], [c, d] = line[n + 1], L = Math.hypot(c - a, d - b) || 1, band = new Map();
      for (let t = -r; t <= r; t += 0.4) for (const [k, col] of [[0, S.g], [1, S.g], [2, S.G]]) band.set(`${Math.floor(a - ((d - b) / L) * t - ((c - a) / L) * k)},${Math.floor(b + ((c - a) / L) * t - ((d - b) / L) * k)}`, t * s > r * 0.3 && k < 1 ? 'ffe49a' : col);
      cv.lay(band, null);
    }
  };
  draw(-1, [[5, 32, 2.4], [9, 27, 1.9], [7, 23, 1.4], [4, 25, 1]]);
  draw(1, [[5, 33, 2.4], [10, 29, 1.9], [13, 24, 1.5], [10, 21, 1.1], [8, 23, 0.9]]);
  for (let q = 82; q < 84; q++) for (let a = 0; a < W; a++) cv.g[q][a] = null; // nothing shows under the water line
  const foam = [['.', 'c', '.', 'f', 'c', 'f', '.', 'f', 'c', '.', '.', 'c', 'f', '.'], ['f', 'c', 'f', 'c', 'f', 'c', 'c', 'f', 'c', 'f', 'c', 'f', 'c', 'f']].map((r) => r.join(''));
  for (const s of [M - 23, M + 9]) put(cv, foam, { f: WATER[4], c: WATER[3] }, s, 80); // where they break the water
  if (open > 0.6) drops(cv, [[32, 79, 0], [72, 79, 0.4], [41, 79, 0.7], [62, 79, 0.2]], turn);
  return cv;
}
const LOOKS = [['A', 'Giant clam', 'It opens and the sea turns inside. Creatures climb out over the lip.', clam], ['B', 'Coral gate', 'Old corals grown together into a gate, with shells and a starfish.', coral],
  ['C', 'Her own arms', 'Two of her octopus arms rise, cross their tips and hold the sea open.', arms]];
const X0 = 18, Y0 = 18, X1 = 86, Y1 = 84;
const out = LOOKS.map(([id, name, idea, draw]) => {
  const shots = [...Array.from({ length: OPEN }, (_, i) => draw(i / OPEN, i / LOOP)), ...Array.from({ length: LOOP }, (_, i) => draw(1, i / LOOP))];
  const pal = [...new Set(shots.flatMap((s) => s.g.flat()).filter(Boolean))];
  if (pal.length > 36) throw new Error(`${name}: ${pal.length} colours`);
  return { id, name, idea, open: OPEN, loop: LOOP, w: X1 - X0, h: Y1 - Y0, foot: FOOT - Y0, palette: pal, frames: shots.map((s) => s.g.slice(Y0, Y1).map((r) => r.slice(X0, X1).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join(''))) };
});
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/portals.json', import.meta.url), JSON.stringify(out));
console.log(out.map((o) => `${o.name}: ${o.palette.length} colours, ${o.frames.length} pictures`).join('\n'));
