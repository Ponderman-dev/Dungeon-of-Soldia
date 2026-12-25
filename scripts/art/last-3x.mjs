// THE LAST UNEVEN PIXELS (session 81, user: 'i want to tackle this part'): the Ice Spirit Knight (3.45x) and the six
// minions still at 2x (Rat, Wisp, Imp, Mimic, Phoenix, Dark Spirit), redrawn by hand at the heroes' TRUE 3x.
// Same rule as true3x-trial.mjs: about the same size on screen, keep what gives the old sprite its character, every
// part edge on a whole pixel, edges = a darker shade of the part's own colour (no near-black outline: user).
// Clips are kept move for move: x / y offsets x (old zoom / 3) = the same motion on screen. Rules size untouched.
// Usage: node scripts/art/last-3x.mjs            writes docs/proposals/art-redraw/last3x/ (review page files)
//        node scripts/art/last-3x.mjs --apply    puts them into minions.json / enemies.json
// Safe to re-run after editing a drawing (clips are only scaled while the old sprite is still there).
// NEVER re-run enemy-anims.mjs for these 7 (it would put the fine-pixel art back).
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const apply = process.argv.includes('--apply');
const file = (n) => root + 'src/data/' + n + '.json';
const M = JSON.parse(fs.readFileSync(file('minions'), 'utf8')), E = JSON.parse(fs.readFileSync(file('enemies'), 'utf8'));
const r2 = (v) => Math.round(v * 100) / 100;
// a part from its LEFT and BOTTOM edge in art pixels (0 = the middle / the ground), whole numbers only
const P = (left, bottom, colours, rows, anchor, frames) => {
  const palette = colours.split(' ').map((c) => '0x' + c), w = rows[0].length, h = rows.length;
  for (const pic of [rows, ...(frames || [])]) {
    if (pic.length !== h) throw new Error('picture height');
    for (const r of pic) { if (r.length !== w) throw new Error('row width: ' + r); for (const c of r) if (c !== '.' && !palette[parseInt(c, 36)]) throw new Error('colour ' + c + ' in ' + r); }
  }
  return { x: left + w / 2, y: bottom - h / 2, w, h, anchor, art: { palette, rows }, ...(frames ? { frames } : {}) };
};
const D = {};

// ---- RAT: 0 brown edge, 1 fur, 2 light fur, 3 coral ears / nose / tail, 4 eye, 5 tooth
D.rat = { body: P(-7, 0, '7a4e2e a87a48 c89a60 f07850 1a1020 f4f2ea', [
  '........00.00.',
  '3......030.030',
  '33...000110110',
  '.3.00222111411',
  '..302211111113',
  '...0111111115.',
  '...00.0..00.0.',
], [7, 7]) };

// ---- WISP: 0 teal edge, 1 ice blue, 2 white face, 3 eyes. Pictures as in the clips: 1 / 2 the tip blown left / right,
// 3 flared, 4 shrunk, 5 ember, 6 spark
{ const R = [
    '....0...',
    '.0.010..',
    '.0.0110.',
    '01001100',
    '01011110',
    '01122110',
    '01222210',
    '01323210',
    '01323210',
    '.012210.',
    '..0000..',
  ];
  const W = 8, H = 13, push = (r, d) => (d < 0 ? r.slice(1) + '.' : '.' + r.slice(0, -1));
  const fit = (rows) => { const l = Math.floor((W - rows[0].length) / 2); return [...Array(H - rows.length).fill('.'.repeat(W)), ...rows.map((r) => ('.'.repeat(l) + r).padEnd(W, '.'))]; };
  const blow = (d) => R.map((r, y) => (y < 2 ? push(r, d) : r));
  const pics = [R, blow(-1), blow(1), R.flatMap((r, y) => (y === 3 || y === 6 ? [r, r] : [r])), R.filter((r, y) => y !== 1 && y !== 4), ['.000.', '01210', '01110', '.000.'], ['.0.', '020', '.0.']].map(fit);
  D.wisp = { body: P(-4, 0, '4f8fa0 a4dfe4 f4f2ea 24306e', pics[0], [4, H], pics.slice(1)) }; }

