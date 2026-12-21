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

// ================= THE OTHER 12 (session 78, after the user OK'd the direction of the first 3) =================
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));
const batL = ['RR.....', 'RkRR...', 'RjkkRR.', 'RjkjkkR', '.RkRjkR', '..R.RkR', '.....R.']; // a small bat wing, tip up-left
// the STRONG ones stand taller: tall(rows, 4, 9) = rows 4 and 9 drawn twice (a longer chest, longer legs)
const tall = (rows, ...at) => rows.flatMap((r, i) => (at.includes(i) ? [r, r] : [r]));
const one = (rows, left) => ({ body: P(left ?? mid(rows), 0, rows) });

// ---- ABYSS SPAWN (50+, fodder): a dark blob that splits in two when killed ----
D.abyssSpawn = { name: 'Abyss Spawn', options: [
  ['A', 'Split seam: a dark blob with a seam down its middle, one white eye on each half: you can see where it will tear in two.',
    one(['....RRRR....', '..RRjjkkRR..', '.RfjjjRkkkR.', 'RfjjjjRkkkkR', 'RjOOjjRkOOkR', 'Rj#OjjRk#OkR', 'RjjjjjRkkkkR', 'RjjjjRRRkkkR', '.RRRR..RRRR.'])],
  ['B', 'Twin heads: one blob with two bumps, a pink slit eye in each, and one shared mouth full of teeth.',
    one(['..RRR...RRR..', '.RfjjR.RjjkR.', 'RfjIjjRjjIkkR', 'RjjIjjjjjIkkR', 'RjjjjjjjjkkkR', 'Rj#O#O#O#kkkR', 'RjjjjjjjjkkkR', '.RRjjRRRjkRR.', '...RR...RR...'])],
  ['C', 'Tar drop: a tall drop of tar with one huge staring eye and purple spots, dripping at the bottom.',
    one(['.....RR.....', '....RjkR....', '...RfjkkR...', '..RfjjkkkR..', '.RjjOOOkkkR.', 'RjjOO##OkkkR', 'RjjOO##OkkkR', 'RjpjOOOkkpkR', 'RjjjjkkkkkkR', '.RRjRRRkRRR.', '...R....R...'])],
] };
// ---- ABYSS MITE (the half an Abyss Spawn splits into): the same idea, half the size ----
D.abyssMite = { name: 'Abyss Mite', options: [
  ['A', 'Half of Spawn A: a small blob with one white eye.', one(['..RRRR..', '.RfjjkR.', 'RjOOjkkR', 'Rj#OjkkR', 'RjjjkkkR', '.RRRRRR.'])],
  ['B', 'Half of Spawn B: one bump, one pink slit eye, a few teeth.', one(['..RRR...', '.RfjkR..', 'RfjIjkR.', 'RjjIjkkR', 'R#O#OkkR', '.RRjkRR.'])],
  ['C', 'Half of Spawn C: a little tar drop with one eye.', one(['...RR...', '..RjkR..', '.RjOOkR.', 'RjO##OkR', 'RjjOOkkR', '.RRRRRR.'])],
] };

// ---- WYVERN WHELP (55+, fodder, flies): a young Storm Wyvern (blue, yellow sparks), side view facing right ----
{ const wing = ['..BB..', '.BnmB.', 'BnmmmB', 'BbnBnB', '.B.B.B'], far = swap(wing, 'mn nb bE BF');
  const whelp = (rows, wx) => ({ wingFar: P(wx + 2, -rows.length + 3, far, [3, 5]), body: P(mid(rows), 0, rows), wingNear: P(wx, -rows.length + 4, wing, [3, 5]) });
  D.wyvernWhelp = { name: 'Wyvern Whelp', options: [
    ['A', 'Big head baby: a huge round head with one big eye on a tiny body, a stubby tail, small wings.',
      whelp(['......BBBBB...', '.....BmnnnbB..', '....BmnO#nnbB.', '.B..BnnO#nnnbB', 'BnB.BnnnnnBBB.', 'BnbBBnnnbbB...', '.BbnnnnbbB....', '..BBnbBnB.....', '....B..B......'], -5)],
    ['B', 'Egg shell: just hatched, it still wears the top of its white egg shell as a helmet; yellow belly.',
      whelp(['.....O.O.O.O..', '.....OOOOOOd..', '....BmOOOdnbB.', '.B..BnnO#nnnbB', 'BnB.BnnnnnBBB.', 'BnbBBhnnbbB...', '.BbnhhhbbB....', '..BBnbBnB.....', '....B..B......'], -5)],
    ['C', 'Spark tail: slimmer and longer, two yellow horn nubs and a long tail that ends in a yellow lightning bolt.',
      whelp(['.........g.g....', '........BBBBB...', '.......BmnnnbB..', 'h......BnO#nnbBB', 'hh....BBnnnnnbbB', '.gh..BnnnnbBBBB.', '..gBBnnnnbbB....', '...BbbnnbbB.....', '....BBBnBB......', '......B.B.......'], -4)],
  ] }; }

