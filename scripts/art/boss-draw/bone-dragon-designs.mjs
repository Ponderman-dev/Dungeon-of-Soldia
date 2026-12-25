// SKELETON DRAGON, four different designs (user, 2026-12-25: 'Gimme different look of dragon. Different design.' 'Make 4 variation').
// Kept from before: a mini boss, but NEVER finer than Morthul (his two bone tones, his brown edge, one outline round a whole limb),
// no bigger than him, a spine-like tail, bone wings, hands.
// Usage: node scripts/art/boss-draw/bone-dragon-designs.mjs   -> docs/proposals/art-redraw/bone-army/dragon-designs.json
import fs from 'node:fs';
import { canvas, typed, tube, curve, poly, W } from './kit.mjs';
import { c, finish } from './kraken-looks.mjs';
const K = Object.fromEntries(Object.entries({
  k: '7a4e2e', b: 'efe6cf', s: 'b8ac90', '#': '1a1020', g: '8cc24a', G: '4f8f3a', y: 'c8e87a', m: '5f3da0', M: '4a2e80', n: '7a4fc0',
}).map(([a, h]) => [a, c(h)]));
const chk = (rows) => { for (const r of rows) if (r.length !== rows[0].length) throw new Error(`'${r}' is ${r.length}, not ${rows[0].length}`); return rows; };
const both = (cv, rows, x, y) => cv.lay(typed(chk(rows), K, x, y), null, true);          // a left half or one side, mirrored
const head = (cv, rows, bottom) => both(cv, rows, W / 2 - rows[0].length, bottom - rows.length + 1); // a skull typed as its left half
const T = [K.b, K.b, K.s];
const limb = (cv, pts, twin = true) => cv.lay(tube(pts, T), K.k, twin);
// a spine: a thick curve with a shade ring between two vertebrae
function spine(cv, pts, ring = 5) {
  const line = curve(pts); let run = 0; const at = line.map((p, i) => (i ? (run += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])) : 0));
  const m = tube(pts, T);
  for (const key of m.keys()) { const [x, y] = key.split(',').map(Number); let best = 1e9, a = 0; line.forEach((p, i) => { const d = (p[0] - x - 0.5) ** 2 + (p[1] - y - 0.5) ** 2; if (d < best) { best = d; a = at[i]; } }); if (a % ring < 1.1) m.set(key, K.s); }
  cv.lay(m, K.k);
}
const HAND = ['..kkkk.', '.kbbbsk', 'kbbbbsk', 'kbkbkbk', '.k.k.k.'];
const PAW = ['..kkkkkk..', '.kbbbbbsk.', 'kbbbbbbbsk', 'kbbbbbbbsk', 'kbbkbbkbsk', 'kbbkbbkbsk', '.kk.kk.kk.'];

// A: BONE SERPENT. A snake of vertebrae, coiled, the head raised with two fangs; small arms, no wings.
const SNAKE = ['.....kkkkk', '...kkbbbbb', '..kbbbbbbb', '.kbbbbbbbb', 'kbbbbbbbbb', 'kbkkbbbbbb', 'kb###kbbbb', 'kbs#gy#bbb', '.kbs###bbb', '..kbbbbbbb', '...kbbbb#b', '...kbbbbbb', '...kbkk###', '...kbk.k##', '....k...kk'];
function serpent() {
  const cv = canvas();
  spine(cv, [[70, 72, 3.8], [68, 65, 3.8], [52, 61, 3.8], [36, 65, 3.8], [33, 72, 3.8]]);           // the coil behind
  spine(cv, [[50, 72, 4], [56, 65, 4], [57, 58, 3.8], [52, 51, 3.4]]);                                // the raised neck
  limb(cv, [[47, 59, 1.6], [41, 59, 1.7], [38, 63, 1.4]]); both(cv, HAND, 33, 62);
  spine(cv, [[33, 70, 3.8], [37, 76, 4], [52, 78, 4], [68, 76, 3.8], [76, 76, 3], [83, 72, 2.2], [84, 66, 1.3], [82, 63, 0.8]]); // in front, then the tail
  limb(cv, [[44, 41, 2], [39, 39, 1.6], [36, 36, 0.8]]);
  head(cv, SNAKE, 52);
  return finish(cv);
}

