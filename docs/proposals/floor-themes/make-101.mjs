// MORE LOOKS FOR FLOOR 101 (2026-12-28, user: the new floors are 'a bit overkill', 'suggest more floor 101'): calm ones. The room keeps today's shape, light and
// muted colours; only the stone, the wall and a few props are new. Usage: node docs/proposals/floor-themes/make-101.mjs <out folder>  -> floor-101-<look>.png
import path from 'node:path';
import * as L from './lib.mjs';
const { W, H, WALL, shade, mix, slabs, crack, wobble, edges } = L;
const FOES = [['frostRevenant', 42, 120], ['doomHerald', 67, 112], ['soulLeech', 92, 122]];
const done = (C, n) => { L.squad(C, FOES); L.png(C, path.join(process.argv[2], `floor-101-${n}.png`)); };
const hex = (l) => l.map((c) => '0x' + c.toString(16).padStart(6, '0'));
// today's floor code with other stones (seed = the layout)
const room = (seed, tint, { wall = {}, floor = {}, decor = {}, pillars = {} } = {}) => L.canvas(L.floorArtPixels({ ...L.art, wall: { ...L.art.wall, ...wall }, pillars: { ...L.art.pillars, ...pillars }, floor: { ...L.art.floor, ...floor }, decor: { ...L.art.decor, props: null, ...decor } }, { width: W, height: H, wallH: WALL, tint, seed }).pixels, seed);
const F = { flip: true }, wallProp = { shadow: 0 };

// ---- A. CATACOMBS: burial shelves in the wall, dust on the floor, a few candles
{
  const C = room(21, '0x2e2a26', { wall: { stone: hex([0x46413a, 0x3f3a34, 0x4b463e, 0x39352f]), mortar: '0x1d1915', vines: 4, mossBase: 8 }, pillars: { light: '0x7a7365', mid: '0x5b5549', dark: '0x36322b' },
    floor: { stone: hex([0x45403a, 0x3f3b35, 0x4a453e, 0x3a3630]), gap: '0x241f1a', dirt: hex([0x574c3c, 0x4e4435, 0x5e5241]), dirtPatches: 5, dirtRadius: [6, 11], grassTufts: 4, seamTufts: 3, mossSpecks: 8 }, decor: { puddles: 0, mossPatches: 0, bones: 4, skulls: 1 } });
  const B = { b: 0xa39a84, B: 0x877e6b, d: 0x635b4d, k: 0x1b1713, c: 0x6a5f4a, C: 0x837659, l: 0x4d4537 };
  const fill = [['..bbb....bbb...', '.bbbbb..bbbbb..', '.bkbkb..bkbkb..', '.dbbbd..dbbbd..', '..bBb....bBb...'], ['...............', '.bb..........b.', 'bbbb.CCCcCCc.bb', 'bkbbCCcCCcCCcBb', '.ddccccccccccd.'], ['...............', '..b..bb...b....', '.bBbbBBbbbBbb..', 'bBddBBddBBddBb.', 'dBBdBBBddBBBdBd']];
  [[44, 18, 0], [44, 32, 1], [44, 46, 2], [86, 18, 2], [86, 32, 0], [86, 46, 1]].forEach(([cx, y0, k]) => {
    for (let y = 0; y < 11; y++) for (let i = -9; i <= 9; i++) { const top = y === 0 ? 6 : y === 1 ? 8 : 9; if (Math.abs(i) > top) continue; C.set(cx + i, y0 + y, y === 10 ? 0x6b6455 : Math.abs(i) === top || y === 0 ? 0x2a2620 : y < 4 ? 0x15120f : 0x1c1814); }
    C.stamp(fill[k], cx - 7, y0 + 5, B, wallProp); for (let i = -9; i <= 9; i++) C.lit(cx + i, y0 + 11, -8);
  });
  L.door(C, { stone: 0x575145, stoneLight: 0x726a5a, stoneDark: 0x38332b }); L.torches(C);
  const urn = ['..eee..', '.edddc.', '..dcb..', '.edccb.', 'edddccb', 'edyydcb', 'eddddcb', '.ddccb.', '..ccb..', '.dcccb.'], E = { e: 0x8a7a62, d: 0x74654f, c: 0x5c4f3e, b: 0x44392d, y: 0x9a7a48 };
  const candles = ['...O.....', '...O...O.', '.O.X...O.', '.O.xX..X.', '.X.xX..xX', '.xXxXX.xX', 'xxXxxXxxx'], X = { x: 0xa89f8c, X: 0xd2c8ae, O: 0xf0b860 };
  const tomb = ['..eeeeeeeeeeee..', '.eddddddddddddc.', 'edccccccccccccdb', 'edceddddddddcccb', 'edcddcccccddcccb', 'edddddddddddddcb', '.ccccccccccccbb.', '.dcbdccbdccbdcb.', '.dcbdccbdccbdcb.', '.dcbdccbdccbdcb.', '.cbbcbbbcbbbcbb.', 'dcccccccccccccbb'], S = { e: 0x7c7566, d: 0x686254, c: 0x545045, b: 0x3c3830 };
  C.stamp(urn, 14, 68, E); C.stamp(urn, 21, 70, E); C.stamp(urn, 107, 69, E, F); C.stamp(tomb, 0, 104, S); C.stamp(tomb, 114, 150, S, F);
  for (const [x, y] of [[3, 97], [117, 143], [35, 72], [2, 205]]) { C.glow(x + 4, y + 2, 12, 0xd99a50, 0.15); C.stamp(candles, x, y, X); }
  done(C, 'catacombs');
}

