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
export const OUTFIT_OPTIONS = () => [['A', 'The King\'s Champion: crimson and gold. Beak hood, a full cape and long skirt with gold hems and gold diamonds.', CLOTH.A], ['B', 'The Ghost: ash white grave cloth. A sharp bent hood and long torn strips hanging everywhere.', CLOTH.F],
  ['C', 'The Raven: violet feathers on the shoulders, cape and waist, and long feathers swept back from the hood.', WEAVE.C], ['D', 'The Hunter: forest green with thick cream fur round the face, on the shoulders and along the cape.', WEAVE.D], ['E', 'The Stargazer: midnight blue with gold stars. The hood is down, so the whole helmet and crest show. The cape has two tails.', WEAVE.E]]
  .map(([label, idea, cloth]) => ({ label, idea, parts: { body: hero({ ...COLOURS, ...cloth }, { ...F, ...OUTFITS[label] }) } }));
// ---- FINAL BOSS ROUND (user: 'u understand what i want, but all these design doesnt scream final boss'): his BODY stays 2x a hero;
// the outline round him grows: a greatsword as long as he is tall, a cloak down to the ground, horned shoulders, burning eyes,
// and one huge thing per look (crown, ring of blades, wings, antlers, black sun). Everything is mirrored round x = 30.5.
const MID = 30.5, DX = 22, UP = 20;
Object.assign(EDGE, { A: 'D', B: 'D', X: 'Z', Y: 'Z', y: 'y', k: 'k', Q: 'Q', t: 'e' });
// a free form: f(x, y) = a letter or null; its rim becomes the darker shade of the same colour
const form = (f, x0 = -21, y0 = -20, x1 = 81, y1 = 63) => { const m = new Map(); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = f(x, y); if (c) m.set(`${x},${y}`, c); }
  return new Map([...m].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [k, [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !m.has(`${x + i},${y + j}`)) ? EDGE[c] || c : c]; })); };
const twin = (m) => new Map([...m].map(([k, c]) => { const [x, y] = k.split(','); return [`${MID * 2 - x},${y}`, c]; }));
// a sword laid along a line: hilt point, direction (degrees, 90 = down), blade length, half width; tone(u, v, w) = a letter
const sword = ([hx, hy], deg, len, half, tone, wide = () => 1) => { const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
  return form((x, y) => { const u = (x - hx) * dx + (y - hy) * dy, v = -(x - hx) * dy + (y - hy) * dx; if (u < 0 || u > len) return null; const w = half * wide(u, v) * Math.min(1, (len - u) / (half * 2.4)); return Math.abs(v) <= w ? tone(u, v, w) : null; }); };
const guard = ([hx, hy], deg, span, thick = 1.7, [mid, lit, base] = 'ywg') => { const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a); // a crossguard whose ends hook towards the blade
  return form((x, y) => { const u = (x - hx) * dx + (y - hy) * dy, v = -(x - hx) * dy + (y - hy) * dx, c = (v / span) ** 2 * 4; return Math.abs(v) <= span && Math.abs(u - c) <= thick * (1.15 - Math.abs(v) / span * 0.7) ? (Math.abs(v) < 1.6 ? mid : u < c ? lit : base) : null; }); };
// the cloak: hangs from his shoulders to the ground on both sides and blows out to the right; folds run out from the neck
const cloak = ({ left = [[5, 50], [7, 40], [10, 30], [14, 22], [30, 17]], top = [[30, 17], [40, 15], [50, 17], [58, 22], [66, 23], [72, 20], [76, 20], [80, 23]], low, deco = () => null }) => form((x, y) => {
  if (x < left[0][0] || x > 80 || y < at(x < 30 ? left : top, x) || y > at(low, x)) return null;
  const up = at(low, x) - y, down = y - at(x < 30 ? left : top, x), d = deco(x, y, up, down); if (d) return d;
  if (x > 13 && x < 48 && y > 30 && y > 30 + Math.abs(x - MID) * 0.25) return (x * 3 + (y >> 2)) % 11 < 2 ? 'e' : 'Q'; // the dark inside, behind his legs
  const f = (Math.atan2(y - 10, x - 28) * 7.5 + Math.sin(x * 0.16) * 0.35 + 20) % 1; return f < 0.16 ? 'u' : f < 0.62 ? 'r' : f < 0.9 ? 'R' : 'e'; });
// a shoulder plate with two horns (typed; the other one is its mirror)
const HORNED = [35, 14, ['................d.', '...............dd.', '..............dad.', '..............dabd', '........d....dabcd', '.......dd...dabbcd', '......dad..dabbbcd', '.....dabd.dabbbccd', '..dddabbdddabbbcd.', '.dbaabbbbbabbbccd.', 'dbaabbbbbbbbbbccd.', 'dbabbbbbbbbbbcccd.', 'GggwwwggggggggGGG.', '.dbabbbbbbbbbccd..', '..dbabbbbbbbccd...', '...ddbbbbbbccd....', '.....ddddddd......']];
// fire streaming from both eyes (typed for the left eye, mirrored)
const BURN = [[17, 7, ['o.........', '.o........', '.oo.......', '..oy......', '..ooy.....', '...oyy....', '...ooyyo..', '....oyyyyo', '......yYYy', '.......yy.']]];
const CROWN = [20, -8, ['..........g..........', '..........w..........', '.........gwG.........', '....g....gwG....g....', '....w....gwG....w....', 'g..gwG..ggwgG..gwG..g', 'w..gwG..gwwgG..gwG..w', 'gG.gwgG.gwwgG.ggwG.gG', 'gwGgwggGgwwgGGggwgGwG', 'ggggwwggwwwggggwwgggG', '.gwwggggwyywggggwwgG.', '.GgggyygGyyGgyygggGG.', '..GGGGGGGGGGGGGGGGG..']];
// one feather: from root to tip, a light rib, rounded, narrowing at both ends
const feather = ([ax, ay], [bx, by], half, [lit, base, dark]) => { const L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
  return form((x, y) => { const u = (x - ax) * dx + (y - ay) * dy, bend = Math.sin(Math.max(0, Math.min(1, u / L)) * Math.PI) * L * 0.07, v = -(x - ax) * dy + (y - ay) * dx + bend; if (u < 0 || u > L) return null; const w = half * Math.min(1, (L - u) / (half * 2.6), 0.55 + u / L); return Math.abs(v) > w ? null : Math.abs(v) < 0.5 && u < L * 0.8 ? lit : v < 0 ? base : dark; }); };
