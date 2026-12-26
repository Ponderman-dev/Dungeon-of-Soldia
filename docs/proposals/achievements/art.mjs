// THE TROPHIES (user's pick C, the trophy shelf): a statue on a carved stone foot; its small plate = bronze, silver or gold (how hard).
// Bosses, heroes and enemies = the game's own art, things = typed in things.mjs. Rules (user): no dark outline, no simple shapes, not much gold.
import { read, blank, put, crop, trim, typed, mirror, figure } from './kit.mjs';
import { THINGS, P } from './things.mjs';
import { LIST } from './list.mjs';

const E = read('src/data/enemies.json'), HERO = Object.fromEntries(read('src/data/heroes.json').map((h) => [h.id, h.parts])), FOUNTAIN = read('src/data/roomProps.json').fountain.parts;
const LATER = { kraken: read('docs/proposals/art-redraw/kraken/anims.json').parts, first_hero: read('docs/proposals/art-redraw/first-hero/anims.json').parts };
const MID = 100; // figure(): the column of x 0
// The top of a character: `names` parts, w wide around `cx`, h rows down from the highest pixel.
const bust = (parts, names, w, h, cx = 0) => { const g = figure(parts, names), top = g.findIndex((r) => r.some((c) => c !== null)); return crop(g, MID + cx - (w >> 1), top, w, h); };
const moved = (parts, dy, names) => Object.fromEntries(Object.entries(parts).map(([n, p]) => [n, names.includes(n) ? { ...p, y: p.y + dy } : p]));
const enemy = (id) => trim(figure(E[id].parts)), hero = (id, names) => trim(figure(HERO[id], names));
const group = (w, h, list) => list.reduce((g, [a, x, feet]) => put(g, a, x, feet - a.length), blank(w, h));

const STAIRS = typed(P, mirror([
  '.........sss', '......sssmll', '....ssmllsmm', '...smlmmssmm', '..smlmsskkkk', '..smmskkkkkk', '.ssmskkkkkkk', '.smlskkkkkkk', 'ysmmskkkkkkk', 'ysmmskkkkkkk',
  'gssmskkkkkKK', 'psmlskkkkkkk', 'nsmmskkkkKKK', 'nsmmskkkkkkk', 'nsHmskkkqqqq', '.sGHskkkKKKK', '.smmskkkkkkk', '.smlskkmmmmm', '.smmskksssss'.slice(0, 12), '.sslskkkkkkk',
  '.smmskllllll', '.Gmmskmmmmmm', 'GHmsskssssss', 'hGGslwwwwwww', '.hhsmmmmmmmm', '...sssssssss',
]));
const SKULL = typed(P, mirror([
  '...lll........', '.llmmml.......', 'lmmmmmml......', 'wlmmmmmmtdeeee', '.wlmmmmtnfffff', '..wlmmtnefffff', '...wlssdffffff', '....wsnefffeff', '......dfffffff', '......deffffff', '......dfddddff', '......dfdrrddf',
  '......dfdRrddf', '......dfdddddf', '......defddffd', '.......deffffd', '......bnddefff', '.....btn.dfdfd', '....btn..dfdfd', '...btn...deeee', '..bsn.....dddd', '..ss..........',
]).map((r, y) => ({ 4: r.slice(0, 16) + 'r' + r.slice(17), 5: r.slice(0, 15) + 'r' + r.slice(16), 6: r.slice(0, 16) + 'rr' + r.slice(18), 7: r.slice(0, 17) + 'r' + r.slice(18) })[y] || r));
const SWORD = typed(P, [
  '...........gyg..........', '...........oRo..........', '............R...........', '............n...........', '............n...........', '.......oggyyyyyggo......', '......ogo..sws..ogo.....',
  '...........lwm..........', '...........lwm..........', '...V.......lwm..........', '..VwV......lwm......V...', '...V.......lwm.....VwV..', '...........lwm......V...', '....ssss...lwm..........', '...smlllmsslwmssss......',
  '..smllmmmsssssmllmss....', '..smmmsmmmmmmmmmmmmls...', '.smmmsssmmllmmsmmmmmms..', '.smHmmmmmmlmmsssmmmHms..', 'sGHHGmmsmmmmmmmmsmGHHGs.', 'shGGhsssssssssssssshGGh.',
]);
const CHEST = typed(P, [
  '....bnnnnnnnnnnnnnnb....', '...bnttttttttttttttnb...', '..bnttnnnnnnnnnnnnttnb..', '..smnnbbbbbbbbbbbbnnms..', '..smnbbbbbbyybbbbbbnms..', '..smnbbyybygggybvbbnms..', '..ssbbyggyyRRygvVvbbss..',
  '..sbbygHgRppRgyvVUygbs..', '..sbygHhHgRRgygUUygygs..', '.lssgygHgygygogygygogssl', '.lmmoogoogoogoogoogoomml', '.smmttttttttttttttttmms.', '.smmttttttsllsttttttmms.', '.smmnnnnnnlwwlnnnnnnmms.', '.smmttttttlsslttttttmms.',
  '.smmttttttslls'.padEnd(20, 't') + 'mms.', '.smmnnnnnnnnnnnnnnnnmms.', '.ssmbbbbbbbbbbbbbbbbmss.', '..ss................ss..',
]);
const BUSTS = {
  grukk: bust(E.grukk.parts, ['body', 'head', 'armL', 'armR'], 34, 30),
  brood_mother: bust(moved(E.brood_mother.parts, -13, ['head', 'pedL', 'pedR']), ['abdomen', 'head', 'pedL', 'pedR'], 34, 36),
  frost_warden: bust(E.frost_warden.parts, ['body', 'head', 'armL', 'armR'], 36, 30),
  bandits: put(put(blank(36, 28), bust(E.rask.parts, ['body', 'shoulderL', 'shoulderR', 'head'], 24, 26, -2), 0, 0), bust(E.vesh.parts, ['body', 'head'], 20, 22), 16, 6),
  morthul: bust(E.morthul.parts, ['body', 'armL', 'armR', 'head', 'crown'], 34, 30),
  ignatius: bust(E.ignatius.parts, ['body', 'fire', 'head', 'shoulderL', 'shoulderR'], 38, 28),
  sela: bust(E.sela.parts, ['spike1', 'spike2', 'spike3', 'spike4', 'spike5', 'spike6', 'spike7', 'torso', 'lockL', 'lockR', 'head'], 38, 32),
  vharox: bust(E.vharox.parts, ['body', 'armL', 'armR', 'head'], 34, 31),
  kraken: bust(LATER.kraken, ['hair', 'gown', 'armL', 'armR', 'plates', 'head'], 38, 32),
  first_hero: bust(LATER.first_hero, ['torso', 'mantle', 'armR', 'cross', 'head'], 30, 29),
};
const face = (id) => hero(id, ['head']);
const OTHER = {
  stairs: STAIRS, skull_axes: SKULL, sword_stone: SWORD, chest: CHEST, fountain: trim(figure(FOUNTAIN)),
  roster: group(38, 30, [[face('berserker'), 0, 15], [face('samurai'), 12, 14], [face('cleric'), 24, 15], [face('mage'), 5, 29], [face('archer'), 19, 29]]),
  trio: group(34, 30, [[hero('rogue', ['head', 'body']), 0, 27], [hero('mage', ['head', 'body']), 20, 27], [hero('knight', ['head', 'body']), 10, 30]]),
};
// `art` in list.mjs: 'boss:grukk', 'hero:mage', 'enemy:slime' or the name of a thing.
const artOf = (a) => { const [k, id] = a.split(':'); const g = k === 'boss' ? BUSTS[id] : k === 'hero' ? hero(id) : k === 'enemy' ? enemy(id) : OTHER[a] || THINGS[a]; if (!g) throw new Error('no picture: ' + a); return trim(g); };

