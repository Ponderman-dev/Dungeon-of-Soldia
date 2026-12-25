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
const RAGS = [[34, 28], [42, 27], [46, 29], [48, 24.6], [52, 28.6], [55, 23], [59, 27.6], [62, 22], [66, 26], [69, 21], [73, 25], [75, 22.6], [78, 25]]; // deep tears
export function cape(cv, K, torn) {
  const m = new Map();
  for (let x = 34; x <= 78; x++) {
    const a = Math.round(at(TOP, x)), b = Math.round(at(torn ? RAGS : LOW, x));
    for (let y = a; y <= b; y++) {
      let col = b - y < Math.min(4, (66 - x) / 3) ? 'R' : 'r';                                                    // the shaded underside
      if (x > 47 && x < 62 && y === Math.round(20.5 + (x - 47) * 0.2)) col = 'R';                  // one fold
      if ((x > 42 && x < 49 || x > 64 && x < 71) && y === a + 2) col = 'u';                         // light on the two crests
      if (y === a || y === b || torn && (y > at(RAGS, x - 1) || y > at(RAGS, x + 1))) col = 'e';
      m.set(`${x},${y}`, K[col]);
    }
  }
  cv.lay(m, null);
}
const EDGE = { a: 'd', b: 'd', c: 'd', n: 'N', w: 'G', g: 'G', u: 'e', r: 'e', R: 'e', x: 'S', s: 'S', h: 'H', p: 'P' };
const outlined = (rows) => rows.map((row, y) => [...row].map((c, x) => ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const q = (rows[y + j] || '')[x + i]; return !q || q === '.'; }) ? EDGE[c] || c : c)).join(''));
// ---- VARIATIONS (user: 'lets make variations of his design'): same knight, other SHAPES ----
const swap = ([x, y, rows], changes) => [x, y, rows.map((r, i) => changes[i] ?? r)];
const mirror = ([x, y, rows], from = 0, to = 99, axis = 61) => { const w = rows[0].length; return [axis - x - w + 1, y + from, rows.slice(from, to).map((r) => [...r].reverse().join('')), 'whole']; };
const pad = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)); return [x, y, rows.map((r) => r.padEnd(w, '.'))]; };
const cutTop = ([x, y, rows], n) => [x, y + n, rows.slice(n)];
const noTop = Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [i, '...................']));
const EMBER = { 19: '..babybybbbybybcc..', 20: '..babybybbbybybcc..' }; // a glow behind the slits
// B: gold wings on the helmet instead of the tall crest
const WING = pad([12, 1, ['ggg', 'gwwgg', '.gwwwgg', '.GgwwwwgG', '..GGgwwwgG', '.gwwGGgwwgG', '..gwwwgGgwg', '..GgwwwwgGg', '...GGgwwwgG', '....gwGggwg', '....GgwwgGg', '.....GGgwwg', '.......GGgG']]);
const HEAD_B = swap(HEAD, { ...noTop, ...EMBER });
// C: a long red plume, two round shoulders, a long red tabard with a gold hem
const HEAD_C = [HEAD[0], HEAD[1], HEAD[2].map((r, i) => (i < 6 ? noTop[0] : i < 16 ? r.replace('GwG', 'bbb') : r))];
const PLUME = pad([29, 1, ['..eeeeeee', 'eerrrrrrree', 'errruuuurrrree', 'erRrrrruuurrrre', '.eeRRrrrruuurrre', '...eeRRrrrruurrre', '.....eeRRrrrruurre', '.......eeRRrrrurrre', '.........eRRrrrurre', '..........eRrrrurrre', '...........eRrrrrrre',
  '............eRrrrrre', '............eRrrrrre', '............eRRrrre', '.............eRrrre', '.............eRrre', '..............eRre', '..............eRe', '...............e']]);
