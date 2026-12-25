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
  '.........g.........', '........GwG........', '........GwG........', '........GwG........', '........GwG........', '........GwG........',
  '.....ddbGwGbdd.....', '....dbbbGwGbbcd....', '...dbaabGwGbbccd...', '..dbaabbGwGbbbccd..', '..dbabbbGwGbbbccd..', '.dbabbbbGwGbbbbccd.',
  '.dbabbbbGwGbbbbccd.', 'dbbbbbbbGwGbbbbbccd', 'dccbbbbbGwGbbbbcccd', '.GgggbbbGwGbbbgggG.', '..bkgggbbbbbgggkc..', '..bkkkgggbgggkkkc..',
  '..bakkkkgggkkkkcc..', '..babkbkbbbkbkbcc..', '..babkbkbbbkbkbcc..', '.dbabkbkbbbkbkbccd.', '.dbabkbkbbbkbkbccd.', '.dbabkbkbbbkbkbccd.',
  '.dbabbbbbbbbbbbccd.', '.dcbbbbbabbbbbcccd.', '..ddcbbbabbbbccdd..', '....ddcbabbbcdd....', '......ddcbcdd......', '........ddd........']];
export const TORSO = [23, 26, [
  'dbbbbbbbbbbbbccd', 'dbbbbbbbbbbbbccd', 'dbabbbbbbbbbbccd', 'dbabbbbbbbbbbccd', 'dbabbbbbbbbbcccd', '.dbabbbbbbbbccd.', '.dcbbbbbbbbcccd.', '..dcbbbbbbbccd..', '..ddcbbbbbccdd..', '...ddcbbbccdd...', '...nnndddnnnN...', '..GgggwwwwgggG..', '..GGGGgwwgGGGG..', '..dbbbdeedbbcd..', '.dbabbdrrdbbccd.', '.dbbbd.rr.dbccd.', '..dbd..rr..dcd..', '.......rr.......', '.......ee.......']];
export const LEGS = [20, 41, [
  '....nnnnnN..NnnnNN....', '....dbbbcd..dbbbcd....', '....dbabcd..dbabcd....', '..dbbabbcd..dbabbcd...', '...ddbbcdd..dbbbcd....', '....dddddd..dddddd....', '....dbabcd..dbabcd....', '....dbabcd..dbabcd....', '....dbabcd..dbabcd....', '....dbbbcd..dbbbcd....', '...GggggG....GggggG...', '..dbaabbbd..dbaabbcd..', '.dbaabbbcd..dbbaabbcd.', 'dddddddddd..dddddddddd']];
// the sword arm = the free arm mirrored round x = 30.5: same plates, same heights, same gap to the body (user)
export const ARM_L = [12, 22, [
  '..........ddd.', '........ddbbbd', '......ddbaabbd', '...dddbaabbbcd', 'dddbbbbbbbbccd', '.ddccccccccccd', '...dddddddddd.', '.....GgggGG...', '......nnnnN...', '......nnnnN...', '......nnnnN...', '......nnnnN...', '.....dbabbcd..', '.....dbabbcd..', '.....dbabbcd..', '.....ddddddd..', '.....dbabbcd..', '.....dbbbbcd..', '......ddddd...', '.....dabbcd...', '.....ddddbd...', '.....dabbcd...', '......dddd....']];
export const GUARD = [11, 43, [
  'GGG..............', 'GwgGGG...........', '.GgwwgGGG........', '...GGgwwgGGG.....', '......GGgwwgGGG..', '.........GGgwwgGG', '............GGGGG']];
export const ARM_R = [37, 24, [
  '..dddd...', '.dbbbbd..', 'dbaabbcd.', 'dbabbbccd', 'dbbbbbccd', '.dccccccd', '..GgggGG.', '..nnnnN..', '..nnnNN..', '..nnnNN..', '.dbabbcd.', '.dbabbcd.', '.dbabbcd.', '.ddddddd.', '.dbabbcd.', '.dbbbbcd.', '..ddddd..', '..dabbcd.', '..dabdcd.', '..dbdbdc.', '...d.dd..']];
export const COLLAR = [18, 24, [
  '..................rrRe..', '................rrrRRe..', '......rr......rrrrRRe...', '.....erurr..rrrrrRRe....', '.....eerrurrrrrrRRe.....', '.......eerruurrRRe......',
  '.........eerrrRRe.......', '...........eerRe........', '.............ee.........']];
