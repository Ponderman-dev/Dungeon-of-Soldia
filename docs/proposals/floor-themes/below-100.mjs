// THE WAY TO THE OTHER BOSSES BELOW 100 (samples): 35-39 Brood Mother, 55-59 Frost Warden, 75-79 Rask & Vesh, 95-99 Morthul. Like Grukk's (the picked one):
// today's room, a few more props on every floor, along the wall and at the far edges only. Same data shape as floorThemes.json, drawn by the game's own code (`buildUp`).
// Run: node docs/proposals/floor-themes/below-100.mjs <out folder> [--json file]   -> floor-35..39, 55..59, 75..79, 95..99 .png
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
const hex = (o) => Object.fromEntries(Object.entries(o).map(([k, c]) => [k, '0x' + c.toString(16).padStart(6, '0')]));
const grid = (w, h) => { const g = Array.from({ length: h }, () => Array(w).fill('.')); g.set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; }; g.rows = () => g.map((r) => r.join('')); return g; };
const seeded = (a) => () => { a = (a * 1103515245 + 12345) >>> 0; return a / 4294967296; };

// a spider web in a corner: threads out of the corner, sagging rings between them
function web(w, h, spokes, rings, seed) {
  const g = grid(w, h), rnd = seeded(seed), dir = spokes.map((d) => (d * Math.PI) / 180), len = dir.map((a) => Math.min(w / Math.max(0.02, Math.cos(a)), h / Math.max(0.02, Math.sin(a))) * (0.86 + rnd() * 0.14));
  rings.forEach((t) => { for (let i = 0; i + 1 < dir.length; i++) { const p = [dir[i], dir[i + 1]].map((a, k) => [Math.cos(a) * len[i + k] * t, Math.sin(a) * len[i + k] * t]), n = 40; if (rnd() < 0.08) continue;
    for (let k = 0; k <= n; k++) { const u = k / n, sag = 1 - 0.17 * Math.sin(u * Math.PI); g.set((p[0][0] * (1 - u) + p[1][0] * u) * sag, (p[0][1] * (1 - u) + p[1][1] * u) * sag, 'v'); } } });
  dir.forEach((a, i) => { for (let d = 0; d < len[i]; d += 0.5) g.set(Math.cos(a) * d, Math.sin(a) * d, d < len[i] * 0.5 ? 'W' : 'w'); });
  return g.rows();
}
// a loose web flat on the floor or across a wall: threads out of the middle
function round(w, h, n, rings, seed) {
  const g = grid(w, h), rnd = seeded(seed), cx = w / 2, cy = h / 2, at = Array.from({ length: n }, (_, i) => [((i + rnd() * 0.5) / n) * Math.PI * 2, 0.8 + rnd() * 0.2]), pt = (i, t) => { const [a, r] = at[i % n]; return [cx + Math.cos(a) * cx * r * t, cy + Math.sin(a) * cy * r * t]; };
  rings.forEach((t) => at.forEach((_, i) => { const [a, b] = [pt(i, t), pt(i + 1, t)]; for (let k = 0; k <= 30; k++) { const u = k / 30, s = 0.14 * Math.sin(u * Math.PI), x = a[0] * (1 - u) + b[0] * u, y = a[1] * (1 - u) + b[1] * u; g.set(x + (cx - x) * s, y + (cy - y) * s, 'v'); } }));
  at.forEach((_, i) => { for (let t = 0; t < 1; t += 0.02) g.set(...pt(i, t), t < 0.45 ? 'W' : 'w'); });
  return g.rows();
}
// snow blown against a wall (up) or lying at a room's edge: a soft wavy heap, lit on top
function snow(w, h, seed) {
  const g = grid(w, h), rnd = seeded(seed), a = rnd() * 6, b = rnd() * 6;
  for (let x = 0; x < w; x++) { const u = x / (w - 1), hill = Math.max(0, 1 - Math.abs(u * 2 - 1) ** 2.6) * (0.78 + 0.16 * Math.sin(x * 0.4 + a) + 0.06 * Math.sin(x * 0.9 + b)), top = Math.round(h - 2 - hill * (h - 2)), foot = h - 1 - (u < 0.12 || u > 0.88 ? 1 : Math.sin(x * 0.5 + b) > 0.4 ? 1 : 0);
    for (let y = top; y <= foot; y++) g.set(x, y, y === top || (y === top + 1 && Math.sin(x * 0.6 + a) > 0.2) ? 'S' : y >= foot || (y > h * 0.55 && Math.sin(x * 0.7 + y + b) > 0.35) ? 'q' : 's'); }
  return g.rows();
}
// a patch of ice on the floor, only inside its own wobbling edge
function ice(w, h, seed) {
  const g = grid(w, h), rnd = seeded(seed), a = rnd() * 6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = Math.atan2(y - h / 2, x - w / 2), d = Math.hypot((x + 0.5 - w / 2) / (w / 2), (y + 0.5 - h / 2) / (h / 2)) / (0.86 + 0.09 * Math.sin(t * 3 + a) + 0.05 * Math.sin(t * 7)); if (d < 1) g.set(x, y, d > 0.86 ? 'k' : (x + y * 2) % 13 < 2 && d < 0.7 ? 'l' : 'm'); }
  return g.rows();
}
const snowSmall = snow(15, 7, 5);
// a rope sagging between two nails, with something hanging from it every few pixels
function rope(w, sag, every, thing) { const g = grid(w, sag + thing.length + 2), y = (x) => sag * (1 - ((x / (w - 1)) * 2 - 1) ** 2); for (let x = 0; x < w; x++) g.set(x, y(x), x % 3 ? 'n' : 'b'); for (let x = every; x < w - 3; x += every) thing.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && g.set(x + i - 2, y(x) + 1 + j, c))); return g.rows(); }

