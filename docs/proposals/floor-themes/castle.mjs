// THE HALLOWED CASTLE OF THE FIRST HERO (user, 2026-12-29: 'a new dungeon inside dungeon, the hallowed castles of the first hero'): floors 189-200, behind the gate (181-188 = walk.mjs).
// It stands at the bottom of the Kraken's abyss: pale stone, checkered floor, his indigo and gold, statues of the four heroes who came here first.
// 195-199: his friends' statues break one after the other, the windows go out, darkness creeps in from the sides. 200: his hall, with the tombs of his friends and an open one.
// Rules kept: no crosses (no swords as props, windows with slanted leading), nothing holy, no black outlines, flat shades, only flat things in the fight area.
// Run: node docs/proposals/floor-themes/castle.mjs <out folder>  -> floor-189, 193, 195..200 .png
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { field, hash, clamp } from './lake.mjs';
const { W, H, WALL, mix, shade } = L, out = process.argv[2] || '.'; const RUN = process.argv[1] === fileURLToPath(import.meta.url); if (RUN) fs.mkdirSync(out, { recursive: true });
const P = { S: 0x9a9daa, s: 0x7d808f, g: 0x5f6272, k: 0x34363f, G: 0x8a7444, e: 0x8b8e9c, E: 0x6c6f7e, d: 0x4d4f5d, y: 0xb8924a, Y: 0xdcc07a, x: 0x84652f, i: 0x3b3b78, I: 0x55589c, j: 0x2a2a57, l: 0x8f929f, o: 0xa9b4d4, r: 0xc96a58, R: 0xf0a184, w: 0xd2c8ae, W: 0xa89f8c, f: 0xf0b860, m: 0x5a5e70, M: 0x7f8496, n: 0x3f4252, c: 0x6a4a34, C: 0x8a6446, u: 0x3d7a80, U: 0x5fa0a0, a: 0xa04a5c, A: 0xc46c74, t: 0x4d6a40, T: 0x6a8850 };
const KNIGHT = ['.....S.....', '....SSs....', '...SSsss...', '...SkkkS...', '...skSks...', '..SSgkgSs..', '.SSssgssSs.', 'SSsgSSsgsSs', 'SsgsSSssgss', 'SsgSSsssgsg', 'ss.SGGGs.sg', '.s.SSsss.g.', '...SSgss...', '..SSsgsss..', '..Sss.ssg..', '..Sss.ssg..', '..sSs.ssg..', '..SSs.ssgg.'];
const MAGE = ['.....SS....', '....SSs....', '...SSss....', '...SSsg....', '..SSSssg...', '.SSSsssssg.', '...SkSkg..o', '...sSSsg..l', '..SSSssss.l', '.SSsSSssssl', '.Ss.SSss.ss', '.ss.sSsg..l', '...SSSssg.l', '...SSsssg.l', '..SSsSsssgl', '..SSsSssssl', '.SSSsSsssgg', '.sssssssggg'];
const ARCHER = ['.....SS....', '.l..SSSs...', 'l..SSkkss..', 'l..SskSsg..', 'l...sSsg...', 'l..SSSsss..', 'lSSSsSsssg.', 'l..SsSssss.', 'l...SSs.sg.', 'l...SGGg.s.', '.l..SSsg...', '....SSsg...', '...SSgssg..', '...Ss.ssg..', '...Ss.ssg..', '...Ss.ssg..', '..SSs.sssg.'];
const ROGUE = ['....SSS....', '...SSSss...', '..SSkkkss..', '..SskSksg..', '...SSsssg..', '..SSSsssss.', '.SSssSsssss', '.SSSSSsssss', '.ssSsssssgg', '...SSSssg..', '...SGGGg...', '...SSsss...', '..SSsgssg..', '..Ss..ssg..', '..Ss..ssg..', '..Ss..ssg..', '.SSs..sssg.'];
const WHO = { knight: KNIGHT, mage: MAGE, archer: ARCHER, rogue: ROGUE };
const S = {
  foot: ['.eeeeeeeeeeE.', 'eeEEEEEEEEEdd', '.EdddddddddE.', '.EEEyyyyyEEd.', '.EEEEEEEEEEd.', 'eeEEEEEEEEEdd', 'EEEEEEEEEEddd'],
  rubble: ['....eE......', '..eEEd..eE..', '.eEEddeEEEd.', 'eEEddeEEEddd', '.ddd.dddddd.'], rubbleS: ['..eE...', '.eEEd..', 'eEEddeE', '.ddd.dd'],
  head: ['..SSs..', '.SSsss.', '.Skkss.', 'SskSsgg', '.sssgg.'],
  candles: ['...f.....', '...f...f.', '.f.w...f.', '.f.wW..w.', '.w.wW..wW', '.wWwWW.wW', 'wwWwWWwwW'], candle: ['..f..', '..f..', 'f.w.f', 'f.wWf', 'w.wWw', 'wWwWw'],
  brazier: ['...f.f....', '..ffRff...', '..fRRRf.f.', '.xyyYyyyx.', '.xyyyyyxx.', '..xyyyxx..', '....yx....', '....yx....', '....yx....', '...yyxx...', '..yy..xx..', '.yy....xx.'],
  embers: ['..........', '...R......', '..rRr.r...', '.nmmMmmmn.', '.nmmmmmnn.', '..nmmmnn..', '....mn....', '....mn....', '....mn....', '...mmnn...', '..mm..nn..', '.mm....nn.'],
  shield: ['..MMMMm..', '.MiiiIim.', 'MiiYYiiin', 'MiYyyYiin', 'MiiyyIiin', 'mIiiiiijn', 'miiiiijjn', '.miijjjn.', '..mnnnn..'], helm: ['..MMm..', '.MMmmm.', '.Mmmmn.', 'MkkmkkN', '.mmkmn.', '..mkn..'].map((r) => r.replace('N', 'n')), shieldOld: ['...MMm..', '.MMmmin.', 'MmiiYi..', 'miiyy.n.', 'mii.iijn', '.miiijn.', '..mnnn..'],
  weed: ['..T....', '.T.t.T.', '..t.t..', 't..tt.t', '.t.t.t.', '..ttt..'], coral: ['..A..A..', 'A.a.Aa..', 'aAa.a..A', '.aa.a.Aa', '..aaaaa.', '...aaa..', '..aaaaa.'], tubes: ['.UU...', 'UuuU..', 'uuuuUU', 'uuuUuu', '.uuuuu', '.uuuu.'],
  hat: ['.....II...', '....IIi...', '...IIij...', '..IIiij...', '.yyYyyyx..', 'IIIiiiijjj'], bow: ['CC.........', '.cCC.......', '...cCCC....', '.....cyCC..', '........cCC', '..........c'], hood: ['...II....', '..IIii...', '.IIkkij..', '.Iikkijj.', 'yYyyyyyxx', '.iijiijj.'],
  tomb: ['...eeeeeeeeeeeeee...', '..eeEEEEEEEEEEEEEd..', '.eeEEEEEEEEEEEEEEEd.', 'eeEEEEEEEEEEEEEEEEEd', 'eeeeeeeeeeeeeeeeeeed', '.EdddddddddddddddEd.', '.EEdEEEdEEEdEEEdEEd.', '.EEdEEEdEEEdEEEdEEd.', '.EEdEEEdEEEdEEEdEEd.', '.EyyyyyyyyyyyyyyyEd.', 'eeEEEEEEEEEEEEEEEEdd', 'EEEEEEEEEEEEEEEEEddd'],
  tombOpen: ['...eeeeeeeeeeeeee...', '..eekkkkkkkkkkkkEd..', '.eekkkkkkkkkkkkkkEd.', 'eekkkkkkkkkkkkkkkkEd', 'eeeeeeeeeeeeeeeeeeed', '.EdddddddddddddddEd.', '.EEdEEEdEEEdEEEdEEd.', '.EEdEEEdEEEdEEEdEEd.', '.EEdEEEdEEEdEEEdEEd.', '.EyyyyyyyyyyyyyyyEd.', 'eeEEEEEEEEEEEEEEEEdd', 'EEEEEEEEEEEEEEEEEddd'],
};
// his banner: indigo, gold hem, the gold brim of his helmet as the sign
const banner = (h, torn) => Array.from({ length: h }, (_, y) => Array.from({ length: 15 }, (_, x) => {
  const cut = torn ? Math.floor(hash(x >> 1, 50 + torn) * (6 + torn * 5)) : Math.max(0, 6 - Math.abs(x - 7)); if (y >= h - cut) return '.'; if (torn && hash(x >> 1, (y >> 2) + torn * 9) > 0.94 && y > 5) return '.';
  if (y < 2) return y ? 'x' : 'Y'; if (x === 0 || x === 14) return x ? 'x' : 'y'; if (y === h - cut - 1) return 'y';
  const v = y - 9, a = Math.abs(x - 7); if (v >= 0 && v < 8 && (v === 5 - a || v === 6 - a) && a < 6) return v === 5 - a ? 'Y' : 'y'; if (a === 0 && v > 6 && v < 10) return 'y';
  return x % 5 === 1 ? 'I' : x % 5 === 4 ? 'j' : 'i'; }).join(''));

