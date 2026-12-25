// VHAROX for the game (used by scripts/art/boss-anims.mjs): the picked look C cut into parts, extra pictures DRAWN from the same
// recipe as the look (vharox-detail.mjs: a wing or a tail in another pose is another picture, not a bent one), and his clips.
// Parts: wingL, wingR / tailS, tailB (both on one side) / legL, legR / body / armL, armR / head.
// Every clip is a FUNCTION OF TIME (`film(length, step, t => he({...}))`): he never hangs still, his wings always carry him.
import { grid, part, copy, paint } from '../anim-kit.mjs';
import { canvas, lerp, typed } from './kit.mjs';
import { palette as pal, drawWing, drawTail, oldBody, LOOKS, TAIL_BIG, TAIL_SMALL } from './vharox-detail.mjs';

const OX = -52, OY = -84, BX = 21, BY = 37; // the drawing grid's corner in character pixels; the old body's corner on that grid
const GROUND = 3; // he hovers this many pixels up (enemies.json hover 10): added to Y he lies on the floor
const letters = (cv) => cv.g.map((r) => r.map((c) => (c ? pal.indexOf(c).toString(36) : '.')));
const mix = (a, b, q) => (typeof a === 'number' ? lerp(a, b, q) : a.map((v, i) => mix(v, b[i], q)));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- the wing: a SKELETON (user: 'redo the front facing wings, make it proper wing animation'). Upper arm, forearm and four
// fingers keep their length and turn at the shoulder, elbow and wrist. `level` -1 = thrown up, 0 = the picked look, 1 = level, 2 = down.
// Going down the arm leads and the fingertips trail behind, wide open; coming up the elbow leads and the hand hangs, half folded.
const W0 = LOOKS[2][2], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], polar = ([x, y]) => [Math.atan2(y, x), Math.hypot(x, y)];
const BONE = { arm: polar(sub(W0.elbow, W0.shoulder)), fore: polar(sub(W0.wrist, W0.elbow)), tips: W0.tips.map((t) => polar(sub(t, W0.wrist))) };
// the turn of each bone in degrees (plus = downwards) and how wide the fingers spread, at levels -1, 0, 1, 2
const TURN = { arm: [-30, 0, 34, 62], fore: [-36, 0, 38, 66], hand: [-30, 0, 44, 66], open: [0.92, 1, 0.88, 0.8] };
const along = (list, u) => { const k = clamp(Math.floor(u + 1), 0, 2), q = u + 1 - k; return lerp(list[k], list[k + 1], q); };
function bones(u, stroke = 0) { // stroke: 1 = pushing down, -1 = lifting, 0 = held
  const swing = Math.sin(((u + 1) / 3) * Math.PI), up = stroke < 0 ? swing : 0, lag = stroke > 0 ? swing : 0, turn = (a, deg) => a - (deg * Math.PI) / 180;
  const go = ([x, y], a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l];
  const elbow = go(W0.shoulder, turn(BONE.arm[0], along(TURN.arm, u) - 14 * up + 5 * lag), BONE.arm[1]);
  const wrist = go(elbow, turn(BONE.fore[0], along(TURN.fore, u) + 20 * up), BONE.fore[1] * (1 - 0.12 * up));
  const hand = along(TURN.hand, u) + 34 * up - 14 * lag, open = along(TURN.open, u) * (1 - 0.25 * up);
  const lead = BONE.tips[0][0], rel = (a) => { let d = a - lead; while (d > 0) d -= Math.PI * 2; return d; };
  const tips = BONE.tips.map(([a, l]) => go(wrist, turn(lead + rel(a) * open, hand), l * (1 - 0.2 * up))).map(([x, y]) => [clamp(x, 3, 60), Math.min(80, y)]); // (inside the drawing area)
  return { elbow, wrist, tips, root: [43, 70 + Math.max(0, u)] };
}
const FOLDED = { elbow: [36, 55], wrist: [31, 49], tips: [[29, 40], [25, 56], [28, 68], [36, 73]], root: [43, 72] };
const wingPic = (o, bolts = 0) => { const cv = canvas(); drawWing(cv, { ...W0, ...o, bolts }, false); return letters(cv); };
const steps = (n, a, b) => Array.from({ length: n }, (_, k) => lerp(a, b, k / (n - 1)));
const DOWN = steps(10, -1, 2), LIFT = steps(8, 5 / 3, -2 / 3), LIT = steps(6, -1, 2); // (two flickers of each lit one)
const DOWN0 = 1, LIFT0 = DOWN0 + DOWN.length, FOLD = LIFT0 + LIFT.length, LIT0 = FOLD + 1; // picture numbers; 0 = the picked look
const wingPics = [wingPic(W0), ...DOWN.map((u) => wingPic(bones(u, 1))), ...LIFT.map((u) => wingPic(bones(u, -1))), wingPic(FOLDED), ...LIT.flatMap((u) => [wingPic(bones(u), 1), wingPic(bones(u), 2)])];
// level, light, and where it is heading -> the picture
const wingAt = (u, lit, next) => {
  if (u === 'fold') return FOLD;
  const near = (list) => list.reduce((best, v, i) => (Math.abs(v - u) < Math.abs(list[best] - u) - 1e-6 ? i : best), 0);
  if (lit) return LIT0 + near(LIT) * 2 + lit - 1;
  if (Math.abs(u) < 0.12 && Math.abs(next - u) < 0.03) return 0;
  return next < u - 0.01 && u < 1.85 && u > -0.85 ? LIFT0 + near(LIFT) : DOWN0 + near(DOWN);
};

