// VHAROX, SECOND IDEA (user, 2026-12-29): on the way to 160 the dungeon breaks open into a lake and a grove, the door left in a bit of broken wall
// (mood: a drowned shrine under the moon; our own drawing). After it the floors stay outside (161-180 the Kraken's waters), then the castle of the First Hero (181-200).
// One room that crumbles and floods, like the forge heats up: every brick and every bit of floor has a number, and a floor takes all below its own amount.
// Run: node docs/proposals/floor-themes/lake.mjs <out folder>  -> floor-155..160.png
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
const { W, H, WALL, mix, shade } = L;
const clamp = (v) => Math.max(0, Math.min(1, v));
// smooth 2D noise 0..1
const field = (cell, seed) => { const h = (i, j) => { let t = (i * 374761393 + j * 668265263 + seed * 144269) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => { const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; }; };
const hash = (i, j) => field(1, 9)(i, j);

const AMOUNT = { wall: [0.1, 0.24, 0.42, 0.62, 0.86, 2], water: [0.1, 0.26, 0.42, 0.58, 0.74, 0.98], green: [0, 0.08, 0.16, 0.26, 0.36, 0.5] };
const WATER = { deep: 0x17343a, mid: 0x1d4046, light: 0x3f6d6e, glint: 0x7fa8a2 };
const PILLARS = [[6, [0, 0, 0, 0, 34, 50]], [24, [0, 0, 0, 0, 0, 22]], [106, [0, 0, 0, 0, 0, 36]], [124, [0, 0, 0, 22, 22, 44]]]; // where each one is broken off (y)

const P = { g: 0x3d5638, G: 0x567046, d: 0x2b4030, l: 0x35544a, L: 0x4c7262, w: 0xc3cfc0, W: 0xe6ead8, p: 0x9fb8c4, y: 0xd8d49a, t: 0x4a4034, T: 0x62553f, k: 0x352e27,
  e: 0x8a8573, E: 0x6b6657, D: 0x4b473d, r: 0x3f4a3a, b: 0x34549c, B: 0x4a70bd, n: 0x25397a, s: 0x9dbfe0, o: 0x3f2f22, O: 0x5c4a30, q: 0x7a6844 };
const S = {
  pad: ['..LL.LL.', '.LlLlllL', 'LllllllL', '.LllllL.'], padS: ['.LL.L.', 'LlllLL', '.LllL.'], padF: ['....W...', '...wWw..', '..LwwwL.', '.Lllllll', 'LlllllL.', '.LLLLL..'],
  reeds: ['...G.....', '...G..o..', '.o.G..o..', '.o.g..o.G', '.o.g.Gg.G', '.G.gGgg.g', '.G.gg.g.g', '.g.gg.ggg', '.gdgg.gd.', '..dgdggd.', '..dgdgd..', '...dddd..'],
  reedsS: ['..G...', '..G.o.', 'G.g.o.', 'g.g.g.', '.gg.g.', '.dgdg.', '..ddd.'],
  bloom: ['...W......', '..WpW..W..', '...W..WpW.', '...g...W..', '.W.g...g..', 'WpWg..g...', '.W.gg.g.G.', '..ggGgg.g.', '.dgdgdgdg.'], bloomS: ['..W...', '.WpW.W', '..W.Wp', '..g..g', '.dgdg.'],
  fern: ['..G....G..', '.G.G..G.G.', '....GG....', '.GG.gg.GG.', 'G..gggg..G', '..gdggdg..', '.g..dd..g.'],
  column: ['...EeeeeeeeeEeeeeE.', '..EeEEEEEEEEDEEEEED', '.eEEDEEEEEEEDEEEEED', '.eEDDDEEDDDDDDDEEDD', '.eEEDEEEEEEEDEEEEED', '..EDDDDDDDDDDDDDDD.', '...DDDDDDDDDDDDDD..'],
  drum: ['..eeeeee..', '.eEEEEEEE.', 'eEEDDDDEED', 'EEDEEEEDED', 'EDEEDDEDDD', '.EEDDDDDD.', '..DDDDDD..'],
  stones: ['....eEe....', '...eEEDD.e.', '.eEEDDDeEED', 'eEEDDeeEDDD', '.DDDDEEDDD.'], stoneS: ['..eE..', '.eEED.', 'eEEDDD', '.DDDD.'],
  scales: ['.bB........', 'bBBn...bB..', '.nn...bBBn.', '....b..nn..', '...bBn.....', '....n......'],
  nest: ['.....g......G....q..', '..q.gG.bBb..Gg..qG..', '...qG.bBBBn.bBb.q...', '.q..ObBBsBnbBBBnOq..', '..OqbBsBBBnBBsBnqO.O', '.OOqbBBBBnbBBBBnOqO.', 'OqOqobBBsnbBsBnOOqo.', '.OqOqOnnnOqnnnOqOqOq', 'qOoOqOqOoOqOqOoOqOo.', '.OoOqOoOqOqOoOqOoO..', '..O.oOqOooOqOoo.O...'],
  egg: ['..bBb..', '.bBBBb.', '.BsBBBn', 'bBBBsBn', 'bBBBBBn', 'bBsBBnn', '.bBBBn.', 'qOnnnOq', '.OqOoO.'],
};
// a leaf clump; a tree is a trunk and a stack of these
const clump = ['....GGG....', '..GGgGgGG..', '.GggggdggG.', 'Gggdgggggdg', 'ggdggdggdgd', '.gdddgdddd.', '...dd.dd...'], clumpS = ['..GGg..', '.GggdG.', 'Ggdgggd', '.ddgdd.'];
function tree(C, x, y, crown, flip = 1) { // (x, y) = the foot
  for (let j = 0; j < 62; j++) { const cx = x + flip * Math.round(Math.sin(j / 15) * 5), w = j < 4 ? 5 - Math.floor(j / 2) : j < 34 ? 3 : 2; for (let i = -w; i <= w; i++) C.set(cx + i, y - j, i === -w ? P.T : i > w - 2 ? P.k : hash(i + 20, Math.floor(j / 4) + x) > 0.78 ? P.k : P.t); }
  for (const [i, j] of [[-6, 1], [-5, 0], [6, 1], [5, 0], [7, 2], [-8, 2]]) C.set(x + i, y + j, P.t);
  for (const [dx, dy, small] of crown) C.stamp(small ? clumpS : clump, x + dx, y - dy, P, { shadow: 0 });
}

// Outside: night sky, a wood far away, the lake.
const MOON = { x: 85, y: 10 };
// close = how far the cliffs have come together (0 = Vharox's gorge, 1 = shut); moon false = no moon, no stars (the Kraken's waters)
function outside(step, { close = 0, moon = true } = {}) {
  const C = L.canvas(new Uint32Array(W * H), 31), near = field(6, 8), sky = [0x35546d, 0x3b5d76, 0x43677d, 0x4b7183];
  // the lake lies in a GORGE: sheer cliffs that run off the top of the picture (user: 'very steep valley ... that we didn't see the top'), a strip of sky and a small moon between them
  const mx = MOON.x, my = MOON.y, water = 44, rough = field(5, 21), long = field(1, 33);
  // half the gap at height y: nearly straight up, in steps (ledges); [gap at the water, how much wider at the top, seed]
  const gap = (y, side, [g, more, k]) => { const n = Math.floor((y + (side > 0 ? 3 : 0) + k) / 6); return g - close * (g + 9) + ((water - y) / water) * more * (1 - close) + long(n, k + side * 5) * 3 - 1.5 + (rough(y, k + side) - 0.5) * 1.6; };
  const CLIFFS = [[[1, 9, 1], 0x2b474f, 0x375760, 0x243d45], [[11, 6, 7], 0x1b3139, 0x264049, 0x162930], [[22, 6, 13], 0x122329, 0x1b3037, 0x0e1c21]]; // dark against a moonlit sky (user: 'more contrast with the sky and moon')
  const rock = (x, y, [G, base, light, dark]) => { const side = x < mx ? -1 : 1, d = Math.abs(x - mx) - gap(y, side, G); if (d < 0) return null;
    const above = Math.abs(x - mx) - gap(y - 1, side, G) < 0; if (above) return light; // a ledge, lit from the sky
    if (d < 1) return side > 0 ? base : light;
    const strip = long(Math.floor((x + Math.floor(rough(y * 0.5, G[2]) * 3)) / 3), G[2]) * 0.7 + rough(x * 0.8, y * 0.22 + G[2]) * 0.5; // tall narrow faces, top to bottom (the version in the user's picture)
    return strip > 0.8 ? light : strip < 0.42 ? dark : base; };
  for (let y = 0; y < WALL + 4; y++) for (let x = 0; x < W; x++) {
    let c = sky[Math.min(3, Math.floor((y + ((x * 7 + y * 3) % 5 === 0 ? 2 : 0)) / 11))];
    if (y < water) for (const K of CLIFFS) c = rock(x, y, K) ?? c;
    if (y >= water) c = y < 46 ? 0x2b4a4d : y < 55 ? 0x21474c : WATER.mid; C.set(x, y, c);
  }
  for (let y = 34; y < water; y++) for (let x = 0; x < W; x++) if (Math.abs(x - mx) < 26) C.set(x, y, 0x4b7183, (1 - close) * (y - 33) * 0.02 * (1 - Math.abs(x - mx) / 30)); // mist where the gorge goes on
  // small trees and hanging green on the ledges
  for (const [K, side, y, small] of [[1, -1, 17, 1], [1, 1, 24, 1], [2, -1, 11, 0], [2, 1, 13, 0], [2, -1, 31, 1], [2, 1, 35, 1]]) { const G = CLIFFS[K][0], x = Math.round(mx + side * (gap(y, side, G) + 2)), c = K === 1 ? 0x274840 : 0x1d3a30; for (const [i, j] of small ? [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [2, 0], [0, 2]] : [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0], [0, -1], [1, -1], [-1, -1], [0, -2], [1, 1], [0, 1], [0, 2], [0, 3], [2, 1]]) C.set(x + i * -side, y + j, j < 0 ? shade(c, 10) : c); }
  for (let x = 0; x < W; x++) if (Math.abs(x - mx) > 24) { const n = 2 + Math.floor(near(x, 2) * 5); for (let j = 0; j < n; j++) C.set(x, water - 1 - j, j === n - 1 ? 0x233d38 : 0x162826); } // the wood at their feet
  const skyAt = (x, y) => CLIFFS.every((K) => rock(x, y, K) === null);
  if (moon) for (const [x, y] of [[79, 4], [91, 3], [80, 17], [90, 18], [84, 23], [77, 10], [93, 9], [87, 1]]) if (skyAt(x, y)) C.set(x, y, 0xc0d2cc, 0.7);
  if (moon) for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d < 3.3) C.set(mx + x, my + y, (x - 1) ** 2 + (y + 1) ** 2 < 1.5 || (x === -2 && y === 1) || x + y > 3 ? 0xb4bfb0 : 0xd3dac8); }
  if (moon) for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y); if (d > 3.3 && d < 9 && skyAt(mx + x, my + y)) C.set(mx + x, my + y, 0xc4dcd8, d < 6 ? 0.2 : 0.09); } // its light stays in the sky, off the cliffs
  // ruins far out in the water: a row of thin columns, some broken
  for (const [x, top, w] of [[33, 26, 3], [41, 33, 3], [49, 24, 3], [97, 34, 3]]) { for (let y = top; y < 47; y++) for (let i = 0; i < w; i++) C.set(x + i, y, i === 0 ? 0x4d6866 : i === w - 1 ? 0x2c4344 : 0x3b5453); if (top < 27) for (let i = -1; i <= w; i++) C.set(x + i, top - 1, 0x4d6866); for (let y = 47; y < 53; y += 2) for (let i = 0; i < w; i++) C.set(x + i, y, 0x35595a, 0.7); }
  for (let i = -1; i < 12; i++) { C.set(41 + i, 23, 0x4d6866); C.set(41 + i, 24, 0x35504f); } // a beam still up on two of them
  if (moon) for (let y = 46; y < WALL + 3; y += 2) for (let k = 0; k < 2; k++) { const n = C.int(2, 6), x0 = mx - 3 + C.int(-3, 2); for (let i = 0; i < n; i++) C.set(x0 + i, y, 0x9db9ad, 0.55); }
  for (let k = 0; k < 26; k++) { const y = C.int(47, WALL + 2), x = C.int(0, W - 6), n = C.int(2, 6); for (let i = 0; i < n; i++) C.set(x + i, y, 0x3f6d6e, 0.6); }
  if (step === 4) C.stamp(['..........bb.', '........bbb..', '.bb..b.bbb...', 'bbbbbbbbb....', '..b.bbbbb....', '.....bbbbbb..', '......bb..bb.', '.......b...bb'], 77, 11, { b: 0x15203a }, { shadow: 0 }); // he flies past just under the moon, wings up (seen from the side: straight on it made a smiley)
  return C;
}

