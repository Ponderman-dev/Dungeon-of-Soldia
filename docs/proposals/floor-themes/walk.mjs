// AFTER THE KRAKEN (user, 2026-12-29: 'after kraken, the heroes walk on 5 empty floors then they arrive at the entrance castle').
// 181-187 (first 5, then '2 more floors'): no enemies, no wall, no door: one long stone road out of the black water, over the nothing, to the castle.
// 188: the entrance.
// Run: node docs/proposals/floor-themes/walk.mjs <out folder>  -> floor-181..188 .png
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { field, hash, clamp } from './lake.mjs';
import { P, S, KNIGHT, MAGE, ARCHER, ROGUE, banner } from './castle.mjs';
const { W, H, WALL, mix, shade } = L, out = process.argv[2] || '.'; const RUN = process.argv[1] === fileURLToPath(import.meta.url); if (RUN) fs.mkdirSync(out, { recursive: true });
const HOR = 50; // where the far castle stands
const SP = { ...P, post: ['.eee.', 'eeEEd', 'EEEdd', '.EEd.', '.EEd.', '.EEd.', 'eEEdd', 'EEddd'], postLit: ['.f...', '.ff..', 'fRff.', 'fRRf.', 'xyyyx', '.xyx.', '.eee.', 'eeEEd', 'EEEdd', '.EEd.', '.EEd.', '.EEd.', 'eEEdd', 'EEddd'], jelly: ['.OOo.', 'OOooo', 'ooooo', '.o.o.', 'o.o..', '..o.o'] };
const pal = { ...P, O: 0x9ad8d8, o: 0x4f9aa4 };
// a tower: face, lit left edge, dark right edge, a pointed roof in his indigo, small lit windows
function tower(C, x, base, w, h, roof, T, seed) { const [f, l, d] = T.stone, top = base - h;
  for (let y = top; y < base; y++) for (let i = 0; i < w; i++) C.set(x + i, y, i === 0 ? l : i >= w - Math.max(1, w >> 2) ? d : T.bricks && (y - top) % 5 === 0 ? d : T.bricks && ((y - top) % 5 === 2 && hash((x + i) >> 1, y + seed) > 0.8) ? l : f);
  for (let i = -1; i <= w; i++) { C.set(x + i, top, l); C.set(x + i, top + 1, d); }
  for (let j = 0; j < roof; j++) { const r = ((w + 2) / 2) * (1 - (j + 0.5) / roof), m = x + (w - 1) / 2; for (let i = Math.ceil(m - r); i <= Math.floor(m + r); i++) C.set(i, top - 1 - j, i < m - r * 0.3 ? T.roof[1] : i > m + r * 0.4 ? T.roof[2] : T.roof[0]); }
  if (w > 3) for (let y = top + 5; y < base - 6; y += 9) if (hash(x, y + seed) < T.lit) { const m = x + (w >> 1) - 1; C.set(m, y, 0xe0a050); C.set(m, y + 1, 0xc07c3c); if (w > 7) { C.set(m, y + 2, 0xc07c3c); C.set(m, y - 1, 0x7a5a48); } C.glow(m, y, w > 7 ? 5 : 3, 0xd99a50, 0.2); } }
