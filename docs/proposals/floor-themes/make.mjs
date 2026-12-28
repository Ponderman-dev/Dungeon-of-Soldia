// FLOOR THEME SAMPLES (2026-12-28): four floors to pick from, 19 (Grukk's props on today's floor), 101 (the broken deep), 119 (Ignatius' lava) and 199 (the First Hero's hall).
// Usage: node docs/proposals/floor-themes/make.mjs <out folder>   -> floor-now.png, floor-15..19, 101, 115..119, 199 .png (390 x 846)
// Rules (user): dark muted colours, props only along the wall and at the far edges, no crosses (so no planted or whole swords), no dark outlines, no plain box shapes.
import path from 'node:path';
import * as L from './lib.mjs';
const { W, H, WALL, shade, mix } = L, out = process.argv[2];
const save = (C, n) => L.png(C, path.join(out, `floor-${n}.png`));
const edges = (C, k = 15) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) / (W * 0.18); if (e < 1) C.lit(x, y, -Math.round(k * (1 - e))); } };
const base = (props, seed = 5) => L.floorArtPixels({ ...L.art, decor: { ...L.art.decor, props: props ? L.art.decor.props : null } }, { width: W, height: H, wallH: WALL, tint: '0x2a1a30', seed }).pixels;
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

// ---------------------------------------------------------------- 15 to 19: GRUKK'S WAR CAMP, a little more on every floor (step 1..5; 5 = floor 19)
const P = { b: 0xb3a688, B: 0x91856a, d: 0x6a5f4c, r: 0x7c2f28, R: 0x953d30, s: 0x5a2422, w: 0x3f2a1c, W: 0x573a26, L: 0x6e4c30, h: 0x8a6f4c, H: 0xa1865c, n: 0x6e5539, g: 0x3f5230, G: 0x50663a, i: 0x4a4844, I: 0x69665f, J: 0x8b877c, o: 0xc9682c, y: 0xe6a840, e: 0x2b1a18, c: 0x34302d, C: 0x46413c };
const drum = ['...HHHHHHH...', '.HHbbbbbbHHH.', 'HbbbBbbbbbbHn', 'nHbbbbbbbbHnn', 'nnHHHHHHHHnnn', 'rRnRRnRRnRRns', 'rRRrRRrRRrRrs', '.WLLWLLWLLWw.', '.WLLWLLWLLWw.', '..WLLWLLWWw..', '..nHnnHnnHn..', '..WLLWLLWWw..', '.wWLLWLLWWww.', '.wwWWwWWwwww.'];
const small = ['..HHHHH..', '.HbbbbbH.', 'nHbbbbHnn', 'rRnRRnRns', '.WLLWLWw.', '..WLWWw..', '..nHnHn..', '.wWLWLww.', '.wwWwwww.'];
const banner = ['w..............w', 'WLLLLLLLLLLLLLLW', 'w.rRRRRRRRRRRr.w', '..rRRRRRRRRRRs..', '..rRbRRRRRRbRs..', '..rbbRRRRRRbbr..', '..rbBRbbbbRBbr..', '..rRbbbbbbbbRs..', '..rRRbebbebRRr..', '..rRRbebbebRrs..', '..rRRBbbbbBRRs..', '..rrRRbBBbRRRr..', '..rRRgbebebgrs..', '..rRRgGRRGgRrs..', '..srRRgGGgRRrs..', '..rRRRRRRRRRr...', '..rRrRRRRrRRs...', '..srR.RRRrRr....', '...rr.rRR.Rs....', '...s...Rr.r.....', '.......r........'];
const spears = ['......J.........', '.....IJ.......J.', '.J...IJi.....JI.', '.JI..Iii....JIi.', '.IJI..W.....IIi.', '.iJI..L....RiW..', '..iiR.L....RL...', '...WR.L....sL...', '....L.W...LW....', '....LRW..LW.....', '....WLsW.LW.....', '.....WRHHHh.....', '.....WLHhHH.....', '......LWhhL.....', '......WLLWL.....', '.....LWWLWWL....', '.....W.WL.WL....', '....LW.LW..W....', '....W..LW..WL...'];
const totem = ['b.........b', 'bb.......bb', 'Bb..bbb..bB', '.BbbbbbbbB.', '..bbbbbbb..', '..beebeeb..', '..beebeeb..', '..BbbebbB..', '...bebeb...', '...BdBdB...', '..RhHhHhR..', '.rR.WLw.Rr.', '.r..WLw..r.', '....WLw..s.', '....WHn....', '....WLw....', '....WLw....', '...wWLww...', '..CcWLwCc..', '..ccCccCc..'];
const pot = ['..I......I...', '.iIIIIIIIIi..', '.IGGgGGGgGIi.', '.iIGGgGGgIii.', 'iCIIIIIIIiic.', '.ccCiiiiicc..', '.cCiiiiiicc..', '..ccCiiccc...', '...oyocoy....', '..oyyoyyoo...', '.WLwoyyoWLw..', 'wWwWLwLWwwWw.'];
const shield = ['...WLLLW...', '.WLLnLLnLW.', '.LLRRnRRLLw', 'WLRRyRyRRLw', 'WLRRRRRRRLw', 'LnnRJIJRnnw', 'WLRbRRRbRLw', '.LLRbbbRLw.', '.WLLRRRLww.', '...wWWww...'];
const meat = ['......bb.', '.....bBb.', '.rRR.b...', 'rRHRRb...', 'rRRRRr...', 'srRRrs...', '.srss....'];
function camp(step, foes) {
  const C = L.canvas(base(false, [0, 31, 12, 23, 44, 5][step]), 19), from = (n, fn) => { if (step >= n) fn(); };
  const FL = { flip: true }, hand = (x, y) => { for (const [i, j] of [[0, 0], [2, -1], [4, 0], [0, 1], [2, 0], [4, 1], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3], [6, 3], [5, 4], [2, 4], [3, 5]]) C.set(x + i, y + j, P.r, 0.7); };
  from(3, () => C.stamp(banner, 36, 13, P, { shadow: 0 })); from(4, () => C.stamp(banner, 80, 13, P, { shadow: 0, flip: true }));
  from(1, () => hand(77, 44)); from(3, () => hand(49, 47)); // goblin hand paint on the bricks beside the door
  L.door(C); L.torches(C);
  from(4, () => C.stamp(drum, 28, 62, P)); from(5, () => C.stamp(small, 42, 69, P));
  from(1, () => C.stamp(spears, 2, 56, P)); from(3, () => C.stamp(spears, 108, 55, P, FL));
  from(2, () => C.stamp(shield, 98, 65, P)); from(2, () => C.stamp(small, 87, 68, P));
  from(3, () => C.stamp(totem, 1, 99, P)); from(5, () => C.stamp(totem, 118, 104, P, FL));
  from(4, () => { C.glow(8, 157, 13, 0xc9682c, 0.16); C.stamp(pot, 1, 147, P); }); from(2, () => C.stamp(meat, 13, 163, P)); from(1, () => C.stamp(['bb....bb', 'bBBBBBBb', '.b....b.'], 118, 160, P));
  from(5, () => C.stamp(small, 119, 171, P)); from(4, () => C.stamp(shield, 1, 205, P)); from(3, () => C.stamp(meat, 117, 214, P, FL));
  L.squad(C, foes); save(C, 14 + step);
}
camp(5, [['goblin', 40, 118], ['orcBrute', 66, 110], ['goblin', 92, 120]]); // (one more prop per floor was the first try; user: 'u just turn on one prop at a time')

