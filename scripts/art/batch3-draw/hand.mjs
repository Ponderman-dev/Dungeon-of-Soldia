// BATCH-3 ENEMY ART, ROUND 5 (session 78, user: 'ditch the current design, redesign everything again, follow the same
// rule'). Every option is DRAWN BY HAND here as rows of letters, the way the approved session-78 art was made (chest
// Mimic, Orc Brute, Cave Worm, Spiderling): no shape kit, no agents. Rules: docs/proposals/art-redraw/batch3-options/
// BRIEF.md (the 9 user rules) + art.md 'OLD ENEMY STYLE' (the old colour ramps, a coloured outline clearly darker than
// the body, few colours, flat 3-tone shading, light from the top-left) + TRUE 3x pixels for everyone (fodder too).
// One letter = one colour of an old ramp (LETTERS), the same letter everywhere, so a drawing reads like the sprite.
// Usage: node scripts/art/batch3-draw/hand.mjs [id ...]   -> docs/proposals/art-redraw/batch3-v5/<id>.json
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url).pathname, OUT = root + 'docs/proposals/art-redraw/batch3-v5/';
export const LETTERS = {
  q: '5a6078', w: 'b8ac90', e: 'efe6cf', r: 'f4ecd7', // bone: outline, shade, base, light
  t: '346878', y: '5fa3b0', u: 'a4dfe4', i: 'bfe7e6', // ice / teal
  B: '24306e', b: '3b5fc4', n: '6f9bea', m: '9ab8ea', // blue
  W: '4a2e22', x: '7a4e2e', c: 'a87a48', v: 'c2a079', // wood
  P: '4a2e80', p: '5f3da0', o: '7a4fc0', l: 'a884e0', // purple
  G: 'b86a1e', g: 'f2b63c', h: 'ffe880', // gold / spark (its outline = wood x)
  S: '3a2e4a', a: '8e96ac', d: 'c4cad8', // steel (its shade = bone outline q)
  R: '2c2238', k: '44385f', j: '5a4c78', f: '8c809a', // robe / abyss
  D: '7a2030', z: 'c8403a', Z: 'f07850', // red
  N: '2c5a34', K: '4f8f3a', L: '8cc24a', M: 'c8e87a', // green
  F: '161c48', E: '2a3f8e', // deep blue (darker outline + shade: the picked Rimebone hood)
  I: 'e0559a', '#': '1a1020', O: 'f4f2ea', // pink, pupil / mouth dark, white
};
// a part from its LEFT and BOTTOM edge in art pixels (0 = the middle / the ground), drawn in LETTERS
const P = (left, bottom, rows, anchor) => {
  const w = rows[0].length, h = rows.length, palette = [];
  const out = rows.map((r) => { if (r.length !== w) throw new Error(`row width ${r.length} != ${w}: ${r}`);
    return [...r].map((c) => { if (c === '.') return '.'; if (!LETTERS[c]) throw new Error('letter ' + c + ' in ' + r);
      let k = palette.indexOf('0x' + LETTERS[c]); if (k < 0) k = palette.push('0x' + LETTERS[c]) - 1; return k.toString(36); }).join(''); });
  return { x: left + w / 2, y: bottom - h / 2, w, h, anchor: anchor || [w / 2, h], art: { palette, rows: out } };
};
const mid = (rows) => -Math.floor(rows[0].length / 2);
// A front-view figure: body on the ground and centred, head one row into it, weapon at its side (anchor = the hand).
const figure = ({ body, head, weapon, hand, wx = 2, wy = 0, headUp = 0 }) => ({
  body: P(mid(body), 0, body), head: P(mid(head), -(body.length - 1) - headUp, head),
  weapon: P(wx, -wy, weapon, [hand[0] + 0.5, hand[1] + 0.5]),
});
// A bow held upright at the side: string, two curved limbs, the bone hand on the grip and a nocked arrow.
const bow = (o, f, arrow) => [
  '..' + o + '.....', '.' + o + f + o + '....', '.d' + o + f + o + '...', '.d.' + o + f + o + '..', '.d..' + o + f + o + '.', '.d..' + o + f + o + '.',
  '.d..qeq.', '.d' + arrow + 'qew' + arrow[1], '.d..qwq.',
  '.d..' + o + f + o + '.', '.d..' + o + f + o + '.', '.d.' + o + f + o + '..', '.d' + o + f + o + '...', '.' + o + f + o + '....', '..' + o + '.....'];
const rep = (s, n) => s.repeat(n);
// recolour rows: swap(rows, 'mn nb bE BF') = every m becomes n, n becomes b ... (all at once)
const swap = (rows, pairs) => { const m = Object.fromEntries(pairs.split(' ').map((p) => [p[0], p[1]])); return rows.map((r) => [...r].map((c) => m[c] || c).join('')); };

