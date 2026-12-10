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
  const parts = {};
  for (const side of ['L', 'R']) {
    const mx = (x) => (side === 'L' ? x : W - 1 - x);
    ROOTS.forEach((root, i) => {
      const leg = cut(g, (y, x) => isLeg(y, x) && (side === 'L') === (x < W / 2) && which(y, x) === i);
      for (const [y, x0, x1] of root.under) for (let x = x0; x <= x1; x++) leg[y][mx(x)] = '0';
      parts[`leg${side}${i + 1}`] = part(leg, pal, ox, oy, [ox + (side === 'L' ? root.hinge[0] : W - root.hinge[0]), oy + root.hinge[1]]);
    });
  }
  parts.body = part(g, pal, ox, oy, [0, 0]);
  // l / r = how many degrees the left / right leg tips go UP (one number, or one per leg top to bottom);
  // by = the body's shift, which every leg follows.
  const four = (v) => (Array.isArray(v) ? v : [v, v, v, v]);
  const s = (l, r, by = 0) => {
    const pose = { body: [0, 0, by] };
    four(l).forEach((a, i) => { pose[`legL${i + 1}`] = [a, 0, by]; });
    four(r).forEach((a, i) => { pose[`legR${i + 1}`] = [-a, 0, by]; });
    return pose;
  };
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

// ---- FROST WISP -----------------------------------------------------------------------------------------------------
// A flame is ONE part like a blob: its flicker is pixel pictures. 0 rest, 1 / 2 the tip blown left / right, 3 flared
// tall, 4 shrunk, 5 ember, 6 spark.
function frostWisp(art) {
  const R = art.body.art.rows;
  const blow = (d) => R.map((r, y) => (y > 3 ? r : d < 0 ? r.slice(1) + '.' : '.' + r.slice(0, -1)));
  const tall = [...R.slice(0, 6), R[5], ...R.slice(6, 9), R[8], ...R.slice(9)];
  const small = R.filter((r, y) => y !== 1 && y !== 6);
  const ember = ['...00...', '..0230..', '.024410.', '.024110.', '..0110..', '...00...'];
  const spark = ['.00.', '0230', '.00.'];
  const parts = { body: blobPart(art.body.art.palette, [R, blow(-1), blow(1), tall, small, ember, spark]) };
  const b = (picture, Y = 0, x = 0) => ({ Y, body: [0, x, 0, picture] });
  const anims = {
    // It flickers and floats up and down.
    idle: { length: 840, keys: [[0, 'ease', b(0, 0)], [140, 'ease', b(1, -0.7)], [280, 'ease', b(0, -1)], [420, 'ease', b(2, -0.7)], [560, 'ease', b(0, 0)], [700, 'ease', b(1, 0.3)], [840, 'ease', b(0, 0)]] },
    walk: { length: 400, keys: [[0, 'ease', b(1, 0)], [100, 'ease', b(0, -1)], [200, 'ease', b(2, 0)], [300, 'ease', b(0, -1)], [400, 'ease', b(1, 0)]] },
    // It flares up tall as the frost leaves it, then sinks small and burns back up.
    attack: { length: 420, keys: [[0, 'ease', b(3, -2)], [130, 'ease', b(3, -1)], [220, 'ease', b(4, 1)], [330, 'ease', b(0, 0)], [420, 'ease', b(0, 0)]] },
    // A hit nearly blows it out: small and shaking.
    hurt: { length: 220, keys: [[0, 'ease', REST], [50, 'ease', b(4, 0, 1.5)], [110, 'ease', b(4, 0, -1.5)], [220, 'ease', REST]] },
    stunned: { length: 700, keys: [[0, 'ease', b(4, 1, 0.5)], [350, 'ease', b(4, 0.5, -0.5)], [700, 'ease', b(4, 1, 0.5)]] },
    // One last flare, then it burns down to an ember and a spark.
    death: { length: 520, keys: [[0, 'ease', b(3, -1)], [120, 'ease', b(4)], [260, 'ease', b(5)], [400, 'ease', b(6)], [520, 'ease', b(6)]] },
  };
  return { parts, anims, height: R.length };
}

// ---- PUFFSHROOM -----------------------------------------------------------------------------------------------------
// Parts: body (the stem, drawn on up under the cap so a lifted cap shows stem, not a hole; picture 1 = its foot only), head (the CAP, hinged
// where it sits on the stem).
function puffshroom(art) {
  const { g, pal, ox, oy, H } = open(art);
  const cap = cut(g, (y, x) => y <= 8 || (y === 9 && g[y][x] === '0'));
  for (const y of [6, 7, 8, 9]) paint(g, y, 6, '6744444456'); // (plain stem: no second pair of eyes)
  const stump = copy(g).map((r, y) => (y < 12 ? r.map(() => '.') : r)); // picture 1: only the foot of the stem (dead)
  const parts = { body: part(g, pal, ox, oy, [0, 0], [stump]), head: part(cap, pal, ox, oy, [0, oy + 10]) };
  const m = (turn, capY, Y = 0, stem = 0) => ({ Y, head: [turn, 0, capY], body: [0, 0, 0, stem] });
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

const ENEMIES = { slime, bat, rat, spider, frostWisp, puffshroom };

const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ENEMIES);
for (const id of ids) {
  const { parts, anims, height } = ENEMIES[id](art[id], data[id]);
  const def = data[id];
  for (const p of Object.values(parts)) delete p.idle; // (the old built-in bob: the idle clip does it now)
  def.parts = parts;
  def.height = height; // how tall it STANDS (the health bar sits on this), not how high its tallest picture goes
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, build(parts, c)]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