function lake(step) {
  const s = step - 1, base = { sprites: {}, palette: {}, seeds: [142, 21, 85, 64, 103, 167], boss: { art: { decor: { bones: 2, skulls: 0 } } },
    old: { fills: [0, 2, 1, 1, 0, 2], props: [[2, 'tomb', 114, 150, true], [2, 'candles', 117, 143], [1, 'tomb', 0, 172], [1, 'candles', 3, 165], [1, 'candles', 88, 72], [2, 'urn', 78, 70], [1, 'urn', 30, 72], [3, 'urn', 1, 206]] } };
  const C = L.canvas(buildUp(base, { step, layout: s, boss: step === 6 }, L.art, { width: W, height: H, wallH: WALL }).pixels, 60 + step), O = outside(step);
  // ---- the wall comes down, brick by brick, from two weak spots; the bit round the door stands to the end
  const amount = AMOUNT.wall[s], open = new Uint8Array(W * (WALL + 1)), pillar = (x) => PILLARS.find(([c]) => Math.abs(x + 0.5 - c) <= 6);
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) {
    const p = pillar(x); if (p) { const cut = p[1][s]; if (cut && y < cut + Math.floor(hash(Math.floor(x / 2), p[0]) * 5)) open[y * W + x] = 1; continue; }
    const k = Math.floor((WALL - y) / 5), i = Math.floor((x + (k % 2) * 5) / 10), cx = i * 10 + 5 - (k % 2) * 5, cy = WALL - k * 5 - 2, n = hash(i + 40, k + 7);
    let v = Math.min(Math.hypot(cx - 46, (cy - 14) * 1.1) / 66, 0.2 + Math.hypot(cx - 88, (cy - 16) * 1.1) / 66) + n * 0.12;
    if (step === 6) { const d = Math.abs(cx - 65), up = WALL - cy; v = d < 13 && up < 38 + n * 8 ? 9 : d < 25 && up < 40 - (d - 10) * 1.7 + n * 9 ? 9 : up < 5 && n < 0.45 ? 9 : 0; }
    else if (Math.abs(cx - 65) < 17 && cy > 26) v = 9; else if (cy > 54) v += 0.25;
    if (v < amount) open[y * W + x] = 1;
  }
  const isOpen = (x, y) => x >= 0 && x < W && y >= 0 && y <= WALL && open[y * W + x];
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) {
    if (isOpen(x, y)) { C.set(x, y, O.get(x, y)); continue; }
    if (isOpen(x, y - 1)) C.set(x, y, 0x857f6d); else if (isOpen(x, y - 2)) C.lit(x, y, 14); // moonlight on every broken edge
    else if (isOpen(x + 1, y) || isOpen(x - 1, y)) C.set(x, y, 0x5e594c); else if (isOpen(x, y + 1)) C.set(x, y, 0x2a2620);
    if (step > 3) C.set(x, y, 0x4a5f52, 0.06 * (step - 3));
  }
  // ivy hangs from the broken edges and the top
  for (let k = 0; k < step * 4; k++) { const x = C.int(2, W - 3); if (Math.abs(x - 65) < 10) continue; let y = 0; while (y < WALL && isOpen(x, y)) y++; const n = C.int(5, 9 + step * 2); for (let j = 0; j < n && y + j < WALL - 3; j++) { C.set(x + (j % 6 > 3 ? 1 : 0), y + j, j % 3 ? P.g : P.d); if (j % 3 === 1) C.set(x + (j % 2 ? 1 : -1), y + j, P.G); } }
  // ---- the water comes in from the wall and the sides; the middle stays dry the longest
  const amt = AMOUNT.water[s], big = field(24, 3), small = field(9, 5), mossy = field(13, 11);
  const dry = (x, y) => { const e = Math.min(x, W - 1 - x) / 65; return e * 0.72 + big(x, y) * 0.62 + small(x, y) * 0.2 - Math.max(0, 1 - (y - WALL) / 34) * 0.5 - (step === 6 && y < WALL + 30 ? 0.3 : 0) + 0.62 * clamp(1.15 - Math.hypot((x - 65) / 15, (y - WALL) / 17)); };
  const wet = new Float32Array(W * H);
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    if (y === WALL && !isOpen(x, WALL - 1)) { wet[y * W + x] = 0; continue; }
    const d = amt - dry(x, y); wet[y * W + x] = d > 0 ? d : 0;
    if (d <= 0) { // moss and grass on the dry stone, most of it by the water
      const g = AMOUNT.green[s] - mossy(x, y) * 0.55 + Math.max(0, 0.16 + d) * 1.1; if (g > 0) C.set(x, y, g > 0.13 && (hash(x, y >> 1) > 0.86 || (hash(x >> 1, y) > 0.9 && y % 2)) ? P.G : hash(x + 9, y) > 0.93 ? P.d : P.g, g > 0.1 ? 0.62 : 0.36);
      if (d > -0.035) C.lit(x, y, -12);
    } else if (d < 0.022) C.set(x, y, WATER.light, 0.75);
    else C.set(x, y, d > 0.42 ? WATER.deep : WATER.mid, d < 0.12 ? 0.6 : d < 0.3 ? 0.76 : 0.88); // the drowned floor shows through where it is shallow
  }
  const isWet = (x, y, m = 0.05) => x >= 0 && x < W && y >= WALL && y < H && wet[y * W + x] > m;
  for (let k = 0; k < 60 + step * 45; k++) { const x = C.int(0, W - 4), y = C.int(WALL + 1, H - 3), n = C.int(2, 7); for (let i = 0; i < n; i++) if (isWet(x + i, y)) C.set(x + i, y, WATER.light, 0.55); }
  if (step > 4) for (let y = WALL; y < WALL + 44; y += 2) { const n = C.int(2, 7), x0 = MOON.x - 4 + C.int(-3, 4); for (let i = 0; i < n; i++) if (isWet(x0 + i, y)) C.set(x0 + i, y, 0x9db9ad, 0.45 * (1 - (y - WALL) / 60)); } // the moon on the water
  // ---- what grows and what fell
  const put = (list) => { for (const [from, name, x, y, flip, to = 9] of list) if (step >= from && step <= to) { const inWater = isWet(x + 5, y + S[name].length - 1); C.stamp(S[name], x, y, P, { flip, shadow: name.startsWith('pad') ? 6 : 12 });
    if (inWater && !name.startsWith('pad')) { const w = S[name][0].length; for (let i = 0; i < w; i++) if (isWet(x + i, y + S[name].length)) C.set(x + i, y + S[name].length, WATER.light, i % 4 ? 0.7 : 0.2); } } };
  if (step >= 5) tree(C, step === 5 ? 3 : 8, WALL + 14, [[-14, 60], [-6, 68], [3, 66], [10, 58], [-2, 58], [15, 51, 1], [-10, 50], [6, 49, 1]]);
  if (step >= 6) tree(C, 121, WALL + 18, [[-20, 58], [-12, 66], [-3, 70], [4, 62], [-21, 49, 1], [2, 51], [-13, 48, 1]], -1);
  put([[2, 'stones', 36, 64], [3, 'stoneS', 28, 67], [3, 'stones', 83, 64, true], [4, 'stones', 92, 65], [4, 'drum', 14, 67], [5, 'column', 99, 66], [3, 'stoneS', 49, 66], [5, 'stones', 30, 68, true],
    [1, 'reedsS', 1, 84], [2, 'reeds', 120, 86], [2, 'bloomS', 122, 128], [3, 'reeds', 0, 108], [3, 'fern', 0, 150], [4, 'bloom', 119, 146], [4, 'reedsS', 122, 176], [5, 'bloom', 1, 170], [5, 'fern', 118, 196], [5, 'reeds', 120, 112], [4, 'reedsS', 2, 196], [6, 'column', -6, 132], [6, 'drum', 118, 162], [6, 'bloomS', 14, 92], [6, 'bloomS', 108, 94],
    [2, 'padS', 12, 98], [3, 'pad', 108, 108], [4, 'padF', 12, 124], [4, 'padS', 106, 134], [5, 'pad', 14, 156], [5, 'padF', 104, 164], [6, 'pad', 40, 84], [6, 'padF', 92, 82], [6, 'padS', 28, 104], [6, 'padS', 98, 118], [6, 'pad', 10, 186], [5, 'padS', 110, 186], [6, 'pad', 104, 206],
    [1, 'scales', 104, 112], [3, 'scales', 16, 142], [5, 'egg', 121, 136], [4, 'egg', 1, 134, false, 5], [6, 'nest', -3, 108], [6, 'nest', 112, 124, true], [6, 'scales', 88, 150]]);
  for (let k = 0; k < (step - 2) * 5; k++) { const x = C.rnd() < 0.5 ? C.int(2, 34) : C.int(94, 127), y = C.int(30, 215); C.glow(x, y, 3, P.y, 0.22); C.set(x, y, 0xe2dfb0); } // fireflies
  return C;
}
const FOES = [[['stormSprite', 44, 118], ['reefShark', 88, 120]], [['stormWyvern', 46, 118], ['stormSprite', 90, 120]], [['stormCaller', 42, 118], ['stormWyvern', 88, 118]], [['stormSprite', 40, 120], ['stormCaller', 66, 112], ['stormWyvern', 94, 120]], [['stormWyvern', 42, 118], ['stormCaller', 66, 114], ['stormWyvern', 92, 118]], [['vharox', 65, 124]]];
export { field, hash, clamp, outside, tree, S, P, MOON }; // kraken.mjs goes on from here
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
  const only = process.argv[3];
  for (let step = 1; step <= 6; step++) { const C = lake(step); L.door(C); if (step < 6) L.torches(C); if (only !== 'bare') L.squad(C, FOES[step - 1]); L.png(C, `${out}/floor-${154 + step}.png`); }
}
