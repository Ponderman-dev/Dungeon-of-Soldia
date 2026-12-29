// THE BOSS ROOMS (IN THE GAME): floors 20, 40, 60, 80, 100. The fullest build-up, but the back wall is built around the boss and the door is part of it; the fight area only gets flat things.
// STYLE (user, 2026-12-28: the first set "looks too much renders and different artstyle"): no shapes shaded by a formula. Only small sprites typed by hand, three flat shades each,
// like the build-up's own props; anything big is a STACK of small ones; the floor stones are the ones of the floors before it.
// Data = `boss` of a theme (see buildUp in src/systems/floorThemes.js). Run: node docs/proposals/floor-themes/boss-rooms.mjs <out folder>   -> floor-20 / 40 / 60 / 80 / 100 .png; add --apply to write them into src/data/floorThemes.json
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
import { THEMES, hex, grid, round } from './below-100.mjs';
const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(''));

// ---- GRUKK (20): a gate of rough logs tied with red cloth, a horned skull on its beam, a hide on the floor
const post = ['...HL...', '..HHLw..', '..HLLw..', '.HLLWWw.', '.HLWLWw.', '.HLWLWw.', '.HLLLWw.', '.rRRRrs.', 'rRrRRrss', '.srrRss.', '.HLRLWw.', '.HLrWWw.', '.HLWLWw.', '.HLWLWw.', '.HLLLWw.', '.HLLWWw.', '.HWLLWw.', '.HLLLWw.', '.HLWLWw.', '.HLWLWw.', '.rRRRrs.', 'rRRrRrss', '.srrrss.', '.HLLRWw.', '.HLWLWw.', '.HLWLWw.', '.HLLWWw.', '.HLLLWw.', '.HWLLWw.', 'nHLLLWwn', 'cnHLWwnc', '.ccCccc.'];
const beam = ['.HHLHHHHLHHHLHHHHHLHHHLHHHHLHHHLHHHHH.', 'HLLLWLLLLLLWWLLLLLLLLWLLLLLLLWWLLLLLLw', 'HWLLLLLWWLLLLLLLWWLLLLLLLWLLLLLLWWLLWw', 'wWWWLLLLLWWWLLLLLLLWWWLLLLLLWWWLLLLWWw', '.wwwwWWwwwwwwwWWwwwwwwwWWWwwwwwwWWwww.'];
const horned = mirror(['b.............', 'bb............', 'Bbb......bbbbb', 'dBbb...bbbbbbb', '.dBbbbbbbbbbbR', '..dBBbbbbbbbbR', '....ddbbbbbbbr', '.....Bbeeebbbb', '.....Bbeeeebbb', '.....dBbeeebbb', '......BBbbbbbb', '......ddBbbbbe', '........Bbbbee', '........Bbbbbb', '........dBeBeB', '.........d.d.d']);
const hide = mirror(['.............WWWW', '....WW......WWLLL', '..WWLWW....WWLLLL', '.WWLLLWWWWWWLLLLL', '.wWWLLLLWLLLLLLLW', '..wwWWLLLLLLWLLLW', '....wwWLLLWLLLLLW', '......WWLLLLLLLLL', '......wWLWLLLLLLW', '......WWLLLLLWLLW', '.....wWLLLLLLLLLW', '......WLLWLLLLLLL', '......WWLLLLLWLLW', '......wWWLLLLLLLW', '......WLLLLWLLLLW', '....WWWLLLLLLLLLL', '..WWWLLLLLWLLLLLW', '.WWLLLLWWWWWLLLLW', '.wWLWWWw...wWWLLL', '..wwww.......wWWL', '...............wW']);
const fence = ['..b......b.....', '.bB..b..bB...b.', '.WL.bB..WL..bB.', '.WL.WL.bWL..WL.', '.WLwWL.BWLw.WL.', 'wWLnWLnWWLn.WLn', '.WLwWL.WWL.wWL.', '.WL.WLwWWLw.WL.', 'nWLnWLnnWLnnWLn', '.WLwWL.WWLw.WL.', '.WL.WL.wWL.wWL.', '.wWwwWw.wWwwWw.'];
const firepit = ['......y......', '...y.oy..o...', '..o..yyo.y...', '..oo.yyyoo...', '...oyyyyyo...', '..ooyyyyyoo..', '..oyyyyyyyo..', '.JooyyyyyooJ.', 'iIJWooyooWJIi', 'IIiLWLwLWLiII', 'iIIiWLWLWiIIi', '.iiIIiIiIIii.', '..ciiciiciic.'];

