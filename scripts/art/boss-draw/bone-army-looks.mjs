// MORTHUL'S ARMY, the two new monsters (user, 2026-12-25): BONE ABOMINATION and SKELETON DRAGON, three looks each.
// Rules kept: seen from the front, true 3x pixels, NO dark outline (the edge = a darker bone), no plain blocks: skulls, ribs,
// hands and feet are typed pixel by pixel, long bones are bent shafts with knuckle ends. Green soul fire = Morthul's own.
// Usage: node scripts/art/boss-draw/bone-army-looks.mjs   -> docs/proposals/art-redraw/bone-army/{abomination,dragon}.json
import fs from 'node:fs';
import { W, canvas, tube, curve, line, poly } from './kit.mjs';
import { c, paint, finish } from './kraken-looks.mjs';

export const K = Object.fromEntries(Object.entries({
  k: '8f7f62', s: 'b8ac90', b: 'e6dcc0', l: 'fbf5e2', // bone: edge, shade, base, light
  v: '5a4c78', V: '44385f', // the hollow inside (Morthul's robe purple, never an outline)
  g: '4f8f3a', G: '8cc24a', y: 'c8e87a', // soul fire
  m: '7a4fc0', M: '5f3da0', n: 'a884e0', // torn wing skin
  o: 'b86a1e', O: 'f2b63c', // old gold
  r: '7a4e2e', R: 'a87a48', // rope / leather
}).map(([a, b]) => [a, c(b)]));
const BONE = [K.l, K.b, K.s];
// a long bone: a bent shaft with a knuckle at both ends
export function bone(cv, pts, r, { twin = true, knob = 1.35 } = {}) {
  cv.lay(tube(pts.map(([x, y]) => [x, y, r]), BONE), K.k, twin);
  for (const [x, y] of [pts[0], pts.at(-1)]) if (knob) cv.lay(tube([[x - 0.3, y, r * knob], [x + 0.3, y, r * knob]], BONE), K.k, twin);
}
// a chain of vertebrae along a path: [x, y, r] points
export function spine(cv, pts, { step = 4, twin = false, spikes = 0, side = 1, from = 0 } = {}) {
  const path = curve(pts, 30); let last = null;
  for (const [i, [x, y, r]] of path.entries()) {
    if (last && Math.hypot(x - last[0], y - last[1]) < Math.max(2, (r * step) / 3)) continue;
    last = [x, y];
    const [a, b] = path[Math.min(path.length - 1, i + 1)], L = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / L * side, ny = (a - x) / L * side;
    if (spikes && r > 1.4 && x > from) cv.lay(line([[Math.round(x + nx * r), Math.round(y + ny * r)], [Math.round(x + nx * (r + spikes)), Math.round(y + ny * (r + spikes))]], K.s), null, twin);
    cv.lay(tube([[x - nx * 0.4, y - ny * 0.4, r], [x + nx * 0.4, y + ny * 0.4, r]], BONE), K.k, twin);
  }
}
const put = (cv, rows, x, y, twin = true) => paint(cv, rows, K, x, y, twin);
const flipRows = (rows) => rows.map((r) => [...r].reverse().join(''));
const whole = (half) => half.map((r) => r + [...r].reverse().join(''));

// ---- typed pieces (left halves: the last column touches the middle) ----
export const SKULL = ['....kkkk', '..kkblll', '.kbblllb', '.kbllbbb', 'kbblbbbb', 'kbbbbbbb', 'kbVVVVbb', 'kbVGyVbb', 'ksVVGVbs', '.kssVssV', '..kkbbsV', '...kbbbb', '...kVbVb', '...ksbsb', '....kkkk'];
const SMALL = ['..kkkk..', '.kbllbk.', 'kbllbbbk', 'kVVbVVbk', 'kVGbVGsk', '.kbVbsk.', '.kVbVbk.', '..kkkk..'];
const RIBS = ['...kkkkkkkkbb', '.kkbbllbbbbsb', 'kbbskkkkkkksb', 'kbkvvvVVVVVsb', 'kbkkkkkkkkkbb', 'kbbbllbbbbbsb', '.kskkkkkkkksb', '.kbkvvVVVVVbb', '.kbbkkkkkkksb', '..kbbllbbbbsb', '..kskkkkkkkbb', '...kkvvVVVVsb', '....kkkkkkksb', '.....kbblbbbb', '......kkkkksb'];
const PELVIS = ['.kkk....kkb', 'kbblkkkkbbs', 'kblbbblbbbb', '.kbbVVVbbsb', '..kbbVbbbsb', '...kkbbbkkb', '.....kkk..k'];
const FOOT = ['....kkkk.', '...kbllbk', '..kbbbbbk', '.kbkbkbsk', 'kbkkbkkbk', 'kk.kk.kk.'];
const CLAW = ['..kkkkk..', '.kblllbk.', 'kbbbbbbsk', 'kbkbbkbsk', 'kbkkbkkbk', 'kbk.kbkbk', '.kk.kbkkb', '..k..k..k'];
const HORN = ['kk.......', 'kbk......', 'kblk.....', '.kblk....', '.kbblkk..', '..kbblbkk', '...ksbbbb', '....kksss', '......kkk'];

