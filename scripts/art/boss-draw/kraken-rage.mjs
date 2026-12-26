// THE ABYSS KRAKEN, ENRAGED (user, 2026-12-25: 'I want a enraged looks like 2nd phase'): three looks to pick from. Same woman, same
// body, same flat style; NEW SHAPES, not only new colours: hair that rises like living arms, one more pair of octopus arms, webbing or gold bands,
// a taller crown, spiked shoulders, burning eyes. Built from the same layers, so her clips (kraken-anims.mjs) can carry the pick.
// Usage: node scripts/art/boss-draw/kraken-rage.mjs   -> docs/proposals/art-redraw/kraken/rage.json
import fs from 'node:fs';
import { canvas, poly } from './kit.mjs';
import { c, C, paint, finish } from './kraken-looks.mjs';
import { limb, SKIRT, face } from './sea-witch-looks.mjs';
import { K, Q, LIMBS, gown, hips, head, kraken } from './kraken-detail.mjs';
import { armCanvas } from './kraken-anims.mjs';

export const CROWN = ['...........w', '.....g.....g', '.g...gG...Gg', '.P...PG...Gg', '.GP..GPG.GPg', 'g.GP.GPG.GPg', 'PG.GPGPGGPGg', '.GGPGGPGGPGg', '..GGGGPGGGgg', '...GGggggggg'];
export const EARS = ['D....', 'DTD..', '.DLTD', 'DTTLD', '.DDTD', '...DD'];
export const PLATES = ['g.....', 'Gg..g.', '.GgGG.', '.GgggG', 'gGgGgG', '.g.g.G'];
export const ARMS = {
  far: [[47, 65, 3.8], [41, 58, 3.4], [35, 51, 2.8], [31, 42, 2.2], [35, 35, 1.4]], // the new pair, tallest, behind everything
  back: [[46, 66, 4], [37, 64, 3.6], [29, 59, 3], [24, 51, 2.4], [26, 45, 1.6]],
  side: [[46, 67, 4.4], [38, 71, 4], [29, 71, 3.2], [22, 66, 2.5], [20, 59, 1.6]],
};
const LOCKS = [ // her hair, left side: back to front
  [[47, 47, 3.4], [40, 51, 3.2], [34, 53, 2.6], [30, 49, 2], [32, 45, 1.2]],
  [[46, 42, 3.6], [40, 43, 3.4], [35, 39, 2.8], [33, 33, 2], [37, 30, 1.2]],
  [[48, 38, 3.8], [42, 35, 3.4], [39, 29, 2.6], [41, 23, 1.9], [45, 22, 1.2]],
];
export function rage({ arms: A, hair: H, skin = {}, gold = {}, eye, trail, web, bands = [], far = true, sash = {}, mane, front }) {
  const cv = canvas(), S = { ...K, ...Object.fromEntries(Object.entries(skin)) };
  // draws one of her layers on its own sheet and lays it down in the enraged colours
  const swap = new Map([[K.b, A.b], [K.r, A.r], [K.t, A.t], [K.p, A.p], [K.s, S.s], [K.d, S.d], [K.h, H.b], [K.o, H.r], [K.l, H.t], [Q.g, gold.g || Q.g], [Q.G, gold.G || Q.G], [Q.P, A.p]]);
  const cloth = new Map([...swap, [Q.T, sash.T || Q.T], [Q.L, sash.L || Q.L]]); // (the sash shares its colours with her skin)
  const layer = (draw, twin = false, map = swap) => { const l = canvas(); draw(l); l.g.forEach((r, y) => r.forEach((q, x) => { if (!q) return; const v = map.get(q) || q; cv.put(x, y, v); if (twin) cv.put(103 - x, y, v); })); };
  const sea = (pts, o) => limb(cv, pts, A, o);
  if (web) { // skin stretched between the arms like a sail, its edge pulled in between the tips
    const tips = [[34, 36], [25, 46], [20, 61], [25, 78]], edge = [[50, 60], tips[0]];
    tips.slice(1).forEach((t, i) => { const q = tips[i], m = [(q[0] + t[0]) / 2 + 5, (q[1] + t[1]) / 2 + 1]; for (let k = 1; k <= 8; k++) { const u = k / 8, v = 1 - u; edge.push([0, 1].map((d) => v * v * q[d] + 2 * u * v * m[d] + u * u * t[d])); } });
    cv.lay(poly([...edge, [48, 76]], web), A.r, true);
  }
  if (far) sea(ARMS.far, { cups: 4, rings: bands });
  sea(ARMS.back, { ...LIMBS.back, rings: bands });
  sea(ARMS.side, { ...LIMBS.side, rings: bands });
  if (mane) mane(cv); else for (const p of LOCKS) limb(cv, p, H, { streak: [0.25, 0.8] });
  layer(gown);
  sea(SKIRT.front, { ...LIMBS.front }); sea(SKIRT.mid, LIMBS.mid);
  layer((l) => hips(l, true), false, cloth);
  if (front) { // a dark edge round her arms and hands, so they stand out from white hair
    const a = armCanvas('out', 'up', 0.55), edge = new Map();
    a.g.forEach((r, y) => r.forEach((q, x) => { if (q) for (const [i, j] of [[1, 0], [-1, 0], [0, -1]]) if (!a.g[y + j]?.[x + i]) edge.set(`${x + i},${y + j}`, c('2f6474')); }));
    cv.lay(edge, null, true);
  }
  layer((l) => { const a = armCanvas('out', 'up', 0.55); a.g.forEach((r, y) => r.forEach((q, x) => { if (q) l.put(x, y, q); })); }, true);
  layer((l) => paint(l, PLATES, Q, 41, 48));
  if (front) layer((l) => face(l, { ...K, k: K.s, e: K.s, x: K.s })); // (`mane` / `front`: other hair, see kraken-rage-hair.mjs)
  else layer((l) => head(l, true, (g) => paint(g, ['ssssss', 'ssssss', 'ssssss', 'ssssss', 'ssssss', 'ssssss'], Q, 46, 41))); // a bare face
  // her own face, angry: lashes slanted down to the nose, a solid slit of light under them that burns out over the temple
  paint(cv, ['kk....', '.kkk..', '...kk.'], { k: K.k }, 46, 41);
  paint(cv, ['e.....', 'eeee..', '..eee.'], { e: eye }, 46, 42);
  if (front) { front(cv); paint(cv, ['f..', '.ff'], { f: trail }, 44, 41); layer((l) => paint(l, EARS, Q, 38, 41)); } else paint(cv, ['f..', '.f.', 'ff.', '..f'], { f: trail }, 43, 39);
  paint(cv, ['x'], { x: K.x }, 51, 46); // the same small lips
  if (!front) paint(cv, ['bbbbbbbbb', 'bbtbbbbbb', 'btbbbbbbb', 'btbbb'], H, 43, 34); // a smooth fringe
  layer((l) => paint(l, CROWN, Q, 41, 24));
  return finish(cv);
}
export const LOOKS = [
  ['1', 'Ink Fury: her hair turns to black ink with pink light in it, the arms go almost black with glowing pink suckers, pink burning eyes.', { arms: C({ b: '35264e', r: '1f1630', t: '8a2f66', p: 'ff8ac8' }), hair: C({ b: '2c2238', r: '160f22', t: 'e0559a' }), skin: C({ s: 'bfe7e6', d: '5fa3b0' }), eye: c('ffc4e4'), trail: c('e0559a') }],
  ['2', 'Abyss Glow: the deep sea takes her: deep blue skin, hair of glowing water, webbed skin spread between her navy arms like a sail, white burning eyes.', { web: c('1c2f62'), arms: C({ b: '24407c', r: '161c48', t: '3fa8c0', p: '8ff4e8' }), hair: C({ b: '5fd0d0', r: '24506a', t: 'd8fff4' }), skin: C({ s: '5a94c4', d: '2c5088' }), sash: C({ T: '7a4fc0', L: 'c2a7e3' }), eye: c('f4f2ea'), trail: c('8ff4e8') }],
  ['3', 'Blood Tide: blood red arms with gold bands, hair burning bright from red to gold, gold burning eyes. The angriest.', { bands: [0.52], arms: C({ b: '8a2434', r: '4a1424', t: 'd85040', p: 'ffd27a' }), hair: C({ b: 'f07850', r: '8a2430', t: 'ffe880' }), sash: C({ T: '44385f', L: '8c809a' }), eye: c('ffe880'), trail: c('c8403a') }],
];
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const options = LOOKS.map(([label, idea, o]) => ({ label, idea, parts: { body: rage(o) } }));
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/rage.json', import.meta.url), JSON.stringify({ id: 'kraken', note: 'kraken_rage', name: 'Abyss Kraken enraged (2nd phase): pick a look', zoom: 3, peers: [{ name: 'Calm', zoom: 3, parts: { body: kraken(true) }, alpha: 1 }], options }, null, 1));
}