// ---- BROOD MOTHER (40): silk hangs over the door, one more web behind it, eggs in heaps along the walls
const doorSilk = ['........WWWWWW........', '.....WWWwWWWWwWWW.....', '...WWwwWwwWWwwWwwWW...', '..WwvwWwv.wW.vwWwvwW..', '.WwvwWv..vwW...vWwvwW.', '.WvwW....wW.....vWwvW.', 'WwvW.....vW......vWvwW', 'WvwW......w.......WwvW', 'WvW.......v........WvW', 'wvW................Wvw', 'Wvw................wvW', 'wW.................vWw', 'Wv..................wW', 'wW..................Ww', 'vw..................wv', '.w..................v.', '.v..................w.'];
// ---- FROST WARDEN (60): tall ice grows on both sides of the door, higher towards it
const iceTall = ['.....I.......', '....II.......', '....Iij......', '...IIij......', '...Iiij......', '...Iiij...I..', '...Iijj..Ii..', '..IIijj..Iij.', '..Iiiij.IIij.', '..Iiiij.Iiij.', '..Iijij.Iiij.', '..Iiiij.Iijj.', '..IiiijJIiij.', '.IIiijjJIiij.', '.IiiiijJIjij.', '.IiijijJIiij.', '.IiiiijJIiij.', '.IiiiijJIijj.', '.IijiijJIiijJ', '.IiiiijJIiijJ', '.IiiiijJIjijJ', '.IiijijJIiijJ', '.IiiiijJIiijJ', '.sIiijjJIiijs', 'sSsjJjjJjjJss', '.qsSssSSssqq.'];
const iceMid = ['...I......', '..II......', '..Iij.....', '..Iij..I..', '.IIij.Ii..', '.Iiij.Iij.', '.Iijj.Iij.', '.IiijJIij.', '.IiijJIjj.', 'IIiijJIij.', 'IijijJIijJ', 'IiiijJIijJ', 'IiiijJjijJ', 'IijijJIijJ', 'sIiijJIijs', 'SssjJjjJss', '.qsSssSsq.'];