// ---- VOID EYE (60+, flies): a floating eye that shoots dark bolts and marks a hero ----
D.voidEye = { name: 'Void Eye', options: [
  ['A', 'Lidded orb: a purple fleshy ball that is almost all eye (pink iris), thin tentacles hanging below.',
    one(['....PPPPPP....', '..PPlooooPPP..', '.PlooooooopPP.', '.PooOOOOOOppP.', 'PooOOOIIOOOppP', 'PoOOOI##IOOOpP', 'PoOOOI##IOOOpP', 'PooOOOIIOOOppP', '.PpoOOOOOOppP.', '.PPpppppppPPP.', '..PPPPPPPPPP..', '...P.P..P.P...', '...P....P.P...', '.....P....P...'])],
  ['B', 'Winged eye: a bare white eyeball with a red iris, carried by two small dark bat wings, a nerve trailing below.', {
    wingL: P(-11, -5, batL, [7, 4]), wingR: P(4, -5, flip(batL), [0, 4]),
    body: P(-5, 0, ['..RRRRRR..', '.ROOOOOdR.', 'ROOOOOOOdR', 'ROOzZZzOdR', 'ROOZ##ZOdR', 'ROOZ##ZOdR', 'ROOzZZzOdR', 'ROOOOOOddR', '.RdOOdddR.', '..RRRRRR..', '....zz....', '.....z....']) }],
  ['C', 'Stalk cluster: a purple orb with one big eye and three small eyes on stalks that look around on their own.',
    one(['.PP...PP...PP.', 'PO#P.PO#P.PO#P', '.PP...PP...PP.', '..P...PP...P..', '..PP..Pp..PP..', '...PPPPpPPP...', '..PloooooppP..', '.PloOOOOOOppP.', '.PoOOI##IOOpP.', '.PoOOI##IOOpP.', '.PpoOOOOOOppP.', '..PPppppppPP..', '...PPPPPPPP...'])],
] };

// ---- FALLEN PALADIN (60+, strong): a fallen dark knight, dark hits, shields its allies ----
{ const bodyA = tall(['..SSSSSSSS..', '.SdaaaaaqqS.', 'SSdaaDDaaqqS', 'SaSaazzaaqqS', 'SaSaaaaaaqqS', 'SqSaaaaaqqS.', '.SSqqDDqqqS.', '..SaaqSaqS..', '..SaaqSaqS..', '..SdaqSdqS..', '..SSSSSSSS..'], 4, 8);
  D.fallenPaladin = { name: 'Fallen Paladin', options: [
    ['A', 'Horned helm: a dark steel great helm with two tall horns and a glowing red visor slit; a heavy mace.', figure({ body: bodyA,
      head: ['S..........S', 'SS........SS', 'SdS.SSSS.SdS', '.SdSdaaqSqS.', '..SdaaaaqqS.', '..SaaaaaqqS.', '..SzZzzZzqS.', '..SaaSSaqqS.', '..SaSaaSqqS.', '..SaSaaSqqS.', '...SaaaqqS..', '....SSSSS...'],
      weapon: ['.SSS.', 'SdaqS', 'SaaqS', 'SqqqS', '.SSS.', '..S..', '..a..', '..a..', 'SdaS.', 'SaqS.', '..a..', '..S..'], hand: [1, 8], wx: 5, wy: 4 })],
    ['B', 'Tower shield: it hides behind a huge dark shield with a red eye on it (it shields its allies); a flat helm with a red cross slit, a sword held up.', figure({
      body: tall(['.....SSSSSS.', 'SSSSSSaaaqqS', 'SdaaaaqSaqqS', 'SdaaaaqSaqqS', 'SdazzaqSaqqS', 'Sdz##zqSaqqS', 'SdazzaqSaqS.', 'SdaaaaqSqqS.', '.SdaaqSSaqS.', '..SdqS.SaqS.', '...SS..SSSS.'], 3, 7),
      head: ['.SSSSSSSS.', 'SddaaaaqqS', 'SdaaaaaqqS', 'SdaazaaqqS', 'SzzzzzzzqS', 'SdaazaaqqS', 'SdaazaaqqS', 'SdaaaaaqqS', 'SqaaaaqqqS', '.SSSSSSSS.'],
      weapon: ['..S..', '.SdS.', '.SdS.', '.SdS.', '.SdS.', '.SdS.', '.SdS.', '.SdS.', '.SdS.', 'SSSSS', 'SDzDS', '.SaS.', '.SqS.', '..D..', '..S..'], hand: [2, 11], wx: 5, wy: 5 })],
    ['C', 'Skull knight: an open helm with a bare skull inside and a purple plume; purple trim, a spiked flail on a chain.', figure({ body: swap(bodyA, 'DP zo'),
      head: ['....PPl.....', '...PolP.....', '..SSPPSSSS..', '.SdaaaaaqqS.', 'SdaqqqqqqaqS', 'SaqreeeewqqS', 'Saqe##e##qqS', 'Saqe##e##qqS', 'Saqree#ewqqS', 'SaSqreewqSqS', '.SS#e#e#qSS.', '..SqwwwwqS..', '...SSSSSS...'],
      weapon: ['.S.S.', 'SdaqS', 'SaaqS', '.SqS.', '..S..', '..a..', '..S..', '..a..', '..W..', '.SdS.', '.SqS.', '..W..', '..W..'], hand: [2, 9], wx: 5, wy: 4 })],
  ] }; }