// FOUR WAYS TO CHANGE, floors 15 to 19 (step 1..5). Files: floor-<way>-<n>.png. A ground: earth and a log wall take over. B light: the torches turn into war fires,
// red light comes through the door. C paint: a war-paint face grows round the door (the door is its mouth) and runs over the floor. D all: the three together + a scene of its own per floor.
function noise2(C, cell) { const w = Math.ceil(W / cell) + 2, v = Array.from({ length: w * (Math.ceil(H / cell) + 2) }, () => C.rnd()), f = (t) => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell), a = f(x / cell - i), b = f(y / cell - j), at = (m, n) => v[n * w + m]; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; }
function ground(C, step) {
  const reach = [0, 0.2, 0.42, 0.68, 0.95, 1.6][step], n = noise2(C, 11), m = noise2(C, 5), earth = [0x3a2c22, 0x34271e, 0x413126], keep = {};
  const f = (x, y) => (y < WALL ? 9 : ((y - WALL) / 200) * 0.75 + (Math.abs(x - 65) / 65) * 0.12 + n(x, y) * 0.5 + m(x, y) * 0.16 - 0.24); // it spreads out from the door
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const d = reach - f(x, y); if (d < 0) { if (d > -0.03) C.lit(x, y, -10); continue; }
    const k = Math.floor((x + 7) / 16) + ',' + Math.floor((y - WALL + 1) / 16); keep[k] ??= C.rnd() < 0.13; if (keep[k] && d < 0.75) { if (d < 0.5 || (x + 7) % 16 > 2) continue; } // a few slabs still show
    const q = m(x, y) + n(x, y); C.set(x, y, d < 0.025 ? 0x241a14 : shade(earth[q > 1.2 ? 2 : q < 0.75 ? 1 : 0], C.rnd() < 0.1 ? (C.rnd() < 0.5 ? -7 : 6) : 0));
  }
  const soil = (x, y) => y > WALL + 2 && reach - f(x, y) > 0.05;
  for (let i = 0; i < step * 5; i++) { let x = C.int(12, 116), y = C.int(WALL + 8, H - 20); const dx = C.int(-1, 1); for (let k = 0; k < 6; k++, y += 6, x += dx) { const X = x + (k % 2 ? 4 : 0); if (soil(X, y) && soil(X + 1, y + 3)) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [-1, -1], [1, -1]]) C.lit(X + a, y + b, -11); C.lit(X, y + 3, 7); } } } // goblin footprints
  for (let i = 0; i < step * 16; i++) { const x = C.int(2, 126), y = C.int(WALL + 4, H - 4); if (soil(x, y)) { const c = C.pick([0x7d6a42, 0x6a5936, 0x57482d]); C.set(x, y, c); C.set(x + 1, y - (i % 2), c); if (i % 3) C.set(x + 2, y - (i % 2), c); } } // straw
  // sharpened logs in front of the bricks, from the sides to the door
  const edge = [0, 0, 17, 36, 50, 54][step], px0 = C.px.slice(), pillar = (x) => [6, 24, 106, 124].some((c) => x >= c - 7 && x < c + 7);
  for (let x0 = -2, i = 0; x0 < W; x0 += 7, i++) { const mid = x0 + 3, side = Math.min(mid, W - 1 - mid); if (side > edge) continue;
    const top = 24 + ((i * 5) % 9) - (i % 4 === 1 ? 5 : 0), tone = (i * 7) % 3 * 4 - 4;
    for (let y = top; y < WALL + 1 + (i % 2); y++) for (let k = 0; k < 7; k++) { const tip = y - top; if (tip < 6 && Math.abs(k - 3) > tip * 0.6) continue;
      let c = tip < 7 ? (k < 3 ? 0x9a7a50 : k < 5 ? 0x7f6340 : 0x5f4830) : [0x4a3322, 0x664a30, 0x73553a, 0x5f452d, 0x553d29, 0x452f20, 0x302117][k];
      if (tip > 7 && (y * 3 + i * 11 + k * 5) % 23 === 0) c = shade(c, -10); if (tip > 9 && k === 2 + (i % 3) && (y + i * 9) % 17 < 3) c = 0x38271b; C.set(x0 + k, y, shade(c, tone)); }
    for (const y of [40, 57]) for (let k = 0; k < 7; k++) { C.set(x0 + k, y + (k % 3 === 0 ? 1 : 0), 0x9a8258); C.set(x0 + k, y + 1 + (k % 3 === 0 ? 1 : 0), k % 2 ? 0x7a6544 : 0x5f4e35); } }
  for (let y = 0; y < WALL + 1; y++) for (let x = 0; x < W; x++) if (pillar(x)) C.set(x, y, px0[y * W + x]);
  const hide = ['.h......hh..', 'hHhhHHHhhHhn', '.hHHhhHHHhn.', '.nhHHHHHhhn.', 'hhHHnhHHHhhn', '.hHHhhHnhhn.', '..hHHHHhhhn.', '.hhHhHHHhnn.', 'hhHnhHHhhhnn', '.nhHhHHhhnn.', '.hh.hHhh.nn.', '.h...hhn..n.', '.....hn.....', '......n.....'], fur = { H: 0x7d6546, h: 0x665038, n: 0x4c3b2a };
  if (step > 2) for (const cx of step > 3 ? [6, 24, 106, 124] : [24, 106]) C.stamp(hide, cx - 6, cx % 4 ? 46 : 48, fur, { shadow: 0, flip: cx > 65 }); // a ragged hide tied round each pillar
}
const PAINT = 0x8c2f26;
function paint(C, step) {
  const dab = (x, y, a = 0.8) => { x = Math.round(x); y = Math.round(y); const h = (x * 7 + y * 13 + ((x * y) % 5) * 3) % 11; C.set(x, y, h < 3 ? 0x6e2520 : PAINT, h === 0 ? a * 0.35 : a); };
  const line = (pts, w, a) => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2; for (let k = 0; k <= n; k++) { const t = k / n, r = w[i - 1] + (w[i] - w[i - 1]) * t; for (let j = -r; j <= r; j++) for (const m of [1, -1]) { const X = 65 + m * (x0 + (x1 - x0) * t), Y = y0 + (y1 - y0) * t + j; dab(m < 0 ? X - 1 : X, Y, a); } } } };
  const rows = (R, x, y) => R.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') { dab(65 + x + i, y + j); dab(64 - x - i, y + j); } }));
  rows(['#..#..#', '#.##.#.', '.#####.', '..####.', '#.###..', '.####..', '..##...'], 13, 48); // hands
  if (step > 1) rows(['........##', '......####', '...#######', '.########.', '.#######..', '..####....'], 3, 27); // angry eyes over the arch
  if (step > 2) { line([[2, 24], [9, 21], [17, 21]], [1, 1.5, 0.5]); line([[15, 19], [23, 18], [28, 13]], [1.5, 2, step > 3 ? 1.7 : 0]); rows(['.#', '##', '#.'], 0, 35); }
  if (step > 3) { line([[28, 13], [30, 8], [27, 3]], [1.7, 1.2, 0.2]); for (const [x, y, h] of [[11, 40, 6], [14, 45, 6], [14, 53, 6]]) for (let j = 0; j < h; j++) for (let i = 0; i <= (h - j) / 2; i++) dab(65 + x + j - 1, y + i), dab(64 - x - j + 1, y + i); }
  if (step > 4) { for (const [x, y, n] of [[7, 33, 9], [10, 32, 5], [19, 23, 12], [25, 20, 7], [30, 16, 9]]) for (let k = 0; k < n; k++) { dab(65 + x, y + k, 0.7); if (k < n - 3) dab(64 - x, y + k, 0.7); } for (const m of [0, 1]) for (const [x, y] of [[6, 30], [7, 30], [6, 31]]) C.set(m ? 64 - x : 65 + x, y, 0xe6a840); }
  // the same paint runs over the floor in long dry strokes, and feet have walked it on
  const len = [0, 14, 42, 84, 140, 215][step], n = noise2(C, 6);
  [0, 0.16, -0.17, 0.36, -0.35, 0.6, -0.62].forEach((dx, i) => { const L0 = len * [1, 0.88, 0.8, 0.72, 0.78, 0.5, 0.45][i]; for (let k = 0; k < L0; k++) { const t = k / L0, r = (2.6 - 2.3 * t) * (i ? 0.8 : 1.1), x = 65 + dx * k + (dx ? Math.sign(dx) * 4 : 0) + Math.sin(k * 0.09 + i * 2) * 1.8, y = WALL + 1 + k * (1 - Math.abs(dx) * 0.35); for (let j = -r; j <= r; j++) { const X = Math.round(x + j); if (n(X, y) + t * 0.45 > 0.86) continue; dab(X, y, 0.62 - t * 0.2); } } });
  for (let i = 0; i < step * 2; i++) { let x = 65 + (i % 2 ? 1 : -1) * C.int(12, 34), y = WALL + 12 + C.int(0, len * 0.6); for (let k = 0; k < step + 1; k++, y += 7) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [-1, -1], [1, -1]]) dab(x + (k % 2 ? 4 : 0) + a, y + b, 0.65 - k * 0.08); }
}
function light(C, step, k = 1) { // after everything on the floor, before the fighters
  const t = [0, 0.12, 0.32, 0.55, 0.8, 1][step] * k;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // steps of red light that fans out of the door, darkness at the sides
    const c = C.get(x, y), dy = y - WALL + 6, fan = y < WALL ? Math.max(0, 1 - Math.hypot(x - 65, (y - 52) * 1.1) / 40) * 0.7 : Math.max(0, 1 - Math.abs(x - 65) / (12 + dy * 0.52)) * Math.max(0, 1 - dy / (60 + 170 * t));
    const b = Math.ceil(fan * 5) / 5 * t, dim = 1 - 0.24 * t * (1 - b), R = (c >> 16) & 255, Gc = (c >> 8) & 255, B = c & 255, q = (v) => Math.max(0, Math.min(255, Math.round(v)));
    C.set(x, y, (q(R * dim * (1 + 0.3 * t) + 44 * b) << 16) | (q(Gc * dim * (1 - 0.06 * t) + 13 * b) << 8) | q(B * dim * (1 - 0.3 * t) + 5 * b));
  }
  for (let i = 0; i < Math.round(38 * t); i++) C.set(C.int(3, 126), C.int(14, H - 20), C.pick([0xc9682c, 0x9a3f1a, 0xe6a840])); // embers in the air
}
const fires = (C, step) => { // small torches, then war fires on them
  const red = { r: 0x9e2f22, o: 0xd9632a, y: 0xf0a040, Y: 0xffe0a0, glow: 0xe0602c }; L.torches(C, step > 1 ? red : {}); if (step < 3) return;
  const big = ['.....r......', '....rr...r..', '.r..roo.rr..', '.rr.rooorr..', '..rroooor.r.', '.rrooyyoorr.', '.roooyyyoor.', '.rooyyyyyor.', '.rooyYYyyoo.', '..ooyYYYyo..', '...oyyYyo...'], pal = { r: red.r, o: red.o, y: red.y, Y: red.Y };
  for (const x of [24, 106]) { C.glow(x, 27, 13 + step * 3, red.glow, 0.1 + step * 0.03, 5); C.stamp(step === 3 ? big.slice(3) : big, x - 6, step === 3 ? 27 : 24, pal, { shadow: 0, flip: x > 65 }); }
};
const FOES = [[], [['goblin', 48, 118], ['bat', 84, 112]], [['goblin', 42, 120], ['bandit', 68, 114], ['rat', 92, 122]], [['goblin', 40, 116], ['goblin', 90, 118]], [['goblin', 42, 120], ['shaman', 66, 112], ['goblin', 90, 120]], [['goblin', 40, 118], ['orcBrute', 66, 110], ['goblin', 92, 120]]];
const F = { flip: true }, bones = ['bb....bb', 'bBBBBBBb', '.b....b.'], ash = ['...c...c....', '..cwC.cwC...', '.cwwcCwwcCc.', 'cCcewweecwCc', '.CceeeeecCc.', '..cCcccCcc..'];
const scenes = { // every floor is its own place on the way to the camp, not the last floor plus one
  1: (C) => { C.stamp(meat, 13, 88, P); C.stamp(bones, 114, 140, P); }, // someone ate here
  2: (C) => { C.stamp(ash, 2, 150, P); C.stamp(spears, 108, 55, P, F); C.stamp(meat, 15, 160, P); C.stamp(bones, 110, 92, P); }, // a cold campfire
  3: (C) => { C.stamp(totem, 1, 104, P); C.stamp(totem, 118, 104, P, F); C.stamp(shield, 30, 66, P); C.stamp(shield, 89, 66, P); }, // the border: skull poles
  4: (C) => { C.glow(8, 134, 14, 0xc9682c, 0.18); C.stamp(pot, 1, 124, P); C.glow(121, 176, 14, 0xc9682c, 0.18); C.stamp(pot, 116, 166, P, F); C.stamp(spears, 2, 56, P); C.stamp(spears, 16, 57, P); C.stamp(small, 88, 68, P); C.stamp(meat, 14, 140, P); }, // the camp
  5: (C) => { C.stamp(drum, 27, 62, P); C.stamp(drum, 90, 62, P, F); C.stamp(small, 41, 70, P); C.stamp(small, 80, 70, P); C.stamp(totem, 1, 92, P); C.stamp(totem, 118, 92, P, F); C.stamp(drum, 0, 146, P); C.stamp(drum, 117, 146, P, F); C.stamp(spears, 2, 56, P); C.stamp(spears, 112, 56, P, F); }, // the war drums wait for him
};
for (const way of ['A', 'B', 'C', 'D']) for (let step = 1; step <= 5; step++) {
  const C = L.canvas(base(false, [0, 31, 12, 23, 44, 5][step]), 60 + step), D = way === 'D';
  if (way === 'A' || D) ground(C, step);
  if (way === 'C' || D) paint(C, step);
  if (D && step > 3) for (const x of step > 4 ? [36, 80] : [36]) C.stamp(banner, step > 4 ? (x < 65 ? 8 : 108) : 108, 13, P, { shadow: 0, flip: x > 65 });
  L.door(C); if (D) scenes[step](C);
  if (way === 'B' || D) { light(C, step, D ? 0.75 : 1); fires(C, step); } else L.torches(C);
  L.squad(C, FOES[step]); save(C, `${way}-${14 + step}`);
}