// ---- RASK & VESH (80): two thrones beside the door, stolen gold in heaps, one runner in both their colours
const throneR = ['.Y..........Y..', 'YGY..YYYY..YGY.', '.L.HLGGGGLH.L..', '.LHLRRRRRRLHL..', '.LLRRRRRRRRLL..', '.WLRRRRRRRRLw..', '.LLRRRyyRRRLL..', '.WLRRRyyRRRLw..', '.LLRRRRRRRRLL..', '.WLrRRRRRRrLw..', '.LLrrRRRRrrLL..', 'HLLrrrrrrrrLLHn', 'LWLssssssssLWLw', 'YLLRRRRRRRRLLYn', 'WLRRRRRRRRRRLWw', 'LWrRRRRRRRRrWLw', 'WLsrrrrrrrrsLWw', 'LWLLLHLLLHLLWLw', 'WLWWLWWLWWLWLWw', 'LWw.WLwwLWw.WLw', 'Ww...w..w...wWw'];
const throneP = throneR.map((r) => r.replace(/R/g, 'P').replace(/r/g, 'p').replace(/s/g, 'q').replace(/y/g, 'J'));
const heap = ['.........Yg...........', '.......gYYGg..........', '......YGGgYGg.........', '.....gGYYGGgGY........', '...gYGGgGRRYGGg..Yg...', '..YGgYYGGRrGGYYGgGYg..', '.gGGGGgYGGgYGGgGYGGGg.', 'YGYYGGGGgGYYGGYGGgYYGg', 'gGGgGYYGGGGgGGGGYGGgGg', '.gggGggggGgggGgggGggg.'];
const heapBig = ['...........gY.............', '.........YGYGg............', '........gGGgYYg...........', '.......YYGgGGGYg..........', '.....gYGGgYYGgGGY.........', '....YGgGPPGGGgYYGg........', '...gGGYGPpgYYGGgGGYg......', '..YYGGgGGYGGGgGYYGGgY.....', '.gGgYYGGgGGYYGGgGGYGGg.Yg.', 'YGGGgGYGGRRGgGYGGgGYYGgGYg', 'gYYGGGGGgRrGYYGGGYGGgGGYGg', 'GGgGYYGGGgGGGgGYYGGGYYGgGg', '.gggGgggGggggGgggGgggGggg.'];
function runner(h) { const g = grid(26, h), torn = [[3, 0], [9, 0], [16, 0], [22, 0], [1, 1], [12, h - 1], [5, h - 1], [6, h - 1], [17, h - 1], [23, h - 1], [18, h - 1], [2, h - 2], [24, h - 2], [12, h - 2]];
  const mark = ['..G..', '.G.G.', 'G...G', '.G.G.', '..G..'];
  for (let y = 0; y < h; y++) for (let x = 0; x < 26; x++) { const X = Math.min(x, 25 - x), c = x < 13 ? 'Rr' : 'Pp'; let ch = X === 1 ? 'g' : X === 0 ? c[1] : c[0]; const m = mark[(y % 16) - 6]?.[X - 5]; if (m === 'G') ch = 'g'; if (X > 2 && ((x * 7 + y * 13) % 41 === 0 || (x * 7 + y * 13) % 41 === 7)) ch = c[1]; g.set(x, y, ch); }
  for (const [x, y] of torn) g[y][x] = '.';
  for (const [x, y, w] of [[4, 34, 3], [3, 35, 5], [4, 36, 4], [5, 37, 2], [18, 60, 3], [17, 61, 5], [17, 62, 6], [19, 63, 3]]) for (let i = 0; i < w; i++) if (g[y]) g[y][x + i] = '.'; return g.rows(); }

// ---- MORTHUL (100): the door stands in a wall of skulls, a crowned one with green eyes above it
const king = mirror(['.Y....Y...', '.YY..YYY..', '.YyY.YyY.Y', '.yYYYyYYYY', '.yyyyyyyyG', '..bBBBBBBB', '.bBBBBBBBB', 'bBBBBBBBBB', 'bBBBBBBBBB', 'bBkkkkBBBB', 'bBkhhkkBBB', 'bBkhGhkBBB', 'dbbkkkkBBk', '.dbbbbBBkk', '..ddbBBBBB', '....bkBkBk', '....bbBbBb', '....dbdbdb', '.....d.d.d']);
const bones = ['.bb.............bb..', 'bBBbbbBBBBbbbbbBBBb.', 'bBBddddbbbbdddddbBBd', '.dd.............bbd.'];
const dots = grid(76, 56); for (let k = 0; k < 64; k++) { const a = (k / 64) * 6.2832; if (k % 8 < 2 || k % 8 > 6) continue; dots.set(38 + Math.cos(a) * 34, 28 + Math.sin(a) * 25, 'g'); }
const runes = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * 6.2832 + 0.05; return [6, 'rune', Math.round(65 + Math.cos(a) * 34 - 3), Math.round(140 + Math.sin(a) * 25 - 3), k % 2 === 1, 0.8]; });
const skulls = [[46, 59], [46, 51], [47, 43], [50, 35], [57, 30], [65, 30], [72, 35], [75, 43], [76, 51], [76, 59], [38, 59], [38, 51], [40, 43], [84, 59], [84, 51], [82, 43], [30, 59], [92, 59], [42, 35], [80, 35], [50, 28], [72, 28]];

