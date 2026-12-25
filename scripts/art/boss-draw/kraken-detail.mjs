// THE ABYSS KRAKEN, look A (the user's pick, 2026-12-25: 'I like A but lets put bit more details'). Same figure, same face, same
// flat style (Sela's); the detail is pattern and jewellery, never extra shading. Two levels: the user picked 2, the RICH one.
// Usage: node scripts/art/boss-draw/kraken-detail.mjs   -> docs/proposals/art-redraw/kraken/detail.json
import fs from 'node:fs';
import { canvas, line } from './kit.mjs';
import { c, C, paint, finish } from './kraken-looks.mjs';
import { limb, SKIRT, torso, torso2, key, HIP, face, options as looks } from './sea-witch-looks.mjs';

export const K = C({ b: '44385f', r: '2c2238', t: '5a4c78', p: 'e986b2', s: 'a4dfe4', d: '5fa3b0', k: '24306e', e: 'ffe880', x: 'c8403a', o: '7a2030', h: 'c8403a', l: 'f07850' });
const Q = { ...key(K), T: c('5fa3b0'), D: c('346878'), L: c('a4dfe4'), P: c('e0559a') };
const dots = (cv, col, pts, twin = true) => cv.lay(new Map(pts.map(([x, y]) => [`${x},${y}`, col])), null, twin);
export const LIMBS = { // the options each octopus arm is drawn with (rich look)
  back: { cups: 5, spots: [0.2, 0.3], rings: [0.55] }, side: { cups: 5, side: -1, rings: [0.52], spots: [0.36, 0.43] },
  front: { cups: 5, side: -1, spots: [0.45, 0.53], pearls: [[0.16, 0.1], [0.09, 0], [0.28, 0.25]] }, mid: { streak: [0.25, 0.6], cups: 3, side: -1 },
};
export const BACK_HAIR = ['...ohhlhhohhhhh', '...ohhlhhohhhhh', '..ohhlhhhohhhhh', '..ohhlhhohhhhhh', '..ohlhhhohhlhhh', '.ohhlhhohhlhhhh', '.ohlhhhohhlhhhh', '.ohlhhohhhlhhhh', 'ohhlhhohhlhhhhh', 'ohhlhhohhlhhhhh', 'ohlhhohhhlhhhhh', 'ohhlhohhlhhhhhh', '.ohlhohhlhhoh..', '.ohhlhohhhoo...', 'ohhhhoohhho....', 'ohhoo..ohhho...', '.oo.....ooo....']; // left half, at 37, 46
export { Q };
// ---- her layers, back to front (kraken-anims.mjs draws every one of them as a part of its own)
export const backHair = (cv) => paint(cv, BACK_HAIR, Q, 37, 46); // wavy ends, dark strands between the light ones
export function gown(cv) { // shoulders, bodice with fish scales, pearls with a drop
  torso(cv, K);
  dots(cv, K.t, [[48, 55], [50, 55], [49, 56], [51, 56], [48, 57], [50, 57], [49, 58], [51, 58]]);
  dots(cv, c('f4f2ea'), [[47, 50], [49, 51], [51, 51]]); dots(cv, K.d, [[48, 50], [50, 51]]);
  dots(cv, K.p, [[51, 52]]); dots(cv, Q.P, [[51, 53]]);
}
export function hips(cv, rich = true, swing = 0) { // the gown over the tops of the front arms, a chain, a shell buckle, the sash
  torso2(cv, K);
  dots(cv, Q.g, [[45, 61], [46, 62], [47, 63], [48, 63], [49, 62], [50, 62]]); dots(cv, Q.G, [[45, 62], [47, 64], [49, 63]]);
  paint(cv, ['.GG', 'Ggw', 'Ggg', '.Gg', '..G'], Q, 49, 58);
  if (!rich) return;
  // `swing`: the lower end of the sash hangs this many pixels to the side
  ['gTTTTg', 'gTTTTg', 'gTTTTg', 'gTLLTg', 'gTLLTg', 'gTTTTg', 'gTTTTg', '.gTTg.', '.gTTg.', '..gg..'].forEach((r, y) => paint(cv, [r], Q, 49 + Math.round((swing * Math.max(0, y - 2)) / 7), 63 + y, false));
}
export const plates = (cv) => paint(cv, ['.GGG..', 'GgggG.', 'gGgGgG', '.g.g.G'], Q, 42, 50);
export const armsOnHips = (cv, twin = true) => paint(cv, HIP, Q, 39, 51, twin);
export function head(cv, rich = true, look = () => {}) { // `look` paints another expression on the bare face, under the hair
  if (rich) paint(cv, ['D....', 'DTD..', '.DLTD', 'DTTLD', '.DDTD', '...DD'], Q, 38, 41); // fin ears
  face(cv, K); look(cv);
  paint(cv, ['.......ooooo', '.....oohhhhh', '....ohhllhhl', '...ohhlhhhlh', '..ohhlhhohhh', '..ohhGgggggg', '..ohhhohhGgw', '..ohlhhohoGg', '..ohlhhoo...', '..ohlhh.....', '..ohlho.....', '..ohlho.....', '..ohlho.....', '.ohhlhh.....', '.ohlhhhg....', '.ohlhohg....', '.ohhlhoG....'], Q, 40, 32);
  if (rich) paint(cv, ['llhhhhh', 'hhhhhGg'], Q, 45, 37); // the crown takes the band's place, its gem stays
  if (rich) paint(cv, ['.......g..w', '..g...GP..g', '..P..GPG.Gg', '.GPG.GPGGGg', '..GPGGPGGgg', '...GGgggggg'], Q, 41, 28); // coral crown
  else paint(cv, ['...P...', '..PpP..', 'PPpwpPP', '.PpppP.', '.PP.PP.', '.P...P.'], { ...Q, P: c('8a2f66') }, 39, 33, false); // a sea star in her hair
}
export function kraken(rich) {
  const cv = canvas();
  limb(cv, SKIRT.back, K, { ...LIMBS.back, rings: rich ? LIMBS.back.rings : [] });
  limb(cv, SKIRT.side, K, LIMBS.side);
  backHair(cv); gown(cv);
  limb(cv, SKIRT.front, K, { ...LIMBS.front, pearls: rich ? LIMBS.front.pearls : [] }); limb(cv, SKIRT.mid, K, LIMBS.mid);
  hips(cv, rich); armsOnHips(cv); if (rich) plates(cv); head(cv, rich);
  return finish(cv);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
const options = [
  ['1', 'Some detail: pearl necklace, earrings, a sea star in her hair, wavy hair strands, scales on the bodice, a gold chain with a shell buckle, a gold ring on two octopus arms, more suckers.', kraken(false)],
  ['2', 'Rich detail: all of that, plus a coral crown in place of the sea star, fin ears, gold shell plates on her shoulders, a sea-green sash and more gold rings.', kraken(true)],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/detail.json', import.meta.url), JSON.stringify({ id: 'kraken', note: 'kraken_detail', name: 'Abyss Kraken: how much detail?', zoom: 3, peers: [{ name: 'A before', zoom: 3, parts: looks[0].parts, alpha: 1 }], options }, null, 1));
}