const G = { g: 0x4f3d22, G: 0x7a5d2e, y: 0xa9843f, Y: 0xd1ae62, r: 0x4a1720, R: 0x6a1f28, q: 0x842b30, s: 0x34111a, a: 0x1e1c23, b: 0x2c2932, c: 0x3d3a45, d: 0x55515e, e: 0x74707c, w: 0x3f2a22, W: 0x5c4030, x: 0xb9b2a4, X: 0xe6dcc0, o: 0xd98a3a, O: 0xffd98a };
const statue = ['.......eee......', '......eeddc.....', '.....eedddcb....', '.....edddddcb...', '.....eddddccb...', '.....eaadaacb...', '.....eddddccb...', '......edddcb....', '..ee.dedccbdcb..', '.eedddeeeedddcb.', '.edddeddddddcccb', '.eddeddddddccbcb', '.ddcedddddcccbcb', '.dcceddddddccbcb', '.dcceyyyyyyycbcb', '.edcyeddddddybcb', '..eeyeddyyddybb.', '..ddyedyyyydyb..', '..ccyedyyyydyb..', '...cyeddyyddyb..', '...cyedddydcyb..', '...cydddddccyb..', '....cydddccyb...', '....dcydccybc...', '....dcbyyybcb...', '....dcb.b.dcb...', '...eddcb.eddcb..'];
// ---------------------------------------------------------------- 101: THE LOST KINGDOM (the First Hero's city, buried under the dungeon; the hall on 199 is its last whole room).
// (A "broken deep" cave stood here first; user: 'doesnt make sense'.)
const CELL = 22, tileOf = (x, y) => [Math.floor((x - 65 + CELL / 2) / CELL), Math.floor((y - WALL) / CELL)];
const old = Object.fromEntries(Object.entries(G).map(([k, c]) => [k, mix(c, 0x3c3d44, 'gGyY'.includes(k) ? 0.38 : 'rRqs'.includes(k) ? 0.3 : 0.12)])); // gold gone dull, cloth faded
function kingdom(seed, { fallen = true } = {}) {
  const C = L.canvas(undefined, seed), stone = [0x35353d, 0x303038, 0x3a3a42, 0x2d2d35], gap = 0x15151b;
  // the wall: big cut blocks, a carved band with dull gold, a foot of long stones
  for (let r = 0, y0 = -3; y0 < WALL; r++, y0 += 11) for (let x0 = -C.int(0, 12); x0 < W; ) {
    const w = C.int(17, 25), c = shade(C.pick(stone), -5);
    for (let y = Math.max(0, y0); y < Math.min(WALL, y0 + 11); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) {
      const i = x - x0, j = y - y0, corner = (j === 1 || j === 10) && (i === 1 || i === w - 1);
      C.set(x, y, !i || !j || corner ? gap : shade(c, j === 1 ? 8 : j === 10 || i === w - 1 ? -8 : i === 1 ? 4 : C.rnd() < 0.05 ? -4 : 0));
    }
    x0 += w;
  }
  for (let x = 0; x < W; x++) { const gone = Math.sin(x * 0.21 + seed) + Math.sin(x * 0.073) > 1.05, k = x % 8; // the band: a stepped pattern, chipped off in places
    for (let j = 0; j < 7; j++) { const on = (k < 4 && j === 2) || (k === 4 && j > 1 && j < 5) || (k > 3 && j === 4) || (k === 0 && j > 1 && j < 5); C.set(x, 8 + j, j === 0 ? 0x55555f : j === 6 ? 0x212128 : on && !gone ? old.y : gone && (x + j) % 5 === 0 ? 0x26262d : 0x34343c); } C.lit(x, 15, -9); }
  for (let y = WALL - 5; y < WALL; y++) for (let x = 0; x < W; x++) C.set(x, y, (x + 9) % 27 === 0 ? gap : y === WALL - 5 ? 0x55555f : y === WALL - 1 ? 0x26262d : 0x3a3a43);
  for (let i = 0; i < 12; i++) crack(C, C.int(0, 129), C.int(17, 44), C.int(6, 17), -15, 0.8);
  // alcoves with statues of the city's guards; one has lost everything above the knees
  [43, 87].forEach((cx, n) => {
    for (let y = 19; y < 62; y++) for (let i = -11; i <= 11; i++) { const top = 30 - Math.sqrt(Math.max(0, 121 - i * i)); if (y < top) continue; const rim = Math.abs(i) >= 10 || y - 2 < top; C.set(cx + i, y, rim ? (Math.abs(i) === 11 || y - 1 < top ? 0x595963 : 0x3d3d46) : i < -5 ? 0x121217 : 0x191920); }
    const rows = n && fallen ? statue.map((q, y) => (y < 19 ? '' : y === 19 ? '...c...d..y.....' : q)) : statue;
    C.stamp(rows, cx - 8, 30, old, { shadow: 0, flip: !!n });
    for (let y = 57; y < WALL; y++) for (let i = -12 - (y > 61 ? 1 : 0); i <= 12 + (y > 61 ? 1 : 0); i++) C.set(cx + i, y, y === 57 ? 0x65656f : y === 58 || y === 62 ? 0x4c4c56 : i > 6 ? 0x2b2b33 : 0x3b3b44);
  });
  // square pillars with a sunk panel
  for (const cx of [7, 24, 106, 123]) {
    for (let y = 0; y < WALL + 2; y++) for (let i = -6; i < 6; i++) { const panel = Math.abs(i + 0.5) < 3 && y > 20 && y < WALL - 11; C.set(cx + i, y, i === -6 ? 0x5c5c67 : i < -3 ? 0x4b4b55 : i === 5 ? 0x282830 : i > 2 ? 0x36363f : panel ? (i === -3 ? 0x2a2a32 : 0x383841) : 0x45454f); }
    const ring = (y, h, o, gold) => { for (let k = 0; k < h; k++) for (let i = -6 - o; i < 6 + o; i++) C.set(cx + i, y + k, k === 0 ? 0x70707b : k === h - 1 ? 0x2c2c34 : gold && k === 1 ? (i % 3 ? old.G : old.y) : i < 0 ? 0x565661 : 0x41414a); };
    ring(7, 5, 2, true); ring(15, 2, 1); ring(WALL - 9, 2, 1); ring(WALL - 4, 6, 2, true);
    crack(C, cx - C.int(0, 3), C.int(20, 34), C.int(9, 18), -17, 0.9);
    for (let i = -7; i < 9; i++) C.lit(cx + i, WALL + 2, -12);
  }
  // the floor: big square paving with a small worn gold diamond where four stones meet; the road down the middle is paler
  const tone = {};
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const [i, j] = tileOf(x, y), k = i + ',' + j, u = (((x - 65 + CELL / 2) % CELL) + CELL) % CELL, v = (y - WALL) % CELL;
    tone[k] ??= shade(C.pick(stone), (Math.abs(i) < 1 ? 6 : 0) - (C.rnd() < 0.14 ? 8 : 0));
    const m = Math.min(u, CELL - u) + Math.min(v, CELL - v), inset = Math.abs(i) < 2;
    let c = !u || !v ? gap : shade(tone[k], v === 1 ? 8 : v === CELL - 1 || u === CELL - 1 ? -8 : C.rnd() < 0.04 ? 5 : 0);
    if (inset && m < 4) c = m < 2 ? old.y : m < 3 ? old.G : gap; // the diamonds
    else if (i === 0 && (u === 3 || u === CELL - 3) && v > 3 && v < CELL - 3 && (x * 5 + y * 3) % 13 > 4) c = old.g; // what is left of the road's gold line
    C.set(x, y, c);
  }
  for (let i = 0; i < 26; i++) crack(C, C.int(4, 125), C.int(WALL + 6, H - 10), C.int(5, 14), -14);
  // stones that are gone: earth, chips and dry roots
  for (const [cx, cy, a] of [[12, 118, 9], [116, 150, 10], [30, 226, 9], [98, 236, 7]]) { const w = Array.from({ length: 9 }, () => 0.75 + C.rnd() * 0.4);
    for (let y = cy - a; y <= cy + a; y++) for (let x = cx - a * 2; x <= cx + a * 2; x++) { const d = Math.hypot((x - cx) / 1.5, y - cy) / a / w[Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / 6.2832) * 9) % 9]; if (d < 1) C.set(x, y, d > 0.84 ? 0x1c1a1c : C.rnd() < 0.12 ? 0x39312d : C.rnd() < 0.08 ? 0x262023 : 0x2f2828); }
    for (let k = 0; k < 4; k++) C.stamp(['.de', 'cdc', '.b.'], cx + C.int(-a, a - 2), cy + C.int(-4, 3), { b: 0x26262d, c: 0x3a3a42, d: 0x4b4b55, e: 0x5c5c67 }); }
  return C;
}
const bowl = (C, x, y) => { C.glow(x, y - 3, 13, 0xd08a48, 0.17); C.stamp(['....o....', '...oo.o..', '..oyo.oo.', '..oyyoyo.', '.oyYYyyo.', 'eedddddcb', '.edddccb.', '..edccb..', '....c....', '...dcb...'], x - 4, y - 8, { o: 0xb9602c, y: 0xe09a44, Y: 0xf5d68a, e: 0x8a744a, d: 0x6e5a38, c: 0x55452c, b: 0x3d3322 }, { shadow: 0 }); };
const flag = ['yYyyYyyYyyYy', 'RqRRqqRRqRRr', 'RqRRqqRRqRrr', 'RqRyRRyRqRRr', 'RqRyYYyRqRrs', 'RqyYyyYyRRRr', 'RRyYRRYyqRrs', 'RqyYRRYyRRRr', 'RqRyYYyRqRr.', 'RRRRyyRRRR..', 'RqR.RyRRqs..', 'RR..RRR.r...', 'Rs..qR......', 'r...Rr......', '....r.......'];
{
  const C = kingdom(107);
  C.stamp(flag, 18, 22, old, { shadow: 0 }); C.stamp(flag.slice(0, 9).concat(['.RR..yR.....', '..r...s.....']), 100, 22, old, { shadow: 0, flip: true });
  L.door(C, { stone: 0x4a4a54, stoneLight: 0x8a744a, stoneDark: 0x2d2d35, mortar: 0x15151b, wood: 0x43312c, woodDark: 0x2b201f, woodLight: 0x5a433a, iron: 0x55452c, ironLight: 0x8a744a, rivet: 0xa9935f });
  // the statue's fallen head and shield, broken column drums, fire bowls
  C.stamp(['...eee...', '..eedddc.', '.eeddddcb', '.edddddcb', '.edaadacb', '.eddddccb', '..dddccb.', '...bbbb..'], 99, 71, old); C.stamp(['.yyyyyy.', 'yeddyddy', 'yedyyydy', '.ydyyyy.', '..ydyy..'], 82, 74, old);
  const drum = ['...eeeeeee....', '.eedddddddcc..', 'edddcccdddccb.', 'edddcccdddcbbb', 'eddddddddccbbb', '.edddddccccbb.', '.dcdcdcbcbbab.', '.dcdcdcbcbbab.', '.dcdcdcbcbba..', '..cdcdcbcbb...', '...bbbbbbb....'];
  for (const [x, y, f] of [[1, 88, 0], [115, 104, 1], [2, 188, 1], [114, 196, 0]]) C.stamp(drum, x, y, old, { flip: !!f });
  bowl(C, 8, 146); bowl(C, 121, 176); bowl(C, 33, 75);
  const vine = ['0x4a4a30', '0x57553a', '0x3d3c28'].map(Number); // roots and dry vines from the dungeon above
  for (const x0 of [3, 16, 33, 59, 73, 97, 113, 127]) { let x = x0; for (let y = 0; y < 14 + ((x0 * 7) % 25); y++) { C.set(x, y, C.pick(vine)); if (C.rnd() < 0.3) C.set(x + (C.rnd() < 0.5 ? 1 : -1), y, vine[1]); if (C.rnd() < 0.2) x += C.rnd() < 0.5 ? 1 : -1; } }
  edges(C, 10); L.squad(C, [['frostRevenant', 42, 120], ['doomHerald', 67, 112], ['soulLeech', 92, 122]]); save(C, 101);
}

