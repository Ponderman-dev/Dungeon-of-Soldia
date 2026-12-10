// Builds the REGULAR ENEMIES for the game: the redrawn art (docs/proposals/art-redraw/enemies-shaded-parts.json) plus
// clips, written into src/data/enemies.json. usage: node scripts/art/enemy-anims.mjs [enemy id ...]  (none = all below)
// The LIGHT recipe (user, session 67): few parts, no face work; clips idle / walk / attack / hurt / stunned / death.
// The bosses' rules still hold (scripts/art/boss-anims.mjs): TOP-DOWN (nothing leans or lunges sideways), the REST pose
// is all zeros (the hurt flinch is ADDED on top of the running clip).
// A clip key is [time ms, ease, pose]; a pose: Y = the whole enemy shifts (pixels, -Y = up), per part: [angle, x, y, picture].
import fs from 'node:fs';
import { grid, part, build, REST } from './anim-kit.mjs';

const ART = new URL('../../docs/proposals/art-redraw/enemies-shaded-parts.json', import.meta.url);
const FILE = new URL('../../src/data/enemies.json', import.meta.url);

// ---- BLOBS ----------------------------------------------------------------------------------------------------------
// A blob is ONE part: parts can only shift and turn, so its squash and stretch are PIXEL PICTURES of the body.
// blobPart() takes the pictures (any size, even widths), stands them all on the same ground line, centred, and
// returns the part; picture 0 is the first one.
function blobPart(palette, pictures) {
  const W = Math.max(...pictures.map((p) => p[0].length)), H = Math.max(...pictures.map((p) => p.length));
  const fit = (rows) => {
    for (const r of rows) if (r.length !== rows[0].length) throw new Error(`uneven picture row: ${r}`);
    const pad = '.'.repeat((W - rows[0].length) / 2);
    return grid([...Array(H - rows.length).fill('.'.repeat(W)), ...rows.map((r) => pad + r + pad)]);
  };
  const [first, ...rest] = pictures.map(fit);
  return part(first, palette, -W / 2, -H, [0, 0], rest);
}
// The same picture with the eyes shut: the top row of the eyes (palette index `eye`) becomes body colour.
const shut = (rows, eye, skin) => { const at = rows.findIndex((r) => r.includes(eye)); return rows.map((r, i) => (i === at ? r.replaceAll(eye, skin) : r)); };

// ---- SLIME ----------------------------------------------------------------------------------------------------------
// Pictures: 0 rest, 1 a little squashed, 2 squashed flat, 3 stretched tall, 4 rest eyes shut, 5 squashed eyes shut,
// 6 puddle, 7 small puddle, 8 a little squashed eyes shut.
function slime(art) {
  const rest = art.body.art.rows;
  const lite = [
    '......00000000......', '....001222220000....', '...01342222220000...', '..0142222222200000..', '..0122222222200000..',
    '.012225522225500000.', '.012225522225500000.', '01222222222222000000', '01222222222222000000', '01222222222222000000',
    '00000000000000000000', '.000000000000000000.'];
  const flat = [
    '......0000000000......', '...0001342222220000...', '.00142222222222000000.',
    '0122255222225520000000', '0122255222225520000000', '0122222222222222000000', '0122222222222222000000',
    '0122222222222222000000', '0000000000000000000000', '.00000000000000000000.'];
  const tall = [
    '.....0000.....', '....012200....', '...01222200...', '..0342222000..', '..0142222000..', '..0122222000..',
    '.012222220000.', '.012552255000.', '.012552255000.', '.012222220000.', '.012222220000.', '.012222220000.',
    '01222222200000', '01222222200000', '00000000000000', '.000000000000.'];
  const puddle = ['....00000000000000....', '..001222222222200000..', '0012222222222222000000', '.00000000000000000000.'];
  const drop = ['..0000000000..', '.012222000000.'];
  const parts = { body: blobPart(art.body.art.palette, [rest, lite, flat, tall, shut(rest, '5', '2'), shut(flat, '5', '2'), puddle, drop, shut(lite, '5', '2')]) };
  const b = (picture, Y = 0) => ({ Y, body: [0, 0, 0, picture] });
  const anims = {
    // It sits and wobbles like jelly, with a blink.
    idle: { length: 2000, keys: [[0, 'ease', b(0)], [300, 'ease', b(4)], [400, 'ease', b(0)], [600, 'ease', b(1)], [1050, 'ease', b(0)], [1500, 'ease', b(1)], [2000, 'ease', b(0)]] },
    // It HOPS along: flat on the ground, springs up tall, round in the air, flat again as it lands.
    walk: { length: 480, keys: [[0, 'ease', b(2)], [90, 'easeOut', b(3, -1)], [250, 'easeIn', b(0, -5)], [360, 'easeIn', b(3, -2.5)], [420, 'ease', b(2)], [480, 'ease', b(2)]] },
    // It crouches flat, jumps straight up and slams down on its target.
    attack: { length: 520, hitAt: 320, keys: [[0, 'ease', b(0)], [50, 'ease', b(2)], [170, 'easeOut', b(3, -2)], [260, 'easeIn', b(3, -6)], [320, 'ease', b(2)], [430, 'ease', b(1)], [520, 'ease', b(0)]] },
    // A hit flattens it for a moment, eyes shut.
    hurt: { length: 260, keys: [[0, 'ease', REST], [40, 'ease', b(5)], [160, 'ease', b(1)], [260, 'ease', REST]] },
    // Dizzy: eyes shut, wobbling a little.
    stunned: { length: 900, keys: [[0, 'ease', b(4)], [450, 'ease', b(8)], [900, 'ease', b(4)]] },
    // It flattens, melts into a puddle and the puddle shrinks.
    death: { length: 700, keys: [[0, 'ease', b(5)], [140, 'ease', b(2)], [280, 'ease', b(6)], [520, 'ease', b(7)], [700, 'ease', b(7)]] },
  };
  return { parts, anims, height: rest.length };
}

const ENEMIES = { slime };

const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ENEMIES);
for (const id of ids) {
  const { parts, anims, height } = ENEMIES[id](art[id]);
  const def = data[id];
  def.parts = parts;
  def.height = height; // how tall it STANDS (the health bar sits on this), not how high its tallest picture goes
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
