// Builds the REGULAR ENEMIES for the game: the redrawn art (docs/proposals/art-redraw/enemies-shaded-parts.json) plus
// clips, written into src/data/enemies.json. usage: node scripts/art/enemy-anims.mjs [enemy id ...]  (none = all below)
// The LIGHT recipe (user, session 67): few parts, no face work; clips idle / walk / attack / hurt / stunned / death.
// The bosses' rules still hold (scripts/art/boss-anims.mjs): TOP-DOWN (nothing leans or lunges sideways), the REST pose
// is all zeros (the hurt flinch is ADDED on top of the running clip).
// A clip key is [time ms, ease, pose]; a pose: Y = the whole enemy shifts (pixels, -Y = up), per part: [angle, x, y, picture].
import fs from 'node:fs';
import { grid, cut, part, copy, paint, build, REST } from './anim-kit.mjs';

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

// ---- cutting a ONE-piece picture ------------------------------------------------------------------------------------
// The redrawn art is one `body` picture per enemy. open() gives its grid, palette and where its top-left is (ox, oy);
// the feet stand on y = 0, the middle is x = 0.
const open = (art) => { const B = art.body; return { g: grid(B.art.rows), pal: B.art.palette, ox: B.x - B.w / 2, oy: B.y - B.h / 2, H: B.h }; };