// ---- STORM CALLER (65+): an electric caster, chain lightning ----
D.stormCaller = { name: 'Storm Caller', options: [
  ['A', 'Lightning hair: grey skin, hair standing straight up like yellow bolts, big glowing goggles; a blue robe with a bolt on the chest, a rod with a spark ball.', figure({
    body: ['.BBBBBBBB.', 'BmnnnnbbbB', 'BnnnhnnbbB', 'dannhhnbbB', 'ddnnnhnbbB', '.BnnhnnbbB', 'BnnnnnnbbB', 'BnnnnnnbbB', 'BnBnnBnbBB', '.B.BB.BB..'],
    head: ['..h...h...h.', '..hg..hg.hg.', '.xhghghghgx.', '.SddaaaaaqS.', 'SdBBBaaBBBqS', 'SdBhhBBhhBqS', 'SdBhhBBhhBqS', 'SdaBBaaBBaqS', 'SdaaaaaaaqqS', '.Sda####qqS.', '.SdaOOOOqqS.', '..SaaaaqqS..', '...SSSSSS...'],
    weapon: ['..h..', '.hgh.', 'hgOgh', '.hgh.', '..h..', '..S..', '..a..', '..a..', 'SdaS.', 'SaqS.', '..a..', '..a..', '..S..'], hand: [1, 8], wx: 4, wy: 0 })],
  ['B', 'Cloud head: its head IS a dark thundercloud with two yellow eyes, rain falling on its shoulders; it holds a lightning bolt as a staff.', figure({
    body: ['.BBBBBBBB.', 'BmnnnnbbbB', 'BnnnnnnbbB', 'RjnnnnnbbB', 'RRnnnnnbbB', '.BnnnnnbbB', 'BnnnnnnbbB', 'BnnnnnnbbB', 'BnBnnBnbBB', '.B.BB.BB..'],
    head: ['...RRR..RRR...', '..RfjjRRfjjR..', '.RfjjjjjjjjkR.', 'RfjjjjjjjjjkkR', 'RjjhhjjjjhhkkR', 'Rjjh#jjjjh#kkR', 'RjjjjjjjjjkkkR', '.RkjjkkjjkkkR.', '..RRRkRRRkRR..', '....n...n.....', '......n....n..'],
    weapon: ['...hh', '..hg.', '.hg..', 'hhhh.', '..hg.', '.hg..', '.h...', '.W...', 'BnB..', 'BbB..', '.W...', '.W...', '.W...'], hand: [1, 8], wx: 4, wy: 0, headUp: -2 })],
  ['C', 'Rod helmet: a brass helmet with a lightning rod on top and a dark visor (two yellow eyes); a dark robe with yellow zigzag trim, a big tuning fork.', figure({
    body: ['.RRRRRRRR.', 'RfjjjjkkkR', 'RhjhjhjhkR', 'xgjjjjkkkR', 'xxjjjjkkkR', '.RjjjjkkkR', 'RjjjjjjkkR', 'RhjhjhjhkR', 'RjRjjRjkRR', '.R.RR.RR..'],
    head: ['.....h......', '.....g......', '.....x......', '...xxxxxx...', '..xhhggggx..', '.xhggggggGx.', '.xgggggggGx.', '.x########x.', '.x#hh##hh#x.', '.xgggggggGx.', '.xGgxgxgxGx.', '..xGGGGGGx..', '...xxxxxx...'],
    weapon: ['h...h', 'x...x', 'g.h.g', 'g...g', 'g...g', 'xgggx', '.xgx.', '..x..', '.xgx.', '.xGx.', '..x..', '..x..', '..x..'], hand: [2, 8], wx: 4, wy: 0 })],
] };