const TABARD = [26, 39, ['.errrrrRe.', '.erurrrRe.', '.erurrrRe.', 'errurrrrRe', 'errurrrrRe', 'errurrrrRe', 'errrrrrrRe', 'GgrrrrrRgG', '.GggrrggG.', '...GggG...']];
// D: the helmet is broken open on one side and an ember eye looks out; snapped crest, two spiked shoulders, a black sword
const HEAD_D = swap(HEAD, { ...noTop, 3: '..........G........', 4: '.........wG........', 5: '........GwG........',
  12: '.dbabbbbGwGbbbakkd.', 13: 'dbbbbbbbGwGbbakkkkd', 14: 'dccbbbbbGwGbakkkkkd', 15: '.GgggbbbGwGakkkkkd.', 16: '..bkgggbbbbakkkkd..', 17: '..bkkkgggbgakyykd..', 18: '..bakkkkgggakyyyd..',
  19: '..babkbkbbbbakykd..', 20: '..babkbkbbbakkkkd..', 21: '.dbabkbkbbbbakkkcd.', 22: '.dbabkbkbbbkbakccd.', 23: '.dbabkbkbbbkbbaccd.' });
const BLACK = { y1: 46, row: 'dabybcd', tip: ['dabycd', 'dabcd', 'dbcd', 'dcd'] };
// E: THE OLD WANDERER (user: 'a new design that looks like slave knight gael from ds3'): OUR OWN old knight with that mood: a ragged red
// hood and mantle, face in shadow, stringy grey beard (a white beard on bright red = Santa, a pointed cap = a gnome), a tired face with ember eyes, black armour under it, a heavy chipped sword with a blunt end
const HEAD_E = pad([20, 2, ['.........eee', '.......eerrre', '......errrrrRe', '.....erurrrrrRe', '....erurrrrrrrRe', '...erurrrrrrrrrRe', '..errurrrrrrrrrRRe', '..erurrreeeeerrrRe', '.errurreQQQQQerrrRe', '.erurreQQQQQQQerrRRe', '.erurreQQqqqQQerrRRe', 'errurreQyyqyyQerrrRRe', 'errurreQQqPqQQerrrRRe', 'errrrreQPqPqPQerrrRRe', 'erRrrreHqPPPqHerrrRRe', 'erRrrrehHhhhHherrRRRe', 'eeRrrrehhQQQhheRrrRee', '.eeRrreHhHhHhHerrRee', '..eerreHhHhHhHerree', '....eeeHhHhHhHeee', '.......HhHhHhH', '.......HhHhH.H', '........HhHh', '........HhH.H', '.........Hh', '.........H']]);
const MANTLE = pad([15, 21, ['......eeee............eeee', '....eerrrreeeeeeeeeeeerrrree', '...errurrrrrrrrrrrrrrrrrrrRe', '..errurrrrrrrrrrrrrrrrrrrrrRRe', '..erurrrrrrrrrrrrrrrrrrrrrrRRe', '.errrrrrrrrrrrrrrrrrrrrrrrrrRRe', '.errRrrrerrrrrrrrrrrrrerrrRrRRe', '..eRe.ere.errRrrrrrrre.eRre.eRe', '...e...e...eRerrrreRe...e....e', '............e.eRRe.e', '................e']]);
const RAG = [24, 39, ['errrrrrrrrrrRe', 'errrrrrrrrrrRe', 'errrRrrrrRrrRe', 'errrRrrrrRrrRe', 'errrRrrrrRrrRe', 'errrRrrrrRrrRe', 'erreRrrrreRrRe', 'ere.eRrre.eRre', 'ere..erre..ere', '.e...ere....e.', '......e.......']];
const DULL = [GUARD[0], GUARD[1], GUARD[2].map((q) => q.replace(/[wgG]/g, (l) => ({ w: 'a', g: 'c', G: 'd' })[l]))];
const CLEAVER = { row: 'SxssssS', chips: { 50: 'SxsssS', 51: 'SxssS', 55: 'SxsssS', 60: 'SxssS', 61: 'SxsssS' }, tip: ['SxssssS', 'SxsssS', 'SxsS', 'SS'] };
const LOOK = { E: { head: HEAD_E, over: [RAG], round: true, torn: true, sword: CLEAVER, guard: DULL, collar: MANTLE }, A: {}, B: { head: HEAD_B, behind: [WING, mirror(WING, 0, 99, 60)] }, C: { head: HEAD_C, plume: PLUME, over: [TABARD], round: true }, D: { head: HEAD_D, spikes: true, torn: true, sword: BLACK } };
export function hero(colours, look = {}) {
  const cv = canvas(12), K = C(colours), lay = ([x, y, rows, whole]) => cv.lay(typed(rows.length > 1 && !whole ? outlined(rows) : rows, K, x + 8, y), null);
  const shifted = { lay: (m) => cv.lay(new Map([...m].map(([k, v]) => { const [x, y] = k.split(','); return [`${+x + 8},${y}`, v]; })), null) };
  if (look.cape) sewn(shifted, K, look.cape); else cape(shifted, K, look.torn); lay(LEGS); lay(TORSO); for (const p of look.over || []) lay(p);
  if (look.spikes) { lay(cutTop(ARM_R, 7)); lay(mirror(ARM_L, 0, 9)); } else lay(ARM_R);
  if (look.sword) { const { row, tip } = look.sword; for (let y = 46; y <= 64; y++) lay([Math.round(15.6 - 0.5 * (y - 46)), y, [y < 61 ? (look.sword.chips || {})[y] || row : tip[y - 61]]]); } else for (const [x, y, row] of blade()) lay([x, y, [row]]);
  lay(look.guard || GUARD); if (look.round) { lay(cutTop(ARM_L, 8)); lay(mirror(ARM_R, 0, 7)); } else lay(ARM_L);
  lay(look.collar || COLLAR); for (const p of look.behind || []) lay(p); if (look.plume) lay(look.plume); lay(look.head || HEAD);
  return finish(cv);
}
// F: PICKED (user note): 'E but D sword. And dont make beard. make it armor inside the hoode': the helmet (gold brim, four slits, chin) in the hood
const HEAD_F = pad([20, 2, ['.........eee', '.......eerrre', '......errrrrRe', '.....erurrrrrRe', '....erurrrrrrrRe', '...erurrrrrrrrrRe', '..errurrrrrrrrrRRe', '..errueeeeeeeeerRRe', '.erueQQQQQQQQQQQerRRe', '.erueQQdbbbbbcdQerRRe', '.erueQdabbbbbcdQerRRe', 'errueggGbbbbbGggerRRe', 'erruekkggbbbggkkerRRe', 'erruekyykgggkyykerRRe', 'errueakykbbbkykcerRRe', 'errueakbkbbbkbkcerRRe', 'errueakbkbabkbkcerRRe', 'erRreQdbbbabbcdQerRRe', '.eRrreQdbbabcdQerrRe.', '..eRrreQdbbcdQerrRe..', '....eeeeQdddQeeee....']]);
const F = { head: HEAD_F, over: [RAG], round: true, torn: true, sword: BLACK, collar: MANTLE };
// 'gimme more variation of the hood and cape color': u light, r cloth, R fold, e edge, Q the shadow inside the hood
const CLOTH = {
  A: { u: 'b04a44', r: '8c3038', R: '732735', e: '5c2130', Q: '32202a' }, B: { u: 'f07850', r: 'c8403a', R: 'a02f36', e: '7a2430', Q: '3a1c26' }, C: { u: 'a884e0', r: '6c46b0', R: '583899', e: '452b7c', Q: '271c40' },
  D: { u: '6f9bea', r: '3b5fc4', R: '3150a8', e: '273f88', Q: '1c2444' }, E: { u: '8cb06a', r: '4c7a48', R: '3e663f', e: '305235', Q: '1c2c24' }, F: { u: 'f4f2ea', r: 'cfcad0', R: 'b0aab6', e: '8c8698', Q: '3a3644' } };
