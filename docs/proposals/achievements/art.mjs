// ACHIEVEMENT PICTURES, round 1: one emblem per achievement (bosses and heroes = the game's own art, things = typed here) shown in three
// styles: A picture tiles, B medals, C trophies on a shelf. Rules (user): no dark outline, no simple shapes, not much gold.
import { read, blank, put, crop, trim, typed, mirror, figure } from './kit.mjs';

const E = read('src/data/enemies.json'), HERO = Object.fromEntries(read('src/data/heroes.json').map((h) => [h.id, h.parts]));
const LATER = { kraken: read('docs/proposals/art-redraw/kraken/anims.json').parts, first_hero: read('docs/proposals/art-redraw/first-hero/anims.json').parts };
const FEET = 160, MID = 100; // figure(): the ground row and the column of x 0
// The top of a character: `names` parts, w wide around x `cx`, h rows down from the highest pixel.
const bust = (parts, names, w, h, cx = 0) => { const g = figure(parts, names), top = g.findIndex((r) => r.some((c) => c !== null)); return crop(g, MID + cx - (w >> 1), top, w, h); };
const moved = (parts, dy, names) => Object.fromEntries(Object.entries(parts).map(([n, p]) => [n, names.includes(n) ? { ...p, y: p.y + dy } : p]));
const pair = (a, b, w, h, ax, bx, by) => put(put(blank(w, h), a, ax, 0), b, bx, by);

// ---- things, typed pixel by pixel ----
const P = {
  s: 0x5a6078, m: 0x8e96ac, l: 0xc4cad8, w: 0xf4f2ea, // stone / steel
  b: 0x4a2e22, n: 0x7a4e2e, t: 0xa8703c, // wood
  o: 0xb86a1e, g: 0xf2b63c, y: 0xffe880, // gold
  r: 0x7a2030, R: 0xc8403a, p: 0xf07850, // red
  d: 0x8a7d68, e: 0xb8ac90, f: 0xefe6cf, // bone
  u: 0x24306e, U: 0x3b5fc4, v: 0x6f9bea, V: 0xb8d2f8, // blue
  k: 0x35205e, K: 0x4a2e80, q: 0x7a4fc0, Q: 0xa884e0, // purple
  G: 0x4f8f3a, H: 0x8cc24a, h: 0x2c5a34, // green
};
// The way down: a mossy stone arch with a torch on each side; the steps get narrower and darker as they go down into the purple.
const STAIRS = typed(P, mirror([
  '.........sss', '......sssmll', '....ssmllsmm', '...smlmmssmm', '..smlmsskkkk', '..smmskkkkkk', '.ssmskkkkkkk', '.smlskkkkkkk', 'ysmmskkkkkkk', 'ysmmskkkkkkk',
  'gssmskkkkkKK', 'psmlskkkkkkk', 'nsmmskkkkKKK', 'nsmmskkkkkkk', 'nsHmskkkqqqq', '.sGHskkkKKKK', '.smmskkkkkkk', '.smlskkmmmmm', '.smmskksssss', '.sslskkkkkkk',
  '.smmskllllll', '.GmmskmmmmmM'.replace('M', 'm'), 'GHmsskssssss', 'hGGslwwwwwww', '.hhsmmmmmmmm', '...sssssssss',
]));
// Two big axes crossed behind a cracked skull.
const SKULL = typed(P, mirror([
  '...lll........', '.llmmml.......', 'lmmmmmml......', 'wlmmmmmmtdeeee', '.wlmmmmtnfffff', '..wlmmtnefffff', '...wlssdffffff', '....wsnefffeff', '......dfffffff', '......deffffff', '......dfddddff', '......dfdrrddf',
  '......dfdRrddf', '......dfdddddf', '......defddffd', '.......deffffd', '......bnddefff', '.....btn.dfdfd', '....btn..dfdfd', '...btn...deeee', '..bsn.....dddd', '..ss..........',
]).map((r, y) => ({ 4: r.slice(0, 16) + 'r' + r.slice(17), 5: r.slice(0, 15) + 'r' + r.slice(16), 6: r.slice(0, 16) + 'rr' + r.slice(18), 7: r.slice(0, 17) + 'r' + r.slice(18) })[y] || r));
// A sword stuck in a rock, still shining.
const SWORD = typed(P, [
  '...........gyg..........', '...........oRo..........', '............R...........', '...........nRn..........'.replace('nRn', '.n.'), '............n...........', '.......oggyyyyyggo......', '......ogo..sws..ogo.....',
  '...........lwm..........', '...........lwm..........', '...V.......lwm..........', '..VwV......lwm......V...', '...V.......lwm.....VwV..', '...........lwm......V...', '....ssss...lwm..........', '...smlllmsslwmssss......',
  '..smllmmmsssssmllmss....', '..smmmsmmmmmmmmmmmmls...', '.smmmsssmmllmmsmmmmmms..', '.smHmmmmmmlmmsssmmmHms..', 'sGHHGmmsmmmmmmmmsmGHHGs.', 'shGGhsssssssssssssshGGh.',
]);
// A chest too full to shut.
const CHEST = typed(P, [
  '....bnnnnnnnnnnnnnnb....', '...bnttttttttttttttnb...', '..bnttnnnnnnnnnnnnttnb..', '..smnnbbbbbbbbbbbbnnms..', '..smnbbbbbbyybbbbbbnms..', '..smnbbyybygggybvbbnms..', '..ssbbyggyyRRygvVvbbss..',
  '..sbbygHgRppRgyvVUygbs..', '..sbygHhHgRRgygUUygygs..', '.lssgygHgygygogygygogssl', '.lmmoogoogoogoogoogoomml', '.smmttttttttttttttttmms.', '.smmttttttsllsttttttmms.', '.smmnnnnnnlwwlnnnnnnmms.', '.smmttttttlsslttttttmms.',
  '.smmttttttslls'.padEnd(20, 't') + 'mms.', '.smmnnnnnnnnnnnnnnnnmms.', '.ssmbbbbbbbbbbbbbbbbmss.', '..ss................ss..',
]);