// B: BONE BEAST. Heavy, crouching on two big paws; the skull has a bone crest with spikes; a spiked back behind it.
const CREST = ['...........kk.', '.....kk...kbbk', '.kk..kbk..kbbb', 'kbbk.kbbkkbbbb', '.kbbkkbbbbbbbb', '..kbbssbbbssbb', '.kkbbssssssssb', 'kbbbssssssssss', '.kkbbsssssssss', '...kbbssssssss', 'kkkbbsssssssss', 'kbbbssssssssss', '.kkkbbssssssss', '....kkkkkkkkkk'];
const BEAST = ['...kkkkkkk', '.kkbbbbbbb', 'kbbbbbbbbb', 'kbkkkbbbbb', 'kb###kbbbb', '.k##gy#bbb', '.kss###bbb', '..ksbbbbbb', '...kbbbbbb', '..kbbbbbbb', '.kbbbbb##b', '.kbbbbbbbb', '.kb##b##b#', '.kkssssss' + 's', '...kkkkkkk'];
function beast() {
  const cv = canvas();
  spine(cv, [[64, 62, 3.4], [73, 58, 3], [80, 58, 2.4], [84, 53, 1.8], [82, 48, 1]]);
  // the back: ribs side by side (shade between them), three spikes along the spine
  const back = tube([[45, 60, 11], [59, 60, 11]], [K.b, K.b, K.b]);
  for (const key of back.keys()) { const [x, y] = key.split(',').map(Number), d = Math.abs(x - 51.5) + (y - 49) * 0.35; if (d % 5 < 1.2) back.set(key, K.s); }
  cv.lay(back, K.k);
  both(cv, ['...k', '..kb', '..kb', '.kbb', '.kbb', 'kbbb'], 48, 44);
  both(cv, ['.kk.', 'kbbk', '.kbb', '.kbb'], 41, 47);
  limb(cv, [[41, 62, 4], [34, 66, 4], [33, 73, 3.4]]); both(cv, PAW, 27, 73);
  head(cv, CREST, 68); head(cv, BEAST, 77);
  return finish(cv);
}

// C: THE CLOAKED ONE. Stands tall, wrapped in its own purple wings like a cloak (Morthul's colour), a long neck, claws at the seam.
const LONG = ['...kkkkk', '.kkbbbbb', 'kbbbbbbb', 'kbbbbbbb', 'kb###bbb', '.k#gy#bb', '.ks###bb', '..ksbbbb', '..kbbbbb', '...kbbbb', '...kbbbb', '...kbb#b', '...kbbbb', '...k#b#b', '....kkkk'];
function cloaked() {
  const cv = canvas();
  spine(cv, [[60, 76, 2.4], [68, 78, 2.4], [76, 76, 2], [81, 71, 1.5], [81, 66, 0.8]], 4);
  both(cv, ['.kkkkk.', 'kbbbbsk', 'kbkbkbk', '.k.k.k.'], 43, 76);
  cv.lay(poly([[42, 46], [37, 52], [34, 64], [33, 77], [37, 74], [40, 78], [44, 74], [48, 77], [52, 72], [52, 54]], (x, y) => (x > 48 || (x + y * 0.15) % 6 < 1 ? K.M : K.m)), K.M, true);
  limb(cv, [[49, 56, 1.8], [43, 47, 2.2], [40, 43, 1.8], [38, 38, 0.8]]);                              // the wing's arm bone, its claw up
  limb(cv, [[42, 48, 1.7], [37, 59, 1.6], [34, 74, 1.2]]);                                            // the long finger bone at the edge
  spine(cv, [[52, 60, 3], [52, 54, 2.8], [52, 48, 2.6]], 4);
  both(cv, ['.kkkkk', 'kbbbbb', 'kbkbkb', 'kbkbkb', '.k.k.k'], 45, 60);
  limb(cv, [[46, 38, 1.8], [41, 36, 1.5], [38, 31, 0.7]]);
  head(cv, LONG, 50);
  return finish(cv);
}