const D = {};
// ================= RIMEBONE ARCHER (floor 30+): a frozen skeleton archer, ice arrows that chill =================
D.rimeArcher = { name: 'Rimebone Archer', options: [
  ['A', 'Ice crown: a crown of ice spikes has grown out of its skull, both eye sockets glow cyan, an icicle beard, frozen shins, a bow of solid ice.', figure({
    body: ['..qqqq..', '.qiuewq.', 'qur##wwq', 'qrwrrwwq', '.qr##wq.', '..qrwq..', '.qrewwq.', '.qrqqwq.', '.quqquq.', '.tuttut.', '.tt..tt.'],
    head: ['.....ti.....', '..ti.tu.ti..', '..tu.tu.tu..', '..qqqqqqqq..', '.qreeeeewwq.', 'qreeeeeewwwq', 'qriueeeiuwwq', 'qruueeeuuwwq', '.qree#eewwq.', '..qreeewwq..', '..q#e#e#wq..', '..qwwwwwwq..', '...quqquq...', '....u..u....'],
    weapon: bow('t', 'u', 'ui'), hand: [5, 7], wx: 1, wy: 0, headUp: -2 })],
  ['B', 'Frozen hood: a blue hood with a white fur rim; inside the dark opening only two cyan eyes and a skull jaw. A torn cloak, a wooden bow.', figure({
    body: ['..BBBBBB..', '.BmnnnnbB.', 'BmnnnnnbbB', 'BmnneennbB', 'BnnnnnnbbB', 'BnnnnnnbbB', 'BnBnnnBbbB', '...qrqwq..', '...qrqwq..', '...qq.qq..'],
    head: ['.....BBBB.....', '...BBnnnbBB...', '..BmnnnnnbbB..', '.BmnnnnnnnbbB.', '.BnOOOOOOOObB.', 'BnOd######dObB', 'BnO#uu##uu#ObB', 'BnO#uu##uu#ObB', 'BnOd#qeeq#dObB', '.BnOdq#e#qdOB.', '.BbnOOddOOnbB.', '..BBBBBBBBBB..'],
    weapon: bow('W', 'c', 'ui'), hand: [5, 7], wx: 2, wy: 0 })],
  // PICKED (user: 'B but darker blue, slightly taller, smaller eyes')
  ['B2', 'Your pick B with your changes: a darker blue hood and cloak, two rows taller (longer cloak and legs), smaller eyes deeper in the hood.', figure({
    body: swap(['..BBBBBB..', '.BmnnnnbB.', 'BmnnnnnbbB', 'BmnneennbB', 'BnnnnnnbbB', 'BnnnnnnbbB', 'BnnnnnnbbB', 'BnBnnnBbbB', '...qrqwq..', '...qrqwq..', '...qrqwq..', '...qq.qq..'], 'mn nb bE BF'),
    head: swap(['.....BBBB.....', '...BBnnnbBB...', '..BmnnnnnbbB..', '.BmnnnnnnnbbB.', '.BnOOOOOOOObB.', 'BnOd######dObB', 'BnO########ObB', 'BnO#uu##uu#ObB', 'BnOd#qeeq#dObB', '.BnOdq#e#qdOB.', '.BbnOOddOOnbB.', '..BBBBBBBBBB..'], 'mn nb bE BF'),
    weapon: bow('W', 'c', 'ui'), hand: [5, 7], wx: 2, wy: 1 })],
  ['C', 'Frozen in: it stands waist-deep in a block of ice (its leg bones show through), a frost cap and an ice shard on its skull, one eye dark, one glowing.', figure({
    body: ['....qqqq....', '...qrewwq...', '..qr##ewwq..', '..qrwrrwwq..', '.ttqr##wqtt.', 'tiuutrwtuuyt', 'tiuuuuuuuyyt', 'tuuuqeuuuyyt', 'tuuuqeuquyyt', 'tuyuuuuuyyyt', '.tttttttttt.'],
    head: ['..........ti.', '..qqqqqq.tut.', '.qOOOeeeqtuq.', 'qOOeeeeetuwwq', 'qreeeeeeewwwq', 'qr##eeeuuwwwq', 'qr##eeeuiwwwq', '.qree#eeewwq.', '..qreeeewwq..', '..q#e#e#ewq..', '..qwwwwwwwq..', '...qqqqqqq...'],
    weapon: bow('S', 'a', 'ui'), hand: [5, 7], wx: 3, wy: 1 })],
] };

// ================= BOG HAG (floor 40+): a swamp witch who hexes (weakens) your strongest hero =================
D.bogHag = { name: 'Bog Hag', options: [
  ['A', 'Crooked hat: a big bent witch hat with a green band, a green face with a hooked nose, yellow eyes and one tooth; a staff topped with a bubbling green flask.', figure({
    body: ['.RRRRRRRR.', 'RfjjjjkkkR', 'RjjjjjkkkR', 'NLjjjjkkkR', 'NNjjjjkkkR', '.RjjjjkkkR', 'RjjjjjjkkR', 'RjRjjRjkRR', '.R.RR.R.R.'],
    head: ['.........RR.....', '........RjkR....', '.......RjkkR.RR.', '......RjjkkkRkR.', '.....RjjjkkkkR..', '....RjjjjkkkkR..', '.RRjLLLLLLLLkRR.', 'RjjjjjjjjkkkkkkR', '.RRRNNNNNNNNRRR.', '...NMLLLLLLKN...', '...NLh#LLh#KN...', '...NLLLNNLLKN...', '...NLL#OO#KKN...', '....NNNNNNNN....'],
    weapon: ['.NNN.', 'NMLKN', 'NLLKN', '.NNN.', '..W..', '.WcW.', '.WcW.', 'NLLKN', 'NLKKN', '.WcW.', '.WcW.', '.WcW.', '.WcW.', '..W..'], hand: [2, 7], wx: 4, wy: 0 })],
  ['B', 'Moss hair: her face is buried in hanging swamp moss; only two yellow eyes and a wide grin of teeth show. A brown shawl, a staff with a glowing cage lantern.', figure({
    body: ['.WWWWWWWW.', 'WvccccxxxW', 'WccccxcxxW', 'NLcccccxxW', 'NNccccxxxW', '.WcccccxxW', 'WcWccWcxWW', '.W.WW.WW..'],
    head: ['....N....N....', '..N.NK..NK.N..', '..NKNKNNNKNK..', '.NKLLLLLLLKKN.', 'NKLLKLLLKLLKKN', 'NKLKLLLLLKLKKN', 'NKLh#KLKh#LKKN', 'NKLKKLLLKKLKKN', 'NKK#O#O#O#OKKN', 'NKLK######KKKN', 'NK.NKLNKLNK.KN', 'N..N.KN.KN...N', '...N..N..N....'],
    weapon: ['..WW...', '.WcxWW.', '.Wc..W.', '.Wc..S.', '.Wc.SSS', '.Wc.SMS', '.Wc.SLS', '.Wc.SSS', 'NLLK...', 'NLKK...', '.Wc....', '.Wc....', '.Wc....', '.Wc....', '..W....'], hand: [1, 8], wx: 4, wy: 0, headUp: -3 })],
  // PICKED (user: 'b but taller')
  ['B2', 'Your pick B, taller: two more rows of shawl so she stands as tall as the other casters.', figure({
    body: ['.WWWWWWWW.', 'WvccccxxxW', 'WccccxcxxW', 'NLcccccxxW', 'NNccccxxxW', '.WccccxxxW', '.WcccccxxW', '.WccccxxxW', 'WcWccWcxWW', '.W.WW.WW..'],
    head: ['....N....N....', '..N.NK..NK.N..', '..NKNKNNNKNK..', '.NKLLLLLLLKKN.', 'NKLLKLLLKLLKKN', 'NKLKLLLLLKLKKN', 'NKLh#KLKh#LKKN', 'NKLKKLLLKKLKKN', 'NKK#O#O#O#OKKN', 'NKLK######KKKN', 'NK.NKLNKLNK.KN', 'N..N.KN.KN...N', '...N..N..N....'],
    weapon: ['..WW...', '.WcxWW.', '.Wc..W.', '.Wc..S.', '.Wc.SSS', '.Wc.SMS', '.Wc.SLS', '.Wc.SSS', '.Wc....', 'NLLK...', 'NLKK...', '.Wc....', '.Wc....', '.Wc....', '.Wc....', '.Wc....', '..W....'], hand: [1, 9], wx: 4, wy: 0, headUp: -3 })],
  ['C', 'Frog hood: she wears a frog skin as a hood, its two bulging eyes on top, her pale face with one tooth underneath; a purple dress, a bone necklace, a hex doll full of pins.', figure({
    body: ['.PPPPPPPP.', 'PloooopppP', 'PoeoeoeppP', 'tuoooopppP', 'ttoooopppP', '.PoooopppP', 'PooooooppP', 'PoPooPopPP', '.P.PP.PP..'],
    head: ['.NNN......NNN.', 'NhhhN....NhhhN', 'Nh#hNNNNNNh#hN', 'NLLLLLLLLLLLKN', 'NLLLLLLLLLLKKN', 'NLNNNNNNNNNNKN', 'NLNuuuuuuuyNKN', 'NLNu#uuuu#yNKN', 'NLNuuutuuuyNKN', 'NLNuy####yyNKN', '.NNtuuOuuytNN.', '...tttttttt...'],
    weapon: ['..WW..', '.WvcW.', '.Wc#W.', '.WccWI', 'WvcccW', '.WccW.', '.WcxW.', '.tuyt.', '.tyyt.', '..Wc..', '..Wc..', '..Wc..', '..W...'], hand: [2, 7], wx: 4, wy: 0 })],
] };