const stick = (pts, r0, r1) => { const n = 60, c = []; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(t)), q = t - k; const P = (o) => pts[Math.max(0, Math.min(pts.length - 1, k + o))]; c.push([0, 1].map((d) => 0.5 * (2 * P(0)[d] + (P(1)[d] - P(-1)[d]) * q + (2 * P(-1)[d] - 5 * P(0)[d] + 4 * P(1)[d] - P(2)[d]) * q * q + (3 * P(0)[d] - P(-1)[d] - 3 * P(1)[d] + P(2)[d]) * q ** 3)).concat(r0 + (r1 - r0) * i / n)); }
  return form((x, y) => { let b = null, m = 1; for (const [cx, cy, r] of c) { const q = Math.hypot(x - cx, y - cy) / r; if (q <= m) { m = q; b = (x - cx) + (y - cy) > r * 0.3 ? 'H' : 'h'; } } return b; }); };
const crack = (u, v) => Math.abs(v - Math.sin(u * 0.9) * 0.9) < 0.75 && u > 1;               // the glowing crack down a blade
const black = (u, v, w) => (crack(u, v) ? (Math.floor(u) % 7 < 2 ? 'Y' : 'y') : v > w * 0.45 ? 'a' : v < -w * 0.35 ? 'c' : 'b');
const HILT = [16.5, 45];
const FINAL = {
  // A: THE BURNT KING: a tall gold crown on the hood, horned shoulders, a crimson cloak to the ground with a gold hem
  A: { back: () => [cloak({ low: [[5, 53], [10, 54], [16, 51], [22, 52], [40, 52], [45, 51], [51, 54], [57, 49], [62, 48], [67, 41], [71, 39], [75, 31], [80, 24]], deco: (x, y, up) => (up < 1 ? 'G' : up < 2.6 ? 'g' : up < 3.6 ? 'e' : null) })],
    look: { head: HOODS.D, collar: OUTFITS.A.collar, over: OUTFITS.A.over, horned: true }, front: () => [CROWN], arms: () => [sword(HILT, 151, 38, 4.6, black), guard(HILT, 151, 10)] },
  // B: THE GRAVE OF KINGS: six pale swords of dead heroes hang in the air behind him, white strips down to the ground
  B: { back: () => [...[8, 34, 60].flatMap((g) => { const s = g * Math.PI / 180, p = [MID + Math.cos(s) * 21, 19 - Math.sin(s) * 17], parts = [sword(p, -g, 27 - g * 0.09, 2.3, (u, v) => (Math.abs(v) < 0.6 ? 'Y' : v < 0 ? 'X' : 'Y')), guard(p, -g, 4.6, 1.4, 'XXX'), sword(p, 180 - g, 6, 0.9, () => 'X')]; return parts.flatMap((q) => [q, twin(q)]); }),
      cloak({ low: [[5, 52], [8, 44], [12, 56], [16, 46], [21, 57], [25, 47], [32, 56], [38, 47], [43, 57], [47, 45], [53, 55], [57, 41], [63, 50], [66, 35], [72, 43], [74, 28], [77, 31], [80, 24]] })],
    look: { head: OUTFITS.B.head, collar: OUTFITS.B.collar, over: OUTFITS.B.over }, arms: () => [sword(HILT, 151, 38, 3.4, (u, v, w) => (crack(u, v * 1.3) ? 'Y' : v > w * 0.3 ? 'X' : 'b')), guard(HILT, 151, 8)] },
  // C: THE RAVEN KING: two huge wings, a curved black blade in EACH hand
  C: { back: () => { const long = [[[56, 8], [80, -14]], [[57, 9], [81, -4]], [[56, 11], [81, 7]], [[54, 13], [79, 18]], [[51, 15], [75, 28]], [[48, 17], [69, 37]], [[45, 19], [62, 44]], [[42, 21], [55, 49]], [[39, 22], [48, 52]]], mid = [[[50, 5], [70, -8]], [[52, 6], [71, 1]], [[51, 8], [70, 10]], [[49, 10], [67, 18]], [[46, 12], [62, 26]], [[43, 14], [56, 33]], [[40, 17], [49, 38]]], short = [[[46, 5], [60, -4]], [[46, 7], [61, 4]], [[44, 9], [58, 11]], [[42, 12], [54, 18]], [[39, 15], [49, 25]]];
      const all = [...long.reverse().map(([a, b]) => feather(a, b, 3.4, ['R', 'e', 'Q'])), ...mid.reverse().map(([a, b]) => feather(a, b, 3, ['r', 'R', 'e'])), ...short.reverse().map(([a, b]) => feather(a, b, 2.7, ['u', 'r', 'R']))]; return all.flatMap((q) => [twin(q), q]); },
    look: { head: OUTFITS.C.head, collar: OUTFITS.C.collar, over: OUTFITS.C.over }, arms: () => { const b = [sword(HILT, 118, 20, 3, (u, v, w) => (v > w * 0.3 ? 'y' : v > -w * 0.2 ? 'a' : 'b'), (u) => 1 + Math.sin(u / 20 * Math.PI) * 0.35), guard(HILT, 118, 6)]; return [...b, ...b.map(twin)]; } },
  // D: THE HORNED HUNTER: antlers wider than he is, fur to the ground, a jagged cleaver
  D: { back: () => [cloak({ low: [[5, 53], [10, 54], [16, 52], [22, 52], [40, 52], [46, 52], [52, 53], [58, 49], [64, 46], [69, 40], [73, 36], [77, 30], [80, 25]], deco: (x, y, up) => (up < 5 + (x * 7 % 3) ? (up < 1 + (x % 3) || (x * 3 + y * 5) % 9 === 0 ? 'H' : 'h') : null) }),
      ...[[[[37, 9], [45, 5], [54, 2], [61, -6], [60, -18]], 2.5, 0.8], [[[46, 5], [47, -3], [44, -11]], 1.7, 0.7], [[[54, 2], [63, 2], [71, -5]], 1.7, 0.7], [[[60, -5], [67, -10], [69, -17]], 1.5, 0.7], [[[55, 1], [54, -6], [52, -13]], 1.5, 0.7]].flatMap(([p, a, b]) => { const q = stick(p, a, b); return [q, twin(q)]; })],
    look: { head: OUTFITS.D.head, collar: OUTFITS.D.collar, over: OUTFITS.D.over }, arms: () => [sword(HILT, 151, 37, 5, black, (u, v) => (v < 0 ? 0.62 + ((u % 6) / 6) * 0.55 : 1)), guard(HILT, 151, 7, 2)] },
  // E: THE BLACK SUN: a burning black sun behind the tall crest, horned shoulders, the night sky as a cloak
  E: { back: () => [form((x, y) => { const dx = x - MID, dy = y - 10, r = Math.hypot(dx, dy), a = Math.atan2(dy, Math.abs(dx)), turn = ((Math.atan2(dy, dx) + (r - 18) * 0.035) / Math.PI / 2 + 1) * 15, q = Math.abs(turn % 1 - 0.5) * 2, ray = 19 + [10, 5, 7][Math.floor(turn) % 3] * (1 - q) ** 1.2; return r < 16.4 ? 'Q' : r < 17.8 ? 'Y' : r < 19 || r < ray - 2.6 ? 'y' : r < ray ? 'o' : null; }),
      cloak({ low: [[5, 53], [10, 54], [16, 52], [22, 52], [40, 52], [46, 52], [53, 55], [60, 49], [64, 41], [66, 38], [70, 42], [75, 40], [78, 33], [80, 25]], deco: (x, y, up) => { for (const [i, k] of [[9, 46], [46, 21], [53, 29], [51, 40], [57, 47], [61, 34], [68, 29], [73, 38], [75, 29]]) { const n = Math.abs(x - i) + Math.abs(y - k); if (!n) return 'w'; if (n === 1) return 'g'; } return up < 2 ? 'g' : null; } })],
    look: { head: OUTFITS.E.head, collar: OUTFITS.E.collar, over: OUTFITS.E.over, behind: OUTFITS.E.behind, horned: true, burn: [[17, 11]] }, arms: () => [sword(HILT, 151, 38, 4.2, (u, v, w) => (crack(u, v) ? 'w' : v > w * 0.45 ? 'a' : (Math.floor(u) * 5 + Math.round(v)) % 13 === 0 ? 'g' : 'b')), guard(HILT, 151, 10)] },
};
export function finalBoss(colours, { back, look, front = () => [], arms }) {
  const cv = canvas(UP), K = C(colours);
  const lay = (p) => { if (p instanceof Map) { cv.lay(new Map([...p].filter(([, c]) => K[c]).map(([k, c]) => { const [x, y] = k.split(','); return [`${+x + DX},${y}`, K[c]]; })), null); return; } const [x, y, rows, whole] = p; cv.lay(typed(rows.length > 1 && !whole ? outlined(rows) : rows, K, x + DX, y), null); };
  back().forEach(lay); lay(LEGS); lay(look.torso || TORSO); (look.over || []).forEach(lay); lay(ARM_R); arms().forEach(lay); lay(cutTop(ARM_L, 8)); lay(mirror(ARM_R, 0, 7));
  lay(look.collar); (look.behind || []).forEach(lay); if (look.horned) { lay(HORNED); lay(mirror(HORNED)); } lay(look.head); front().forEach(lay);
  if (look.burn !== 'none') for (const [x, y, rows] of BURN) { const [bx, by] = look.burn ? look.burn[0] : [x, y]; const b = [bx, by, rows, 'whole']; lay(b); lay(mirror(b)); }
  return finish(cv);
}
const HOT = { y: 'f07850', Y: 'ffd890', o: 'c84a3c', X: 'b4c4de', Z: '7486b0' };
export const FINAL_OPTIONS = () => [['A', 'The Burnt King: a tall gold crown, horned shoulders, a crimson cloak down to the ground and a greatsword with a burning crack.', CLOTH.A], ['B', 'The Grave of Kings: the swords of six dead heroes float behind him. White torn cloth down to the ground.', { ...CLOTH.F, Y: 'e8f2ff' }],
  ['C', 'The Raven King: two huge violet wings and a burning blade in each hand.', WEAVE.C], ['D', 'The Horned Hunter: giant antlers, a green cloak with thick fur and a jagged sword.', WEAVE.D], ['E', 'The Black Sun: a burning black sun behind his crest, horned shoulders and a cloak like the night sky.', WEAVE.E]]
  .map(([label, idea, cloth]) => ({ label, idea, parts: { body: finalBoss({ ...COLOURS, ...HOT, ...cloth }, FINAL[label]) } }));
