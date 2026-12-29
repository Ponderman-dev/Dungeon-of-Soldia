// AFTER THE KRAKEN (user, 2026-12-29: 'after kraken, the heroes walk on 5 empty floors then they arrive at the entrance castle').
// 181-185: no enemies, no wall, no door: one old stone road out of the black water, the cliffs open again, and far away the castle: nothing, nothing, one lit window, its towers, all of it.
// 186: the entrance: a gate so big that a normal door fits in it.
// Run: node docs/proposals/floor-themes/walk.mjs <out folder>  -> floor-181..186 .png
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { field, hash, clamp } from './lake.mjs';
import { P, S, KNIGHT, MAGE, banner } from './castle.mjs';
const { W, H, WALL, mix, shade } = L, out = process.argv[2] || '.'; const RUN = process.argv[1] === fileURLToPath(import.meta.url); if (RUN) fs.mkdirSync(out, { recursive: true });
const HOR = 50, half = (y) => y > 165 ? 31 : 4 + 27 * (1 - (1 - (y - HOR) / (165 - HOR)) ** 1.9);
const SP = { ...P, post: ['.eee.', 'eeEEd', 'EEEdd', '.EEd.', '.EEd.', '.EEd.', 'eEEdd', 'EEddd'], postLit: ['.f...', '.ff..', 'fRff.', 'fRRf.', 'xyyyx', '.xyx.', '.eee.', 'eeEEd', 'EEEdd', '.EEd.', '.EEd.', '.EEd.', 'eEEdd', 'EEddd'], jelly: ['.OOo.', 'OOooo', 'ooooo', '.o.o.', 'o.o..', '..o.o'] };
const pal = { ...P, O: 0x9ad8d8, o: 0x4f9aa4 };
// a tower: face, lit left edge, dark right edge, a pointed roof in his indigo, small lit windows
function tower(C, x, base, w, h, roof, T, seed) { const [f, l, d] = T.stone, top = base - h;
  for (let y = top; y < base; y++) for (let i = 0; i < w; i++) C.set(x + i, y, i === 0 ? l : i >= w - Math.max(1, w >> 2) ? d : T.bricks && (y - top) % 5 === 0 ? d : T.bricks && ((y - top) % 5 === 2 && hash((x + i) >> 1, y + seed) > 0.8) ? l : f);
  for (let i = -1; i <= w; i++) { C.set(x + i, top, l); C.set(x + i, top + 1, d); }
  for (let j = 0; j < roof; j++) { const r = ((w + 2) / 2) * (1 - (j + 0.5) / roof), m = x + (w - 1) / 2; for (let i = Math.ceil(m - r); i <= Math.floor(m + r); i++) C.set(i, top - 1 - j, i < m - r * 0.3 ? T.roof[1] : i > m + r * 0.4 ? T.roof[2] : T.roof[0]); }
  if (w > 3) for (let y = top + 5; y < base - 6; y += 9) if (hash(x, y + seed) < T.lit) { const m = x + (w >> 1) - 1; C.set(m, y, 0xe0a050); C.set(m, y + 1, 0xc07c3c); if (w > 7) { C.set(m, y + 2, 0xc07c3c); C.set(m, y - 1, 0x7a5a48); } C.glow(m, y, w > 7 ? 5 : 3, 0xd99a50, 0.2); } }
