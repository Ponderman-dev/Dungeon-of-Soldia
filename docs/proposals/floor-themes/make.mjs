// FLOOR THEME SAMPLES (2026-12-28): four floors to pick from, 19 (Grukk's props on today's floor), 101 (the broken deep), 119 (Ignatius' lava) and 199 (the First Hero's hall).
// Usage: node docs/proposals/floor-themes/make.mjs <out folder>   -> floor-now.png, floor-19.png, floor-101.png, floor-119.png, floor-199.png (390 x 846)
// Rules (user): dark muted colours, props only along the wall and at the far edges, no crosses (so no planted or whole swords), no dark outlines, no plain box shapes.
import path from 'node:path';
import * as L from './lib.mjs';
const { W, H, WALL, shade, mix } = L, out = process.argv[2];
const save = (C, n) => L.png(C, path.join(out, `floor-${n}.png`));
const edges = (C, k = 15) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) / (W * 0.18); if (e < 1) C.lit(x, y, -Math.round(k * (1 - e))); } };
const base = (props) => L.floorArtPixels({ ...L.art, decor: { ...L.art.decor, props: props ? L.art.decor.props : null } }, { width: W, height: H, wallH: WALL, tint: '0x2a1a30', seed: 5 }).pixels;
// a wobbling edge: smooth random numbers along y
const wobble = (C, step, lo, hi) => { const v = Array.from({ length: Math.ceil(H / step) + 3 }, () => lo + C.rnd() * (hi - lo)); return (y) => { const i = Math.floor(y / step), t = y / step - i, s = t * t * (3 - 2 * t); return v[i] * (1 - s) + v[i + 1] * s; }; };
// broken slabs of any shape (nearest-point cells), lit and shaded by the same rules as today's flagstones. gapAt(x, y) = the colour between them.
function slabs(C, { y0, y1, size, stone, gap, light = 6, dark = 9, wide = 1.25, sunk = 0.15, gapW = 1.1 }) {
  const pts = [];
  for (let y = y0 - size; y < y1 + size; y += size) for (let x = -size; x < W + size; x += size * wide) pts.push({ x: x + C.rnd() * size * wide, y: y + C.rnd() * size, c: shade(C.pick(stone), C.rnd() < sunk ? -9 : 0) });
  const id = new Int16Array(W * H).fill(-1);
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    let a = 1e9, b = 1e9, k = 0;
    pts.forEach((p, i) => { const d = Math.hypot((x - p.x) / wide, y - p.y); if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; });
    id[y * W + x] = b - a < gapW ? -1 : k;
  }
  const at = (x, y) => (x < 0 || x >= W || y < y0 || y >= y1 ? -2 : id[y * W + x]);
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const k = at(x, y);
    if (k < 0) { C.set(x, y, gap(x, y)); continue; }
    const v = at(x, y - 1) === -1 ? light : at(x, y + 1) === -1 || at(x + 1, y) === -1 ? -dark : 0;
    C.set(x, y, shade(pts[k].c, v + (C.rnd() < 0.04 ? (C.rnd() < 0.5 ? -5 : 5) : 0)));
  }
  return at;
}
const crack = (C, x, y, n, d, down = 0.6) => { for (; n > 0; n--) { C.lit(x, y, d); C.lit(x + 1, y, Math.round(d / 3)); x += C.rnd() < 0.5 ? 1 : -1; if (C.rnd() < down) y++; } };
const chain = (C, x, y0, y1, a, b) => { for (let y = y0; y < y1; y++) { const k = (y - y0) % 4; if (k < 3) { if (k === 1) { C.set(x - 1, y, a); C.set(x + 1, y, b); } else C.set(x, y, k ? b : a); } else C.set(x, y, b); } };

// ---------------------------------------------------------------- NOW (to compare)
{ const C = L.canvas(base(true)); L.door(C); L.torches(C); L.squad(C, [['goblin', 45, 118], ['orcBrute', 72, 112], ['skeletonArcher', 96, 122]]); save(C, 'now'); }