// ---- CLOTHES ONLY (user: 'good but not what i want, I just want the red clothes tweak'): armour, helmet, sword and size exactly as
// picked; ONLY the cloth changes (hood, shoulders, cloak, waist). No crown, wings, sun, horns, eye fire or giant sword.
const OWN_SWORD = () => [...Array.from({ length: 19 }, (_, i) => [Math.round(15.6 - 0.5 * i), 46 + i, [i < 15 ? BLACK.row : BLACK.tip[i - 15]]]), GUARD];
// a tall standing collar behind the head: two points, the dark lining inside, a rim
const standing = (tip, rim) => form((x, y) => { const d = Math.abs(x - MID), top = d > 22 ? 99 : 9 - ((d / 22) ** 2.2) * (9 - tip), out = 22 - Math.max(0, y - tip) * 0.24; return y < top || y > 27 || d > out ? null : y < top + 1.3 || d > out - 1.2 ? rim : d > out - 4 ? ((x + y) % 6 === 0 ? 'R' : 'r') : (Math.round(d * 1.4 + y * 0.5) % 6 === 0 ? 'e' : 'Q'); });
// a long scarf end blowing to the right, split at its tip
const ribbon = ([x0, y0], [x1, y1], wave, half, phase = 0) => form((x, y) => { const t = (x - x0) / (x1 - x0); if (t < 0 || t > 1) return null; const c = y0 + (y1 - y0) * t + Math.sin(t * 7 + phase) * wave * t, h = half * (0.75 + 0.35 * Math.sin(t * 3)), v = y - c; if (Math.abs(v) > h || (t > 0.84 && Math.abs(v) < (t - 0.84) * half * 5)) return null; return v < -h * 0.35 ? 'u' : v > h * 0.4 ? 'R' : 'r'; });
const RAGGED = [[5, 52], [8, 44], [12, 55], [16, 47], [21, 55], [25, 48], [32, 55], [38, 48], [43, 56], [47, 46], [53, 55], [57, 42], [63, 50], [66, 36], [72, 43], [74, 28], [77, 31], [80, 24]];
const ember = (x, y, up) => { const h = up + Math.sin(x * 1.3) * 1.2 + Math.sin(x * 0.45 + 1) * 1.4; return h < 1 ? 'Y' : h < 2.6 ? 'y' : h < 4.4 ? 'o' : h < 9 && (x * 5 + y * 3) % 13 === 0 ? 'y' : null; };
const CLOTHES = {
  A: { back: () => [...FINAL.A.back(), standing(1, 'g')], look: FINAL.A.look },
  B: { back: () => [ribbon([36, 20], [80, 2], 5, 3.4), cloak({ low: RAGGED }), ribbon([38, 23], [77, 14], -4, 3, 1)], look: FINAL.B.look },
  C: { back: () => [cloak({ low: Array.from({ length: 26 }, (_, i) => [5 + i * 3, at([[5, 50], [12, 53], [16, 50], [44, 50], [50, 53], [58, 50], [70, 40], [80, 25]], 5 + i * 3) + (i % 2 ? 2 : -2)]), deco: (x, y, up, down) => { const f = Math.floor(y / 5), q = (x + (f % 2) * 4 + 80) % 8; if (x > 13 && x < 48 && y > 30 + Math.abs(x - MID) * 0.25) return null; const curve = 4 - Math.round(((q - 4) / 4) ** 2 * 3); return down < 2 ? null : y % 5 === curve ? 'e' : q === 4 && y % 5 < 3 ? 'u' : q < 4 ? 'r' : 'R'; } }),
      ...[[13, 2], [18, 6], [21, 11], [22, 17]].flatMap(([d, y]) => { const q = feather([MID + 9, 24], [MID + d, y], 2.8, ['u', 'r', 'R']); return [q, twin(q)]; })], look: FINAL.C.look },
  D: { back: () => [cloak({ low: RAGGED, deco: ember })], look: { head: HOODS.B, collar: shoulders((x) => [8, 9, 11, 9, 7, 9, 10, 8][x % 8], (x, y, up) => (up === 0 ? 'y' : up === 1 ? 'o' : null)), over: [[RAG[0], RAG[1], RAG[2].map((q, i) => (i > 8 ? q.replace(/[a-zA-Z]/g, 'y') : i === 8 ? q.replace(/[rRe]/g, 'o') : q))]] } },
  E: { back: () => [FINAL.E.back()[1], standing(4, 'g')], look: { ...FINAL.E.look, behind: [] } },
};
export const CLOTHES_OPTIONS = () => [['A', 'The King: crimson and gold. A tall standing collar, a wide cloak down to the ground with gold hems.', CLOTH.A], ['B', 'The Ghost: ash white. A torn cloak in long strips and two long scarf ends blowing behind him.', CLOTH.F],
  ['C', 'The Raven: violet. The whole cloak is made of feathers, with long feathers standing up round the hood.', WEAVE.C], ['D', 'The Burnt One: dark burnt red. The torn edges of all his clothes are still glowing and burning away.', { u: '9a4a4c', r: '6a2f3a', R: '572733', e: '46202c', Q: '2c1a24', Z: 'f2b63c' }], ['E', 'The Night: midnight blue with gold stars. The hood is down, a standing collar, a cloak with gold hems.', WEAVE.E]]
  .map(([label, idea, cloth]) => ({ label, idea, parts: { body: finalBoss({ ...COLOURS, ...HOT, ...cloth }, { ...CLOTHES[label], look: { ...CLOTHES[label].look, horned: false, burn: 'none' }, arms: OWN_SWORD }) } }));