// time (seconds) moves the mist, the water, the flames and the sea life (walk-clip.mjs); 0 = the sample picture
function walk(T, time = 0) {
  const C = L.canvas(new Uint32Array(W * H).fill(0x06080f), T.seed), cl = field(5, T.seed), big = field(19, T.seed + 2), soft = field(9, T.seed + 5);
  // the far dark: it gets a little lighter behind the castle
  for (let y = 0; y < HOR + 6; y++) for (let x = 0; x < W; x++) { const b = clamp(1 - Math.hypot((x - 65) / 62, (y - 46) / 50)), step = Math.floor((b + (soft(x, y) - 0.5) * 0.12) * 5) / 5; C.set(x, y, mix(0x070a12, 0x2c3558, clamp(step) * T.light)); }
  for (const [x, w, h, roof] of T.castle || []) tower(C, x, HOR + 2, w, h, roof, T.look, T.seed);
  if (T.spark) { C.set(65, 45, 0xe0a050); C.set(65, 46, 0xc07c3c); C.glow(65, 45, 6, 0xd99a50, 0.3 + Math.sin(time * 2.4) * 0.08); }
  const rock = new Uint8Array(W * H);
  // the cliffs of the abyss stand back again, floor by floor
  const foot = (x) => HOR + 3 + Math.floor(soft(x * 1.6, 40) * 16); for (let y = 0; y < HOR + 20; y++) for (let x = 0; x < W; x++) { if (y > foot(x)) continue; const a = Math.abs(x - 65), edge = T.open + (cl(x < 65 ? 3 : 90, y * 0.7) - 0.5) * 9 - Math.min(1, y / HOR) * T.open * 0.18; if (a < edge) continue; const v = hash(Math.floor(x / 3 + (cl(x, y * 0.25) - 0.5) * 2), T.seed), c = [0x0c121b, 0x101824, 0x0e151f, 0x131c29][Math.floor(v * 4)]; rock[y * W + x] = 1; C.set(x, y, mix(a < edge + 1.5 ? mix(c, 0x2a3a50, 0.3 + T.light * 0.4) : c, 0x070a12, clamp((y - HOR + 4) / 18) * 0.7)); }
  if (T.castle) for (let x = 0; x < W; x++) { const a = T.castle.reduce((m, [cx, w]) => Math.max(m, Math.min(x - cx + 3, cx + w + 3 - x)), 0); if (a <= 0) continue; const low = HOR + 3 + Math.min(a * 0.9, T.crag) * (0.55 + soft(x * 1.4, 70) * 0.8); for (let y = HOR; y < low; y++) { rock[y * W + x] = 1; if (y < HOR + 2) continue; const v = hash(Math.floor(x / 3 + (cl(x, y * 0.4) - 0.5) * 2), 77); C.set(x, y, mix(v > 0.7 ? T.look.stone[0] : v > 0.35 ? T.look.stone[2] : shade(T.look.stone[2], -5), 0x070a12, clamp((y - HOR) / T.crag) * 0.5)); } }
  // both sides: black water first, then nothing but mist far below
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) { if (rock[y * W + x]) continue; const m = big(x + time * 2.2, y * 1.7) + (soft(x + time * 3.4, y * 2) - 0.5) * 0.3; C.set(x, y, T.water ? (m > 0.62 ? 0x0c1a26 : 0x081019) : m > 0.68 ? mix(0x10162a, 0x232c4c, T.light) : m > 0.52 ? mix(0x0b0f1c, 0x171e36, T.light) : 0x070910); }
  if (T.water) for (let q = 0; q < 90 * T.water; q++) { const x = C.int(0, W - 9) + Math.round(Math.sin(time * 0.9 + q) * 2 - Math.sin(q) * 2), y = C.int(HOR + 6, H - 2), n = C.int(3, 8); for (let i = 0; i < n; i++) C.set(x + i, y, 0x1f3d50, 0.7); }
  // the road: long worn slabs, narrower with the distance
  const row = new Int32Array(H), in_ = new Int32Array(H); for (let y = H - 1, r = 0, k = 0; y >= HOR; y--) { row[y] = r; in_[y] = k++; if (k >= Math.max(2, Math.round(half(y) / 31 * 11))) { k = 0; r++; } }
  const slab = [0x4a4d5e, 0x434656, 0x505366, 0x3e4151], film = field(15, T.seed + 9);
  for (let y = HOR; y < H; y++) { const h = half(y), r = row[y], l = h - Math.floor(hash(r, T.seed) * T.worn * (h / 31) * 7), rr = h - Math.floor(hash(r, T.seed + 1) * T.worn * (h / 31) * 7);
    for (let x = Math.ceil(65 - l); x <= Math.floor(65 + rr); x++) { const u = (x - 65) / h * 2.4 + (r % 2) * 0.5 + 20, i = Math.floor(u), f = (u - i) * h / 2.4, far = clamp((112 - y) / 62); if (y > 90 && hash(i * 5, r + T.seed) < T.holes && Math.abs(x - 65) > 16) continue;
      let c = slab[Math.floor(hash(i, r + T.seed) * 4)]; if (h > 12 && (f < 1 || in_[y] === 0)) c = 0x262834; else if (h <= 12 && in_[y] === 0) c = 0x2c2e3b; else if (in_[y] === 1) c = shade(c, -6); else if (h > 20 && hash(x, y) > 0.97) c = shade(c, 7);
      if (x < 65 - l + 1) c = 0x6a6d7e; else if (x > 65 + rr - 1) c = 0x2a2c38; c = mix(c, 0x0a0d17, clamp(0.16 + T.dark + far * (0.5 - T.light * 0.3))); C.set(x, y, c);
      if (T.water) { const d = film(x, y) - (1 - T.water * 0.42); if (d > 0) C.set(x, y, d < 0.035 ? 0x3c6474 : 0x0d1f2c, d < 0.035 ? 0.7 : 0.8); } } }
  for (let q = 0; q < 7; q++) { let x = C.int(44, 86), y = C.int(130, H - 12); for (let n = C.int(4, 10); n > 0; n--) { C.lit(x, y, -13); x += C.rnd() < 0.5 ? 1 : -1; if (C.rnd() < 0.6) y++; } }
  for (const [name, x0, y0, side] of T.things) { const y = y0 + (name === 'jelly' ? Math.round(Math.sin(time * 1.3 + x0) * 2 - Math.sin(x0) * 2) : 0), lamp = name === 'postLit' ? Math.floor(time * 7 + y0 * 3 + (x0 === 'R' ? 4 : 0)) : 0, flip = name === 'postLit' && time ? lamp % 3 === 1 : side; const s = SP[name] || S[name], x = x0 === 'L' ? Math.round(65 - half(y + 10)) + 1 : x0 === 'R' ? Math.round(65 + half(y + 10)) - 6 : x0; if (name === 'postLit') C.glow(x + 2, y + 1, 17, 0xd99a50, 0.24 + (time ? (hash(lamp, 5) - 0.5) * 0.07 : 0)); if (name === 'jelly') C.glow(x + 2, y + 2, 12, 0x5fc0c8, 0.16); C.stamp(s, x, y, pal, { flip, shadow: name === 'jelly' ? 0 : 10 }); }
  for (let q = 0; q < T.motes; q++) { const x = C.int(2, W - 3) + Math.round((Math.sin(time * 0.5 + q) - Math.sin(q)) * 4), y = C.int(20, H - 6) - Math.round((Math.sin(time * 0.4 + q * 2) - Math.sin(q * 2)) * 5); C.set(x, y, 0x8fd0d4, 0.8); C.glow(x, y, 3, 0x5fc0c8, 0.14); }
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) C.set(x, y, 0x05060c, clamp((y - 200) / 82) * 0.35);
  return C;
}
const far1 = { stone: [0x1b2138, 0x2a3252, 0x141829], roof: [0x20204a, 0x2f3064, 0x171735], lit: 0.75 }, far2 = { stone: [0x2b3149, 0x434a68, 0x1d2234], roof: [0x2c2c60, 0x43457f, 0x1f1f45], lit: 0.7, bricks: true };
const FLOORS = {
  181: { seed: 4, open: 5, light: 0.05, dark: 0.2, worn: 1, holes: 0.14, water: 1, motes: 16, things: [['coral', 98, 128], ['tubes', 26, 150], ['jelly', 12, 104], ['jelly', 116, 172], ['weed', 97, 214], ['rubbleS', 28, 232]] },
  182: { seed: 11, open: 13, light: 0.16, dark: 0.16, worn: 0.9, holes: 0.1, water: 0.45, motes: 7, things: [['weed', 28, 118], ['jelly', 114, 226], ['rubble', 92, 180], ['rubbleS', 30, 214]] },
  183: { seed: 17, open: 27, light: 0.34, dark: 0.12, worn: 0.75, holes: 0.07, motes: 0, spark: true, things: [['post', 'L', 122], ['post', 'R', 122], ['rubbleS', 32, 176], ['post', 'R', 214]] },
  184: { seed: 23, open: 43, light: 0.62, dark: 0.07, worn: 0.5, holes: 0.03, motes: 0, look: far1, crag: 9, castle: [[45, 4, 11, 5], [81, 4, 11, 5], [51, 5, 17, 7], [74, 5, 17, 7], [49, 32, 9, 0], [57, 5, 24, 8], [68, 5, 24, 8], [61, 8, 31, 11]], things: [['post', 'L', 104], ['post', 'R', 104], ['postLit', 'L', 145], ['postLit', 'R', 145], ['post', 'L', 206], ['rubbleS', 90, 210]] },
  185: { seed: 31, open: 80, light: 0.95, dark: 0.02, worn: 0.25, holes: 0, motes: 0, look: far2, crag: 17, castle: [[8, 9, 26, 11], [113, 9, 26, 11], [12, 106, 20, 0], [24, 11, 38, 13], [95, 11, 38, 13], [36, 58, 31, 0], [40, 12, 50, 14], [78, 12, 50, 14], [54, 22, 64, 14]], things: [['postLit', 'L', 78], ['postLit', 'R', 78], ['postLit', 'L', 112], ['postLit', 'R', 112], ['postLit', 'L', 158], ['postLit', 'R', 158], ['shieldOld', 34, 212]] },
};
// ---- 186: the entrance
function entrance(time = 0, open = 0) { // open 0-1 = the two leaves swing in
  const T = { seed: 7 }, C = L.canvas(new Uint32Array(W * H), T.seed), near = field(17, 8), st = [0x4d5060, 0x474a59, 0x535666, 0x434654];
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) { const r = Math.floor((WALL - y) / 9), i = Math.floor((x + (r % 2) * 9) / 18), u = (x + (r % 2) * 9) % 18, v = (WALL - y) % 9; let c = shade(st[Math.floor(hash(i + 3, r + 7) * 4)], -5); if (!u || !v) c = 0x2b2d39; else if (v === 8) c = shade(c, 7); C.set(x, y, c); }
  // two round towers, taller than the picture
  for (const cx of [14, 116]) { for (let y = 0; y <= WALL; y++) for (let i = -17; i <= 17; i++) { const r = Math.floor((WALL - y) / 7), u = (i + 40 + (r % 2) * 5) % 10; let c = i < -13 ? 0x5d6071 : i < -5 ? 0x6b6e80 : i < 5 ? 0x5c5f70 : i < 12 ? 0x4a4d5c : 0x393b48; if ((WALL - y) % 7 === 0 || (u === 0 && Math.abs(i) < 14)) c = shade(c, -13); C.set(cx + i, y, c); }
    for (const [y, h, w] of [[2, 4, 18], [60, 7, 18]]) for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) C.set(cx + i, y + j, j === 0 ? 0x8b8e9c : j === h - 1 ? 0x3a3c49 : i > 8 ? 0x4b4e5c : 0x686b7b); for (let i = -17; i <= 17; i++) if (hash(i + cx, 3) < 0.85) C.set(cx + i, 7, 0x84652f); }
  // the great gate: an arch 46 wide, ONE gate (user: 'door on door???'): two leaves of old wood down to the floor, gold bands, his brim sign, two rings
  for (let y = 0; y <= WALL; y++) for (let i = -27; i <= 27; i++) { const a = Math.abs(i), w = y < 27 ? Math.sqrt(Math.max(0, 1 - ((27 - y) / 25) ** 2)) * 22 : 22; if (a > w + 4.5 || (w < 1 && y < 2)) continue; const x = 65 + i;
    if (a > w) { const b = y < 27 ? Math.floor(Math.atan2(27 - y, i) * 5) : Math.floor(y / 7); C.set(x, y, a > w + 3.5 ? 0x353744 : (y >= 27 ? y % 7 === 0 : Math.abs((Math.atan2(27 - y, i) * 5) % 1) < 0.12) ? 0x3a3c49 : i < 0 ? (b % 2 ? 0x8b8e9c : 0x7f8291) : b % 2 ? 0x696c7b : 0x5f6272); continue; }
    const W0 = 22, leaf = W0 * (1 - open * 0.72), from = W0 - leaf; // the leaf hangs on the outer side
    if (a < from) { // inside: his carpet runs into the dark between small lamps
      let c = 0x07080f; if (y > 40 && a <= 2 + (y - 40) * 0.3) c = mix(0x0c0c1c, a > 1 + (y - 40) * 0.3 ? 0x8f6d36 : 0x343467, (y - 38) / 29); else if (y > 40) c = mix(0x07080f, 0x33353f, (y - 40) / 34);
      for (const [lx, ly, g] of [[6, 37, 3], [10, 42, 5], [15, 49, 7]]) { const d = Math.hypot(a - lx, y - ly); if (d < g) c = mix(c, 0xd99a50, 0.3 * Math.ceil((1 - d / g) * 3) / 3); if (a === lx && (y === ly || (y === ly + 1 && g > 3))) c = 0xf0b860; }
      C.set(x, y, mix(0x07080f, c, open)); continue; }
    const q = Math.round((a - from) / leaf * W0); let c = q < 1 ? 0x17110f : q % 6 === 0 ? 0x2c1f1b : q % 6 === 1 ? 0x6b4a36 : hash(q, (y >> 2) + (i < 0 ? 9 : 0)) > 0.8 ? 0x4b3429 : 0x573c2e; if (a > w - 1.5) c = 0x2c1f1b;
    if (q > 0) { for (const b of [16, 40, 58]) if (y >= b && y < b + 4) c = y === b ? 0xdcc07a : y === b + 3 ? 0x5c4526 : q % 5 === 2 && y === b + 1 ? 0xf0dca0 : 0xa07f42; }
    const v = y - 24 + (q >> 1); if (q < 15 && v >= 6 && v < 9) c = v === 6 ? 0xdcc07a : v === 7 ? 0xb8924a : 0x6e532e; // the brim of his helmet, over both leaves
    if (q > 2 && q < 5 && y > 44 && y < 57) c = y === 45 || y === 56 ? 0x6e532e : q === 3 ? 0xdcc07a : 0x8f6d36; // two long pull handles
    if (open) c = mix(c, 0x0b0b13, open * 0.35); C.set(x, y, c); }
  // the terrace: wide slabs, two steps up to the gate, the drop on both sides
  const slab = [0x4f5264, 0x484b5c, 0x55586b, 0x434656];
  for (let y = WALL + 1; y < H; y++) for (let x = 0; x < W; x++) { const Y = y - WALL - 1, step = Y < 14 && x > 33 && x < 97 ? 1 + (Y >= 7) : 0, r = Math.floor(Y / 14), u = (x + (r % 2) * 11 + 4) % 22, i = Math.floor((x + (r % 2) * 11 + 4) / 22), v = Y % 14; let c = slab[Math.floor(hash(i, r + 5) * 4)];
    if (step) { const q = Y % 7; c = q < 4 ? 0x666979 : q === 4 ? 0x7d8090 : 0x3a3c49; if (x === 34 || x === 96) c = 0x3a3c49; if (q < 4 && (x + step * 8) % 16 === 0) c = 0x4d4f5d; } else if (!u || !v) c = 0x262834; else if (v === 1) c = shade(c, 6); else if (v === 13) c = shade(c, -6); if (hash(x + 9, y) > 0.975) c = shade(c, -6); C.set(x, y, c); }
  for (let y = WALL + 15; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), lim = 4 + near(x < 65 ? 2 : 99, y) * 9 + clamp((y - 170) / 110) * 12; const d = e - Math.floor(lim); if (d < 0) C.set(x, y, near(x + time * 2.2, y * 2) > 0.62 ? 0x141a30 : 0x080a12); else if (d < 1) C.set(x, y, x < 65 ? 0x747788 : 0x2a2c38); }
  // his carpet begins here
  for (let y = WALL + 1; y < 150; y++) for (let x = 55; x < 76; x++) { const s = Math.min(x - 55, 75 - x); if ((y > 141 && hash(x, 7) * 9 > 150 - y) || (s < 1 && hash(y >> 2, x) < 0.3)) continue; C.set(x, y, shade(s === 1 ? 0xa07f42 : (y + Math.abs(x - 65)) % 16 === 0 && s > 3 ? 0x44477f : 0x343467, y < WALL + 15 && (y - WALL - 1) % 7 > 4 ? -12 : 0)); }
  C.stamp(banner(40, 0), 7, 14, P, { shadow: 0 }); C.stamp(banner(40, 0), 109, 14, P, { shadow: 0 });
  for (const [who, x] of [[KNIGHT, 19], [MAGE, 98]]) { C.stamp(S.foot, x, 78, P, {}); C.stamp(who, x + 1, 78 - who.length + 1, P, { shadow: 0 }); }
  for (const [x, y] of [[14, 118], [106, 118], [16, 164], [104, 164]]) { C.glow(x + 4, y + 2, 20, 0xd99a50, 0.22 + (time ? (hash(Math.floor(time * 7) + x, y) - 0.5) * 0.08 : 0)); C.stamp(S.brazier, x, y, P, { shadow: 12, flip: time > 0 && Math.floor(time * 7 + x) % 3 === 1 }); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) C.set(x, y, 0x0b0b13, 0.1 + clamp((y - 200) / 82) * 0.25);
  return C;
}
export { walk, entrance, FLOORS, half };
if (RUN) {
  for (const [n, T] of Object.entries(FLOORS)) { const C = walk(T); L.squad(C, []); L.png(C, `${out}/floor-${n}.png`); }
  const E = entrance(); L.squad(E, [['fallenPaladin', 44, 122], ['fallenPaladin', 88, 122]]); L.png(E, `${out}/floor-186.png`);
}