// ================= COIL CRAWLER (floor 45+): a metal centipede with electric coils; it bursts when it dies =================
// Side view, facing right (the game flips it). One `body` part for the still picture. Built from pieces set side by side.
// zip(columns...) = pieces drawn side by side, each a list of rows of the same height
const zip = (...cols) => cols[0].map((_, y) => cols.map((c) => c[y]).join(''));
const times = (col, n) => Array.from({ length: n }, () => col);
{ // A: shell segment, coil ring between two shells, head
  const seg = ['......', '......', '......', '.xxxx.', 'xhhggx', 'xhgggx', 'xggggx', 'xgGGGx', '.xxxx.', '.S..S.', '.S..S.'];
  const coil = ['.h', 'BB', 'mn', 'nb', 'BB', 'mn', 'nb', 'BB', '..', '..', '..'];
  const headA = ['........', '....h..h', '....S..S', '.SSSSSS.', 'SddaaaqS', 'Sdaah#qS', 'Saaah#qS', 'SaqqqSOO', '.SSSS.SO', '.S..S...', '.S..S...'];
  // B: steel tail cap, see-through coil rings, brass head with a lens
  const cap = ['...', '...', '.S.', 'SdS', 'SaS', 'SaS', 'SaS', 'SqS', '.S.', 'S.S', '...'];
  const ring = ['....', '.Bb.', 'Bmnb', 'Bn.b', 'Bn.b', 'Bn.b', 'Bn.b', 'Bn.b', 'Bnnb', '.Bb.', '....'];
  const headB = ['....h...', '....x...', '.xxxxxx.', 'xhhggggx', 'xhSSSSgx', 'xgSOuuSx', 'xgSu#uSx', 'xgSuuuSx', 'xgGSSSGx', '.xxOxOx.', '.S....S.'];
  // C: three steel plates, a head, two tesla balls on rods above
  const plate = (l, last) => ['S' + l + 'S', 'S' + (last ? 'daaaq' : 'daaaa') + 'S', 'S' + (last ? 'aaaqq' : 'aaaaa') + 'S', 'S' + (last ? 'aqqqq' : 'aaaqq') + 'S', 'SqqqqqS'];
  const shell = ['.SSSSSSSSSSSSSSSSS.', ...zip(plate('ddaaa'), plate('ddaaa').map((r) => r.slice(1)), plate('ddaaq', true).map((r) => r.slice(1))), '.SSSSSSSSSSSSSSSSS.', '..S..S..S..S..S..S.'];
  const headC = ['...S.S.', '.SSSSS.', 'SdaaaqS', 'Sahh#qS', 'Sahh#qS', 'SqqqSOO', '.SSS..O', '.......'];
  D.coilCrawler = { name: 'Coil Crawler', options: [
    ['A', 'Brass segments: three round brass shells in a row, a tall glowing blue coil with a spark between each, a steel head with a yellow eye and white pincers.',
      { body: P(-16, 0, zip(seg, coil, seg, coil, seg, coil, headA)) }],
    ['B', 'Living spring: its whole body IS one big blue coil spring (you see through the rings) between a steel tail cap and a brass head with one big glass lens for an eye.',
      { body: P(-15, 0, zip(cap, ...times(ring, 5), headB)) }],
    ['C', 'Tesla back: a low armoured steel crawler carrying two big blue tesla balls on brass rods, a yellow arc jumping between them; a glowing eye and a white pincer.',
      { body: P(-13, 0, [
        '...BBB.........BBB........',
        '..BmmnB..h....BmmnB.......',
        '..BmnnBhh.hh.hBmnnB.......',
        '..BnnbB....h..BnnbB.......',
        '...BBB.........BBB........',
        '....g...........g.........',
        '....G...........G.........',
        ...zip(shell, headC)]) }],
  ] };
}

// ================= THE OTHER 12, ROUND 2 (user: the first try was 'small, compressed, less grand, these are end game
// enemies; the first 3 are perfect'): everything redrawn BIGGER: tall headgear, big weapons, bulky brutes, large creatures.
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));
// M(leftHalves, 'da aq') = a symmetric picture from its left half; the right half is shaded one step darker by the pairs
const M = (half, dark = '') => half.map((r, i) => r + flip(dark ? swap([r], dark) : [r])[0]);
const one = (rows, left) => ({ body: P(left ?? mid(rows), 0, rows) });
const batBig = ['RR........', 'RkRR......', 'RjkkRR....', 'RjjkkkRR..', 'RjkjjkkkR.', '.RkRjjkkkR', '..R.RjkRkR', '.....RkR.R', '......R...'];

