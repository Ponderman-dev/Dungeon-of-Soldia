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

const asked = process.argv.slice(2);
for (const [id, d] of Object.entries(D)) {
  if (asked.length && !asked.includes(id)) continue;
  fs.writeFileSync(OUT + id + '.json', JSON.stringify({ id, name: d.name, zoom: 3, options: d.options.map(([label, idea, parts]) => ({ label, idea, parts })) }, null, 1) + '\n');
  console.log(id, d.options.length, 'options');
}
