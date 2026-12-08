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
// Parts: body (mantle, belly, legs), head (horned skull helm + face), armL, armR (they hang from under the mantle and
// turn at the shoulder), weapon (the cleaver, held in the right hand: it follows that hand, see right()).
// The MOUTH and EYES are pixel pictures of the head, not parts (user: a separate jaw was 'a bit jarring'):
// 0 normal, 1 eyes shut, 2 RAGE (big burning eyes, heavy brow), 3 rage + snarl (mouth open), 4 rage + ROAR (mouth wide,
// tongue), 5 eyes shut + mouth open (hurt, stunned), 6 normal eyes + mouth open (a breath out).
function grukk(art) {
  const B = art.body, pal = B.art.palette;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows);
  const arm = (y, x, x0, x1) => y >= 24 && y <= 34 && x >= x0 && x <= x1 && '459'.includes(g[y][x]);
  const armLG = cut(g, (y, x) => arm(y, x, 3, 8));
  const armRG = cut(g, (y, x) => arm(y, x, 32, 38));
  // HEAVY ARMS (user: longer, with fists; then 'with hands like that his animation looks very girly'): thick brute
  // arms (8 wide), a leather wrist band and a big fist down at his knees. Drawn here over the cut-out arm pixels.
  ['.4555555', '44444444', '45995555', '45995555', '45995555', '45995555', '45995555', '45995555', '44555555', '.7888880', '.7000000', '45999554', '45959594', '45555554', '45555554', '.444444.'].forEach((t, k) => paint(armLG, 24 + k, 1, t.replace(/\./g, ' ')));
  ['44444444', '44444444', '55554444', '55554444', '55554444', '55554444', '55554444', '55554444', '55544444', '8800777.', '0007777.', '45554444', '45954544', '45554444', '45554444', '.444444.'].forEach((t, k) => paint(armRG, 24 + k, 32, t.replace(/\./g, ' ')));
  const headG = cut(g, (y, x) => y <= 15 || (y === 16 && x >= 12 && x <= 28) || (y >= 17 && y <= 19 && x >= 14 && x <= 27));
  // What was hidden: the fur mantle behind the head, the red cape behind the arms.
  paint(g, 16, 12, '77777777777777777');
  for (const y of [17, 18, 19]) paint(g, y, 14, '88888888888888');
  // THE CAPE IS RED (user: 'the cape was supposed to be red, and you made an incomplete extension of green on the
  // body'): his red cape hangs behind him from the shoulders to the floor, so it is what shows behind an arm that lifts
  // (purple lining on the left edge, the dark side on the right, like the bit of cape at his feet in the picked art).
  for (let y = 24; y <= 34; y++) { paint(g, y, 4, 'bcaaa'); paint(g, y, 32, 'aaddd7'); }
  const eyesShut = (h) => paint(h, 14, 16, '44      44'); // (a space = leave that pixel)
  const eyesRage = (h) => { paint(h, 13, 15, '3333    3333'); paint(h, 14, 15, '6226    6226'); return paint(h, 15, 16, '66      66'); };
  // ONE mouth (user: 'it opens his mouth and then there is a second open mouth with black insides, super confusing'):
  // the resting mouth is already top teeth over a dark line, so opening it = that SAME dark just gets taller and the
  // bottom teeth show (roar: taller still, with the tongue). Same colours as the resting mouth, no black hole below it.
  const snarl = (h) => { paint(h, 18, 14, '55777777777754'); paint(h, 19, 14, '55727277272754'); return paint(h, 20, 14, '44444444444444'); };
  const roar = (h) => { paint(h, 18, 14, '55777777777754'); paint(h, 19, 14, '55777666677754'); paint(h, 20, 14, '55727277272754'); return paint(h, 21, 14, '44444444444444'); };
  const SHUT = 1, RAGE = 2, SNARL = 3, ROAR = 4, OUCH = 5, BREATH = 6;
  const faces = [eyesShut(copy(headG)), eyesRage(copy(headG)), snarl(eyesRage(copy(headG))), roar(eyesRage(copy(headG))), snarl(eyesShut(copy(headG))), snarl(copy(headG))];
  // A SHORT HANDLE (user: 'make the handle short'): the picked cleaver with the middle of its handle taken out.
  const W0 = art.weapon, shortRows = [...W0.art.rows.slice(0, 18), W0.art.rows[24]];
  const W = { ...W0, h: shortRows.length, art: { ...W0.art, rows: shortRows } };
  const HAND = [15, -8], ARM = 13; // his right hand, and how far it hangs under the shoulder
  // THE CLEAVER LIES SIDEWAYS in his fist at rest (user: 'put the axe sideways instead of standing up'): the picked
  // picture is turned a quarter (blade pointing out to his side) and the end of the handle sits in the fist.
  const side = Array.from({ length: W.w }, (_, y) => Array.from({ length: W.h }, (_, x) => W.art.rows[W.h - 1 - x][y]).join(''));
  const SIDE = { ...W, w: W.h, h: W.w, art: { ...W.art, rows: side }, x: HAND[0] - 1 + W.h / 2, y: HAND[1] - 7 + W.w / 2, anchor: [1, 7] };
  const parts = {
    body: part(g, pal, ox, oy, [0, 0]),
    head: part(headG, pal, ox, oy, [0, oy + 17], faces),
    armL: part(armLG, pal, ox, oy, [ox + 5, oy + 24]),
    armR: part(armRG, pal, ox, oy, [ox + 36, oy + 24]),
    weapon: SIDE, // it turns in his hand
  };
  // The right arm turned `a` degrees (minus = lifted out and up) with the cleaver in its hand turned `w`.
  const right = (a, w = 0, lift = 0) => {
    const r = (a * Math.PI) / 180;
    return { armR: [a, 0, lift], weapon: [w, -ARM * Math.sin(r), ARM * Math.cos(r) - ARM + lift] };
  };
  // The same, for a pose where the cleaver is UP or swung (w counted from standing upright, blade up).
  const high = (a, w = 0, lift = 0) => right(a, w - 90, lift);
  // THE WIND-UP POSE. NO arms thrown up in the air (user: 'very girly', and a cleaver out of his hands 'looks like
  // magic'): he HUNCHES, head down and roaring, the cleaver hauled back over his right shoulder (it never leaves that
  // fist: right()), the other fist clenched low and held out from his body. Heavy, like a brute about to chop.
  const up = { Y: 1, head: [4, 0, 2.5, ROAR], armL: [30, 0, 0], ...high(-150, 24, -1) };
  const both = { Y: 1, head: [0, 0, 2, ROAR], armL: [34, 0, 0], ...high(-155, 12, -1) }; // the same, for the jump
  // HE FALLS OVER: the whole of him (not the dropped cleaver) tipped `deg` degrees around his feet, on top of `pose`.
  const fall = (deg, pose) => {
    const r = (deg * Math.PI) / 180, out = { ...pose };
    for (const [name, p] of Object.entries(parts)) {
      if (name === 'weapon') continue;
      const e = pose[name] || [0, 0, 0, 0];
      const ax = p.x - p.w / 2 + p.anchor[0], ay = p.y - p.h / 2 + p.anchor[1];
      const px = ax + (e[1] || 0), py = ay + (e[2] || 0);
      out[name] = [(e[0] || 0) + deg, px * Math.cos(r) - py * Math.sin(r) - ax, px * Math.sin(r) + py * Math.cos(r) - ay, e[3] || 0];
    }
    return out;
  };
  const anims = {
    // Slow, heavy breathing: his arms rise and sink with it, he breathes out through his teeth, and he blinks.
    idle: { length: 3200, keys: [
      [0, 'ease', REST],
      [800, 'ease', { head: [-1.5, 0, -1], armL: [4, 0, -0.8], ...right(-4, 3, -0.8) }],
      [1500, 'ease', { head: [0, 0, 0, BREATH], armL: [0, 0, 0], ...right(0, 0, 0) }],
      [1900, 'ease', { head: [0.5, 0, -0.3], armL: [1, 0, -0.2], ...right(-1, 1, -0.2) }],
      [2400, 'ease', { head: [1.5, 0, -1], armL: [4, 0, -0.8], ...right(-4, 4, -0.8) }],
      [2600, 'ease', { head: [1.2, 0, -0.9, SHUT], armL: [3.5, 0, -0.7], ...right(-3.5, 3.5, -0.7) }],
      [2740, 'ease', { head: [0.9, 0, -0.7], armL: [3, 0, -0.6], ...right(-3, 3, -0.6) }],
      [3200, 'ease', REST],
    ] },
    // A stomping walk: the head rocks and the arms swing against each other.
    walk: { length: 560, keys: [
      [0, 'ease', { head: [3, 0, 0], armL: [14, 0, 0], ...right(10, -6) }],
      [140, 'ease', { Y: -1.5, head: [0, 0, -0.8], armL: [0, 0, 0], ...right(0, 0) }],
      [280, 'ease', { head: [-3, 0, 0], armL: [-10, 0, 0], ...right(-14, 8) }],
      [420, 'ease', { Y: -1.5, head: [0, 0, -0.8], armL: [0, 0, 0], ...right(0, 0) }],
      [560, 'ease', { head: [3, 0, 0], armL: [14, 0, 0], ...right(10, -6) }],
    ] },
    // The arm whips the cleaver up, his eyes flare, and it comes down with a snarl (the hit); it hangs low after.
    attack: { length: 620, hitAt: 220, keys: [
      [0, 'ease', REST],
      [110, 'linear', { head: [-3, 0, -1.5, RAGE], armL: [14, 0, 0], ...high(-125, 10, -1) }],
      [220, 'ease', { Y: -1.5, head: [4, 0, 1, SNARL], armL: [-12, 0, 0.5], ...high(18, 96, 0.5) }],
      [340, 'ease', { head: [3, 0, 1, SNARL], armL: [-10, 0, 0.5], ...high(20, 104, 1) }],
      [620, 'back', REST],
    ] },
    // Hit: the head snaps back with the eyes shut, the arms jolt out.
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-7, -0.8, -1.5, OUCH], armL: [9, 0, -1], ...right(-9, 6, -1) }],
      [170, 'ease', { head: [3, 0.3, 0.5, OUCH], armL: [-4, 0, 0], ...right(4, -2) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the head lolls, eyes shut and mouth open, the arms hang and swing, the cleaver droops.
    stunned: { length: 1200, keys: [
      [0, 'ease', { head: [-8, -0.5, 1, OUCH], armL: [-6, 0, 1], ...right(-6, 30, 1) }],
      [600, 'ease', { head: [8, 0.5, 1, OUCH], armL: [8, 0, 1], ...right(8, 38, 1) }],
      [1200, 'ease', { head: [-8, -0.5, 1, OUCH], armL: [-6, 0, 1], ...right(-6, 30, 1) }],
    ] },
    // DEATH (user: 'should be longer'): the killing blow rocks him back; he sways; one last roar with both arms up,
    // shaking; then the arms fall, the cleaver drops out of his hand, his head sinks, and he FALLS OVER flat on his side (user).
    // (The scene's own white flash, squash and smoke come over the last 0.3 s.)
    death: { length: 2200, keys: [
      [0, 'ease', REST],
      [110, 'ease', { head: [-9, -0.8, -2, OUCH], armL: [12, 0, -1], ...right(-14, 10, -1) }],
      [380, 'ease', { head: [7, 0.5, 1.5, OUCH], armL: [-6, 0, 1], ...right(6, 24, 1) }],
      [560, 'ease', { head: [2, 0, 0.5, RAGE], armL: [10, 0, 0], ...right(-20, 10) }],
      [760, 'ease', { head: [-7, 0, -2.5, ROAR], armL: [28, 0, -1], ...high(-145, 2, -1) }],
      [860, 'ease', { head: [-5, 0.4, -2.2, ROAR], armL: [32, 0, -1], ...high(-150, 6, -1) }],
      [960, 'ease', { head: [-8, -0.4, -2.6, ROAR], armL: [26, 0, -1], ...high(-143, -2, -1) }],
      [1060, 'ease', { head: [-5, 0.4, -2.2, ROAR], armL: [32, 0, -1], ...high(-150, 6, -1) }],
      [1160, 'ease', { head: [-7, 0, -2.5, ROAR], armL: [26, 0, -1], ...high(-140, 4, -1) }],
      [1380, 'bounce', { head: [11, 0, 5, OUCH], armL: [-6, 0, 2.5], armR: [8, 0, 2.5], weapon: [6, 6, 5] }],
      [1500, 'linear', fall(-12, { Y: 0, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1600, 'linear', fall(-40, { Y: -5, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1700, 'linear', fall(-70, { Y: -11, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1780, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1860, 'ease', fall(-83, { Y: -17, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1950, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [2200, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, SHUT], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
    ] },
    // CLEAVER CHARGE (1.2 s warning): both arms go up, the cleaver high in his right hand, eyes burning; it is up
    // early and shakes there for the rest of the warning, so the tell is easy to see.
    windup_cleaver_charge: { length: 1200, keys: [
      [0, 'ease', REST],
      [200, 'ease', { head: [2, 0, 1.5, RAGE], armL: [16, 0, 0], ...high(-70, 6) }],
      ...tremble(450, 1200, up, 'weapon', 5, 8),
    ] },
    // ...and the chop: the cleaver arm comes down hard in front of him, the other fist with it; a long snarl, then back.
    release_cleaver_charge: { length: 900, keys: [
      [0, 'linear', up],
      [100, 'ease', { Y: -2, head: [3, 0, 3, ROAR], armL: [26, 0, 2], ...high(26, 112, 2) }],
      [450, 'ease', { head: [3, 0, 2.5, SNARL], armL: [22, 0, 2], ...high(24, 108, 2) }],
      [900, 'ease', REST],
    ] },
    // QUAKE JUMP (0.8 s, the scene lifts him into the air): both arms thrown up, the cleaver over his head, roaring.
    windup_quake_jump: { length: 800, keys: [
      [0, 'ease', REST],
      [260, 'ease', { head: [0, 0, 1, RAGE], armL: [18, 0, 0], ...high(-80, 4) }],
      ...tremble(480, 800, both, 'weapon', 4, 4),
    ] },
    // ...he lands at 120 ms: both arms and the cleaver slam down with him, bounce, and he rises out of the crouch.
    release_quake_jump: { length: 1000, keys: [
      [0, 'linear', both],
      [120, 'ease', { head: [0, 0, 5, ROAR], armL: [-14, 0, 3], ...high(22, 104, 3) }],
      [240, 'ease', { head: [0, 0, 1, ROAR], armL: [10, 0, 0], ...high(-10, 90, 0) }],
      [360, 'ease', { head: [0, 0, 3, SNARL], armL: [-10, 0, 2], ...high(18, 100, 2) }],
      [640, 'ease', { head: [-3, 0, 0, RAGE], armL: [0, 0, 0.5], ...high(8, 60, 0.5) }],
      [1000, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

// ---- THE BROOD MOTHER -----------------------------------------------------------------------------------------------
// Parts: abdomen (the big back, its markings can GLOW = picture 1), head (eyes + fangs are pixel pictures), three
// walking legs a side (legAL..legCR, hinged where they meet the body) and the two short front legs (pedL / pedR).
// Head pictures: 1 eyes shut, 2 red eyes, 3 red eyes + fangs spread open, 4 eyes shut + fangs open (hurt, dying).
// Leg poses are written once for both sides as [splay, x, y]: splay + = the foot swings OUT from her, - = curls IN.
function broodMother(art) {
  const B = art.body, pal = B.art.palette, W = B.w - 1;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows);
  const edge = (y) => (y <= 18 ? 18 : y <= 21 ? 19 : y <= 23 ? 20 : y === 24 ? 21 : y === 25 ? 20 : y === 26 ? 22 : 23);
  const isBody = (y, m) => y <= 27 && m >= edge(y);
  const isPed = (y, m) => y >= 33 && ((m >= 22 && m <= 24 && !(y === 33 && m === 24)) || (m === 25 && (y === 40 || y === 41)));
  const isHead = (y, m) => y >= 28 && m >= 23 && !isPed(y, m);
  const isA = (y, m) => y >= 12 && ((y <= 18 && m <= 17) || (y >= 19 && m < 11 - (y - 19) * 0.2));
  const isB = (y, m) => y >= 19 && !isA(y, m) && (y <= 25 ? !isBody(y, m) : m < 16.5 - (y - 27) * 0.15);
  const isC = (y, m) => y >= 26 && !isA(y, m) && !isB(y, m) && !isBody(y, m) && !isHead(y, m) && !isPed(y, m);
  const side = (test, left) => cut(g, (y, x) => (left ? x <= 32 : x > 32) && test(y, left ? x : W - x));
  const G = {};
  for (const [n, test] of [['ped', isPed], ['legA', isA], ['legB', isB], ['legC', isC]]) { G[n + 'L'] = side(test, true); G[n + 'R'] = side(test, false); }
  const headG = cut(g, (y, x) => isHead(y, Math.min(x, W - x)));
  // What was hidden: her back carries on a little behind the head (seen when the head dips).
  paint(g, 28, 27, '77222222277'); paint(g, 29, 28, '772222277'); paint(g, 30, 29, '7777777');
  const swap = (h, map) => h.map((r) => r.map((c) => map[c] || c));
  const open = (h) => {
    for (let y = 41; y <= 45; y++) paint(h, y, 26, '.............');
    paint(h, 41, 26, '09a0555550a90'); paint(h, 42, 26, 'a99a.444.a99a'); paint(h, 43, 26, '.a99a...a99a.'); paint(h, 44, 26, '..a9a...a9a..');
    return paint(h, 45, 26, '...a.....a...');
  };
  const SHUT = 1, RAGE = 2, OPEN = 3, OUCH = 4, GLOW = 1;
  const faces = [swap(copy(headG), { 8: '7' }), swap(copy(headG), { 8: '6' }), open(swap(copy(headG), { 8: '6' })), open(swap(copy(headG), { 8: '7' }))];
  const glow = copy(g);
  for (let y = 8; y <= 17; y++) glow[y] = glow[y].map((c) => ({ 4: '5', 5: '6', 6: '8' }[c] || c));
  const hip = { legA: [17, 17], legB: [19, 21], legC: [22, 28], ped: [23, 34] };
  const parts = {};
  for (const n of ['legA', 'legB', 'legC']) {
    parts[n + 'L'] = part(G[n + 'L'], pal, ox, oy, [ox + hip[n][0] + 0.5, oy + hip[n][1] + 0.5]);
    parts[n + 'R'] = part(G[n + 'R'], pal, ox, oy, [ox + W - hip[n][0] + 0.5, oy + hip[n][1] + 0.5]);
  }
  parts.abdomen = part(g, pal, ox, oy, [0, oy + 28], [glow]);
  parts.head = part(headG, pal, ox, oy, [0, oy + 28], faces);
  parts.pedL = part(G.pedL, pal, ox, oy, [ox + hip.ped[0] + 0.5, oy + hip.ped[1] + 0.5]);
  parts.pedR = part(G.pedR, pal, ox, oy, [ox + W - hip.ped[0] + 0.5, oy + hip.ped[1] + 0.5]);
  // A pose for both sides at once: { ab, head, A, B, C, ped } (+ AL / AR ... for one side only), Y = all of her.
  const P = (p) => {
    const out = { Y: p.Y || 0, abdomen: p.ab, head: p.head };
    for (const [k, n] of [['A', 'legA'], ['B', 'legB'], ['C', 'legC'], ['ped', 'ped']]) {
      const l = p[k + 'L'] || p[k] || [0, 0, 0], r = p[k + 'R'] || p[k] || [0, 0, 0];
      out[n + 'L'] = [l[0], l[1] || 0, l[2] || 0];
      out[n + 'R'] = [-r[0], -(r[1] || 0), r[2] || 0];
    }
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    return out;
  };
  const step = (a, b) => P({ ab: [a ? 1.5 : -1.5, 0, 0], AL: a, BL: b, CL: a, AR: b, BR: a, CR: b, pedL: [a[0] / 2, 0, a[2] / 2], pedR: [b[0] / 2, 0, b[2] / 2] });
  const UPLEG = [6, 0, -2.5], DOWNLEG = [-5, 0, 0];
  const eggs = P({ ab: [0, 0, -4, GLOW], head: [0, 0, 1, RAGE], A: [7], B: [6], C: [5], ped: [4] });
  const spit = P({ ab: [0, 0, -2, GLOW], head: [0, 0, -4, OPEN], A: [3], B: [3], C: [9, 0, -2], ped: [36, 0, -3] });
  const webs = P({ ab: [0, 0, -5, GLOW], head: [0, 0, 1, RAGE], A: [16, 0, -4], B: [12, 0, -2], C: [6], ped: [10] });
  const curled = (face) => P({ Y: 1, ab: [0, 0, 3], head: [0, 0, 3, face], A: [-30, 3, 1], B: [-34, 3, 1], C: [-36, 2, 1], ped: [-45, 1, 1] });
  const anims = {
    // She breathes: the back rises and sinks, the legs flex in turn, the front legs feel about, and she blinks.
    idle: { length: 2400, keys: [
      [0, 'ease', REST],
      [600, 'ease', P({ ab: [0, 0, -1.2], head: [0, 0, 0.5], A: [2, 0, -0.5], B: [-1.5], C: [1.5], ped: [4, 0, -0.5] })],
      [1200, 'ease', P({ ab: [0, 0, 0], head: [0, 0, 0], ped: [-3] })],
      [1500, 'ease', P({ ab: [0, 0, -0.6], head: [0, 0, 0.3, SHUT], A: [-1], B: [1.5], C: [-1], ped: [-1] })],
      [1620, 'ease', P({ ab: [0, 0, -0.8], head: [0, 0, 0.4], A: [-1.5], B: [2], C: [-1.5], ped: [2] })],
      [1800, 'ease', P({ ab: [0, 0, -1.2], head: [0, 0, 0.5], A: [-2], B: [2.5, 0, -0.5], C: [-1.5], ped: [5, 0, -0.5] })],
      [2400, 'ease', REST],
    ] },
    // A fast scuttle: the legs lift and swing in two alternating sets, the back waddles.
    walk: { length: 320, keys: [
      [0, 'ease', step(UPLEG, DOWNLEG)],
      [160, 'ease', step(DOWNLEG, UPLEG)],
      [320, 'ease', step(UPLEG, DOWNLEG)],
    ] },
    // The bite: she rears (head up, fangs wide, front legs spread) and drives the fangs down.
    attack: { length: 560, hitAt: 220, keys: [
      [0, 'ease', REST],
      [120, 'linear', P({ ab: [0, 0, 2], head: [0, 0, -3, OPEN], A: [4], B: [4], C: [10, 0, -2], ped: [32, 0, -3] })],
      [220, 'ease', P({ Y: 1, ab: [0, 0, -2], head: [0, 0, 3.5, RAGE], A: [-2], B: [-3], C: [-8, 0, 1], ped: [-18, 0, 3] })],
      [340, 'ease', P({ Y: 1, ab: [0, 0, -1.5], head: [0, 0, 3, RAGE], A: [-2], B: [-3], C: [-7, 0, 1], ped: [-16, 0, 3] })],
      [560, 'back', REST],
    ] },
    // Hit: every leg flinches in, the back jolts up, eyes shut.
    hurt: { length: 260, keys: [
      [0, 'ease', REST],
      [60, 'ease', P({ ab: [0, 0, -2.5], head: [0, 0, 1.5, SHUT], A: [-7], B: [-8], C: [-7], ped: [-12] })],
      [160, 'ease', P({ ab: [0, 0, 0.5], head: [0, 0, 0, SHUT], A: [3], B: [3], C: [2], ped: [4] })],
      [260, 'ease', REST],
    ] },
    // Stunned: sagged low, legs splayed and wobbling, eyes shut.
    stunned: { length: 1200, keys: [
      [0, 'ease', P({ Y: 2, ab: [-2, 0, 1], head: [4, 0, 1, SHUT], A: [9], B: [7], C: [9], ped: [12] })],
      [600, 'ease', P({ Y: 2, ab: [2, 0, 1], head: [-4, 0, 1, SHUT], A: [6], B: [10], C: [6], ped: [-4] })],
      [1200, 'ease', P({ Y: 2, ab: [-2, 0, 1], head: [4, 0, 1, SHUT], A: [9], B: [7], C: [9], ped: [12] })],
    ] },
    // DEATH: she recoils, rears up in a last shriek with her legs thrashing, then the legs CURL in under her like a
    // dead spider and she drops. (The scene's flash, squash and smoke come over the last 0.3 s.)
    death: { length: 2200, keys: [
      [0, 'ease', REST],
      [120, 'ease', P({ ab: [0, 0, -3], head: [0, 0, -2, OUCH], A: [10], B: [9], C: [10], ped: [20, 0, -2] })],
      [380, 'ease', P({ ab: [0, 0, 1], head: [0, 0, 1, OUCH], A: [-4], B: [-4], C: [-4], ped: [-8] })],
      [600, 'ease', P({ ab: [0, 0, 2], head: [0, 0, -4, OPEN], AL: [14, 0, -3], AR: [4], BL: [3], BR: [13, 0, -3], C: [14, 0, -3], ped: [40, 0, -4] })],
      [760, 'ease', P({ ab: [2, 0, 2], head: [0, 0, -4, OPEN], AL: [3], AR: [15, 0, -3], BL: [13, 0, -3], BR: [3], C: [9, 0, -2], ped: [30, 0, -3] })],
      [920, 'ease', P({ ab: [-2, 0, 2], head: [0, 0, -4, OPEN], AL: [14, 0, -3], AR: [4], BL: [3], BR: [13, 0, -3], C: [14, 0, -3], ped: [40, 0, -4] })],
      [1080, 'ease', P({ ab: [2, 0, 2], head: [0, 0, -4, OPEN], AL: [3], AR: [15, 0, -3], BL: [13, 0, -3], BR: [3], C: [9, 0, -2], ped: [30, 0, -3] })],
      [1300, 'ease', P({ Y: 1, ab: [0, 0, 1], head: [0, 0, 1, OUCH], A: [-10], B: [-12], C: [-14], ped: [-20] })],
      [1700, 'bounce', curled(OUCH)],
      [2200, 'ease', curled(SHUT)],
    ] },
    // LAY EGGS (0.6 s): her back swells up and shakes, markings glowing, legs braced wide...
    windup_lay_eggs: { length: 600, keys: [[0, 'ease', REST], ...tremble(250, 600, eggs, 'abdomen', 2.5, 6)] },
    // ...and it drops with a squelch as the egg sacs appear.
    release_lay_eggs: { length: 500, keys: [
      [0, 'linear', eggs],
      [100, 'ease', P({ Y: 1, ab: [0, 0, 3, GLOW], head: [0, 0, 1, RAGE], A: [-4], B: [-4], C: [-3] })],
      [260, 'ease', P({ ab: [0, 0, -1], head: [0, 0, 0] })],
      [500, 'ease', REST],
    ] },
    // WEB SPIT (0.8 s): she rears her head right back, fangs wide, front legs spread, and it shakes...
    windup_web_spit: { length: 800, keys: [[0, 'ease', REST], ...tremble(260, 800, spit, 'head', 3, 6)] },
    // ...then the head snaps forward as the web flies.
    release_web_spit: { length: 500, keys: [
      [0, 'linear', spit],
      [90, 'ease', P({ ab: [0, 0, -3], head: [0, 0, 4, OPEN], C: [-4], ped: [-10, 0, 2] })],
      [300, 'ease', P({ ab: [0, 0, -1], head: [0, 0, 2, RAGE], ped: [-4, 0, 1] })],
      [500, 'ease', REST],
    ] },
    // STICKY WEBS (0.8 s): she lifts her big outer legs high and wide, her back up and shaking...
    windup_sticky_webs: { length: 800, keys: [[0, 'ease', REST], ...tremble(280, 800, webs, 'abdomen', 2.5, 6)] },
    // ...and stamps them down, fangs open.
    release_sticky_webs: { length: 600, keys: [
      [0, 'linear', webs],
      [100, 'ease', P({ Y: 2, ab: [0, 0, 2, GLOW], head: [0, 0, 3, OPEN], A: [-6, 0, 2], B: [-5, 0, 2], C: [-4, 0, 1], ped: [-6] })],
      [300, 'ease', P({ Y: 1, ab: [0, 0, 1], head: [0, 0, 2, RAGE], A: [-3, 0, 1], B: [-3, 0, 1], C: [-2] })],
      [600, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

const BOSSES = { grukk: ['GRUKK', grukk], brood_mother: ['BROOD MOTHER', broodMother, (def) => { delete def.drawScale; def.bodyWidth = 42; }] };

const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BOSSES);
for (const id of ids) {
  const [name, make, after] = BOSSES[id];
  const { parts, anims } = make(art[name]);
  const def = data[id];
  if (after) after(def); // (the new picture is bigger: no `drawScale` any more)
  def.parts = parts;
  def.height = Math.round(-Math.min(...Object.values(parts).map((p) => p.y - p.h / 2)));
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