// ---- ABYSS SPAWN (50+, fodder): a dark blob that splits in two when killed ----
D.abyssSpawn = { name: 'Abyss Spawn', options: [
  ['A', 'Split seam: two dark lobes already pulling apart down the middle, one white eye on each half, both looking at the seam.',
    one(M(['....RRRR.', '..RRfjjkR', '.RffjjjkR', 'RffjjjjkR', 'RfjOOOjkR', 'RjjOO#jkR', 'RjjOO#jkR', 'RjjjjjjkR', 'RjjjjjkRR', 'RjjjjkR..', '.RRRRR...']))],
  ['B', 'Twin heads (your pick, bigger): one blob with two bumps, a pink slit eye in each, and one shared mouth full of teeth.',
    one(M(['..RRRR...', '.RffjjR..', 'RffjjjjR.', 'RfjjIjjjR', 'RjjjIjjjj', 'RjjjIjjjj', 'Rjjjjjjjj', 'RjO#O#O#O', 'Rjjjjjjjj', '.RRRjjjRR', '....RRR..'], 'fj jk'))],
  ['C', 'Tar drop: a tall drop of tar with one huge pink eye, purple spots, dripping at the bottom.',
    one(M(['.......R', '......Rf', '.....Rfj', '....Rfjj', '...Rfjjj', '..RfjjOO', '.RfjjOOO', '.RjjOOOI', 'RfjjOOI#', 'RjjjOOI#', 'RjjjOOOI', 'RjpjjOOO', 'RjjjjjOO', '.Rjjpjjj', '.RRjjRRj', '..R.R..R'], 'fj jk'))],
] };
// ---- ABYSS MITE (the half an Abyss Spawn splits into): the same idea, half the size ----
D.abyssMite = { name: 'Abyss Mite', options: [
  ['A', 'Half of Spawn A: one lobe with one white eye.', one(['...RRRR...', '.RRfjjkR..', 'RffjjjkkR.', 'RfjOOOjkkR', 'RjjOO#jkkR', 'RjjjjjjkkR', 'RjjjjjkkR.', '.RRRRRRR..'])],
  ['B', 'Half of Spawn B: one pink eye and a mouth of teeth.', one(['..RRRR....', '.RffjjRR..', 'RfjIIjjkR.', 'RjjI#jjkkR', 'RjO#O#OkkR', 'Rj#####kkR', '.RRjjjkkR.', '...RRRRR..'])],
  ['C', 'Half of Spawn C: a small tar drop with one pink eye.', one(['....RR....', '...RfjR...', '..RfjjkR..', '.RfjOOOkR.', 'RfjOOI#OkR', 'RjjOOI#OkR', 'RjjjOOOkkR', '.RRjjRRkR.', '..R..R.R..'])],
] };

// ---- WYVERN WHELP (55+, fodder, flies): a young Storm Wyvern (blue, yellow sparks), side view facing right ----
// (user on the first try: 'looks like a mouse' -> a real little dragon: long neck, horns, snout, big raised wings)
{ const wing = ['....BB.....', '...BnmBB...', '..BnmmmnB..', '.BnmmBmmnB.', 'BnmmmBmmBnB', 'BnmmBnmmBnB', 'BnmB.BnB.BB', 'BnB...BB...', 'BB.........'], far = swap(wing, 'mn nb bE BF');
  const low = ['.............BnO#nnnB.', '.............BnnnnnBBB', '............BmnbBhhB..', 'h..........BmnbB......', 'hg....BBBBBmnnbB......', '.gh.BBmnnnnnnnbB......', '..gBbnnnnnnnbbB.......', '...BBbbnhhhhbB........', '.....BBBhhhBB.........', '......BnB.BnB.........', '......BB..BB..........'];
  const whelp = (top) => ({ wingFar: P(-10, -7, far, [9, 9]), body: P(-11, 0, [...top, ...low]), wingNear: P(-14, -5, wing, [9, 9]) });
  D.wyvernWhelp = { name: 'Wyvern Whelp', options: [
    ['A', 'Little wyvern: a small copy of the big one: long neck, two horns, a snout, big raised wings, yellow belly and a bolt tail.',
      whelp(['...............B.B....', '..............BnBnB...', '.............BmnnnnB..'])],
    ['B', 'Egg shell: the same little wyvern, just hatched: it still wears the top of its white egg shell as a helmet.',
      whelp(['..............O.O.O...', '.............OOOOOOd..', '.............BOOOOdB..'])],
    ['C', 'Spark horns: the same little wyvern with glowing yellow horns, already crackling.',
      whelp(['...............g.g....', '..............BgBgB...', '.............BmnnnnB..'])],
  ] }; }

// ---- VOID EYE (60+, flies): a floating eye that shoots dark bolts and marks a hero ----
D.voidEye = { name: 'Void Eye', options: [
  ['A', 'Lidded orb: a big purple ball of flesh with heavy lids around one huge eye (pink iris), tentacles hanging below.',
    one(M(['.....PPPPP', '...PPllooo', '..Pllooooo', '.PlooooPPP', '.PlooPPOOO', 'PlooPOOOOO', 'PlooPOOOII', 'PooPOOOII#', 'PooPOOOII#', 'PooPOOOOII', 'PpooPOOOOO', '.PpoPPOOOO', '.PppooPPPP', '..PPpppppp', '...PPPPPPP', '...P.P..P.', '..P..P..P.', '..P...P..P', '......P...'], 'lo op'))],
  ['B', 'Winged eye: a bare white eyeball with a red iris, carried by two big dark bat wings, a nerve trailing below.', {
    wingL: P(-16, -6, batBig, [10, 6]), wingR: P(6, -6, flip(batBig), [0, 6]),
    body: P(-7, 0, M(['...RRRR', '.RROOOO', '.ROOOOO', 'ROOOOOz', 'ROOOOzZ', 'ROOOzZZ', 'ROOOzZ#', 'ROOOzZ#', 'ROOOzZZ', 'ROOOOzZ', '.ROOOOz', '.RdOOOO', '..RRddd', '....RRR', '......z', '......z'])) }],
  ['C', 'Stalk cluster: a purple orb with one big eye and three small eyes on stalks that look around on their own.',
    one(M(['.PPP......', 'PO#OP...PP', '.PPP...PO#', '..P....PO#', '..PP....PP', '...P.....P', '...PP...Pp', '....PPPPPp', '...Plloooo', '..Ploooooo', '.PlooOOOOO', '.PloOOOOII', '.PooOOOII#', '.PooOOOII#', '.PpoOOOOII', '..PpoOOOOO', '...PPppppp', '.....PPPPP'], 'lo op'))],
] };