// ---- the tails: pictures by name, [points, glow]
const r = (pts, like) => pts.map(([x, y], i) => [x, y, like[i][2]]);
const POSES = {
  big: { rest: TAIL_BIG, out: r([[60, 77], [71, 80], [82, 79], [90, 74], [92, 69]], TAIL_BIG), in: r([[60, 77], [70, 79], [79, 77], [83, 71], [81, 65]], TAIL_BIG), up: r([[60, 77], [70, 78], [79, 73], [82, 63], [78, 54]], TAIL_BIG), lash: r([[63, 77], [71, 79], [81, 80], [90, 80], [97, 78]], TAIL_BIG), limp: r([[63, 77], [70, 80], [79, 81], [87, 81.5], [93, 81]], TAIL_BIG) },
  small: { rest: TAIL_SMALL, out: r([[60, 71], [69, 75], [77, 73], [81, 68]], TAIL_SMALL), in: r([[60, 71], [67, 73], [73, 70], [72, 64]], TAIL_SMALL), up: r([[60, 71], [68, 71], [73, 63], [69, 55]], TAIL_SMALL), lash: r([[62, 72], [69, 76], [78, 76], [87, 72]], TAIL_SMALL), limp: r([[63, 74], [68, 78], [76, 80], [84, 80]], TAIL_SMALL) },
};
const TAILS = ['rest', 'out5', 'out', 'in5', 'in', 'up5', 'up', 'up*', 'lash5', 'lash*', 'limp5', 'limp', 'rest*', 'rest+'];
const T = Object.fromEntries(TAILS.map((n, i) => [n, i]));
const tailPic = (set, name) => {
  const base = name.replace(/[5*+]$/, ''), cv = canvas();
  drawTail(cv, name.endsWith('5') ? mix(set.rest, set[base], 0.5) : set[base], name.endsWith('*') ? 2 : base === 'limp' ? 3 : name.endsWith('+') || base === 'out' || base === 'in' ? 1 : 0);
  return letters(cv);
};
// a sway: s -1 (in) .. 1 (out)
const sway = (s) => (s > 0.75 ? T.out : s > 0.25 ? T.out5 : s < -0.75 ? T.in : s < -0.25 ? T.in5 : T.rest);

// ---- THE LEG: his picked leg, pixel for pixel (a redrawn one with a kneecap: 'no, old legs is good but in the animation the thigh
// and legs always separate'). So the HIP NEVER MOVES off his belly: when the foot is drawn up (`up`) rows are left out in the
// middle of the leg, when it hangs lower rows are doubled, and when it steps out (`out`) the leg leans row by row.
const LEG = ['.....jg4444444', '.....jg4444444', '.....jg4444444', '..jg44224444gj', '..jg4424444gj.', '..jg4g2g44gj..', '..jg44g44gj...', '..jg4444gj....', '.jg444444j....', '.jg44g2g4j....', '.354545453....', '353535353.....', '.3.3.3.3......'];
const UPS = [-3, -2, -1, 0, 1, 2, 3, 4], OUTS = [0, 1, 2], SKIP = [6, 4, 7, 5], TWICE = [5, 6, 4];
function legPic(up, out) {
  const cv = canvas(), key = Object.fromEntries([...'12345gj'].map((c) => [c, pal[parseInt(c, 36)]]));
  const rows = LEG.flatMap((r, k) => (up > 0 && SKIP.slice(0, up).includes(k) ? [] : up < 0 && TWICE.slice(0, -up).includes(k) ? [r, r] : [r]));
  rows.forEach((r, k) => cv.lay(typed([r], key, 36 - Math.round(out * clamp((k - 3) / (rows.length - 7), 0, 1)), 71 - LOW + k), null));
  return letters(cv);
}
const legAt = (up, out) => OUTS.indexOf(clamp(Math.round(out), 0, 2)) * UPS.length + UPS.indexOf(clamp(Math.round(up), -3, 4));
const LOW = 6; // (drawn this much higher and put back by the part, so a stretched leg fits the drawing area)
const LEG_LIST = OUTS.flatMap((o) => UPS.map((u) => [u, o])), LEG_REST = 3;
const LEG_ORDER = [LEG_LIST[LEG_REST], ...LEG_LIST.filter((_, k) => k !== LEG_REST)]; // picture 0 = as he stands
const legPicAt = (up, out) => { const k = legAt(up, out); return k === LEG_REST ? 0 : k < LEG_REST ? k + 1 : k; };

