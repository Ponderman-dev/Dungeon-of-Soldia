// THE KRAKEN'S WATERS (user, 2026-12-29): floors 161-174 stay out on the lake behind Vharox (it does not go back to the plain dungeon), 175-179 lead to the Abyss Kraken, 180 is her room.
// The lake gets deeper and darker, the cliffs close in until no sky is left (no moon here), coral takes the ruins, her ink runs through the water, then her arms come up. Her own colours (violet arms, pink suckers, gold bands, coral).
// Run: node docs/proposals/floor-themes/kraken.mjs <out folder>  -> floor-161, 167, 173, 175..180 .png
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
import { field, hash, clamp, outside, tree, S as LAKE, P as LP, MOON } from './lake.mjs';
const { W, H, WALL, mix } = L, out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
const P = { ...LP, c: 0xa04a5c, C: 0xc46c74, k: 0x74344a, u: 0x3d7a80, U: 0x5fa0a0, v: 0x2a565f, a: 0x44385f, A: 0x5f5180, z: 0x31284a, i: 0xd483a6, y: 0xcf9f42, Y: 0xe8c872, x: 0x8f6428, w: 0xd8d6c8, W: 0xf0efe4, q: 0xa6a294, h: 0x4a3a2c, H: 0x6a543c, j: 0x32271f, m: 0x7fc4c8, M: 0xbfe6e4, r: 0xb0563f, R: 0xcf7a54, s: 0xc7a0a4, f: 0xe3c4c0, n: 0x94707a };
const S = {
  pad: LAKE.pad, padS: LAKE.padS, padF: LAKE.padF, reeds: LAKE.reeds, reedsS: LAKE.reedsS, column: LAKE.column, drum: LAKE.drum, stones: LAKE.stones, stoneS: LAKE.stoneS, bloomS: LAKE.bloomS, fern: LAKE.fern,
  coral: ['....C...C....', '.C..c.C.c..C.', '.c.Cc.c.cC.c.', '.cC.cCc.c.Cc.', 'C.cc.cc.ccc..', 'cC.cc.cccc.C.', '.cc.ccck..Cc.', '..ccckcc.cc..', '...kccckkc...', '....kcckk....', '.....kck.....', '....kkckk....'],
  coralS: ['..C..C..', 'C.c.Cc..', 'cCc.c..C', '.cc.c.Cc', '..cccck.', '...kck..', '..kkckk.'],
  tubes: ['..UU......', '.UvvU..UU.', '.uvvu.UvvU', '.uuuu.uvvu', '.uuuv.uuuu', '.uuuvUUuuv', '.uuuUvvUuv', '..uuuvvuuv', '..uuvuuvv.', '...uvuuv..', '..vvvvvvv.'],
  tubesS: ['.UU...', 'UvvU..', 'uuuuUU', 'uuuUvv', '.uuuvv', '.uvuuv', '.vvvvv'],
  clam: ['...fssf.....', '.fsfssfsf...', 'fsnfssfnsf..', 'snsnssnsns..', '.nnkkkknnn..', '..kkWWkkkk..', '.skkwwqkkks.', 'fssnkkkknssf', '.nsnsnnsnsn.', '...nnnnnn...'],
  shell: ['..f.f..', '.fsfsf.', 'fsnsnsf', 'snsnsns', '.nsnsn.', '...n...'], pearls: ['.......W..', '.W....wq..', 'wq........', '....W.....', '...wq...W.', '.......wq.'], star: ['...R...', '...r...', 'RrrRrrR', '..rrr..', '.rr.rr.', '.r...r.'],
  chest: ['..xHHHHHHHx..', '.xHhhhhhhhHx.', '.xhjjjjjjjhx.', '.xjYyWYyYjjx.', '.yYYwyYYyWYy.', 'xyyyyyyyyyyyx', 'xhhhhyYyhhhhx', 'xHhhhyjyhhHhx', 'xhhhhhhhhhhhx', '.jjjjjjjjjjj.'],
  jelly: ['...MMM...', '.MMmmmMM.', '.MmmmmmM.', 'MmmMmmmmm', 'mmmmmmumm', '.umumumu.', '.m.m.m.u.', '.m..m..m.', '..m.m.m..', '..u..u...'], jellyS: ['..MMM..', '.MmmmM.', 'MmmmmmM', '.umumu.', '.m.m.m.', '..u.u..'],
  ribs: ['H..............H....', '.H....H.......Hh..H.', '.hH...hH.....Hh..Hh.', '..hH...hH....Hh.Hh..', '..hh...hh....hh.hh..', '...hh..hh...hh.hh...', '...hhH.hhH.Hhh.hhH..', '.HHHhhHhhhHhhHHhhhHH', 'HhhhhhhhhhhhhhhhhhhH', 'hjhhjhhhhjhhhhjhhhhj', '.jjjjjjjjjjjjjjjjjj.'],
  bones: ['.........q.q...', 'ww..w..w.w.ww..', '.ww.w..w.w.wkw.', 'wwwwwwwwwwwwwww', '.ww.w..w.w.www.', 'ww..q..q.q.....'],
};
const crown = ['...........f...........', '........f.fsf.f........', '.....f.fsf.s.fsf.f.....', '....fsf.s.fsf.s.fsf....', '..f..s.fsnsnsf.s..f....', '.fsf.fsfsnsnsfsf.fsf...', '..sfsfsnsnsnsnsfsfs....', '.fsnsnsnssnssnsnsnsf...', '..nsnnsnssnssnsnnsn....', '...nnsnnsnsnsnnsnn.....', '.....nnnnsWsnnnn.......', '........nwqwn..........'].map((r) => r.slice(0, 23));
const PIL = [6, 24, 106, 124];