// ---- FALLEN PALADIN (60+, strong): a fallen dark knight, dark hits, shields its allies ----
const knightBody = ['.S..............S.', 'SdS.SSSSSSSSSS.SdS', 'SdaSdaaaaaaaaqSaqS', 'SaaSaaaDDDDaaqSqqS', '.SSSaaaDzzDaaqSSS.', 'SdaSaaaDzzDaaqS...', 'SaaSaaaaDDaaaqS...', 'SaaSqqqqqqqqqqS...', 'SqqS.SDzzzzDS.....', '.SS..SDzzzzDS.....', '....SaDzzzzDqS....', '....SaaSDDSaqS....', '....SaaS..SaqS....', '....SdaS..SdqS....', '....SSSS..SSSS....'];
D.fallenPaladin = { name: 'Fallen Paladin', options: [
  ['A', 'Horned helm: a dark steel great helm with two tall horns and a glowing red visor; spiked shoulders, a red tabard, a heavy mace.', figure({ body: knightBody,
    head: M(['S.......', 'SS......', 'SdS.....', 'SdaS.SSS', '.SdaSdaa', '..SSdaaa', '..Sdaaaa', '..Sdaaaa', '..SzZZzz', '..Sdaaa#', '..Sdaa#a', '..Sdaaa#', '..Sdaa#a', '...Sdaaa', '....SSSS'], 'da aq Zz'),
    weapon: ['..S.S..', '.SSSSS.', 'SddaaqS', 'SdaaaqS', 'SaaaqqS', '.SSSSS.', '..S.S..', '...a...', '...a...', '...a...', '..SdS..', '..SaS..', '..SqS..', '...a...', '...a...', '...S...'], hand: [3, 11], wx: 5, wy: 3 })],
  ['B', 'Tower shield: it stands behind a huge dark shield with a red eye on it (it shields its allies); a flat helm with a red cross slit and a red crest, a greatsword held up.', figure({
    body: ['........SSSSSSSS..', '.SSSSSSSSSdaaaaqS.', 'SddaaaaaaqSaaaaqqS', 'SdaaaaaaaqSaaaaqqS', 'SdaazzzaaqSaaaqqS.', 'Sdaz#O#zaqSaaaqS..', 'Sdaz###zaqSaaaqS..', 'SdaazzzaaqSqqqqS..', 'SdaaaaaaaqSzzzDS..', 'SdaaazaaaqSzzzDS..', '.SdaazaaqSSaqSaqS.', '.SdaaaaaqSSaqSaqS.', '..SdaaaqS.SaqSaqS.', '...SdaqS..SdqSdqS.', '....SSS...SSSSSSS.'],
    head: M(['......D', '.....Dz', '.SSSSSS', 'Sddaaaa', 'Sdaaaaa', 'Sdaaaaz', 'Sdaaaaz', 'Szzzzzz', 'Sdaaaaz', 'Sdaaaaz', 'Sdaaaaz', 'Sdaaaaa', 'Sqaaaaa', '.SSSSSS'], 'da aq'),
    weapon: ['...S...', ...Array(13).fill('..SdaS.'), 'SSSSSSS', '.SDzDS.', '..SaS..', '..SqS..', '...D...'], hand: [3, 16], wx: 6, wy: 4 })],
  ['C', 'Skull knight: an open helm with a bare skull inside and a tall purple plume; purple tabard, a spiked flail on a chain.', figure({ body: swap(knightBody, 'DP zo'),
    head: M(['.......P', '......Pl', '......Po', '...SSSSS', '..Sdaaaa', '.Sdaaaaa', '.Sdqqqqq', '.Sqreeee', '.Sqe##ee', '.Sqe##ee', '.Sqreee#', '.SaSqree', '..SS#e#e', '...Sqwww', '....SSSS'], 'da aq re ew lo'),
    weapon: ['..S.S..', '.SSSSS.', 'SSdaqSS', '.SaaqS.', 'SSaqqSS', '.SSSSS.', '..S.S..', '...a...', '...S...', '...a...', '...S...', '...W...', '..SdS..', '..SaS..', '..SqS..', '...W...', '...W...'], hand: [3, 13], wx: 5, wy: 3 })],
] };

// ---- STORM CALLER (65+): an electric caster, chain lightning ----
{ const robe = ['..BBBBBBBB..', '.BmnnnnnnbB.', 'BmnnnnhnnbbB', 'BnnBnhhnnbbB', 'danBnnhhnbbB', 'ddaBnnhnnbbB', '.BBBnhnnnbbB', '..BnnnnnnbbB', '.BmnnnnnnbbB', 'BmnnnnnnnbbB', 'BnnnnnnnnbbB', 'BnBnnBnnBbBB', '.B.BB.BB.B..'];
  D.stormCaller = { name: 'Storm Caller', options: [
    ['A', 'Lightning hair: grey skin, hair standing straight up like yellow bolts, big glowing goggles; a blue robe with a bolt on the chest, a rod with a crackling spark ball.', figure({ body: robe,
      head: M(['...h...h', '...hg..h', 'h..hg.hg', 'hg.hghgh', '.hghghgh', '..xggggg', '..SSSSSS', '.Sddaaaa', 'Sdaaaaaa', 'SdBBBBBa', 'SdBhhhBa', 'SdBhOhBa', 'SdBBBBBa', '.Sdaaaaa', '.Sda####', '.SdaOOOO', '..Sdaaaa', '...SSSSS'], 'da aq'),
      weapon: ['...h...', '.h.h.h.', '..hgh..', 'hhgOghh', '..hgh..', '.h.h.h.', '...h...', '...S...', '...a...', '...a...', '..SdS..', '..SaS..', '...a...', '...a...', '...a...', '...a...', '...S...'], hand: [3, 10], wx: 5, wy: 0 })],
    ['B', 'Cloud head: its head IS a big dark thundercloud with two yellow eyes, rain falling on its shoulders; it holds a lightning bolt as a staff.', figure({ body: swap(robe, 'hn dR aj'),
      head: M(['....RRRR.', '..RRfjjjR', '.Rfjjjjjj', 'Rfjjjjjjj', 'Rjjjhhhjj', 'Rjjjh#hjj', 'Rjjjhhhjj', 'Rjjjjjjjj', '.Rkjjkkjj', '..RRRkRRR', '....n...n', '......n..', '...n....n'], 'fj jk'),
      weapon: ['....hh.', '...hhg.', '..hhg..', '.hhg...', 'hhhhhh.', '...hhg.', '..hhg..', '.hhg...', '..hg...', '..h....', '..W....', '.RjR...', '.RkR...', '..W....', '..W....', '..W....', '..W....'], hand: [2, 11], wx: 5, wy: 0, headUp: -3 })],
    ['C', 'Rod helmet: a tall brass helmet with a lightning rod on top and a dark visor (two yellow eyes); a dark robe with yellow zigzag trim, a big tuning fork.', figure({
      body: ['..RRRRRRRR..', '.RfjjjjjjkR.', 'RfjjjjjjjkkR', 'RhjhjhjhjhkR', 'xgxRjjjjjkkR', 'xxgRjjjjjkkR', '.RRRjjjjjkkR', '..RjjjjjjkkR', '.RfjjjjjjkkR', 'RfjjjjjjjkkR', 'RhjhjhjhjhkR', 'RjRjjRjjRkRR', '.R.RR.RR.R..'],
      head: M(['......h', '......g', '......x', '.....xx', '...xxxx', '..xhhgg', '.xhgggg', '.xggggg', 'xhggggg', 'x######', 'x#hhh##', 'x#hhh##', 'x######', 'xgxgxgx', 'xGGGGGG', '.xxxxxx']),
      weapon: ['h.....h', 'x.....x', 'g..h..g', 'g.....g', 'g..h..g', 'g.....g', 'xg...gx', '.xgggx.', '..xgx..', '...x...', '..xgx..', '..xGx..', '...x...', '...x...', '...x...', '...x...', '...x...'], hand: [3, 11], wx: 5, wy: 0 })],
  ] }; }