// time (seconds) moves the mist, the water, the flames and the sea life (walk-clip.mjs); 0 = the sample picture
// ONE LONG ROAD (user: heroes getting smaller = 'jarring', 'we can add more floors'): straight, seen from above, the same width everywhere; every floor is the next piece
// of the same picture, so nothing jumps when the floors slide. All numbers glide from this floor's value (bottom) to the next floor's (top).
const HALF = 31, FIRST = 181, LAST = 187, NUM = ['cliff', 'water', 'light', 'dark', 'worn', 'holes'];
function walk(n, time = 0) {
  const T = FLOORS[n], N = FLOORS[n + 1] || T, C = L.canvas(new Uint32Array(W * H).fill(0x06080f), T.seed), up = (LAST - n) * H; // up + y = the place on the whole road
  const wall = field(9, 4), big = field(19, 6), soft = field(9, 9), film = field(15, 13), at = (k, y) => T[k] + (N[k] - T[k]) * (1 - y / H), P_ = Array.from({ length: H }, (_, y) => Object.fromEntries(NUM.map((k) => [k, at(k, y)])));
  // both sides: black water, then an edge, then nothing but mist far below
  for (let y = 0; y < H; y++) { const g = y + up, p = P_[y]; for (let x = 0; x < W; x++) { const m = big(x + time * 2.2, g * 1.7) + (soft(x + time * 3.4, g * 2) - 0.5) * 0.3, still = big(x * 1.2 + 200, g) * 0.8 + soft(x, g) * 0.2, d = p.water * 1.25 - still;
    C.set(x, y, d > 0 ? (d < 0.03 ? 0x1c3848 : d < 0.06 ? 0x102330 : m > 0.62 ? 0x0c1a26 : 0x081019) : m > 0.68 ? mix(0x10162a, 0x232c4c, p.light) : m > 0.52 ? mix(0x0b0f1c, 0x171e36, p.light) : 0x070910); if (d > 0.08) C.wet = 1; } }
  for (let q = 0; q < 90; q++) { const x = C.int(0, W - 9) + Math.round(Math.sin(time * 0.9 + q) * 2 - Math.sin(q) * 2), y = C.int(2, H - 2), w = C.int(3, 8); if (P_[y].water > 0.75) for (let i = 0; i < w; i++) C.set(x + i, y, 0x1f3d50, 0.7); }
  // the cliffs of the abyss on both sides stand back, floor by floor
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = y + up, side = x < 65 ? 0 : 1, e = side ? W - 1 - x : x, edge = P_[y].cliff + (wall(side * 60 + 5, g * 0.6) - 0.5) * 15; if (P_[y].cliff < 1 || e > edge) continue; const v = hash(Math.floor(e / 4 + (wall(x, g * 0.3) - 0.5) * 3), 31 + side), c = [0x101823, 0x151f2c, 0x121b27, 0x1a2533][Math.floor(v * 4)]; C.set(x, y, e > edge - 1.4 ? 0x33475a : e > edge - 3 ? shade(c, 8) : c); }
  // the road
  const slab = [0x4a4d5e, 0x434656, 0x505366, 0x3e4151], bay = (y) => { for (const [a, b] of T.bays || []) if (y >= a && y < b) return 15 - Math.max(0, 5 - (y - a), 5 - (b - 1 - y)); return 0; };
  for (let y = 0; y < H; y++) { const g = y + up, p = P_[y], r = Math.floor(g / 11), v = g % 11, more = bay(y), l = HALF + more - (more ? 0 : Math.floor(hash(r, 41) * p.worn * 7)), rr = HALF + more - (more ? 0 : Math.floor(hash(r, 42) * p.worn * 7));
    for (let x = 65 - l; x <= 65 + rr; x++) { const u = x + (r % 2) * 7, i = Math.floor(u / 14), f = u % 14; if (hash(i * 5, r + 7) < p.holes && Math.abs(x - 65) > 13 && !more) continue;
      let c = slab[Math.floor(hash(i, r + 3) * 4)]; if (f < 1 || v === 0) c = 0x262834; else if (v === 1) c = shade(c, 6); else if (v === 10) c = shade(c, -6); else if (hash(x, g) > 0.97) c = shade(c, 7);
      if (x < 66 - l) c = 0x6a6d7e; else if (x > 64 + rr) c = 0x2a2c38; c = mix(c, 0x0a0d17, 0.14 + p.dark); C.set(x, y, c);
      if (p.water > 0.4) { const d = film(x, g) - (1.42 - p.water * 0.84); if (d > 0) C.set(x, y, d < 0.035 ? 0x3c6474 : 0x0d1f2c, d < 0.035 ? 0.7 : 0.8); } } }
  for (let q = 0; q < 9; q++) { let x = C.int(44, 86), y = C.int(6, H - 14); for (let k = C.int(4, 10); k > 0; k--) { C.lit(x, y, -13); x += C.rnd() < 0.5 ? 1 : -1; if (C.rnd() < 0.6) y++; } }
  // the last floors: the castle at the end of the road, which goes into the mist below it
  if (T.castle) { for (let y = 0; y < 92; y++) for (let x = 0; x < W; x++) { const b = clamp(1 - Math.hypot((x - 65) / 66, (y - 46) / 52)), step = Math.floor((b + (soft(x, y) - 0.5) * 0.12) * 5) / 5, sky = mix(0x070a12, 0x2c3558, clamp(step) * T.sky), k = clamp((92 - y + (big(x + time * 2.2, y * 2) - 0.5) * 26) / 26); C.set(x, y, sky, Math.round(k * 5) / 5); }
    for (const [x, w, h, roof] of T.castle) tower(C, x, HOR + 2, w, h, roof, T.look, T.seed);
    for (let x = 0; x < W; x++) { const a = T.castle.reduce((m, [cx, w]) => Math.max(m, Math.min(x - cx + 3, cx + w + 3 - x)), 0), low = HOR + 3 + Math.min(a * 0.9, T.crag) * (0.55 + soft(x * 1.4, 70) * 0.8); if (a > 0) for (let y = HOR + 2; y < low; y++) { const v = hash(Math.floor(x / 3 + (wall(x, y * 0.4) - 0.5) * 2), 77); C.set(x, y, v > 0.7 ? T.look.stone[0] : v > 0.35 ? T.look.stone[2] : shade(T.look.stone[2], -5)); } }
    for (let y = HOR; y < 90; y++) for (let x = 0; x < W; x++) { const m = big(x + time * 3 + 40, y * 2.2) * 0.7 + soft(x + time * 5, y * 2.4) * 0.3 + 0.28 - Math.abs(y - 68) / 42; if (m > 0.5) C.set(x, y, m > 0.62 ? 0x232c4c : 0x1a2140, 0.85); } }
  for (const [name, x0, y0, side] of T.things) { const y = y0 + (name === 'jelly' ? Math.round(Math.sin(time * 1.3 + x0) * 2 - Math.sin(x0) * 2) : 0), lamp = name === 'postLit' ? Math.floor(time * 7 + y0 * 3 + (x0 === 'R' ? 4 : 0)) : 0, flip = name === 'postLit' && time ? lamp % 3 === 1 : side, x = x0 === 'L' ? 65 - HALF + 1 : x0 === 'R' ? 65 + HALF - 6 : x0;
    if (WHO[name]) { const b = WHO[name], cut = side === 'broken' ? b.length - 7 : 0, rows = b.slice(cut).map((r, j) => [...r].map((c, i) => (cut && j < 3 && hash(i + x, 9) * 4 > j + 0.6 ? '.' : c)).join('')); C.stamp(S.foot, x, y, pal, {}); C.stamp(rows, x + 1, y - rows.length + 1, pal, { shadow: 0 }); continue; }
    const s = SP[name] || S[name]; if (name === 'postLit') C.glow(x + 2, y + 1, 19, 0xd99a50, 0.26 + (time ? (hash(lamp, 5) - 0.5) * 0.07 : 0)); if (name === 'jelly') C.glow(x + 2, y + 2, 12, 0x5fc0c8, 0.16); C.stamp(s, x, y, pal, { flip, shadow: name === 'jelly' ? 0 : 10 }); }
  for (let q = 0; q < T.motes; q++) { const x = C.int(2, W - 3) + Math.round((Math.sin(time * 0.5 + q) - Math.sin(q)) * 4), y = C.int(8, H - 8) - Math.round((Math.sin(time * 0.4 + q * 2) - Math.sin(q * 2)) * 5); C.set(x, y, 0x8fd0d4, 0.8); C.glow(x, y, 3, 0x5fc0c8, 0.14); }
  return C;
}
const WHO = { knight: KNIGHT, mage: MAGE, archer: ARCHER, rogue: ROGUE };
const far1 = { stone: [0x1b2138, 0x2a3252, 0x141829], roof: [0x20204a, 0x2f3064, 0x171735], lit: 0.75 }, mid = { stone: [0x222840, 0x363d5c, 0x181d2f], roof: [0x262655, 0x393a72, 0x1b1b3d], lit: 0.75 }, far2 = { stone: [0x2b3149, 0x434a68, 0x1d2234], roof: [0x2c2c60, 0x43457f, 0x1f1f45], lit: 0.7, bricks: true };
const FLOORS = {
  181: { seed: 4, cliff: 30, water: 1, light: 0.05, dark: 0.18, worn: 1, holes: 0.12, motes: 16, things: [['coral', 98, 128], ['tubes', 27, 60], ['jelly', 26, 196], ['jelly', 100, 34], ['weed', 97, 214], ['weed', 28, 128], ['rubbleS', 50, 246]] },
  182: { seed: 17, cliff: 16, water: 0.72, light: 0.14, dark: 0.16, worn: 0.9, holes: 0.1, motes: 5, things: [['jelly', 14, 214], ['weed', 99, 236], ['rubble', 42, 110], ['rubbleS', 82, 40]] },
  183: { seed: 23, cliff: 6, water: 0.3, light: 0.24, dark: 0.14, worn: 1, holes: 0.14, motes: 0, things: [['rubbleS', 44, 196], ['rubble', 78, 74]] },
  184: { seed: 37, cliff: 0, water: 0, light: 0.46, dark: 0.1, worn: 0.9, holes: 0.11, motes: 0, bays: [[96, 134]], things: [['knight', 21, 118, 'broken'], ['mage', 97, 118, 'broken'], ['rubble', 36, 124], ['head', 88, 126], ['post', 'R', 220], ['post', 'L', 40], ['postLit', 'R', 35]] },
  185: { seed: 47, cliff: 0, water: 0, light: 0.68, dark: 0.06, worn: 0.45, holes: 0.03, motes: 0, sky: 0.6, look: far1, crag: 8, castle: [[45, 4, 11, 5], [81, 4, 11, 5], [51, 5, 17, 7], [74, 5, 17, 7], [49, 32, 9, 0], [57, 5, 24, 8], [68, 5, 24, 8], [61, 8, 31, 11]], things: [['postLit', 'L', 210], ['postLit', 'R', 210], ['postLit', 'L', 136], ['postLit', 'R', 136]] },
  186: { seed: 53, cliff: 0, water: 0, light: 0.8, dark: 0.04, worn: 0.25, holes: 0, motes: 0, sky: 0.8, look: mid, crag: 12, castle: [[25, 6, 17, 8], [99, 6, 17, 8], [28, 74, 13, 0], [36, 8, 26, 10], [86, 8, 26, 10], [44, 42, 20, 0], [47, 9, 35, 11], [74, 9, 35, 11], [57, 16, 41, 13]], bays: [[150, 188]], things: [['archer', 21, 172], ['rogue', 97, 172], ['postLit', 'L', 226], ['postLit', 'R', 226], ['postLit', 'L', 108], ['postLit', 'R', 108]] },
  187: { seed: 59, cliff: 0, water: 0, light: 0.95, dark: 0.02, worn: 0.1, holes: 0, motes: 0, sky: 0.95, look: far2, crag: 17, castle: [[8, 9, 26, 11], [113, 9, 26, 11], [12, 106, 20, 0], [24, 11, 38, 13], [95, 11, 38, 13], [36, 58, 31, 0], [40, 12, 50, 14], [78, 12, 50, 14], [54, 22, 64, 14]], bays: [[150, 188]], things: [['knight', 21, 172], ['mage', 97, 172], ['postLit', 'L', 232], ['postLit', 'R', 232], ['postLit', 'L', 196], ['postLit', 'R', 196], ['postLit', 'L', 126], ['postLit', 'R', 126], ['postLit', 'L', 96], ['postLit', 'R', 96]] },
};
// ---- 188: the entrance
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
  for (let y = WALL + 15; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), lim = 4 + near(x < 65 ? 2 : 99, y) * 7 + clamp((y - 170) / 110) * 1; const d = e - Math.floor(lim); if (d < 0) C.set(x, y, near(x + time * 2.2, y * 2) > 0.62 ? 0x141a30 : 0x080a12); else if (d < 1) C.set(x, y, x < 65 ? 0x747788 : 0x2a2c38); }
  // his carpet begins here
  for (let y = WALL + 1; y < 150; y++) for (let x = 55; x < 76; x++) { const s = Math.min(x - 55, 75 - x); if ((y > 141 && hash(x, 7) * 9 > 150 - y) || (s < 1 && hash(y >> 2, x) < 0.3)) continue; C.set(x, y, shade(s === 1 ? 0xa07f42 : (y + Math.abs(x - 65)) % 16 === 0 && s > 3 ? 0x44477f : 0x343467, y < WALL + 15 && (y - WALL - 1) % 7 > 4 ? -12 : 0)); }
  C.stamp(banner(40, 0), 7, 14, P, { shadow: 0 }); C.stamp(banner(40, 0), 109, 14, P, { shadow: 0 });
  for (const [who, x] of [[KNIGHT, 19], [MAGE, 98]]) { C.stamp(S.foot, x, 78, P, {}); C.stamp(who, x + 1, 78 - who.length + 1, P, { shadow: 0 }); }
  for (const [x, y] of [[14, 118], [106, 118], [16, 164], [104, 164]]) { C.glow(x + 4, y + 2, 20, 0xd99a50, 0.22 + (time ? (hash(Math.floor(time * 7) + x, y) - 0.5) * 0.08 : 0)); C.stamp(S.brazier, x, y, P, { shadow: 12, flip: time > 0 && Math.floor(time * 7 + x) % 3 === 1 }); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) C.set(x, y, 0x0b0b13, 0.1 + clamp((y - 200) / 82) * 0.25);
  return C;
}
export { walk, entrance, FLOORS };
if (RUN) {
  for (const n of Object.keys(FLOORS)) { const C = walk(+n); L.squad(C, []); L.png(C, `${out}/floor-${n}.png`); }
  const E = entrance(); L.squad(E, [['fallenPaladin', 44, 122], ['fallenPaladin', 88, 122]]); L.png(E, `${out}/floor-188.png`);
}