// ================= BONE ABOMINATION =================
// Smaller than Morthul (47 tall): about 42 tall, 44-52 wide.
// A: BONE HULK: a hunched giant, a skull hanging low between huge shoulders, arms down to the floor
function hulk() {
  const cv = canvas();
  put(cv, PELVIS, 41, 59); bone(cv, [[44, 65], [43, 70]], 2.4); put(cv, FOOT, 37, 70);
  put(cv, RIBS, 39, 45);
  bone(cv, [[37, 46], [33, 50], [31, 55]], 2.6); // two shafts below the elbow
  bone(cv, [[34, 56], [34, 61], [35, 66]], 1.4, { knob: 1 }); bone(cv, [[31, 55], [29, 61], [31, 66]], 1.7);
  put(cv, CLAW, 28, 67);
  put(cv, ['....kkkkk...', '..kkblllbkk.', '.kbblllbbbbk', 'kbbllbbbbbsk', 'kbVVVbbVVVsk', 'kbVGVbbVGVsk', 'ksbVVsbVVbsk', '.kbbbVVbbsk.', '..kVbVbVbk..', '..ksbsbsbk..', '...kkkkkk...'], 30, 39); // a skull grown into each shoulder
  put(cv, SKULL, 44, 41);
  return finish(cv);
}
// B: THREE HEADS: one body, three skulls and four arms, a rope round its waist
function heads() {
  const cv = canvas();
  put(cv, PELVIS, 41, 60); bone(cv, [[45, 66], [43, 71]], 2.2); put(cv, FOOT, 37, 71);
  bone(cv, [[42, 55], [37, 59], [33, 61]], 1.8); bone(cv, [[33, 61], [34, 64], [36, 67]], 1.4, { knob: 0.9 }); // lower arms
  put(cv, flipRows(CLAW).slice(1, 7), 33, 66);
  put(cv, RIBS, 39, 46);
  bone(cv, [[39, 48], [34, 49], [30, 52]], 2.4); bone(cv, [[30, 52], [27, 48], [28, 43]], 1.9); // upper arms, raised
  put(cv, ['k..k..k..', 'bk.bk.bk.', 'bkkbkkbk.', 'kbkbkbbkk', '.kbbbbbbk', '.kblbbbsk', '..kbbbsk.', '...kkkk..'], 23, 35);
  put(cv, whole(['..kkkk', '.kblll', 'kbllbb', 'kbbbbb', 'kVVVbb', 'kVGVbs', 'ksVVsV', '.kbbbs', '.kVbVb', '..kkkk']), 34, 38);
  put(cv, SKULL, 44, 34);
  put(cv, ['rRRrrRRrrRR', '.rrRRrrRRrr'], 41, 59);
  return finish(cv);
}
// C: GRAVE BEAST: a horned bull skull, a spiked back, soul fire burning in its chest
function beast() {
  const cv = canvas();
  put(cv, PELVIS, 41, 60); bone(cv, [[44, 65], [41, 68], [42, 71]], 2.5); put(cv, FOOT, 36, 71);
  put(cv, RIBS, 39, 47);
  put(cv, ['...ggg', '.gGGGG', 'gGGyyy', '.gGGGG'], 46, 53); put(cv, ['gGGyyy', '.gGGGy', '..gggg'], 46, 58); // the fire between the ribs
  bone(cv, [[38, 49], [33, 52], [30, 57]], 2.8); bone(cv, [[30, 57], [29, 62], [31, 67]], 2.2);
  put(cv, CLAW, 28, 67);
  put(cv, ['.kk........', '.kbk..kk...', '..kbk.kbk..', '..kblkkblk.', '.kbllllbbkk', 'kbllbbbbbbk', 'kbbbbbbbssk', 'ksbbkkbbskk', '.kkk..kkk..'], 32, 41); // spiked shoulder
  put(cv, ['k..........', 'bk.........', 'blk........', 'kblk.......', '.kblkk.....', '.kbbllkkkk.', '..ksbbllbbk', '...kkssbbbb', '.....kkkkkk'], 35, 34); // horns
  put(cv, ['.kkkkkk', 'kbbblll', 'kbllllb', 'kbbbbbb', 'kVVVVbb', '.kVGyVb', '.ksVVbb', '..ksbbb', '...kbbb', '...kbbs', '...kbVb', '...kbVs', '...ksbb', '...kVbV', '....kkk'], 45, 39);
  return finish(cv);
}