// ---- RICH (user: 'tone it down, also can you change the colors and theme? i dont want all of themes right now', then 'no not plain muted
// clothes'): the small cape again and no props, but strong new colours and real detail in the cloth: embroidery, scales, bands, stripes.
// Themes not used any more: King, Ghost, Raven, Burnt One, Night, Hunter; colours: crimson, white, violet, burnt red, blue, forest green.
const SOFT_TOP = ['.........eee', '.......eerrRee', '.....eerrrrrRRe', '....erurrrrRrRRe', '...erurrrrRrrrRRe', '..erurrrrRrrrrrRRe', '..erurrrRrrrrrrrRRe', '..erurrRRRRRRRRRrRRe'];
const BENT_TOP = ['...........eeeee', '........eeerrrrRee', '......eerurrRrrRRRe', '.....erurrrrrRrrRRRe', '....erurrrRrrrRrrrRRe', '...erurrrRrrrrrRrrrRRe', '..erurrrRrrrrrrrRrrRRe', '..erurrRRRRRRRRRRrRRe'];
const inked = ([x, y, rows], f) => [x, y, rows.map((q, j) => [...q].map((c, i) => (/[urR]/.test(c) && f(i, j)) || c).join(''))]; // a pattern on typed cloth, never on its rim
const tab = (hem) => [24, 39, ['eeeeeeeeeeeeee', ...Array(6).fill('errrRrrrrRrrRe'), hem, 'eeeeeeeeeeeeee']];
const scale = (x, y) => { const k = Math.floor(y / 3), q = (((x + (k % 2) * 2) % 4) + 4) % 4; return y % 3 === 2 ? (q === 0 ? null : 'e') : y % 3 === 1 && q === 0 ? 'e' : y % 3 === 0 && q === 2 ? 'u' : null; };
const wave = [[34, 30], [40, 28], [46, 30], [52, 27.6], [58, 30], [64, 27.4], [69, 29], [74, 26], [78, 27]], calm = [[34, 29], [44, 30], [54, 29.4], [62, 30], [70, 28.4], [78, 27]];
const RICH = {
  // A: THE BLACK GUARD: black cloth, gold embroidery that winds along the cape, gold trim round the hood, a gold fringe
  A: { head: HOODS.A, collar: shoulders((x) => 8 + (x % 2), (x, y, up) => (y === 8 || y === 9 ? (y === 8 ? 'g' : 'G') : y === 7 ? 'g' : y > 2 && y < 6 && Math.abs(x % 6 - 3) + Math.abs(y - 4) === 1 ? 'G' : null)),
    cape: { low: calm, deco: (x, y, up, down, rim) => { if (up === 0) return 'G'; if (up === 1) return 'g'; if (rim || down < 3) return null; const v = up - 5.5 - Math.sin(x * 0.62) * 1.7; return Math.abs(v) < 0.55 ? 'g' : x % 5 === 0 && Math.abs(v) < 1.8 ? 'G' : null; } },
    over: [inked(tab('egggggggggggge'), (x, y) => (Math.abs(x - 6.5) + Math.abs(y - 3.5) === 2 || Math.abs(x - 6.5) + Math.abs(y - 3.5) === 3 ? 'g' : (x === 2 || x === 11) && y > 0 && y < 7 ? 'G' : null))] },
  // B: THE TIDE KNIGHT: bright sea teal made of fish scales, a row of pearls along the hems, a bent hood
  B: { head: inked(hood(BENT_TOP, plain), (x, y) => (y === 7 && x % 3 === 1 ? 't' : null)), collar: shoulders((x) => 8 + Math.round(Math.sin(x * 0.8) * 1.2), (x, y, up) => (up === 1 && x % 3 === 1 ? 't' : up > 1 && y > 0 ? scale(x, y) : null)),
    cape: { low: wave, deco: (x, y, up, down, rim) => (rim ? null : up === 1 && x % 3 === 1 ? 't' : up === 3 ? 'T' : up > 3 && down > 1 ? scale(x, down) : null) },
    over: [inked([RAG[0], RAG[1], RAG[2]], (x, y) => (y === 0 ? null : y === 6 ? 'T' : y < 6 ? scale(x, y) : null))] },
  // C: THE SUN NOMAD: saffron orange, a wound scarf, turquoise zigzag bands and small gold coins along the hems; no hood
  C: { head: swap(HEAD, EMBER), collar: inked(pad([18, 23, ['...eee.............eee', '..eurree.........eerrRe', '.eurrrrreeeeeeeeerrrrRRe', '.erRrrrrrrrrrrrrrrrrRRRe', 'eurrRRrrrrrrrrrrrRRRrrRRe', 'errrrrRRRRRRRRRRRrrrrrRRe', '.erRrrrrrrrrrrrrrrrrRRRe', '..eeRRrrrrrrrrrrrrRRRee', '....eeeRRRRRRRRRRReee', '......GeeeeeeeeeeeG', '.......g.g.g.g.g.g']]), (x, y) => (y === 7 && x % 2 ? 't' : y === 6 && x % 4 === 1 ? 't' : y === 6 && x % 4 === 3 ? 'T' : null)),
    cape: { low: calm.map(([x, y]) => [x, y - 1]), deco: (x, y, up, down, rim) => { if (up === 0) return x % 3 === 0 ? 'g' : 'e'; if (rim || down < 3) return null; const z = Math.abs(x % 6 - 3); return up === 3 + z - 1 ? 't' : up === 2 + z - 1 ? 'T' : up === 8 && x % 3 === 0 ? 't' : null; } },
    over: [inked([24, 39, ['errrrrrrrrrrRe', 'eurrrrrrrRRRRe', 'errrrrrrRRRrRe', 'eeeerrRRrrrrRe', '...eeeRrrrrrRe', '......errrrrRe', '......errrrrRe', '.......errrRe.', '.......errrRe.', '........eege..']], (x, y) => (y === 5 ? (x % 2 ? 't' : 'T') : y === 7 ? 't' : null))] },
  // D: THE ROSE KNIGHT: rose pink, the shoulders are two rows of petals, a dark thorn vine with pale roses along the cape
  D: { head: inked(hood(BENT_TOP, plain), (x, y) => (y === 7 ? (x % 4 === 1 ? 'e' : 'u') : null)), collar: shoulders((x) => 9 - Math.round(Math.abs((x % 8) / 4 - 1) ** 2 * 2), (x, y, up) => { const low = 5 - Math.round(Math.abs(((x + 4) % 8) / 4 - 1) ** 2 * 2); return y === low ? 'e' : y === low - 1 || up === 1 ? 'u' : null; }),
    cape: { low: Array.from({ length: 23 }, (_, i) => [34 + i * 2, at(calm, 34 + i * 2) + [0, 1.4, 1.8, 1][i % 4]]), deco: (x, y, up, down, rim) => { if (rim) return null; const mid = (q) => Math.round(24 + Math.sin(q * 0.42) * 1.6), v = y - mid(x);
      for (const c of [51, 61, 71]) { const d = Math.abs(x - c) + Math.abs(y - mid(c)); if (!d) return 'r'; if (d === 1 || (d === 2 && Math.abs(x - c) === 1)) return 'T'; } return v === 0 || (v === -1 && x % 5 === 0) || (v === 1 && x % 5 === 2) ? 't' : up === 1 ? 'u' : null; } },
    over: [[24, 39, ['errrrrrrrrrrRe', 'errRrrrrrrRrRe', 'errRrrTTrrRrRe', 'errRrTrrTrRrRe', 'errRrrTTrrRrRe', 'errrRrttrRrrRe', 'eurrRrtrrRrrRe', 'eeurrRtrRrruee', '..eeurrrrruee.', '....eeuruee...', '......eee.....']]] },
  // E: THE CHAMPION OF THE GAMES: jade green with broad cream bands, like a tournament flag, and a gold edge
  E: { head: inked(hood(SOFT_TOP, plain), (x, y) => (Math.abs(x - 11.5) < 2 && y < 8 ? 't' : null)), collar: even(7, (x, y, up) => (up === 0 ? 'G' : up === 1 ? 'g' : y > 0 && [2, 3, 4, 9, 10, 22, 23, 28, 29, 30].includes(Math.round(x + (x < 16 ? 1 : -1) * (y - 4) * 0.5)) ? 't' : null)),
    cape: { low: calm, deco: (x, y, up, down, rim) => (up === 0 ? 'G' : up === 1 ? 'g' : !rim && (x + Math.round(down * 0.5)) % 11 < 4 ? (down < 2 || up > 3 ? 't' : 'T') : null) },
    over: [inked(tab('egggggggggggge'), (x, y) => (y > 0 && y < 7 && (x < 4 || x > 9) ? (x < 12 ? 't' : 'T') : null))] },
};
function even(n, deco) { return shoulders((x) => n + Math.round(2 * Math.sin((x / 32) * Math.PI)), deco); }
export const RICH_OPTIONS = () => [['A', 'The Black Guard: black and gold. Gold embroidery winding along the cape, gold trim on the hood and a gold fringe.', { u: '676374', r: '474453', R: '3c3947', e: '32303c', Q: '1e1c26' }], ['B', 'The Tide Knight: bright sea teal. Cloth made of fish scales, with pearls along the edges.', { u: '62d2c8', r: '23949a', R: '1c7a84', e: '16606c', Q: '12303a', t: 'eef6ee', T: '8fe6d8' }],
  ['C', 'The Sun Nomad: saffron orange. No hood: a wound scarf, turquoise zigzag bands and small gold coins.', { u: 'ffc45c', r: 'e08c34', R: 'c2722c', e: '985428', Q: '3c2420', t: '22909a', T: 'fbe6b8' }], ['D', 'The Rose Knight: rose pink. Shoulders cut like petals, and a thorn vine with pale roses along the cape.', { u: 'f08cb0', r: 'cc4a7e', R: 'ac3a6c', e: '842c56', Q: '34182a', t: '5a2044', T: 'ffd0de' }],
  ['E', 'The Champion: jade green and cream. Broad stripes like a tournament flag, with a gold edge.', { u: '8ee0a4', r: '3aa270', R: '2f8862', e: '246a4e', Q: '14302a', t: 'efe6cc', T: 'cdbd96' }]]
  .map(([label, idea, cloth]) => ({ label, idea, parts: { body: hero({ ...COLOURS, ...cloth }, { ...F, ...RICH[label] }) } }));