const rask = bust(E.rask.parts, ['body', 'shoulderL', 'shoulderR', 'head'], 24, 26, -2), vesh = bust(E.vesh.parts, ['body', 'head'], 20, 22);
const heads = (ids) => ids.map((id) => trim(figure(HERO[id], ['head', 'body'])));
const [hk, hr, hm] = heads(['knight', 'rogue', 'mage']);
const brood = moved(E.brood_mother.parts, -13, ['head', 'pedL', 'pedR']);
const trio = put(put(put(blank(34, 30), hr, 0, 27 - hr.length), hm, 20, 27 - hm.length), hk, 10, 30 - hk.length);

// id -> { name, art, rank 0 bronze / 1 silver / 2 gold, kind (ribbon), back = [dark, middle, light] of the picture behind }
export const EMBLEMS = [
  { id: 'grukk', name: 'GRUKK', art: bust(E.grukk.parts, ['body', 'head', 'armL', 'armR'], 34, 30), rank: 0, kind: 'boss', back: [0x4a1c28, 0x662836, 0x853a3e] },
  { id: 'brood_mother', name: 'BROOD', art: bust(brood, ['abdomen', 'head', 'pedL', 'pedR'], 34, 36), rank: 0, kind: 'boss', back: [0x2c4a3a, 0x3f6646, 0x5a8450] },
  { id: 'frost_warden', name: 'WARDEN', art: bust(E.frost_warden.parts, ['body', 'head', 'armL', 'armR'], 36, 30), rank: 0, kind: 'boss', back: [0x24306e, 0x34489a, 0x5570c0] },
  { id: 'bandits', name: 'BANDITS', art: pair(rask, vesh, 36, 28, 0, 16, 6), rank: 1, kind: 'boss', back: [0x5a3a20, 0x7e5428, 0xa87838] },
  { id: 'morthul', name: 'MORTHUL', art: bust(E.morthul.parts, ['body', 'armL', 'armR', 'head', 'crown'], 34, 30), rank: 1, kind: 'boss', back: [0x24503a, 0x2f6e46, 0x4f9450] },
  { id: 'ignatius', name: 'IGNATIUS', art: bust(E.ignatius.parts, ['body', 'fire', 'head', 'shoulderL', 'shoulderR'], 38, 28), rank: 1, kind: 'boss', back: [0x7a2030, 0xa83a34, 0xd8661c] },
  { id: 'sela', name: 'SELA', art: bust(E.sela.parts, ['spike1', 'spike2', 'spike3', 'spike4', 'spike5', 'spike6', 'spike7', 'torso', 'lockL', 'lockR', 'head'], 38, 32), rank: 2, kind: 'boss', back: [0x2e2c5e, 0x46427e, 0x645ea0] },
  { id: 'vharox', name: 'VHAROX', art: bust(E.vharox.parts, ['body', 'armL', 'armR', 'head'], 34, 31), rank: 2, kind: 'boss', back: [0x5a4a1e, 0x86702a, 0xb89a3e] },
  { id: 'kraken', name: 'KRAKEN', art: bust(LATER.kraken, ['hair', 'gown', 'armL', 'armR', 'plates', 'head'], 38, 32), rank: 2, kind: 'boss', back: [0x1c4a5e, 0x246a7e, 0x3a92a0] },
  { id: 'first_hero', name: '1ST HERO', art: bust(LATER.first_hero, ['torso', 'mantle', 'armR', 'cross', 'head'], 30, 29), rank: 2, kind: 'boss', back: [0x6a1e3a, 0x96304a, 0xc8505a] },
  { id: 'floor_100', name: 'FLOOR 100', art: STAIRS, rank: 2, kind: 'depth', back: [0x24306e, 0x34407e, 0x4a5a9a] },
  { id: 'kills_10000', name: 'BUTCHER', art: SKULL, rank: 1, kind: 'fight', back: [0x5a1e2c, 0x7e2c36, 0xa84440] },
  { id: 'legendary', name: 'LEGEND', art: SWORD, rank: 2, kind: 'loot', back: [0x2c4a6e, 0x3e6a92, 0x5e92b8] },
  { id: 'hoarder', name: 'HOARDER', art: CHEST, rank: 0, kind: 'loot', back: [0x2c4a3a, 0x3f6646, 0x5a8450] },
  { id: 'together', name: 'UNITED', art: trio, rank: 1, kind: 'hero', back: [0x4a2e6e, 0x64448e, 0x8662ae] },
  { id: 'hero_archer', name: 'ARCHER', art: trim(figure(HERO.archer)), rank: 0, kind: 'hero', back: [0x2c4a3a, 0x3f6646, 0x5a8450] },
];

