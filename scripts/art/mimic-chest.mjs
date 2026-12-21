// MIMIC = THE TREASURE CHEST (session 78, user: "mimic lets reskin it to look more of the current chest").
// The enemy Mimic is now built from the room's own chest art (roomProps.json `chest`), at the chest's size and TRUE 3x
// pixels (it was a different, bigger chest drawn at 4x). What makes it a monster: teeth along the seam (the lid's
// bottom edge + the box's top edge, they interlock), and behind the lid a dark mouth with two glowing eyes and a tongue.
// Parts and clips keep their names (mouth, body, head = the lid), so the old moves still play; only the idle peek opens
// wider so the eyes glint. The RULES size (`bodyWidth`) is untouched. NEVER re-run `enemy-anims.mjs mimic` (it would put
// the old chest back): run this instead.   Usage: node scripts/art/mimic-chest.mjs
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const FILE = root + 'src/data/enemies.json';
const E = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const chest = JSON.parse(fs.readFileSync(root + 'src/data/roomProps.json', 'utf8')).chest.parts;
const WHITE = '0xf4f2ea';
// a part from its LEFT and BOTTOM edge in art pixels (0 = the middle / the ground): every edge on a whole pixel
const P = (left, bottom, palette, rows, anchor) => ({ x: left + rows[0].length / 2, y: bottom - rows.length / 2, w: rows[0].length, h: rows.length, anchor, art: { palette, rows } });
const swap = (rows, i, text) => { if (text.length !== rows[0].length) throw new Error('row width'); return rows.map((r, y) => (y === i ? text : r)); };

const box = chest.body.art, lid = chest.head.art, W = box.rows[0].length;
const tooth = (pal, odd) => Array.from({ length: W }, (_, x) => (x > 0 && x < W - 1 && x % 2 === (odd ? 1 : 0) ? String(pal.length) : '.')).join('');
// box: its top edge = lower teeth (hidden under the shut lid); lid: its bottom edge = upper teeth on the dark seam
const body = P(-9, 0, [...box.palette, WHITE], swap(box.rows, 0, tooth(box.palette, true)), [W / 2, box.rows.length]);
const head = P(-9, -7, [...lid.palette, WHITE], swap(lid.rows, lid.rows.length - 1, tooth(lid.palette, false).replaceAll('.', '0').replace(/^0/, '.').replace(/0$/, '.')), [W / 2, lid.rows.length]);
// the inside: 0 dark, 1 eye glow, 2 dark red, 3 tongue. Sits behind the shut lid, shows as the lid lifts.
const mouth = P(-6, -7, ['0x1a1020', '0xffe880', '0x7a2030', '0xc8403a'], [
  '0000000000000',
  '0000000000000',
  '0000000000000',
  '0011000001100',
  '0011000001100',
  '0000023320000',
  '0000233332000',
], [6.5, 7]);

const def = E.mimic;
def.parts = { mouth, body, head };
def.height = -(head.y - head.h / 2);
delete def.artScale; // true 3x now
for (const k of def.anims.idle.tracks.head.y) if (k.v === -2) k.v = -4; // the peek: wide enough for the eyes
fs.writeFileSync(FILE, JSON.stringify(E, null, 2) + '\n');
console.log('mimic: chest look,', W, 'x', def.height, 'art px at 3x');