// ---------------------------------------------------------------- 115 to 119: THE FORGE ROAD (step 1..5; 5 = floor 119): the kingdom's smithy; the lost kingdom burns through, floor by floor
function forge(step, foes) {
  const C = L.canvas(undefined, [0, 131, 142, 163, 154, 120][step]);
  const cool = [0, 0.3, 0.2, 0.1, 0.04, 0][step], hot = [0x4a1a14, 0x702615, 0x9a3f1a, 0xbd6426, 0xd99a48].map((c) => mix(c, 0x120a10, cool));
  const K = kingdom(107 + step * 13, { fallen: step === 2 }), pick = L.canvas(undefined, 40 + step), burnt = {}; // what is still kingdom on this floor
  const stays = (x, y) => { if (step === 5) return false; if (y < WALL) return step === 1 || (step === 2 && x > 13 && x < 117) || (step === 3 && x > 56 + [3, 9, 5, 12, 2, 7, 0][Math.floor((y + 3) / 11)] + (y % 11 > 6 ? 1 : 0) && x < 117); const [i, j] = tileOf(x, y), k = i + ',' + j; burnt[k] ??= 3 - Math.abs(i) + pick.rnd() * 1.3 < [0, 0.7, 1.55, 2.6, 3.7][step]; return !burnt[k]; };
  const I = { a: 0x1f1c20, b: 0x2f2b2f, c: 0x423c3f, d: 0x5a5253, e: 0x766b68, r: 0x5a1d14, R: 0x8f3015, o: 0xc4541b, y: 0xe58a2c, Y: 0xf3bd55, w: 0x3f281b, W: 0x5b3a25 };
  slabs(C, { y0: 0, y1: WALL, size: 11, wide: 1.8, stone: [0x2b2424, 0x262021, 0x312928, 0x231d1f], gap: () => 0x120c0d, light: 6, dark: 8 });
  // iron bands across the wall
  for (const y of step >= 4 ? [9, 53] : step === 3 ? [9] : []) for (let x = 0; x < W; x++) { C.set(x, y, 0x575052); for (let k = 1; k < 4; k++) C.set(x, y + k, k === 3 ? 0x282428 : 0x3b3639); if (x % 9 === 4) { C.set(x, y + 1, 0x7a7070); C.set(x, y + 2, 0x4a4447); } C.lit(x, y + 4, -9); }
  // floor: black slabs, the gaps burn brighter the nearer they are to the lava
  const left = wobble(C, 12, 5, 16), right = wobble(C, 13, 5, 16);
  const grow = [0, 0.1, 0.4, 0.7, 0.9, 1][step], lx = (y) => Math.round(left(y) * grow) - (step === 1 ? 2 : 0), rx = (y) => W - 1 - Math.round(right(y) * grow) + (step === 1 ? 2 : 0);
  const near = (x, y) => Math.min(x - lx(y), rx(y) - x, y < WALL + 12 && step >= 4 && (step === 5 || x < 65) && Math.abs(x - 65) > 16 ? (y - WALL - 5) * 1.6 : 99);
  const pulse = wobble(C, 9, 0, 14);
  slabs(C, { y0: WALL, y1: H, size: 15, wide: 1.3, stone: [0x322a2b, 0x2c2527, 0x382f2f, 0x282224], light: 7, dark: 8, gap: (x, y) => { const d = near(x, y) + pulse((x * 2 + y) % 270) - 5 + (5 - step) * 0.8; return d < 6 ? hot[2] : d < 12 ? hot[1] : d < 20 ? 0x46190f : 0x150e10; } });
  for (let i = 0; i < 22; i++) crack(C, C.int(20, 110), C.int(WALL + 10, H - 8), C.int(4, 11), -12);
  if (step < 5) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (stays(x, y)) C.set(x, y, K.get(x, y));
  // lava down both sides and in a channel along the wall
  const flow = wobble(C, 5, -2, 2), lava = (x, y, depth) => { const s = Math.sin(y * 0.23 + x * 0.55 + flow(y)) + Math.sin(y * 0.09 - x * 0.8 + 2); C.set(x, y, depth < 1 ? hot[0] : depth < 2 ? hot[1] : s > 1.25 ? hot[4] : s > 0.5 ? hot[3] : s > -1.15 ? hot[2] : hot[1]); };
  for (let y = WALL + 4; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.max(lx(y) - x, x - rx(y)); if (d >= 0) lava(x, y, Math.min(d, y - WALL - 3)); else if (d >= -2) { C.lit(x, y, d === -1 ? 12 : 5); C.set(x, y, hot[1], d === -1 ? 0.35 : 0.18); } }
  if (step >= 4) for (let x = 0; x < W; x++) { const a = Math.abs(x - 65); if (a < 17 || (step === 4 && x > 65)) continue; const h = 5 + Math.round(Math.sin(x * 0.4) * 0.8); for (let k = 0; k < h; k++) lava(x, WALL + 1 + k, Math.min(a - 17, h - 1 - k, k + 1)); C.lit(x, WALL + 1 + h, 16); C.set(x, WALL + 1 + h, hot[1], 0.3); }
  // crusts drifting on the lava
  const crust = ['.cdc..', 'cbbbc.', 'bbabbb', '.bbab.'];
  for (const [x, y] of [[1, 96], [122, 109], [2, 137], [121, 152], [0, 181], [123, 196], [3, 226]].slice(0, step >= 3 ? 7 : 0)) C.stamp(crust, x, y, I, { shadow: 0 });
  // iron pillars
  const iron = [[], [], [6, 124], [6, 24, 124], [6, 24, 106, 124], [6, 24, 106, 124]][step];
  for (const cx of iron) {
    for (let y = 0; y < WALL + 1; y++) for (let i = -5; i < 5; i++) { const t = (i + 5) / 9; C.set(cx + i, y, t < 0.13 ? 0x3a3437 : t < 0.4 ? 0x504849 : t < 0.78 ? 0x393336 : 0x241f23); }
    for (const y of [0, 20, 43, 61]) for (let k = 0; k < 5; k++) for (let i = -6; i < 6; i++) C.set(cx + i, y + k, k === 0 ? 0x6d6261 : k === 4 ? 0x292428 : i > 2 ? 0x322c30 : i % 4 === 0 && k === 2 ? 0x877a74 : 0x4a4243);
    for (let y = 45; y < WALL; y++) for (let i = -6; i < 6; i++) C.set(cx + i, y, hot[1], (y - 45) / 90); // lit from below
  }
  // furnace mouths: beast heads that pour the lava
  const head = ['..e............e..', '.ed............de.', '.edc..eeeeee..cdc.', '..ddeeddddddeedc..', '..cddddddddddddb..', '.cdYYdddddddYYdcb.', '.cdoyYdddddYyodcb.', '.ccdooddccddoodcb.', '..cddddcbbcdddcb..', '..ccddcbaabcddcb..', '.ccdeddddddddedcb.', '.cdeYeYYYYYYeYedb.', '.cdeyYyYYYYyYyedb.', '.ccdyYyYYyYyYydcb.', '..ccoyYyYYyYyocb..', '...cboyyYyyyobb...'];
  for (const cx of [[], [], [], [43], [43, 87], [43, 87]][step]) {
    const pours = step === 5 || (step === 4 && cx === 43);
    if (!pours) { C.glow(cx, 28, 13, 0x9a3f1a, 0.16); C.stamp(head.map((r, y) => (y > 9 ? r.replace(/[yY]/g, y > 11 ? 'a' : 'b').replace(/o/g, 'b') : r)), cx - 9, 19, I, { shadow: 0 }); continue; } // cold still: only its eyes burn
    C.glow(cx, 42, 23, hot[2], 0.22, 5); C.stamp(head, cx - 9, 19, I, { shadow: 0 });
    for (let y = 34; y < WALL + 3; y++) { const w = 4 + (y > 60 ? 1 : 0) + (y > 64 ? 1 : 0); for (let i = -w; i < w; i++) { const s = Math.sin(i * 1.5 + cx) + Math.sin(y * 0.33 + i * 2.2) * 0.6; C.set(cx + i, y, i === -w || i === w - 1 ? hot[1] : s > 0.75 ? hot[4] : s > -0.1 ? hot[3] : hot[2]); } }
    for (let i = -8; i < 8; i++) if (C.rnd() < 0.6) C.set(cx + i, WALL + C.int(1, 3), hot[4]);
  }
  for (const [x, y] of [[15, 31], [33, 24], [115, 35], [97, 27]].slice(0, [0, 0, 1, 2, 4, 4][step])) { chain(C, x, 0, y, 0x6b605e, 0x3e373a); C.stamp(['..d..', '..c..', '.c...', '.c..d', '.bccb', '..bb.'], x - 2, y, I, { shadow: 0 }); }
  L.door(C, { stone: 0x453c3d, stoneLight: 0x62575a, stoneDark: 0x2a2426, mortar: 0x130d0e, wood: 0x3d3638, woodDark: 0x272225, woodLight: 0x544a4b, iron: 0x5a2a1a, ironLight: 0x8f4a28, rivet: 0xc4541b });
  if (step < 4) { C.stamp(flag, 100, 22, old, { shadow: 0, flip: true }); if (step < 3) C.stamp(flag, 18, 22, old, { shadow: 0 }); }
  const anvil = ['.........eee....', 'eeeeeeeeeeedd...', '.dddddddddddcc..', '..cccccccccbb...', '....bdccbb......', '....bdcbb.......', '...bdccbbb......', '..eddddccccb....', '..dccccbbbbb....'], ingots = ['...eYYo....', '..eyyoob...', '.eYYoeYYo..', 'eyyooyyoob.', '.booob.oob.'], hammer = ['.....ee..', '....eddc.', '...eddccb', '....dccb.', '...W.cb..', '..W......', '.Ww......', 'Ww.......'];
  for (const [x, y, f] of [[14, 87, 0], [100, 101, 1], [16, 205, 0]].slice(0, [0, 0, 1, 1, 2, 3][step])) { C.stamp(anvil, x, y, I, { flip: !!f }); }
  if (step >= 4) { C.glow(23, 163, 10, hot[2], 0.18); C.stamp(ingots, 17, 160, I); }
  if (step >= 3) C.stamp(hammer, 104, 113, I);
  if (step === 5) { C.glow(106, 181, 10, hot[2], 0.18); C.stamp(ingots, 101, 178, I, { flip: true }); C.stamp(hammer, 28, 95, I, { flip: true }); }
  for (let i = 0; i < [0, 5, 12, 20, 27, 34][step]; i++) { const x = C.rnd() < 0.5 ? C.int(0, 34) : C.int(96, 129); C.set(x, C.int(WALL + 8, H - 6), C.pick(hot.slice(2))); } // sparks
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const d = near(x, y); if (d > 0 && d < 16) C.set(x, y, hot[1], (0.06 + step * 0.008) * (1 - d / 16)); }
  L.squad(C, foes); save(C, 114 + step);
}
forge(1, [['frostRevenant', 44, 118], ['voidEye', 86, 120]]); forge(2, [['soulLeech', 44, 120], ['sentinel', 68, 112], ['soulLeech', 92, 122]]); forge(3, [['doomHerald', 48, 116], ['hound', 88, 122]]);
forge(4, [['fireImp', 42, 118], ['doomHerald', 66, 112], ['hound', 92, 122]]); forge(5, [['fireImp', 44, 116], ['pitFiend', 68, 112], ['hound', 90, 124]]);