// PICKED COLOURS (user): 'black armor, red scarf with some golden highlights', outline 'just a bit darker'
const FADED = { u: 'b04a44', r: '8c3038', R: '732735', e: '5c2130', h: 'a3a5b4', H: '797b90', q: 'b08a74', P: '80604f', Q: '32202a', w: 'b8a27a', g: '94805a', G: '6f5e44' }; // E: old cloth, dull metal
export const COLOURS = { a: '8088a0', b: '4a4f62', c: '3b3f50', d: '2b2e3c', n: '33364a', N: '2b2e3c', k: '14151d', y: 'f07850', h: 'e6e4ea', H: 'a9afc0', p: 'd9a886', P: 'a87a60', w: 'ffe880', g: 'f2b63c', G: 'b87424', u: 'f07850', r: 'c8403a', R: 'a02f36', e: '7a2430', x: 'f4f2ea', s: 'c4cad8', S: '7f88a2' };
export const VARIATIONS = LOOK; // the round before (A-E): hero(COLOURS, LOOK.B) ...
// ---- HOODS (user: 'can we change how the hood looks? also more detail on the hoods'). A hood = rows above the face, then one
// [left, right] pair of 6 letters per face row; the face (11 wide) starts at x = 25, y = 10.
const FACE = ['QQQQQQQQQQQ', 'QQdbbbbbcdQ', 'QdabbbbbcdQ', 'ggGbbbbbGgg', 'kkggbbbggkk', 'kyykgggkyyk', 'akykbbbkykc', 'akbkbbbkbkc', 'akbkbabkbkc', 'QdbbbabbcdQ', 'eQdbbabcdQe', 'reQdbbcdQer', 'eeeQdddQeee'];
const hood = (top, sides, face = {}, below = []) => pad([19, 10 - top.length, [...top, ...FACE.map((f, i) => sides[i][0] + (face[i] ?? f) + sides[i][1]), ...below]]);
const HOODS = {
  // A: gold trim round the opening, deep folds, a clasp with an ember stone under the chin
  A: hood(['..........eee', '........eerrRee', '......eerurrrRRe', '.....erurrrrRrRRe', '....erurrrRrrRrRRe', '...erurrrRrrrrRrRRe', '..erurrrRrrrrrrRrRRe', '..erurrrgggggggrRrRRe'],
    [['.erurr', 'RrRRe.'], ['.erurg', 'GrRRe.'], ['erurRg', 'GrRrRe'], ['erurRg', 'GrRrRe'], ['erurRg', 'GRrrRe'], ['erurRg', 'GRrrRe'], ['erurRg', 'GRrrRe'], ['errurg', 'GRrrRe'], ['errurg', 'GRrrRe'], ['errRrg', 'GrrRRe'], ['.eRrrR', 'RrRRe.'], ['..eRrr', 'rRRe..'], ['...eRr', 'rRe...']],
    { 0: 'rggQQQQQGGr', 1: 'gQdbbbbbcQG', 10: 'rgdbbabcdGr', 11: 'rrgdbbcdGrr', 12: 'rrrggdGGrrr' }, ['....eerrrrgwGrrrree', '.........GgygG', '.........GgyyG', '..........GgG']),
  // B: a long hood whose tip hangs down behind him, a stitched seam, threads hanging over the face
  B: hood(['.........eeeeeeee', '.......eerrurrrrreee', '......erurrRrrrrrrrree', '.....erurrrurrrRrrrrrRee', '....erurrrrRrrrrRRrrrrrRe', '...erurrrrrurrrrrrRRrrrrRe', '..erurrrrrrRrrrrrrRrRrrrrRe', '..erurrRRRRRRRRRRrrRrRrrrRRe'],
    [['.erurr', 'rrRrRrrrRRe'], ['.erurR', 'RrrRrRrrrRe'], ['erurrR', 'RrrRReRrrRRe'], ['erurrR', 'RrRrReeRrrRe'], ['erurrR', 'RrRrRe.eRrRe'], ['erurrR', 'RrRrRe..eRRe'], ['erurrR', 'RrRrRe..eRe'], ['erurRr', 'rRRrRe...e'], ['errurr', 'rRrrRe'], ['errRrr', 'rRrRRe'], ['.eRrrr', 'rrRRe.'], ['..eRrr', 'rRRe..'], ['....ee', 'ee....']],
    { 0: 'eReeRReeRee', 1: 'eeQeeeQeQeQ', 2: 'QeabQebbcQQ' }),
  // C: the tall gold crest from the sketch comes up through a torn hood
  C: hood(['...........g', '..........GwG', '..........GwG', '..........GwG', '..........GwG', '..........GwG', '........eeGwGee', '......eerdGwGdree', '.....ereabGwGbceRe', '....erureaGwGcerrRe', '...erurreaGwGcerRrRe', '..erurrrRrGwGrRrrRrRe'.replace('RrGwGrR', 'ReGwGeR'), '..erurrRrrGwGrrRrrRRe', '..erreeeeeGwGeeeeerRRe'],
    [['.erurR', 'RrrRe.'], ['.erurR', 'RrrRe.'], ['erurRr', 'rRrrRe'], ['erurRr', 'rRrrRe'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['erurRr', 'rRrrRe'], ['errurr', 'rRrrRe'], ['errRrr', 'rRrRRe'], ['.eRrrr', 'rrRRe.'], ['..eRrr', 'rRRe..'], ['....ee', 'ee....']],
    { 0: 'QQQQGwGQQQQ', 1: 'QQdbGwGbcdQ', 2: 'QdabGwGbcdQ', 3: 'ggGbbgbbGgg' }),
  // D: a wide cowl with a beak that comes down between his eyes, gold along its edge
  D: hood(['........eeeeeee', '......eerrrRrRRee', '....eerurrrRrrrRRee', '...erurrrRrRrRrrrRRe', '..erurrrrRrRrRrrrrRRe', '..erurrrRrrRrrRrrrRRe', '.erurrrrRrrRrrRrrrrRRe', '.erurRgrrrrRrrrrGRrrRe'],
    [['.erurR', 'RrrRe.'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['erurRr', 'rRrrRe'], ['erurRr', 'rRrrRe'], ['erurRr', 'rRrrRe'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['errurR', 'RrrRRe'], ['errRrr', 'rrRRRe'], ['.eRrrr', 'rrRRe.'], ['..eRrr', 'rRRe..'], ['....ee', 'ee....']],
    { 0: 'grrrrRrrrrG', 1: 'QgrrrRrrrGQ', 2: 'QQgrrRrrGQQ', 3: 'QQQgrRrGQQQ', 4: 'kkkkgRGkkkk', 5: 'kyykkgkkyyk' }),
};
// the mantle on his shoulders: folds for all, and a detail of its own
const folded = (f) => [MANTLE[0], MANTLE[1], MANTLE[2].map((row, y) => f(y > 1 && y < 6 ? [...row].map((c, x) => (c === 'r' && (x + (x < 16 ? y : -y) + 40) % 7 === 0 ? 'R' : c)).join('') : row, y))];
const MANTLES = {
  A: folded((row) => row),
  B: folded((row, y) => (y > 2 && y < 6 ? row.slice(0, 6) + ['uRRRRu', 'RRRRRR', 'uRRRRu'][y - 3] + row.slice(12) : row)),   // a sewn-on patch
  C: folded((row) => row),
  D: folded((row, y) => [...row].map((c, x) => { const q = (x + 2) % 6; if (!/[rRu]/.test(c)) return c; return y === 3 ? (q === 0 || q === 5 ? 'e' : 'r') : y === 4 ? (q === 1 || q === 4 ? 'e' : q === 2 || q === 3 ? 'r' : 'R') : y === 5 ? (q === 2 || q === 3 ? 'e' : 'R') : c; }).join('')), // a torn second layer on top
};
export const HOOD_LOOKS = (label) => ({ ...F, head: HOODS[label], collar: MANTLES[label] }); // the round of four hoods
// ---- OUTFITS (user: 'make each of the option an entirely different look of the red clothes. different color, different looks,
// different deco'): same knight, armour and sword; hood, shoulders, cape and waist cloth are each option's own.
// a cape cut to its own lower edge: low = [x, y] points, cut(x, y) = take a piece out, deco(x, y, up from the edge, down from the top) = a letter
function sewn(cv, K, { low, cut = () => false, deco = () => null }) {
  const on = (x, y) => x >= 34 && x <= 78 && y >= Math.round(at(TOP, x)) && y <= Math.round(at(low, x)) && !cut(x, y), m = new Map();
  for (let x = 34; x <= 78; x++) for (let y = 10; y < 44; y++) if (on(x, y)) {
    const a = Math.round(at(TOP, x)), b = Math.round(at(low, x)), rim = !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1) || (x > 34 && !on(x - 1, y));
    const fold = x > 40 && (x + Math.round((y - a) * 0.7)) % 9 === 0 && y > a + 4;
    m.set(`${x},${y}`, K[deco(x, y, b - y, y - a, rim) || (rim ? 'e' : (x > 42 && x < 49 || x > 64 && x < 71) && y === a + 2 ? 'u' : b - y < 3 || fold ? 'R' : 'r')]);
  }
  cv.lay(m, null);
}
// a shoulder cloth: its lower edge is drop(x) rows under the top, x = 0-32; deco(x, y, up from the edge) = a letter
const shoulders = (drop, deco = () => null) => {
  const rows = Array.from({ length: 18 }, () => Array(33).fill('.')), src = MANTLE[2].slice(0, 6), on = (x, y) => (rows[y] || [])[x] && rows[y][x] !== '.';
  for (let x = 1; x < 32; x++) { const first = src.findIndex((q) => (q[x] || '.') !== '.'); if (first < 0) continue; for (let y = first; y <= drop(x); y++) rows[y][x] = 'r'; }
  const out = rows.map((q, y) => q.map((c, x) => (c === '.' ? c : deco(x, y, drop(x) - y) || (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1) ? 'e' : x < 9 && x + y === 8 ? 'u' : (x + (x < 16 ? y : -y) + 40) % 7 === 0 || x > 28 ? 'R' : 'r'))).join(''));
  return [15, 21, out];
};
const plain = [['.erurR', 'RrrRe.'], ['.erurR', 'RrrRe.'], ['erurRr', 'rRrrRe'], ['erurRr', 'rRrrRe'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['erurRr', 'rRrrRe'], ['errurr', 'rRrrRe'], ['errRrr', 'rRrRRe'], ['.eRrrr', 'rrRRe.'], ['..eRrr', 'rRRe..'], ['....ee', 'ee....']];
const OUTFITS = {
  // A: THE KING'S CHAMPION: crimson and gold: the beak hood, a full cape and a long skirt, gold hems and hollow gold diamonds (never plus signs: they read as holy crosses)
  A: { head: HOODS.D, collar: shoulders((x) => 6 + Math.round(3 * Math.sin((x / 32) * Math.PI)), (x, y, up) => (up === 1 ? 'g' : up === 0 ? 'G' : null)),
    cape: { low: [[34, 30], [42, 31], [50, 34], [56, 34], [62, 32.6], [68, 33.6], [73, 32], [77, 28], [78, 27]], deco: (x, y, up, down, rim) => (up === 1 ? 'g' : up === 0 || (rim && x > 74) ? 'G' : [[52, 24], [61, 26], [70, 25]].some(([i, k]) => Math.abs(x - i) + Math.abs(y - k) === 2) ? 'g' : null) },
    over: [[24, 39, ['eeeeeeeeeeeeee', 'errrRrrrrRrrRe', 'errrRrggrRrrRe', 'errrRgrrgRrrRe', 'errrRgrrgRrrRe', 'errrRrggrRrrRe', 'errRrrrrrrRrRe', 'errRrrrrrrRrRe', 'gggggggggggggG', 'GGGGGGGGGGGGGG']]] },
  // B: THE GHOST: ash white grave cloth in long hanging strips, a sharp bent hood, bandage lines, no gold on the cloth
  B: { head: hood(['................eee', '..............eerRe', '............eerrRe', '..........eerrrRe', '........eerurrrRRe', '......eerurrrRrrRe', '.....erurrrrRrrrRRe', '....erurrrrRrrrrRrRe', '...erurrrrRrrrrrRrRRe', '..erurrRRRRRRRRRRRrRRe'],
      [['.erurR', 'RrrRe.'], ['erurrR', 'RrrrRe'], ['.eurrR', 'RrrRe.'], ['erurRr', 'rRrrRe'], ['erurRr', 'rRrrRe'], ['.eurRr', 'rRrRe.'], ['erurrR', 'RrrrRe'], ['erurrR', 'RrrrRe'], ['errurr', 'rRrrRe'], ['.eRrrr', 'rRrRe.'], ['.eRrrr', 'rrRRe.'], ['..eRrr', 'rRRe..'], ['....ee', 'ee....']], { 0: 'eReeRReeRee', 1: 'eeQeeeQeQeQ', 2: 'QeabQebbcQQ' }),
    collar: shoulders((x) => [7, 9, 12, 9, 6, 8, 10, 7][x % 8], (x, y, up) => (y === 4 && up > 0 ? 'R' : null)),
    cape: { low: [[34, 30], [40, 28], [44, 36], [47, 22.5], [51, 34], [54, 22], [58, 35], [62, 23], [66, 32], [69, 20.6], [73, 30], [75, 22.6], [78, 28]] },
    over: [[24, 39, ['errrRrrrrRrrRe', 'RRRRRRRRRRRRRe', 'errrRrrrrRrrRe', 'erreerrRreerRe', 'erRe.errRe.eRe', 'erRe.errRe.eRe', 'erRe.eRrRe.eRe', '.eRe.eRrRe..ee', '.eRe..eRe...e.', '..e...eRe.....', '.......e......']]] },
  // C: THE RAVEN: violet feathers in rows on shoulders, cape and waist, long feathers swept back from the hood (two upright tufts = a cat), a beak over the brow
  C: { head: hood(['.....................eee', '..................eerrRe', '...............eeurrrRe', '.........eeeeeeurrrrRe.eee', '.......eerrurrrrrrrReeurrRe', '.....eerurrrRrrrRrreurrrRe', '....erurrrrrrRrrrRrrrrrRe', '...erurrrRrrrrRrrrRrrRReeee', '..erurrrrrRrrrrRrrrRrrrrrRRe', '..erurrRrrrRrrrrRrrRReeeee'], plain, { 0: 'uurrrRrrrRR', 1: 'QuurrRrrRRQ', 2: 'QQuurRrRRQQ', 3: 'QQQuuRRRQQQ', 4: 'kkkkuRRkkkk', 5: 'kyykkukkyyk' }),
    collar: shoulders((x) => 8 + (x % 4 === 2 ? 1 : x % 4 === 0 ? -1 : 0), (x, y) => { const q = (x + (Math.floor(y / 3) % 2) * 2) % 4; return y > 1 && (y % 3 === 1 && q !== 0 || y % 3 === 0 && q === 0) ? 'e' : null; }),
    cape: { low: [[34, 29], [39, 31], [42, 28], [46, 33], [49, 29], [53, 34], [56, 29.6], [60, 33.6], [63, 28.6], [67, 32], [70, 27], [74, 29.6], [75, 25.6], [78, 27]], deco: (x, y, up, down) => { const row = Math.floor(down / 4), q = (x + (row % 2) * 3) % 6; return down > 3 && up > 1 && (down % 4 === 3 && q > 1 || down % 4 === 2 && q < 2) ? 'e' : down > 3 && down % 4 === 1 && q === 4 ? 'u' : null; } },
    over: [[24, 39, ['errRerrRerrRee', 'erRRerRRerRReR', 'eeReeeReeeReeR', 'RerrRerrRerrRe', 'RerRRerRRerRRe', 'eeeReeeReeeRee', 'errRerrRerrRee', 'erRRerRRerRRe.', '.eRe.eRe.eRe..', '..e...e...e...']]] },
  // D: THE HUNTER: forest green with thick cream fur: round the face, over the shoulders, along the cape and the skirt
  D: { head: hood(['..........eee', '........eerrRee', '......eerurrrRRe', '.....erurrrrRrRRe', '....erurrrRrrRrRRe', '...erurrrRrrrrRrRRe', '..erurrhhHhhhHhhrRRe', '..eruhhhhhhhhhhhHhRRe'],
      [['.eruhh', 'hHrRe.'], ['.erhhH', 'hhHRe.'], ['erruhh', 'hHrrRe'], ['errhhH', 'hhHrRe'], ['erruhh', 'hHrrRe'], ['errhhH', 'hhHrRe'], ['erruhh', 'hHrrRe'], ['errhhH', 'hhHrRe'], ['errRhh', 'hHrrRe'], ['eRrhhh', 'hhHRRe'], ['.eRrhh', 'hHrRe.'], ['..eRrh', 'hrRe..'], ['....eh', 'he....']], { 0: 'HhHQHQHQHhH', 10: 'hQdbbabcdQH', 11: 'hhQdbbcdQhH', 12: 'hhhHdddHhhH' }),
    collar: shoulders((x) => 8 + (x * 5 % 3), (x, y, up) => (up === 0 ? 'H' : y < 2 ? null : (x * 3 + y * 5) % 11 === 0 || (x + y * 2) % 9 === 0 ? 'H' : 'h')),
    cape: { low: [[34, 30], [42, 31], [50, 32], [58, 30], [66, 30], [72, 28], [78, 26]], cut: (x, y) => y >= Math.round(at([[34, 30], [42, 31], [50, 32], [58, 30], [66, 30], [72, 28], [78, 26]], x)) + (x % 3 === 0 ? 0 : 1), deco: (x, y, up) => (up < 4 + (x % 3 === 1 ? 1 : 0) ? (up === 0 || (x * 3 + y * 5) % 8 === 0 ? 'H' : 'h') : null) },
    over: [[24, 39, ['errrRrrrrRrrRe', 'errrRrrrrRrrRe', 'errRrrrrrrRrRe', 'errRrrrrrrRrRe', 'hhhhhhhhhhhhhH', 'hhHhhhHhhhHhhH', 'hHhhHhhhHhhHhH', '.H.HH.H.HH.H..']]] },
  // E: THE STARGAZER: midnight blue with gold stars, the hood is DOWN: the whole helmet and crest show, a thick scarf, a cape with two tails
  E: { head: swap(HEAD, EMBER), behind: [pad([17, 18, ['......eeeeeeeeeeeeeee', '....eeurrrrrrrrrrrrRee', '..eeurrRrrrrrrrrrrRrrRee', '.eurrrRrrrrrrrrrrrrRrrrRe', '.errrRrrrrrrrrrrrrrrRrrRe', '..eeRrrrrrrrrrrrrrrrrRee']])],
    collar: pad([16, 23, ['..eeee..................eeee', '.eurrrree............eerrrRe', 'eurrRrrrreeeeeeeeeeeerrrRrrRe', 'errRrrgrrrrrrrrrrrrrrrgrrRrRe', 'erRrrgwgrrRrrrrrrRrrrgwgrrRRe', '.eRrrrgrrrrRrrrrRrrrrrgrrRRe', '..eeRrrrrrrrrrgrrrrrrrrRRee', '....eeeRrrrrrgwgrrrrRReee', '.......eeeRRrrgrrRReee', '..........eeeRRRee', '.............eee']]),
    cape: { low: [[34, 30], [42, 31], [50, 33], [56, 32], [62, 32], [68, 34], [74, 34], [78, 33]], cut: (x, y) => x > 58 && Math.abs(y - 25.5) < (x - 58) * 0.2, deco: (x, y, up, down, rim) => { for (const [i, k] of [[46, 27], [54, 21.99], [55, 28], [64, 20], [66, 30], [73, 31]]) { const n = Math.abs(x - i) + Math.abs(y - Math.round(k)); if (!n) return 'w'; if (n === 1) return 'g'; } return rim ? 'e' : null; } },
    over: [[24, 39, ['errrrrrrrrrrRe', 'eurrrrrrrRRRRe', 'eeeerrrrRRRrRe', '...eeeRRRrrrRe', '......eerrgrRe', '.......ergwgRe', '.......errgrRe', '.......errrrRe', '........errrRe', '........errRe.', '.........eRe..', '..........e...']]] },
};
const WEAVE = { C: { u: '9a78d8', r: '5f3da0', R: '4d3088', e: '3a2468', Q: '241a3a' }, D: { ...CLOTH.E, h: 'e2d4b4', H: 'b09a74' }, E: { u: '6f86d0', r: '34478e', R: '2b3b7a', e: '222f64', Q: '1a2044' } };
export const options = [['A', 'The King\'s Champion: crimson and gold. Beak hood, a full cape and long skirt with gold hems and gold diamonds.', CLOTH.A], ['B', 'The Ghost: ash white grave cloth. A sharp bent hood and long torn strips hanging everywhere.', CLOTH.F],
  ['C', 'The Raven: violet feathers on the shoulders, cape and waist, and long feathers swept back from the hood.', WEAVE.C], ['D', 'The Hunter: forest green with thick cream fur round the face, on the shoulders and along the cape.', WEAVE.D], ['E', 'The Stargazer: midnight blue with gold stars. The hood is down, so the whole helmet and crest show. The cape has two tails.', WEAVE.E]]
  .map(([label, idea, cloth]) => ({ label, idea, parts: { body: hero({ ...COLOURS, ...cloth }, { ...F, ...OUTFITS[label] }) } }));
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [n, p] of Object.entries({ HEAD, HEAD_B, HEAD_C, HEAD_D, HEAD_E, HEAD_F, RAG, TABARD, TORSO, LEGS, ARM_L, GUARD, ARM_R, COLLAR })) p[2].forEach((r, i) => { if (r.length !== p[2][0].length) throw new Error(`${n} row ${i}: ${r.length} letters`); });
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  const dir = new URL('../../../docs/proposals/art-redraw/first-hero/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL('looks.json', dir), JSON.stringify({ id: 'first_hero', note: 'first_hero8', name: 'Final boss, the First Hero: five outfits', zoom: 3, options }, null, 1));
}