// ---- DARK (user, about the five colourful outfits: 'what is this fashion show tim??'): ONE dark knight in dark red, no costumes; only
// small changes to the red clothes, step by step: A = deeper hood, B = A + a longer torn cape, C = B + cloth gone dark and full of holes.
const DEEP_TOP = ['..........eee', '........eerrRe', '......eerrrrrRe', '.....eurrrrrRrRe', '....eurrrrRrrrRRe', '...eurrrrRrrrrrRRe', '..eurrrrRrrrrrRrRRe', '..eurrrRrrrrrrrRrRRe'];
const SHADE = { 0: 'rrRrrRrrRrR', 1: 'eRReRRRRReR', 2: 'QeeReRReeeQ', 3: 'QQQeQeeQQQQ', 4: 'QyQQQeQQQyQ', 5: 'QyyyQQQyyyQ', 6: 'QQyyQQQyyQQ', 7: 'QQQkccckQQQ', 8: 'QQckcbckcQQ', 9: 'QQQcccccQQQ', 10: 'eQQQcccQQQe', 11: 'reQQQcQQQer', 12: 'RreeQQQeerR' }; // the hood hangs over the brow: only the eyes and a bit of the helmet show
const TATTER = shoulders((x) => [8, 9, 11, 8, 6, 8, 10, 12, 9, 7][x % 10]);
const LONG = [[34, 38], [37, 47], [40, 36], [44, 44], [47, 33], [51, 41], [54, 30], [58, 38], [61, 27.6], [65, 34], [68, 24.6], [72, 30], [74, 23], [78, 27]];
const holes = (x, y) => [[46, 24, 1.6], [56, 25, 2], [66, 22, 1.4], [41, 31, 1.5]].some(([a, b, r]) => Math.abs(x - a) * 0.8 + Math.abs(y - b) * 0.7 < r);
const DARK = {
  A: { head: hood(DEEP_TOP, plain, SHADE), collar: MANTLES.C },
  B: { head: hood(DEEP_TOP, plain, SHADE), collar: TATTER, cape: { low: LONG } },
  C: { head: hood(DEEP_TOP, plain, SHADE), collar: inked(TATTER, (x, y) => (y > 6 ? 'e' : y > 4 && (x + y) % 2 ? 'R' : null)), cape: { low: LONG, cut: holes, deco: (x, y, up, down, rim) => (rim ? null : up < 4 ? 'e' : up < 9 && down > 3 ? ((x + y) % 2 && up > 6 ? 'r' : 'R') : null) },
    over: [inked([RAG[0], RAG[1], RAG[2]], (x, y) => (y > 6 ? 'e' : y > 4 ? 'R' : null))] },
};
const BLOOD = { u: 'a03c3c', r: '7a2831', R: '64222d', e: '501e2a', Q: '22161e' };
export const DARK_OPTIONS = () => [['A', 'Deeper hood: it hangs low over his face, so you see only his burning eyes and a little of the helmet.'], ['B', 'Deeper hood and a longer torn cape, with ragged cloth on the shoulders.'], ['C', 'Like B, but the cloth is older: the edges have gone dark and the cape has holes.']]
  .map(([label, idea]) => ({ label, idea, parts: { body: hero({ ...COLOURS, ...BLOOD }, { ...F, ...DARK[label] }) } }));
