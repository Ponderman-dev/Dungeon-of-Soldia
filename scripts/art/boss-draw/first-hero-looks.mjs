// FLOOR 200, the FINAL BOSS: THE FIRST HERO, drawn from the USER'S OWN SKETCH (2026-12-25): a knight 2x a hero's height, round
// helmet with a tall crest, V-shaped brim, four slits, long chin; one spiky and one round shoulder; slim waist; pointed
// boots; a big sword held low, pointing down and out; a long torn cape blowing to the right.
// RULES (user): NO DARK OUTLINES (an edge = one step darker than that part's own colour), NO SIMPLE SHAPES (typed pixel
// by pixel, in layers that can become moving parts), 2x a hero (rounds 1 and 2 were refused, see bosses.md).
// Usage: node scripts/art/boss-draw/first-hero-looks.mjs   -> docs/proposals/art-redraw/first-hero/looks.json
import fs from 'node:fs';
import { canvas, typed } from './kit.mjs';
import { C, finish } from './kraken-looks.mjs';

// Letters: a b c d = armour light / base / shade / edge; n N = mail; w g G = gold light / base / edge; k = inside the helmet;
// u r R e = cape light / base / shade / edge; x s S = blade light / base / edge
export const HEAD = [21, 0, [
  '.........g.........', '........wgG........', '........wgG........', '........wgG........', '........wgG........', '........wgG........',
  '.....ddbwgGbdd.....', '....dbbbwgGbbcd....', '...dbaabwgGbbccd...', '..dbaabbwgGbbbccd..', '..dbabbbwgGbbbccd..', '.dbabbbbwgGbbbbccd.',
  '.dbabbbbwgGbbbbccd.', 'dbbbbbbbwgGbbbbbccd', 'dccbbbbbwgGbbbbcccd', '.dddcbbbbgGbbbcddd.', '..bkddcbbbbbcddkc..', '..bkkkddcbcddkkkc..',
  '..bakkkkdddkkkkcc..', '..babkakbbbkckbcc..', '..babkakbbbkckbcc..', '.dbabkakbbbkckbccd.', '.dbabkakbbbkckbccd.', '.dbabkakbbbkckbccd.',
  '.dbabbbbbbbbbbbccd.', '.dcbbbbbabbbbbcccd.', '..ddcbbbabbbbccdd..', '....ddcbabbbcdd....', '......ddcbcdd......', '........ddd........']];
export const TORSO = [23, 26, [
  'dbbbbbbbbbbbbccd', 'dbbbbbbbbbbbbccd', 'dbabbbbbbbbbbccd', 'dbabbbbbbbbbbccd', 'dbaabbbbbbbbcccd', '.dbabbbdbbbbccd.', '.dcbbbddcbbcccd.',
  '..ddcnnnnncddd..', '..nbddnnnddccN..', '..nnbbddnddcNN..', '..nnnbbbdccNNN..', '..GggggwwgggGG..', '..GGGGgwgGGGGG..',
  '..dbbbdeedbbcd..', '.dbabbdrRdbbccd.', '.dbbbd.rR.dbccd.', '..dbd..rR..dcd..', '.......eR.......', '........e.......']];
export const LEGS = [20, 41, [
  '....nnnnnN..NnnnNN....', '....dbbbcN..Ndbbcd....', '...dbabbcd..dbabbcd...', '..ddbabbcd..dbabbcdd..', '....dbbcdn..ndbbcd....', '....ndddnn..nndddN....',
  '....dbabcd..dbabcd....', '....dbabcd..dbabcd....', '....dbabcd..dbabcd....', '....dbbbcd..dbbbcd....', '...dGggggG..GggggGd...', '..dbaabbbd..dbaabbcd..',
  '.dbaabbbcd..dbbaabbcd.', 'dddddddddd..dddddddddd']];
export const ARM_L = [14, 21, [
  '..........ddd.', '.......dddbabd', 'dd...ddbaaabbd', '.dbddbaabbbbbd', '..dbaabbbbbccd', 'ddccbbbbbbbccd', '..dddccccccdd.', '.....GgggggG..', '......nnnnN...', '......nnnnN...',
  '.....dbbbcd...', '.....dabbcd...', '....dbabbccd..', '....ddddddd...', '.....babbc....', '.....bdbdc....', '.....cdcdc....']];
export const GUARD = [13, 35, [
  '.GG..............', 'GwggG............', '.GgwggGG.........', '..GGggwwggGG.....', '....GGGggwwggG...', '.......GGGggggGG.', '..........GGGggG.', '.............GG..']];
export const ARM_R = [37, 24, [
  '..dddd...', '.dbbbbd..', 'dbaabbcd.', 'dbabbbccd', 'dbbbbbccd', '.dccccccd', '..GgggGG.', '..nnnnN..', '..nnnNN..', '.dbabbcd.', '.ddddddd.', '.dbabbcd.', '.ddddddd.',
  '.dbbbbcd.', '..babbc..', '..bdbdc..', '..cdcdc..']];
