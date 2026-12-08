// Builds a boss for the game from its picked picture: cuts the ONE-piece art (docs/proposals/art-redraw/
// bosses-final-parts.json) into moving PARTS, adds extra pixel pictures (`frames`: a blink, rage eyes...) and writes
// its clips (`anims`) into src/data/enemies.json. usage: node scripts/art/boss-anims.mjs [boss id ...]  (none = all below)
// Standing still, the boss looks exactly like the picked picture: the cuts only decide what can move.
//
// Clips are written as POSES, like the heroes (scripts/art/hero-anims.mjs). A key is [time ms, ease, pose]; a pose:
//   Y = the whole boss shifts (pixels, -Y = up), and per part name: [angle, x, y, picture].
// TOP-DOWN RULE: the heroes stand below or above him, so nothing leans or lunges sideways.
// Boss moves get their own clips: `windup_<ability id>` (stretched to the cast time, held) and `release_<ability id>`.
import fs from 'node:fs';

const ART = new URL('../../docs/proposals/art-redraw/bosses-final-parts.json', import.meta.url);
const FILE = new URL('../../src/data/enemies.json', import.meta.url);
const round = (v) => Math.round(v * 100) / 100;

// ---- cutting a picture into parts ---------------------------------------------------------------------------------
// A grid is a list of rows of single characters ('.' = empty). cut() takes the cells `inside(row, col)` out of the
// grid (they become '.'), and returns them as a new grid of the same size.
const grid = (rows) => rows.map((r) => [...r]);
function cut(g, inside) {
  const out = g.map((r) => r.map(() => '.'));
  g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.' && inside(y, x)) { out[y][x] = c; r[x] = '.'; } }));
  return out;
}
// A game part from a grid: trimmed to its pixels; (ox, oy) = where the grid's top-left is in character pixels;
// anchor = the turning point in character pixels.
function part(g, palette, ox, oy, anchor, extra = []) {
  let x0 = Infinity, x1 = -1, y0 = Infinity, y1 = -1;
  for (const gg of [g, ...extra]) gg.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  const rowsOf = (gg) => gg.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1).join(''));
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const p = { x: ox + x0 + w / 2, y: oy + y0 + h / 2, w, h, art: { palette, rows: rowsOf(g) }, anchor: [anchor[0] - (ox + x0), anchor[1] - (oy + y0)] };
  if (extra.length) p.frames = extra.map(rowsOf);
  return p;
}
const copy = (g) => g.map((r) => [...r]);
const paint = (g, y, x, text) => { [...text].forEach((c, i) => { if (c !== ' ') g[y][x + i] = c; }); return g; };

// ---- poses to tracks ----------------------------------------------------------------------------------------------
function build(parts, { length, hitAt, keys }) {
  const tracks = {};
  for (const name of Object.keys(parts)) {
    const t = { x: [], y: [], angle: [], frame: [] };
    for (const [time, ease, pose] of keys) {
      const e = pose[name] || [0, 0, 0, 0];
      const at = Math.round(time);
      t.angle.push({ t: at, v: round(e[0] || 0), ease });
      t.x.push({ t: at, v: round(e[1] || 0), ease });
      t.y.push({ t: at, v: round((pose.Y || 0) + (e[2] || 0)), ease });
      t.frame.push({ t: at, v: e[3] || 0, ease: 'hold' });
    }
    for (const prop of Object.keys(t)) if (t[prop].every((k) => Math.abs(k.v) < 0.01)) delete t[prop];
    if (Object.keys(t).length) tracks[name] = t;
  }
  return hitAt ? { length, hitAt, tracks } : { length, tracks };
}
const REST = {};
// A held pose that shakes (the end of a wind-up): `amount` degrees on part `name`.
function tremble(from, to, pose, name, amount, steps = 6) {
  const keys = [];
  for (let i = 0; i <= steps; i++) {
    const p = pose[name] || [0, 0, 0, 0];
    const d = i === steps ? 0 : (i % 2 ? amount : -amount);
    keys.push([from + ((to - from) * i) / steps, 'ease', { ...pose, [name]: [p[0] + d, p[1], p[2], p[3]] }]);
  }
  return keys;
}