// ---- BAT ------------------------------------------------------------------------------------------------------------
// Parts: wingL, wingR (hinged at the shoulder, drawn behind the body), body. It flaps all the time.
function bat(art, def) {
  const { g, pal, ox, oy, H } = open(art);
  const wl = cut(g, (y, x) => x < 7), wr = cut(g, (y, x) => x > 15);
  const parts = { wingL: part(wl, pal, ox, oy, [ox + 7, oy + 5]), wingR: part(wr, pal, ox, oy, [ox + 16, oy + 5]), body: part(g, pal, ox, oy, [0, oy + 6]) };
  // wings `a` degrees UP (minus = down), the body `Y` pixels off its spot and turned `turn` degrees
  const f = (a, Y = 0, turn = 0) => ({ Y, wingL: [a, 0, 0], wingR: [-a, 0, 0], body: [turn, 0, 0] });
  const drop = (def.hover || 30) - 4; // how far it falls to the floor
  const anims = {
    // The body bobs up as the wings push down.
    idle: { length: 400, keys: [[0, 'ease', f(26, 1)], [200, 'ease', f(-26, -1)], [400, 'ease', f(26, 1)]] },
    walk: { length: 280, keys: [[0, 'ease', f(32, 1)], [140, 'ease', f(-32, -1.5)], [280, 'ease', f(32, 1)]] },
    // Wings thrown up as it rises, then it dives onto its target.
    attack: { length: 420, hitAt: 260, keys: [[0, 'ease', f(0)], [130, 'easeOut', f(42, -3)], [260, 'easeIn', f(-36, 2)], [420, 'ease', f(0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', f(-30, -1.5, -8)], [240, 'ease', REST]] },
    // Dizzy: wings hanging, swaying.
    stunned: { length: 800, keys: [[0, 'ease', f(-36, 1, 6)], [400, 'ease', f(-28, 1.5, -6)], [800, 'ease', f(-36, 1, 6)]] },
    // The wings go limp over its head and it drops to the floor like a stone.
    death: { length: 620, keys: [[0, 'ease', f(40, 0)], [140, 'easeOut', f(58, -2, -10)], [480, 'easeIn', f(62, drop, 30)], [540, 'ease', f(-10, drop - 1.5, 80)], [620, 'ease', f(-22, drop, 90)]] },
  };
  return { parts, anims, height: H };
}

// ---- CAVE RAT -------------------------------------------------------------------------------------------------------
// Parts: tail (hinged at the rump), body. Body pictures: 1 = the feet a step on (the run), 2 = on its back (dead).
// The head is on the right: a MINUS body angle lifts its nose.
function rat(art) {
  const { g, pal, ox, oy, H } = open(art);
  const tail = cut(g, (y, x) => x <= 2 || (x === 3 && y >= 6));
  const step = copy(g); step[9] = [...'...00.00...00.00....'];
  const back = copy(g).reverse();
  const parts = { tail: part(tail, pal, ox, oy, [ox + 3.5, oy + 7]), body: part(g, pal, ox, oy, [0, 0], [step, back]) };
  // body [angle, lift, picture], tail angle (plus = up)
  const r = (turn, tailUp, Y = 0, picture = 0) => ({ Y, body: [turn, 0, 0, picture], tail: [tailUp, 0, 0] });
  const anims = {
    // The tail sways; now and then it lifts its nose and sniffs.
    idle: { length: 1800, keys: [[0, 'ease', r(0, 0)], [400, 'ease', r(0, 10)], [800, 'ease', r(0, -6)], [1000, 'ease', r(-5, 6)], [1100, 'ease', r(-3, 6)], [1200, 'ease', r(-5, 6)], [1450, 'ease', r(0, 0)], [1800, 'ease', r(0, 0)]] },
    // A quick scurry: little hops, the feet swapping.
    walk: { length: 220, keys: [[0, 'ease', r(0, 12)], [55, 'ease', r(-3, 16, -1, 1)], [110, 'ease', r(0, 12, 0, 1)], [165, 'ease', r(3, 8, -1)], [220, 'ease', r(0, 12)]] },
    // It rears its head back and snaps down in a bite.
    attack: { length: 380, hitAt: 230, keys: [[0, 'ease', r(0, 0)], [120, 'easeOut', r(-11, -10, -1)], [230, 'easeIn', r(7, 25, 0.5)], [380, 'ease', r(0, 0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', r(-6, 30, -1.5)], [220, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', r(4, -20)], [450, 'ease', r(-4, -26)], [900, 'ease', r(4, -20)]] },
    // It is thrown up, lands on its back with its feet in the air, one last bounce.
    death: { length: 560, keys: [[0, 'ease', r(-8, 30, -1)], [160, 'easeOut', r(-25, 20, -5)], [300, 'easeIn', r(0, -30, 0, 2)], [370, 'easeOut', r(0, -30, -1.5, 2)], [440, 'easeIn', r(0, -35, 0, 2)], [560, 'ease', r(0, -35, 0, 2)]] },
  };
  return { parts, anims, height: H };
}

// ---- LEGS THAT STAY ON (spiders) ------------------------------------------------------------------------------------
// Cuts the legs of a symmetric crawler out of its grid `g` and returns { parts, s }. `legOf(y, x)` = which leg (0..)
// a pixel belongs to, or -1; `roots` per leg, written for the LEFT side (the right is its mirror): `under` = hidden
// root pixels [row, first col, last col] drawn on under the body, `hinge` [x, y] = where it turns.
// s(l, r, by) is the pose: l / r = degrees the left / right leg tips go UP (one number, or one per leg top to
// bottom); by = the body's shift, which EVERY leg follows (user: legs must never come off).
function legged(g, pal, ox, oy, roots, legOf) {
  const W = g[0].length, parts = {};
  for (const side of ['L', 'R']) {
    const mx = (x) => (side === 'L' ? x : W - 1 - x);
    roots.forEach((root, i) => {
      const leg = cut(g, (y, x) => (side === 'L') === (x < W / 2) && legOf(y, x) === i);
      for (const [y, x0, x1] of root.under) for (let x = x0; x <= x1; x++) leg[y][mx(x)] = '0';
      parts[`leg${side}${i + 1}`] = part(leg, pal, ox, oy, [ox + (side === 'L' ? root.hinge[0] : W - root.hinge[0]), oy + root.hinge[1]]);
    });
  }
  parts.body = part(g, pal, ox, oy, [0, 0]);
  const all = (v) => (Array.isArray(v) ? v : roots.map(() => v));
  const s = (l, r, by = 0) => {
    const pose = { body: [0, 0, by] };
    all(l).forEach((a, i) => { pose[`legL${i + 1}`] = [a, 0, by]; });
    all(r).forEach((a, i) => { pose[`legR${i + 1}`] = [-a, 0, by]; });
    return pose;
  };
  return { parts, s };
}
// Tips the WHOLE enemy `deg` degrees around its feet (falling over), on top of `pose`.
const tip = (parts) => (deg, pose = {}) => {
  const r = (deg * Math.PI) / 180, out = { ...pose };
  for (const [name, p] of Object.entries(parts)) {
    const ax = p.x - p.w / 2 + p.anchor[0], ay = p.y - p.h / 2 + p.anchor[1], e = pose[name] || [0, 0, 0, 0];
    out[name] = [(e[0] || 0) + deg, (e[1] || 0) + ax * Math.cos(r) - ay * Math.sin(r) - ax, (e[2] || 0) + ax * Math.sin(r) + ay * Math.cos(r) - ay, e[3] || 0];
  }
  return out;
};
// A clip whose picture flickers all the time: a key every `ms`, pose(q 0..1, 0 / 1 in turn).
const flicker = (length, ms, pose) => Array.from({ length: Math.round(length / ms) + 1 }, (_, i) => [i * ms, 'ease', pose((i * ms) / length, i % 2)]);

// ---- GIANT SPIDER ---------------------------------------------------------------------------------------------------
// Parts: EIGHT legs (legL1..4, legR1..4, top to bottom), each hinged at its own root, then the body on top.
// User (the first build had each side's four legs as ONE piece on one hip): 'how the spider detach his legs seems
// janky and puppety, extend its leg so it stay connected all the time'. So every leg is drawn on INTO the body
// (3 pixels hidden under it), turns around that hidden root, and always shifts with the body.
function spider(art) {
  const { g, pal, ox, oy, H } = open(art);
  const W = g[0].length;
  const isLeg = (y, x) => y >= 4 && (x <= (y <= 10 ? 6 : y <= 14 ? 9 : 10) || x >= (y <= 10 ? 20 : y <= 14 ? 17 : 16));
  // the legs run down and out on a slant, so x + y (mirrored on the right) says which leg a pixel belongs to
  const which = (y, x) => { const d = Math.min(x, W - 1 - x) + y; return d <= 12 ? 0 : d <= 17 ? 1 : d <= 22 ? 2 : 3; };
  // per leg (left side; the right is its mirror): the hidden root pixels [row, first col, last col] and the hinge [x, y]
  const ROOTS = [
    { under: [[4, 7, 9], [5, 7, 9]], hinge: [8, 5] },
    { under: [[7, 7, 9], [8, 7, 9]], hinge: [8, 8.5] },
    { under: [[10, 9, 11], [11, 10, 12]], hinge: [10.5, 11.5] },
    { under: [[14, 10, 12], [15, 11, 12]], hinge: [11.5, 15] },
  ];
  const { parts, s } = legged(g, pal, ox, oy, ROOTS, (y, x) => (isLeg(y, x) ? which(y, x) : -1));
  const stepA = [7, -5, 7, -5], stepB = [-5, 7, -5, 7];
  const anims = {
    // It flexes on its legs; a leg twitches now and then.
    idle: { length: 1400, keys: [[0, 'ease', s(0, 0)], [250, 'ease', s([6, 0, 0, 0], 0, 0.2)], [350, 'ease', s(-1, -1, 0.3)], [700, 'ease', s(-3, -3, 0.7)], [1050, 'ease', s(-1, [0, 6, 0, 0], 0.4)], [1150, 'ease', s(-1, -1, 0.3)], [1400, 'ease', s(0, 0)]] },
    // A fast scuttle: every other leg steps, the two sides out of step.
    walk: { length: 200, keys: [[0, 'ease', s(stepA, stepB)], [100, 'ease', s(stepB, stepA, -0.5)], [200, 'ease', s(stepA, stepB)]] },
    // It rears up, front legs high, and comes down with a bite.
    attack: { length: 400, hitAt: 250, keys: [[0, 'ease', s(0, 0)], [130, 'easeOut', s([-10, -8, 16, 22], [-10, -8, 16, 22], -3)], [250, 'easeIn', s([4, 4, -6, -8], [4, 4, -6, -8], 1.5)], [400, 'ease', s(0, 0)]] },
    hurt: { length: 230, keys: [[0, 'ease', REST], [60, 'ease', s(9, 9, 1.5)], [230, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', s(-8, -8, 1)], [450, 'ease', s([-14, -8, -14, -8], [-8, -14, -8, -14], 1.5)], [900, 'ease', s(-8, -8, 1)]] },
    // It jerks up, drops, and its legs curl in under it.
    death: { length: 650, keys: [[0, 'ease', s(12, 12, -2)], [200, 'ease', s(-10, -10, 1)], [450, 'ease', s([-40, -30, -18, -6], [-40, -30, -18, -6], 3)], [650, 'ease', s([-40, -30, -18, -6], [-40, -30, -18, -6], 3)]] },
  };
  return { parts, anims, height: H };
}

// ---- WISPS (Frost Wisp, Shade Wisp) -----------------------------------------------------------------------------------
// A flame is ONE part like a blob: its flicker is pixel pictures. 0 rest, 1 / 2 the tip blown left / right (and the
// tail, if it has one, the other way), 3 flared tall, 4 shrunk, 5 ember, 6 spark. They are SHOOTERS: the attack clip
// starts with the flare. opt: tip = how many top rows blow, tail = first row of the tail (or none), grow = the two
// rows doubled when it flares, shrink = the two rows dropped when it shrinks, ember / spark = the last pictures.
function wisp(art, opt) {
  const R = art.body.art.rows;
  const push = (r, d) => (d < 0 ? r.slice(1) + '.' : '.' + r.slice(0, -1));
  const blow = (d) => R.map((r, y) => (y < opt.tip ? push(r, d) : opt.tail && y >= opt.tail ? push(r, -d) : r));
  const tall = R.flatMap((r, y) => (opt.grow.includes(y) ? [r, r] : [r]));
  const small = R.filter((r, y) => !opt.shrink.includes(y));
  const parts = { body: blobPart(art.body.art.palette, [R, blow(-1), blow(1), tall, small, opt.ember, opt.spark]) };
  const b = (picture, Y = 0, x = 0) => ({ Y, body: [0, x, 0, picture] });
  const anims = {
    // It flickers and floats up and down.
    idle: { length: 840, keys: [[0, 'ease', b(0, 0)], [140, 'ease', b(1, -0.7)], [280, 'ease', b(0, -1)], [420, 'ease', b(2, -0.7)], [560, 'ease', b(0, 0)], [700, 'ease', b(1, 0.3)], [840, 'ease', b(0, 0)]] },
    walk: { length: 400, keys: [[0, 'ease', b(1, 0)], [100, 'ease', b(0, -1)], [200, 'ease', b(2, 0)], [300, 'ease', b(0, -1)], [400, 'ease', b(1, 0)]] },
    // It flares up tall as the shot leaves it, then sinks small and burns back up.
    attack: { length: 420, keys: [[0, 'ease', b(3, -2)], [130, 'ease', b(3, -1)], [220, 'ease', b(4, 1)], [330, 'ease', b(0, 0)], [420, 'ease', b(0, 0)]] },
    // A hit nearly blows it out: small and shaking.
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', b(4, 0, 1.5)], [110, 'ease', b(4, 0, -1.5)], [220, 'ease', REST]] },
    stunned: { length: 700, keys: [[0, 'ease', b(4, 1, 0.5)], [350, 'ease', b(4, 0.5, -0.5)], [700, 'ease', b(4, 1, 0.5)]] },
    // One last flare, then it burns down to an ember and a spark.
    death: { length: 520, keys: [[0, 'ease', b(3, -1)], [120, 'ease', b(4)], [260, 'ease', b(5)], [400, 'ease', b(6)], [520, 'ease', b(6)]] },
  };
  return { parts, anims, height: R.length };
}
const frostWisp = (art) => wisp(art, { tip: 4, grow: [5, 8], shrink: [1, 6], ember: ['...00...', '..0230..', '.024410.', '.024110.', '..0110..', '...00...'], spark: ['.00.', '0230', '.00.'] });
const shadeWisp = (art) => wisp(art, { tip: 4, tail: 14, grow: [6, 9], shrink: [1, 12], ember: ['...00...', '..0130..', '.011110.', '.011110.', '..0110..', '...00...'], spark: ['.00.', '0130', '.00.'] });

// ---- MUSHROOMS (Puffshroom, Mushling) -------------------------------------------------------------------------------
// Parts: body (the stem, drawn on up under the cap so a lifted cap shows stem, not a hole; picture 1 = its foot only),
// head (the CAP, hinged where it sits on the stem). opt: rim = the row where cap and stem meet (its outline pixels
// are the cap's), stem = [first row, col, plain stem pixels] painted under the cap (PLAIN: the first try copied the
// Puffshroom's eyes twice), foot = first row of the stump picture, k = how big its moves are.
function shroom(art, opt) {
  const { g, pal, ox, oy, H } = open(art);
  const cap = cut(g, (y, x) => y < opt.rim || (y === opt.rim && g[y][x] === '0'));
  for (let y = opt.stem[0]; y < opt.rim; y++) paint(g, y, opt.stem[1], opt.stem[2]);
  [...opt.stem[2]].forEach((c, i) => { if (g[opt.rim][opt.stem[1] + i] === '.') g[opt.rim][opt.stem[1] + i] = c; }); // the rim row keeps its own pixels (the Mushling's eyes)
  const stump = copy(g).map((r, y) => (y < opt.foot ? r.map(() => '.') : r));
  const parts = { body: part(g, pal, ox, oy, [0, 0], [stump]), head: part(cap, pal, ox, oy, [0, oy + opt.rim + 1]) };
  const k = opt.k;
  const m = (turn, capY, Y = 0, stem = 0) => ({ Y: Y * k, head: [turn, 0, capY * k], body: [0, 0, 0, stem] });
  const anims = {
    // The cap sinks and rises as it breathes, rocking a little.
    idle: { length: 1400, keys: [[0, 'ease', m(0, 0)], [350, 'ease', m(2, 0.5)], [700, 'ease', m(0, 1)], [1050, 'ease', m(-2, 0.5)], [1400, 'ease', m(0, 0)]] },
    // A waddle: small hops, the cap flopping after it.
    walk: { length: 360, keys: [[0, 'ease', m(0, 0.5)], [90, 'ease', m(4, -0.5, -1.5)], [180, 'ease', m(0, 1)], [270, 'ease', m(-4, -0.5, -1.5)], [360, 'ease', m(0, 0.5)]] },
    // It lifts its cap and brings it down like a hammer.
    attack: { length: 460, hitAt: 290, keys: [[0, 'ease', m(0, 0)], [160, 'easeOut', m(0, -3, -1)], [290, 'easeIn', m(0, 2, 0.5)], [460, 'ease', m(0, 0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(9, -2)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', m(7, 0.5)], [500, 'ease', m(-7, 0.5)], [1000, 'ease', m(7, 0.5)]] },
    // The cap swells up, then the whole thing sags: the cap sinks down over the stem.
    death: { length: 620, keys: [[0, 'ease', m(0, -1)], [160, 'easeOut', m(0, -4)], [340, 'easeIn', m(6, 5, 0, 1)], [440, 'ease', m(8, 6, 0, 1)], [620, 'ease', m(8, 6, 0, 1)]] },
  };
  return { parts, anims, height: H };
}
const puffshroom = (art) => shroom(art, { rim: 9, stem: [6, 6, '6744444456'], foot: 12, k: 1 });
const mushling = (art) => shroom(art, { rim: 6, stem: [4, 3, '544445'], foot: 9, k: 0.6 });

// ---- SPIDERLING -----------------------------------------------------------------------------------------------------
// The Giant Spider's recipe, small: SIX legs (legL1..3, legR1..3) rooted under the body.
function spiderling(art) {
  const { g, pal, ox, oy, H } = open(art);
  const W = g[0].length;
  const legOf = (y, x) => { const m = Math.min(x, W - 1 - x); return m <= 3 && y >= 5 && y <= 8 ? 0 : m <= 3 && y >= 9 && y <= 11 ? 1 : y >= 11 && m <= 5 ? 2 : -1; };
  const { parts, s } = legged(g, pal, ox, oy, [
    { under: [[4, 4, 5]], hinge: [4.5, 4.5] },
    { under: [[8, 4, 5]], hinge: [4.5, 8.5] },
    { under: [[10, 6, 7]], hinge: [6.5, 10.5] },
  ], legOf);
  const stepA = [9, -7, 9], stepB = [-7, 9, -7];
  const anims = {
    idle: { length: 1000, keys: [[0, 'ease', s(0, 0)], [200, 'ease', s([7, 0, 0], 0)], [300, 'ease', s(0, 0, 0.3)], [600, 'ease', s(-3, -3, 0.5)], [1000, 'ease', s(0, 0)]] },
    walk: { length: 160, keys: [[0, 'ease', s(stepA, stepB)], [80, 'ease', s(stepB, stepA, -0.5)], [160, 'ease', s(stepA, stepB)]] },
    // A little hop onto its target.
    attack: { length: 320, hitAt: 200, keys: [[0, 'ease', s(0, 0)], [100, 'easeOut', s([-8, 10, 18], [-8, 10, 18], -3)], [200, 'easeIn', s(4, 4, 1)], [320, 'ease', s(0, 0)]] },
    hurt: { length: 200, keys: [[0, 'ease', REST], [50, 'ease', s(10, 10, 1)], [200, 'ease', REST]] },
    stunned: { length: 800, keys: [[0, 'ease', s(-8, -8, 0.5)], [400, 'ease', s([-14, -8, -14], [-8, -14, -8], 1)], [800, 'ease', s(-8, -8, 0.5)]] },
    death: { length: 480, keys: [[0, 'ease', s(12, 12, -2)], [160, 'ease', s(-10, -10, 0.5)], [340, 'ease', s([-38, -26, -10], [-38, -26, -10], 1.5)], [480, 'ease', s([-38, -26, -10], [-38, -26, -10], 1.5)]] },
  };
  return { parts, anims, height: H };
}

// ---- FIRE IMP -------------------------------------------------------------------------------------------------------
// Parts: body, head (horns + face, hinged at the neck; the body is drawn on up under it), flame (the fire in its
// hand: picture 1 = flickered, 2 = gone out). It is a SHOOTER: the attack clip starts as the fire leaves.
function fireImp(art) {
  const { g, pal, ox, oy, H } = open(art);
  const flameG = cut(g, (y, x) => x >= 11 && y >= 8 && ('456'.includes(g[y][x]) || (x === 13 && y === 11)));
  const headG = cut(g, (y) => y <= 8);
  for (const y of [7, 8]) paint(g, y, 2, '01111110');
  const flick = copy(flameG); flick[8][13] = '.'; flick[8][12] = '4'; flick[7][14] = '4'; flick[9][12] = '5'; flick[9][13] = '6';
  const out = flameG.map((r) => r.map(() => '.')); out[9][13] = '4'; out[11][13] = '1';
  const parts = {
    body: part(g, pal, ox, oy, [0, 0]),
    head: part(headG, pal, ox, oy, [ox + 5.5, oy + 9]),
    flame: part(flameG, pal, ox, oy, [ox + 13.5, oy + 12], [flick, out]),
  };
  // head [turn, lift], flame [turn, lift, picture]
  const m = (Y, ht, hy, ft, fy, f = 0) => ({ Y, head: [ht, 0, hy], flame: [ft, 0, fy, f] });
  const fall = tip(parts);
  const anims = {
    // It bounces on the spot, the fire dancing in its hand.
    idle: { length: 880, keys: flicker(880, 110, (q, f) => { const b = Math.sin(q * Math.PI * 2); return m(-0.5 + 0.5 * b, 0, -0.4 * b, 5 * b, -0.6 * b, f); }) },
    walk: { length: 320, keys: flicker(320, 80, (q, f) => { const b = Math.sin(q * Math.PI * 2); return m(-1.5 * Math.abs(b), 3 * b, 0, -8 * b, -1 - Math.abs(b), f); }) },
    // The hand is already thrown up as the fireball leaves; it comes back down.
    attack: { length: 400, keys: [[0, 'ease', m(-1, -7, -1, -15, -4, 1)], [110, 'ease', m(0, 3, 0.5, 6, 0, 0)], [220, 'ease', m(0, 0, 0, 0, 0, 1)], [400, 'ease', m(0, 0, 0, 0, 0, 0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(0, -9, -1, 14, -1, 1)], [240, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', m(0, 7, 0.5, 6, 1, 0)], [450, 'ease', m(0, -7, 0.5, 6, 1.5, 1)], [900, 'ease', m(0, 7, 0.5, 6, 1, 0)]] },
    // Its fire goes out, and it falls over on its back (lifted a little: it turns around its feet, so half of it
    // would sink into the floor).
    death: { length: 640, keys: [[0, 'ease', m(0, -10, -1, 10, -2, 1)], [160, 'ease', m(-1, -12, -1, 0, 0, 2)], [460, 'easeIn', fall(-80, m(-6, -6, 0, 0, 0, 2))], [530, 'ease', fall(-84, m(-7, 0, 0, 0, 0, 2))], [640, 'ease', fall(-88, m(-6, 0, 0, 0, 0, 2))]] },
  };
  return { parts, anims, height: H };
}

// ---- ARMORED BEETLE -------------------------------------------------------------------------------------------------
// Parts: head (the horned head on the right, hinged at the neck, drawn BEHIND the shell and on under it), body (shell
// + legs; picture 1 = the feet a step on, 2 = no legs: lying flat). A MINUS head angle lifts the horn.
function beetle(art) {
  const { g, pal, ox, oy, H } = open(art);
  const headG = cut(g, (y, x) => (y <= 4 ? x >= 15 : x >= 17) && !(y === 12 && x === 16));
  for (const y of [6, 7, 8, 9]) for (const x of [14, 15, 16]) headG[y][x] = '3'; // the hidden neck
  const step = copy(g); step[13] = [...'....88...88...88..........'];
  const flat = copy(g).map((r, y) => (y >= 12 ? r.map(() => '.') : r));
  const parts = { head: part(headG, pal, ox, oy, [ox + 17, oy + 8]), body: part(g, pal, ox, oy, [0, 0], [step, flat]) };
  // head turn, body shift (the head follows it), body picture
  const m = (turn, by = 0, picture = 0) => ({ head: [turn, 0, by], body: [0, 0, by, picture] });
  const anims = {
    // Heavy and slow: the horn nods.
    idle: { length: 1800, keys: [[0, 'ease', m(0)], [600, 'ease', m(-4)], [1200, 'ease', m(3)], [1800, 'ease', m(0)]] },
    walk: { length: 360, keys: [[0, 'ease', m(2, 0, 0)], [90, 'ease', m(-2, -0.5, 1)], [180, 'ease', m(2, 0, 1)], [270, 'ease', m(-2, -0.5, 0)], [360, 'ease', m(2, 0, 0)]] },
    // The horn swings up high and chops down.
    attack: { length: 520, hitAt: 330, keys: [[0, 'ease', m(0)], [190, 'easeOut', m(-24, -1)], [330, 'easeIn', m(16, 0.5)], [520, 'ease', m(0)]] },
    // It ducks into its shell.
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(10, 1)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', m(12)], [500, 'ease', m(7, 0.5)], [1000, 'ease', m(12)]] },
    // The horn is thrown up, then its legs give way and it drops flat, the horn sinking.
    death: { length: 680, keys: [[0, 'ease', m(-18, -1)], [220, 'ease', m(-22, -1.5)], [400, 'easeIn', m(8, 2, 2)], [470, 'ease', m(14, 1.5, 2)], [560, 'ease', m(18, 2, 2)], [680, 'ease', m(18, 2, 2)]] },
  };
  return { parts, anims, height: H };
}

// ---- STORM SPRITE ---------------------------------------------------------------------------------------------------
// ONE part like the wisp: pictures 0 rest, 1 its sparks flash white, 2 extra sparks jump round it, 3 both (ZAP),
// 4 a small puff, 5 a spark. A SHOOTER: the attack clip starts with the zap.
function stormSprite(art) {
  const R = art.body.art.rows;
  const white = (rows) => rows.map((r) => r.replaceAll('5', '4'));
  const more = grid(R);
  for (const [y, x, c] of [[0, 3, '5'], [1, 2, '4'], [1, 4, '5'], [7, 0, '5'], [8, 1, '4'], [6, 17, '5'], [13, 15, '5'], [14, 14, '4'], [14, 16, '5'], [0, 10, '5']]) more[y][x] = c;
  const extra = more.map((r) => r.join(''));
  const puff = ['..0000..', '.023310.', '02344110', '.013110.', '..0000..'];
  const spark = ['.00.', '0450', '.00.'];
  const parts = { body: blobPart(art.body.art.palette, [R, white(R), extra, white(extra), puff, spark]) };
  const b = (picture, Y = 0, x = 0, turn = 0) => ({ Y, body: [turn, x, 0, picture] });
  const anims = {
    // It bobs and crackles.
    idle: { length: 800, keys: flicker(800, 100, (q, f) => b([0, 1, 0, 2][Math.round(q * 8) % 4], -Math.sin(q * Math.PI * 2))) },
    walk: { length: 400, keys: flicker(400, 80, (q, f) => b(f ? 2 : 0, -Math.sin(q * Math.PI * 2))) },
    attack: { length: 400, keys: [[0, 'ease', b(3, -1.5)], [70, 'ease', b(2, -1, 1)], [140, 'ease', b(3, -0.5, -1)], [220, 'ease', b(1)], [400, 'ease', b(0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', b(1, 0, 1.5)], [110, 'ease', b(0, 0, -1.5)], [220, 'ease', REST]] },
    // Its charge is gone: it hangs low and sways.
    stunned: { length: 900, keys: [[0, 'ease', b(0, 2, 0, 8)], [450, 'ease', b(0, 2.5, 0, -8)], [900, 'ease', b(0, 2, 0, 8)]] },
    // One last crackle, then it pops into a puff and a spark.
    death: { length: 480, keys: [[0, 'ease', b(3, -1)], [90, 'ease', b(2, 0, 1)], [180, 'ease', b(3, 0, -1)], [270, 'ease', b(4)], [380, 'ease', b(5)], [480, 'ease', b(5)]] },
  };
  return { parts, anims, height: R.length };
}

// ---- GHOSTS (Ghost, Banshee) ----------------------------------------------------------------------------------------
// ONE part: pictures 0 rest, 1 / 2 the hem waved left / right, 3 mouth wide, 4 a last wisp.
// opt: hem = first row of the hem, mouth = [rows, cols, colour] of the wide mouth, wisp = the last picture,
// shooter = its attack clip starts as the shot leaves (the Banshee), wail = an ability id that gets a wind-up
// (mouth wide, rising, shaking) and a release.
function spook(art, opt) {
  const R = art.body.art.rows;
  const wave = (d) => R.map((r, y) => (y < opt.hem ? r : d < 0 ? r.slice(1) + '.' : '.' + r.slice(0, -1)));
  const howl = grid(R); for (const y of opt.mouth[0]) for (const x of opt.mouth[1]) howl[y][x] = opt.mouth[2];
  const parts = { body: blobPart(art.body.art.palette, [R, wave(-1), wave(1), howl.map((r) => r.join('')), opt.wisp]) };
  const b = (picture, Y = 0, x = 0, turn = 0) => ({ Y, body: [turn, x, 0, picture] });
  const anims = {
    // It drifts up and down, its hem rippling.
    idle: { length: 1200, keys: flicker(1200, 150, (q) => b([0, 1, 0, 2][Math.round(q * 8) % 4], -1.5 * Math.sin(q * Math.PI * 2))) },
    walk: { length: 600, keys: flicker(600, 100, (q) => b([1, 0, 2, 0][Math.round(q * 6) % 4], -Math.sin(q * Math.PI * 2))) },
    attack: opt.shooter
      // A shriek: mouth wide as the shot leaves, then it settles.
      ? { length: 420, keys: [[0, 'ease', b(3, -2)], [150, 'ease', b(3, -1, 0.5)], [260, 'ease', b(3, 0, -0.5)], [330, 'ease', b(0)], [420, 'ease', b(0)]] }
      // It rises, then swoops down on its target with its mouth wide.
      : { length: 460, hitAt: 280, keys: [[0, 'ease', b(0)], [140, 'easeOut', b(0, -3)], [200, 'easeIn', b(3, -2)], [280, 'ease', b(3, 2)], [380, 'ease', b(3, 0)], [460, 'ease', b(0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [50, 'ease', b(1, -1, 1.5)], [120, 'ease', b(2, -1, -1.5)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', b(1, 1, 0, 6)], [500, 'ease', b(2, 1.5, 0, -6)], [1000, 'ease', b(1, 1, 0, 6)]] },
    // A last howl, then it rises and thins away to a wisp.
    death: { length: 640, keys: [[0, 'ease', b(3, 0)], [200, 'ease', b(3, -3)], [380, 'ease', b(1, -7)], [470, 'ease', b(4, -10)], [640, 'ease', b(4, -14)]] },
  };
  if (opt.wail) {
    // It rises with its mouth wide and holds there, shaking, until the wail goes off.
    anims[`windup_${opt.wail}`] = { length: 1000, keys: [[0, 'ease', b(0)], [250, 'easeOut', b(3, -4)], ...Array.from({ length: 7 }, (_, i) => [400 + i * 100, 'linear', b(3, -4, i % 2 ? 0.8 : -0.8)])] };
    anims[`release_${opt.wail}`] = { length: 500, keys: [[0, 'ease', b(3, -5)], [120, 'ease', b(3, -3, 1)], [240, 'ease', b(3, -2, -1)], [380, 'ease', b(0, -1)], [500, 'ease', b(0)]] };
  }
  return { parts, anims, height: R.length };
}
const ghost = (art) => spook(art, { hem: 13, mouth: [[8, 9, 10, 11], [7, 8, 9, 10], '3'], wisp: ['..00..', '.0110.', '011110', '013310', '011110', '.0110.', '..010.', '...0..'] });
const banshee = (art) => spook(art, { hem: 16, mouth: [[9, 10, 11, 12], [6, 7, 8, 9], '4'], shooter: true, wail: 'banshee_wail', wisp: ['..00..', '.0110.', '012210', '014410', '012210', '.0110.', '..010.', '...0..'] });

// ---- IMP SWARMLING --------------------------------------------------------------------------------------------------
// A tiny imp: body + head (hinged at the neck, body drawn on under it). It claws, so the attack is a little pounce.
function swarmling(art) {
  const { g, pal, ox, oy, H } = open(art);
  const headG = cut(g, (y) => y <= 7);
  for (const y of [6, 7]) paint(g, y, 2, '0111000');
  const parts = { body: part(g, pal, ox, oy, [0, 0]), head: part(headG, pal, ox, oy, [ox + 5, oy + 8]) };
  const m = (Y, turn, hy) => ({ Y, head: [turn, 0, hy] });
  const fall = tip(parts);
  const anims = {
    idle: { length: 700, keys: [[0, 'ease', m(0, 0, 0)], [175, 'ease', m(-0.8, 3, -0.3)], [350, 'ease', m(0, 0, 0.3)], [525, 'ease', m(-0.8, -3, -0.3)], [700, 'ease', m(0, 0, 0)]] },
    walk: { length: 260, keys: [[0, 'ease', m(0, 0, 0)], [65, 'ease', m(-1.5, 4, 0)], [130, 'ease', m(0, 0, 0.3)], [195, 'ease', m(-1.5, -4, 0)], [260, 'ease', m(0, 0, 0)]] },
    attack: { length: 340, hitAt: 210, keys: [[0, 'ease', m(0, 0, 0)], [110, 'easeOut', m(-3, -8, -1)], [210, 'easeIn', m(0.5, 6, 1)], [340, 'ease', m(0, 0, 0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', m(-1, -10, -1)], [220, 'ease', REST]] },
    stunned: { length: 800, keys: [[0, 'ease', m(0, 8, 0.5)], [400, 'ease', m(0, -8, 0.5)], [800, 'ease', m(0, 8, 0.5)]] },
    death: { length: 520, keys: [[0, 'ease', m(0, -10, -1)], [130, 'easeOut', m(-3, -12, -1)], [380, 'easeIn', fall(-80, m(-4, -6, 0))], [440, 'ease', fall(-85, m(-5, 0, 0))], [520, 'ease', fall(-88, m(-4, 0, 0))]] },
  };
  return { parts, anims, height: H };
}

// ---- BONE RAT -------------------------------------------------------------------------------------------------------
// Parts: tail (hangs from the hip, root hidden under the spine), body. Body pictures: 1 = the feet a step on,
// 2 = a pile of bones (dead). The head is on the right: a MINUS body angle lifts its nose. It RATTLES: quick shakes.
function boneRat(art) {
  const { g, pal, ox, oy, H } = open(art);
  const tail = cut(g, (y, x) => y >= 4 && x <= (y === 4 ? 4 : y === 5 ? 3 : y <= 7 ? 2 : 1));
  tail[3][4] = '0'; tail[3][5] = '0';
  const step = copy(g); step[9] = [...'.....0....0....0.......'];
  const pile = copy(g).map((r) => r.map(() => '.'));
  ['......00......000000...', '.00..0110.00.0112111100', '0110011001100111155040.'].forEach((t, i) => { pile[7 + i] = [...t]; });
  const parts = { tail: part(tail, pal, ox, oy, [ox + 4.5, oy + 4]), body: part(g, pal, ox, oy, [0, 0], [step, pile]) };
  const r = (turn, tailTurn, Y = 0, picture = 0, tx = 0, ty = 0) => ({ Y, body: [turn, 0, 0, picture], tail: [tailTurn, tx, ty] });
  const anims = {
    // It stands twitching; every so often its whole frame rattles.
    idle: { length: 1500, keys: [[0, 'ease', r(0, 0)], [400, 'ease', r(0, 10)], [800, 'ease', r(0, -8)], [1000, 'linear', r(-2, 6)], [1060, 'linear', r(2, -6)], [1120, 'linear', r(-2, 6)], [1180, 'linear', r(2, -6)], [1240, 'ease', r(0, 0)], [1500, 'ease', r(0, 0)]] },
    walk: { length: 180, keys: [[0, 'ease', r(0, 10)], [45, 'ease', r(-3, 14, -1, 1)], [90, 'ease', r(0, 10, 0, 1)], [135, 'ease', r(3, 6, -1)], [180, 'ease', r(0, 10)]] },
    attack: { length: 340, hitAt: 200, keys: [[0, 'ease', r(0, 0)], [100, 'easeOut', r(-12, -12, -1)], [200, 'easeIn', r(8, 22, 0.5)], [340, 'ease', r(0, 0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [40, 'linear', r(-5, 20, -1)], [90, 'linear', r(4, -10, 0)], [140, 'linear', r(-3, 10, 0)], [220, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', r(4, -15)], [450, 'ease', r(-4, -20)], [900, 'ease', r(4, -15)]] },
    // It jolts up and falls apart into a pile of bones.
    death: { length: 480, keys: [[0, 'ease', r(-8, 25, -1)], [140, 'easeOut', r(-14, 30, -4)], [260, 'easeIn', r(0, -70, 0, 2, 3, 4)], [320, 'ease', r(0, -70, -1, 2, 3, 4)], [380, 'ease', r(0, -70, 0, 2, 3, 4)], [480, 'ease', r(0, -70, 0, 2, 3, 4)]] },
  };
  return { parts, anims, height: H };
}

// ---- LAVA HOUND -----------------------------------------------------------------------------------------------------
// Parts: tail (the flame tail, root hidden), body (back + legs; pictures: 1 = the feet a step on, 2 = legs folded,
// down on its belly), head (on the right, hinged at the neck; the body is drawn on under it). MINUS head angle =
// nose up. `release_hound_howl` = its Howl!: head thrown back.
function hound(art) {
  const { g, pal, ox, oy, H } = open(art);
  const tail = cut(g, (y, x) => (y <= 4 && x <= 3) || (y === 5 && x <= 2));
  tail[5][3] = '3'; tail[4][4] = '3';
  const headG = cut(g, (y, x) => (x >= 14 && y <= 7) || (y === 8 && x >= 16));
  for (const y of [3, 4, 5, 6, 7]) paint(g, y, 14, '44');
  paint(g, 8, 11, '2442442');
  const step = copy(g); step[13] = [...'..22.22......22.22...'];
  const down = [...Array(4).fill(0).map(() => [...'.'.repeat(21)]), ...copy(g).slice(0, 10)];
  const parts = { tail: part(tail, pal, ox, oy, [ox + 3.5, oy + 5]), body: part(g, pal, ox, oy, [0, 0], [step, down]), head: part(headG, pal, ox, oy, [ox + 14, oy + 6]) };
  // head turn, tail turn (plus = up), body shift (head and tail follow), body picture
  const m = (ht, tt, by = 0, picture = 0) => ({ head: [ht, 0, by], tail: [tt, 0, by], body: [0, 0, by, picture] });
  const anims = {
    // The flame tail waves; its head dips and lifts as it pants.
    idle: { length: 1200, keys: [[0, 'ease', m(0, 0)], [300, 'ease', m(3, 12)], [600, 'ease', m(0, -6)], [900, 'ease', m(-3, 12)], [1200, 'ease', m(0, 0)]] },
    walk: { length: 300, keys: [[0, 'ease', m(2, 10, 0, 0)], [75, 'ease', m(-2, 16, -1, 1)], [150, 'ease', m(2, 10, 0, 1)], [225, 'ease', m(-2, 4, -1, 0)], [300, 'ease', m(2, 10, 0, 0)]] },
    // Head reared back, then a snapping bite.
    attack: { length: 420, hitAt: 260, keys: [[0, 'ease', m(0, 0)], [140, 'easeOut', m(-18, -12, -1)], [260, 'easeIn', m(14, 22, 0.5)], [420, 'ease', m(0, 0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(-10, 26, 1)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', m(12, -24)], [500, 'ease', m(8, -30, 0.5)], [1000, 'ease', m(12, -24)]] },
    release_hound_howl: { length: 700, keys: [[0, 'ease', m(0, 0)], [140, 'easeOut', m(-30, 20, -1)], [250, 'linear', m(-27, 24, -1)], [360, 'linear', m(-30, 20, -1)], [470, 'linear', m(-27, 24, -1)], [700, 'ease', m(0, 0)]] },
    // A last lift of the head, then its legs fold and it goes down on its belly, head and tail sinking.
    death: { length: 680, keys: [[0, 'ease', m(-16, 20, -1)], [200, 'ease', m(-20, 10, -1)], [400, 'easeIn', m(10, -30, 4, 2)], [470, 'ease', m(16, -40, 3.5, 2)], [560, 'ease', m(20, -45, 4, 2)], [680, 'ease', m(20, -45, 4, 2)]] },
  };
  return { parts, anims, height: H };
}

// ---- STONE GOLEM ----------------------------------------------------------------------------------------------------
// Parts: body (head, chest, legs; the chest edge is drawn on under the arms; pictures: 1 = its core and eyes GLOW
// white, 2 = sunk to its chest: a heap), armL, armR (hang from the shoulder). A BRUTE: heavy, no arms thrown up.
// `release_golem_enrage` = its Enrage!: glowing, arms out, shaking.
function golem(art) {
  const { g, pal, ox, oy, H } = open(art);
  const al = cut(g, (y, x) => x <= 4 && y >= 4 && y <= 15), ar = cut(g, (y, x) => x >= 15 && y >= 4 && y <= 15);
  for (let y = 5; y <= 14; y++) { g[y][4] = '0'; g[y][15] = '0'; }
  const glow = copy(g).map((r) => r.map((c) => (c === '4' ? 'a' : c)));
  const heap = [...Array(8).fill(0).map(() => [...'.'.repeat(20)]), ...copy(g).slice(0, 11)];
  const parts = { body: part(g, pal, ox, oy, [0, 0], [glow, heap]), armL: part(al, pal, ox, oy, [ox + 3, oy + 5.5]), armR: part(ar, pal, ox, oy, [ox + 17, oy + 5.5]) };
  // arms: degrees each swings OUT from its side; by = the body's shift (the arms follow); picture of the body;
  // drop = the arms alone fall this far (the heap picture is already drawn sunk, so the body itself does not shift)
  const m = (l, r, by = 0, picture = 0, drop = 0) => ({ body: [0, 0, by, picture], armL: [l, 0, by + drop], armR: [-r, 0, by + drop] });
  const anims = {
    // It barely moves: a slow heave of the shoulders.
    idle: { length: 2200, keys: [[0, 'ease', m(0, 0)], [1100, 'ease', m(3, 3, 0.6)], [2200, 'ease', m(0, 0)]] },
    // A stomping walk: the arms swing a little, one then the other.
    walk: { length: 560, keys: [[0, 'ease', m(5, -3)], [140, 'ease', m(1, 1, -1)], [280, 'ease', m(-3, 5)], [420, 'ease', m(1, 1, -1)], [560, 'ease', m(5, -3)]] },
    // It heaves itself up, fists out, and drops its whole weight.
    attack: { length: 600, hitAt: 390, keys: [[0, 'ease', m(0, 0)], [240, 'easeOut', m(18, 18, -2.5)], [390, 'easeIn', m(-4, -4, 1, 1)], [470, 'ease', m(2, 2, 0.5, 1)], [600, 'ease', m(0, 0)]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [70, 'ease', m(7, 7, 1)], [260, 'ease', REST]] },
    stunned: { length: 1200, keys: [[0, 'ease', m(-3, 6, 1)], [600, 'ease', m(6, -3, 1.5)], [1200, 'ease', m(-3, 6, 1)]] },
    release_golem_enrage: { length: 800, keys: [[0, 'ease', m(0, 0, 0, 1)], [160, 'easeOut', m(24, 24, -1.5, 1)], ...Array.from({ length: 5 }, (_, i) => [260 + i * 80, 'linear', m(i % 2 ? 26 : 22, i % 2 ? 22 : 26, -1.5, 1)]), [800, 'ease', m(0, 0, 0, 0)]] },
    // Its core flares, goes dark, and it comes apart: the body sinks into a heap and the arms drop beside it.
    death: { length: 760, keys: [[0, 'ease', m(6, 6, -1, 1)], [220, 'ease', m(10, 10, -1, 1)], [300, 'ease', m(10, 10, 0, 0)], [520, 'easeIn', m(50, 50, 0, 2, 9)], [600, 'ease', m(64, 64, 0, 2, 11)], [760, 'ease', m(68, 68, 0, 2, 12)]] },
  };
  return { parts, anims, height: H };
}

// ---- CAVE WORM ------------------------------------------------------------------------------------------------------
// Parts: head (the front end hanging down on the right, hinged at the top of the arch, root hidden under it), body
// (the arch), mound (the dirt it comes out of: it stays put while the worm pushes out and pulls in).
// A MINUS head angle swings the mouth OUT, plus tucks it in.
function worm(art) {
  const { g, pal, ox, oy, H } = open(art);
  const mound = cut(g, (y, x) => y >= 9 && x <= 11 && '678'.includes(g[y][x]));
  const headG = cut(g, (y, x) => x >= 13 && y >= 6);
  for (const y of [4, 5]) for (let x = 15; x <= 19; x++) headG[y][x] = '3';
  const parts = { head: part(headG, pal, ox, oy, [ox + 17.5, oy + 6]), body: part(g, pal, ox, oy, [0, 0]), mound: part(mound, pal, ox, oy, [0, 0]) };
  const m = (turn, y = 0) => ({ head: [turn, 0, y], body: [0, 0, y] });
  const anims = {
    // It pushes out of its hole and sinks back, the head swaying.
    idle: { length: 1600, keys: [[0, 'ease', m(0)], [400, 'ease', m(5, -0.6)], [800, 'ease', m(0, -1)], [1200, 'ease', m(-5, -0.6)], [1600, 'ease', m(0)]] },
    walk: { length: 500, keys: [[0, 'ease', m(4, 0)], [125, 'ease', m(0, -1)], [250, 'ease', m(-4, 0)], [375, 'ease', m(0, -1)], [500, 'ease', m(4, 0)]] },
    // It rears up, mouth tucked in, then strikes out and down.
    attack: { length: 460, hitAt: 290, keys: [[0, 'ease', m(0)], [160, 'easeOut', m(14, -2.5)], [290, 'easeIn', m(-22, 1)], [460, 'ease', m(0)]] },
    // It flinches back into its hole.
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(12, 1.5)], [240, 'ease', REST]] },
    stunned: { length: 1100, keys: [[0, 'ease', m(-10, 1)], [550, 'ease', m(-16, 1.5)], [1100, 'ease', m(-10, 1)]] },
    // It rears up one last time and flops, the head hanging out limp.
    death: { length: 640, keys: [[0, 'ease', m(10, -2)], [180, 'ease', m(16, -3)], [420, 'easeIn', m(-30, 1)], [500, 'ease', m(-24, 0.5)], [640, 'ease', m(-30, 1)]] },
  };
  return { parts, anims, height: H };
}

// ---- CRYSTAL SENTINEL -----------------------------------------------------------------------------------------------
// Parts: shardL, shardR (the side crystals, roots hidden under the body), body (pictures: 1 = a glint runs over it,
// 2 = broken off at the base: only its top stands in the rubble).
function sentinel(art) {
  const { g, pal, ox, oy, H } = open(art);
  const sl = cut(g, (y, x) => x <= 3 && y >= 6 && y <= 13), sr = cut(g, (y, x) => x >= 12 && y >= 6 && y <= 13);
  for (const y of [8, 9]) { sl[y][4] = '2'; sl[y][5] = '2'; sr[y][10] = '4'; sr[y][11] = '4'; }
  const glint = copy(g); glint[3][7] = '3'; glint[10][6] = '3'; glint[11][6] = '3'; glint[13][7] = '3'; glint[14][6] = '3';
  const broken = [...Array(8).fill(0).map(() => [...'.'.repeat(16)]), ...copy(g).slice(0, 10)];
  const parts = { shardL: part(sl, pal, ox, oy, [ox + 3.5, oy + 9]), shardR: part(sr, pal, ox, oy, [ox + 12.5, oy + 9]), body: part(g, pal, ox, oy, [0, 0], [glint, broken]) };
  // shards: [lift (minus = up), out (pixels away from the body), turn outward]; Y = the whole thing; picture of the body
  const m = (l, r, Y = 0, picture = 0, by = 0) => ({ Y, body: [0, 0, by, picture], shardL: [-(l[2] || 0), -(l[1] || 0), l[0] + by], shardR: [r[2] || 0, r[1] || 0, r[0] + by] });
  const anims = {
    // The side crystals rise and sink in turn; now and then a glint runs over it.
    idle: { length: 1800, keys: [[0, 'ease', m([0], [0])], [450, 'ease', m([-1], [1])], [800, 'ease', m([-0.3], [0.3], 0, 1)], [900, 'ease', m([0], [0])], [1350, 'ease', m([1], [-1])], [1800, 'ease', m([0], [0])]] },
    walk: { length: 400, keys: [[0, 'ease', m([0.5], [0.5])], [100, 'ease', m([1], [1], -1.5)], [200, 'ease', m([-0.5], [-0.5])], [300, 'ease', m([1], [1], -1.5)], [400, 'ease', m([0.5], [0.5])]] },
    // Both crystals lift, then it slams them down.
    attack: { length: 500, hitAt: 320, keys: [[0, 'ease', m([0], [0])], [190, 'easeOut', m([-3.5, 0.5], [-3.5, 0.5], -1)], [320, 'easeIn', m([2], [2], 0.5, 1)], [500, 'ease', m([0], [0])]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m([0, 1.5], [0, 1.5], 0, 1)], [240, 'ease', REST]] },
    stunned: { length: 1100, keys: [[0, 'ease', m([1.5], [1])], [550, 'ease', m([1], [1.5])], [1100, 'ease', m([1.5], [1])]] },
    // It flashes, then breaks off at the base: the top drops into the rubble, the side crystals fall away.
    death: { length: 680, keys: [[0, 'ease', m([-1, 1], [-1, 1], 0, 1)], [200, 'ease', m([-2, 2], [-2, 2], -1, 1)], [440, 'easeIn', m([8, 4, 50], [8, 4, 50], 0, 2)], [520, 'ease', m([7.5, 4.5, 62], [7.5, 4.5, 62], 0, 2)], [680, 'ease', m([8, 5, 70], [8, 5, 70], 0, 2)]] },
  };
  return { parts, anims, height: H };
}

// ---- MIMIC ----------------------------------------------------------------------------------------------------------
// The redrawn chest comes in two parts already: body (the box, lower teeth) and head (the LID, upper teeth). Added:
// mouth = the dark inside with a tongue, fixed to the box and drawn first, so an open lid shows a mouth, not floor.
function mimic(art, def, height = 17) {
  const body = JSON.parse(JSON.stringify(art.body)), head = JSON.parse(JSON.stringify(art.head));
  const mouth = { x: 0, y: -10, w: 14, h: 6, anchor: [7, 6], art: { palette: ['0x1a1020', '0x7a2030', '0xc8403a'],
    rows: ['00000000000000', '00000000000000', '00000111100000', '00001222210000', '00012222221000', '00012222221000'] } };
  const parts = { mouth, body, head };
  const m = (lidY, turn = 0, Y = 0) => ({ Y, head: [turn, 0, lidY] });
  const anims = {
    // It sits like a chest... and the lid peeks open now and then.
    idle: { length: 2400, keys: [[0, 'ease', m(0)], [1500, 'ease', m(0)], [1600, 'ease', m(-2)], [1900, 'ease', m(-2)], [2000, 'ease', m(0)], [2400, 'ease', m(0)]] },
    // It hops along, the lid flapping.
    walk: { length: 360, keys: [[0, 'ease', m(0)], [90, 'easeOut', m(-1, 0, -2.5)], [180, 'easeIn', m(-3, 0, -1)], [270, 'ease', m(0.5)], [360, 'ease', m(0)]] },
    // The lid flies wide open and CHOMPS shut.
    attack: { length: 480, hitAt: 300, keys: [[0, 'ease', m(0)], [180, 'easeOut', m(-7, 0, -1)], [300, 'easeIn', m(1, 0, 0.5)], [380, 'ease', m(-1.5)], [480, 'ease', m(0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(-2.5, 7)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', m(-2, 8)], [500, 'ease', m(-2.5, -8)], [1000, 'ease', m(-2, 8)]] },
    // The lid is thrown open, hangs, and drops back shut, crooked.
    death: { length: 700, keys: [[0, 'ease', m(-3, -6)], [180, 'easeOut', m(-8, -14, -1)], [380, 'ease', m(-8, -12)], [520, 'easeIn', m(1, 9)], [580, 'ease', m(0, 6)], [700, 'ease', m(1, 9)]] },
  };
  return { parts, anims, height };
}

// ---- HUMANOIDS ------------------------------------------------------------------------------------------------------
// The redrawn humanoids come in the heroes' three parts already: body, head, weapon (anchor = the grip). One recipe,
// like the Powder Bandit: the whole figure bounces, the head nods, the weapon turns around its grip (it never leaves
// the hand). opt.kind = how it attacks:
//   'blade'  lifted straight up BESIDE the head, tip turned outward (never across the face), chopped down (hit on the chop)
//   'brute'  the same, slow and heavy, HUNCHED (the head sinks, nothing is thrown up high)
//   'bow'    a shooter: the clip starts as the arrow leaves (the bow kicks back)
//   'staff'  a shooter: the staff is already thrust up as the spell leaves
//   'shield' the weapon part is a shield: lifted and slammed down, never turned
//   'barrel' the weapon part is a keg carried on the head: a hop and a butt; on death the keg drops beside it
// opt.k = how big the moves are, opt.slow = how much longer every clip takes, opt.cast = an ability id that gets a
// `release_<id>` clip (weapon lifted, a hop).
function humanoid(art, opt = {}) {
  const parts = {};
  for (const name of ['body', 'head', 'weapon']) if (art[name]) parts[name] = JSON.parse(JSON.stringify(art[name]));
  const k = opt.k || 1, slow = opt.slow || 1, kind = opt.kind || 'blade', T = (ms) => Math.round(ms * slow);
  // Y = the whole figure; head [turn, lift]; weapon [turn, x, lift]
  const m = (Y, h = [0, 0], w = [0, 0, 0]) => ({ Y: Y * k, head: [h[0] * k, 0, (h[1] || 0) * k], weapon: [w[0], (w[1] || 0) * k, (w[2] || 0) * k] });
  const still = kind === 'shield' || kind === 'barrel'; // a weapon part that never turns
  const wave = (a) => (still ? 0 : a);
  const loop = (length, n, pose) => Array.from({ length: n + 1 }, (_, i) => [Math.round((length * i) / n), 'ease', pose(Math.sin((i / n) * Math.PI * 2))]);
  const fall = tip(parts);
  const attacks = {
    blade: { length: 420, hitAt: 260, keys: [[0, 'ease', m(0)], [140, 'easeOut', m(-1, [-4, -0.5], [14, 1, -3.5])], [260, 'easeIn', m(0.5, [4, 0.5], [75, 1, 1])], [420, 'ease', m(0)]] },
    brute: { length: 620, hitAt: 400, keys: [[0, 'ease', m(0)], [240, 'easeOut', m(0.5, [0, 1], [10, 0.5, -2.5])], [400, 'easeIn', m(1, [5, 1.5], [85, 1, 2])], [480, 'ease', m(1, [5, 1.5], [80, 1, 2])], [620, 'ease', m(0)]] },
    bow: { length: 380, keys: [[0, 'ease', m(0, [-4, 0], [-10, -1.5, 0])], [120, 'ease', m(0, [2, 0], [4, 0.5, 0])], [380, 'ease', m(0)]] },
    staff: { length: 420, keys: [[0, 'ease', m(-1, [-5, -1], [-12, 0, -3])], [150, 'ease', m(0, [3, 0.5], [8, 0, 0])], [420, 'ease', m(0)]] },
    shield: { length: 480, hitAt: 300, keys: [[0, 'ease', m(0)], [170, 'easeOut', m(-1, [0, -0.5], [0, -0.5, -2.5])], [300, 'easeIn', m(0.5, [3, 1], [0, 1.5, 2])], [480, 'ease', m(0)]] },
    barrel: { length: 420, hitAt: 260, keys: [[0, 'ease', m(0)], [130, 'easeOut', m(-2.5, [0, -0.5], [0, 0, -1.5])], [260, 'easeIn', m(0.5, [4, 1], [0, 0, 1])], [420, 'ease', m(0)]] },
  };
  const atk = attacks[kind];
  const anims = {
    // It bounces on the spot, weapon ready.
    idle: { length: T(900), keys: loop(T(900), 4, (b) => m(-0.4 + 0.4 * b, [0, -0.4 * b], [wave(3 * b), 0, -0.6 * b])) },
    walk: { length: T(340), keys: loop(T(340), 4, (b) => m(-1.5 * Math.abs(b), [3 * b, 0], [wave(-8 * b), 0, -1 - Math.abs(b)])) },
    attack: { ...atk, length: T(atk.length), ...(atk.hitAt ? { hitAt: T(atk.hitAt) } : {}), keys: atk.keys.map(([t, e, p]) => [T(t), e, p]) },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', m(0, [-8, -1], [wave(14), 0.5, -1])], [240, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', m(0, [7, 0.5], [wave(20), 0, 1])], [450, 'ease', m(0, [-7, 0.5], [wave(26), 0, 1.5])], [900, 'ease', m(0, [7, 0.5], [wave(20), 0, 1])]] },
  };
  // DEATH: it staggers and falls over on its back, weapon still in its hand (lifted a little: it turns around its
  // feet, so half of it would sink into the floor).
  const lift = -Math.min(5, parts.body.w / 2) / k;
  const down = (deg, Y) => {
    const pose = fall(deg, m(Y));
    if (kind === 'barrel') { const w = parts.weapon; pose.weapon = [0, 5, -(w.y + w.h / 2) * Math.min(1, Math.abs(deg) / 80) - pose.Y, 0]; } // the keg drops straight down beside it
    return pose;
  };
  anims.death = { length: T(600), keys: [[0, 'ease', m(0, [-10, -1], [wave(15), 0.5, -1])], [T(150), 'easeOut', m(-1.5, [-12, -1], [wave(20), 0.5, -1])], [T(440), 'easeIn', down(-80, lift)], [T(510), 'ease', down(-85, lift - 1)], [T(600), 'ease', down(-88, lift)]] };
  if (opt.cast) anims[`release_${opt.cast}`] = { length: 600, keys: [[0, 'ease', m(0)], [150, 'easeOut', m(-2, [-6, -1], [wave(-14), 0, -4])], [330, 'ease', m(-1.5, [-6, -1], [wave(-10), 0, -3.5])], [600, 'ease', m(0)]] };
  return { parts, anims, height: Math.round(-Math.min(...Object.values(parts).map((p) => p.y - p.h / 2))) };
}
// RETOUCH (user, session 67, after seeing old and new side by side: 'skeletons need to be thinner, goblins need their
// heads shrunk tastefully with just a tad shorter bodies'): new rows for a head / body (same palette), put back on the
// figure bottom-centred; the head sits one row into the body like before, the weapon moves by `weapon: [dx, dy]`.
function retouch(art, fix) {
  const a = JSON.parse(JSON.stringify(art));
  const set = (p, rows, bottom) => { for (const r of rows) if (r.length !== rows[0].length) throw new Error('retouch: uneven row ' + r);
    p.art.rows = rows; p.w = rows[0].length; p.h = rows.length; p.anchor = [p.w / 2, p.h]; p.x = 0; p.y = bottom - p.h / 2; };
  if (fix.body) set(a.body, fix.body, 0);
  if (fix.head) set(a.head, fix.head, -a.body.h + 1);
  if (fix.weapon) { a.weapon.x += fix.weapon[0]; a.weapon.y += fix.weapon[1]; }
  return a;
}
// Goblin head 18x11 -> 14x9 (same face: ears, two eyes, two tusks), one body row less.
const GOBLIN_FACE = ['01022222220000', '.0123222320000', '..0232223200..', '...02222200...', '...04222400...', '....0000000...'];
const dress = (rows, map) => rows.map((r) => [...r].map((c) => map[c] ?? c).join('')); // the same face in another palette
const ARCHER_FACE = dress(GOBLIN_FACE, { 0: '4', 1: '5', 2: '6', 3: '7', 4: '8' });
const GOBLIN = { head: ['....000000....', '...01222200...', '00012222220000', ...GOBLIN_FACE], body: ['.00000000.', '0122220000', '.03333340.', '.43353344.', '.01244000.', '.00000000.', '..00..00..'], weapon: [0, 1] };
const GOBLIN_ARCHER = { head: ['....0000001...', '...02333311...', '44023333330444', ...ARCHER_FACE], body: ['.00000000.', '0111111010', '2311111022', '.01141100.', '.23500222.', '.22222222.', '..22..22..'], weapon: [0, 1] };
const SHAMAN = { head: ['....0..0..0...', '...010020030..', '..0122222230..', '44456666664444', ...ARCHER_FACE], body: ['.00000000.', '0122220000', '0122220000', '3422220033', '.31252003.', '.01222000.', '0122220000', '0000000000', '.00000000.'], weapon: [0, 1] };
// Skeletons: skull 14 -> 12 wide, ribs and legs 10 -> 8 wide (`eyes` = the two eye rows: the Risen one's glow green).
const skull = (eyes) => ['..00000000..', '.0122222330.', '012222223330', '012222223330', ...eyes, '.0122422330.', '..01222330..', '..04242430..', '..03333330..', '...000000...'];
const RISEN = { head: skull(['014522246330', '014422244330']), body: ['..0000..', '.012330.', '01244330', '01322330', '.052360.', '.012330.', '.010030.', '.030030.', '.00..00.'], weapon: [-1, 0] };
const SKELETON_ARCHER = { head: skull(['014422244330', '014422244330']), body: ['..0000..', '.012330.', '01244330', '01322330', '.014430.', '..0130..', '.012330.', '.010030.', '.010030.', '.030030.', '.00..00.'], weapon: [-1, 0] };

const goblin = (art) => humanoid(retouch(art, GOBLIN));
const bandit = (art) => humanoid(art);
const risen_skeleton = (art) => humanoid(retouch(art, RISEN));
const blinkimp = (art) => humanoid(art); // (body + dagger: its head is part of the body)
const ice_knight = (art) => humanoid(art, { slow: 1.2 });
// Orc Brute at 4x: 'head is too big now, we can scale down the head' -> 14x13 -> 12x11 (same mohawk, brow, eyes, tusks).
const ORC = { head: ['.....00.....', '....0110....', '..20311102..', '.2451111662.', '245555556662', '246655566662', '245755576662', '245755576662', '.2855558662.', '..96666662..', '...222222...'] };
const orcBrute = (art) => humanoid(retouch(art, ORC), { kind: 'brute' });
const goblinArcher = (art) => humanoid(retouch(art, GOBLIN_ARCHER), { kind: 'bow' });
const skeletonArcher = (art) => humanoid(retouch(art, SKELETON_ARCHER), { kind: 'bow' });
const shaman = (art) => humanoid(retouch(art, SHAMAN), { kind: 'staff', cast: 'shaman_mend' });
const shieldbearer = (art) => humanoid(art, { kind: 'shield', slow: 1.15, cast: 'bearer_guard' });
// Kobold Sapper redrawn SMALLER (user: 'too big, redraw so its body looks smaller'; it stood 24 tall with the keg, the
// tallest regular enemy): head 15x9 -> 12x7 (same horns, eyes, snout, teeth), body 10x7 -> 8x6, keg 10x10 -> 8x8.
// Same palettes, still drawn at 3x like the other humanoids; it now stands 19 tall (the kobold itself 12, under a goblin).
const SAPPER = {
  head: ['..0....0....', '.21222212...', '245555556222', '245755756662', '245755756662', '.2666666868.', '..222222222.'],
  body: ['.000000.', '01122000', '34222053', '.012600.', '.057050.', '..3..3..'],
  keg: ['.....00.', '....0120', '.333400.', '67777776', '34444453', '34444453', '67777776', '.333333.'],
};
const sapper = (art) => {
  const a = retouch(art, SAPPER), w = a.weapon, rows = SAPPER.keg;
  // the keg sits one row into the head, between the horns (anchor = the middle of its bottom band)
  w.art.rows = rows; w.w = rows[0].length; w.h = rows.length; w.anchor = [w.w / 2, w.h - 1]; w.x = 0; w.y = a.head.y - a.head.h / 2 + 1 - w.h / 2;
  return humanoid(a, { kind: 'barrel' });
};

// ---- ROBED CASTERS (Dark Cultist, Bone Acolyte) -----------------------------------------------------------------------
// The redrawn robes are ONE picture with no clean cut (hood, face and sleeves run into each other), so they stay one
// part: the figure sways, rises as it casts (shooters: the clip starts as the spell leaves), and falls over.
function robed(art) {
  const parts = { body: JSON.parse(JSON.stringify(art.body)) };
  const b = (Y, turn = 0, x = 0) => ({ Y, body: [turn, x, 0] });
  const fall = tip(parts);
  const anims = {
    idle: { length: 1600, keys: [[0, 'ease', b(0)], [400, 'ease', b(-0.5, 1.5)], [800, 'ease', b(-0.8)], [1200, 'ease', b(-0.5, -1.5)], [1600, 'ease', b(0)]] },
    walk: { length: 480, keys: [[0, 'ease', b(0, 2)], [120, 'ease', b(-1)], [240, 'ease', b(0, -2)], [360, 'ease', b(-1)], [480, 'ease', b(0, 2)]] },
    attack: { length: 440, keys: [[0, 'ease', b(-3)], [140, 'ease', b(-2.5, 0, 0.5)], [240, 'ease', b(-2, 0, -0.5)], [440, 'ease', b(0)]] },
    hurt: { length: 240, keys: [[0, 'ease', REST], [60, 'ease', b(-1, -7)], [240, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', b(0, 6)], [500, 'ease', b(0, -6)], [1000, 'ease', b(0, 6)]] },
    death: { length: 640, keys: [[0, 'ease', b(-1, -6)], [160, 'easeOut', b(-2, -10)], [460, 'easeIn', fall(-80, b(-5))], [540, 'ease', fall(-85, b(-6))], [640, 'ease', fall(-88, b(-5))]] },
  };
  return { parts, anims, height: art.body.h };
}
const cultist = robed, acolyte = robed;

// ---- ONE-PIECE FIGURES (minions: Gargoyle, Rat; objects: War Drum, Phylactery, Shield Totem) -----------------------------
// One picture, moved as a whole: it bobs, hops along, rears back and comes down on its target, shakes when hit and
// falls over. opt: k = how big the moves are, slow = slower clips, still = an OBJECT (only hurt + death).
function lump(art, opt = {}) {
  const parts = { body: JSON.parse(JSON.stringify(art.body)) };
  const k = opt.k || 1, T = (ms) => Math.round(ms * (opt.slow || 1));
  const b = (Y, turn = 0, x = 0) => ({ Y: Y * k, body: [turn, x * k, 0] });
  const fall = tip(parts), lift = -Math.min(5, parts.body.w / 2) / k;
  const anims = {};
  if (!opt.still) {
    anims.idle = { length: T(1000), keys: [[0, 'ease', b(0)], [T(500), 'ease', b(-0.7)], [T(1000), 'ease', b(0)]] };
    anims.walk = { length: T(300), keys: [[0, 'ease', b(0)], [T(75), 'easeOut', b(-2, -3)], [T(150), 'easeIn', b(0)], [T(225), 'easeOut', b(-2, 3)], [T(300), 'easeIn', b(0)]] };
    anims.attack = { length: T(440), hitAt: T(270), keys: [[0, 'ease', b(0)], [T(150), 'easeOut', b(-2.5, -6)], [T(270), 'easeIn', b(0.5, 6)], [T(440), 'ease', b(0)]] };
    anims.stunned = { length: 900, keys: [[0, 'ease', b(0, 6)], [450, 'ease', b(0, -6)], [900, 'ease', b(0, 6)]] };
  }
  anims.hurt = { length: 220, keys: [[0, 'ease', REST], [50, 'ease', opt.still ? b(0, 0, 1.5) : b(-1, -6)], [110, 'ease', opt.still ? b(0, 0, -1.5) : b(0, -3)], [220, 'ease', REST]] };
  anims.death = { length: T(560), keys: [[0, 'ease', b(0, -8)], [T(140), 'easeOut', b(opt.still ? 0 : -1.5, -12)], [T(420), 'easeIn', fall(-80, b(lift))], [T(490), 'ease', fall(-85, b(lift - 1 / k))], [T(560), 'ease', fall(-80, b(lift))]] };
  return { parts, anims, height: parts.body.h };
}
// WAR DRUM: + every War Beat it thumps (two quick drops).
function war_drum(art) {
  const out = lump(art, { still: true });
  const b = (Y) => ({ Y, body: [0, 0, 0] });
  out.anims.release_beat = { length: 520, keys: [[0, 'ease', b(0)], [60, 'easeOut', b(-2)], [130, 'easeIn', b(1)], [200, 'ease', b(0)], [260, 'easeOut', b(-2)], [330, 'easeIn', b(1)], [400, 'ease', b(0)], [520, 'ease', b(0)]] };
  return out;
}
const phylactery = (art) => lump(art, { still: true });
// EGG SAC: it twitches now and then; killed (or hatched) it bursts: picture 1 = the torn bottom half.
function egg_sac(art) {
  const R = art.body.art.rows;
  const burst = R.slice(11).map((r, i) => (i === 0 ? [...r].map((c, x) => (x % 2 ? '.' : c)).join('') : r));
  const parts = { body: blobPart(art.body.art.palette, [R, burst]) };
  const e = (Y, x = 0, picture = 0) => ({ Y, body: [0, x, 0, picture] });
  const anims = {
    idle: { length: 2200, keys: [[0, 'ease', e(0)], [1600, 'ease', e(0)], [1680, 'ease', e(-1, 0.5)], [1760, 'ease', e(0, -0.5)], [1840, 'ease', e(-1, 0.5)], [1920, 'ease', e(0)], [2200, 'ease', e(0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', e(0, 1.5)], [110, 'ease', e(0, -1.5)], [220, 'ease', REST]] },
    death: { length: 360, keys: [[0, 'ease', e(0, 1)], [60, 'ease', e(-2, -1)], [120, 'ease', e(-2, 1)], [160, 'ease', e(0, 0, 1)], [360, 'ease', e(0, 0, 1)]] },
  };
  return { parts, anims, height: R.length };
}

// ---- MINIONS (the 9 redrawn ones, docs/proposals/art-redraw/minions-final-parts.json -> src/data/minions.json) --------
// The same light recipes as the enemies. Skeleton = the enemy skeleton (same thinner retouch); Wisp, Imp and Phoenix
// shoot (their attack clip starts as the shot leaves); the Shield Totem is an object.
// PHOENIX: body + the near wing (hinged at the shoulder): it beats its wing all the time.
function phoenix(art) {
  const parts = { body: JSON.parse(JSON.stringify(art.body)), wingL: JSON.parse(JSON.stringify(art.wingL)) };
  const p = (Y, wing, turn = 0) => ({ Y, body: [turn, 0, 0], wingL: [wing, 0, 0] });
  const anims = {
    idle: { length: 700, keys: [[0, 'ease', p(0, 0)], [175, 'ease', p(-1, 22)], [350, 'ease', p(-1.5, 0)], [525, 'ease', p(-0.5, -18)], [700, 'ease', p(0, 0)]] },
    walk: { length: 400, keys: [[0, 'ease', p(0, 0)], [100, 'ease', p(-1.5, 28)], [200, 'ease', p(-2, 0)], [300, 'ease', p(-0.5, -22)], [400, 'ease', p(0, 0)]] },
    attack: { length: 420, keys: [[0, 'ease', p(-2.5, 35, -5)], [140, 'ease', p(0.5, -25, 4)], [420, 'ease', p(0, 0)]] },
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', p(-1, 30, -6)], [220, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', p(1, -25, 5)], [450, 'ease', p(1.5, -30, -5)], [900, 'ease', p(1, -25, 5)]] },
    // It folds its wing and drops.
    death: { length: 560, keys: [[0, 'ease', p(-2, 35, -8)], [160, 'easeOut', p(-3, 40, -12)], [440, 'easeIn', p(5, -35, 10)], [500, 'ease', p(4, -38, 8)], [560, 'ease', p(5, -35, 10)]] },
  };
  return { parts, anims, height: Math.round(-Math.min(...Object.values(parts).map((q) => q.y - q.h / 2))) };
}
const MINIONS = {
  skeleton: (art) => humanoid(retouch(art, RISEN)),
  gargoyle: (art) => lump(art, { slow: 1.3 }),
  rat: (art) => lump(art, { k: 0.6, slow: 0.75 }),
  wisp: (art) => wisp(art, { tip: 4, grow: [6, 9], shrink: [1, 12], ember: ['..000..', '.01110.', '0112110', '0122210', '.01110.', '..000..'], spark: ['.0.', '010', '.0.'] }),
  imp: (art) => humanoid(art, { kind: 'staff' }),
  mimic: (art) => mimic(art, null, 13),
  spirit_knight: (art) => humanoid(art, { slow: 1.2 }),
  phoenix,
  shield_totem: (art) => lump(art, { still: true }),
};
// [old body width, old height] in sprite pixels: the rule size stays (bodyWidth) and the zoom is snapped from the height.
const MINION_OLD = { skeleton: [8, 15], gargoyle: [16, 18], rat: [12, 6], wisp: [8, 8], imp: [8, 12], mimic: [13, 10], spirit_knight: [10, 21], phoenix: [16, 11], shield_totem: [12, 18] };
const MINION_SIZE = { skeleton: 1 }; // (user: 'the necromage skeleton is so small?' at 2x -> 3x, like the enemy skeleton)

const ENEMIES = { slime, bat, rat, spider, frostWisp, puffshroom, fireImp, beetle, stormSprite, ghost, spiderling, swarmling, boneRat, shadeWisp, mushling, hound, golem, worm, banshee, sentinel, mimic,
  goblin, goblinArcher, bandit, orcBrute, skeletonArcher, risen_skeleton, cultist, sapper, shaman, shieldbearer, acolyte, blinkimp, ice_knight, war_drum, egg_sac, phylactery };

// RULES WIDTH: the fight rules measure a body from its picture (movement.js `bodySize()`: how far fighters push apart,
// how far a swing reaches), so new art would quietly change fights (found when the wider goblins broke two Arrow
// Rain tests). `bodyWidth` pins each enemy to the width its OLD picture had, wherever the new one would count
// differently: the new art changes looks only. Change a number here on purpose, as a balance change.
const OLD_WIDTH = { slime: 16, goblin: 13, bat: 17, rat: 19, spider: 24, orcBrute: 23, puffshroom: 20, beetle: 22, stormSprite: 19, ghost: 16, mimic: 28, war_drum: 17, egg_sac: 13, boneRat: 16, shaman: 12, golem: 19, hound: 17, worm: 14, acolyte: 14, goblinArcher: 13, ice_knight: 18 };

// OLD HEIGHT (user, session 67: 'now all the characters are bigger', then 'try no 1' = shrink all back): how tall
// each enemy's OLD picture stood (sprite pixels, without the weapon). `artScale` = old / new is written from it, and
// the scene draws the enemy that much smaller (or bigger), so everyone stands as tall as before the redraw.
const OLD_HEIGHT = {slime: 9.0, goblin: 13.0, bat: 7.0, rat: 8.0, skeletonArcher: 17.0, spider: 10.0, bandit: 14.0, fireImp: 13.0, orcBrute: 23.0, frostWisp: 14.0, puffshroom: 13.0, beetle: 10.0, stormSprite: 10.0, cultist: 22.0, ghost: 14.0, war_drum: 20.0, egg_sac: 13.0, spiderling: 10.0, phylactery: 20.0, risen_skeleton: 14.0, mimic: 21.0, swarmling: 9.0, boneRat: 6.0, shadeWisp: 11.0, mushling: 9.0, sapper: 12.0, shaman: 14.0, shieldbearer: 18.0, golem: 20.0, hound: 11.0, worm: 16.0, acolyte: 19.0, blinkimp: 12.0, banshee: 19.0, sentinel: 19.0, goblinArcher: 13.0, ice_knight: 21.0, powder_bandit: 22.0};

// ...but NOT the human-shaped ones (user, next day: 'the goblins and bandit are so tiny, you made some mistake'): the
// old goblins were 13 pixels tall but chunky; the redrawn ones are slim hero-shaped figures and looked tiny squeezed to
// that height. Full new size was then too big ('most of the humanoid is bigger, goblins and skeleton are the worst'),
// so they sit HALF WAY between the old height and the full new size (never bigger than the new picture).
const FULL_SIZE = ['goblin', 'goblinArcher', 'bandit', 'orcBrute', 'skeletonArcher', 'risen_skeleton', 'cultist', 'sapper', 'shaman', 'shieldbearer', 'acolyte', 'blinkimp', 'ice_knight'];

// ...and the Orc Brute is drawn BIGGER than its picture (user: 'the goblin brute to make it look bigger').
const SIZE = { orcBrute: 1.333, hound: 1 }; // (Lava Hound: 'too small now' at 2x -> 3x)

// Puts one built figure on its def: parts, clips, the pinned rule width and the snapped size.
// PIXEL PERFECT (user: 'will they be pixel perfect?' -> snap): the wanted size is snapped to a whole zoom, 2x / 3x / 4x
// of the picture (artScale 0.667 / 1 / 1.333; `drawZoom()` rounds again for fodder and elites). Humanoids: 3x.
function put(def, { parts, anims, height }, oldWidth, oldHeight, forced) {
  for (const p of Object.values(parts)) delete p.idle; // (the old built-in bob: the idle clip does it now)
  def.parts = parts;
  if (oldWidth) def.bodyWidth = oldWidth;
  def.height = height;
  // (a one-part blob: its box holds its tallest picture, so its standing height is `height`)
  const top = Object.keys(parts).length === 1 ? height : -Math.min(...Object.entries(parts).filter(([name]) => name !== 'weapon' && name !== 'mouth').map(([, q]) => q.y - q.h / 2));
  const want = forced || (oldHeight ? oldHeight / top : 1);
  const scale = [0.667, 1, 1.333].reduce((best, z) => (Math.abs(z - want) < Math.abs(best - want) ? z : best));
  if (scale !== 1) def.artScale = scale; else delete def.artScale;
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  return `${Object.keys(parts).join(' ')} | ${Object.keys(def.anims).join(' ')} | ${scale === 1 ? 3 : scale < 1 ? 2 : 4}x`;
}
const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const asked = process.argv.slice(2);
for (const id of Object.keys(ENEMIES)) {
  if (asked.length && !asked.includes(id)) continue;
  console.log(id, put(data[id], ENEMIES[id](art[id], data[id]), OLD_WIDTH[id], OLD_HEIGHT[id], SIZE[id] || (FULL_SIZE.includes(id) ? 1 : 0)));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
const MINION_ART = new URL('../../docs/proposals/art-redraw/minions-final-parts.json', import.meta.url);
const MINION_FILE = new URL('../../src/data/minions.json', import.meta.url);
const minionArt = JSON.parse(fs.readFileSync(MINION_ART, 'utf8'));
const minions = JSON.parse(fs.readFileSync(MINION_FILE, 'utf8'));
for (const id of Object.keys(MINIONS)) {
  if (asked.length && !asked.includes(id)) continue;
  console.log('minion', id, put(minions[id], MINIONS[id](minionArt[id], minions[id]), MINION_OLD[id][0], MINION_OLD[id][1], MINION_SIZE[id] || 0));
}
fs.writeFileSync(MINION_FILE, JSON.stringify(minions, null, 2) + '\n');