// ---- the old body: legs, torso, arms, head
function bodyParts() {
  const g = oldBody(), H = g.length, W = g[0].length;
  const blank = () => g.map((q) => q.map(() => '.'));
  const flip = (gg) => gg.map((q) => [...q].reverse());
  const take = (inside) => { const out = blank(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] !== '.' && inside(y, x)) { out[y][x] = g[y][x]; g[y][x] = '.'; } return out; };
  const add = (gg, n) => [...gg, ...Array.from({ length: n }, () => Array(W).fill('.'))];
  const headG = take((y) => y <= 20);
  const armG = take((y, x) => y >= 26 && y <= 36 && x <= (y <= 30 ? 20 : y <= 32 ? 18 : 19) && !(y >= 34 && x > 17));
  take((y, x) => y >= 26 && y <= 36 && x >= W - 1 - (y <= 30 ? 20 : y <= 32 ? 18 : 19) && !(y >= 34 && x < W - 18));
  take((y, x) => y >= 37 && x <= 28);
  take((y, x) => y >= 37 && x >= 33);
  // THE ARM: a closed round shoulder with its own outline; the chest has a straight side of its own under it
  ['....jjjj.', '...jg22gj', '..jg2444j', '..j44444j', '.jg4444gj', '.0g444gj.', '.00g40j..'].forEach((t, k) => { armG[26 + k].fill('.', 0, 22); paint(armG, 26 + k, 12, t.replace(/\./g, ' ')); });
  const side = (y, x, t) => { paint(g, y, x, t); paint(g, y, W - x - t.length, [...t].reverse().join('')); };
  for (let y = 26; y <= 32; y++) side(y, 20, y === 26 ? '0g' : 'jg');
  // his neck (behind the head)
  for (let y = 15; y <= 20; y++) paint(g, y, 25, `0g44${'cdhcdh'[y - 15].repeat(4)}44g0`);
  // ---- faces. One mouth, that gets taller; eyes are plain light, never an iris.
  const eyes = (gg, map) => gg.map((q, y) => q.map((c, x) => ((y === 12 || y === 13) && map[c] ? map[c] : c)));
  const shut = eyes(headG, { b: 'g' }); paint(shut, 13, 26, 'aaa'); paint(shut, 13, 33, 'aaa');
  const glare = eyes(headG, { b: 'c' });
  const mouth = (face, rows) => { const out = copy(add(face, 0)); rows.forEach((t, k) => paint(out, 19 + k, 25, t)); return out; };
  const TOP = '0cacaccacac0', LOW = '0cacaccacac0', CHIN = ['jg44444444gj', ' jjjjjjjjjj '];
  const half = (l) => [TOP, l, LOW, ...CHIN], wide = (rows) => [TOP, ...rows, LOW, ...CHIN];
  const faces = [
    shut, glare,
    mouth(glare, half('0aafbbbbfaa0')), mouth(glare, half('0afbbccbbfa0')), // lightning gathers behind the teeth
    mouth(glare, wide(['0caaaaaaaac0', '0aaaaaaaaaa0', '0aa6666666a0'.replace('6666666a', '666666aa')])), // the roar
    mouth(glare, wide(['0aafbbbbfaa0', '0afbbccbbfa0', '0aafbbbbfaa0'])), mouth(glare, wide(['0afbbccbbfa0', '0fbbccccbbf0', '0afbbccbbfa0'])), // the breath
    mouth(shut, half('0aaaaaaaaaa0')), // hurt
  ];
  // ---- the belly plates light up from the bottom to the top as the lightning climbs
  const plates = (a, b) => g.map((q, y) => q.map((c, x) => (y >= a && y <= b && x >= 28 && x <= 33 && 'cdh'.includes(c) ? { c: 'c', d: 'b', h: 'f' }[c] : c)));
  const bellies = [plates(31, 37), plates(25, 32), plates(15, 28), plates(15, 37)];
  // ---- hands: claws spread wide, claws full of lightning
  const spread = copy(armG); ['0g444g4g0', '35g5g535 ', '35 5  53 ', ' 3 3  3  '].forEach((t, k) => { spread[33 + k].fill('.', 0, 22); paint(spread, 33 + k, 12, t); });
  const charged = spread.map((q, y) => q.map((c) => (y >= 34 && c === '5' ? 'b' : y >= 34 && c === '3' ? 'f' : c)));
  const at = (x, y) => [OX + BX + x, OY + BY + y], P = (gg, a, extra) => part(gg, pal, OX + BX, OY + BY, a, extra);
  return {
    body: P(g, at(30.5, 34), bellies),
    armL: P(armG, at(17.5, 29), [spread, charged]), armR: P(flip(armG), at(43.5, 29), [spread, charged].map(flip)),
    head: P(headG, at(30.5, 19), faces),
  };
}
const FACE = { shut: 1, glare: 2, spark1: 3, spark2: 4, roar: 5, breath1: 6, breath2: 7, hurt: 8 };
const BELLY = { low: 1, mid: 2, high: 3, all: 4 };
const SPREAD = 1, CHARGED = 2;