// ---- DOOM HERALD (85+): a dark herald that dooms a hero (a countdown curse) ----
{ const robe = ['..RRRRRRRR..', '.RfjjjjjjkR.', 'RfjjjjjjjkkR', 'RjjRjjjjjkkR', 'qejRjjjjjkkR', 'qwwRjjjjjkkR', '.RRRjjjjjkkR', '..RzzzzzzzzR', '..RjjjzjjkkR', '.RfjjjzjjkkR', '.RjjjjzjjkkR', 'RfjjjjjjjkkR', 'RjjjjjjjjkkR', 'RjRjjRjjRkRR', '.R.RR.RR.R..'];
  D.doomHerald = { name: 'Doom Herald', options: [
    ['A', 'Bell ringer: a tall pointed dark hood, inside it only red eyes and a red mouth; a red sash, a bony hand, and a great bell that tolls the doom.', figure({ body: robe,
      head: M(['.......R', '......Rf', '.....Rfj', '....Rfjj', '...Rfjjj', '..Rfjjjj', '.Rfjj###', '.Rjj####', 'Rfjj#zz#', 'Rjjj####', 'Rjjj###z', 'Rjjj####', '.RjjR###', '.RRjjRRR', '...RRRRR'], 'fj jk'),
      weapon: ['....W....', '...qeq...', '...qwq...', '....W....', '...SSS...', '..SdaqS..', '..SdaqS..', '.SdaaaqS.', '.SdaaaqS.', 'SdaaaaaqS', 'SSSSSSSSS', '....z....', '....z....'], hand: [4, 1], wx: 4, wy: 2 })],
    ['B', 'Alarm clock: its head is a big clock with two bells on top, the hands almost at midnight; a purple sash, a staff with an hourglass running out.', figure({ body: swap(robe, 'zo'),
      head: ['.SSS......SSS.', 'SdaqS....SdaqS', '....SSSSSS....', '..SSOOOOOOSS..', '.SOOOO#OOOOdS.', '.SOOOO#OOOOdS.', 'SOOOOO#OOOOOdS', 'SO#OOO#OOOO#dS', 'SOOOOO#OOOOOdS', 'SOOOOOz####OdS', 'SOOOOOOOOOOOdS', 'SO#OOOOOOOO#dS', '.SOOOOOOOOOdS.', '.SOOOO#OOOOdS.', '..SSOOOOOdSS..', '....SSSSSS....'],
      weapon: ['WWWWWWW', 'WuuuuuW', '.WuuuW.', '..WuW..', '...W...', '..WvW..', '.WvvvW.', 'WvvvvvW', 'WWWWWWW', '...W...', '...W...', '..qeq..', '..qwq..', '...W...', '...W...', '...W...', '...W...', '...W...'], hand: [3, 11], wx: 5, wy: 0 })],
    ['C', 'Plague crow: a wide dark hat with a red band and a long bone beak mask (dark eye lenses, red eyes) hanging over its chest; it swings a censer of green plague smoke.', figure({ body: swap(robe, 'zk'),
      head: M(['....RRR', '...Rfjj', '...Rjjj', '...Rzzz', 'RRRRjjj', 'Rfjjjjj', '.RRRRRR', '..qqqqq', '.qreeee', '.q###ee', '.q#z#ee', '.q###ee', '.qreeee', '..qreee', '...qree', '....qre', '.....qe', '......q'], 'fj jk re ew'),
      weapon: ['..qeq..', '..qwq..', '...S...', '...a...', '...S...', '...a...', '..SSS..', '.SdLqS.', 'SdLMLqS', '.SdLqS.', '..SSS..'], hand: [3, 1], wx: 5, wy: 3, headUp: -5 })],
  ] }; }

// ---- FROST REVENANT (90+, strong): a frozen undead knight, chills and freezes ----
D.frostRevenant = { name: 'Frost Revenant', options: [
  ['A', 'Ice-crusted: ice has grown over its shoulders and helm (two ice horns), a frozen blue skull stares out; an ice tabard, a huge greatsword of solid ice.', figure({
    body: ['tit............tit', ...swap(knightBody.slice(1), 'Dt zu')],
    head: M(['t.......', 'ti......', 'tut..SSS', '.tuSSdaa', '..Sdaaaa', '..Sdaaaa', '..Stuuuu', '..Stu##u', '..Stui#u', '..Stuuu#', '..Stuuuu', '...St#u#', '...Syyyy', '....SSSS'], 'da aq iu uy'),
    weapon: ['...t...', '..tit..', ...Array(14).fill('.tiuyt.'), '..tut..', 'SSSSSSS', '.SdaqS.', '..SaS..', '..SqS..', '...t...'], hand: [3, 19], wx: 5, wy: 5 })],
  ['B', 'Frozen king: a bare skull with a crown of icicles, glowing eyes and a long frozen beard down to its belt; a blue tabard, a great ice axe.', figure({ body: swap(knightBody, 'DB zn'),
    head: M(['.t..t...', '.ti.ti.t', '.tuttuti', '.tuuuuuu', '..qqqqqq', '.qreeeee', 'qreeeeee', 'qre##eee', 'qreuieee', 'qreeeee#', '.qiuuuuu', '.tiuuuuu', '.tiuuuuu', '..tiuuuu', '..tuiuuu', '...tuuuu', '...tu.tu', '....t..t'], 're ew iu uy'),
    weapon: ['.W........', '.W.tttt...', '.Wtiuuut..', '.Wtiuuuyt.', '.Wtiuuuuyt', '.Wtiuuuuyt', '.Wtiuuuyt.', '.Wtuuuyt..', '.W.tttt...', '.W........', '.W........', 'SdS.......', 'SaS.......', 'SqS.......', '.W........', '.W........', '.W........', '.W........', '.W........'], hand: [1, 12], wx: 5, wy: 0, headUp: -6 })],
  ['C', 'Frost wraith: an empty crested helm with cold light inside, a cold core glowing in its chest, no legs: below the waist it trails away into a long icicle; an ice mace.', figure({
    body: ['.ti............it.', 'tuut.SSSSSSSS.tuut', 'tuuySdaaaaaaqSyuut', '.tySdaaa##aaaqSyt.', 'SaSSdaa#ii#aaqSS..', 'SaS.Sdaa##aaaqS...', 'SaS.SdaaaaaaqqS...', 'SqS..SqqqqqqqS....', '.S...SdaaaaqqS....', '.....tSdaaqqSt....', '.....tutSqStyt....', '......tuuuuyt.....', '......tiuuyyt.....', '.......tiuyt......', '........tut.......', '.........t........'],
    head: M(['......t', '......i', '..SSSSS', '.Sdaaaa', 'Sdaaaaa', 'Sdaaaaa', 'Sd#####', 'Sd#ii##', 'Sd#ii##', 'Sd#####', 'SdaS###', 'SdaS###', '.SaaSSS', '..SSS..'], 'da aq'),
    weapon: ['..t.t..', '.ttttt.', 'tiuuuyt', 'ttiuytt', '.ttttt.', '..t.t..', '...S...', '...a...', '...a...', '..SdS..', '..SaS..', '..SqS..', '...a...', '...a...', '...S...'], hand: [3, 10], wx: 5, wy: 5 })],
] };