function castle(T) {
  const C = L.canvas(new Uint32Array(W * H), T.seed), dark = T.dark, near = field(17, T.seed + 3), rough = field(6, 8);
  // ---- the back wall: big pale blocks, a ledge with a thin gold line
  const stone = [0x4d5060, 0x474a59, 0x535666, 0x434654], joint = 0x2f313d;
  for (let y = 0; y <= WALL; y++) for (let x = 0; x < W; x++) { const r = Math.floor((WALL - y) / 9), i = Math.floor((x + (r % 2) * 9) / 18), u = (x + (r % 2) * 9) % 18, v = (WALL - y) % 9;
    let c = stone[Math.floor(hash(i + 3, r + T.seed) * 4)]; if (u === 0 || v === 0) c = joint; else if (v === 8) c = shade(c, 8); else if (u === 17 || v === 1) c = shade(c, -6); C.set(x, y, c); }
  for (let x = 0; x < W; x++) { for (const [y, c] of [[0, 0x363844], [1, 0x5f6272], [2, 0x545766], [3, 0x84652f], [4, 0x3c3e4b], [5, 0x343642]]) C.set(x, y, y === 3 && hash(x >> 2, 5) > 0.8 ? 0x545766 : c); for (const [y, c] of [[60, 0x6a6d7c], [61, 0x5a5d6c], [66, 0x3a3c49]]) C.set(x, y, c); }
  // tall windows: outside is the abyss, its light goes out floor by floor. Slanted leading (never a cross)
  const window_ = (cx, state) => { const glow = [mix(0x4f86a0, 0x0c1320, state.out), mix(0x36607c, 0x0a0f1a, state.out), mix(0x4a4a90, 0x100e20, state.out)];
    for (let y = 8; y <= 45; y++) for (let i = -9; i <= 9; i++) { const half = y < 20 ? Math.sqrt(Math.max(0, 1 - ((20 - y) / 12) ** 1.6)) * 7.4 : 7.4, a = Math.abs(i); if (a > half + 1.6) continue;
      if (a > half) { C.set(cx + i, y, i < 0 ? 0x7b7e8d : 0x5a5d6b); continue; } if (y > 43) { C.set(cx + i, y, y === 44 ? 0x8b8e9c : 0x5a5d6b); continue; }
      const p = (i + y + 40) % 6 === 0 || (i - y + 100) % 6 === 0, pa = Math.floor((i + y + 40) / 6), pb = Math.floor((i - y + 100) / 6), gone = hash(pa * 3, pb * 5 + T.seed) < state.broken;
      C.set(cx + i, y, gone ? 0x07090f : p ? 0x2b2d39 : (pa + pb) % 5 === 0 ? glow[2] : hash(pa, pb) > 0.5 ? glow[0] : glow[1]); }
    if (state.out < 0.8) C.glow(cx, 24, 17, 0x5f9ab4, 0.12 * (1 - state.out)); };
  if (T.windows) { window_(40, T.windows); window_(90, T.windows); }
  // pillars: tall bundles of round shafts
  for (const cx of [6, 24, 106, 124]) { for (let y = 0; y <= WALL; y++) for (let i = -5; i < 6; i++) C.set(cx + i, y, [0x5a5d6c, 0x777a8a, 0x666978, 0x4b4e5c, 0x6d7080, 0x7d8090, 0x646776, 0x494c59, 0x5f6271, 0x565968, 0x3c3e4a][i + 5]);
    for (const [y, h, w] of [[4, 4, 7], [59, 3, 6], [62, 6, 7]]) for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) C.set(cx + i, y + j, j === 0 ? 0x8b8e9c : j === h - 1 ? 0x40424f : i > w - 3 ? 0x4b4e5c : 0x666978); for (let i = -6; i <= 6; i++) if (hash(i + cx, 3) < 0.8) C.set(cx + i, 8, 0x84652f); }
  if (T.rose) { // the great round window over the door, burst: what is left of the glass still shows his colours
    const cx = 65, cy = 21, R = 17; for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) { const d = Math.hypot(x, y), a = (Math.atan2(y, x) + Math.PI * 2.5) / (Math.PI * 2) * 9, seg = Math.floor(a), f = a - seg; if (d > R + 1.7 || cy + y > 40) continue;
      if (d > R) { C.set(cx + x, cy + y, x + y < 0 ? 0x8b8e9c : 0x5a5d6b); continue; } const ring = d < 4.5 ? 0 : d < 11 ? 1 : 2, lead = Math.abs(d - 4.5) < 0.6 || Math.abs(d - 11) < 0.6 || (ring && (f * d * 0.7 < 0.75)), gone = ring === 0 || hash(seg * 7 + ring, 61) < 0.42;
      C.set(cx + x, cy + y, gone ? (hash(cx + x, cy + y) > 0.985 ? 0x5f7f9c : 0x07080e) : lead ? 0x3a3c49 : ring === 1 ? (seg % 2 ? 0x55589c : 0x7a4f9c) : seg % 3 === 0 ? 0xb8924a : seg % 3 === 1 ? 0x3b3b78 : 0x4b5fa0); }
    C.glow(cx, cy, 24, 0x6a62b0, 0.12); }
  // ---- the floor: a worn checker of pale and indigo-grey slabs
  const cell = 18, off = 2, pale = [0x53566a, 0x4e5163, 0x585b6e], deep = [0x363850, 0x32344a, 0x3b3d56];
  for (let y = WALL + 1; y < H; y++) for (let x = 0; x < W; x++) { const X = x + off, Y = y - WALL - 1, i = Math.floor(X / cell), j = Math.floor(Y / cell), u = X % cell, v = Y % cell, t = Math.floor(hash(i, j + T.seed) * 3), low = hash(i + 60, j + T.seed) < 0.1 ? -7 : 0;
    let c = shade(((i + j) % 2 ? pale : deep)[t], low); if (u === 0 || v === 0) c = 0x25262f; else if (v === 1) c = shade(c, 6); else if (v === 17 || u === 17) c = shade(c, -7); if ((u < 2 || u > 16) && (v < 2 || v > 16) && hash(i * 3 + (u > 9), j * 3 + (v > 9)) < 0.3) c = 0x2a2b35; if (hash(x + 5, y) > 0.975) c = shade(c, hash(y, x) > 0.5 ? 5 : -5); C.set(x, y, c); }
  for (let y = 1; y < 7; y++) for (let x = 0; x < W; x++) C.lit(x, WALL + y, -16 + y * 2);
  for (let q = 0; q < 6 + T.worn * 14; q++) { let x = C.int(6, 124), y = C.int(WALL + 8, H - 8), n = C.int(4, 9 + T.worn * 8); for (; n > 0; n--) { C.lit(x, y, -16); C.lit(x + 1, y, -5); x += C.rnd() < 0.5 ? 1 : -1; if (C.rnd() < 0.65) y++; } }
  // his carpet: indigo, gold edges, more and more ragged
  if (T.carpet) for (let y = WALL + 1; y < T.carpet; y++) for (let x = 53; x < 78; x++) { const side = Math.min(x - 53, 77 - x), hole = rough(x * 1.3, y * 0.8) + near(x, y) * 0.5, rag = side < Math.floor(hash(y >> 2, x < 65 ? 1 : 2) * T.worn * 7) || (y > T.carpet - 9 && hash(x, 7) * 9 > T.carpet - y); if (rag || hole > 1.42 - T.worn * 0.5) continue;
    C.set(x, y, side === 1 ? (hash(x, y >> 1) > 0.85 ? 0x84652f : 0xa07f42) : side === 3 ? 0x5c4a34 : (y + (side > 3 ? Math.abs(x - 65) : 0)) % 16 === 0 && side > 4 ? 0x44477f : hash(x >> 1, y) > 0.8 ? 0x2d2d5a : 0x343467); }
  // ---- darkness comes in from the sides and the corners; a few thin cracks glow like his eyes
  const creep = field(14, 23), curl = field(6, 29);
  if (T.creep) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), v = T.creep * 46 * (0.45 + creep(x, y) * 0.9) + (curl(x, y) - 0.5) * 12 - e - (y < WALL ? 6 : 0); if (v > 0) C.set(x, y, v > 5 ? 0x0b0a12 : 0x1c1830, v > 5 ? 0.86 : 0.62); }
  for (const [x0, y0, n, way] of T.cracks || []) { let x = x0, y = y0; for (let q = 0; q < n; q++) { C.set(x, y, q % 7 < 5 ? 0xc96a58 : 0x7a3f44, 0.85); C.set(x + 1, y, 0x4a2a34, 0.5); C.set(x, y + 1, 0x4a2a34, 0.4); x += C.rnd() < 0.62 ? way : -way * (C.rnd() < 0.3); if (C.rnd() < 0.7) y++; } }
  // ---- things
  const stamp = (rows, x, y, o) => C.stamp(rows, x, y, P, o);
  if (T.banner) stamp(banner(T.banner[0], T.banner[1]), 58, 5, { shadow: 0 });
  const statue = (who, x, y, broken, flip) => { const b = WHO[who], keep = broken ? 7 : b.length, rows = b.slice(b.length - keep).map((r, j) => [...r].map((c, i) => (broken && j < 3 && hash(i + x, 9) * 4 > j + 0.6 ? '.' : c)).join('')); stamp(S.foot, x, y, {}); stamp(rows, x + 1, y - keep + 1, { flip, shadow: 0 }); if (broken) { stamp(S.rubbleS, x + (x < 60 ? 9 : -4), y + 5, { flip }); if (broken > 1) stamp(S.head, x + (x < 60 ? 13 : -8), y + 7, { flip }); } };
  for (const [name, x, y, a, flip] of T.things) { if (WHO[name]) { statue(name, x, y, a, flip); continue; } const s = S[name];
    if (/candle/.test(name)) C.glow(x + 4, y + 2, 13, 0xd99a50, 0.16); if (name === 'brazier') C.glow(x + 4, y + 2, 17, 0xd99a50, 0.2); if (name === 'embers') C.glow(x + 4, y + 2, 13, 0xc96a58, 0.18);
    stamp(s, x, y, { flip: a === true || flip, shadow: y + s.length < WALL ? 0 : 12 }); }
  // less light on every floor; it stays longest by the door and the torches
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.max(0, 1 - Math.min(x, W - 1 - x) / 30) * 0.16, low = Math.max(0, (y - 185) / 97) * 0.16, t = Math.max(...[24, 106].map((p) => clamp(1 - Math.hypot(x - p, (y - 36) * 0.9) / 36))) * 0.2; C.set(x, y, 0x0b0b13, clamp(dark + e + low - t)); }
  return C;
}
const F = true;
const FLOORS = {
  189: { seed: 9, dark: 0.16, worn: 0.35, carpet: 262, banner: [34, 0], windows: { out: 0.15, broken: 0.05 }, things: [['archer', 34, 61], ['rogue', 84, 61], ['shield', 11, 24], ['shield', 111, 24], ['brazier', 3, 82], ['brazier', 117, 82], ['tomb', -3, 122], ['candle', 5, 117], ['helm', 117, 128], ['candles', 118, 152], ['candle', 1, 170], ['shieldOld', 119, 186]] },
  193: { seed: 14, dark: 0.2, worn: 0.5, carpet: 262, banner: [33, 1], windows: { out: 0.3, broken: 0.12 }, things: [['knight', 34, 61], ['archer', 84, 61], ['mage', -1, 104], ['rogue', 118, 104, 0, F], ['candles', 1, 134], ['candle', 122, 134], ['brazier', 3, 160], ['brazier', 117, 160], ['helm', 16, 76], ['rubbleS', 112, 78], ['shieldOld', 118, 188]] },
  195: { seed: 21, dark: 0.22, worn: 0.6, carpet: 262, creep: 0.1, banner: [33, 1], windows: { out: 0.4, broken: 0.18 }, things: [['knight', 34, 61], ['archer', 84, 61], ['mage', -1, 104], ['rogue', 118, 104, 0, F], ['candles', 1, 136], ['candles', 119, 136, F], ['brazier', 3, 162], ['brazier', 117, 162], ['helm', 14, 76]] },
  196: { seed: 26, dark: 0.25, worn: 0.75, carpet: 258, creep: 0.2, banner: [33, 2], windows: { out: 0.52, broken: 0.26 }, cracks: [[84, 78, 16, 1]], things: [['knight', 34, 61], ['archer', 84, 61, 2], ['mage', -1, 104], ['rogue', 118, 104, 0, F], ['candle', 3, 136], ['candles', 119, 136, F], ['brazier', 3, 162], ['embers', 117, 162], ['shieldOld', 108, 126]] },
  197: { seed: 33, dark: 0.29, worn: 0.9, carpet: 252, creep: 0.32, banner: [32, 2], windows: { out: 0.66, broken: 0.36 }, cracks: [[84, 78, 20, 1], [18, 118, 24, 1]], things: [['knight', 34, 61], ['archer', 84, 61, 1], ['mage', -1, 104, 2], ['rogue', 118, 104, 0, F], ['candle', 121, 137], ['embers', 3, 162], ['embers', 117, 162], ['rubble', 112, 78], ['helm', 16, 140]] },
  198: { seed: 38, dark: 0.33, worn: 1.05, carpet: 240, creep: 0.46, banner: [30, 3], windows: { out: 0.8, broken: 0.48 }, cracks: [[84, 78, 22, 1], [18, 118, 30, 1], [112, 118, 30, -1]], things: [['knight', 34, 61], ['archer', 84, 61, 1], ['mage', -1, 104, 1], ['rogue', 118, 104, 2, F], ['embers', 3, 162], ['embers', 117, 162], ['rubble', 14, 76], ['rubble', 106, 80], ['shieldOld', 14, 140]] },
  199: { seed: 45, dark: 0.37, worn: 1.2, carpet: 225, creep: 0.62, banner: [28, 4], windows: { out: 0.95, broken: 0.62 }, cracks: [[84, 78, 26, 1], [18, 118, 36, 1], [112, 118, 36, -1], [46, 78, 24, -1]], things: [['knight', 34, 61, 2], ['archer', 84, 61, 1], ['mage', -1, 104, 1], ['rogue', 118, 104, 1, F], ['embers', 3, 162], ['rubble', 12, 76], ['rubble', 106, 80], ['rubble', 104, 128], ['helm', 16, 138]] },
  200: { seed: 52, dark: 0.3, worn: 1, carpet: 236, creep: 0.4, rose: true, windows: null, cracks: [[50, 92, 20, -1], [80, 92, 20, 1], [44, 150, 26, 1], [88, 146, 26, -1]],
    things: [['shield', 36, 26], ['shield', 85, 26], ['rubble', 32, 65], ['rubble', 86, 65, F], ['tomb', -3, 92], ['bow', 1, 88], ['candles', 1, 106], ['tomb', 113, 92], ['hat', 118, 87], ['candles', 119, 106, F], ['tomb', -3, 142], ['hood', 3, 137], ['candles', 1, 156], ['tombOpen', 113, 142], ['embers', 14, 72], ['embers', 106, 72], ['rubbleS', 108, 158]] },
};
const FOES = { 189: [['doomHerald', 42, 118], ['sentinel', 88, 120]], 193: [['fallenPaladin', 42, 120], ['soulLeech', 88, 120]], 195: [['sentinel', 44, 120], ['voidEye', 88, 118]], 196: [['doomHerald', 42, 118], ['fallenPaladin', 88, 120]], 197: [['frostRevenant', 42, 120], ['voidEye', 88, 116]], 198: [['fallenPaladin', 40, 120], ['doomHerald', 66, 112], ['soulLeech', 92, 120]], 199: [['sentinel', 40, 120], ['fallenPaladin', 66, 114], ['frostRevenant', 92, 120]] };
const raw = JSON.parse(fs.readFileSync(new URL('../art-redraw/first-hero/anims.json', import.meta.url), 'utf8')), him = Array.isArray(raw) ? raw[0] : raw.parts ? raw : Object.values(raw).find((v) => v && v.parts);
if (RUN) for (const [n, T] of Object.entries(FLOORS)) { const C = castle(T); L.door(C); L.torches(C); if (n === '200') L.actor(C, him, 65, 124); L.squad(C, FOES[n] || []); L.png(C, `${out}/floor-${n}.png`); }
export { P, S, KNIGHT, MAGE, ARCHER, ROGUE, banner };