const RANK = [[0x7a4326, 0xb0683a, 0xd8945a, 0xf4c490], [0x5a6078, 0x8e96ac, 0xc4cad8, 0xf4f2ea], [0xb86a1e, 0xf2b63c, 0xffe880, 0xfff6c8]];
const KIND = { boss: [0x7a2030, 0xc8403a, 0xe8644c], depth: [0x24306e, 0x3b5fc4, 0x6f9bea], fight: [0x4a2e22, 0x7a4e2e, 0xa8703c], loot: [0x2c5a34, 0x4f8f3a, 0x8cc24a], hero: [0x4a2e80, 0x7a4fc0, 0xa884e0] };
const center = (g, art, x, y) => put(g, art, Math.round(x - art[0].length / 2), y);
const isBust = (e) => e.kind === 'boss';

// A: a 34 x 34 painted tile: light falls behind the figure, a bust is cut by the lower edge, a thing stands on a floor.
export function tile(e) {
  const S = 34, g = blank(S, S), [d, m, l] = e.back;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot((x - 16.5) * 1.05, y - 14), wob = ((x * 7 + y * 13) % 5) * 0.35;
    g[y][x] = r + wob < 11 ? l : r + wob < 17.5 ? m : d;
  }
  if (!isBust(e)) for (let y = 27; y < S; y++) for (let x = 0; x < S; x++) g[y][x] = y === 27 ? l : (y === 31 || (x + (y > 31 ? 5 : 0)) % 11 === 0) ? d : m;
  const a = blank(S, S), art = trim(e.art); center(a, art, 17, isBust(e) ? Math.max(3, S - art.length) : 30 - art.length);
  put(g, a, 0, 0);
  for (let i = 0; i < S; i++) { g[0][i] = l; g[i][0] = l; g[S - 1][i] = d; g[i][S - 1] = d; }
  return g;
}
// B: a medal on a ribbon, 34 x 44: the metal = how hard, the ribbon = the kind; the head may look out over the rim.
export function medal(e) {
  const g = blank(38, 46), [d, m, l, h] = RANK[e.rank], [ra, rb, rc] = KIND[e.kind], cx = 18.5, cy = 29, R = 16;
  for (let y = 0; y < 20; y++) for (let x = 0; x < 38; x++) { const s = Math.abs(x - cx) - (12 - y * 0.35); if (Math.abs(s) <= 4) g[y][x] = s > 2.6 || s < -2.6 ? ra : Math.abs(s) < 0.9 ? rc : rb; }
  for (let y = 0; y < 46; y++) for (let x = 0; x < 38; x++) {
    const r = Math.hypot(x - cx, y - cy), up = (x - cx) + (y - cy);
    if (r <= R) g[y][x] = r > R - 1 ? d : r > R - 3 ? (up < -13 ? h : up < 6 ? l : m) : r > R - 4 ? d : (Math.hypot(x - cx, y - cy + 3) < 8 ? e.back[2] : e.back[1]);
  }
  const art = trim(e.art), a = blank(38, 46), bottom = isBust(e) ? cy + 13 : cy + 11; center(a, art, 19, Math.max(isBust(e) ? 12 : 0, bottom - art.length));
  a.forEach((row, y) => row.forEach((c, x) => { if (c !== null && (y < cy - 2 ? Math.abs(x - cx) < 18 : Math.hypot(x - cx, y - cy) < R - 3)) g[y][x] = c; }));
  return g;
}
// C: a trophy, 38 wide: the bust or the thing on a carved stone foot with a small plate (its metal = how hard).
export function trophy(e) {
  const g = blank(38, 46), art = trim(e.art), top = 37, [d, m, l] = RANK[e.rank], a = blank(38, 46);
  const FOOT = typed({ ...P, D: d, M: m, L: l }, mirror(['.ssssssssssss', 'sllllllllllll', 'smmmmmmmmmmmm', '.sssssssDDDDD', '..smlmmDLLMMM', '..smmmmDMMMMM', '.smlmmmsDDDDD', 'smllmmmmmmmmm', 'sssssssssssss']));
  center(a, art, 19, top - art.length + 1);
  if (isBust(e)) a.forEach((row, y) => row.forEach((c, x) => { const up = top - y; if (c !== null && up < 6 && Math.abs(x - 18.5) > 8 + up * 1.5) row[x] = null; })); // a bust gets narrower towards its foot
  put(g, a, 0, 0); return put(g, FOOT, 6, top);
}
// Not earned yet: the same picture in four dark blues (the shape can be guessed, the colours are the prize).
export const locked = (g) => g.map((r) => r.map((c) => { if (c === null) return null; const v = (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11; return v < 60 ? 0x1b2140 : v < 115 ? 0x232a4e : v < 180 ? 0x2d3660 : 0x3b4675; }));