// ---- IMP: 0 dark red edge, 1 red, 2 eyes, 3 fangs, 4 belly.   trident: 0 1 gold, 2 shaft
D.imp = {
  body: P(-6, 0, '7a2030 c8403a ffe880 f4f2ea f07850', [
    '..0.......0..',
    '.010.....010.',
    '.01100000110.',
    '..011111110..',
    '..012111210..',
    '..011111110..',
    '0..0313130...',
    '10011444110..',
    '01010444010..',
    '.1000111 0....'.replace(' ', ''),
    '...0110110...',
    '...000.000...',
  ], [6.5, 12]),
  weapon: P(5, -2, 'b86a1e f2b63c 7a4e2e', ['1.1', '1.1', '101', '.1.', '.2.', '.2.', '.2.', '.2.'], [1.5, 6]),
};

// ---- MIMIC = a small copy of the room's treasure chest (like the enemy Mimic), its tongue hanging out.
// 0 brown edge, 1 2 wood, 3 4 gold, 5 teeth, 6 7 tongue
{ const p = '5a361c 96643a 7a4e2a e0b048 a77a26 f4f2ea c8403a f07850';
  D.mimic = {
    mouth: P(-4, -4, '3a1420 ffe880 c8403a', ['000000000', '001000100', '001000100', '000022200'], [4.5, 4]),
    body: P(-6, 0, p, [
      '.5.5.5.5.5.5.',
      '0311113671130',
      '0322224672230',
      '0311111611130',
      '.00000000000.',
    ], [6.5, 5]),
    head: P(-6, -4, p, [
      '..000000000..',
      '.01111311110.',
      '0311113111130',
      '0322224222230',
      '0505050505050',
    ], [1, 5]),
  }; }

// ---- PHOENIX: 0 red, 1 orange, 2 gold, 3 pale gold, 4 eye, 5 talons
{ const p = 'c8403a f07850 f2b63c ffe880 1a1020 b86a1e';
  D.phoenix = {
    body: P(-9, 0, p, [
      '............0.2..',
      '............0222.',
      '33.........022423',
      '.223..0011112222.',
      '..2200111111120..',
      '3322201111100....',
      '..022200000......',
      '3333....5.5......',
    ], [8.5, 8]),
    wingL: P(-8, -3, p, [
      '.000......',
      '033300....',
      '.0322330..',
      '..0122233.',
      '...0112222',
      '....001112',
      '......000.',
    ], [9, 6]),
  }; }

// ---- DARK SPIRIT: 0 deep purple edge, 1 robe, 2 crown, 3 crown light, 4 face, 5 eyes
D.dark_spirit = { body: P(-6, 0, '4a2e80 7a4fc0 a884e0 e8d8ff 1a1020 f4f2ea', [
  '......3......',
  '..2..232..2..',
  '..020222020..',
  '..011111110..',
  '..044444440..',
  '..045444540..',
  '..044545440..',
  '..014444410..',
  '20.0111110.02',
  '.00011111000.',
  '...0111110...',
  '....01110....',
  '....0110.....',
  '.....0.......',
], [6.5, 14]) };