// ---- THE USER'S SECOND SKETCH (2026-12-25): the clothes drawn by the user over the grey knight. Read off the sketch (15.5 px = 1 pixel):
// a sharp kite-shaped hood, a kite-shaped opening with a Y visor, indigo cloth with periwinkle four-point stars, purple edges, a smooth
// scarf-like cape in an S wave with a flared end, purple pleats on the sword shoulder, gold buttons with a draped cord and a tassel.
// No cloth at the waist. The grey parts of the sketch (body, sword, legs) = unchanged.
const within = (pts) => (x, y) => { let q = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) q = !q; } return q; };
// RUNES instead of the sketch's stars (user: 'can the stars be more runic instead'): our own angular signs, copied from no real alphabet
const SMALL_RUNES = [['t..', 't.t', 'ttt', 't.t', '..t'], ['.t.', 't.t', '.t.', '.t.', 'ttt'], ['t.t', 'ttt', '.t.', 'ttt', 't.t'], ['t..', '.t.', 't.t', '.t.', '..t'], ['t.t', '.t.', 't.t', '.t.', '.t.']];
const BIG_RUNES = [['...t...', '.t.t.t.', '..ttt..', '...t...', '..t.t..', '.t.t.t.', '...t...'], ['t..t..t', '.t.t.t.', '..ttt..', '...t...', '..ttt..', '.t...t.', 't.....t'], ['t...t', '.t.t.', 't.t.t', '..t..', 't.t.t', '.t.t.', '..t..']];
const FACE_RUNES = [['.t', 't.', '.t', 'tt', '.t', 't.'], ['t.', '.t', 't.', 'tt', 't.', '.t']], CHEST_RUNES = [['t.t', '.t.', 't.t'], ['.t.', 't.t', 'ttt'], ['t.t', 'ttt', '.t.']];
const signAt = (cx, cy, pic) => (x, y) => (pic[y - cy + (pic.length >> 1)] || '')[x - cx + (pic[0].length >> 1)] === 't';
const any = (list) => (x, y) => list.some((f) => f(x, y));
const KITE = within([[29.4, -0.6], [31.6, -0.6], [41.6, 14.6], [37.6, 22.4], [21.8, 22.4], [17.6, 13.6]]), HOLE = within([[29.5, 4], [35, 14.8], [32.6, 23], [26.6, 23], [24, 14.8]]);
const hoodStars = any([signAt(22, 13, FACE_RUNES[0]), signAt(36, 13, FACE_RUNES[1])]);
const S_HOOD = form((x, y) => { if (!KITE(x, y)) return null; if (HOLE(x, y)) return 'Q'; const right = 31.6 + (y + 0.6) * 0.66; return x > right - 2.6 && y < 16 ? 'R' : hoodStars(x, y) ? 't' : x < 29.4 - (y + 0.6) * 0.83 + 2.2 && y < 8 ? 'u' : x > 35 && y > 16 ? 'R' : 'r'; });
const S_RIM = form((x, y) => (KITE(x, y) && !HOLE(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => HOLE(x + i, y + j)) ? 'e' : null)); // the purple edge round the opening
// the helmet in the opening: forehead diamond, a Y-shaped slit with the eyes in its arms, two long cheek plates
const S_FACE = [24, 6, ['.....d.....', '.....a.....', '....dab....', '....abc....', '...dabbc...', '...aabbc...', 'k..dabbc..k', 'kk..dbc..kk', 'kyyk.d.kyyk', 'dkyykkkyykd', 'abkkkkkkkcd', 'abbckkkbbcd', '.abbckbbcd.', '.abbckbbcd.', '.dabckbcd..', '..dbckbcd..', '...dckcd...']];
const TOP_S = [[38, 15.5], [46.6, 15.4], [51, 13], [55.7, 9.2], [59, 8.6], [64, 8.6], [68, 9.6], [73, 11.4], [76, 11], [78, 9.6], [80, 8.4]], LOW_S = [[38, 27], [44.4, 26], [51, 24.6], [55.7, 21.8], [59.5, 18.2], [65, 16.2], [70, 18.2], [76, 21], [80, 22]];
const capeRunes = { small: any([[46, 21], [53, 18], [60, 13], [67, 13], [74, 16]].map(([x, y], i) => signAt(x, y, SMALL_RUNES[i]))), big: any([[50, 20], [62, 13], [73, 16]].map(([x, y], i) => signAt(x, y, BIG_RUNES[i]))) };
const S_CAPE = (runes) => form((x, y) => { const a = at(TOP_S, x), b = at(LOW_S, x); if (x < 38 || y < a || y > b || x > 79.6 - (y - 8) * 0.25) return null; if (capeRunes[runes](x, y)) return 't'; const t = (y - a) / (b - a); return t > 0.78 ? 'R' : 'r'; });
const CHEST = within([[21, 21], [26, 22.6], [32, 23], [38, 20.4], [42.4, 21.6], [45.4, 29], [38, 30.8], [31.8, 31], [26, 28.6], [21, 27]]);
const S_CHEST = form((x, y) => (!CHEST(x, y) ? null : any([signAt(29, 25, CHEST_RUNES[0]), signAt(33, 26, CHEST_RUNES[1]), signAt(42, 26, CHEST_RUNES[2])])(x, y) ? 't' : y > 28 ? 'R' : 'r'));
// the pleats on the sword shoulder: typed, fanning out to the left, a bright fold on each
const PLEAT = [10, 17, ['.......P.....', '......PPP..P.', '....P.PpqPPqP', '...PPPPpqqpqq', '...PpqPPpqqpq', '..PppqqPPpqqp', '..PpvpqqPPpqq', '.PppvvpqqPPpq', '.PpvvvvppqPPp', 'PPpvvvvvvpqPP', 'PPPPvvvvvvvPP', '...PPPPvvvvPP', '.......PPPPPP']];
const ROUND = ([x, y], r) => form((a, b) => (Math.hypot(a - x, b - y) <= r ? (a - x + b - y < -r * 0.3 ? 'w' : 'g') : null));
const DRAPE = [[25, 26.6], [27, 28.4], [30, 29.8], [33, 29.6], [36, 27.8], [37.6, 25.4], [38.4, 22.6]];
const S_GOLD = () => [new Map(Array.from({ length: 14 }, (_, i) => 25 + i).flatMap((x) => { const y = Math.round(at(DRAPE, x)); return [[`${x},${y - 1}`, x % 4 === 1 ? 'w' : 'g'], [`${x},${y}`, 'g'], [`${x},${y + 1}`, 'G']]; })),
  [23, 26, ['GgG', 'GwG', 'ggG', 'wgG', 'wgG', 'wgG', 'wgG', 'wgG', 'GgG', '.G.'], 'whole'], ROUND([38.4, 22.4], 1.6), ROUND([24, 25], 1.6), ROUND([23, 20.8], 2.5)];