// ---- DOOM HERALD (85+): a dark herald that dooms a hero (a countdown curse) ----
{ const robe = ['.RRRRRRRR.', 'RfjjjjkkkR', 'RjjjjjkkkR', 'qejjjjkkkR', 'qwjjjjkkkR', '.RzzzzzzzR', 'RjjjjjjkkR', 'RjjjjjjkkR', 'RjjjjjjkkR', 'RjRjjRjkRR', '.R.RR.RR..'];
  D.doomHerald = { name: 'Doom Herald', options: [
    ['A', 'Bell ringer: a tall dark hood, inside it only two red eyes and a red mouth; a red sash, a bony hand, and a heavy bell that tolls the doom.', figure({ body: robe,
      head: ['....RRRR....', '...RfjjkR...', '..RfjjjkkR..', '.RfjjjjjkkR.', '.Rj######kR.', 'Rjj#z##z#kkR', 'Rjj######kkR', 'Rjj##zz##kkR', 'RjjR####RkkR', '.RjjRRRRkkR.', '.RRjjjjkkRR.', '...RRRRRR...'],
      weapon: ['...W...', '..qeq..', '..qwq..', '...W...', '..SSS..', '.SdaqS.', '.SdaqS.', 'SdaaaqS', 'SSSSSSS', '...z...'], hand: [3, 1], wx: 4, wy: 3 })],
    ['B', 'Clock face: its face is a white clock dial, the hands close to midnight; a purple sash and a staff with an hourglass running out.', figure({ body: swap(robe, 'zo'),
      head: ['...SSSSSS...', '..SOO##OdS..', '.SOOOO#OOdS.', 'SO#OOO#OOOdS', 'SOOOOO#OOOdS', 'SOOOOOz###dS', 'SOOOOOOOOOdS', 'SO#OOOOOO#dS', '.SOOOOOOOdS.', '..SOO##OdS..', '...SSSSSS...'],
      weapon: ['WWWWW', 'WuuuW', '.WuW.', '..W..', '.WvW.', 'WvvvW', 'WWWWW', '..W..', '.qeq.', '.qwq.', '..W..', '..W..', '..W..', '..W..'], hand: [2, 8], wx: 4, wy: 0 })],
    ['C', 'Plague crow: a long bone beak mask with red eyes under a dark hood, the beak hanging over its chest; it blows a bone horn.', figure({ body: swap(robe, 'zj'),
      head: ['...RRRRRR...', '..RfjjjjkR..', '.RfjjjjjkkR.', '.RjqqqqqqkR.', 'RjqreeeewqkR', 'Rjq##ee##qkR', 'Rjq#zee#zqkR', 'RjqreeeewqkR', '.RjqreewqkR.', '..RqreewqR..', '...qreewq...', '....qewq....', '.....qq.....'],
      weapon: ['qqq...', 'qeeq..', 'qrewq.', '.qrewq', '..qewq', '..qeq.', '..qwq.', '...q..'], hand: [3, 5], wx: 3, wy: 4, headUp: -3 })],
  ] }; }