// ---------------------------------------------------------------- 19: GRUKK'S WAR CAMP
{
  const C = L.canvas(base(false), 19);
  const P = { b: 0xb3a688, B: 0x91856a, d: 0x6a5f4c, r: 0x7c2f28, R: 0x953d30, s: 0x5a2422, w: 0x3f2a1c, W: 0x573a26, L: 0x6e4c30, h: 0x8a6f4c, H: 0xa1865c, n: 0x6e5539, g: 0x3f5230, G: 0x50663a, i: 0x4a4844, I: 0x69665f, J: 0x8b877c, o: 0xc9682c, y: 0xe6a840, e: 0x2b1a18, c: 0x34302d, C: 0x46413c };
  const drum = ['...HHHHHHH...', '.HHbbbbbbHHH.', 'HbbbBbbbbbbHn', 'nHbbbbbbbbHnn', 'nnHHHHHHHHnnn', 'rRnRRnRRnRRns', 'rRRrRRrRRrRrs', '.WLLWLLWLLWw.', '.WLLWLLWLLWw.', '..WLLWLLWWw..', '..nHnnHnnHn..', '..WLLWLLWWw..', '.wWLLWLLWWww.', '.wwWWwWWwwww.'];
  const small = ['..HHHHH..', '.HbbbbbH.', 'nHbbbbHnn', 'rRnRRnRns', '.WLLWLWw.', '..WLWWw..', '..nHnHn..', '.wWLWLww.', '.wwWwwww.'];
  const banner = ['w..............w', 'WLLLLLLLLLLLLLLW', 'w.rRRRRRRRRRRr.w', '..rRRRRRRRRRRs..', '..rRbRRRRRRbRs..', '..rbbRRRRRRbbr..', '..rbBRbbbbRBbr..', '..rRbbbbbbbbRs..', '..rRRbebbebRRr..', '..rRRbebbebRrs..', '..rRRBbbbbBRRs..', '..rrRRbBBbRRRr..', '..rRRgbebebgrs..', '..rRRgGRRGgRrs..', '..srRRgGGgRRrs..', '..rRRRRRRRRRr...', '..rRrRRRRrRRs...', '..srR.RRRrRr....', '...rr.rRR.Rs....', '...s...Rr.r.....', '.......r........'];
  const spears = ['......J.........', '.....IJ.......J.', '.J...IJi.....JI.', '.JI..Iii....JIi.', '.IJI..W.....IIi.', '.iJI..L....RiW..', '..iiR.L....RL...', '...WR.L....sL...', '....L.W...LW....', '....LRW..LW.....', '....WLsW.LW.....', '.....WRHHHh.....', '.....WLHhHH.....', '......LWhhL.....', '......WLLWL.....', '.....LWWLWWL....', '.....W.WL.WL....', '....LW.LW..W....', '....W..LW..WL...'];
  const totem = ['b.........b', 'bb.......bb', 'Bb..bbb..bB', '.BbbbbbbbB.', '..bbbbbbb..', '..beebeeb..', '..beebeeb..', '..BbbebbB..', '...bebeb...', '...BdBdB...', '..RhHhHhR..', '.rR.WLw.Rr.', '.r..WLw..r.', '....WLw..s.', '....WHn....', '....WLw....', '....WLw....', '...wWLww...', '..CcWLwCc..', '..ccCccCc..'];
  const pot = ['..I......I...', '.iIIIIIIIIi..', '.IGGgGGGgGIi.', '.iIGGgGGgIii.', 'iCIIIIIIIiic.', '.ccCiiiiicc..', '.cCiiiiiicc..', '..ccCiiccc...', '...oyocoy....', '..oyyoyyoo...', '.WLwoyyoWLw..', 'wWwWLwLWwwWw.'];
  const shield = ['...WLLLW...', '.WLLnLLnLW.', '.LLRRnRRLLw', 'WLRRyRyRRLw', 'WLRRRRRRRLw', 'LnnRJIJRnnw', 'WLRbRRRbRLw', '.LLRbbbRLw.', '.WLLRRRLww.', '...wWWww...'];
  const meat = ['......bb.', '.....bBb.', '.rRR.b...', 'rRHRRb...', 'rRRRRr...', 'srRRrs...', '.srss....'];
  for (const x of [36, 80]) C.stamp(banner, x, 13, P, { shadow: 0, flip: x > 65 });
  // goblin hand paint on the bricks beside the door
  for (const [x, y] of [[49, 47], [77, 44]]) for (const [i, j] of [[0, 0], [2, -1], [4, 0], [0, 1], [2, 0], [4, 1], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3], [6, 3], [5, 4], [2, 4], [3, 5]]) C.set(x + i, y + j, P.r, 0.7);
  L.door(C); L.torches(C);
  C.stamp(drum, 28, 62, P); C.stamp(small, 42, 69, P); C.stamp(spears, 2, 56, P); C.stamp(spears, 108, 55, P, { flip: true });
  C.stamp(shield, 98, 65, P); C.stamp(small, 87, 68, P);
  C.stamp(totem, 1, 99, P); C.stamp(totem, 118, 104, P, { flip: true });
  C.glow(8, 157, 13, 0xc9682c, 0.16); C.stamp(pot, 1, 147, P); C.stamp(meat, 13, 163, P); C.stamp(['bb....bb', 'bBBBBBBb', '.b....b.'], 118, 160, P);
  C.stamp(small, 119, 171, P); C.stamp(shield, 1, 205, P); C.stamp(meat, 117, 214, P, { flip: true });
  L.squad(C, [['goblin', 40, 118], ['orcBrute', 66, 110], ['goblin', 92, 120]]); save(C, 19);
}