const RANK = [[0x7a4326, 0xb0683a, 0xd8945a], [0x5a6078, 0x8e96ac, 0xc4cad8], [0xb86a1e, 0xf2b63c, 0xffe880]];
const W = 38, H = 46, TOP = 37;
function statue(art, rank, isBust) {
  const g = blank(W, H), [d, m, l] = RANK[rank], a = blank(W, H);
  if (art.length > TOP + 1 || art[0].length > W) throw new Error('too big for the shelf: ' + art[0].length + 'x' + art.length);
  const FOOT = typed({ ...P, D: d, M: m, L: l }, mirror(['.ssssssssssss', 'sllllllllllll', 'smmmmmmmmmmmm', '.sssssssDDDDD', '..smlmmDLLMMM', '..smmmmDMMMMM', '.smlmmmsDDDDD', 'smllmmmmmmmmm', 'sssssssssssss']));
  put(a, art, Math.round((W - art[0].length) / 2), TOP - art.length + 1);
  if (isBust) a.forEach((row, y) => row.forEach((c, x) => { const up = TOP - y; if (c !== null && up < 6 && Math.abs(x - 18.5) > 8 + up * 1.5) row[x] = null; })); // narrower towards the foot
  put(g, a, 0, 0); return put(g, FOOT, 6, TOP);
}
// Not earned yet: four dark blues. A boss is hidden behind the stone question mark until it is beaten.
const dark = (g, up = 0) => g.map((r) => r.map((c) => { if (c === null) return null; const v = (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11; return [0x1b2140, 0x232a4e, 0x2d3660, 0x3b4675, 0x55629a, 0x6f7db4][(v < 60 ? 0 : v < 115 ? 1 : v < 180 ? 2 : 3) + up]; }));
const FOOT_ROWS = (g, foot) => g.map((r, y) => (y >= TOP ? foot[y] : r));
const mystery = (rank) => { const s = statue(THINGS.question, rank, false); return FOOT_ROWS(dark(s, 2), dark(s)); };

// Every achievement with its two pictures: on (earned), off (not yet).
export const TROPHIES = LIST.map((a) => { const isBoss = a.art.startsWith('boss:'), on = statue(artOf(a.art), a.rank, isBoss); return { ...a, hidden: isBoss, on, off: isBoss ? mystery(a.rank) : dark(on) }; });