// D: THE BONE BIRD. Flying, a long beak skull, wings like fans of bone blades, talons hanging under it.
const BEAK = ['..kk......', '..kbkkkkkk', '...kbbbbbb', '..kbbbbbbb', '.kbbbbbbbb', '.kb###kbbb', '.ks#gy#kbb', '.kks###bbb', '...kssbbbb', '....kkbbbb', '.....kbbbb', '......kb#b', '......kbbb', '.......kbb', '.......ksb', '........ks', '.........k'];
// D's pick: 'Lets do D but dragon head' (user, 2026-12-25)
export const DRAGON = ['.........kk', '....kk..kbb', '....kbkkkbb', '....kbbbbbb', '.kkkbbbbbbb', 'kbbbbbbbbbb', '.kkbkkbbbbb', '..kb###kbbb', 'kkkbs#gy#bb', 'kbbbss###bb', '.kkkkssbbbb', '.....ksbbbb', '.....ksbbbb', '.....kbbbbb', '....kbb#bbb', '....kbbbbbb', '....kb#b#b#', '.....k#b#b#', '......kkkkk'];
function bird(dragonHead = false) {
  const cv = canvas();
  spine(cv, [[52, 68, 2.4], [55, 74, 2.1], [61, 78, 1.8], [67, 77, 1.4], [70, 73, 0.8]], 4);
  for (const [x, y, r] of [[34, 71, 1.8], [27, 69, 1.8], [20, 64, 1.7], [15, 57, 1.6]]) limb(cv, [[(x + 38) / 2 - 1, 48, r], [(x * 2 + 34) / 3, (y * 2 + 46) / 3, r + 0.3], [x, y, 0.8]]); // blades
  limb(cv, [[46, 59, 2.4], [36, 49, 2.6], [25, 44, 2.1], [19, 48, 1.2]]);                              // the arm over them
  both(cv, ['..kkkkkkk', '.kbbbbbbb', 'kbb####bb', 'kbbbbbbbb', '.kb####bb', '.kbbbbbbb', '..kb###bb', '...kbbbbb', '....kkkkk'], 43, 57);
  limb(cv, [[47, 65, 1.8], [45, 70, 1.5]]); both(cv, ['.kkkk.', 'kbbbsk', 'kbkbkb', '.k.k.k'], 41, 70);
  if (dragonHead) {
    limb(cv, [[46, 46, 2.2], [40, 42, 2], [35, 39, 1.7], [33, 35, 1.2]]); // horns, swept back
    head(cv, DRAGON, 59);
  } else head(cv, BEAK, 62);
  return finish(cv);
}
export const LOOKS = [
  ['A', 'Bone Serpent: a coiled snake of spine bones, two fangs, small arms, no wings.', serpent],
  ['B', 'Bone Beast: heavy, crouching on big paws, a spiked bone crest.', beast],
  ['C', 'The Cloaked One: tall, wrapped in its purple wings like a cloak.', cloaked],
  ['D', 'Bone Bird: flying, a long beak skull, wings like fans of bone blades.', () => bird()],
];
export const PICKED = [['A', 'Your D with a dragon head: horns, brow spikes and a toothy snout.', () => bird(true)]];
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [list, file, name] of [[LOOKS, 'dragon-designs', 'Skeleton Dragon: 4 new designs'], [PICKED, 'dragon-picked', 'Skeleton Dragon: your D with a dragon head']]) {
    const options = list.map(([label, idea, draw]) => ({ label, idea, parts: { body: draw() } }));
    console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}, ${o.parts.body.art.palette.length} colours`).join(' | '));
    fs.writeFileSync(new URL(`../../../docs/proposals/art-redraw/bone-army/${file}.json`, import.meta.url), JSON.stringify({ id: 'dragon', name, zoom: 3, options }, null, 1));
  }
}
