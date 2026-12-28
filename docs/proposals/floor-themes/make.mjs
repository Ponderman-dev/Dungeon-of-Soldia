// FLOOR THEME SAMPLES (2026-12-28): four floors to pick from, 19 (Grukk's props on today's floor), 101 (the broken deep), 119 (Ignatius' lava) and 199 (the First Hero's hall).
// Usage: node docs/proposals/floor-themes/make.mjs <out folder>   -> floor-now.png, floor-15..19, 115..119, 199 .png (floor 101: make-101.mjs) (390 x 846)
// Rules (user): dark muted colours, props only along the wall and at the far edges, no crosses (so no planted or whole swords), no dark outlines, no plain box shapes.
import path from 'node:path';
import * as L from './lib.mjs';
const { W, H, WALL, shade, mix, edges, wobble, slabs, crack, chain } = L, out = process.argv[2];
const save = (C, n) => L.png(C, path.join(out, `floor-${n}.png`));
const base = (props, seed = 5) => L.floorArtPixels({ ...L.art, decor: { ...L.art.decor, props: props ? L.art.decor.props : null } }, { width: W, height: H, wallH: WALL, tint: '0x2a1a30', seed }).pixels;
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
// PICKED (user: 'this one is still better'; ground / light / war paint changing too was 'a bit overkill', see git history)
camp(1, [['goblin', 48, 118], ['bat', 84, 112]]); camp(2, [['goblin', 42, 120], ['bandit', 68, 114], ['rat', 92, 122]]); camp(3, [['goblin', 40, 116], ['goblin', 90, 118]]);
camp(4, [['goblin', 42, 120], ['shaman', 66, 112], ['goblin', 90, 120]]); camp(5, [['goblin', 40, 118], ['orcBrute', 66, 110], ['goblin', 92, 120]]);