// an octopus arm along a curve: three flat shades, a dark edge of its own colour, pink suckers on the inner side, gold bands
function arm(C, pts, r0, r1, { bands = [], dim = 0, inner = 1, until = 1 } = {}) {
  const at = (t) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]]; return [0, 1].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * u + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * u * u + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * u * u * u)); };
  const N = 260, col = (c) => (dim ? mix(c, 0x142430, dim) : c), disc = (x, y, r, c) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (Math.hypot(i, j) <= r) C.set(x + i, y + j, c); };
  const path = Array.from({ length: Math.floor(N * until) + 1 }, (_, k) => { const t = k / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.01)), d = Math.hypot(x2 - x, y2 - y) || 1; return { t, x, y, r: r0 + (r1 - r0) * t, nx: -(y2 - y) / d, ny: (x2 - x) / d }; });
  for (const q of path) disc(q.x, q.y, q.r + 0.9, col(P.z));
  for (const q of path) disc(q.x, q.y, q.r, col(P.a));
  for (const q of path) if (q.r > 1.4) disc(q.x - q.nx * inner * q.r * 0.45, q.y - q.ny * inner * q.r * 0.45, Math.max(0.4, q.r * 0.3), col(P.A));
  for (const b of bands) for (const q of path) if (Math.abs(q.t - b) < 0.012) for (let i = -q.r - 0.8; i <= q.r + 0.8; i += 0.5) C.set(q.x + q.nx * i, q.y + q.ny * i, col(i * inner < -q.r * 0.3 ? P.Y : i * inner > q.r * 0.6 ? P.x : P.y));
  let last = -9; for (const [k, q] of path.entries()) if (k - last > 9 && bands.every((b) => Math.abs(q.t - b) > 0.025)) { last = k; const x = q.x + q.nx * inner * q.r * 0.72, y = q.y + q.ny * inner * q.r * 0.72; C.set(x, y, col(P.i)); if (q.r > 2.6) C.set(x, y + 1, col(P.i)); }
}