// ---- FROST REVENANT (90+, strong): a frozen undead knight, chills and freezes ----
{ const bodyA = tall(['.ti........it.', 'tuit.SSSS.tiut', 'tuuySaaaaSyuut', '.tySdaaaaqqSt.', 'SaSSdauuaqqS..', 'SaS.SaaaaqqS..', 'SqS.SauuaqqS..', '.S..SaaaaqqS..', '....SqqqqqqS..', '....SaqSSaqS..', '....SdqS.SdqS.', '....SSSS.SSSS.'], 5, 6, 9);
  D.frostRevenant = { name: 'Frost Revenant', options: [
    ['A', 'Ice-crusted: big ice shards grow out of both shoulders, a frozen blue skull stares out of the helm; a greatsword of solid ice.', figure({ body: bodyA,
      head: ['..SSSSSS..', '.SdaaaaqS.', 'SdaaaaaqqS', 'StuuuuuuyS', 'Stu##u##yS', 'Stui#u#iyS', 'Stuuu#uuyS', '.Stu#u#yS.', '.SSyyyySS.', '...SSSS...'],
      weapon: ['..t..', '.tit.', 'tiuyt', 'tiuyt', 'tiuyt', 'tiuyt', 'tiuyt', 'tiuyt', 'tiuyt', 'tiuyt', '.tut.', 'SSSSS', '.SdS.', '.SqS.', '..S..'], hand: [2, 12], wx: 4, wy: 6 })],
    ['B', 'Frozen king: a bare skull with a crown of icicles, glowing eyes and a long frozen beard down its chest; steel shoulders, a big ice axe.', figure({ body: swap(bodyA, 'tS ud ia yq'),
      head: ['.t..t..t..t.', '.ti.ti.ti.ti', '.tuuuuuuuut.', '..qqqqqqqq..', '.qreeeeewwq.', 'qre##ee##wwq', 'qreuieeuiwwq', 'qreee#eewwwq', '.qiuuuuuuyq.', '.tiuuuuuuyt.', '..tiuuuuyt..', '..tuiuuyut..', '...tu.tyt...', '....t..t....'],
      weapon: flip(['.ttt....', 'tiuut.W.', 'tiuuytW.', 'tiuuuyW.', 'tiuuytW.', 'tuuyt.W.', '.ttt..W.', '......W.', '.....SdS', '.....SqS', '......W.', '......W.', '......W.', '......W.']), hand: [1, 8], wx: 4, wy: 3, headUp: -4 })],
    ['C', 'Frost wraith: an empty helm with cold light inside, armour with no legs: below the waist it trails away into an icicle; an ice mace.', figure({
      body: tall(['..SSSSSSSSSS..', '.SddaaaaaaqqS.', 'SaSdaa##aaqqS.', 'SaSdaa##aaqqS.', 'SqSdaaaaaaqqS.', '.S.SdaaaaqqS..', '...SqaaaqqS...', '...tuaaqyt....', '....tuuyt.....', '....tiuyt.....', '.....tut......', '......t.......'], 3, 8),
      head: ['..SSSSSS..', '.SdaaaaqS.', 'SdaaaaaqqS', 'Sd######qS', 'Sd#i##i#qS', 'Sd######qS', 'SdaS##SaqS', 'SdaS##SaqS', '.SaaSSaqS.', '..SSSSSS..'],
      weapon: ['.t.t.', 'tiuyt', 'tiuyt', 'tuyyt', '.ttt.', '..S..', '..a..', '..a..', '.SdS.', '.SqS.', '..a..', '..S..'], hand: [2, 8], wx: 5, wy: 5 })],
  ] }; }