// `held` (ms): 0 = smooth; 120 = BLOCKY, about 8 pictures a second: every pose is held that long, then jumps to the next, and moves
// in whole art pixels only (user, about his flying: 'if we can do the animation blocky with less fps').
export function vharox(_, held = 0) {
  const at = (x, y) => [OX + x, OY + y], P = (pics, a, low = 0) => part(pics[0], pal, OX, OY + low, a, pics.slice(1));
  const flip = (gg) => gg.map((q) => [...q].reverse());
  const b = bodyParts(), legPics = LEG_ORDER.map(([u, o]) => legPic(u, o));
  const parts = {
    wingL: P(wingPics, at(43, 60)), wingR: P(wingPics.map(flip), at(61, 60)),
    tailS: P(TAILS.map((n) => tailPic(POSES.small, n)), at(61, 72)), tailB: P(TAILS.map((n) => tailPic(POSES.big, n)), at(61, 77)),
    legL: P(legPics, at(45, 71), LOW), legR: P(legPics.map(flip), at(59, 71), LOW), body: b.body, armL: b.armL, armR: b.armR, head: b.head,
  };
  // ---- one pose. wing: level (or [left, right], or 'fold'); lit: 0 / 1 / 2 lightning in the wings; tails: [small, big] pictures;
  // head [angle, x, y, face]; l / r (arms) [angle out, out, down, hand]; feet [out, down] (the hip stays put); chest [y, belly picture]
  let peek = null, heading = null; // the wing levels a moment later (set by film)
  const he = ({ Y = 0, wing = 0, lit = 0, tail = [0, 0], head = [], l = [], r: right = l, feet = [0, 0], chest = [0, 0] }) => {
    const now = Array.isArray(wing) ? wing : [wing, wing], [pa, pz] = now.map((u, i) => wingAt(u, lit, heading && typeof heading[i] === 'number' ? heading[i] : u));
    if (peek) { peek = now; return {}; }
    const [cy, cp = 0] = chest;
    // the hip goes where the belly goes; the foot keeps its own height
    const leg = legPicAt(cy - feet[1], feet[0]);
    return {
      Y, wingL: [0, 0, cy, pa], wingR: [0, 0, cy, pz], tailS: [0, 0, 0, tail[0]], tailB: [0, 0, 0, tail[1]],
      legL: [0, 0, cy, leg], legR: [0, 0, cy, leg], body: [0, 0, cy, cp],
      armL: [l[0] || 0, -(l[1] || 0), cy + (l[2] || 0), l[3] || 0], armR: [-(right[0] || 0), right[1] || 0, cy + (right[2] || 0), right[3] || 0],
      head: [head[0] || 0, head[1] || 0, cy + (head[2] || 0), head[3] || 0],
    };
  };
  let each = 0; // the real length of one held picture in the clip being made (0 = smooth)
  const whole = (o) => Object.fromEntries(Object.entries(o).map(([n, v]) => [n, n === 'Y' ? Math.round(v) : [v[0], Math.round(v[1] || 0), Math.round(v[2] || 0), v[3]]]));
  const film = (length, step, f, hitAt) => {
    const n = Math.round(length / (held || step)); each = held ? length / n : 0;
    const pose = (t) => { peek = true; f(t + 12); heading = peek; peek = null; const o = f(t); heading = null; return held ? whole(o) : o; };
    const clip = { length, hitAt, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, held ? 'hold' : 'linear', pose((length * i) / n)]) };
    each = 0; return clip;
  };
  // a value along [time, value] marks, eased
  const go = (t, ...marks) => { if (t <= marks[0][0]) return marks[0][1]; for (let i = 1; i < marks.length; i++) if (t < marks[i][0]) { const [t0, v0] = marks[i - 1], [t1, v1] = marks[i], q = 0.5 - Math.cos(((t - t0) / (t1 - t0)) * Math.PI) / 2; return lerp(v0, v1, q); } return marks.at(-1)[1]; };
  const pick = (t, ...marks) => { let v = marks[0][1]; for (const [at0, x] of marks) if (t >= at0) v = x; return v; }; // steps, no in-between
  const wave = (t, ms, shift = 0) => Math.sin((t / ms + shift) * Math.PI * 2);
  const count = (t, ms) => Math.floor(t / Math.max(ms, each) + 0.001); // (blocky: a flicker changes with every picture, never faster)
  const flick = (t, ms = 70) => 1 + (count(t, ms) % 2);
  const shake = (t, amount) => (count(t, 45) % 2 ? amount : -amount) * (each ? 1.6 : 1);
  // THE WINGBEAT: a quick push down, a slower lift, nearly the whole way; the body rises on the push
  const beat = (t, ms, size = 1) => { const q = (t / ms) % 1, u = q < 0.38 ? go(q, [0, -0.9], [0.38, 1.75]) : go(q, [0.38, 1.75], [1, -0.9]); return { wing: clamp(0.4 + (u - 0.4) * size, -1, 2), Y: -1.8 * size * Math.sin((q - 0.22) * Math.PI * 2) }; };
  const calm = (t, ms = 1200) => { const w = beat(t, ms); return { ...w, tail: [sway(wave(t, ms * 2, 0.1)), sway(wave(t, ms * 2))], head: [0, 0, -0.35 * w.Y], l: [4 + 3 * wave(t, ms, 0.3), 0, -0.3 * w.Y], feet: [0, -0.5 * w.Y] }; };
  const STILL = he({});
  const ends = (clip) => { clip.keys[0][2] = STILL; clip.keys[clip.keys.length - 1][2] = STILL; return clip; };

  const anims = {
    // Flying on the spot, eight wingbeats: he blinks, looks about, flexes his claws, and once lightning runs through his wings.
    idle: film(9600, 80, (t) => {
      const c = calm(t), s = t > 5900 && t < 6500;
      const face = (t > 1700 && t < 1840) || (t > 4300 && t < 4420) || (t > 4540 && t < 4660) || (t > 8400 && t < 8540) ? FACE.shut : s ? FACE.glare : 0;
      const look = go(t, [2300, 0], [2600, -5], [3300, -5], [3700, 5], [4200, 5], [4500, 0]), up = go(t, [5500, 0], [5900, -2], [6500, -2], [6900, 0]);
      const hand = go(t, [7200, 0], [7450, 26], [8000, 26], [8300, 0]);
      return he({ ...c, lit: s ? flick(t, 90) : 0, tail: s ? [T['rest*'], T['rest*']] : c.tail, head: [look, 0, c.head[2] + up, face], l: [c.l[0] + hand, 0, c.l[2], hand > 13 ? SPREAD : 0] });
    }),
    walk: film(720, 60, (t) => { const c = calm(t, 720), w = beat(t, 720, 1.15); return he({ ...c, ...w, tail: [sway(wave(t, 720, 0.1)), sway(wave(t, 720))], head: [0, 0, 0.6 - 0.4 * w.Y], feet: [-0.5, -0.6 * w.Y] }); }),
    // CLAW SWIPE: he rears, one claw goes up and out, then both hands rip down
    attack: ends(film(700, 35, (t) => {
      const a = go(t, [0, 0], [200, 105], [260, 108], [340, -22], [430, -18], [640, 0]), Y = go(t, [0, 0], [210, -4], [340, 3], [460, 2], [660, 0]);
      const b2 = go(t, [0, 0], [220, 30], [340, -10], [640, 0]);
      return he({ Y, wing: go(t, [0, 0], [220, -1], [350, 2], [470, 1.6], [680, 0]), tail: [T[t < 240 ? 'in5' : t < 480 ? 'out' : 'rest'], T[t < 240 ? 'in' : t < 480 ? 'out' : 'rest']], head: [0, 0, go(t, [0, 0], [210, -2], [340, 3], [640, 0]), pick(t, [0, 0], [100, FACE.glare], [290, FACE.roar], [480, FACE.glare], [620, 0])], l: [a, 0, go(t, [0, 0], [210, -2], [340, 4], [640, 0]), pick(t, [0, 0], [120, CHARGED], [470, SPREAD], [600, 0])], r: [b2, 0, 0, pick(t, [0, 0], [120, SPREAD], [560, 0])] });
    }, 340)),
    // TAIL WHIP: both tails rise over his hip, sparks swelling, and crack down flat
    attack_2: ends(film(760, 38, (t) => {
      const p = (n) => pick(t - n, [-99, 'rest'], [50, 'up5'], [130, 'up'], [210, 'up*'], [340, 'lash5'], [380, 'lash*'], [520, 'lash5'], [600, 'out5'], [690, 'rest']);
      return he({ Y: go(t, [0, 0], [240, -4], [380, 2.5], [520, 1.5], [720, 0]), wing: go(t, [0, 0], [240, 1], [380, -1], [520, -0.6], [740, 0]), tail: [T[p(30)], T[p(0)]], head: [go(t, [0, 0], [240, 6], [390, -4], [700, 0]), 0, go(t, [0, 0], [240, -1.5], [390, 2], [700, 0]), pick(t, [0, 0], [120, FACE.glare], [350, FACE.roar], [560, FACE.glare], [690, 0])], l: [go(t, [0, 0], [240, 24], [390, 40], [700, 0]), 0, 0, pick(t, [0, 0], [150, SPREAD], [600, 0])] });
    }, 380)),
    hurt: { length: 280, keys: [
      [0, 'ease', {}],
      [70, 'ease', { Y: 1, head: [-7, 0, 1.5, FACE.hurt], wingL: [-12, 0, 0], wingR: [12, 0, 0], armL: [20, 0, -1], armR: [-20, 0, -1], tailB: [5, 0, 0], tailS: [-5, 0, 0] }],
      [280, 'ease', {}],
    ] },
    // Down on the floor (also when he is dragged out of the sky): wings folded, tails flat, his head rolls
    stunned: film(1500, 60, (t) => { const b1 = wave(t, 1500); return he({ Y: GROUND + 1, wing: 'fold', tail: [T.limp, T.limp], head: [9 * b1, 0, 3.5 + 0.8 * wave(t, 750), FACE.hurt], l: [-6 + 2 * b1, 0, 1], r: [-6 - 2 * b1, 0, 1], feet: [1.5, -1.5], chest: [0.5 + 0.5 * wave(t, 750), 0] }); }),
    // DEATH: his own lightning runs wild in him, the wings beat twice and fail, he drops with his wings flat on the floor, and the sparks go out one by one
    death: film(3000, 50, (t) => {
      const wild = t < 1100, drop = go(t, [900, -5], [1150, GROUND + 1], [1250, GROUND - 0.5], [1350, GROUND + 1]);
      const Y = t < 900 ? go(t, [0, 0], [200, -3], [420, -1], [640, -6], [900, -5]) : drop;
      return he({ Y, wing: t < 1100 ? go(t, [0, 0], [180, -1], [400, 1.6], [620, -1], [880, 1.2], [1100, -0.8]) : go(t, [1100, -0.8], [1300, 2]), lit: wild && t > 120 ? flick(t, 60) : 0,
        tail: [T[pick(t, [0, 'up5'], [200, 'up*'], [500, 'lash*'], [760, 'up*'], [1050, 'lash5'], [1300, 'rest+'], [1700, 'limp5'], [1950, 'limp']) ], T[pick(t, [0, 'out'], [150, 'lash*'], [430, 'up*'], [700, 'lash*'], [1000, 'up5'], [1250, 'rest*'], [1500, 'rest+'], [2150, 'limp5'], [2400, 'limp'])]],
        head: [wild ? shake(t, 4) : go(t, [1100, 0], [1400, -6], [1900, 5], [2500, 13]), 0, go(t, [0, 0], [300, -3], [900, -3], [1150, 4], [1300, 1], [1700, 2], [2300, 7], [2420, 6], [2560, 7]), pick(t, [0, FACE.hurt], [120, FACE.breath1], [200, FACE.breath2], [300, FACE.breath1], [420, FACE.breath2], [560, FACE.breath1], [700, FACE.breath2], [860, FACE.roar], [1150, FACE.hurt], [1500, FACE.spark1], [1600, FACE.hurt], [1900, FACE.shut])],
        l: [go(t, [0, 0], [200, 60], [900, 50], [1200, -8], [1700, -10]), 0, go(t, [1000, 0], [1300, 2], [2300, 3]), pick(t, [0, 0], [120, CHARGED], [1000, SPREAD], [1500, 0])],
        feet: [go(t, [900, 0], [1200, 2.5]), go(t, [0, 0], [400, 1], [900, 1], [1150, -1], [2300, -5]), go(t, [1150, 0], [1500, 5])], chest: [go(t, [1100, 0], [1300, 1.5], [2300, 4]), wild ? pick(t, [0, 0], [120, BELLY.all]) : pick(t, [1100, BELLY.high], [1350, BELLY.low], [1700, 0])] });
    }),

    // THUNDER BREATH: the lightning climbs his belly plate by plate, the wings go up lit...
    windup_thunder_breath: film(900, 45, (t) => { const on = t > 560; return he({ Y: go(t, [0, 0], [420, -5]) + (on ? shake(t, 0.4) : 0), wing: go(t, [0, 0], [420, -1]), lit: t > 380 ? flick(t) : 0, tail: [T[t < 300 ? 'up5' : on ? 'up*' : 'up'], T[t < 340 ? 'up5' : on ? 'up*' : 'up']], head: [on ? shake(t, 1.5) : 0, 0, go(t, [0, 0], [420, -4]), pick(t, [0, 0], [60, FACE.glare], [420, FACE.spark1], [500, FACE.spark2], [580, FACE.spark1], [660, FACE.spark2], [740, FACE.spark1], [820, FACE.spark2])], l: [go(t, [0, 0], [420, 38]), 0, -1, t > 200 ? SPREAD : 0], feet: [0, go(t, [0, 0], [420, 1.5])], chest: [0, pick(t, [0, 0], [120, BELLY.low], [280, BELLY.mid], [440, BELLY.high])] }); }),
    // ...and he throws his head down and lets it all out
    release_thunder_breath: film(1100, 50, (t) => { const f = t < 720; return he({ Y: go(t, [0, -5], [110, 3], [720, 1.5], [1000, 0]) + (f ? shake(t, 0.35) : 0), wing: go(t, [0, -1], [120, 2], [260, 1], [720, 1], [1040, 0]), lit: f ? flick(t, 60) : 0, tail: f ? [T['lash*'], T['lash*']] : [T.out5, T[t < 900 ? 'lash5' : 'out5']], head: [f ? shake(t, 1.2) : 0, 0, go(t, [0, -4], [110, 4], [720, 3], [1000, 0]), f ? (Math.floor(t / 50) % 2 ? FACE.breath1 : FACE.breath2) : t < 880 ? FACE.roar : t < 1000 ? FACE.glare : 0], l: [go(t, [0, 38], [120, 60], [720, 52], [1000, 0]), 0, 0, t < 850 ? (f ? CHARGED : SPREAD) : 0], feet: [go(t, [0, 0], [120, 1], [720, 1], [1000, 0]), go(t, [0, 1.5], [110, -1.5], [720, -1], [1000, 0])], chest: [0, f ? BELLY.high : 0] }); }),
    // second version: he curls up around the charge, then sweeps the breath from one side to the other
    windup_thunder_breath_2: film(900, 45, (t) => { const on = t > 560; return he({ Y: go(t, [0, 0], [380, 3]) + (on ? shake(t, 0.4) : 0), wing: t < 160 ? go(t, [0, 0], [160, -0.5]) : 'fold', tail: [T[on ? 'rest*' : 'in'], T[on ? 'rest*' : 'in']], head: [go(t, [0, 0], [400, 11]) + (on ? shake(t, 1.5) : 0), 0, go(t, [0, 0], [380, 3]), pick(t, [0, 0], [60, FACE.glare], [420, FACE.spark1], [500, FACE.spark2], [580, FACE.spark1], [660, FACE.spark2], [740, FACE.spark1], [820, FACE.spark2])], l: [go(t, [0, 0], [380, -20]), 0, 1, on ? CHARGED : 0], feet: [0, go(t, [0, 0], [380, -2.5])], chest: [go(t, [0, 0], [380, 1]), pick(t, [0, 0], [120, BELLY.low], [280, BELLY.mid], [440, BELLY.high])] }); }),
    release_thunder_breath_2: film(1250, 50, (t) => { const f = t < 860; return he({ Y: go(t, [0, 3], [120, -4], [860, -2], [1150, 0]) + (f ? shake(t, 0.35) : 0), wing: go(t, [0, -0.5], [120, -1], [860, -0.6], [1150, 0]), lit: f ? flick(t, 60) : 0, tail: f ? [T['up*'], T[t < 430 ? 'up*' : 'rest*']] : [T.up5, T.out5], head: [go(t, [0, 11], [100, 16], [430, 0], [780, -16], [860, -15], [1120, 0]), 0, go(t, [0, 3], [110, 1], [430, 4], [780, 1], [1120, 0]), f ? (Math.floor(t / 50) % 2 ? FACE.breath1 : FACE.breath2) : t < 1000 ? FACE.roar : t < 1130 ? FACE.glare : 0], l: [go(t, [0, -20], [120, 45], [860, 40], [1150, 0]), 0, 0, t < 1000 ? SPREAD : 0], feet: [0, go(t, [0, -2.5], [120, 1.5], [860, 1], [1150, 0])], chest: [0, f ? BELLY.high : 0] }); }),

    // STATIC FIELD: he pulls everything in, crackling... and throws it all open
    windup_static_field: film(600, 40, (t) => { const on = t > 330; return he({ Y: go(t, [0, 0], [260, 2]) + (on ? shake(t, 0.4) : 0), wing: t < 110 ? go(t, [0, 0], [110, -0.5]) : 'fold', tail: [T[t < 200 ? 'in' : 'rest*'], T[t < 200 ? 'in' : 'rest*']], head: [on ? shake(t, 1.5) : 0, 0, go(t, [0, 0], [260, 3]), pick(t, [0, 0], [80, FACE.shut])], l: [go(t, [0, 0], [260, -26]), 0, go(t, [0, 0], [260, -2]), on ? CHARGED : 0], feet: [-0.5, go(t, [0, 0], [260, -2])], chest: [go(t, [0, 0], [260, 0.8]), on ? BELLY.mid : 0] }); }),
    release_static_field: film(1000, 40, (t) => { const f = t < 560; return he({ Y: go(t, [0, 2], [100, -5], [560, -3], [900, 0]), wing: go(t, [0, -0.5], [100, 0], [180, -0.4], [280, 0], [560, 0], [760, 0.7], [960, 0]), lit: f ? flick(t, 60) : 0, tail: f ? [T['up*'], T['up*']] : [T.up5, T[t < 760 ? 'up5' : 'rest']], head: [0, 0, go(t, [0, 3], [100, -4], [560, -3], [900, 0]), t < 600 ? FACE.roar : t < 800 ? FACE.glare : 0], l: [go(t, [0, -26], [100, 82], [560, 74], [900, 0]), 0, go(t, [0, -2], [100, -1], [900, 0]), f ? CHARGED : t < 780 ? SPREAD : 0], feet: [go(t, [0, 0], [100, 1.5], [560, 1.2], [900, 0]), go(t, [0, -2], [100, 1.5], [560, 1], [900, 0])], chest: [0, f ? BELLY.all : 0] }); }),
    // second version: he rises, and three hard wingbeats push it out in waves
    windup_static_field_2: film(600, 40, (t) => { const on = t > 330; return he({ Y: go(t, [0, 0], [280, -6]) + (on ? shake(t, 0.4) : 0), wing: go(t, [0, 0], [130, 1.4], [320, -1]), lit: on ? flick(t) : 0, tail: [T[t < 160 ? 'up5' : on ? 'up*' : 'up'], T[t < 160 ? 'up5' : on ? 'up*' : 'up']], head: [0, 0, go(t, [0, 0], [280, -2]), t > 80 ? FACE.glare : 0], l: [go(t, [0, 0], [280, 20]), 0, 0, t > 160 ? SPREAD : 0], feet: [0, go(t, [0, 0], [280, 2])], chest: [0, on ? BELLY.all : 0] }); }),
    release_static_field_2: film(1200, 40, (t) => { const f = t < 840, q = (t % 280) / 280; return he({ Y: f ? -5 + (q < 0.4 ? go(q, [0, 0], [0.4, 5]) : go(q, [0.4, 5], [1, 0])) : go(t, [840, -5], [1120, 0]), wing: f ? (q < 0.4 ? go(q, [0, -1], [0.4, 2]) : go(q, [0.4, 2], [1, -1])) : go(t, [840, -1], [1000, 0.6], [1160, 0]), lit: f && q > 0.2 && q < 0.85 ? flick(t, 60) : 0, tail: f ? (q > 0.3 && q < 0.8 ? [T['lash*'], T['lash*']] : [T.up5, T.up5]) : [T.out5, T[t < 1000 ? 'out' : 'out5']], head: [0, 0, f ? (q < 0.4 ? go(q, [0, -2], [0.4, 2]) : go(q, [0.4, 2], [1, -2])) : go(t, [840, -2], [1120, 0]), f ? (q > 0.2 && q < 0.8 ? FACE.roar : FACE.glare) : t < 1000 ? FACE.glare : 0], l: [f ? 20 + (q < 0.4 ? go(q, [0, 0], [0.4, 40]) : go(q, [0.4, 40], [1, 0])) : go(t, [840, 20], [1120, 0]), 0, 0, f ? CHARGED : 0], feet: [0, f ? go(q, [0, 2], [0.4, -1], [1, 2]) : go(t, [840, 2], [1120, 0])], chest: [0, f ? BELLY.all : 0] }); }),

    // TAKES TO THE SKY: he crouches, and two huge beats throw him up (the scene lifts him)
    release_sky: film(1300, 50, (t) => he({ Y: go(t, [0, 0], [130, 3], [260, -3], [620, 1], [760, -3], [1200, 0]), wing: go(t, [0, 0], [130, -1], [280, 2], [560, -1], [740, 2], [1000, -0.5], [1280, 0]), tail: [T[pick(t, [0, 'in'], [180, 'limp5'], [560, 'out'], [740, 'limp5'], [1050, 'rest'])], T[pick(t, [0, 'in'], [180, 'limp5'], [560, 'out'], [740, 'limp5'], [1050, 'rest'])]], head: [0, 0, go(t, [0, 0], [130, 2.5], [280, -3], [900, -3], [1200, 0]), pick(t, [0, FACE.glare], [180, FACE.roar], [700, FACE.glare], [1150, 0])], l: [go(t, [0, 0], [130, 20], [280, -14], [900, -10], [1200, 0]), 0, 0, 0], feet: [go(t, [130, 1], [280, -1], [1200, 0]), go(t, [0, 0], [130, -2.5], [280, 3], [900, 2], [1200, 0]), go(t, [130, 0], [280, -6], [900, -5], [1200, 0])] })),
    // each bolt he calls down while he is up there: a flash through the wings, one claw comes down
    release_lightning: film(560, 40, (t) => he({ Y: go(t, [0, 0], [120, -2], [220, 2], [520, 0]), wing: go(t, [0, 0], [120, -1], [230, 1], [540, 0]), lit: t < 380 ? flick(t, 60) : 0, tail: t < 380 ? [T['up*'], T['rest*']] : [T.up5, 0], head: [0, 0, go(t, [0, 0], [120, -2], [220, 1.5], [520, 0]), t < 420 ? FACE.glare : 0], l: [go(t, [0, 0], [120, 100], [230, -14], [500, 0]), 0, 0, t < 420 ? CHARGED : 0], r: [go(t, [0, 0], [120, 14], [500, 0]), 0, 0, 0] })),
    release_lightning_2: film(560, 40, (t) => he({ Y: go(t, [0, 0], [120, -2], [220, 2], [520, 0]), wing: go(t, [0, 0], [120, 1], [230, -1], [540, 0]), lit: t < 380 ? flick(t, 60) : 0, tail: t < 380 ? [T['rest*'], T['up*']] : [0, T.up5], head: [0, 0, go(t, [0, 0], [120, -2], [220, 2.5], [520, 0]), t < 100 ? FACE.glare : t < 380 ? FACE.roar : t < 460 ? FACE.glare : 0], r: [go(t, [0, 0], [120, 100], [230, -14], [500, 0]), 0, 0, t < 420 ? CHARGED : 0], l: [go(t, [0, 0], [120, 14], [500, 0]), 0, 0, 0] })),
  };
  if (held) anims.hurt = { length: 280, keys: [[0, 'hold', anims.hurt.keys[1][2]], [held, 'hold', { Y: 0, head: [-3, 0, 1, FACE.hurt] }], [280, 'hold', {}]] };
  return { parts, anims, height: 48 };
}