// ---------------------------------------------------------------- 101: THE BROKEN DEEP
{
  const C = L.canvas(undefined, 104);
  const rock = [0x2b2d3b, 0x262836, 0x313343, 0x232432], VOID = 0x07070d;
  const T = { a: 0x1f4a50, b: 0x2f6f73, c: 0x4f9f9d, d: 0x93d3c8 }, B = { b: 0x8e8a86, B: 0x75717a, d: 0x585568, k: 0x3c3a4c };
  // the wall: raw rock, with what is left of the old bricks still stuck to it
  slabs(C, { y0: 0, y1: WALL, size: 9, wide: 1.7, stone: rock.map((c) => shade(c, -4)), gap: () => 0x11111b, light: 7, dark: 8 });
  const old = L.floorArtPixels({ ...L.art, decor: null }, { width: W, height: H, wallH: WALL, tint: '0x2a2b48', seed: 9 }).pixels, keep = wobble(C, 7, 0, 1);
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) { // bricks survive round the door and in the top corners
    const by = Math.floor(y / 5), n = Math.sin(by * 5.3 + Math.floor((x + by * 4) / 9) * 2.1) * 5, d = Math.hypot((x - 65) / 1.05, (y - 66) / 1.5);
    if (d + n < 27 || Math.min(x, 129 - x) + y * 0.8 + n < 26) C.set(x, y, mix(old[y * W + x], 0x2a2b40, 0.3));
  }
  // two holes in the wall look out into the dark
  for (const [cx, cy, rx, ry] of [[39, 27, 9, 17], [97, 33, 11, 14]]) {
    const w = Array.from({ length: 14 }, () => 0.78 + C.rnd() * 0.36), f = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry) / w[Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / 6.2832) * 14) % 14];
    for (let y = cy - ry - 5; y < cy + ry + 6; y++) for (let x = cx - rx - 5; x < cx + rx + 6; x++) {
      const d = f(x, y); if (d < 0.86) C.set(x, y, y > cy + ry * 0.35 ? 0x0e1420 : 0x090a13); else if (d < 1) C.set(x, y, y < cy ? 0x181927 : 0x3f4256); else if (d < 1.16) C.lit(x, y, y > cy ? 6 : -7);
    }
    for (let i = 0; i < 7; i++) { const x = cx + C.int(-rx + 4, rx - 4), y = cy + C.int(-ry + 5, ry - 6); if (f(x, y) < 0.75) C.set(x, y, i % 3 ? 0x2c4a58 : 0x62949a); }
  }
  // floor: broken slabs, the sides have fallen away
  slabs(C, { y0: WALL, y1: H, size: 17, wide: 1.2, stone: [0x353747, 0x303240, 0x3b3d4e, 0x2b2d3a], gap: () => 0x14141f, light: 8, dark: 9 });
  for (let i = 0; i < 26; i++) crack(C, C.int(14, 116), C.int(WALL + 6, H - 10), C.int(5, 13), -15);
  const left = wobble(C, 11, 3, 17), right = wobble(C, 12, 3, 17), jag = Array.from({ length: H }, () => C.int(0, 1));
  const lx = (y) => (y < WALL + 14 ? 0 : Math.round(left(y) * Math.min(1, (y - WALL - 14) / 12)) + jag[y >> 1]), rx = (y) => W - 1 - (y < WALL + 20 ? 0 : Math.round(right(y) * Math.min(1, (y - WALL - 20) / 12)) + jag[(y >> 1) + 9]);
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const inL = x < lx(y), inR = x > rx(y); if (!inL && !inR) { if (x === lx(y) || x === rx(y)) C.lit(x, y, 10); continue; }
    let drop = 0; while (drop < 9 && (inL ? x < lx(y - drop) : x > rx(y - drop))) drop++; // how far under the slab above
    C.set(x, y, drop < 3 ? 0x292a39 : drop < 6 ? 0x1b1c29 : drop < 8 ? 0x11121c : VOID);
  }
  for (let i = 0; i < 26; i++) { const y = C.int(WALL + 32, H - 4), x = C.rnd() < 0.5 ? C.int(0, 12) : C.int(117, 129); if (C.get(x, y) === VOID) C.set(x, y, i % 4 ? 0x1d3440 : 0x4a7f86); }
  // the pillars: two stand, two are snapped
  const col = (cx, y0, y1, r, tilt = 0) => { for (let y = y0; y < y1; y++) for (let i = -r; i < r; i++) { const t = (i + r) / (2 * r - 1), a = Math.sin(i * 1.7 + cx) * 2.5; if (y < y0 + 2 + a && y0 > 0) continue; if (y > y1 - 3 + a && y1 < WALL) continue; C.set(cx + i + Math.round((y - y0) * tilt), y, t < 0.15 ? 0x474a5e : t < 0.42 ? 0x5a5e74 : t < 0.78 ? 0x434659 : 0x292b3a); } };
  col(6, 0, WALL + 1, 5); col(124, 0, WALL + 1, 5); col(24, 0, 17, 5); col(24, 46, WALL + 1, 5); col(107, 0, 9, 5); col(107, 54, WALL + 1, 5);
  for (const cx of [6, 24, 107, 124]) for (let y = WALL - 5; y <= WALL; y++) for (let i = -7; i < 7; i++) C.set(cx + i, y, y === WALL - 5 ? 0x5f6379 : i < -4 ? 0x474a5e : i < 1 ? 0x525669 : i < 4 ? 0x3e4153 : 0x292b3a);
  for (const x of [5, 27, 105, 125]) crack(C, x, 22, 14, -20, 0.9);
  L.door(C, { stone: 0x43465a, stoneLight: 0x5b5f77, stoneDark: 0x292b3a, mortar: 0x12121c, wood: 0x413642, woodDark: 0x28212e, woodLight: 0x574858 });
  // cold crystals give the light here
  const big = ['.....d....', '....dc....', '....dcb...', '.d..dcb...', '.dc.dcb.d.', '.dcbdcb.dc', '.dcbdcbadc', '..cbdcbacb', '..cbccbacb', '...bccbab.', '...bcbbab.', '....cbba..'], mid = ['...d...', '..dc...', '..dcb.d', 'd.dcbdc', 'dcdcbcb', '.cccbcb', '..cbbb.'], tiny = ['.d.', 'dcd', 'ccb', '.b.'];
  for (const [s, x, y, f, r] of [[big, 19, 37, 0, 17], [big, 102, 44, 1, 17], [mid, 81, 63, 0, 10], [mid, 13, 116, 0, 11], [mid, 108, 139, 1, 11], [big, 9, 190, 1, 16], [tiny, 46, 70, 0, 6], [tiny, 114, 93, 0, 7], [mid, 110, 216, 0, 11]]) { C.glow(x + 4, y + 6, r, 0x4f9f9d, 0.2); C.stamp(s, x, y, T, { flip: !!f }); }
  // the bones of something huge, reaching up out of the drop
  const rib = ['.......bbb..', '.....bbbbBd.', '....bbBBddk.', '...bbBdk....', '..bbBd......', '..bBd.......', '.bbBd.......', '.bBdk.......', '.bBd........', '.bBd........', '.bBdk.......', '..bBd.......', '..bBdk......', '...Bdk......', '...kk.......'];
  for (const y of [122, 139, 156]) C.stamp(rib, 0, y, B, { shadow: 10 });
  for (const y of [167, 184]) C.stamp(rib, 118, y, B, { shadow: 10, flip: true });
  // fallen blocks at the wall's foot, and bits still floating over the drop
  const chunk = ['..ddcc...', '.dccccbb.', 'dccbccbba', 'ccbbbbbaa', '.bbbbaaa.', '..aaaa...'], bit = ['.dc.', 'dccb', '.ba.'], K = { a: 0x232431, b: 0x333546, c: 0x424559, d: 0x575b71 };
  for (const [x, y] of [[31, 66], [92, 68], [114, 74]]) C.stamp(chunk, x, y, K); for (const [x, y] of [[40, 71], [89, 74], [101, 73], [28, 74]]) C.stamp(bit, x, y, K);
  for (const [x, y] of [[2, 106], [124, 122], [5, 182], [122, 156], [3, 222]]) C.stamp(bit, x, y, K, { shadow: 0 });
  edges(C, 8); L.squad(C, [['frostRevenant', 42, 120], ['doomHerald', 67, 112], ['soulLeech', 92, 122]]); save(C, 101);
}

