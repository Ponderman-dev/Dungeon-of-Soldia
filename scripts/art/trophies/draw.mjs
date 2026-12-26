// THE TROPHIES' PICTURES: node scripts/art/trophies/draw.mjs writes src/data/trophies.json (list + `art` names: achievements.json).
// The game puts each on a carved stone foot (systems/trophies.js); its small plate = bronze, silver or gold (how hard).
// Bosses, heroes and enemies = the game's own art, things = typed in things.mjs. Rules (user): no dark outline, no simple shapes, not much gold.
import { ROOT, read, blank, put, crop, trim, typed, mirror, figure } from './kit.mjs';
import { THINGS, P } from './things.mjs';
import fs from 'node:fs';
import { pixelsToArt } from '../../../src/systems/pixelArt.js';
import { SIZE } from '../../../src/systems/trophies.js';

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
// `art` in achievements.json: 'boss:grukk', 'hero:mage', 'enemy:slime' or the name of a thing.
const artOf = (a) => { const [k, id] = a.split(':'); const g = k === 'boss' ? BUSTS[id] : k === 'hero' ? hero(id) : k === 'enemy' ? enemy(id) : OTHER[a] || THINGS[a]; if (!g) throw new Error('no picture: ' + a); return trim(g); };

const { w: W, top: TOP } = SIZE;
function finish(art, isBust) {
  if (art.length > TOP + 1 || art[0].length > W) throw new Error('too big for the shelf: ' + art[0].length + 'x' + art.length);
  if (!isBust) return art;
  const mid = (art[0].length - 1) / 2; // a bust gets narrower towards the foot
  return art.map((row, y) => row.map((c, x) => { const up = art.length - 1 - y; return up < 6 && Math.abs(x - mid) > 8 + up * 1.5 ? null : c; }));
}
const FOOT = mirror(['.ssssssssssss', 'sllllllllllll', 'smmmmmmmmmmmm', '.sssssssDDDDD', '..smlmmDLLMMM', '..smmmmDMMMMM', '.smlmmmsDDDDD', 'smllmmmmmmmmm', 'sssssssssssss']);
const PLATES = [[0x7a4326, 0xb0683a, 0xd8945a], [0x5a6079, 0x8e96ad, 0xc4cad9], [0xb86a1e, 0xf2b63c, 0xffe880]];
const pack = (g) => { const colours = new Set(g.flat().filter((c) => c !== null)); if (colours.size > 36) throw new Error('more than 36 colours'); return pixelsToArt(g); };
const list = read('src/data/achievements.json').groups.flatMap((g) => g.list);
const out = { question: pack(trim(THINGS.question)), feet: PLATES.map(([D, M, L]) => pack(typed({ ...P, D, M, L }, FOOT))), art: Object.fromEntries(list.map((a) => [a.id, pack(finish(artOf(a.art), a.art.startsWith('boss:')))])) };
const about = 'Made by scripts/art/trophies/draw.mjs: do not edit by hand. art = the picture of each achievement (achievements.json id), feet = the stone foot with a bronze / silver / gold plate, question = a boss not beaten yet.';
fs.writeFileSync(ROOT + 'src/data/trophies.json', `{\n"_about": ${JSON.stringify(about)},\n"question": ${JSON.stringify(out.question)},\n"feet": ${JSON.stringify(out.feet)},\n"art": {\n${Object.entries(out.art).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n')}\n}\n}\n`);