const BARE = [TORSO[0], TORSO[1], TORSO[2].map((q, i) => (i < 13 ? q : q.replace(/[re]/g, i < 15 ? 'c' : '.')))]; // the strip of cloth under the belt is gone
const SKETCH2 = (runes) => ({ back: () => [S_CAPE(runes)], look: { torso: BARE, collar: S_CHEST, behind: [[...PLEAT, 'whole']], head: S_HOOD, burn: 'none' }, front: () => [S_RIM, [...S_FACE, 'whole'], ...S_GOLD()], arms: OWN_SWORD });
const STAR_CLOTH = { u: '666bb4', r: '4a4f94', R: '3d3c82', e: '46207c', Q: '231a44', t: 'a0a5ff', p: 'a44af0', q: '7a3cb8', v: '63309c', P: '46207c' };
export const options = [['A', 'Your sketch with a line of small runes running along the cape.', 'small'], ['B', 'Your sketch with three big runes on the cape, in the places of your stars.', 'big']]
  .map(([label, idea, runes]) => ({ label, idea, parts: { body: finalBoss({ ...COLOURS, ...STAR_CLOTH }, SKETCH2(runes)) } })); // y: 'a9aeff' = the eyes and the sword line glow violet instead of orange
// for first-hero-anims.mjs: the picked look (B: big runes) in layers
export const LAYERS = { COLOURS, STAR_CLOTH, BIG_RUNES, S_CAPE, S_CHEST, S_HOOD, S_RIM, S_FACE, S_GOLD, PLEAT, BARE, LEGS, ARM_L, ARM_R, GUARD, BLACK, EDGE, form, outlined, mirror, cutTop, at, signAt, OWN_SWORD, DX, UP };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [n, p] of Object.entries({ HEAD, HEAD_B, HEAD_C, HEAD_D, HEAD_E, HEAD_F, RAG, TABARD, TORSO, LEGS, ARM_L, GUARD, ARM_R, COLLAR })) p[2].forEach((r, i) => { if (r.length !== p[2][0].length) throw new Error(`${n} row ${i}: ${r.length} letters`); });
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
  const dir = new URL('../../../docs/proposals/art-redraw/first-hero/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL('looks.json', dir), JSON.stringify({ id: 'first_hero', note: 'first_hero13', name: 'Final boss, the First Hero: your sketch, with runes', zoom: 3, options }, null, 1));
}