// the blade: leans down and out to the left, one row at a time; the last rows run to a point
const blade = () => { const m = []; for (let y = 46; y <= 64; y++) m.push([Math.round(16.6 - 0.5 * (y - 46)), y, y < 61 ? 'SxssS' : ['Sxss', 'Sxs', 'Sx', 'S'][y - 61]]); return m; };
// the cape, column by column: its upper and lower edge (read off the sketch), folds that run along it
const at = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; };
const TOP = [[34, 17], [38, 16], [42, 14.6], [47, 14], [50, 15], [53, 17], [56, 18.6], [60, 18.6], [65, 17], [69, 16.8], [72, 18], [74, 20], [76, 23], [78, 26]];
const LOW = [[34, 28], [42, 27], [46, 28.4], [50, 28], [54, 27], [58, 27.6], [62, 28], [64, 26.6], [66, 24.4], [68, 24.6], [70, 27], [71, 27.6], [72, 24.6], [74, 24.4], [76, 25.6], [78, 26.4]];
export function cape(cv, K) {
  const m = new Map();
  for (let x = 34; x <= 78; x++) {
    const a = Math.round(at(TOP, x)), b = Math.round(at(LOW, x));
    for (let y = a; y <= b; y++) {
      let col = b - y < Math.min(4, (66 - x) / 3) ? 'R' : 'r';                                                    // the shaded underside
      if (x > 47 && x < 62 && y === Math.round(20.5 + (x - 47) * 0.2)) col = 'R';                  // one fold
      if ((x > 42 && x < 49 || x > 64 && x < 71) && y === a + 2) col = 'u';                         // light on the two crests
      if (y === a || y === b) col = 'e';
      m.set(`${x},${y}`, K[col]);
    }
  }
  cv.lay(m, null);
}
const EDGE = { a: 'd', b: 'd', c: 'd', n: 'N', w: 'G', g: 'G', u: 'e', r: 'e', R: 'e', x: 'S', s: 'S' };
const outlined = (rows) => rows.map((row, y) => [...row].map((c, x) => ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const q = (rows[y + j] || '')[x + i]; return !q || q === '.'; }) ? EDGE[c] || c : c)).join(''));
export function hero(colours) {
  const cv = canvas(12), K = C(colours), lay = ([x, y, rows]) => cv.lay(typed(rows.length > 1 ? outlined(rows) : rows, K, x + 8, y), null);
  const shifted = { lay: (m) => cv.lay(new Map([...m].map(([k, v]) => { const [x, y] = k.split(','); return [`${+x + 8},${y}`, v]; })), null) };
  cape(shifted, K); lay(LEGS); lay(TORSO); lay(ARM_R);
  for (const [x, y, row] of blade()) lay([x, y, [row]]);
  lay(GUARD); lay(ARM_L); lay(COLLAR); lay(HEAD);
  return finish(cv);
}
// PICKED COLOURS (user): 'black armor, red scarf with some golden highlights', outline 'just a bit darker'
export const COLOURS = { a: '8088a0', b: '4a4f62', c: '3b3f50', d: '2b2e3c', n: '33364a', N: '2b2e3c', k: '14151d', w: 'ffe880', g: 'f2b63c', G: 'b87424', u: 'f07850', r: 'c8403a', R: 'a02f36', e: '7a2430', x: 'f4f2ea', s: 'c4cad8', S: '7f88a2' };
export const options = [
  ['A', 'Black armour, a red scarf, golden highlights, and a slightly darker outline. Cleaner, with longer arms.', COLOURS],
].map(([label, idea, colours]) => ({ label, idea, parts: { body: hero(colours) } }));
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [n, p] of Object.entries({ HEAD, TORSO, LEGS, ARM_L, GUARD, ARM_R, COLLAR })) p[2].forEach((r, i) => { if (r.length !== p[2][0].length) throw new Error(`${n} row ${i}: ${r.length} letters`); });
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  const dir = new URL('../../../docs/proposals/art-redraw/first-hero/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL('looks.json', dir), JSON.stringify({ id: 'first_hero', note: 'first_hero4', name: 'Final boss, the First Hero: black, red and gold', zoom: 3, verdict: true, options }, null, 1));
}