export const COLLAR = [18, 24, [
  '..................rrRe..', '................rrrRRe..', '......rr......rrrrRRe...', '.....erurr..rrrrrRRe....', '.....eerrurrrrrrRRe.....', '.......eerruurrRRe......',
  '.........eerrrRRe.......', '...........eerRe........', '.............ee.........']];
// the blade: leans down and out to the left, one row at a time; the last rows run to a point
const blade = () => { const m = []; for (let y = 38; y <= 60; y++) m.push([Math.round(18.6 - 0.38 * (y - 38)), y, y < 57 ? 'SxssS' : ['Sxss', 'Sxs', 'Sx', 'S'][y - 57]]); return m; };
// the cape, column by column: its upper and lower edge (read off the sketch), folds that run along it
const at = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; };
const TOP = [[34, 17], [38, 16], [42, 14.6], [47, 14], [50, 15], [53, 17], [56, 18.6], [60, 18.6], [65, 17], [69, 16.8], [72, 18], [74, 20], [76, 23], [78, 26]];
const LOW = [[34, 28], [42, 27], [46, 28.4], [50, 28], [54, 27], [58, 27.6], [62, 28], [64, 26.6], [66, 24.4], [68, 24.6], [70, 27], [71, 27.6], [72, 24.6], [74, 24.4], [76, 25.6], [78, 26.4]];
export function cape(cv, K) {
  const m = new Map();
  for (let x = 34; x <= 78; x++) {
    const a = Math.round(at(TOP, x)), b = Math.round(at(LOW, x));
    for (let y = a; y <= b; y++) {
      const f = (y - a) / Math.max(1, b - a), wave = 0.1 * Math.sin(x / 4.2);
      let col = f > 0.72 + wave ? 'R' : 'r';
      if (x > 45 && x < 70 && Math.abs(f - 0.46 - wave) * (b - a) < 0.55) col = 'R';               // a fold along the middle
      if ((x > 41 && x < 53 || x > 60 && x < 72) && y === a + 2) col = 'u';                         // light on the two crests
      if (y === a || y === b) col = 'e';
      m.set(`${x},${y}`, K[col]);
    }
  }
  cv.lay(m, null);
}
export function hero(colours) {
  const cv = canvas(12), K = C(colours), lay = ([x, y, rows]) => cv.lay(typed(rows, K, x + 8, y), null);
  const shifted = { lay: (m) => cv.lay(new Map([...m].map(([k, v]) => { const [x, y] = k.split(','); return [`${+x + 8},${y}`, v]; })), null) };
  cape(shifted, K); lay(LEGS); lay(TORSO); lay(ARM_R);
  for (const [x, y, row] of blade()) lay([x, y, [row]]);
  lay(GUARD); lay(ARM_L); lay(COLLAR); lay(HEAD);
  return finish(cv);
}
const GOLD = { w: 'ffe880', g: 'f2b63c', G: 'cf8a2c' }, BLADE = { x: 'f4f2ea', s: 'c4cad8', S: '98a1b8' };
export const options = [
  ['A', 'Your Knight\'s colours: pale steel, gold and a red cape.', { a: 'f4f2ea', b: 'c4cad8', c: '9fa8be', d: '7f88a2', n: '6f7890', N: '5a6078', k: '3b3c51', ...GOLD, u: 'f07850', r: 'c8403a', R: 'a83238', e: '8f2a34', ...BLADE }],
  ['B', 'Fallen: deep blue steel, gold and a violet cape.', { a: '9ab8ea', b: '5f7fc8', c: '4a68b0', d: '3d5798', n: '5a6078', N: '4c5168', k: '24306e', ...GOLD, u: 'a884e0', r: '7a4fc0', R: '6742a8', e: '573892', ...BLADE }],
  ['C', 'Forgotten: old bone-white armour, worn gold and a sea-green cape.', { a: 'fffaf0', b: 'efe6cf', c: 'd3c7a8', d: 'b8ac90', n: '9a8c70', N: '83765c', k: '4a3a34', ...GOLD, u: 'a4dfe4', r: '5fa3b0', R: '4c8c9a', e: '3f7886', ...BLADE }],
].map(([label, idea, colours]) => ({ label, idea, parts: { body: hero(colours) } }));
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [n, p] of Object.entries({ HEAD, TORSO, LEGS, ARM_L, GUARD, ARM_R, COLLAR })) p[2].forEach((r, i) => { if (r.length !== p[2][0].length) throw new Error(`${n} row ${i}: ${r.length} letters`); });
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  const dir = new URL('../../../docs/proposals/art-redraw/first-hero/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL('looks.json', dir), JSON.stringify({ id: 'first_hero', note: 'first_hero3', name: 'Final boss, the First Hero: your sketch', zoom: 3, options }, null, 1));
}