const calm = { puddles: 0, mossPatches: 0, bones: 3, skulls: 1 };
export const ROOMS = {
  20: [L.json('floorThemes').grukk, { seed: 14, art: { floor: { dirtPatches: 1 }, decor: { ...calm, bones: 6, skulls: 2 } }, skip: ['skullPole', 'drum', 'smallDrum', 'banner'],
    sprites: { post, beam, horned, hide, fence, firepit },
    under: [[6, 'hide', 48, 124, false, 0.9]], wall: [[6, 'banner', 30, 14], [6, 'banner', 84, 14, true], [6, 'beam', 46, 35], [6, 'horned', 51, 22]],
    glows: [[6, 8, 107, 17, '0xc9682c', 0.2], [6, 121, 107, 17, '0xc9682c', 0.2]],
    props: [[6, 'post', 44, 35], [6, 'post', 78, 35, true], [6, 'fence', 13, 59], [6, 'fence', 101, 59, true], [6, 'drum', 29, 63], [6, 'drum', 88, 63, true], [6, 'firepit', 1, 97], [6, 'firepit', 115, 97, true], [6, 'skullPole', 1, 121], [6, 'skullPole', 118, 121, true], [6, 'smallDrum', 0, 182], [6, 'skullPole', 118, 188, true]] }, [['grukk', 65, 112]]],
  40: [THEMES.brood, { seed: 23, art: { floor: { dirtPatches: 0 }, decor: calm }, skip: ['hangSpider', 'thread', 'cocoon', 'cocoonArm'],
    sprites: { wallWeb: round(66, 46, 12, [0.24, 0.44, 0.66, 0.9], 8), doorSilk, floorNest: round(76, 54, 12, [0.24, 0.46, 0.7, 0.93], 6) },
    under: [[6, 'floorNest', 27, 116, false, 0.32]], wall: [[6, 'wallWeb', 32, 5], [6, 'cocoon', 33, 6], [6, 'cocoon', 88, 6], [6, 'cocoonArm', 44, 12], [6, 'cocoonArm', 79, 11], [6, 'doorSilk', 54, 39]],
    glows: [[6, 13, 88, 18, '0x8e3a5c', 0.13], [6, 116, 88, 18, '0x8e3a5c', 0.13]],
    props: [[6, 'eggs', 41, 60], [6, 'eggs', 77, 60, true], [6, 'eggs', -3, 72], [6, 'eggs', 8, 77, true], [6, 'eggs', -4, 84, true], [6, 'egg', 17, 88], [6, 'eggs', 116, 72, true], [6, 'eggs', 106, 77], [6, 'eggs', 118, 84], [6, 'egg', 107, 89], [6, 'eggs', -6, 200], [6, 'eggs', 120, 200, true]] }, [['brood_mother', 65, 124]]],
  60: [THEMES.frost, { seed: 47, art: { floor: { dirtPatches: 0 }, wall: { vines: 0 }, decor: { ...calm, bones: 1, skulls: 0 } }, skip: ['frozen', 'steps', 'driftLow', 'crystalSmall'],
    sprites: { iceTall, iceMid },
    under: [[6, 'ice', 36, 122, false, 0.8], [6, 'iceSmall', 72, 146, false, 0.7], [6, 'ice', 58, 190, true, 0.6]], wall: [],
    glows: [[6, 65, 44, 30, '0x7fb4c8', 0.1]],
    props: [[6, 'iceTall', 43, 42], [6, 'iceTall', 74, 42, true], [6, 'iceMid', 35, 52], [6, 'iceMid', 85, 52, true], [6, 'driftSmall', 43, 65], [6, 'driftSmall', 73, 65], [6, 'frozen', 20, 57], [6, 'frozen', 94, 57, true], [6, 'frozen', -2, 90], [6, 'frozen', 116, 90, true], [6, 'frozen', 116, 112, true], [6, 'crystalSmall', 119, 200], [6, 'driftLow', 115, 226]] }, [['frost_warden', 65, 122]]],
  80: [THEMES.bandits, { seed: 33, art: { floor: { dirtPatches: 0 }, decor: calm }, skip: ['poster', 'posterOld', 'map', 'keg', 'flag', 'flagP', 'chest', 'sack', 'lanterns', 'crate', 'coins', 'cards'],
    sprites: { throneR, throneP, heap, heapBig, runner: runner(85) },
    under: [[6, 'runner', 52, 68, false, 0.75]], wall: [[6, 'flag', 35, 14], [6, 'flagP', 80, 14], [6, 'lanterns', 26, 5], [6, 'lanterns', 63, 5], [6, 'posterOld', 11, 30], [6, 'poster', 110, 28]],
    glows: [[6, 45, 14, 13, '0xe6a840', 0.1], [6, 84, 14, 13, '0xe6a840', 0.1]],
    props: [[6, 'heapBig', -6, 57], [6, 'heapBig', 110, 57, true], [6, 'chest', 15, 59], [6, 'chest', 99, 59, true], [6, 'throneR', 35, 50], [6, 'throneP', 80, 50], [6, 'heap', -5, 70], [6, 'heap', 113, 70, true], [6, 'coins', 18, 74], [6, 'coins', 100, 75, true], [6, 'sack', 0, 82], [6, 'sack', 120, 82, true], [6, 'keg', 118, 100], [6, 'keg', 121, 111], [6, 'heap', -8, 198], [6, 'chest', 115, 158, true], [6, 'heap', 117, 196, true], [6, 'cards', 14, 163]] }, [['rask', 42, 116], ['vesh', 90, 116]]],
  100: [THEMES.morthul, { seed: 61, art: { floor: { dirtPatches: 0 }, wall: { vines: 3 }, decor: { ...calm, bones: 6, skulls: 2 } }, skip: ['brazier', 'pile', 'pileSmall', 'niche', 'rune', 'wallCandles', 'chain', 'banner', 'skull'],
    sprites: { king, bones, dots: dots.rows() },
    under: [[6, 'dots', 27, 112, false, 0.7], ...runes], wall: [[6, 'banner', 32, 13], [6, 'banner', 82, 13], ...skulls.map(([x, y], k) => [6, 'skull', x, y, k % 3 === 1]), [6, 'king', 55, 12]],
    glows: [[6, 65, 24, 13, '0x4f8a45', 0.12], [6, 27, 70, 13, '0x4f8a45', 0.12], [6, 102, 70, 13, '0x4f8a45', 0.12]],
    props: [[6, 'bones', 34, 66], [6, 'bones', 76, 66, true], [6, 'pile', 3, 60], [6, 'pile', 107, 60, true], [6, 'brazier', 21, 63], [6, 'brazier', 98, 63], [6, 'pileSmall', -2, 72], [6, 'pileSmall', 120, 72], [6, 'ribs', -2, 90], [6, 'ribs', 116, 188, true], [6, 'pileSmall', 117, 210]] }, [['morthul', 65, 122]]],
};
for (const [floor, [T, boss, foes]] of Object.entries(ROOMS)) {
  const D = { ...T, boss }, all = { ...D.sprites, ...boss.sprites }, pal = { ...D.palette, ...boss.palette };
  for (const [n, s] of Object.entries(boss.sprites)) if (s.some((r) => r.length !== s[0].length)) console.log(floor, n, 'uneven rows', s.map((r) => r.length).join());
  for (const l of [boss.under, boss.wall, boss.props]) for (const p of l) { if (!all[p[1]]) throw new Error(`${floor}: ${p[1]}`); for (const ch of all[p[1]].join('')) if (ch !== '.' && !pal[ch]) throw new Error(`${floor} ${p[1]}: no colour ${ch}`); }
  const C = L.canvas(buildUp(D, { step: 6, layout: 0, boss: true }, L.art, { width: L.W, height: L.H, wallH: L.WALL }).pixels); L.door(C); L.torches(C); L.squad(C, foes); L.png(C, `${out}/floor-${floor}.png`);
}
if (process.argv.includes('--apply')) {
  const file = new URL('../../../src/data/floorThemes.json', import.meta.url); let s = fs.readFileSync(file, 'utf8').replace(/,\n    "boss": \{\n[\s\S]*?\n    \}(?=\n  \})/g, '');
  for (const [floor, id] of [[20, 'grukk'], [40, 'brood'], [60, 'frost'], [80, 'bandits'], [100, 'morthul']]) {
    const text = Object.entries(ROOMS[floor][1]).map(([k, v]) => `      "${k}": ` + (k === 'sprites' ? `{\n${Object.entries(v).map(([n, r]) => `        "${n}": ${JSON.stringify(r)}`).join(',\n')}\n      }` : JSON.stringify(v))).join(',\n');
    const at = s.indexOf(`\n  "${id}": {`), end = s.indexOf('\n  }', at); if (at < 0) throw new Error(id);
    s = `${s.slice(0, end)},\n    "boss": {\n${text}\n    }${s.slice(end)}`;
  }
  JSON.parse(s); fs.writeFileSync(file, s);
}