// ---- B. OLD MINE: the diggers went on where the builders stopped
{
  const C = room(33, '0x2c241e', { floor: { stone: hex([0x3a342f, 0x352f2a, 0x403933]), grassTufts: 4, seamTufts: 0, mossSpecks: 6 }, decor: { puddles: 1, mossPatches: 0, bones: 1, skulls: 0 } });
  const w = L.canvas(undefined, 8); slabs(w, { y0: 0, y1: WALL, size: 10, wide: 1.5, stone: [0x3d332b, 0x362d26, 0x443930, 0x302822], gap: () => 0x1d1713, light: 6, dark: 8 });
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) C.set(x, y, w.get(x, y));
  const n = [wobble(C, 13, -8, 8), wobble(C, 9, -5, 5)]; // stone paving only as far as they carried it; packed earth after that
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.abs(x - 66 - n[0](y)) + n[1]((x * 2) % 260); if (d < 32) { if (d > 30) C.lit(x, y, -9); continue; }
    const q = Math.sin(x * 0.31 + y * 0.12) + Math.sin(y * 0.27 - x * 0.09); C.set(x, y, shade(q > 0.9 ? 0x463829 : q < -0.9 ? 0x382c21 : 0x3f3225, C.rnd() < 0.1 ? (C.rnd() < 0.5 ? -7 : 7) : 0)); }
  for (let i = 0; i < 40; i++) { const x = C.rnd() < 0.5 ? C.int(2, 28) : C.int(102, 126), y = C.int(WALL + 5, H - 6); C.set(x, y, 0x5b4d3e); C.set(x + 1, y, 0x4c4034); C.lit(x, y + 1, -10); }
  // seams of ore in the rock
  for (const [x, y] of [[40, 23], [88, 34], [49, 40], [79, 16]]) for (let k = 0; k < 10; k++) { const a = x + Math.round(k * 0.9), b = y + Math.round(k * 0.45 + Math.sin(k * 1.3)); C.set(a, b, k % 3 ? 0x8f6a35 : 0xc49a4c); if (k % 2) C.set(a, b + 1, 0x6d5029); }
  // props of timber instead of pillars, a beam over them
  const beam = [0x81623f, 0x73553a, 0x664a30, 0x5a412b, 0x4a3423, 0x38271b];
  const post = (cx) => { for (let y = 10; y < WALL + 2; y++) for (let i = -4; i < 4; i++) { let c = beam[[2, 0, 1, 1, 2, 3, 4, 5][i + 4]]; if ((y * 5 + i * 7 + cx) % 19 === 0) c = shade(c, -12); if (i === -1 && (y + cx) % 21 < 3) c = 0x412d1e; C.set(cx + i, y, c); } for (const y of [18, 60]) for (let i = -4; i < 4; i++) { C.set(cx + i, y, 0x6f6a63); C.set(cx + i, y + 1, 0x45413d); } };
  for (const cx of [7, 24, 106, 123]) post(cx);
  for (let x = 0; x < W; x++) { const sag = Math.round(Math.sin((x / W) * Math.PI) * 1.4); for (let k = 0; k < 7; k++) { let c = beam[[0, 1, 2, 2, 3, 4, 5][k]]; if ((x * 3 + k * 11) % 29 < 2) c = shade(c, -11); C.set(x, 7 + sag + k, c); } C.lit(x, 14 + sag, -12); C.lit(x, 15 + sag, -7); }
  for (const [cx, m] of [[24, 1], [106, -1]]) for (let k = 0; k < 11; k++) for (let j = 0; j < 4; j++) C.set(cx + m * (4 + k), 25 - k + j, beam[[1, 2, 3, 5][j]]); // braces
  L.door(C, { stone: 0x4a4038, stoneLight: 0x62564b, stoneDark: 0x302923 });
  const lamp = ['...i...', '..i.i..', '.iiiii.', '.ioyoi.', '.iyYyi.', '.ioyoi.', '.iiiii.'], M = { i: 0x57504a, o: 0xd98a3a, y: 0xf0b850, Y: 0xfff0b8 };
  for (const x of [39, 91]) { C.glow(x, 26, 14, 0xe09a48, 0.17); L.chain(C, x, 15, 21, 0x6a625a, 0x46403b); C.stamp(lamp, x - 3, 21, M, wallProp); }
  // the cart track along the left edge, a cart, picks and ore
  for (let y = WALL + 12; y < H; y++) { if ((y - WALL) % 9 < 3) for (let x = 1; x < 17; x++) C.set(x, y, shade([0x5f452d, 0x553d29, 0x3d2c1e][(y - WALL) % 9], (x * 7 + y) % 13 === 0 ? -9 : 0)); for (const x of [4, 13]) { C.set(x, y, 0x8a8077); C.set(x + 1, y, 0x55504b); C.lit(x + 2, y, -8); } }
  const cart = ['...oYo..oYo....', '..oOooYoOooYo..', 'eeeeeeeeeeeeeee', 'edcdddcddddcdcb', '.dccddcdddccdb.', '.edcddcdddccdb.', '.edcddcdddccbb.', '..ddddddddddb..', '..eeeeeeeeeeb..', '...bkkb.bkkb...', '...kddk.kddk...', '....kk...kk....'], K = { e: 0x7d746b, d: 0x635b54, c: 0x4e4741, b: 0x3a3530, k: 0x4a4540, o: 0x6d5029, O: 0x8f6a35, Y: 0xc49a4c };
  C.stamp(cart, 2, 116, K);
  const pick = ['..eeee......', 'eedddcee....', '....wWcce...', '....Ww..ce..', '...Ww....c..', '...Ww.......', '..Ww........', '..Ww........', '.Ww.........', '.Ww.........'], T = { e: 0x8d867e, d: 0x6f6861, c: 0x57514b, W: 0x73553a, w: 0x4f3826 };
  const ore = ['....eed...', '..eddcYd..', '.edOYcdcb.', 'eddcccOYcb', 'dcYOcdccbb', '.bbccbbbb.'], O = { e: 0x5f5348, d: 0x50463c, c: 0x43392f, b: 0x332b24, Y: 0xc49a4c, O: 0x8f6a35 };
  C.stamp(pick, 112, 66, T); C.stamp(ore, 117, 78, O, F); C.stamp(ore, 33, 68, O); C.stamp(ore, 119, 168, O); C.stamp(pick, 116, 196, T, F);
  edges(C, 10); done(C, 'mine');
}