// ---- GRUKK, the Goblin King -----------------------------------------------------------------------------------------
// Parts: body (mantle, arms, legs), head (horned skull helm + face), jaw (it drops open: the mouth behind it is dark,
// with fangs), weapon (the cleaver). Head pictures: 0 normal, 1 eyes shut, 2 RAGE (big burning eyes, heavy brow).
function grukk(art) {
  const B = art.body, pal = B.art.palette;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows);
  const jawG = cut(g, (y, x) => y >= 18 && y <= 19 && x >= 14 && x <= 27);
  const headG = cut(g, (y, x) => y <= 15 || (y === 16 && x >= 12 && x <= 28) || (y === 17 && x >= 14 && x <= 27));
  // Behind the jaw: the inside of the mouth (hidden until the jaw drops), with two lower fangs showing.
  paint(headG, 18, 15, '333333333333');
  paint(headG, 19, 15, '332333333233');
  // Behind the head and jaw the fur mantle goes on (seen when they move).
  paint(g, 16, 12, '77777777777777777');
  for (const y of [17, 18, 19]) paint(g, y, 14, '88888888888888');
  const shut = paint(copy(headG), 14, 16, '44      44'); // (a space = leave that pixel)
  const rage = copy(headG);
  paint(rage, 13, 15, '3333    3333'); // the brow comes down
  paint(rage, 14, 15, '6226    6226'); // eyes wide, burning
  paint(rage, 15, 16, '66      66');
  const W = art.weapon;
  const parts = {
    body: part(g, pal, ox, oy, [0, 0]),
    head: part(headG, pal, ox, oy, [0, oy + 17], [shut, rage]),
    jaw: part(jawG, pal, ox, oy, [0, oy + 18]),
    weapon: { ...W },
  };
  const SHUT = 1, RAGE = 2;
  const anims = {
    // Slow, heavy breathing: the jaw hangs a little on every breath out, the cleaver taps, and he blinks.
    idle: { length: 3200, keys: [
      [0, 'ease', REST],
      [800, 'ease', { head: [-1.5, 0, -1], jaw: [0, 0, -1], weapon: [4, 0, -0.6] }],
      [1600, 'ease', { head: [0, 0, 0], jaw: [0, 0, 0.8], weapon: [0, 0, 0] }],
      [2400, 'ease', { head: [1.5, 0, -1], jaw: [0, 0, -1], weapon: [5, 0, -0.6] }],
      [2600, 'ease', { head: [1.2, 0, -0.9, SHUT], jaw: [0, 0, -0.9], weapon: [4, 0, -0.5] }],
      [2740, 'ease', { head: [0.9, 0, -0.7], jaw: [0, 0, -0.7], weapon: [3, 0, -0.4] }],
      [3200, 'ease', REST],
    ] },
    // A stomping walk: the head rocks, the cleaver swings with each step.
    walk: { length: 560, keys: [
      [0, 'ease', { head: [3, 0, 0], jaw: [0, 0, 0.5], weapon: [-8, 0, 0] }],
      [140, 'ease', { Y: -1.5, head: [0, 0, -0.8], jaw: [0, 0, -0.8], weapon: [0, 0, -1] }],
      [280, 'ease', { head: [-3, 0, 0], jaw: [0, 0, 0.5], weapon: [8, 0, 0] }],
      [420, 'ease', { Y: -1.5, head: [0, 0, -0.8], jaw: [0, 0, -0.8], weapon: [0, 0, -1] }],
      [560, 'ease', { head: [3, 0, 0], jaw: [0, 0, 0.5], weapon: [-8, 0, 0] }],
    ] },
    // The cleaver goes up, his eyes flare, and it comes down with a snarl (the hit); it hangs low after.
    attack: { length: 620, hitAt: 220, keys: [
      [0, 'ease', REST],
      [110, 'linear', { head: [-3, 0, -1.5, RAGE], jaw: [0, 0, -1, 0], weapon: [-6, 1, -6] }],
      [220, 'ease', { Y: -1.5, head: [4, 0, 1, RAGE], jaw: [0, 0, 3.5], weapon: [98, 1.5, 1] }],
      [340, 'ease', { head: [3, 0, 1, RAGE], jaw: [0, 0, 3], weapon: [106, 1.5, 1.5] }],
      [620, 'back', REST],
    ] },
    // Hit: the head snaps back with the eyes shut, the jaw rattles.
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-7, -0.8, -1.5, SHUT], jaw: [-4, -0.6, 0.5], weapon: [-6, 0.5, 0] }],
      [170, 'ease', { head: [3, 0.3, 0.5, SHUT], jaw: [2, 0.3, 1.5], weapon: [4, 0, 0] }],
      [280, 'ease', REST],
    ] },
    // Stunned: the head lolls with the eyes shut, the jaw hangs open, the cleaver droops.
    stunned: { length: 1200, keys: [
      [0, 'ease', { head: [-8, -0.5, 1, SHUT], jaw: [-6, -0.5, 3], weapon: [30, 0, 1.5] }],
      [600, 'ease', { head: [8, 0.5, 1, SHUT], jaw: [6, 0.5, 3.5], weapon: [36, 0, 2] }],
      [1200, 'ease', { head: [-8, -0.5, 1, SHUT], jaw: [-6, -0.5, 3], weapon: [30, 0, 1.5] }],
    ] },
    // Dying: one last roar, then the head drops and the cleaver falls out of his hand.
    death: { length: 420, keys: [
      [0, 'ease', { head: [-6, 0, -2, RAGE], jaw: [0, 0, 3] }],
      [160, 'ease', { head: [-9, 0, -2.5, RAGE], jaw: [0, 0, 4.5], weapon: [20, 1, 0] }],
      [420, 'ease', { head: [10, 0, 4, SHUT], jaw: [4, 0, 6], weapon: [95, 4, 3] }],
    ] },
    // CLEAVER CHARGE (1.2 s warning): he rears up, eyes burning, the cleaver lifted higher and higher, shaking;
    // the jaw opens wider as it builds.
    windup_cleaver_charge: { length: 1200, keys: [
      [0, 'ease', REST],
      [250, 'ease', { head: [-4, 0, -1.5, RAGE], jaw: [0, 0, 0.5], weapon: [0, 1, -5] }],
      ...tremble(500, 1200, { head: [-7, 0, -2.5, RAGE], jaw: [0, 0, 3.5], weapon: [-4, 2, -10] }, 'weapon', 5),
    ] },
    // ...and the chop: everything comes down at once, held in a long roar, then he hauls the cleaver back.
    release_cleaver_charge: { length: 900, keys: [
      [0, 'linear', { head: [-7, 0, -2.5, RAGE], jaw: [0, 0, 3.5], weapon: [-4, 2, -10] }],
      [90, 'ease', { Y: -2, head: [6, 0, 2, RAGE], jaw: [0, 0, 5.5], weapon: [112, 2, 2] }],
      [450, 'ease', { head: [5, 0, 2, RAGE], jaw: [0, 0, 5], weapon: [116, 2, 2.5] }],
      [900, 'ease', REST],
    ] },
    // QUAKE JUMP (0.8 s, the scene lifts him into the air): cleaver over his head, roaring down at them.
    windup_quake_jump: { length: 800, keys: [
      [0, 'ease', REST],
      [200, 'ease', { head: [0, 0, 1.5, RAGE], jaw: [0, 0, 2], weapon: [0, 1, -4] }],
      ...tremble(450, 800, { head: [0, 0, 2.5, RAGE], jaw: [0, 0, 5], weapon: [-4, 2, -11] }, 'weapon', 4, 4),
    ] },
    // ...he lands at 120 ms: the head and cleaver slam down with him, bounce, and he rises slowly out of the crouch.
    release_quake_jump: { length: 1000, keys: [
      [0, 'linear', { head: [0, 0, 2.5, RAGE], jaw: [0, 0, 5], weapon: [-4, 2, -11] }],
      [120, 'ease', { head: [0, 0, 5, SHUT], jaw: [0, 0, 6], weapon: [104, 2, 3] }],
      [240, 'ease', { head: [0, 0, 1, RAGE], jaw: [0, 0, 4.5], weapon: [92, 2, 1] }],
      [360, 'ease', { head: [0, 0, 3, RAGE], jaw: [0, 0, 5], weapon: [100, 2, 2.5] }],
      [640, 'ease', { head: [-3, 0, 0, RAGE], jaw: [0, 0, 3], weapon: [60, 1, 1] }],
      [1000, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

const BOSSES = { grukk: ['GRUKK', grukk] };

const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BOSSES);
for (const id of ids) {
  const [name, make] = BOSSES[id];
  const { parts, anims } = make(art[name]);
  const def = data[id];
  def.parts = parts;
  def.height = Math.round(-Math.min(...Object.values(parts).map((p) => p.y - p.h / 2)));
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