// ================= SKELETON DRAGON =================
const DSKULL = ['......kkkk', '....kkblll', 'k..kbbllbb', 'bk.kblbbbb', 'kbkbbbbbbb', '.kkkkbbbbb', '..kVVkkbbb', '..kVGGVkbb', '..ksVyyVbb', 'k.kssVVsbb', 'bkbbssbblb', '.kbbbbbllb', '..kkbbbbbb', '...ksbbVbb', '...kbbVVbb', '...kbbbbbb', '...kbkbkbk', '...kk.k.kk'];
const DJAW = ['.k.k.k', '.bkbkb', 'kbbbbb', '.kssss', '..kkkk'];
const DRIBS = ['....kkkkkb', '..kkbllbbs', '.kbbskkkks', '.kbkvVVVVb', 'kbbkkkkkkb', 'kbbbllbbbs', '.kskkkkkks', '.kbkvVVVVb', '.kbbkkkkkb', '..kbbllbbs', '...kkkkkks', '...kkvVVVb', '....kbblbb', '.....kkkks'];
// a skeleton wing: arm + finger bones, skin (or rags of it) hung between them
function boneWing(cv, { sh, el, wr, tips, skin = 1, drop = 7, r = 2.1 }) {
  if (skin) {
    const pts = [sh, el, wr]; let prev = wr;
    tips.forEach((t, i) => { if (i) { const m = [(prev[0] + t[0]) / 2 + 1, (prev[1] + t[1]) / 2 - drop + i]; pts.push([(prev[0] + m[0]) / 2, prev[1] - 2], m, [(m[0] + t[0]) / 2, t[1] - 3]); } pts.push(t); prev = t; });
    pts.push([46, 52]);
    // holes and ragged streaks in the skin
    const hole = (x, y) => { const h = Math.sin(x * 0.9) * 1.7 + Math.cos(y * 0.7 + x * 0.35) * 1.7; return h > (skin === 2 ? 1.1 : 2.55); };
    const cells = poly(pts, (x, y) => (y < wr[1] + 8 ? K.M : K.m));
    for (const k of [...cells.keys()]) { const [x, y] = k.split(',').map(Number); if (hole(x, y) && y > wr[1] + 7) cells.delete(k); }
    cv.lay(cells, K.M, true);
  }
  for (const t of tips) cv.lay(tube([[...wr, 1.3], [(wr[0] + t[0]) / 2 - 1.5, (wr[1] + t[1]) / 2 - 1.5, 1.15], [...t, 0.75]], [K.l, K.b, K.b]), K.s, true);
  bone(cv, [sh, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2 - 0.8], el], r); bone(cv, [el, [(el[0] + wr[0]) / 2 - 0.8, (el[1] + wr[1]) / 2], wr], r * 0.85);
  cv.lay(tube([[wr[0], wr[1], 1.5], [wr[0] - 1, wr[1] - 4, 1.2], [wr[0] + 1, wr[1] - 7, 0.6]], BONE), K.k, true); // thumb claw
}
const LEG = ['...kkkkkk', '.kkbllbbb', 'kbllbbbbs', 'kbbbbbssk', '.kbbskkk.', '.kbblk...', '..kblsk..', '..kbbsk..'];
const legs = (cv, y = 62) => { put(cv, LEG, 36, y); put(cv, ['.kkkkk..', 'kblllbk.', 'kbkbkbbk', 'kbkbkkbk', 'bk.bk.bk', 'k..k..k.'], 36, y + 8); };
const horns = (cv, x, y) => put(cv, HORN, x, y);

