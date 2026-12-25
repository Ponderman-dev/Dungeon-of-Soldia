// MORTHUL'S CRYSTAL (Phylactery) v2 (user, 2026-12-25: 'the crystal needs to be bigger and glowier, it's hard to see'):
// was 13 x 21 pixels on a grey stone, now 27 x 40: a tall ghost-green crystal with a glowing skull inside (his soul),
// two smaller crystals beside it, held up by a bony hand that grows out of the floor. Edges = darker green on the crystal,
// Morthul's brown on the bone; no dark outline. usage: node scripts/art/boss-draw/crystal.mjs [--apply], then
// node scripts/art/shatter-deaths.mjs phylactery (cuts it into the shards of its death).
import fs from 'node:fs';
const PAL = { a: '1f7a3c', b: '35a548', c: '5fce52', d: '9bee68', e: 'd4ff96', f: 'fbffe8', g: '176031', w: 'f4ead0', v: 'd9c49a', u: 'b89a6c', o: '7a4e2e' };
export const ROWS = [
  '.............a.............',
  '............aea............',
  '............aeba...........',
  '...........aedba...........',
  '...........afdcba..........',
  '..........aefdcba..........',
  '..........afeddcba.........',
  '.........aeedddcba.........',
  '.........afedddccba........',
  '........aeeddddccbba.......',
  '........afeddddcccba.......',
  '.......aeedddddcccbba......',
  '.......afeddddddccbba......',
  '......aeeddddeeddccbba.....',
  '......afeddeefffeedcba.....',
  '..a...aeddeffffffedcba.....',
  '.aea..aeddefffffffecba..a..',
  '.aeba.aeddfffffffffcba.aea.',
  '.afcbaaeddfggfffggfcbaaeba.',
  '..aedcaeddfggfffggfcbaadba.',
  '..afdcbaedffffgffffcbaefca.',
  '...aedcaeddffgggffecbaedca.',
  '...afdcbaeddfffffecbbafcba.',
  'oo.aeddcaeddfgfgfdcbaedcaoo',
  'owoaedcbaeddefffedcbaedbowo',
  'owwoaddcaedddeeedccbadcaowo',
  'ovwoaedcaeddddddccbaadbowwo',
  '.ovwoadcbaeddddccbbadcaowvo',
  '.owvoaedcaedddcccbaadboovo.',
  '..owwoadcaeddddccbaacaowwo.',
  '..ovwooadbaedddcbaabaowwvo.',
  '...owvoaacaeddccbaaaowwvo..',
  '...ovwwoaoaaedcbaaooowvo...',
  '....ovwwowoaadcaaowowwvo...',
  '.....ovwwwwoaaaaowwowvo....',
  '......ovwwwwooaowwwwvo.....',
  '.......ovvwwwwowwwvvo......',
  '......oowvwwvwwvwwvwoo.....',
  '....oowwvouvvwwvvuovwwoo...',
  '....ouuuoo.ouuuuo.oouuuo...',
];
const W = ROWS[0].length, H = ROWS.length;
ROWS.forEach((r, i) => { if (r.length !== W) throw new Error(`row ${i}: ${r.length} not ${W}`); });
const keys = Object.keys(PAL), rows = ROWS.map((r) => [...r].map((c) => (c === '.' ? '.' : keys.indexOf(c).toString(36))).join(''));
export const body = { x: 0, y: -H / 2, w: W, h: H, anchor: [W / 2, H], art: { palette: keys.map((k) => '0x' + PAL[k]), rows } };
if (process.argv.includes('--apply')) {
  const F = new URL('../../../src/data/enemies.json', import.meta.url), E = JSON.parse(fs.readFileSync(F, 'utf8')), d = E.phylactery;
  d.parts = { body }; d.height = H; d.minZoom = 3; d.bodyWidth = 16;
  fs.writeFileSync(F, JSON.stringify(E, null, 2) + '\n'); console.log('phylactery', W, 'x', H);
}
if (process.argv.includes('--show')) console.log(JSON.stringify({ PAL, ROWS }));