// ---- PIT FIEND (70+, strong): a demon brute, burning hits, grows stronger as its allies die ----
{ const brute = ['...DDDDDDDDDDDDD....', '.DDZZzzzzzzzzzzDDD..', 'DZzzDZzzzzzzzzzzDzD.', 'DZzzDzzzDzzDzzzzDDD.', 'DzzzDzzzzDDzzzzzD...', 'DzzzDzzzzzzzzzzD....', 'DzzzDDzzzZZzzzzD....', 'DZzzD.DzzzzzzzD.....', 'DzzzD.DSSSSSSSD.....', 'DZzzD.DSSSgSSSD.....', '.DDD..DzzzDzzzD.....', '......DZzzDZzzD.....', '......DzzzDzzzD.....', '......DzzD.DzzD.....', '.....DZzzD.DZzzD....', '.....DDDDD.DDDDD....'];
  D.pitFiend = { name: 'Pit Fiend', options: [
    ['A', 'Horned brute: a huge red demon with two long bone horns, a heavy brow, yellow eyes and fangs; a thick arm and a giant cleaver.', figure({ body: brute,
      head: M(['qq........', 'qeq.......', 'qreq......', '.qreq.DDDD', '..qreDZzzz', '...qDZzzzz', '...DZzzzzz', '...DzDDDzz', '...Dzhh#zz', '...Dzzzzzz', '...Dzzzz##', '...Dz#O###', '...Dz#OO#O', '...DDz####', '....DDDDDD'], 'Zz re ew'),
      weapon: ['.SSSSSSS.', 'SdddaaaqS', 'SddaaaaqS', 'SdaaaaaqS', 'SdaaaaqqS', 'SdaaaqqqS', 'SSSSSaqqS', '..W..SSS.', '..W......', '.DzD.....', '.DzD.....', '.DDD.....', '..W......', '..W......'], hand: [2, 10], wx: 4, wy: 6 })],
    ['B', 'Chain fiend: thick ram horns curled at the sides of its head, a wide grin of teeth; it swings a heavy chain with an iron hook.', figure({ body: brute,
      head: M(['.....DDDDD', '.qqqqDZzzz', 'qreeeqzzzz', 'qrqqeqDDzz', 'qeq.qqh#zz', '.qeqqzzzzz', '..qqDzzzzz', '....Dzzzz#', '....DO#O#O', '....D#####', '....DzO#O#', '....DDzzzz', '.....DDDDD'], 'Zz re ew'),
      weapon: ['.DzzD..', '.DzzD..', '.DDDD..', '..SS...', '.S..S..', '..SS...', '.S..S..', '..SS...', '.S..S..', '..SS...', '.S..S..', '..SS...', '..SdS..', '...SdS.', 'S...SdS', 'Sd..SdS', 'SddSdS.', '.SdddS.', '..SSS..'], hand: [2, 1], wx: 4, wy: 0 })],
    ['C', 'Lava skin: black rock skin cracked with glowing lava, a head crowned with tall flames instead of horns, lava eyes and mouth; a big clawed rock hand.', figure({ body: swap(brute, 'DR zk'),
      head: M(['....Z.....', '...ZgZ..Z.', '..ZghZ.ZgZ', '..ZhhgZghg', '.Zghhhghhh', '.Zghhhhhhh', '...RRRRRRR', '...Rjkkkkk', '...RkkZZkk', '...RkZh#kk', '...RkkkkkZ', '...RkZkkZk', '...RkkZ#Z#', '...RRk####', '....RRRRRR']),
      weapon: ['O..O..O.', 'RO.RO.RO', 'RkRRkRRk', 'RkkkkkkR', 'RkkZkkkR', 'RkZkkkkR', '.RkkkkR.', '.RkkZkR.', '.RkkkkR.', '.RkZkkR.', '..RkkR..', '..RRRR..'], hand: [4, 9], wx: 4, wy: 6 })],
  ] }; }

// ---- GLASS WEAVER (70+): a crystal / glass spider that webs heroes (front view) ----
// (user on the first try: 'need to look bigger and meaner' -> thick legs, front legs raised to strike, angry eyes, fangs)
{ const legs = (r3, r4, r5, r6, r7, r8) => M(['...tt..........', '..tuut.........', r3, r4, r5, r6, r7, r8, 'tuut.tuu##uuuuu', 'tu.t.tuuI##uuuu', 'tu.tttuuuuuuuuu', 'tu.tuttuuuuu#uu', 'tu.tu.ttuuuuuuu', '.t.tu...tOtuutO', '.t..tu..tOt..tO', '....tu...t....t', '.....t.........'], 'iu uy Zz');
  const A = legs('.tut.tt......t.', '.tu...tt....tit', '.tu....tttt.tut', '.tut..ttiuutttu', '..t.tttiuuuuuuu', '.tttttiuuuuuuuu');
  const B = legs('.tut.tt........', '.tu...tt.......', '.tu....tttttttt', '.tut..ttiO.....', '..t.tttiO....DD', '.tttttiu.....Dz');
  const C = legs('.tut.tt.......t', '.tu...tt.....ti', '.tu....ttt..tiO', '.tut..ttiutttiu', '..t.tttiuuuuiuu', '.tttttiuuuuuuuu');
  D.glassWeaver = { name: 'Glass Weaver', options: [
    ['A', 'Crystal back: a big teal glass spider, front legs raised to strike, angry pink eyes under dark brows, white fangs, crystal shards on its back.', one(A)],
    ['B', 'Glass orb: the same mean spider, but its back is a see-through glass ball with a red heart beating inside.', one(B)],
    ['C', 'Amethyst: the same mean spider cut from purple gem glass, a tall crystal spike with white glints on its back.', one(swap(C, 'tP yp uo il'))],
  ] }; }