// A: GRAVE WYRM: torn purple wings, two curved horns, a long bone tail
function wyrm() {
  const cv = canvas();
  boneWing(cv, { sh: [44, 46], el: [36, 40], wr: [27, 33], tips: [[17, 46], [21, 57], [30, 62]] });
  spine(cv, [[59, 66, 2.2], [63, 69, 2.1], [68, 70, 1.9], [75, 67, 1.5], [77, 61, 1.2]], { spikes: 2, from: 65 });
  legs(cv); put(cv, DRIBS, 42, 46); put(cv, PELVIS.slice(0, 5), 41, 60);
  bone(cv, [[43, 49], [37, 53], [36, 57]], 1.7); put(cv, ['.kkkkk', 'kbllbk', 'kbkbkb', 'bk.bkb', 'k..k.k'], 33, 57);
  horns(cv, 37, 22); put(cv, DJAW, 46, 46); put(cv, DSKULL, 42, 29);
  return finish(cv);
}
// B: SOUL DRAGON: bare bone wings without skin, green soul fire burning in ribs, mouth and crown
function soul() {
  const cv = canvas();
  boneWing(cv, { sh: [44, 46], el: [36, 41], wr: [28, 32], tips: [[17, 41], [18, 51], [23, 59], [31, 63]], skin: 0, r: 2.4 });
  for (const t of [[17, 41], [18, 51], [23, 59], [31, 63]]) put(cv, ['.y.', 'yGy', 'GGG', 'gGg', '.g.'], t[0] - 1, t[1] - 3); // a flame on each finger
  spine(cv, [[59, 66, 2.2], [63, 69, 2.1], [68, 70, 1.9], [75, 67, 1.5], [77, 61, 1.2]], { spikes: 2, from: 65 });
  put(cv, ['...y...', '..yG...', '.yGG.y.', '.GGGyG.', 'gGyyGGg', 'gGyyyGg', '.gGGGg.', '..ggg..'], 74, 53, false);
  legs(cv); put(cv, DRIBS, 42, 46); put(cv, PELVIS.slice(0, 5), 41, 60);
  put(cv, ['..gGGG', '.gGyyy', 'gGyyyy', '.gGyyy'], 45, 49); put(cv, ['gGyyyy', '.gGGyy'], 46, 53);
  bone(cv, [[43, 49], [37, 53], [36, 57]], 1.7); put(cv, ['.kkkkk', 'kbllbk', 'kbkbkb', 'bk.bkb', 'k..k.k'], 33, 57);
  put(cv, ['.....y..', '..y.yG..', '..G.GGy.', '.yGyGGG.', '.GGGGyGG', 'gGGyGyyG', 'gGGyyyyy', '.gGGyyyy'], 44, 23);
  horns(cv, 37, 24); put(cv, ['gGGyyy', '.gGGyy'], 46, 47); put(cv, DJAW, 46, 48); put(cv, DSKULL, 42, 30);
  return finish(cv);
}
// C: BONE KING: a crown of spikes, wide wings of rag, heavy bone plates on the shoulders, old gold rings on the horns
function king() {
  const cv = canvas();
  boneWing(cv, { sh: [44, 46], el: [36, 38], wr: [28, 29], tips: [[17, 39], [18, 51], [24, 59], [31, 63]], skin: 2, r: 2.5 });
  spine(cv, [[59, 66, 2.3], [63, 69, 2.2], [68, 70, 2.1], [73, 68, 1.8]], { spikes: 2, from: 65 });
  put(cv, ['..k...k..', '..bk.kb..', 'k.kbbbk.k', '.bblllbb.', '..kblbk..', '.bbbbbbb.', 'k.kbsbk.k', '..bk.kb..', '..k...k..'], 71, 60, false); // a spiked tail end
  legs(cv); put(cv, DRIBS, 42, 47); put(cv, PELVIS.slice(0, 5), 41, 60);
  bone(cv, [[43, 50], [36, 54], [35, 58]], 2); put(cv, ['.kkkkk', 'kbllbk', 'kbkbkb', 'bk.bkb', 'k..k.k'], 32, 58);
  put(cv, ['k.........', 'bk..kk....', 'blkkblkkk.', '.kbllbbbbk', '.kbbbbbbsk', '..kssssskk', '...kkkkk..'], 34, 42);
  put(cv, ['k.......', 'bk......', 'blk.....', 'kblk....', 'kOOok...', '.kbblk..', '..kbbbkk', '...ksbbb', '....kkkk'], 38, 23); // horns with a ring
  put(cv, ['.....k', '.k..kb', 'kbk.kb', 'kblkbl', '.kbbbb'], 46, 24);
  put(cv, DJAW, 46, 46); put(cv, DSKULL, 42, 29);
  return finish(cv);
}
export const LOOKS = {
  abomination: [['A', 'Bone Hulk: hunched, a skull grown into each shoulder, arms down to the floor.', hulk], ['B', 'Three Heads: three skulls on one body, four arms, two of them raised.', heads], ['C', 'Grave Beast: a horned beast skull, a spiked back, soul fire in its chest.', beast]],
  dragon: [['A', 'Grave Wyrm: torn purple wings, curved horns, a long bone tail.', wyrm], ['B', 'Soul Dragon: bare bone wings, green soul fire in its ribs, mouth and tail.', soul], ['C', 'Bone King: a crown of spikes, wings in rags, shoulder plates, gold rings on the horns.', king]],
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const dir = new URL('../../../docs/proposals/art-redraw/bone-army/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  for (const [id, name] of [['abomination', 'Bone Abomination'], ['dragon', 'Skeleton Dragon']]) {
    const options = LOOKS[id].map(([label, idea, draw]) => ({ label, idea, parts: { body: draw() } }));
    console.log(name, options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}, ${o.parts.body.art.palette.length} colours`).join(' | '));
    fs.writeFileSync(new URL(id + '.json', dir), JSON.stringify({ id, name: `${name} (Morthul's army): pick a look`, zoom: 3, options }, null, 1));
  }
}
