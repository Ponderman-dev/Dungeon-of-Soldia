// THE ABYSS KRAKEN, look A (the user's pick, 2026-12-25: 'I like A but lets put bit more details'). Same figure, same face, same
// flat style (Sela's); the detail is pattern and jewellery, never extra shading. Two levels to pick from.
// Usage: node scripts/art/boss-draw/kraken-detail.mjs   -> docs/proposals/art-redraw/kraken/detail.json
import fs from 'node:fs';
import { canvas, line } from './kit.mjs';
import { c, C, paint, finish } from './kraken-looks.mjs';
import { limb, SKIRT, torso, torso2, key, HIP, face, options as looks } from './sea-witch-looks.mjs';

export const K = C({ b: '44385f', r: '2c2238', t: '5a4c78', p: 'e986b2', s: 'a4dfe4', d: '5fa3b0', k: '24306e', e: 'ffe880', x: 'c8403a', o: '7a2030', h: 'c8403a', l: 'f07850' });
const Q = { ...key(K), T: c('5fa3b0'), D: c('346878'), L: c('a4dfe4'), P: c('e0559a') };
const dots = (cv, col, pts, twin = true) => cv.lay(new Map(pts.map(([x, y]) => [`${x},${y}`, col])), null, twin);
function kraken(rich) {
  const cv = canvas();
  limb(cv, SKIRT.back, K, { cups: 5, spots: [0.2, 0.3], rings: rich ? [0.55] : [] });
  limb(cv, SKIRT.side, K, { cups: 5, side: -1, rings: [0.52], spots: [0.36, 0.43] });
  // back hair: wavy ends and dark strands between the light ones
  paint(cv, ['...ohhlhhohhhhh', '...ohhlhhohhhhh', '..ohhlhhhohhhhh', '..ohhlhhohhhhhh', '..ohlhhhohhlhhh', '.ohhlhhohhlhhhh', '.ohlhhhohhlhhhh', '.ohlhhohhhlhhhh', 'ohhlhhohhlhhhhh', 'ohhlhhohhlhhhhh', 'ohlhhohhhlhhhhh', 'ohhlhohhlhhhhhh', '.ohlhohhlhhoh..', '.ohhlhohhhoo...', 'ohhhhoohhho....', 'ohhoo..ohhho...', '.oo.....ooo....'], Q, 37, 46);
  torso(cv, K);
  limb(cv, SKIRT.front, K, { cups: 5, side: -1, spots: [0.45, 0.53] });
  limb(cv, SKIRT.mid, K, { streak: [0.25, 0.6], cups: 3, side: -1 });
  torso2(cv, K);
  // bodice: fish scales, a row of small light arcs each side of a plain middle
  dots(cv, K.t, [[48, 55], [50, 55], [49, 56], [51, 56], [48, 57], [50, 57], [49, 58], [51, 58]]);
  // belt: a chain that hangs over the hips, with a shell buckle
  dots(cv, Q.g, [[45, 61], [46, 62], [47, 63], [48, 63], [49, 62], [50, 62]]); dots(cv, Q.G, [[45, 62], [47, 64], [49, 63]]);
  paint(cv, ['.GG', 'Ggw', 'Ggg', '.Gg', '..G'], Q, 49, 58);
  if (rich) { // a sea-green sash down the middle, gold edge (as on Sela's robe)
    paint(cv, ['gT', 'gT', 'gT', 'gTL', 'gTL', 'gTT', 'gTT', '.gT', '.gT', '..g'].map((r) => r.padEnd(3, 'T')), Q, 49, 63);
    dots(cv, Q.p, [[43, 71], [45, 69], [40, 74]]);
  }
  paint(cv, HIP, Q, 39, 51);
  if (rich) paint(cv, ['.GGG..', 'GgggG.', 'gGgGgG', '.g.g.G'], Q, 42, 50); // shell plate on each shoulder
  face(cv, K);
  // necklace of pearls with a drop
  dots(cv, c('f4f2ea'), [[47, 50], [49, 51], [51, 51]]); dots(cv, K.d, [[48, 50], [50, 51]]);
  dots(cv, K.p, [[51, 52]]); dots(cv, Q.P, [[51, 53]]);
  // front hair with strands, gold band, earrings
  if (rich) paint(cv, ['D....', 'DTD..', '.DLTD', 'DTTLD', '.DDTD', '...DD'], Q, 38, 41); // fin ears
  paint(cv, ['.......ooooo', '.....oohhhhh', '....ohhllhhl', '...ohhlhhhlh', '..ohhlhhohhh', '..ohhGgggggg', '..ohhhohhGgw', '..ohlhhohoGg', '..ohlhhoo...', '..ohlhh.....', '..ohlho.....', '..ohlho.....', '..ohlho.....', '.ohhlhh.....', '.ohlhhhg....', '.ohlhohg....', '.ohhlhoG....'], Q, 40, 32);
  if (rich) paint(cv, ['llhhhhh', 'hhhhhGg'], Q, 45, 37); // the crown takes the band's place, its gem stays
  if (rich) paint(cv, ['.......g..w', '..g...GP..g', '..P..GPG.Gg', '.GPG.GPGGGg', '..GPGGPGGgg', '...GGgggggg'], Q, 41, 28); // coral crown
  else paint(cv, ['...P...', '..PpP..', 'PPpwpPP', '.PpppP.', '.PP.PP.', '.P...P.'], { ...Q, P: c('8a2f66') }, 39, 33, false); // a sea star in her hair
  return finish(cv);
}
const options = [
  ['1', 'Some detail: pearl necklace, earrings, a sea star in her hair, wavy hair strands, scales on the bodice, a gold chain with a shell buckle, a gold ring on two octopus arms, more suckers.', kraken(false)],
  ['2', 'Rich detail: all of that, plus a coral crown in place of the sea star, fin ears, gold shell plates on her shoulders, a sea-green sash and more gold rings.', kraken(true)],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/detail.json', import.meta.url), JSON.stringify({ id: 'kraken', note: 'kraken_detail', name: 'Abyss Kraken: how much detail?', zoom: 3, peers: [{ name: 'A before', zoom: 3, parts: looks[0].parts, alpha: 1 }], options }, null, 1));