// ---------------------------------------------------------------- 199: THE FIRST HERO'S HALL
{
  const C = L.canvas(undefined, 203);
  // the wall: tall black panels between gold lines
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) { const k = (x + 7) % 12, v = (y + 60) % 30; C.set(x, y, k === 0 || v === 0 ? 0x0e0d12 : shade([0x211f28, 0x1d1b23, 0x25232c][(Math.floor((x + 7) / 12) * 5 + Math.floor((y + 60) / 30)) % 3], k === 1 || v === 1 ? 7 : k === 11 || v === 29 ? -5 : 0)); }
  const band = (y) => { for (let x = 0; x < W; x++) { C.set(x, y, G.y); C.set(x, y + 1, G.G); C.set(x, y + 2, x % 6 < 3 ? G.g : G.G); C.set(x, y + 3, x % 6 < 2 ? G.y : G.g); C.set(x, y + 4, G.G); C.lit(x, y + 5, -8); } }; band(8); band(58);
  for (let i = 0; i < 9; i++) crack(C, C.int(0, 129), C.int(14, 40), C.int(8, 18), -12, 0.8);
  for (let y = 63; y < WALL; y++) for (let x = 0; x < W; x++) C.set(x, y, y === 63 ? 0x45414d : y === WALL - 1 ? 0x17151b : 0x2f2c36);
  // two alcoves with the heroes who fell before you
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