// ---------------------------------------------------------------- 119: THE FORGE ROAD
{
  const C = L.canvas(undefined, 120);
  const hot = [0x4a1a14, 0x702615, 0x9a3f1a, 0xbd6426, 0xd99a48];
  const I = { a: 0x1f1c20, b: 0x2f2b2f, c: 0x423c3f, d: 0x5a5253, e: 0x766b68, r: 0x5a1d14, R: 0x8f3015, o: 0xc4541b, y: 0xe58a2c, Y: 0xf3bd55, w: 0x3f281b, W: 0x5b3a25 };
  slabs(C, { y0: 0, y1: WALL, size: 11, wide: 1.8, stone: [0x2b2424, 0x262021, 0x312928, 0x231d1f], gap: () => 0x120c0d, light: 6, dark: 8 });
  // iron bands across the wall
  for (const y of [9, 53]) for (let x = 0; x < W; x++) { C.set(x, y, 0x575052); for (let k = 1; k < 4; k++) C.set(x, y + k, k === 3 ? 0x282428 : 0x3b3639); if (x % 9 === 4) { C.set(x, y + 1, 0x7a7070); C.set(x, y + 2, 0x4a4447); } C.lit(x, y + 4, -9); }
  // floor: black slabs, the gaps burn brighter the nearer they are to the lava
  const left = wobble(C, 12, 5, 16), right = wobble(C, 13, 5, 16);
  const lx = (y) => Math.round(left(y)), rx = (y) => W - 1 - Math.round(right(y));
  const near = (x, y) => Math.min(x - lx(y), rx(y) - x, y < WALL + 12 && Math.abs(x - 65) > 16 ? (y - WALL - 5) * 1.6 : 99);
  const pulse = wobble(C, 9, 0, 14);
  slabs(C, { y0: WALL, y1: H, size: 15, wide: 1.3, stone: [0x322a2b, 0x2c2527, 0x382f2f, 0x282224], light: 7, dark: 8, gap: (x, y) => { const d = near(x, y) + pulse((x * 2 + y) % 270) - 5; return d < 6 ? hot[2] : d < 12 ? hot[1] : d < 20 ? 0x46190f : 0x150e10; } });
  for (let i = 0; i < 22; i++) crack(C, C.int(20, 110), C.int(WALL + 10, H - 8), C.int(4, 11), -12);
  // lava down both sides and in a channel along the wall
  const flow = wobble(C, 5, -2, 2), lava = (x, y, depth) => { const s = Math.sin(y * 0.23 + x * 0.55 + flow(y)) + Math.sin(y * 0.09 - x * 0.8 + 2); C.set(x, y, depth < 1 ? hot[0] : depth < 2 ? hot[1] : s > 1.25 ? hot[4] : s > 0.5 ? hot[3] : s > -1.15 ? hot[2] : hot[1]); };
  for (let y = WALL + 4; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.max(lx(y) - x, x - rx(y)); if (d >= 0) lava(x, y, Math.min(d, y - WALL - 3)); else if (d >= -2) { C.lit(x, y, d === -1 ? 12 : 5); C.set(x, y, hot[1], d === -1 ? 0.35 : 0.18); } }
  for (let x = 0; x < W; x++) { const a = Math.abs(x - 65); if (a < 17) continue; const h = 5 + Math.round(Math.sin(x * 0.4) * 0.8); for (let k = 0; k < h; k++) lava(x, WALL + 1 + k, Math.min(a - 17, h - 1 - k, k + 1)); C.lit(x, WALL + 1 + h, 16); C.set(x, WALL + 1 + h, hot[1], 0.3); }
  // crusts drifting on the lava
  const crust = ['.cdc..', 'cbbbc.', 'bbabbb', '.bbab.'];
  for (const [x, y] of [[1, 96], [122, 109], [2, 137], [121, 152], [0, 181], [123, 196], [3, 226]]) C.stamp(crust, x, y, I, { shadow: 0 });
  // iron pillars
  for (const cx of [6, 24, 106, 124]) {
    for (let y = 0; y < WALL + 1; y++) for (let i = -5; i < 5; i++) { const t = (i + 5) / 9; C.set(cx + i, y, t < 0.13 ? 0x3a3437 : t < 0.4 ? 0x504849 : t < 0.78 ? 0x393336 : 0x241f23); }
    for (const y of [0, 20, 43, 61]) for (let k = 0; k < 5; k++) for (let i = -6; i < 6; i++) C.set(cx + i, y + k, k === 0 ? 0x6d6261 : k === 4 ? 0x292428 : i > 2 ? 0x322c30 : i % 4 === 0 && k === 2 ? 0x877a74 : 0x4a4243);
    for (let y = 45; y < WALL; y++) for (let i = -6; i < 6; i++) C.set(cx + i, y, hot[1], (y - 45) / 90); // lit from below
  }
  // furnace mouths: beast heads that pour the lava
  const head = ['..e............e..', '.ed............de.', '.edc..eeeeee..cdc.', '..ddeeddddddeedc..', '..cddddddddddddb..', '.cdYYdddddddYYdcb.', '.cdoyYdddddYyodcb.', '.ccdooddccddoodcb.', '..cddddcbbcdddcb..', '..ccddcbaabcddcb..', '.ccdeddddddddedcb.', '.cdeYeYYYYYYeYedb.', '.cdeyYyYYYYyYyedb.', '.ccdyYyYYyYyYydcb.', '..ccoyYyYYyYyocb..', '...cboyyYyyyobb...'];
  for (const cx of [43, 87]) {
    C.glow(cx, 42, 23, hot[2], 0.22, 5); C.stamp(head, cx - 9, 19, I, { shadow: 0 });
    for (let y = 34; y < WALL + 3; y++) { const w = 4 + (y > 60 ? 1 : 0) + (y > 64 ? 1 : 0); for (let i = -w; i < w; i++) { const s = Math.sin(i * 1.5 + cx) + Math.sin(y * 0.33 + i * 2.2) * 0.6; C.set(cx + i, y, i === -w || i === w - 1 ? hot[1] : s > 0.75 ? hot[4] : s > -0.1 ? hot[3] : hot[2]); } }
    for (let i = -8; i < 8; i++) if (C.rnd() < 0.6) C.set(cx + i, WALL + C.int(1, 3), hot[4]);
  }
  for (const [x, y] of [[15, 31], [33, 24], [97, 27], [115, 35]]) { chain(C, x, 0, y, 0x6b605e, 0x3e373a); C.stamp(['..d..', '..c..', '.c...', '.c..d', '.bccb', '..bb.'], x - 2, y, I, { shadow: 0 }); }
  L.door(C, { stone: 0x453c3d, stoneLight: 0x62575a, stoneDark: 0x2a2426, mortar: 0x130d0e, wood: 0x3d3638, woodDark: 0x272225, woodLight: 0x544a4b, iron: 0x5a2a1a, ironLight: 0x8f4a28, rivet: 0xc4541b });
  const anvil = ['.........eee....', 'eeeeeeeeeeedd...', '.dddddddddddcc..', '..cccccccccbb...', '....bdccbb......', '....bdcbb.......', '...bdccbbb......', '..eddddccccb....', '..dccccbbbbb....'], ingots = ['...eYYo....', '..eyyoob...', '.eYYoeYYo..', 'eyyooyyoob.', '.booob.oob.'], hammer = ['.....ee..', '....eddc.', '...eddccb', '....dccb.', '...W.cb..', '..W......', '.Ww......', 'Ww.......'];
  for (const [x, y, f] of [[14, 87, 0], [100, 101, 1], [16, 205, 0]]) { C.stamp(anvil, x, y, I, { flip: !!f }); }
  C.glow(23, 163, 10, hot[2], 0.18); C.stamp(ingots, 17, 160, I); C.stamp(hammer, 104, 113, I); C.glow(106, 181, 10, hot[2], 0.18); C.stamp(ingots, 101, 178, I, { flip: true }); C.stamp(hammer, 28, 95, I, { flip: true });
  for (let i = 0; i < 34; i++) { const x = C.rnd() < 0.5 ? C.int(0, 34) : C.int(96, 129); C.set(x, C.int(WALL + 8, H - 6), C.pick(hot.slice(2))); } // sparks
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const d = near(x, y); if (d > 0 && d < 16) C.set(x, y, hot[1], 0.1 * (1 - d / 16)); }
  L.squad(C, [['fireImp', 44, 116], ['pitFiend', 68, 112], ['hound', 90, 124]]); save(C, 119);
}

