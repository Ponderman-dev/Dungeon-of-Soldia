// THE ABYSS KRAKEN, ENRAGED = look 1, INK FURY (the user's pick, 2026-12-25), with new hair ('The hair needs works tho'): the old locks
// read as horns, the pink ran along them like neon, the fringe was a helmet. Round 1 = black fading to pink, in
// pointed locks. The fringe is parted in the middle like curtains.
// Usage: node scripts/art/boss-draw/kraken-rage-hair.mjs   -> docs/proposals/art-redraw/kraken/rage-hair.json
import fs from 'node:fs';
import { tube, curve } from './kit.mjs';
import { c, C, paint } from './kraken-looks.mjs';
import { LOOKS, rage } from './kraken-rage.mjs';

// Round 2 (user: 'Make the hair white and not so spiky right now its hard to diffrientiate between tentacles and hair'): WHITE, one soft
// mass of waves with ROUND ends and thin strands; only the mass as a whole has an outline (an octopus arm = its own outline, a point, suckers).
export const WHITE = C({ b: 'f4f2ea', r: '5a6078', m: 'c4cad8', d: '8e96ac' }); // base, outline, strand, deep strand
const at = (path, i, q) => { const [x, y, r] = path[i], [a, b] = path[Math.min(path.length - 1, i + 1)], L = Math.hypot(a - x, b - y) || 1; return `${Math.floor(x - ((b - y) / L) * r * q)},${Math.floor(y + ((a - x) / L) * r * q)}`; };
export function hairMass(cv, locks, H = WHITE, nape = 12) {
  const all = new Map(tube([[52, 41, nape], [52, 50, nape - 1]], [H.m, H.m, H.m])); // behind her head and neck
  for (const pts of locks) {
    const path = curve(pts, 26), n = path.length, cells = tube(pts, [H.b, H.b, H.b]);
    const own = new Map(cells);
    for (const k of cells.keys()) { const [x, y] = k.split(',').map(Number); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !cells.has(`${x + a},${y + b}`))) own.set(k, H.m); } // a soft edge against the next lock
    for (const [q, from, to, col] of [[-0.35, 0.1, 0.8, H.m], [0.3, 0.25, 0.9, H.m], [0.62, 0.3, 0.62, H.d]]) for (let i = Math.floor(n * from); i < n * to; i++) { const k = at(path, i, q); if (own.has(k)) own.set(k, col); }
    for (const [k, v] of own) all.set(k, v);
  }
  // both sides together, then one outline round the whole of it
  for (const [k, v] of [...all]) { const [x, y] = k.split(',').map(Number); if (x < 52) all.set(`${103 - x},${y}`, v); }
  for (const k of [...all.keys()]) { const [x] = k.split(',').map(Number); if (x >= 52 && !all.has(`${103 - x},${k.split(',')[1]}`)) all.delete(k); }
  cv.lay(all, H.r);
}
export const FRONT = ['......oohhhh', '....oohhhhhh', '...ohhhhmhho', '..ohhhmmhhho', '.ohhhmhhhho.', '.ohhmhhhho..', '.ohhmhhho...', '.ohmhhho....', '.ohmhho.....', '.ohmhh......', '.ohmhh......', '.ohmhh......', 'ohhmhh......', 'ohmhhh......', 'ohmhhhg.....', 'ohmhhhg.....', '.ohmhh......', '..ohh.......'];
export const front = (cv, H = WHITE) => paint(cv, FRONT, { o: H.r, h: H.b, m: H.m, g: c('f2b63c') }, 40, 33);
export const MANES = {
  waves: [
    [[46, 38, 6], [38, 43, 5.6], [33, 50, 4.8], [35, 57, 4.2], [30, 63, 3.4], [32, 68, 2.4]],
    [[47, 38, 6], [41, 46, 6], [39, 54, 5], [42, 61, 4.2], [38, 67, 3.2], [40, 71, 2.2]],
  ],
  // THE PICK: A 'but smaller hair' (user): the same soft waves, slimmer, close to her shoulders, ending at the waist
  small: [
    [[46, 39, 5.4], [40, 44, 5], [36, 50, 4.4], [37, 56, 3.8], [34, 61, 2.9], [36, 64, 2]],
    [[47, 40, 5], [43, 47, 5], [42, 54, 4.4], [43, 60, 3.4], [41, 65, 2.2]],
  ],
  floating: [
    [[46, 37, 6], [39, 37, 5.4], [33, 41, 4.8], [27, 39, 4], [22, 43, 3.2], [18, 41, 2.2]],
    [[46, 46, 6], [41, 54, 5.2], [35, 59, 4.4], [30, 57, 3.6], [26, 61, 2.9], [22, 59, 2]],
    [[46, 41, 6], [39, 45, 5.6], [33, 50, 4.8], [27, 48, 4], [22, 52, 3.2], [18, 50, 2.2]],
  ],
  rising: [
    [[46, 48, 6], [39, 52, 5.4], [32, 50, 5], [27, 44, 4.4], [27, 38, 3.6], [31, 35, 2.6]],
    [[46, 43, 6.5], [38, 44, 6.2], [32, 39, 5.6], [31, 32, 4.8], [35, 28, 3.8], [38, 30, 2.8]],
    [[48, 37, 6], [42, 35, 6], [38, 30, 5], [40, 25, 4], [44, 24, 3]],
  ],
};
const ink = LOOKS[0][2];
export const furious = (mane) => rage({ ...ink, mane: (cv) => hairMass(cv, MANES[mane], WHITE, mane === 'small' ? 10 : 12), front });
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const options = [
    ['Smaller', 'Your pick A with smaller hair: the same soft white waves, slimmer and shorter, ending at her waist.', furious('small')],
  ].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/rage-hair.json', import.meta.url), JSON.stringify({ id: 'kraken', note: 'kraken_rage_hair', name: 'Ink Fury: smaller white hair', zoom: 3, peers: [{ name: 'A before', zoom: 3, parts: { body: furious('waves') }, alpha: 1 }], options }, null, 1));
}