// one floor. T: deep = how dark the water and the air are (0..1), coral / ink = how much of it, water = how much is flooded, wall(cx, up, n) = is this brick still there, cuts = where the 4 pillars break
function floor(T) {
  const base = { sprites: {}, palette: {}, seeds: [T.seed], boss: { art: { decor: { bones: T.deep > 0.5 ? 0 : 2, skulls: 0 } } }, old: { fills: [0, 0, 0, 0, 0, 0], props: [] } };
  const C = L.canvas(buildUp(base, { step: 6, layout: 0, boss: true }, L.art, { width: W, height: H, wallH: WALL }).pixels, T.seed), O = outside(6, { moon: false, close: T.close });
  const k = T.deep, deepC = mix(mix(0x17343a, 0x0b1626, k), 0x05080f, T.night * 0.6), midC = mix(mix(0x1d4046, 0x122338, k), 0x080d18, T.night * 0.5), lightC = mix(mix(0x3f6d6e, 0x34587a, k), 0x1c3550, T.night * 0.6), rough = field(6, T.seed), cloudy = field(11, 77);
  for (let y = 0; y < WALL + 4; y++) for (let x = 0; x < W; x++) { let c = mix(O.get(x, y), 0x0d1828, k * 0.5); if (y >= 44) c = mix(c, midC, 0.5); // the same gorge
    c = mix(c, 0x04070d, T.night * (y >= 44 ? 0.8 : (O.get(x, y) & 255) > 0x68 ? 0.55 : 1)); // down into the abyss: no moon, the cliffs close in, the light goes (user)
    O.set(x, y, c); }
  for (const a of T.far || []) { arm(O, ...a); }
  // ---- the bit of wall with the door, and the pillars
  const open = new Uint8Array(W * (WALL + 1)), isOpen = (x, y) => x >= 0 && x < W && y >= 0 && y <= WALL && open[y * W + x];
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) {
    const p = PIL.findIndex((c) => Math.abs(x + 0.5 - c) <= 6); if (p >= 0) { if (y < T.cuts[p] + Math.floor(hash(Math.floor(x / 2), PIL[p]) * 5)) open[y * W + x] = 1; continue; }
    const r = Math.floor((WALL - y) / 5), i = Math.floor((x + (r % 2) * 5) / 10), cx = i * 10 + 5 - (r % 2) * 5, up = r * 5 + 2, n = hash(i + 40 + T.seed, r + 7);
    if (!((Math.abs(cx - 65) < 13 && up < 36) || T.wall(cx, up, n) || (up < 5 && n < 0.45))) open[y * W + x] = 1;
  }
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) {
    if (isOpen(x, y)) { C.set(x, y, O.get(x, y)); continue; }
    if (isOpen(x, y - 1)) C.set(x, y, 0x857f6d); else if (isOpen(x, y - 2)) C.lit(x, y, 14); else if (isOpen(x + 1, y) || isOpen(x - 1, y)) C.set(x, y, 0x5e594c); else if (isOpen(x, y + 1)) C.set(x, y, 0x2a2620);
    C.set(x, y, mix(0x3c5a56, 0x1a2a44, k), 0.12 + k * 0.26); C.set(x, y, 0x060a12, T.night * 0.42 * (1 - Math.max(0, 1 - Math.hypot(x - 65, y - 52) / 34) * 0.5)); // the door keeps a little light
  }
  for (let q = 0; q < 26 * (1 - k); q++) { const x = C.int(2, W - 3); if (Math.abs(x - 65) < 10) continue; let y = 0; while (y < WALL && isOpen(x, y)) y++; const n = C.int(6, 18); for (let j = 0; j < n && y + j < WALL - 3; j++) { C.set(x + (j % 6 > 3 ? 1 : 0), y + j, j % 3 ? P.g : P.d); if (j % 3 === 1) C.set(x + (j % 2 ? 1 : -1), y + j, P.G); } }
  // ---- water, ink, and what is still dry: grass at first, wet stone with sand and shells later
  const big = field(24, T.seed), small = field(9, T.seed + 2), swirl = field(15, 41), curl = field(7, 43), moss = field(13, 11), wet = new Float32Array(W * H);
  const dry = (x, y) => Math.min(x, W - 1 - x) / 65 * 0.78 + big(x, y) * 0.55 + small(x, y) * 0.2 - Math.max(0, 1 - (y - WALL) / 34) * 0.5 + 0.62 * clamp(1.15 - Math.hypot((x - 65) / 15, (y - WALL) / 17));
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    if (y === WALL && !isOpen(x, WALL - 1)) continue;
    const d = T.water - dry(x, y); wet[y * W + x] = Math.max(0, d);
    if (d <= 0) {
      C.set(x, y, 0x1c2a3c, k * 0.34);
      const g = 0.42 - moss(x, y) * 0.55 + Math.max(0, 0.16 + d) * 1.1; if (g > 0) { const grass = hash(x >> 2, y >> 2) > k * 1.5 - 0.25; C.set(x, y, grass ? (g > 0.13 && hash(x, y >> 1) > 0.86 ? P.G : hash(x + 9, y) > 0.93 ? P.d : P.g) : hash(x, y) > 0.9 ? 0x8a8068 : 0x6a624f, (g > 0.1 ? 0.6 : 0.34) * (grass ? 1 - k * 0.4 : 0.55)); }
      if (d > -0.035) C.lit(x, y, -12);
    } else if (d < 0.022) C.set(x, y, lightC, 0.75); else C.set(x, y, d > 0.42 ? deepC : midC, d < 0.12 ? 0.6 : d < 0.3 ? 0.78 : 0.9);
    if (T.ink && d > 0.02) { const s = swirl(x + curl(x, y) * 14, y + curl(y, x) * 14), near = clamp(1 - (y - WALL) / 230) * 0.35 + (1 - Math.min(x, W - 1 - x) / 65) * 0.18, v = T.ink + near - s; if (v > 0.3) C.set(x, y, v > 0.44 ? 0x1c1430 : 0x282042, v > 0.44 ? 0.82 : 0.7); }
  }
  const isWet = (x, y, m = 0.05) => x >= 0 && x < W && y >= WALL && y < H && wet[y * W + x] > m;
  for (let q = 0; q < 300; q++) { const x = C.int(0, W - 4), y = C.int(WALL + 1, H - 3), n = C.int(2, 7); for (let i = 0; i < n; i++) if (isWet(x + i, y)) C.set(x + i, y, lightC, 0.5); }
  if (T.trees) { tree(C, 8, WALL + 14, [[-14, 60], [-6, 68], [3, 66], [10, 58], [-2, 58], [15, 51, 1], [-10, 50], [6, 49, 1]]); }
  for (const a of T.near || []) arm(C, ...a);
  for (const [name, x, y, flip] of T.things) {
    if (name.startsWith('tip')) { const b = name === 'tip', m = flip ? -1 : 1, X = x + 5, k = b ? 1 : 0.68, Y = y + 17; // a small arm of hers out of the water
      arm(C, [[X, Y], [X + m * 2 * k, Y - 7 * k], [X - m * 1 * k, Y - 14 * k], [X + m * 2 * k, Y - 20 * k], [X + m * 7 * k, Y - 18 * k], [X + m * 6 * k, Y - 13 * k]], b ? 3.1 : 2.3, 0.9, { bands: b ? [0.3] : [], inner: m });
      for (let i = -5; i <= 5; i++) { C.set(X + i, Y + 2 + (Math.abs(i) > 3 ? 0 : 1), lightC, 0.9); if (Math.abs(i) < 4) C.set(X + i, Y + 2, midC); } continue; }
    const s = S[name] || crown, w = s[0].length, flat = /pad|pearls|star/.test(name);
    if (name.startsWith('jelly')) C.glow(x + w / 2, y + 4, name === 'jelly' ? 15 : 11, 0x7fc4c8, 0.2); if (name === 'chest') C.glow(x + 6, y + 4, 10, 0xe8c872, 0.12);
    C.stamp(s, x, y, P, { flip, shadow: y < WALL - 14 ? 0 : flat ? 6 : 12 }); if (!flat && y + s.length > WALL) for (let i = 0; i < w; i++) if (isWet(x + i, y + s.length)) C.set(x + i, y + s.length, lightC, i % 4 ? 0.7 : 0.2); }
  for (let q = 0; q < 18; q++) { const x = C.rnd() < 0.5 ? C.int(2, 34) : C.int(94, 127), y = C.int(30, 200), c = k < 0.35 ? P.y : 0x9fdcdc; C.glow(x, y, 3, c, 0.2); C.set(x, y, k < 0.35 ? 0xe2dfb0 : 0xc4ecea); } // fireflies, later specks of sea light
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) / 26; if (e < 1) C.lit(x, y, -Math.round((k * 14 + T.night * 8) * (1 - e))); }
  return C;
}
const peak = (w, h, steep = 1.7) => (cx, up, n) => Math.abs(cx - 65) < w && up < h - (Math.abs(cx - 65) - 10) * steep + n * 9;
const FLOORS = {
  161: { close: 0.05, night: 0.1, seed: 91, deep: 0.05, water: 0.92, cuts: [40, 12, 48, 30], trees: true, wall: (cx, up, n) => (cx < 70 ? up < 40 - (65 - cx) * 0.55 + n * 9 && cx > 30 : up < 24 - (cx - 75) * 1 + n * 7),
    things: [['stones', 32, 65], ['drum', 92, 67], ['stoneS', 108, 67], ['reeds', 120, 84], ['reedsS', 0, 112], ['bloomS', 121, 122], ['fern', 0, 146], ['padF', 12, 100], ['pad', 106, 104], ['padS', 16, 172], ['pad', 104, 182], ['reeds', 120, 160], ['column', -6, 180]] },
  167: { close: 0.28, night: 0.2, seed: 57, deep: 0.22, water: 0.98, cuts: [16, 0, 0, 22], wall: (cx, up, n) => up > 46 && up < 60 && cx > 22 && cx < 66 && n > 0.12 || (cx < 72 && up > 54 && up < 60) || (up < 34 && peak(24, 22)(cx, up, n)), // a gate: two pillars with the beam still on them
    things: [['stones', 30, 65], ['stones', 86, 65, true], ['column', 100, 72], ['drum', 2, 78], ['column', -7, 122, true], ['padF', 108, 112], ['reedsS', 121, 138], ['tubesS', 1, 150], ['shell', 120, 170], ['coralS', 120, 96], ['padS', 14, 98], ['pad', 12, 182], ['drum', 119, 186]] },
  173: { close: 0.46, night: 0.32, seed: 33, deep: 0.4, water: 1.02, cuts: [50, 30, 18, 46], wall: peak(26, 34, 1.4),
    things: [['stoneS', 40, 67], ['stones', 84, 65], ['ribs', -5, 84], ['coralS', 100, 66], ['tubes', 119, 92], ['coral', 117, 124], ['shell', 15, 110], ['clam', 0, 134], ['star', 14, 152], ['tubesS', 1, 168], ['coralS', 121, 166], ['bones', 100, 190], ['jellyS', 116, 74], ['pearls', 20, 190]] },
  175: { close: 0.58, night: 0.42, seed: 72, deep: 0.5, water: 1.02, ink: 0.12, cuts: [42, 22, 34, 50], wall: peak(26, 38, 1.5),
    things: [['stones', 34, 65], ['coralS', 47, 60], ['coralS', 88, 66], ['tubes', 0, 88], ['coral', 117, 100], ['clam', 118, 136], ['jellyS', 4, 118], ['coralS', 0, 150], ['star', 108, 126], ['shell', 14, 172], ['tubesS', 122, 172], ['pearls', 100, 186]] },
  176: { close: 0.68, night: 0.52, seed: 48, deep: 0.58, water: 1.04, ink: 0.24, cuts: [48, 34, 24, 40], wall: peak(24, 40, 1.6),
    things: [['coral', 34, 58], ['tubesS', 84, 63], ['coralS', 98, 66], ['tipS', 5, 92], ['tubes', 119, 88], ['jelly', 116, 116], ['coral', -2, 124], ['clam', 0, 158], ['shell', 118, 150], ['bones', 104, 170], ['coralS', 121, 184], ['star', 14, 188]] },
  177: { close: 0.78, night: 0.64, seed: 91, deep: 0.66, water: 1.05, ink: 0.34, cuts: [36, 44, 30, 52], wall: peak(26, 38, 1.5),
    things: [['coral', 36, 57], ['coral', 82, 58, true], ['tubesS', 26, 66], ['ribs', 112, 86, true], ['tip', 0, 92], ['tipS', 119, 118], ['jelly', 2, 128], ['chest', 116, 142], ['tubes', 0, 158], ['coral', 117, 170], ['pearls', 102, 156], ['star', 15, 182]] },
  178: { close: 0.9, night: 0.78, seed: 57, deep: 0.74, water: 1.06, ink: 0.44, cuts: [52, 28, 46, 38], wall: peak(25, 40, 1.6),
    far: [[[[44, 52], [40, 38], [45, 24], [38, 12], [30, 13], [31, 20]], 4, 1, { bands: [0.32], dim: 0.35, inner: -1 }]],
    things: [['coral', 37, 57], ['coral', 82, 58, true], ['tubes', 96, 60], ['tip', 118, 88, true], ['jelly', 1, 92], ['tip', 0, 120], ['clam', 117, 128], ['coral', -2, 156], ['tipS', 120, 158], ['jellyS', 119, 184], ['shell', 15, 150], ['pearls', 12, 188]] },
  179: { close: 1, night: 0.9, seed: 72, deep: 0.82, water: 1.07, ink: 0.54, cuts: [44, 50, 38, 30], wall: peak(25, 40, 1.6),
    far: [[[[41, 54], [36, 40], [43, 26], [37, 12], [27, 11], [27, 19]], 5, 1.2, { bands: [0.3], dim: 0.15, inner: -1 }], [[[93, 54], [98, 40], [91, 27], [97, 14], [106, 14], [106, 22]], 4.5, 1.2, { bands: [0.34], dim: 0.15 }]],
    things: [['coral', 37, 57], ['coral', 82, 58, true], ['tubes', 24, 61], ['tubes', 99, 60, true], ['tip', 0, 86], ['tip', 118, 84, true], ['jelly', 118, 108], ['chest', 0, 112], ['tip', 118, 126, true], ['tip', 0, 136], ['coral', 117, 156], ['jelly', 2, 164], ['tipS', 121, 184], ['tubesS', 0, 190], ['pearls', 14, 124]] },
  180: { close: 1, night: 0.96, seed: 57, deep: 0.88, water: 1.1, ink: 0.5, cuts: [52, 54, 54, 50], wall: (cx, up, n) => Math.abs(cx - 65) < 27 && up < 47 - Math.abs(cx - 65) * 1.05 + n * 3,
    far: [[[[34, 60], [27, 46], [37, 32], [32, 14], [18, 8], [12, 18], [19, 24]], 7, 1.4, { bands: [0.24, 0.52], inner: -1 }], [[[100, 60], [107, 46], [98, 33], [103, 18], [116, 12], [122, 21], [115, 27]], 7, 1.4, { bands: [0.24, 0.52] }]],
    things: [['crown', 54, 21], ['coral', 38, 46], ['coral', 80, 46, true], ['coral', 35, 58], ['coral', 83, 58, true], ['tubes', 25, 61], ['tubes', 96, 61, true], ['clam', 45, 62], ['clam', 74, 62, true], ['jelly', 2, 72], ['jelly', 119, 72], ['chest', 0, 96], ['tip', 118, 94, true], ['tip', 0, 116], ['chest', 117, 122], ['coral', -2, 142], ['tip', 118, 142, true], ['jellyS', 3, 164], ['coral', 118, 168, true], ['pearls', 14, 108], ['pearls', 104, 134], ['shell', 15, 180], ['star', 108, 184]] },
};
const FOES = { 161: [['coralTitan', 46, 122], ['lanternJelly', 90, 118]], 167: [['reefShark', 44, 120], ['siren', 88, 118]], 173: [['harpooner', 42, 120], ['deepAngler', 88, 116]], 175: [['lanternJelly', 44, 118], ['reefShark', 88, 120]], 176: [['siren', 42, 118], ['harpooner', 88, 120]], 177: [['deepAngler', 44, 116], ['reefShark', 88, 120]], 178: [['harpooner', 40, 120], ['siren', 66, 112], ['lanternJelly', 94, 118]], 179: [['reefShark', 38, 120], ['deepAngler', 66, 108], ['coralTitan', 94, 122]] };
const her = JSON.parse(fs.readFileSync(new URL('../art-redraw/kraken/anims.json', import.meta.url), 'utf8'));
for (const [n, T] of Object.entries(FLOORS)) { const C = floor(T); L.door(C); if (n === '180') L.actor(C, (Array.isArray(her) ? her[0] : her.parts ? her : Object.values(her)[0]), 65, 126); L.squad(C, FOES[n] || []); L.png(C, `${out}/floor-${n}.png`); }