// ---- C. ROOTS: something very old grows down here and has pushed through the stones
{
  const C = room(47, '0x1f2b26', { wall: { stone: hex([0x33352f, 0x2d302a, 0x393b34, 0x282b26]), vines: 24, mossBase: 90 }, floor: { stone: hex([0x383b36, 0x32352f, 0x3e413a, 0x2e312c]), gap: '0x181b14', grass: hex([0x43523a, 0x4f5f42, 0x38462f, 0x5c6b49]), moss: hex([0x34422e, 0x3d4c34]), grassTufts: 60, mossSpecks: 260, dirt: hex([0x32291e, 0x2c241b]) }, decor: { puddles: 3, mossPatches: 20, bones: 1, skulls: 0 } });
  const tone = [0x7a6750, 0x6b5a45, 0x5a4b3a, 0x493c2f, 0x382e25];
  const root = (x, y, a, r, len, bend, fork = 2) => { for (let k = 0; k < len; k++) { const t = k / len, R = Math.max(0.6, r * (1 - t * 0.85)), nx = -Math.sin(a), ny = Math.cos(a);
    for (let j = -R; j <= R; j += 0.5) { const q = (j * (nx + ny * 0.4) + R) / (2 * R + 0.01), i = Math.max(0, Math.min(4, Math.floor((1 - q) * 5 * (nx > 0 ? 1 : 1)))); C.set(x + nx * j, y + ny * j, shade(tone[i], (Math.round(k * 0.7 + j * 2) % 7 === 0) ? -8 : 0)); }
    if (y > WALL) C.lit(x + nx * (R + 1), y + Math.abs(ny) * (R + 1), -9);
    x += Math.cos(a); y += Math.sin(a); a += Math.sin(k * 0.13 + bend * 5) * 0.055 + bend * 0.012; if (fork && k > 8 && k % Math.floor(len / (fork + 1)) === 0) root(x, y, a + (bend > 0 ? -0.75 : 0.75), R * 0.6, len * 0.36, -bend, 0); } };
  L.door(C, { stone: 0x43473f, stoneLight: 0x585d51, stoneDark: 0x2a2e27 });
  root(14, -4, 1.45, 6, 92, 0.25, 3); root(117, -4, 1.65, 6.5, 100, -0.3, 3); root(41, -3, 1.9, 3.2, 62, 0.35, 2); root(93, -3, 1.2, 3, 58, -0.4, 2);
  root(-3, 128, 0.75, 3.6, 34, 0.6, 1); root(133, 150, 2.4, 3.6, 36, -0.6, 1); root(-3, 206, 0.2, 3, 34, 0.6, 1); root(133, 226, 2.9, 3, 34, -0.7, 1);
  const cap = ['..eddc..', '.edYddc.', 'eddddYcb', '.cbbbbb.', '...xX...', '...xX...', '..xxX...'], tiny = ['.ed..', 'edYc.', '.xb..', '.x...'], M = { e: 0x8fb8a0, d: 0x6a9a86, c: 0x4f7c6d, b: 0x3a5c52, Y: 0xc4dcc0, x: 0x7d8270, X: 0x9a9f88 };
  for (const [s, x, y, f] of [[cap, 33, 65, 0], [tiny, 42, 70, 0], [cap, 90, 67, 1], [cap, 2, 95, 0], [tiny, 11, 99, 0], [cap, 119, 128, 1], [tiny, 114, 133, 0], [cap, 4, 176, 1], [tiny, 121, 200, 0], [tiny, 13, 180, 1]]) { C.glow(x + (s === cap ? 4 : 2), y + 2, s === cap ? 13 : 7, 0x6fae90, 0.16); C.stamp(s, x, y, M, { flip: !!f }); }
  C.glow(24, 34, 12, 0x6fae90, 0.12); C.glow(106, 34, 12, 0x6fae90, 0.12); C.stamp(cap, 21, 30, M, wallProp); C.stamp(cap, 102, 32, M, { shadow: 0, flip: true });
  done(C, 'roots');
}