// ---- STORM WYVERN (75+, flies): the grown wyvern, side view facing right ----
{ const wing = ['......BBB.......', '.....BnmmBB.....', '....BnmmmmnBB...', '...BnmmmmmmnnB..', '..BnmmmBmmmmnnB.', '.BnmmmmBmmmBmnnB', '.BnmmmBmmmmBmmnB', 'BnmmmmBmmmBmmmnB', 'BnmmBBnmmmBmmnB.', 'BnmB..BnmB.BnB..', 'BnB....BnB..BB..', 'BB......BB......'], far = swap(wing, 'mn nb bE BF');
  const bodyA = ['.......................B..B.....', '......................BnB.BnB...', '.....................BBnBBBnBB..', '....................BmmnnnnnnnB.', '....................BmnnO#nnnnnB', '....................BnnnnnnnnnBB', '...................BmnnbBBBhOhB.', '..................BmnnbB..BBBB..', 'h................BmnnbB.........', 'hh..............BmmnnbB.........', '.hg.......BBBBBBmmnnnbB.........', '..hg....BBmmnnnnnnnnnbB.........', '...gBBBBmnnnnnnnnnnnbbB.........', '....BbbnnnnnnnnnnnnbbB..........', '.....BBbbbnnhhhhhhhbB...........', '.......BBBbbhhhhhhBB............', '.........BnnB..BnnB.............', '.........BOOB..BOOB.............'];
  const teal = 'Bt by nu mi';
  D.stormWyvern = { name: 'Storm Wyvern', options: [
    ['A', 'Classic: a big blue wyvern with a long neck, two horns, teeth, a yellow belly, great wings and a tail that ends in a lightning bolt.',
      { wingFar: P(-6, -9, far, [8, 12]), body: P(-16, 0, bodyA), wingNear: P(-12, -7, wing, [8, 12]) }],
    ['B', 'Thunderhead: a grey-teal storm wyvern with a dark thundercloud wrapped around its neck, sparks dropping from it.',
      { wingFar: P(-6, -9, swap(far, 'Ft Ey by nu'), [8, 12]), body: P(-16, 0, swap(bodyA, teal)), mane: P(-2, -6, ['..RRR..RRR..', '.RfjjRRfjjR.', 'RfjjjjjjjjkR', 'RjjjjjjjjkkR', 'RjjkjjkjjkkR', '.RRkRRkRRkR.', '...h....h...']), wingNear: P(-12, -7, swap(wing, teal), [8, 12]) }],
    ['C', 'Sky serpent: no legs, a long body that coils through the air like a snake, yellow horns and a yellow bolt tail, smaller wings.', {
      wingFar: P(-2, -8, far.slice(0, 10), [8, 10]),
      body: P(-16, 0, ['......................gB..Bg....', '.....................BBnBBnBB...', '....................BmmnnnnnnB..', '....................BmnnO#nnnnB.', '....................BnnnnnnnnnBB', '.....BBBBB.........BmnnbBBhOhB..', '...BBmmnnnBB......BmnnbB.BBBB...', '..BmmnnnnnnnB....BmmnnbB........', '.BmnnbBBBbnnnB..BmmnnbB.........', '.BnnbB...BbnnnBBmmnnbB..........', 'hBnnB.....BbnnnnnnnbB...........', 'hgBnnB.....BBbbbbbBB............', '.hgBnnBB......BBBBB.............', '..hhBbnnB.......................', '....BBBB........................']),
      wingNear: P(-7, -6, wing.slice(0, 10), [8, 10]) }],
  ] }; }

// ---- SOUL LEECH (80+, flies): a blood-red flying leech that heals its friends with stolen life ----
{ const wl = swap(batBig, 'RD kz jZ'), wr = flip(wl);
  D.soulLeech = { name: 'Soul Leech', options: [
    ['A', 'Lamprey: a fat red worm with a curled tail and a big round sucker mouth (a ring of teeth around a pink throat), a dark wing.', {
      body: P(-11, 0, ['..............DDDDDD..', '....DDD......DZZzzzzD.', '...DZzzD....DZzzOOOOzD', '..DZzDzzD..DZzzO####OD', '.DZzD.DzzDDzzzzO#II#OD', '.DzD...DzzzzzzzO#II#OD', 'DZzD....DzzzzzzO####OD', 'DzD......DDzzzzzOOOOzD', 'DzD........DDzzzzzzzD.', '.D...........DDDDDDD..']),
      wingNear: P(-7, -8, batBig, [9, 8]) }],
    ['B', 'Blood sac: a big swollen sac glowing pink with stolen life, two small eyes and a sucker underneath, red wings.', {
      wingL: P(-17, -7, wl, [10, 6]), wingR: P(7, -7, wr, [0, 6]),
      body: P(-8, 0, M(['.....DDD', '...DDZzz', '..DZzzII', '.DZzIIII', 'DZzIIOII', 'DZzIIIII', 'DzzIIIII', 'DzzzIIII', 'DzzzzIII', '.Dzzzzzz', '.Dzh#zzz', '..Dzzzzz', '...DDz##', '.....D##', '......DD'], 'Zz')) }],
    ['C', 'Ring mouth: seen from the front it is all mouth: a ring of white teeth around a pink throat, on two red wings.', {
      wingL: P(-18, -7, wl, [10, 6]), wingR: P(8, -7, wr, [0, 6]),
      body: P(-9, 0, M(['....DDDDD', '..DDZzzzz', '.DZzzO#O#', 'DZzzO####', 'DZzO###II', 'Dzz###III', 'DzO##IIII', 'Dzz##IIII', 'DzO##IIII', 'Dzz###III', 'DzzO###II', 'DzzzO####', '.DzzzO#O#', '..DDzzzzz', '....DDDDD'], 'Zz')) }],
  ] }; }

const asked = process.argv.slice(2);
for (const [id, d] of Object.entries(D)) {
  if (asked.length && !asked.includes(id)) continue;
  fs.writeFileSync(OUT + id + '.json', JSON.stringify({ id, name: d.name, zoom: 3, options: d.options.map(([label, idea, parts]) => ({ label, idea, parts })) }, null, 1) + '\n');
  console.log(id, d.options.length, 'options');
}
