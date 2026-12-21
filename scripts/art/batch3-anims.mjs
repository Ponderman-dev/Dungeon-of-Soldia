// NEW ENEMIES BATCH 3 (session 77): their OWN art + clips, written into src/data/enemies.json.
// usage: node scripts/art/batch3-anims.mjs [enemy id ...]   (none = all below)
// Art: docs/proposals/art-redraw/batch3-parts.json = per enemy a palette and LAYERS on one canvas (each layer becomes a
// part; `order` = drawing order, first = furthest back). The feet stand on the canvas' bottom row, the middle is x = 0.
// Same rules as the other enemies (enemy-anims.mjs): TOP-DOWN (nothing leans or lunges sideways), the REST pose is all
// zeros, clips idle / walk / attack / hurt / stunned / death (+ release_<move id> for its move).
// A pose: Y = the whole enemy shifts (pixels, -Y = up), per part: [angle, x, y, picture].
// After building, set `art: 'own'` for the enemy in add-enemies-batch3.mjs so a re-run keeps this look.
import fs from 'node:fs';
import { grid, part, copy, paint, build, REST } from './anim-kit.mjs';

const ART = new URL('../../docs/proposals/art-redraw/batch3-parts.json', import.meta.url);
const FILE = new URL('../../src/data/enemies.json', import.meta.url);

// The canvas of one enemy: its layers as grids + where the canvas' top-left is in character pixels.
function canvas(art) {
  const first = Object.values(art.layers)[0];
  const W = first[0].length, H = first.length;
  const layers = Object.fromEntries(Object.entries(art.layers).map(([k, rows]) => [k, grid(rows)]));
  return { layers, pal: art.palette, ox: -W / 2, oy: -H, W, H };
}

// ---- STORM WYVERN (side view, looking right; flies) -----------------------------------------------------------------
// Drawn at 3x, about 102 x 51 screen px: one of the biggest normal enemies (user, session 77).
// Parts: wingFar (behind), tail, body, head (neck + head, hinged at the neck), wingNear (hinged at the shoulder).
// Head pictures: 1 = its mouth crackles with lightning (bite / swoop), 2 = eyes shut (hurt, stunned, dead).
function stormWyvern(art, def) {
  const { layers: Ly, pal, ox, oy } = canvas(art);
  const at = (x, y) => [ox + x, oy + y];
  const zap = paint(copy(Ly.head), 6, 24, '666666');
  const shut = paint(copy(Ly.head), 4, 25, '22');
  const parts = {
    wingFar: part(Ly.wingFar, pal, ox, oy, at(17, 8)),
    tail: part(Ly.tail, pal, ox, oy, at(10, 11)),
    body: part(Ly.body, pal, ox, oy, at(16, 12)),
    head: part(Ly.head, pal, ox, oy, at(20, 9), [zap, shut]),
    wingNear: part(Ly.wingNear, pal, ox, oy, at(13, 10)),
  };
  // w = wing beat (plus = raised), Y = whole body, h = head turn (minus = reared back), t = tail swing, pic = head picture
  const f = (w, Y = 0, h = 0, t = 0, pic = 0) => ({ Y, wingNear: [w, 0, 0], wingFar: [w * 0.8, 0, 0], head: [h, 0, 0, pic], tail: [t, 0, 0], body: [0, 0, 0] });
  const drop = (def.hover || 30) - 4; // how far it falls to the floor when it dies
  const anims = {
    // Slow, heavy wing beats; the body rises as the wings push down, the tail sways.
    idle: { length: 900, keys: [[0, 'ease', f(14, 1, 2, 6)], [450, 'ease', f(-30, -1.5, -2, -6)], [900, 'ease', f(14, 1, 2, 6)]] },
    walk: { length: 420, keys: [[0, 'ease', f(18, 1, 3, 8)], [210, 'ease', f(-34, -2, -1, -8)], [420, 'ease', f(18, 1, 3, 8)]] },
    // It rears its head back, wings up, then snaps down with a crackling bite.
    attack: { length: 520, hitAt: 320, keys: [[0, 'ease', f(0)], [180, 'easeOut', f(22, -2, -20, -10)], [320, 'easeIn', f(-26, 1, 14, 12, 1)], [420, 'ease', f(-10, 0.5, 6, 4, 1)], [520, 'ease', f(0)]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', f(26, -1, -12, 16, 2)], [260, 'ease', REST]] },
    // Dazed: wings half-folded and flapping weakly, head hanging, eyes shut.
    stunned: { length: 1000, keys: [[0, 'ease', f(-14, 2, 16, -4, 2)], [500, 'ease', f(-24, 3, 20, 4, 2)], [1000, 'ease', f(-14, 2, 16, -4, 2)]] },
    // A last crackling roar, then the wings go limp and it drops to the floor.
    death: { length: 900, keys: [[0, 'ease', f(20, -1, -24, -12, 1)], [260, 'ease', f(26, -2, -28, -16, 1)], [420, 'easeIn', f(30, 0, 8, 10, 2)], [700, 'easeIn', f(36, drop, 24, 20, 2)], [780, 'ease', f(40, drop - 1.5, 26, 22, 2)], [900, 'ease', f(42, drop, 26, 22, 2)]] },
    // Swoop (its move: it appears beside the back hero): wings folded tight for the dive, then a huge beat and a bite.
    release_wyvern_swoop: { length: 620, keys: [[0, 'ease', f(40, -2, 10, 20)], [200, 'easeOut', f(44, 2, 14, 24, 1)], [360, 'easeIn', f(-36, -1, 10, -10, 1)], [500, 'ease', f(-10, 0, 4, 0)], [620, 'ease', f(0)]] },
  };
  return { parts, anims, height: 17, bodyWidth: 22 }; // 3x (user: 'one of the biggest normal enemies'): 102 px wide
}

const ENEMIES = { stormWyvern };

const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const asked = process.argv.slice(2);
for (const id of Object.keys(ENEMIES)) {
  if (asked.length && !asked.includes(id)) continue;
  const def = data[id];
  const { parts, anims, height, bodyWidth, artScale } = ENEMIES[id](art[id], def);
  def.parts = parts;
  def.height = height;
  if (bodyWidth) def.bodyWidth = bodyWidth; else delete def.bodyWidth;
  if (artScale && artScale !== 1) def.artScale = artScale; else delete def.artScale;
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
