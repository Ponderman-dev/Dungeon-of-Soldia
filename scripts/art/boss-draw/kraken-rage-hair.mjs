// THE ABYSS KRAKEN, ENRAGED = look 1, INK FURY (the user's pick, 2026-12-25), with new hair ('The hair needs works tho'): the old locks
// read as horns, the pink ran along them like neon, the fringe was a helmet. Now: FULL hair from fat overlapping locks, parted in the
// middle like curtains, quiet strands inside, and the pink light only at the tips. Three shapes to pick from.
// Usage: node scripts/art/boss-draw/kraken-rage-hair.mjs   -> docs/proposals/art-redraw/kraken/rage-hair.json
import fs from 'node:fs';
import { tube, curve } from './kit.mjs';
import { c, C, paint } from './kraken-looks.mjs';
import { LOOKS, rage } from './kraken-rage.mjs';

export const INK = C({ b: '2c2238', r: '160f22', m: '5a3a78', q: '8a2f66', p: 'e0559a', t: 'ff8ac8' }); // base, outline, strand, warm, glowing tip
// one lock, left side and mirrored: base colour, two quiet strands, its last part turns pink in two flat steps
export function lock(cv, pts, H = INK) {
  const path = curve(pts, 24), n = path.length, cells = tube(pts, [H.b, H.b, H.b]);
  for (const k of cells.keys()) {
    const [x, y] = k.split(',').map(Number); let best = 0, d = 1e9;
    path.forEach(([a, b], i) => { const q = (a - x - 0.5) ** 2 + (b - y - 0.5) ** 2; if (q < d) { d = q; best = i; } });
    const f = best / n; if (f > 0.66) cells.set(k, H.p); else if (f > 0.4) cells.set(k, H.q);
  }
  for (const side of [-0.3, 0.35]) for (let i = Math.floor(n * 0.12); i < n * (side < 0 ? 0.66 : 0.5); i++) {
    const [x, y, r] = path[i], [a, b] = path[i + 1], L = Math.hypot(a - x, b - y) || 1; if (r < 2.4 && side > 0) continue;
    const k = `${Math.floor(x - ((b - y) / L) * r * side)},${Math.floor(y + ((a - x) / L) * r * side)}`; if (cells.has(k)) cells.set(k, side < 0 ? (i > n * 0.4 ? H.p : H.m) : i > n * 0.4 ? H.b : H.r);
  }
  for (let i = Math.floor(n * 0.7); i < n * 0.86; i++) { const [x, y] = path[i], k = `${Math.floor(x)},${Math.floor(y)}`; if (cells.has(k)) cells.set(k, H.t); }
  cv.lay(cells, H.r, true);
}
export const FRONT = ['......oohhhh', '....oohhhhhh', '...ohhhhmhho', '..ohhhmmhhho', '.ohhhmhhhho.', '.ohhmhhhho..', '.ohhmhhho...', '.ohmhhho....', '.ohmhho.....', '.ohmhh......', '.ohmhh......', '.ohmhh......', 'ohhmhh......', 'ohmhhh......', 'ohmhhhg.....', 'ohmhqqg.....', '.ohqqp......', '..opp.......'];
export const front = (cv, H = INK) => paint(cv, FRONT, { o: H.r, h: H.b, m: H.m, q: H.q, p: H.p, g: c('f2b63c') }, 40, 33);
export const MANES = {
  drift: [
    [[47, 38, 4.8], [40, 39, 4.8], [34, 43, 4], [28, 44, 2.9], [24, 40, 2], [19, 40, 1.2]],
    [[47, 41, 5], [40, 47, 5], [34, 52, 4.2], [28, 53, 3], [24, 49, 2], [19, 50, 1.2]],
    [[47, 45, 5], [42, 54, 4.8], [37, 61, 4], [31, 63, 2.9], [27, 59, 1.9], [23, 61, 1.2]],
  ],
  flame: [
    [[47, 46, 5], [39, 50, 4.8], [31, 48, 4], [26, 42, 2.9], [20, 40, 1.3]],
    [[47, 41, 5], [39, 42, 5], [32, 38, 4.2], [29, 31, 3], [23, 28, 1.3]],
    [[48, 37, 5], [42, 35, 5], [37, 30, 4], [36, 24, 2.8], [31, 20, 1.3]],
  ],
  long: [
    [[47, 39, 4.8], [39, 43, 4.8], [34, 50, 4.2], [31, 57, 3.3], [25, 60, 2.2], [20, 58, 1.2]],
    [[47, 40, 5], [41, 47, 5], [38, 56, 4.8], [37, 64, 4], [32, 69, 2.8], [26, 68, 1.4]],
  ],
};
// the hair behind her head and neck, so no floor shows between the locks
const nape = (cv, H = INK) => cv.lay(tube([[52, 41, 12], [52, 50, 11]], [H.b, H.b, H.b]), H.r);
const ink = LOOKS[0][2];
export const furious = (mane) => rage({ ...ink, mane: (cv) => { nape(cv); MANES[mane].forEach((p) => lock(cv, p)); }, front });
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const options = [
    ['A', 'Drifting ink: wide, full hair that floats out to both sides as if under water, the ends curling up.', furious('drift')],
    ['B', 'Rising flame: all of it streams upwards around her crown, like black fire. The wildest.', furious('flame')],
    ['C', 'Long and heavy: it falls past her hips in thick waves and curls at the ends. The closest to her calm hair, the most elegant.', furious('long')],
  ].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/rage-hair.json', import.meta.url), JSON.stringify({ id: 'kraken', note: 'kraken_rage_hair', name: 'Ink Fury: pick her new hair', zoom: 3, peers: [{ name: 'Hair before', zoom: 3, parts: { body: rage(ink) }, alpha: 1 }], options }, null, 1));
}