export { hex, grid, seeded, web, round, snow };
export const THEMES = {
  brood: {
    from: 35, name: 'brood', tint: '0x1d1730', seeds: [51, 72, 95, 133, 164, 188],
    palette: hex({ W: 0x8d8a92, w: 0x6b6872, v: 0x55525d, c: 0x928d8b, C: 0xa8a39d, d: 0x716c6e, D: 0x625d62, e: 0xa196a5, E: 0xb9afb6, f: 0x7f7287, g: 0x61556c, r: 0x8e3a5c, R: 0xa9506a, p: 0x4b3568, P: 0x64498a, q: 0x382850, y: 0xc9b45c, b: 0xb3a688, B: 0x91856a, n: 0x6a5f4c, i: 0x55585c, I: 0x74777b, k: 0x2b2830 }),
    sprites: {
      webBig: web(30, 32, [3, 24, 45, 66, 87], [0.24, 0.42, 0.62, 0.84], 3), webSmall: web(20, 20, [5, 32, 58, 85], [0.32, 0.58, 0.86], 9), floorWeb: round(27, 19, 9, [0.3, 0.58, 0.86], 4), floorWebS: round(20, 14, 8, [0.38, 0.76], 12),
      cocoon: ['....w....', '....W....', '....w....', '....w....', '....W....', '....w....', '...CcC...', '..CcddC..', '.CccDccd.', '.cCdccDd.', 'CcccCcddD', 'cDcCccdcD', 'cccDcddcD', 'CccccDccD', '.ccDcccdD', '.cCccddD.', '.cdccDcD.', '..ccdcdD.', '..dcDcD..', '...cddD..', '...dcD...', '....D....'],
      cocoonArm: ['...w...', '...W...', '...w...', '..CcC..', '.CcddD.', 'CcDccdD', 'cccCdcD', 'cDccddD', 'CccDcdD', 'cccccD.', '.cDcdD.', '.ccddb.', '..cD.bB', '...D.bn'],
      eggs: ['......eEe.......', '.....eEEEf......', '....eErEefg.....', '.eEeeEeRreg.....', 'eEEEefeerfgeEe..', 'ErEeefeefgeEEEf.', 'EeRrefgggfErEefg', 'eEerefgeEeEeRrfg', 'feeefgeEEEfeerfg', '.ffggeErEeefffg.', 'v.gg.eEeRrefgg.v', '..v.vfeeerfg.v..', '....v.fffgg.v...'],
      egg: ['..eEe..', '.eEEEf.', '.ErEefg', 'eEeRreg', 'eEeerfg', 'feeeffg', '.fffgg.', 'v.v.v.v'],
      spiderling: ['.q..q..q..q', 'q.q.pPp.q.q', 'q..pPPpp..q', '.qqpryrpqq.', '.q.qpppq.q.', 'q..q.q.q..q', 'q..q...q..q'],
      bones: ['.bbb.......', 'bBBBb...bb.', 'bqBqB..b.B.', '.BbB.vbBn..', '.b.Bv.bBvv.', 'vv.vbbB..v.', '.vbBn.v....'],
    },
    // (+20% detail, user)
    more: {
      thread: ['w', 'w', 'v', 'w', 'w', 'v', 'w', 'w', 'v', 'w'], hangSpider: ['.....w.....', '.....w.....', '.....v.....', '.....w.....', '.....w.....', '.q..q.q..q.', 'q.q.pPp.q.q', 'q..pPrPp..q', '.q.pPPpp.q.', 'q.qqpyyqq.q', 'q..q.p.q..q', '.q.q...q.q.'],
      shell: ['.e..e...', 'eE.eEf..', 'fEeEEfg.', 'gfqqqfg.', '.gfffg.E', '..ggg.ef'], helmet: ['..iIIi...', '.iIwIIi..', '.IIIwIiv.', '.ikkkkiw.', 'viIkkIiv.', '.wiiwii.v', 'v.vv.vv..'],
      strands: ['w..........v.....', '.w..v....vv...w..', '..wwwvvvw...ww...', 'v....ww..www.....', '.vvww..v....vw...', '.....v...........'], pillarWeb: ['w..........w', '.w.v.....vw.', '..wwvvvvww..', '.v.w....w.v.', 'w..vwvvw...w', '.w...ww..vw.', '..wvvwwvvw..', '...w....w...'],
    },
    wall: [[1, 'webSmall', 0, 7], [2, 'hangSpider', 60, 16], [1, 'thread', 46, 6], [3, 'thread', 56, 6], [4, 'thread', 73, 6], [3, 'pillarWeb', 18, 44], [4, 'pillarWeb', 100, 46], [3, 'webBig', 0, 5], [2, 'webBig', 100, 5, true], [2, 'cocoon', 37, 6], [4, 'cocoon', 78, 6], [3, 'cocoonArm', 90, 10], [5, 'cocoonArm', 47, 16]],
    glows: [[4, 8, 150, 13, '0x8e3a5c', 0.1], [5, 121, 176, 13, '0x8e3a5c', 0.1]],
    props: [[1, 'floorWebS', -5, 150], [3, 'floorWeb', -8, 142], [2, 'floorWebS', 113, 170], [4, 'floorWeb', 110, 168], [5, 'floorWeb', -10, 208], [3, 'eggs', 27, 61], [5, 'eggs', 97, 60, true], [1, 'spiderling', 83, 70], [2, 'egg', 15, 68], [3, 'egg', 108, 69], [4, 'eggs', 0, 144], [5, 'eggs', 114, 169, true], [2, 'bones', 1, 107], [4, 'bones', 118, 116, true], [3, 'spiderling', 118, 143], [5, 'spiderling', 2, 178], [5, 'egg', 2, 212], [1, 'strands', 32, 68], [2, 'strands', 96, 69, true], [3, 'shell', 22, 75], [4, 'shell', 119, 192], [5, 'shell', 89, 74], [3, 'helmet', 118, 217], [4, 'helmet', 1, 127], [5, 'strands', 0, 196]],
  },
  frost: {
    from: 55, name: 'frost', tint: '0x172338', seeds: [59, 78, 97, 131, 166, 189],
    palette: hex({ S: 0xb4c2cb, s: 0x92a4b1, q: 0x70838f, i: 0x7fa6b8, I: 0xa9cad4, j: 0x5a8199, J: 0x436479, k: 0x4d6675, m: 0x3e5564, l: 0x6e8d9b, f: 0x8a7a68, F: 0x6e5f52, a: 0x596a78, A: 0x7b8d99, c: 0x3f4f5e, r: 0x6b4650, w: 0x4d4038, W: 0x64544a }),
    sprites: {
      icicles: ['SsSSsSsSSsSSsSsSSsSSsSs', 'iIiIjiIiiIjiIiIiijIiIji', '.I.ij.IjiI.iI.j.Iij.I..', '.i.i..iji..jI...iI..i..', '.i....Ij...iI...ij..j..', '.j....i....ij...I......', '......i.....i...i......', '......j.....i...j......', '............j..........'],
      iciclesLong: ['SsSsSSsSSsSsSSsSsSsSSsSSsSs', 'iIijiIiIijIiIiIjiIiiIjIiIij', '.Ii.iIj.I.ijI.iIj.iI.Ij.iI.', '.ij.iI..i..iI.iIj.ij.i..ij.', '..i.ij..i..ij..Ij.i..j...i.', '..j.iI..j..iI..ij.i......j.', '....ij......i..I...........', '.....i......i..i...........', '.....i......j..i...........', '.....j.........j...........'],
      drift: snow(27, 9, 3), driftBig: snow(34, 13, 8), driftSmall: snowSmall, driftLow: snow(20, 8, 11),
      ice: ice(25, 13, 2), iceSmall: ice(17, 9, 6),
      crystal: ['.....I......', '....IIi.....', '....Iij.....', '...IIij..I..', '...Iiij.IIi.', 'I..IiijJIij.', 'Ii.IiijJIij.', 'IijIiiJIIij.', 'IiiIiijIiijJ', '.IijIijIiijJ', '.IiiIijIijJ.', '.sIijiJIijJs', 'sSsjJjjJjssq', '.qsSssSssqq.'],
      crystalSmall: ['...I...', '..IIi..', '..Iij.I', 'I.IijIi', 'IiIijij', 'IijiJij', '.IijijJ', 'sSsjssq', '.qssqq.'],
      frozen: ['.....IIIIi......', '...IIIiiiiji....', '..IIiiaAaiijj...', '..IiiaAAAaiij...', '.IIiicAcAciijj..', '.IiiiaAAaaiiij..', '.IiiaaacaaaiijJ.', 'IIiAAraaarAaiij.', 'IiiAaraaarcaiijJ', 'IiiaaarrraacIijJ', 'IiiacaaaaacaiijJ', 'IiIiaacccaaiiijJ', '.IiiiaaAaaiiIijJ', '.IiiiaacaaiiiijJ', '.IiiiaA.aAiiijJ.', 'sIiiiaa.aaiiijJs', 'sSsijccjccijjssq', '.sSSssSsssSssqq.', '..qqsssqqssqq...'].map((r) => r.replace(/(?<=[a-zA-Z])\.(?=[a-zA-Z])/g, 'j')),
    },
    more: {
      ledge: ['.SsSSs..SsS.', 'SsssssSssssS', 'i.q.iq.i.q.i', 'j...i..j...j'],
      shield: ['..AAAa...', '.AaIaaA..', 'AaIIiaaA.', 'AaiJiaaAS', '.aaiaaaSs', 'S.aaaaSss', 'sSsaaSssq', '.qsssqqq.'], steps: ['.q.......', 'qq....q..', '.....qq..', '.q.......', 'qq....q..', '.....qq..', '.q.......', 'qq....q..', '.....qq..'],
      shards: ['....I....', 'I..Ii..i.', 'ij.ij.Iij', '.....j..j'], doorIce: ['....SssSSsS....', '..SsiIijIiisS..', '.Ssi.I...i.isS.', 'Ssi..j...j..isS', 'si..........jis', 'i.............i', 'j.............j'],
    },
    wall: [[2, 'ledge', 18, 55], [3, 'ledge', 100, 55], [4, 'ledge', 0, 54], [5, 'ledge', 118, 54], [3, 'doorIce', 58, 36], [1, 'icicles', 30, 58 - 45], [2, 'icicles', 78, 13, true], [3, 'iciclesLong', 30, 13], [4, 'iciclesLong', 76, 13, true], [4, 'icicles', 0, 5], [5, 'icicles', 107, 5, true]],
    glows: [[4, 8, 154, 12, '0x7fa6b8', 0.1], [5, 122, 178, 12, '0x7fa6b8', 0.1]],
    props: [[2, 'ice', -8, 118], [4, 'ice', 113, 140], [3, 'iceSmall', 119, 206], [5, 'ice', -9, 196], [1, 'driftSmall', 13, 65], [2, 'drift', 24, 62], [3, 'driftLow', 84, 64], [4, 'driftBig', 0, 60], [5, 'driftBig', 97, 60], [3, 'frozen', 31, 54], [5, 'frozen', 85, 55, true], [2, 'crystalSmall', 111, 64], [4, 'crystal', 110, 58], [5, 'crystal', 14, 60, true], [1, 'driftSmall', 0, 163], [3, 'driftLow', -3, 162], [2, 'driftSmall', 115, 184], [4, 'driftLow', 115, 182], [3, 'crystalSmall', 0, 152], [4, 'crystal', 0, 147], [5, 'crystal', 118, 171, true], [5, 'driftLow', -4, 226], [1, 'shards', 118, 118], [2, 'steps', 26, 78], [3, 'steps', 96, 79, true], [3, 'shield', 1, 208], [4, 'shards', 44, 73], [5, 'shield', 120, 126], [4, 'shards', 2, 180]],
  },
  bandits: {
    from: 75, name: 'bandits', tint: '0x2a1a30', seeds: [57, 74, 99, 137, 161, 185],
    palette: hex({ w: 0x3f2a1c, W: 0x573a26, L: 0x6e4c30, H: 0x86623f, i: 0x4a4844, I: 0x69665f, J: 0x8b877c, g: 0x7f602b, G: 0xa27d38, Y: 0xc09d52, r: 0x6d2a28, R: 0x86393a, s: 0x521f22, p: 0x4a3566, P: 0x5f477f, q: 0x372849, t: 0x8f7f60, T: 0xa69672, u: 0x776a4f, k: 0x35302e, K: 0x4c4643, b: 0x7b6347, B: 0x937857, n: 0x5b4835, o: 0xc9682c, y: 0xe6a840, c: 0x8c6a55 }),
    sprites: {
      poster: ['tTTtTTTTTt', 'TuuTuuTuuT', 'TTTTTTTTTt', 'TTkkkkkkTt', 'TkkkkkkkkT', 'TkcKcckckT', 'TkkkkkkkkT', 'TTkkkkkkTt', 'TTKkkkkKTt', 'TTTTTTTTTt', 'TuGGuGuGuT', 'tTTTTTTT.t', '.tTtTTtt..'],
      posterOld: ['TTtTTTTt.', 'TuuTuuTTt', 'TTTTTTTTt', 'TTKKKKTTt', 'TKkcckKTt', 'TKKkkKKTt', 'TTKKKKTT.', 'TTTTTTt..', 'TuGuGTt..', '.tTTt....'],
      flag: ['LLLLLLLLLLLLLLLL', 'w.rRRRRRRRRRRr.w', '..rRRRRRRRRRRs..', '..rRRRRRRRRRRs..', '..rRTTRRRRTTRs..', '..rTTTTTTTTTTr..', '..rTTkkTTkkTTr..', '..rTTTkTTkTTTs..', '..rRTTTTTTTTRs..', '..rRRTTRRTTRRs..', '..rRRRRRRRRRRr..', '..srRRRRRRRRrr..', '..rrRRRsRRRRRs..', '..s.rRRs.rRRrs..', '....rrs...rrs...', '.....s.....s....'],
      flagP: ['LLLLLLLLLLLLLLLL', 'w.pPPPPPPPPPPp.w', '..pPPPPPPPPPPq..', '..pPPPPPPPPPPq..', '..pPTTPPPPTTPq..', '..pTTTTTTTTTTp..', '..pTTkkTTkkTTp..', '..pTTTkTTkTTTq..', '..pPTTTTTTTTPq..', '..pPPTTPPTTPPq..', '..pPPPPPPPPPPp..', '..qpPPPPPPPPpp..', '..ppPPPqPPPPPq..', '..q.pPPq.pPPpq..', '....ppq...ppq...', '.....q.....q....'],
      chest: ['...wLLLLLLLLLw..', '..LHHgHHHHgHHLw.', '..LHLgLHLLgLHLw.', '.wLLWGWWWWGWWLWw', '.wwwwgwwwwgwwwww', '.wYGYYGYGYYGYGGw', 'wGYYGYYYGYYGYYgW', 'WLLLgLLGGLLgLLWw', 'WHLLGHLGkLHGLLWw', 'WLLHgLLggLLgHLWw', 'WLLLGLLLLHLGLLWw', 'wWWWgWWWWWWgWWww', '.wwwwwwwwwwwwww.'],
      sack: ['...nBn...', '...bBb...', '..rRRrs..', '..bBBbn..', '.bBBbbbn.', 'bBBBbbbbn', 'bBBGGGbbn', 'bBbGbbbbn', 'bBbGGGbnn', 'bbbbbGbnn', 'nbbGGGbn.', '.nbbbnnn.'],
      coins: ['.....Yg.....', '...gYGYg....', '..YGgYGGg...', '.gYYGYgYGg.g', 'YGgGYYGGgYg.', '.gggGgggGgg.'],
      keg: ['...iIJJIi...', '..LLHLHLLw..', '.LHLHHLLLWw.', '.iIJJJIIIii.', '.LHLHHLWLWw.', 'WLHLkkkLLWww', 'WLHkkkkkLWww', 'WLHLkykLLWww', 'WLHLHkLLLWww', '.LHLHHLWLWw.', '.iIJJJIIIii.', '.WLLHLLLWWw.', '..wWWWWWww..'],
      fire: ['.....y.....', '....oy.o...', '..o.yyo....', '..ooyyyo...', '...oyYyoo..', '..oyYYyoo..', '..ooyyyo...', '.WLooyoWLw.', 'wWwLLwLWwWw', '.KkwWWwwkK.', '..kKkkKkk..'],
      bedroll: ['.pPPPp..........', 'pPqpPPpPPpPPpPp.', 'PqPqPPPPPPPPPPPp', 'PqqPpPPpPPPpPPPq', 'pPPppRRppPPpRRpq', 'qpppqrrqpppqrrqq', '.qqq.ss.qqq.ss..'],
      bottle: ['..i....', '..i....', '.iJi...', '.IJi.i.', '.IJi.i.', '.IIiiJi', '.iiiIJi'],
    },
    more: {
      lanterns: rope(42, 5, 9, ['..i..', '.iJi.', '.oyo.', '.yYy.', '.oyo.', '..i..']), map: ['TTTTtTTTTTTt.', 'TuTTTTuuTTTTt', 'TTuuTuTTuTgTt', 'TTTTuTTTTgrgt', 'TuTTTTuTTTgTt', 'TTuuuuTTTTTTt', '.tTTTTtTTTtt.'],
      crate: ['.LHHLLHHHLLHL.', 'WLHLLLHLLLHLLw', 'HwWwwWwwWwwWwn', 'LHWLLWWLLWLLWw', 'HLwWLLWLHWLWwW', 'LHWwWLLWLLwWWw', 'HLWLwWWLLwWLWw', 'LHWLLwwwwLLLWw', 'HwWwwWwwWwwWwn', '.wWWwWWWwWWww.'], mugs: ['.yYy.....', 'LHLLn....', 'LHLW.n.LL', 'WHLWn.LHW', 'WLWw..LLW', '.ww...ww.'],
      cards: ['TTt..tTT.', 'TrT.tTkTt', 'tTTtTTTTt', '..tTkTtt.', 'J...tt.JJ', 'iJ.....iJ'], scatter: ['..Y....g...', 'g....G....Y', '....g..Y...', '.Y.......g.'], boots: ['.bB..bB..', '.bB..bB..', '.bb..bBn.', '.bBBnbbBn', 'nbbbnnnnn'],
    },
    wall: [[2, 'lanterns', 31, 7], [4, 'lanterns', 58, 7], [3, 'map', 59, 27], [1, 'poster', 36, 37], [2, 'posterOld', 83, 36], [4, 'flag', 35, 13], [5, 'flagP', 80, 13], [3, 'poster', 90, 43], [3, 'posterOld', 30, 48]],
    glows: [[3, 7, 155, 15, '0xc9682c', 0.16]],
    props: [[1, 'keg', 98, 59], [2, 'keg', 109, 62], [4, 'keg', 86, 62], [2, 'sack', 28, 61], [3, 'chest', 12, 60], [4, 'sack', 38, 63], [3, 'coins', 26, 70], [1, 'bottle', 2, 116], [3, 'fire', 1, 147], [2, 'bedroll', -1, 170], [5, 'bedroll', -2, 128], [3, 'sack', 120, 132], [4, 'coins', 118, 143], [1, 'coins', 120, 172], [4, 'chest', 115, 164, true], [5, 'keg', 119, 196], [5, 'coins', 1, 205], [5, 'coins', 40, 73], [2, 'crate', 0, 62], [4, 'crate', 117, 62, true], [1, 'scatter', 112, 178], [2, 'mugs', 119, 120], [3, 'cards', 16, 161], [4, 'boots', 14, 176], [3, 'scatter', 30, 78], [4, 'mugs', 1, 221], [5, 'scatter', 110, 182], [5, 'cards', 107, 78]],
  },
  morthul: {
    from: 95, name: 'morthul', tint: '0x1d1730', seeds: [53, 76, 91, 139, 163, 187],
    palette: hex({ b: 0xb3a688, B: 0xc6ba9b, d: 0x8d8167, n: 0x6a5f4c, k: 0x2c2723, g: 0x4f8a45, G: 0x74b35a, l: 0xa6d480, h: 0x356338, p: 0x44305f, P: 0x5a4179, q: 0x31233f, Y: 0xa98842, y: 0x80642f, r: 0x5a2230, i: 0x4a4844, I: 0x69665f, j: 0x35332f }),
    sprites: {
      skull: ['..bBBb..', '.bBBBBb.', 'bBBBBBbd', 'bkkBkkbd', 'bkkbkkdd', '.bbkbdd.', '.dbbbdn.', '..kdkd..'],
      pile: ['.......bBBb.........', '......bBBBBb........', '......BkBkBd........', '...bBb.bkbd.bBBb....', '..bBBBbdbdnbBBBBb...', '..BkBkBdbbdBkBkBd.b.', 'b..bkbdnBbdnbkbdnbB.', 'Bb.dbdnbBBbndbdndbd.', '.dbBbnbbndbBbddnBbn.', 'bBdndbBdbbdnnbBbdndb', '.nndnnddnnddnndnndn.'],
      pileSmall: ['....bBBb....', '...bBBBBb...', '...BkBkBd...', '.b..bkbd.bB.', 'bBbbdbdnbBd.', '.dbBbdnbBdnb', '..nndnndnnn.'],
      ribs: ['............bBb.', '.........bBBddn.', '.......bBBdn....', '.....bBBdn...bB.', '....bBBdn..bBBdn', '...bBBd..bBBdn..', '..bBBd..bBBd....', '..bBdn.bBBd...bB', '.bBBd..bBdn.bBBd', '.bBd..bBBd.bBBdn', '.bBd..bBdn.bBdn.', '.BBdnbBBdnbBBd..', 'bBBBbdBBbdnBBdnb', 'dbBdbbdbBbdbdbdn', '.ndnnnndnnnnnnn.'],
      hand: ['b..b.....', 'B..B.b...', 'd.bd.B..b', 'b.Bb.d.bB', 'Bbdbbb.Bd', 'dBBbBdbd.', '.dBBBbd..', '..dbdn...', '..bBd....', '..bBn....', '.kbdnk...', 'kjkkkjk..'],
      crystal: ['......l.....', '.....lG.....', '.....lGg....', '....lGGg....', '....lGGgh...', '.l..lGGgh...', '.lG.lGGgh.l.', '.lGglGGghlGh', '..GglGgghGgh', 'b.lGgGghhGhb', 'Bb.GggghGhbd', '.BbbGghhbbd.', '..ndbbbbdn..'],
      brazier: ['....l......', '...lG..g...', '..g.Gl.....', '..gGlllg...', '...GllGg...', '..gGlGGg...', 'iIIgGGgIIij', '.iIIIIIIij.', '..iiIIiij..', '....iij....', '....iIj....', '....iIj....', '...iIIij...', '..iIiiiij..'],
      banner: ['IIIIIIIIIIIIIIII', 'i.YPPPPPPPPPPY.i', '..YPPPPPPPPPPy..', '..YPPPbBBbPPPY..', '..YPPbBBBBbPPy..', '..YPPBkBBkBpPY..', '..YPPbkbbkbpPy..', '..yPPPbkkbPpqY..', '..YpPPbdbdPppy..', '..yPPPPPPPPpqy..', '..YpPgPPPPgppY..', '..yPPPggggPpqy..', '..YpPPPPPPpppy..', '..yqPPpqPPPpq...', '...qPpq.qPPq....', '....qq...pq.....', '..........q.....'],
      candles: ['.....l......', '....lG......', '.l..gG...l..', 'lG..BB..lG..', 'gG..Bb..gG..', 'BB..Bb..BB..', 'Bb.BBbb.Bb..', 'BbBBbbbbBbb.', 'bbbbdbbdbbbd', '.ddnddddnddn'],
    },
    more: {
      niche: ['...jjjjj...', '..jkkkkkj..', '.jkbBBbkkj.', '.jbBBBBbkj.', '.jBkBkBdkj.', '.jbkbkbdkj.', '.jkbdbdkkj.', '.jkdkdkkkj.', 'IIIIIIIIIIi', '.iijiijiij.'], rune: ['..g.g..', '.g.h.g.', 'g..G..g', '.h.G.h.', '..gGg..', 'h..h..h', '.g...g.'],
      wallCandles: ['..l.....l..', '.lG..l..Gl.', '..b.lG..b..', '..B..b..B..', '.bBb.B.bBb.', 'IIIIIIIIIIi', '.ijjbjjbij.', '....b..d...', '....d......'], litter: ['..b......B..', '.bBb..n.bd..', '...bBn.bd...', 'd.....b....B', '.dbB....bBd.'],
      grave: ['.....IIii....', '...IIIiiij...', '..IIijiiiij..', '..IiiijjiIj..', '..Iijiiijij..', '..IiiIiiiij..', '..iijiijiij..', '.kIiiiijiijk.', 'kjkkjkkkjkkjk', '.kkjkkjkkkjk.'], chain: ['I', 'i', 'j', 'I', 'i', 'j', 'I', 'i', 'j', 'I', 'i', 'j', 'I', 'i', 'b', 'B', 'd'],
    },
    wall: [[1, 'niche', 35, 40], [2, 'niche', 84, 40], [2, 'rune', 40, 29], [3, 'rune', 85, 30], [3, 'chain', 32, 6], [4, 'chain', 98, 6], [5, 'chain', 54, 6], [4, 'wallCandles', 60, 27], [3, 'banner', 35, 13], [4, 'banner', 80, 13]],
    glows: [[2, 34, 60, 13, '0x4f8a45', 0.12], [3, 95, 60, 13, '0x4f8a45', 0.12], [4, 7, 152, 14, '0x4f8a45', 0.14], [5, 122, 173, 14, '0x4f8a45', 0.14], [1, 7, 113, 8, '0x4f8a45', 0.07]],
    props: [[2, 'brazier', 29, 57], [3, 'brazier', 90, 57], [1, 'pileSmall', 12, 65], [3, 'pile', 7, 62], [2, 'pileSmall', 108, 65], [4, 'pile', 103, 62, true], [5, 'pileSmall', 39, 68], [5, 'skull', 83, 67], [1, 'candles', 1, 108], [2, 'hand', 120, 132], [3, 'hand', 1, 178], [4, 'crystal', 1, 145], [3, 'ribs', 116, 100, true], [5, 'ribs', -2, 122], [5, 'crystal', 117, 166], [1, 'skull', 120, 187], [4, 'pileSmall', 117, 208], [5, 'hand', 2, 206], [4, 'candles', 117, 147], [1, 'litter', 22, 74], [2, 'litter', 94, 76, true], [3, 'grave', 0, 214], [4, 'litter', 2, 166], [2, 'grave', 117, 220], [5, 'litter', 111, 184]],
  },
};
const FOES = {
  35: [['spider', 44, 118], ['boneRat', 86, 122]], 36: [['spider', 44, 116], ['beetle', 88, 120]], 37: [['spider', 40, 118], ['spider', 90, 118]], 38: [['spider', 42, 120], ['bogHag', 66, 112], ['spider', 92, 122]], 39: [['spiderling', 42, 122], ['spider', 66, 112], ['spiderling', 90, 124]],
  55: [['sentinel', 46, 118], ['frostWisp', 86, 120]], 56: [['frostWisp', 44, 116], ['golem', 86, 120]], 57: [['rimeArcher', 44, 118], ['frostWisp', 88, 120]], 58: [['frostWisp', 42, 120], ['rimeArcher', 66, 112], ['frostWisp', 92, 122]], 59: [['rimeArcher', 42, 118], ['ice_knight', 66, 112], ['rimeArcher', 92, 120]],
  75: [['bandit', 46, 118], ['voidEye', 86, 120]], 76: [['bandit', 44, 116], ['hound', 88, 122]], 77: [['bandit', 42, 118], ['bandit', 90, 120]], 78: [['bandit', 42, 120], ['powder_bandit', 66, 112], ['bandit', 92, 122]], 79: [['powder_bandit', 42, 118], ['bandit', 66, 112], ['powder_bandit', 92, 120]],
  95: [['skeletonArcher', 46, 118], ['soulLeech', 88, 120]], 96: [['acolyte', 44, 116], ['boneRat', 88, 122]], 97: [['risen_skeleton', 42, 118], ['acolyte', 88, 120]], 98: [['risen_skeleton', 42, 120], ['skeletonArcher', 66, 112], ['risen_skeleton', 92, 122]], 99: [['risen_skeleton', 40, 122], ['bone_abomination', 66, 114], ['risen_skeleton', 94, 122]],
};
for (const T of Object.values(THEMES)) { Object.assign(T.sprites, T.more); delete T.more; }
if (process.argv[1].endsWith('below-100.mjs') && process.argv[3] === '--json') fs.writeFileSync(process.argv[4], JSON.stringify(THEMES));
if (process.argv[1].endsWith('below-100.mjs')) for (const T of Object.values(THEMES)) {
  for (const l of [T.wall, T.props]) for (const p of l) for (const ch of (T.sprites[p[1]] || (() => { throw new Error(p[1]); })()).join('')) if (ch !== '.' && !T.palette[ch]) throw new Error(`${T.name} ${p[1]}: no colour ${ch}`);
  for (let step = 1; step <= 5; step++) {
    const C = L.canvas(buildUp(T, { step, layout: step - 1 }, L.art, { width: L.W, height: L.H, wallH: L.WALL }).pixels); L.door(C); L.torches(C); L.squad(C, FOES[T.from + step - 1]); L.png(C, `${out}/floor-${T.from + step - 1}.png`);
  }
}