// ---- D. SUNKEN CASTLE: clean old stone, windows that look out on nothing but earth
{
  const C = room(58, '0x272c38', { wall: { stone: hex([0x3a3d44, 0x35383f, 0x40434a, 0x31343a]), mortar: '0x17191d', brickH: 8, brickW: [13, 19], darkShare: 0.06, cracks: 9, vines: 5, mossBase: 14 }, pillars: { light: '0x777b85', mid: '0x575b65', dark: '0x33363e' },
    floor: { stone: hex([0x3b3e46, 0x3b3e46, 0x363940]), cell: 22, gap: '0x191b20', grassTufts: 6, seamTufts: 6, mossSpecks: 14, dirtPatches: 2, cracks: 26, sunkenShare: 0.05 }, decor: { puddles: 2, mossPatches: 2, bones: 0, skulls: 0 } });
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const i = Math.floor((x + 1) / 22), j = Math.floor((y - WALL + 1) / 22); if ((i + j) % 2) C.lit(x, y, -9); } // two tones of stone, like a hall
  for (const cx of [43, 87]) { // tall windows, packed with earth from outside; one has let some in
    for (let y = 15; y < 50; y++) for (let i = -8; i <= 8; i++) { const top = 23 - Math.sqrt(Math.max(0, 64 - i * i)); if (y < top) continue; const rim = Math.abs(i) > 6 || y - 2 < top;
      const e = Math.sin(y * 0.55 + i * 0.3) + Math.sin(y * 0.21 + cx); C.set(cx + i, y, rim ? (i < 0 ? 0x686c77 : 0x4d515b) : shade(e > 0.8 ? 0x3e3328 : e < -0.8 ? 0x2a221b : 0x342a21, C.rnd() < 0.12 ? 9 : 0)); }
    for (const i of [-3, 3]) for (let y = 18; y < 49; y++) { C.set(cx + i, y, 0x4e5059); C.set(cx + i + 1, y, 0x25262b); }
    for (let i = -10; i <= 10; i++) { C.set(cx + i, 49, 0x7c808b); C.set(cx + i, 50, 0x5b5f69); C.set(cx + i, 51, 0x3b3e46); C.lit(cx + i, 52, -8); }
  }
  for (let k = 0; k < 70; k++) { const x = 87 + Math.round((C.rnd() + C.rnd() - 1) * 9), y = 52 + C.int(0, 17); if (Math.abs(x - 87) < (y - 46) * 0.42) C.set(x, y, C.pick([0x3e3328, 0x342a21, 0x483b2e])); }
  L.door(C, { stone: 0x50545e, stoneLight: 0x6b6f7a, stoneDark: 0x33363e }); L.torches(C);
  const flag = ['yyYyyYyyYy', 'RqRRqRRqRr', 'RqRRRRRqRr', 'RqRyyRRqRs', 'RqyYyyRqRr', 'RRyyyyRRRs', 'RqRyyRRqRr', 'RqRRRRRqRr', 'RqRqRRRqRs', 'RrRqRRrqR.', 'RrRqR.rqR.', '.sRqR..Rr.', '..RrR..R..', '...r...r..'], Q = { y: 0x6b5a38, Y: 0x8a744a, R: 0x59323a, q: 0x67404a, r: 0x482a32, s: 0x3a232a };
  C.stamp(flag, 1, 22, Q, wallProp); C.stamp(flag, 119, 22, Q, { shadow: 0, flip: true });
  // empty armour that still stands guard, a fallen chandelier, a toppled bench
  const armour = ['....eed....', '...edddc...', '...eaaac...', '...edddb...', '....dcb....', '.eeddddccb.', 'eddeddddccb', 'edcedddcbcb', 'dcbeddccbcb', 'dcb.dccb.cb', 'ec..yyyy.cb', '...eddccb..', '...edcdcb..', '...ed.dcb..', '...dc.dcb..', '...dc.ccb..', '..edc.dccb.'], A = { e: 0x7f848f, d: 0x666a75, c: 0x4e525c, b: 0x3a3d45, a: 0x1f2126, y: 0x8a744a };
  C.stamp(armour, 13, 60, A); C.stamp(armour, 106, 60, A, F); C.stamp(armour, 1, 128, A); C.stamp(armour, 118, 160, A, F);
  const lamp = ['.....i..i......', 'x...i.ii.i...x.', 'xi.i.iiii.i.ix.', '.iiyyyyyyyyii..', 'xiy..i..i..yix.', 'iyy..iiii..yyi.', '.iyyyyyyyyyyi..', '..xi..xi..xi...', '..x...x...x....'], Z = { i: 0x55524d, y: 0x7d6a45, x: 0xa49c8a };
  C.stamp(lamp, 114, 98, Z); C.stamp(['WLLLLLLLLLLw', 'LWWLWWWLWWWw', 'wwwwwwwwwwww', '.wW......Ww.', '.wW......Ww.', '.ww......ww.'], 2, 192, { L: 0x73553a, W: 0x5f452d, w: 0x3f2c1e });
  done(C, 'castle');
}