// ---- PIT FIEND (70+, strong): a demon brute, burning hits, grows stronger as its allies die ----
{ const bodyA = tall(['..DDDDDDDDDD..', '.DZzzzzzzzzDD.', 'DZzDzzZZzzzDD.', 'DzzDzzzzzzzD..', 'DzzDzzzzzzDD..', 'DzzDDzzzzzD...', 'DZzD.DzzzDD...', '.DD..DDDDDD...', '....DzzDDzzD..', '....DZzD.DZzD.', '....DzzD.DzzD.', '....DDDD.DDDD.'], 3, 4, 9, 10);
  D.pitFiend = { name: 'Pit Fiend', options: [
    ['A', 'Horned brute: a big red demon with two bone horns, yellow eyes and fangs; a thick arm and a butcher cleaver.', figure({ body: bodyA,
      head: ['qq..........qq', 'qeq........qeq', '.qeq.DDDD.qwq.', '..qeDzzzzDwq..', '..DDZzzzzzDD..', '..DZzzzzzzzD..', '..Dzh#zzh#zD..', '..DzzzzzzzzD..', '..Dz#O##O#zD..', '..DDz####zDD..', '...DDDDDDDD...'],
      weapon: ['SSSSS.', 'SddaqS', 'SdaaqS', 'SdaaqS', 'SaaqqS', 'SSSSSS', '.W....', 'DzD...', 'DzD...', '.W....'], hand: [1, 7], wx: 4, wy: 6 })],
    ['B', 'Chain fiend: ram horns curled at the sides of its head, a wide grin of teeth; it swings a chain with an iron hook.', figure({ body: bodyA,
      head: ['..DDDDDDDDDD..', '.qDZzzzzzzzDq.', 'qeqzzzzzzzzqwq', 'qeqh#zzzz#hqwq', 'qwqzzzzzzzzqwq', '.qqDzzzzzzDqq.', '..DzO#O#O#zD..', '...DDDDDDDD...'],
      weapon: ['.DzD.', '.DzD.', '..S..', '.S.S.', '..S..', '.S.S.', '..S..', '.SSS.', 'S.dS.', 'SddS.', '.SS..'], hand: [2, 0], wx: 4, wy: 2 })],
    ['C', 'Lava skin: black rock skin cracked with glowing lava, a head of flames instead of horns, lava eyes; a big clawed hand.', figure({ body: swap(bodyA, 'DR zk'),
      head: ['....Z....g....', '...ZgZ..ZgZ.Z.', '..ZghgZZghgZg.', '..ZhhghhghhgZ.', '..RRRRRRRRRR..', '..RjkkkkkkkR..', '..RkZ#kkZ#kR..', '..RkkkZkkkkR..', '..RkZkkkkZkR..', '..RRk#Z#ZkRR..', '...RRRRRRRR...'],
      weapon: ['.O.O.O', '.R.R.R', 'RkRkRk', 'RkkkkR', 'RkZkkR', '.RkkR.', '.RkkR.', '.RkkR.', '..RR..'], hand: [3, 6], wx: 4, wy: 6 })],
  ] }; }

// ---- GLASS WEAVER (70+): a crystal / glass spider that webs heroes (front view, like the Spiderling) ----
D.glassWeaver = { name: 'Glass Weaver', options: [
  ['A', 'Crystal back: a teal glass spider with a cluster of tall crystal shards growing out of its back, pink eyes.',
    one(['......t..t........', '.....tit.tit.t....', '.....tut.tuttit...', '....ttuttuuttut...', '..t.tiuuuuuuyyt.t.', '.t.ttiuuuuuuyytt.t', 't.t.tuu#uu#uyt.t.t', 't.t.tuuIuuIuyt.t.t', 't..t.tuuuuuyt.t..t', 't..t..tOttOt..t..t', '....t........t....'])],
  ['B', 'Glass orb: its body is a see-through glass ball with a small red heart beating inside, thin glass legs.',
    one(['......tttttt......', '.....tiOuuuyt.....', '....tiO....uyt....', '..t.tu..DD..yt.t..', '.t.ttu.DzzD.ytt.t.', 't.t.tu..DD..yt.t.t', 't.t.tiu....uyt.t.t', 't..t.ttuuuytt.t..t', 't..t.ty#yy#yt.t..t', 't.....tOttOt.....t'])],
  ['C', 'Prism: a sharp cut gem (purple glass, white glints) on needle legs, two pink eyes.',
    one(['........PP........', '.......PllP.......', '..P...PlOloP...P..', '.P.P.PlOloopP.P.P.', 'P..PPlloooopppP..P', 'P..P.PoI#ooI#pP..P', 'P..P..PoooppP.P..P', 'P......PoppP.....P', '........PpP.......', '.........P........'])],
] };

