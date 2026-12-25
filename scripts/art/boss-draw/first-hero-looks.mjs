// FLOOR 200, the FINAL BOSS: THE FIRST HERO (user, 2026-12-25: 'I dont want the dragons', picked this idea): a hero who
// reached the bottom long ago and never left.
// ROUND 1 (tall armoured knights with small heads) REFUSED: 'I want him to look only 2x of the current hero. Also i dont like
// these designs'. ROUND 2 = built exactly like a hero, two times the size: head 28 x 26 on a body 20 wide, 46 tall (the
// Knight: 14 x 13, 10 wide, 23 tall), tiny arms, simple tall eyes, the right side a shade darker. Same 3x pixels.
// Usage: node scripts/art/boss-draw/first-hero-looks.mjs   -> docs/proposals/art-redraw/first-hero/looks.json
import fs from 'node:fs';
import { canvas, poly, line } from './kit.mjs';
import { C, finish } from './kraken-looks.mjs';

// middle x = 52, floor y = 84, head y 38-64, body y 62-84
const dot = (cv, pts, col) => cv.lay(line(pts, col), null);
const box = (cv, x, y, w, h, col) => { const m = new Map(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.set(`${x + i},${y + j}`, col); cv.lay(m, null); };
// a flat shape shaded like the heroes: the last `band` pixels before its right edge are darker
const solid = (cv, pts, fill, dark, edge, band = 3) => {
  const cells = poly(pts, fill), out = new Map(cells);
  if (dark) for (const k of cells.keys()) { const [x, y] = k.split(',').map(Number); if (!cells.has(`${x + band + 1},${y}`) || !cells.has(`${x + band - 1},${y + 2}`)) out.set(k, dark); }
  cv.lay(out, edge);
};
const boots = (cv, K, x = 43) => { for (const [a, w] of [[x, 8], [x + 10, 8]]) { solid(cv, [[a + 1, 76], [a + w - 1, 76], [a + w - 1, 80], [a + 1, 80]], K.l, K.L, K.o, 1); solid(cv, [[a, 79], [a + w, 79], [a + w, 84], [a, 84]], K.t, null, K.T); } };
const HEAD = [[45, 38], [59, 38], [63, 41], [66, 46], [66, 57], [62, 62], [58, 64], [46, 64], [42, 62], [38, 57], [38, 46], [41, 41]];

// A: THE BROKEN KNIGHT: the Knight's own round helmet; the right side is broken open and only darkness looks out
function A() {
  const cv = canvas(), K = C({ o: '3a2e4a', s: 'c4cad8', d: '8e96ac', D: '5a6078', r: 'c8403a', R: '7a2030', u: 'f07850', k: '1a1020', e: 'e0559a', E: 'e986b2', g: 'f2b63c', G: 'b86a1e', w: 'f4f2ea', l: '8e96ac', L: '5a6078', t: '7a4e2e', T: '4a2e22' });
  solid(cv, [[43, 62], [61, 62], [67, 74], [70, 82], [66, 80], [63, 84], [60, 80], [44, 80], [41, 84], [38, 80], [34, 82], [37, 73]], K.R, null, K.o); // cape
  boots(cv, K);
  solid(cv, [[43, 62], [61, 62], [62, 78], [42, 78]], K.r, K.R, K.R, 4);
  box(cv, 42, 72, 20, 3, K.G); box(cv, 43, 73, 17, 1, K.g); box(cv, 50, 72, 4, 3, K.g);
  solid(cv, [[38, 63], [44, 63], [44, 73], [38, 73]], K.s, K.d, K.o, 1); solid(cv, [[60, 63], [67, 63], [67, 73], [60, 73]], K.d, K.D, K.o, 1);
  solid(cv, [[38, 71], [44, 71], [44, 76], [38, 76]], K.D, null, K.o);
  // greatsword held upright beside him
  solid(cv, [[72, 38], [75, 42], [75, 69], [69, 69], [69, 42]], K.s, K.d, K.o, 1); dot(cv, [[71, 43], [71, 66]], K.w);
  solid(cv, [[65, 68], [79, 68], [79, 71], [65, 71]], K.g, null, K.G); solid(cv, [[70, 71], [74, 71], [74, 79], [70, 79]], K.t, null, K.T); solid(cv, [[69, 78], [75, 78], [75, 82], [69, 82]], K.g, null, K.G);
  solid(cv, [[66, 71], [74, 71], [74, 76], [66, 76]], K.D, null, K.o);
  // plume, helmet
  solid(cv, [[50, 40], [51, 34], [57, 31], [65, 33], [70, 39], [71, 48], [68, 53], [66, 46], [62, 41]], K.r, K.R, K.R, 2); dot(cv, [[55, 34], [61, 35], [66, 40]], K.u);
  solid(cv, HEAD, K.s, K.d, K.o, 5);
  dot(cv, [[42, 45], [44, 42], [47, 41]], K.w);
  for (const x of [41, 47]) box(cv, x, 49, 4, 6, K.k);          // the Knight's eye holes
  for (const x of [43, 47]) box(cv, x, 58, 2, 2, K.D);
  solid(cv, [[53, 44], [56, 46], [58, 42], [61, 45], [66, 46], [66, 57], [62, 62], [58, 60], [55, 61], [56, 57], [52, 56], [54, 52], [51, 49]], K.k, null, K.o); // the hole
  box(cv, 57, 49, 3, 6, K.e); box(cv, 57, 50, 1, 3, K.E);       // the eye in the dark
  dot(cv, [[52, 43], [50, 41], [51, 39]], K.D); dot(cv, [[52, 57], [50, 60], [51, 62]], K.D);
  return finish(cv);
}
// B: THE FORGOTTEN BOY: a bare face like the Archer's, wild white hair, a long torn blue scarf, a broken sword
function B() {
  const cv = canvas(), K = C({ o: '3a2e4a', h: 'f4f2ea', d: 'c4cad8', D: '8e96ac', p: 'f4c9a0', P: 'c98d68', k: '1a1020', e: 'e0559a', b: '3b5fc4', B: '24306e', u: '6f9bea', n: '44385f', N: '2c2238', g: 'f2b63c', G: 'b86a1e', s: 'c4cad8', w: 'f4f2ea', l: '5a6078', L: '46465c', t: '7a4e2e', T: '4a2e22' });
  solid(cv, [[46, 64], [38, 64], [30, 60], [22, 62], [16, 58], [19, 65], [15, 68], [23, 70], [31, 68], [38, 72], [46, 71]], K.b, null, K.B); dot(cv, [[23, 64], [30, 63], [37, 67]], K.u); // scarf tail
  boots(cv, K);
  solid(cv, [[43, 62], [61, 62], [62, 78], [59, 80], [57, 77], [53, 80], [49, 77], [45, 80], [42, 78]], K.n, K.N, K.N, 4);
  box(cv, 42, 73, 20, 2, K.t); box(cv, 50, 72, 4, 4, K.g); box(cv, 51, 73, 2, 2, K.G);
  solid(cv, [[38, 65], [44, 65], [44, 73], [38, 73]], K.n, null, K.N); solid(cv, [[60, 65], [67, 65], [67, 73], [60, 73]], K.N, null, K.N);
  box(cv, 39, 73, 4, 3, K.p); 
  solid(cv, [[68, 70], [76, 70], [76, 58], [74, 55], [73, 58], [71, 53], [68, 56]], K.s, K.D, K.o, 1); dot(cv, [[70, 58], [70, 68]], K.w); // broken sword
  solid(cv, [[65, 69], [79, 69], [79, 72], [65, 72]], K.g, null, K.G); solid(cv, [[70, 72], [74, 72], [74, 80], [70, 80]], K.t, null, K.T); box(cv, 67, 73, 6, 3, K.p); box(cv, 67, 75, 6, 1, K.P);
  solid(cv, [[42, 61], [62, 61], [64, 65], [60, 69], [44, 69], [40, 65]], K.b, null, K.B); dot(cv, [[44, 64], [50, 66], [55, 66]], K.u);
  solid(cv, [[38, 44], [34, 50], [37, 52], [33, 59], [38, 59], [40, 64], [64, 64], [66, 59], [71, 60], [68, 53], [71, 50], [66, 44]], K.d, null, K.o); // hair behind
  solid(cv, [[41, 45], [63, 45], [64, 57], [60, 63], [44, 63], [40, 57]], K.p, K.P, null, 1);
  for (const x of [45, 56]) box(cv, x, 51, 3, 7, K.k); box(cv, 56, 52, 3, 5, K.e); box(cv, 57, 53, 1, 2, K.h);
  for (const p of [[[57, 58], [57, 61]], [[59, 57], [60, 60]], [[60, 52], [62, 50]]]) dot(cv, p, K.e); // what grows out of his eye
  dot(cv, [[50, 60], [53, 60]], K.P);
  solid(cv, [[38, 57], [37, 45], [35, 42], [40, 41], [41, 36], [46, 38], [50, 33], [54, 37], [60, 34], [61, 39], [67, 39], [66, 44], [68, 48], [66, 58], [63, 52], [61, 47], [59, 52], [55, 46], [52, 51], [49, 46], [45, 51], [43, 47], [41, 52]], K.h, K.d, K.o, 3);
  dot(cv, [[43, 43], [46, 41]], K.d); dot(cv, [[52, 40], [53, 44]], K.d); dot(cv, [[59, 42], [60, 45]], K.D);
  return finish(cv);
}
// C: THE MASKED HERO: a cracked white mask, long black hair, a red coat with gold, a long thin blade
function D() {
  const cv = canvas(), K = C({ o: '2c2238', h: '3b3c51', H: '46465c', x: '5a6078', m: 'f4ecd7', M: 'b8ac90', k: '1a1020', e: '7a4fc0', E: 'c2a7e3', r: 'c8403a', R: '7a2030', u: 'f07850', g: 'f2b63c', G: 'b86a1e', s: 'c4cad8', d: '8e96ac', w: 'f4f2ea', l: '46465c', L: '3b3c51', t: '3b3c51', T: '2c2238' });
  solid(cv, [[40, 44], [36, 52], [34, 64], [31, 74], [36, 72], [37, 78], [41, 73], [63, 73], [67, 78], [68, 72], [73, 74], [70, 64], [68, 52], [64, 44]], K.h, null, K.o); // long hair
  dot(cv, [[37, 60], [36, 68]], K.x); dot(cv, [[68, 60], [69, 67]], K.H);
  boots(cv, K);
  solid(cv, [[43, 62], [61, 62], [64, 81], [60, 79], [54, 81], [53, 76], [51, 76], [50, 81], [44, 79], [40, 81]], K.r, K.R, K.R, 4);
  dot(cv, [[50, 65], [50, 79]], K.g); dot(cv, [[53, 65], [53, 79]], K.G);
  box(cv, 43, 71, 18, 3, K.o); box(cv, 50, 71, 4, 3, K.g);
  solid(cv, [[38, 64], [45, 64], [44, 73], [37, 73]], K.r, null, K.R); solid(cv, [[60, 64], [67, 64], [68, 73], [60, 73]], K.R, null, K.o); box(cv, 37, 72, 7, 2, K.g); box(cv, 61, 72, 7, 2, K.G);
  box(cv, 39, 74, 4, 3, K.m);
  solid(cv, [[74, 32], [77, 38], [76, 54], [74, 70], [70, 70], [72, 54], [73, 40]], K.s, null, K.x); dot(cv, [[74, 38], [74, 52], [72, 67]], K.w);
  solid(cv, [[67, 69], [77, 69], [77, 72], [67, 72]], K.g, null, K.G); solid(cv, [[69, 72], [73, 72], [72, 82], [68, 82]], K.R, null, K.o); box(cv, 66, 74, 6, 3, K.m); box(cv, 66, 76, 6, 1, K.M);
  solid(cv, HEAD, K.h, null, K.o);
  solid(cv, [[42, 46], [62, 46], [63, 55], [60, 61], [55, 65], [49, 65], [44, 61], [41, 55]], K.m, K.M, K.M, 1); // mask
  for (const x of [45, 56]) box(cv, x, 51, 3, 7, K.k); box(cv, 56, 53, 3, 3, K.e); box(cv, 57, 54, 1, 1, K.E); box(cv, 45, 53, 3, 3, K.e); box(cv, 46, 54, 1, 1, K.E);
  dot(cv, [[57, 58], [57, 63]], K.e); dot(cv, [[60, 48], [58, 50], [60, 53], [61, 57]], K.k);     // a dark tear, a crack
  dot(cv, [[43, 58], [45, 60]], K.r); dot(cv, [[43, 60], [44, 61]], K.r); box(cv, 51, 47, 2, 4, K.r); // red war paint
  solid(cv, [[38, 56], [38, 46], [41, 41], [45, 38], [59, 38], [63, 41], [66, 46], [66, 56], [63, 52], [61, 47], [57, 49], [53, 45], [49, 49], [44, 47], [41, 53]], K.H, K.h, K.o, 4); dot(cv, [[42, 44], [45, 41], [49, 40]], K.x);
  solid(cv, [[59, 38], [63, 33], [70, 34], [66, 38], [71, 41], [64, 43]], K.r, null, K.R);              // ribbon
  return finish(cv);
}
export const options = [
  ['A', 'The Broken Knight: the same round helmet as your Knight. One side is broken open, and something in the dark looks out.', A()],
  ['B', 'The Forgotten Boy: a young hero with a bare face, wild white hair, a long torn scarf and a broken sword. One eye is already taken.', B()],
  ['C', 'The Masked Hero: a cracked white mask, long dark hair, a red coat and a long thin blade.', D()],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  const dir = new URL('../../../docs/proposals/art-redraw/first-hero/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL('looks.json', dir), JSON.stringify({ id: 'first_hero', note: 'first_hero2', name: 'Final boss, the First Hero: 2x a hero', zoom: 3, options }, null, 1));
}