const G = { g: 0x4f3d22, G: 0x7a5d2e, y: 0xa9843f, Y: 0xd1ae62, r: 0x4a1720, R: 0x6a1f28, q: 0x842b30, s: 0x34111a, a: 0x1e1c23, b: 0x2c2932, c: 0x3d3a45, d: 0x55515e, e: 0x74707c, w: 0x3f2a22, W: 0x5c4030, x: 0xb9b2a4, X: 0xe6dcc0, o: 0xd98a3a, O: 0xffd98a };
const statue = ['.......eee......', '......eeddc.....', '.....eedddcb....', '.....edddddcb...', '.....eddddccb...', '.....eaadaacb...', '.....eddddccb...', '......edddcb....', '..ee.dedccbdcb..', '.eedddeeeedddcb.', '.edddeddddddcccb', '.eddeddddddccbcb', '.ddcedddddcccbcb', '.dcceddddddccbcb', '.dcceyyyyyyycbcb', '.edcyeddddddybcb', '..eeyeddyyddybb.', '..ddyedyyyydyb..', '..ccyedyyyydyb..', '...cyeddyyddyb..', '...cyedddydcyb..', '...cydddddccyb..', '....cydddccyb...', '....dcydccybc...', '....dcbyyybcb...', '....dcb.b.dcb...', '...eddcb.eddcb..'];
// ---------------------------------------------------------------- 115 to 119: THE FORGE (step 1..5): ONE room that heats up. The same stones, pillars, chains and beast heads on every floor;
// `heat(x, y)` creeps in from the sides and everything reads it: straight paving cracks out of its grid, darkens, its gaps glow, and the edges melt. (User about the first try, where whole
// tiles and half a wall were swapped: 'the concept is good, but it feels cut and paste'.)
function forge(step, foes) {
  const I = { a: 0x1f1c20, b: 0x2f2b2f, c: 0x423c3f, d: 0x5a5253, e: 0x766b68, r: 0x5a1d14, R: 0x8f3015, o: 0xc4541b, y: 0xe58a2c, Y: 0xf3bd55, w: 0x3f281b, W: 0x5b3a25 };
  const head = ['..e............e..', '.ed............de.', '.edc..eeeeee..cdc.', '..ddeeddddddeedc..', '..cddddddddddddb..', '.cdYYdddddddYYdcb.', '.cdoyYdddddYyodcb.', '.ccdooddccddoodcb.', '..cddddcbbcdddcb..', '..ccddcbaabcddcb..', '.ccdeddddddddedcb.', '.cdeYeYYYYYYeYedb.', '.cdeyYyYYYYyYyedb.', '.ccdyYyYYyYyYydcb.', '..ccoyYyYYyYyocb..', '...cboyyYyyyobb...'];
  const anvil = ['.........eee....', 'eeeeeeeeeeedd...', '.dddddddddddcc..', '..cccccccccbb...', '....bdccbb......', '....bdcbb.......', '...bdccbbb......', '..eddddccccb....', '..dccccbbbbb....'], ingots = ['...eYYo....', '..eyyoob...', '.eYYoeYYo..', 'eyyooyyoob.', '.booob.oob.'], hammer = ['.....ee..', '....eddc.', '...eddccb', '....dccb.', '...W.cb..', '..W......', '.Ww......', 'Ww.......'];
  const crust = ['.cdc..', 'cbbbc.', 'bbabbb', '.bbab.'];
  const C = L.canvas(undefined, 120), clamp = (v) => Math.max(0, Math.min(1, v)), T = [0, 0.1, 0.34, 0.58, 0.82, 1.12][step];
  const hot = [0x4a1a14, 0x702615, 0x9a3f1a, 0xbd6426, 0xd99a48], ramp = (v) => (v < 0.5 ? mix(0x1b1614, hot[0], v * 2) : v < 0.75 ? mix(hot[0], hot[1], (v - 0.5) * 4) : mix(hot[1], hot[2], (v - 0.75) * 4));
  const wob = [wobble(C, 17, -0.13, 0.13), wobble(C, 23, -0.13, 0.13)], heat = (x, y) => clamp((T - (Math.min(x, W - 1 - x) / 65) * 0.85 + (x < 65 ? wob[0](y) : wob[1](y))) / 0.6);
  // stones: points on a straight grid; heat pushes each one off its place, so squares turn into cracked rock without a border anywhere
  const stones = (y0, y1, cw, ch, stagger, cold, burnt, k) => {
    const pts = []; for (let j = -1, y = y0 + ch / 2 - ch; y < y1 + ch; j++, y += ch) for (let x = -cw * 1.5 + (stagger && j % 2 ? cw / 2 : 0); x < W + cw * 1.5; x += cw) {
      const h = heat(Math.max(0, Math.min(W - 1, x)), y) * k, n = C.int(0, 3), sink = C.rnd() < 0.14 ? -8 : 0; pts.push({ x: x + (C.rnd() - 0.5) * cw * 0.85 * h, y: y + (C.rnd() - 0.5) * ch * 0.85 * h, c: shade(mix(cold[n], burnt[n], h), sink) }); }
    const id = new Int16Array(W * H).fill(-1);
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = 0; x < W; x++) { const p = 6 - 4 * clamp(heat(x, y) * k * 1.4); let a = 1e9, b = 1e9, q = 0;
      pts.forEach((o, i) => { const dx = Math.abs(x + 1 - o.x) / cw, dy = Math.abs(y + 1 - o.y) / ch; if (dx > 2 || dy > 2) return; const d = (dx ** p + dy ** p) ** (1 / p); if (d < a) { b = a; a = d; q = i; } else if (d < b) b = d; }); id[y * W + x] = (b - a) * Math.min(cw, ch) < 0.95 ? -1 : q; }
    const at = (x, y) => (x < 0 || x >= W || y < y0 || y >= y1 ? -2 : id[y * W + x]);
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = 0; x < W; x++) { const q = at(x, y), h = heat(x, y) * k;
      C.set(x, y, q < 0 ? ramp(clamp(h * 1.15 - 0.12) * (y0 < WALL - 5 ? 0.45 : 1)) : shade(pts[q].c, (at(x, y - 1) === -1 ? 6 : at(x, y + 1) === -1 || at(x + 1, y) === -1 ? -8 : 0) + (C.rnd() < 0.04 ? (C.rnd() < 0.5 ? -5 : 5) : 0))); }
  };
  stones(-3, WALL, 17, 10, true, [0x3a3735, 0x343130, 0x3f3c39, 0x2f2d2c], [0x2f2625, 0x292122, 0x352a29, 0x261f20], 0.75);
  stones(WALL, H, 18, 18, false, [0x413e3b, 0x3b3836, 0x464340, 0x363332], [0x322a2b, 0x2c2527, 0x382f2f, 0x282224], 1);
  for (let i = 0; i < 10 + step * 3; i++) crack(C, C.int(16, 114), C.int(WALL + 8, H - 8), C.int(4, 11), -13);
  // the iron rails of the smithy, dull at first
  for (const y of [9, 53]) for (let x = 0; x < W; x++) { C.set(x, y, 0x5b5553); for (let k = 1; k < 4; k++) C.set(x, y + k, k === 3 ? 0x2a2729 : 0x3e3a3b); if (x % 9 === 4) { C.set(x, y + 1, 0x7a7270); C.set(x, y + 2, 0x4a4546); } C.lit(x, y + 4, -9); }
  // lava: how deep (x, y) lies in it; the sides and the pools under the mouths are one shape, so they run together
  const left = wobble(C, 12, 5, 16), right = wobble(C, 13, 5, 16), flow = wobble(C, 5, -2, 2), grow = [0, -9, -3, 0.38, 0.75, 1][step], pool = [0, 0, 0, 3, 15, 60][step];
  const wide = (v) => (grow < 0 ? grow + v * 0.35 : v * grow), deep = (x, y) => { let d = Math.max(wide(left(y)) - x, x - (W - 1 - wide(right(y)))); if (y < WALL + 7) d = Math.min(d, y - WALL - 1);
    if (step > 2) for (const cx of [43, 87]) { const e = Math.abs(x - cx) - pool; if (Math.abs(x - 65) < 17) continue; d = Math.max(d, Math.min(6 - Math.max(0, e) * 0.55 - (y - WALL), y - WALL + 1, Math.abs(x - 65) - 16) * (step === 3 ? 0.55 : 1)); } return d; };
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const d = deep(x, y); if (d < -7) continue;
    if (d < 0) { C.set(x, y, hot[1], (1 + d / 7) * 0.34 * clamp(0.3 + step * 0.16)); if (d > -1.2) C.lit(x, y, 7); continue; } // stone glows where it is about to go
    const s = Math.sin(y * 0.23 + x * 0.55 + flow(y)) + Math.sin(y * 0.09 - x * 0.8 + 2); C.set(x, y, d < 1 ? hot[0] : d < 2 ? hot[1] : s > 1.25 ? hot[4] : s > 0.5 ? hot[3] : s > -1.15 ? hot[2] : hot[1]); }
  for (const [x, y] of [[1, 96], [122, 109], [2, 137], [121, 152], [0, 181], [123, 196], [3, 226]]) if (deep(x + 3, y + 2) > 2.5) C.stamp(crust, x, y, I, { shadow: 0 });
  // pillars with iron rings, the same four all the way; they redden from the foot up
  for (const cx of [6, 24, 106, 124]) {
    for (let y = 0; y < WALL + 1; y++) for (let i = -5; i < 5; i++) { const t = (i + 5) / 9; C.set(cx + i, y, t < 0.13 ? 0x3f3a39 : t < 0.4 ? 0x575150 : t < 0.78 ? 0x3e3938 : 0x282426); }
    for (const y of [0, 20, 43, 61]) for (let k = 0; k < 5; k++) for (let i = -6; i < 6; i++) C.set(cx + i, y + k, k === 0 ? 0x6d6463 : k === 4 ? 0x292528 : i > 2 ? 0x332e31 : i % 4 === 0 && k === 2 ? 0x877c77 : 0x4a4444);
    const up = [0, 0, 10, 20, 28, 34][step]; for (let y = WALL - up; y <= WALL; y++) for (let i = -6; i < 6; i++) C.set(cx + i, y, hot[1], ((y - WALL + up) / up) * 0.3);
  }
  for (const [x, y] of [[15, 31], [33, 24], [97, 27], [115, 35]]) { chain(C, x, 0, y, 0x6b605e, 0x3e373a); C.stamp(['..d..', '..c..', '.c...', '.c..d', '.bccb', '..bb.'], x - 2, y, I, { shadow: 0 }); }
  // the beast heads wake up: cold stone, embers in the eyes, first drops, a thin stream, the full pour
  const eye = [0, 0x3a2a28, hot[1], hot[2], 0xe58a2c, 0xe58a2c][step], core = [0, 0x3a2a28, hot[2], hot[3], 0xf3bd55, 0xf3bd55][step], gullet = [0, 0x1f1a1c, 0x2c1a18, hot[0], hot[2], 0][step];
  for (const cx of [43, 87]) {
    if (step > 1) C.glow(cx, step < 4 ? 28 : 42, 8 + step * 3, hot[2], 0.03 + step * 0.038, 5);
    head.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === '.') return; const mouth = y > 9 && 'yYo'.includes(ch), x = cx - 9 + (cx > 65 ? r.length - 1 - i : i);
      C.set(x, 19 + y, step < 5 && mouth ? (step === 4 && Math.abs(i - 8.5) < 3 ? I[ch] : gullet) : ch === 'Y' ? core : ch === 'y' || ch === 'o' ? eye : step === 1 ? mix(I[ch], 0x4b4744, 0.25) : I[ch]); }));
    if (step === 3) for (const [i, y] of [[-1, 35], [-1, 36], [0, 44], [0, 45], [0, 46], [-1, 57], [-1, 58]]) { C.set(cx + i, y, hot[3]); C.set(cx + i, y + 1, hot[4]); }
    if (step > 3) for (let y = 34; y < WALL + 3; y++) { const w = (step === 4 ? 2 : 4) + (y > 60 ? 1 : 0) + (y > 64 ? 1 : 0); for (let i = -w; i < w; i++) { const s = Math.sin(i * 1.5 + cx) + Math.sin(y * 0.33 + i * 2.2) * 0.6; C.set(cx + i, y, i === -w || i === w - 1 ? hot[1] : s > 0.75 ? hot[4] : s > -0.1 ? hot[3] : hot[2]); } }
  }
  const warm = (c) => mix(c, 0xb9622c, [0, 0, 0.1, 0.25, 0.4, 0.5][step]); // the door's iron takes on the heat
  L.door(C, { stone: 0x4a4241, stoneLight: 0x655b59, stoneDark: 0x2c2727, mortar: 0x130e0e, wood: 0x413a39, woodDark: 0x292425, woodLight: 0x585050, iron: warm(0x4a4445), ironLight: warm(0x7a7270), rivet: warm(0x9a908c) });
  // it is a smithy from the start: anvils and hammers stand on every floor, only the metal on them gets hotter
  const bars = { ...I, Y: [0, 0x6d6463, 0x7a4a34, 0xa5602f, 0xd08a40, 0xf3bd55][step], y: [0, 0x5a5253, 0x653a2c, 0x8f4a24, 0xb8662a, 0xe58a2c][step], o: [0, 0x423c3f, 0x4a2a24, 0x6e3218, 0x9a481c, 0xc4541b][step] };
  const flip = { flip: true };
  C.stamp(anvil, 18, 87, I); C.stamp(anvil, 97, 101, I, flip); C.stamp(hammer, 103, 113, I); C.stamp(anvil, 18, 205, I); if (step > 2) { C.glow(24, 162, 10, hot[2], step * 0.036); C.glow(105, 180, 10, hot[2], step * 0.036); }
  C.stamp(ingots, 18, 160, bars); C.stamp(ingots, 100, 178, bars, flip);
  for (let i = 0; i < [0, 0, 6, 14, 24, 34][step]; i++) { const x = C.rnd() < 0.5 ? C.int(0, 34) : C.int(96, 129); C.set(x, C.int(WALL + 8, H - 6), C.pick(hot.slice(2))); }
  edges(C, Math.max(0, 14 - step * 3)); L.squad(C, foes); save(C, 114 + step);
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