// ---- STORM WYVERN (75+, flies): the grown wyvern, side view facing right ----
{ const wing = ['....BB....', '...BnmB...', '..BnmmmB..', '.BnmmmmnB.', 'BnmmBmmnnB', 'BnmB.BnBnB', 'BnB..BB.BB', 'BB........'], far = swap(wing, 'mn nb bE BF');
  const bodyA = ['.................B.B....', '................BnBnBB..', '...............BmnnnnnB.', '...............BnnO#nnnB', '...............BnnnnnBBB', 'h.............BnnbBhhB..', 'hg...........BmnbB......', '.gh....BBBBBBmnnbB......', '..hB.BBmnnnnnnnnbB......', '...BBnnnnnnnnnbbB.......', '....BbbnnhhhhhbB........', '.....BBBbhhhhBB.........', '.......BnB.BnB..........', '.......BB..BB...........'];
  const wy = (rows, extra) => ({ wingFar: P(-3, -7, far, [3, 7]), body: P(-12, 0, rows), ...(extra || {}), wingNear: P(-7, -6, wing, [3, 7]) });
  D.stormWyvern = { name: 'Storm Wyvern', options: [
    ['A', 'Classic: a blue wyvern with a long neck, two horns, a yellow belly and jaw, and a tail that ends in a lightning bolt.', wy(bodyA)],
    ['B', 'Thunderhead: a grey-teal storm wyvern with a dark thundercloud mane around its neck.',
      { wingFar: P(-3, -7, swap(far, 'Ft Ey by nu'), [3, 7]), body: P(-12, 0, swap(bodyA, 'Bt by nu mi')), mane: P(1, -6, ['.RR.RR..', 'RfjRfjR.', 'RjjjjjkR', 'RjjkjkkR', '.RRRRRR.']), wingNear: P(-7, -6, swap(wing, 'Bt by nu mi'), [3, 7]) }],
    ['C', 'Sky serpent: no legs, a long body that coils in the air like a snake, small wings, a yellow bolt tail and yellow horns.', {
      wingFar: P(-1, -7, far.slice(0, 7), [3, 7]),
      body: P(-12, 0, ['................gB.g....', '...............BBBBBB...', '..............BmnnO#nB..', '..............BnnnnnnnBB', '...BBBB.......BnnbBBhhB.', '..BmnnnBB....BmnbB......', '.BmnBBnnnB..BmnnbB......', '.BnB..BnnnBBmnnbB.......', 'hBnB...BbnnnnnbB........', 'hgBnBB..BBbbbBB.........', '.hgBnnB...BBB...........', '...BBBB.................']),
      wingNear: P(-4, -6, wing.slice(0, 7), [3, 7]) }],
  ] }; }

// ---- SOUL LEECH (80+, flies): a blood-red flying leech that heals its friends with stolen life ----
{ const wl = swap(batL, 'RD kz jZ'), wr = flip(wl);
  D.soulLeech = { name: 'Soul Leech', options: [
    ['A', 'Lamprey: a fat red worm (side view) with a round sucker mouth full of teeth, a curled tail and a small wing.', {
      body: P(-8, 0, ['.........DDDDD..', '..DDD...DZzzzzD.', '.DZzzD.DZzO#O#zD', 'DZzDzzDzzz#O#OzD', 'DzD.DzzzzzO#O#zD', 'DzD..DDzzzzzzzD.', '.D.....DDDDDDD..']),
      wingNear: P(-4, -5, batL, [6, 5]) }],
    ['B', 'Blood sac: a round swollen sac glowing pink with stolen life, two small eyes and a sucker underneath, little wings.', {
      wingL: P(-12, -5, wl, [7, 4]), wingR: P(5, -5, wr, [0, 4]),
      body: P(-6, 0, ['....DDDD....', '..DDZzzzDD..', '.DZzIIIzzzD.', 'DZzIOIIIzzzD', 'DzzIIIIIzzzD', 'DzzzIIIzzzzD', '.DzzzzzzzzD.', '..Dh#zzh#D..', '...DzzzzD...', '....D##D....', '.....DD.....']) }],
    ['C', 'Ring mouth: seen from the front it is all mouth: a ring of white teeth around a pink throat, on two red wings.', {
      wingL: P(-12, -6, wl, [7, 4]), wingR: P(5, -6, wr, [0, 4]),
      body: P(-6, 0, ['...DDDDDD...', '..DZzzzzzD..', '.DZzO#O#OzD.', 'DZzO######zD', 'DzO##IIII#OD', 'Dz###IIII##D', 'DzO##IIII#OD', 'DzzO######zD', '.DzzO#O#OzD.', '..DDzzzzDD..', '...DDzzDD...', '.....DD.....']) }],
  ] }; }

const asked = process.argv.slice(2);
for (const [id, d] of Object.entries(D)) {
  if (asked.length && !asked.includes(id)) continue;
  fs.writeFileSync(OUT + id + '.json', JSON.stringify({ id, name: d.name, zoom: 3, options: d.options.map(([label, idea, parts]) => ({ label, idea, parts })) }, null, 1) + '\n');
  console.log(id, d.options.length, 'options');
}