// ---------------------------------------------------------------- 199: THE FIRST HERO'S HALL
{
  const C = L.canvas(undefined, 203);
  const G = { g: 0x4f3d22, G: 0x7a5d2e, y: 0xa9843f, Y: 0xd1ae62, r: 0x4a1720, R: 0x6a1f28, q: 0x842b30, s: 0x34111a, a: 0x1e1c23, b: 0x2c2932, c: 0x3d3a45, d: 0x55515e, e: 0x74707c, w: 0x3f2a22, W: 0x5c4030, x: 0xb9b2a4, X: 0xe6dcc0, o: 0xd98a3a, O: 0xffd98a };
  // the wall: tall black panels between gold lines
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) { const k = (x + 7) % 12, v = (y + 60) % 30; C.set(x, y, k === 0 || v === 0 ? 0x0e0d12 : shade([0x211f28, 0x1d1b23, 0x25232c][(Math.floor((x + 7) / 12) * 5 + Math.floor((y + 60) / 30)) % 3], k === 1 || v === 1 ? 7 : k === 11 || v === 29 ? -5 : 0)); }
  const band = (y) => { for (let x = 0; x < W; x++) { C.set(x, y, G.y); C.set(x, y + 1, G.G); C.set(x, y + 2, x % 6 < 3 ? G.g : G.G); C.set(x, y + 3, x % 6 < 2 ? G.y : G.g); C.set(x, y + 4, G.G); C.lit(x, y + 5, -8); } }; band(8); band(58);
  for (let i = 0; i < 9; i++) crack(C, C.int(0, 129), C.int(14, 40), C.int(8, 18), -12, 0.8);
  for (let y = 63; y < WALL; y++) for (let x = 0; x < W; x++) C.set(x, y, y === 63 ? 0x45414d : y === WALL - 1 ? 0x17151b : 0x2f2c36);
  // two alcoves with the heroes who fell before you
  const statue = ['.......eee......', '......eeddc.....', '.....eedddcb....', '.....edddddcb...', '.....eddddccb...', '.....eaadaacb...', '.....eddddccb...', '......edddcb....', '..ee.dedccbdcb..', '.eedddeeeedddcb.', '.edddeddddddcccb', '.eddeddddddccbcb', '.ddcedddddcccbcb', '.dcceddddddccbcb', '.dcceyyyyyyycbcb', '.edcyeddddddybcb', '..eeyeddyyddybb.', '..ddyedyyyydyb..', '..ccyedyyyydyb..', '...cyeddyyddyb..', '...cyedddydcyb..', '...cydddddccyb..', '....cydddccyb...', '....dcydccybc...', '....dcbyyybcb...', '....dcb.b.dcb...', '...eddcb.eddcb..'];
  for (const cx of [43, 87]) {
    for (let y = 16; y < 62; y++) for (let i = -11; i <= 11; i++) { const top = 27 - Math.sqrt(Math.max(0, 121 - i * i)); if (y < top) continue; const rim = Math.abs(i) === 11 || y - 1 < top; C.set(cx + i, y, rim ? G.G : Math.abs(i) === 10 || y - 2 < top ? G.g : i < -6 ? 0x0d0c11 : i < 4 ? 0x131118 : 0x17151d); }
    C.stamp(statue, cx - 8, 30, G, { shadow: 0, flip: cx > 65 });
    for (let y = 57; y < WALL; y++) for (let i = -12 - (y > 61 ? 1 : 0); i <= 12 + (y > 61 ? 1 : 0); i++) C.set(cx + i, y, y === 57 ? 0x65616e : y === 58 || y === 62 ? 0x4a4653 : i > 6 ? 0x2a2731 : 0x393641);
    for (let i = -5; i <= 5; i++) if (Math.abs(i) % 3) C.set(cx + i, 61, G.y);
  }
  // the floor: big polished tiles laid as diamonds, gold in the seams, long pale reflections
  const S = 22;
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x - 65 + (y - WALL) * 1.25, v = x - 65 - (y - WALL) * 1.25, i = Math.floor(u / S), j = Math.floor(v / S), fu = u - i * S, fv = v - j * S;
    const seam = fu < 1.1 || fv < 1.1, c = (i + j) % 2 ? 0x2a2731 : 0x1f1d25;
    let k = shade(c, fu < 2.3 || fv > S - 1.2 ? 7 : fv < 2.3 || fu > S - 1.2 ? -5 : 0);
    if (!seam && (fu + fv > S * 0.62 && fu + fv < S * 0.8)) k = shade(k, 5);
    C.set(x, y, seam ? ((x * 7 + y * 13) % 11 < 3 ? 0x17151b : G.g) : k);
    if (!seam && fu < 4 && fv < 4 && fu + fv < 5.5) C.set(x, y, G.G);
  }
  for (let i = 0; i < 20; i++) crack(C, C.int(4, 125), C.int(WALL + 8, H - 12), C.int(6, 16), -10);
  // the carpet: long, dark red, torn and burnt through in places
  const cl = wobble(C, 5, 0, 2.4), cr = wobble(C, 4, 0, 2.4), holes = [[57, 142, 5, 4], [75, 207, 5, 5], [70, 101, 3, 2]];
  for (let y = WALL; y < H; y++) for (let x = 48; x < 83; x++) {
    const a = x - 51 - Math.round(cl(y) > 1.7 ? cl(y) - 0.7 : 0), b = 79 - Math.round(cr(y) > 1.7 ? cr(y) - 0.7 : 0) - x; if (a < 0 || b < 0) continue;
    const hd = Math.min(...holes.map(([hx, hy, p, q]) => Math.hypot((x - hx) / p, (y - hy) / q) + Math.sin(x * 2.1 + y * 1.3) * 0.13)); if (hd < 0.85) continue;
    const e = Math.min(x - 51, 79 - x), dia = (Math.abs(x - 65) + Math.abs(((y + 4) % 26) - 13)) | 0;
    let c = e === 0 ? G.g : e === 1 ? ((y % 5) ? G.G : G.y) : e === 2 ? G.s : dia === 8 ? G.r : dia === 7 ? G.G : dia < 3 ? G.G : G.R;
    if (c === G.R && (x + y * 3) % 7 === 0) c = 0x5f1c26; if (hd < 1.08) c = G.s; if (y < WALL + 5) c = shade(c, -8); C.set(x, y, c);
  }
  // columns: black, fluted, gold at the head and foot
  for (const cx of [8, 24, 106, 122]) {
    for (let y = 0; y < WALL + 3; y++) for (let i = -6; i < 6; i++) { const f = [0x33303a, 0x4d4956, 0x2b2832, 0x5a5663, 0x35313c, 0x4a4652, 0x29262f, 0x3f3b47, 0x25222b, 0x312e37, 0x1d1b22, 0x201e26][i + 6]; C.set(cx + i, y, f); }
    const ring = (y, h, o) => { for (let k = 0; k < h; k++) for (let i = -6 - o; i < 6 + o; i++) C.set(cx + i, y + k, k === 0 ? G.Y : k === h - 1 ? G.g : i < -1 ? G.y : i < 4 ? G.G : G.g); };
    ring(8, 3, 1); ring(12, 2, 0); ring(WALL - 7, 2, 0); ring(WALL - 3, 6, 2);
    for (let i = -7; i < 9; i++) C.lit(cx + i, WALL + 3, -12);
  }
  // his torn colours hang from the two outer columns
  const cloth = ['yYyyYyyYyyYy', 'RqRRqqRRqRRr', 'RqRRqqRRqRRr', 'RqRRqqRRqRrr', 'RqRyRRyRqRRr', 'RqRyYYyRqRrs', 'RqyYyyYyRRRr', 'RRyYRRYyqRrs', 'RqyYRRYyRRRr', 'RqyYYYYyqRrs', 'RqRyYYyRRRRr', 'RRRRyyRRqRrs', 'RqRyyyyRRRrs', 'RqRRqRRRqRRr', 'RqRRqqRRqRrs', 'RqrRqqRrqRRr', 'RqrRqRRrqRrs', 'rRrRqRRrRRrs', 'RqrRqqR.qRrs', 'RqrRRqr.qRr.', 'RRsRqRr.RRr.', '.Rs.qRs.qr..', '.r..Rr..Rs..', '....Rs..r...', '....r.......'];
  C.stamp(cloth, 2, 16, G, { shadow: 0 }); C.stamp(cloth, 116, 16, G, { shadow: 0, flip: true });
  L.door(C, { stone: 0x37343f, stoneLight: 0xa9843f, stoneDark: 0x221f29, mortar: 0x0e0d12, wood: 0x2f1a20, woodDark: 0x1e1117, woodLight: 0x4a232a, iron: 0x7a5d2e, ironLight: 0xa9843f, rivet: 0xd1ae62 });
  // candles on the inner columns, and in crowds on the floor
  const sconce = ['.O...O.', '.O...O.', '.X...X.', '.xx..xx', '.xx..xx', 'yyy.yyy', '.GyyyG.', '..GGG..', '...g...'], candles = ['.....O......', '.....O....O.', '.OO..XX...O.', '.OO..xX...XX', '.XX..xX.O.xX', '.xX..xX.O.xX', '.xXx.xXxXXxX', 'xxXxxxXxxXxx', '.gGGyGGGGgg.'];
  for (const x of [24, 106]) { C.glow(x, 32, 14, 0xe0a050, 0.18); C.stamp(sconce, x - 4, 29, G, { shadow: 0 }); }
  for (const [x, y, f] of [[29, 72, 0], [89, 72, 1], [1, 128, 0], [117, 160, 1], [1, 214, 1]]) { C.glow(x + 6, y + 3, 15, 0xe0a050, 0.17); C.stamp(candles, x, y, G, { flip: !!f }); }
  // what the fallen heroes left: helmets, a split shield, a bent axe, an unstrung bow (no swords: they read as crosses)
  const helm = ['....qRr...', '...qRRr...', '...eedcR..', '..eedddcb.', '.eedddddcb', '.edaaaaacb', '.eddadadcb', '..edddddb.', '..cddccbb.'], split = ['.yGGG..GGg.', 'yqRRr..RRrg', 'yqRRs.qRRrg', 'yqRyR.qyRrg', 'GRyYr..YyRg', 'GqRyRs.yRrg', '.GRRr.qRrg.', '.gqRRs.Rrg.', '..gRr.qrg..', '...gs.gg...'], axe = ['...........ed..', '..........eddc.', 'WW.......eddccb', '.wWWW....eddccb', '...wWWWWyyddcb.', '......wwWWyyc..', '...........ddb.', '..........ed...'], bow = ['...WWw....', '..W..Ww...', '.W.....w..', 'Ww......W.', 'W.......Ww', 'yy......yy', '.w......w.'];
  C.stamp(helm, 14, 78, G); C.stamp(split, 110, 82, G); C.stamp(axe, 3, 101, G); C.stamp(helm, 118, 107, G, { flip: true }); C.stamp(bow, 116, 133, G); C.stamp(split, 2, 156, G, { flip: true }); C.stamp(helm, 9, 173, G); C.stamp(axe, 113, 186, G, { flip: true }); C.stamp(helm, 116, 214, G, { flip: true });
  edges(C, 7); L.squad(C, [['fallenPaladin', 40, 120], ['sentinel', 66, 112], ['voidEye', 94, 122]]); save(C, 199);
}