// ---- ICE SPIRIT KNIGHT: 0 blue edge, 1 light, 2 mid, 3 shade, 4 white, 5 visor / belt, 6 horn shade
{ const p = '3b5fc4 9ab8ea 6f9bea 5079d8 f4f2ea 24306e c4cad8';
  D.ice_knight = {
    body: P(-7, 0, p, [
      '..0000000000..',
      '.011122222330.',
      '01101412230330',
      '01101122230330',
      '01201222230330',
      '01201222230330',
      '01105544550330',
      '.00.1222330.00',
      '...012222330..',
      '...0120.0330..',
      '...0120.0330..',
      '...0120.0330..',
      '..01120.03330.',
      '..00000.00000.',
    ], [7, 14]),
    head: P(-8, -12, p, [
      '.4............4.',
      '.46..000000..64.',
      '.44601112220644.',
      '..441112222344..',
      '..011122222330..',
      '..011222222330..',
      '..015555555530..',
      '..015445544530..',
      '..015445544530..',
      '..015555555530..',
      '..011255552330..',
      '...0122552330...',
      '....00000000....',
    ], [8, 13]),
    weapon: P(4, -4, '6f9bea f4f2ea 9ab8ea 3b5fc4', [
      '..00..',
      ...Array(9).fill('.0120.'),
      '333333',
      '.3223.',
      '..33..',
      '..33..',
    ], [3, 11.5]),
  }; }

const NOTE = { mimic: 'Now a small copy of the treasure chest, like the enemy Mimic.', ice_knight: 'The dark navy outline is now a softer blue.' };
const out = root + 'docs/proposals/art-redraw/last3x/'; fs.mkdirSync(out, { recursive: true });
for (const [id, parts] of Object.entries(D)) {
  const src = id === 'ice_knight' ? E : M, def = apply ? src[id] : structuredClone(src[id]);
  const old = structuredClone(def);
  if (Object.keys(def.parts).join() !== Object.keys(parts).join()) throw new Error(id + ': part names / order');
  if (!def.minZoom) { // still the old sprite: scale its clips once
    const K = (def.drawScale || 2) / 3; // old zoom / 3 (the minions were snapped to 2x)
    for (const c of Object.values(def.anims)) for (const t of Object.values(c.tracks)) for (const q of ['x', 'y']) if (t[q]) t[q] = t[q].map((k) => ({ ...k, v: r2(k.v * K) }));
    // rules: bodyWidth counts in drawScale pixels (movement.js), enemy rows are spaced by height x zoom (formation.js)
    if (id === 'ice_knight') { def.bodyWidth = r2(def.bodyWidth * K); def.height = r2(def.height * K); delete def.drawScale; }
    // deaths: the lying body used to dip under the floor line. The rat now rolls onto its back, the imp lies ON the floor
    const set = (tr, vals) => tr.forEach((k, i) => { k.v = vals[i]; }), dead = def.anims.death.tracks;
    if (id === 'rat') { set(dead.body.angle, [-8, -12, -170, -185, -180]); set(dead.body.y, [0, -0.6, -7, -7.5, -7]); }
    if (id === 'imp') for (const t of Object.values(dead)) t.y.forEach((k, i) => { if (i >= 2) k.v = r2(k.v - 3); });
    if (id === 'mimic') for (const k of def.anims.idle.tracks.head.y) if (k.v < -1) k.v = -3; // the peek shows its eyes
  }
  for (const [n, c] of Object.entries(def.anims)) for (const [part, t] of Object.entries(c.tracks)) for (const k of t.frame || []) if (k.v > (parts[part].frames || []).length) throw new Error(`${id}.${n}: picture ${k.v}`);
  def.parts = parts;
  if (id !== 'ice_knight') def.height = Math.max(...Object.entries(parts).filter(([n]) => n !== 'weapon' && n !== 'wingL').map(([, q]) => (id === 'wisp' ? 11 : q.h / 2 - q.y)));
  delete def.artScale; def.minZoom = 3;
  console.log(id, '| height', def.height, '| bodyWidth', def.bodyWidth);
  if (!apply) fs.writeFileSync(out + id + '.json', JSON.stringify({ id, ...def, was: old, note: NOTE[id] || '' }));
}
if (apply) { fs.writeFileSync(file('minions'), JSON.stringify(M, null, 2) + '\n'); fs.writeFileSync(file('enemies'), JSON.stringify(E, null, 2) + '\n'); }
