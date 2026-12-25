// MORTHUL'S BIG SKELETONS: PARTS + CLIPS (user OK'd both looks 2026-12-25: 'Yes, animate both'). Looks: bone-army-final.mjs
// (abomination), bone-dragon-designs.mjs PICKED (dragon). Wings, arms, tail, jaws and legs are PICTURES drawn per pose (`frame`
// tracks), not turned sprites. TOP-DOWN: they face the player, no side steps, no sideways lunges; the scene does the 'forward'.
// Usage: node scripts/art/boss-draw/bone-army-anims.mjs [--apply]
//   -> docs/proposals/art-redraw/bone-army/{bone_abomination,skeleton_dragon}-anims.json; --apply also writes enemies.json.
import fs from 'node:fs';
import { canvas, typed, tube, curve, W, lerp } from './kit.mjs';
import { build, part } from '../anim-kit.mjs';
import { ABOM } from './bone-army-final.mjs';
import { DRAGON } from './bone-dragon-designs.mjs';
const COL = { k: '7a4e2e', b: 'efe6cf', s: 'b8ac90', '#': '1a1020', g: '8cc24a', G: '4f8f3a', y: 'c8e87a' };
const PAL = Object.values(COL).map((h) => '0x' + h), K = Object.fromEntries(Object.entries(COL).map(([a, h]) => [a, '0x' + h]));
const T = [K.b, K.b, K.s];
const chk = (rows) => { for (const r of rows) if (r.length !== rows[0].length) throw new Error(`'${r}' is ${r.length}, not ${rows[0].length}`); return rows; };
const put = (cv, rows, x, y, twin) => cv.lay(typed(chk(rows), K, x, y), null, twin);
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));
const limb = (cv, pts, twin) => cv.lay(tube(pts, T), K.k, twin);
// one picture = a drawing on the shared grid; the other side = the same picture mirrored
const pic = (draw) => { const cv = canvas(); draw(cv); return cv.g.map((r) => r.map((q) => (q ? PAL.indexOf(q).toString(36) : '.'))); };
const mirror = (g) => g.map((r) => [...r].reverse());
const FLOOR = 80; // grid row under the feet
const make = (pics, anchor) => part(pics[0], PAL, -W / 2, -FLOOR, [anchor[0] - W / 2, anchor[1] - FLOOR], pics.slice(1));
function spine(cv, pts, ring = 4) { // a tail of vertebrae: a shade ring between two
  const line = curve(pts); let run = 0; const at = line.map((p, i) => (i ? (run += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])) : 0));
  const m = tube(pts, T);
  for (const key of m.keys()) { const [x, y] = key.split(',').map(Number); let best = 1e9, a = 0; line.forEach((p, i) => { const d = (p[0] - x - 0.5) ** 2 + (p[1] - y - 0.5) ** 2; if (d < best) { best = d; a = at[i]; } }); if (a % ring < 1.1) m.set(key, K.s); }
  cv.lay(m, K.k);
}
// Other eyes / an open jaw on a skull's rows (left half or whole): the letters inside the sockets change.
const eyes = (rows, map) => rows.map((r) => map.reduce((q, [a, b]) => q.split(a).join(b), r));

// ================================================ SKELETON DRAGON ================================================
const WINGS = { // elbow, wrist, tip, the ends of the four blades (left side)
  rest: [[36, 49], [25, 44], [19, 48], [[34, 71], [27, 69], [20, 64], [15, 57]]],
  up1: [[36, 46], [26, 37], [20, 38], [[30, 65], [22, 61], [16, 54], [13, 46]]],
  up2: [[37, 43], [30, 31], [24, 29], [[27, 58], [19, 52], [15, 44], [15, 35]]],
  low1: [[35, 52], [24, 52], [18, 57], [[34, 74], [28, 76], [21, 73], [15, 67]]],
  low2: [[36, 56], [28, 60], [22, 66], [[38, 77], [33, 79], [27, 79], [21, 76]]],
};
function wings([el, wr, tip, ends]) {
  return pic((cv) => {
    ends.forEach((e, i) => { const t = 0.1 + i * 0.3, a = [lerp(el[0], wr[0], t), lerp(el[1], wr[1], t)], r = 1.8 - i * 0.05; limb(cv, [[...a, r], [lerp(a[0], e[0], 0.6), lerp(a[1], e[1], 0.6), r + 0.3], [...e, 0.8]], true); });
    limb(cv, [[46, 59, 2.4], [...el, 2.6], [...wr, 2.1], [...tip, 1.2]], true);
  });
}
const wingHeap = pic((cv) => { // the blades and arm bones lie on the floor
  for (const [a, b, r] of [[[30, 74], [19, 76], 2], [[40, 77], [25, 78], 2]]) limb(cv, [[...a, r], [...b, 1.6]], true);
  limb(cv, [[46, 73, 2.2], [36, 70, 2.4], [27, 75, 1.8]], true);
});
const TAILS = [
  [[52, 68, 2.4], [55, 74, 2.1], [61, 78, 1.8], [67, 77, 1.4], [70, 73, 0.8]], // rest
  [[52, 68, 2.4], [54, 74, 2.1], [58, 78, 1.8], [64, 78, 1.4], [68, 75, 0.8]],
  [[52, 68, 2.4], [56, 73, 2.1], [63, 76, 1.8], [69, 74, 1.4], [71, 69, 0.8]],
  [[52, 68, 2.4], [52, 72, 2.1], [53, 76, 1.8], [54, 79, 1.3], [55, 81, 0.8]], // hangs limp
  [[52, 76, 2.2], [59, 78, 2], [66, 78, 1.8], [73, 78, 1.4], [78, 76, 0.8]], // on the floor
].map((t) => pic((cv) => spine(cv, t)));
const RIBS = ['..kkkkkkk', '.kbbbbbbb', 'kbb####bb', 'kbbbbbbbb', '.kb####bb', '.kbbbbbbb', '..kb###bb', '...kbbbbb', '....kkkkk'];
const CLAW = ['.kkkk.', 'kbbbsk', 'kbkbkb', '.k.k.k'], GRAB = ['.kkkkk.', 'kbbbbsk', 'kbbbbsk', 'kbkbkbk', 'kbkbkbk', '.k.k.k.'];
const body = (knee, foot, claw = CLAW) => pic((cv) => { put(cv, RIBS, 43, 57, true); limb(cv, [[47, 65, 1.8], [...knee, 1.5]], true); put(cv, claw, foot[0], foot[1], true); });
const BODIES = [body([45, 70], [41, 70]), body([43, 68], [39, 67]), body([42, 69], [37, 70], GRAB),
  pic((cv) => { put(cv, ['....kkkkkk', '..kkbbbbbb', '.kbb###bbb', 'kbbbbbbbbb', 'kbb####bbb', 'kkkkkkkkkk'], 42, 74, true); put(cv, ['.kkk..', 'kbbbkk', 'kbkbkb'], 35, 77, true); })]; // ribs in a heap
const jaw = (inside, teeth = true) => DRAGON.slice(0, 16).concat(['....kb#b#b#', '....k#' + inside[0], '....k#' + inside[1], ...(inside[2] ? ['....k#' + inside[2]] : []), teeth ? '.....k#b#b#' : '.....k' + '#####', '.....kbbbbb', '......kssss', '.......kkkk']);
const BLAZE = [['kb###k', 'kbg##k'], ['#gy#', 'gyyg'], ['ss###b', 'ss#gGb']], DARK = [['#gy#', '####']], DIM = [['#gy#', '##G#']], SHUT = [['kb###k', 'kbbbbk'], ['s#gy#', 's####'], ['ss###b', 'ssbbbb']];
const HEADS = [
  DRAGON, eyes(DRAGON, BLAZE), jaw(['#####', '#####']), eyes(jaw(['##ggg', '#GgyG']), BLAZE), eyes(jaw(['ggyyy', 'gyyyy', '#gyyy']), BLAZE), // 0 rest, 1 blaze, 2 open, 3 green glow, 4 breathing
  eyes(DRAGON, SHUT), eyes(jaw(['#####', '#####']), DIM), eyes(DRAGON, DARK), // 5 hurt, 6 dazed, 7 dead
].map((rows) => pic((cv) => { limb(cv, [[46, 46, 2.2], [40, 42, 2], [35, 39, 1.7], [33, 35, 1.2]], true); put(cv, rows, W / 2 - 11, 41, true); }));
// the BONE BREATH: green soul fire out of the open jaw, down toward the squad; its own part, empty in every other clip
const EMPTY = pic(() => {});
const flame = (len, wide, seed) => pic((cv) => {
  const rnd = (n) => { const q = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return q - Math.floor(q); };
  for (let y = 0; y < len; y++) { const p = y / len, half = 3 + wide * p ** 0.8 * (p > 0.85 ? 0.8 : 1);
    for (let x = -Math.ceil(half); x < half; x++) { const q = Math.abs(x + 0.5) / half, edge = q + rnd(y * 3 + Math.floor(x / 2)) * 0.35 + (p > 0.7 ? (p - 0.7) * 1.6 : 0);
      if (edge < 0.45) cv.put(52 + x, 60 + y, K.y); else if (edge < 0.85) cv.put(52 + x, 60 + y, K.g); else if (edge < 1.1) cv.put(52 + x, 60 + y, K.G); } }
});
const FIRE = [EMPTY, flame(7, 2, 1), flame(15, 7, 2), flame(22, 11, 3), flame(22, 12, 4), flame(22, 11, 5)];
function dragon() {
  const parts = { tail: make(TAILS, [52, 68]), wings: make([...Object.values(WINGS).map(wings), wingHeap], [52, 60]), body: make(BODIES, [52, 66]), head: make(HEADS, [52, 57]), breath: make(FIRE, [52, 60]) };
  const R = 0, U1 = 1, U2 = 2, L1 = 3, L2 = 4, HEAP = 5; // wing pictures
  const p = (Y, w, extra = {}) => ({ Y, wings: [0, 0, 0, w], ...extra });
  // one flap: the body sinks while the wings go up and is pushed up by the down stroke
  const flap = (seq, step, up, head = 0) => seq.map((w, i) => [i * step, 'ease', p([0, up * 0.6, up, up * 0.4, 0, -up * 0.7, -up, -up * 0.5, 0][i], w, { head: [0, 0, head * [0, -0.4, -1, -0.5, 0, 0.5, 1, 0.5, 0][i], 0], tail: [0, 0, 0, [0, 1, 1, 0, 0, 2, 2, 2, 0][i]], body: [0, 0, 0, [0, 0, 1, 1, 0, 0, 0, 0, 0][i]] })]);
  const FULL = [R, U1, U2, U1, R, L1, L2, L1, R];
  const A = {};
  A.idle = { length: 1040, keys: flap([R, U1, U1, U1, R, L1, L1, L1, R], 130, 1, 0.8) };
  A.walk = { length: 680, keys: flap(FULL, 85, 1.8, 1) };
  // bite: rears up with its wings high, then drops on the target with claws and jaws, wings beating down
  A.attack = { length: 560, hitAt: 270, keys: [[0, 'ease', p(0, R)], [80, 'ease', p(-1, U1, { head: [0, 0, -1, 1], body: [0, 0, 0, 1] })], [180, 'ease', p(-3, U2, { head: [0, 0, -2, 2], body: [0, 0, 0, 1], tail: [0, 0, 0, 1] })],
    [235, 'ease', p(0, R, { head: [0, 0, 2, 2], body: [0, 0, 1, 2], tail: [0, 0, 0, 2] })], [270, 'ease', p(3, L1, { head: [0, 0, 4, 1], body: [0, 0, 1, 2], tail: [0, 0, 0, 2] })], [350, 'ease', p(3, L2, { head: [0, 0, 3, 1], body: [0, 0, 1, 2], tail: [0, 0, 0, 2] })],
    [430, 'ease', p(1, L1, { head: [0, 0, 1, 0] })], [500, 'ease', p(0, R)], [560, 'ease', p(0, R)]] };
  A.hurt = { length: 260, keys: [[0, 'ease', {}], [50, 'ease', { Y: -1, head: [0, 0, -2, 5], tail: [0, 0, 0, 1] }], [130, 'ease', { Y: 0.5, head: [0, 0, 1, 5] }], [200, 'ease', { head: [0, 0, 0, 5] }], [260, 'ease', {}]] };
  A.stunned = { length: 1000, keys: [[0, L2, 0, 2], [250, L1, 1, 3], [500, L2, 0, 2], [750, L1, -1, 1], [1000, L2, 0, 2]].map(([t, w, x, y]) => [t, 'ease', p(2, w, { head: [x * 3, x, y, 6], tail: [0, 0, 0, 3] })]) };
  const HEAPED = { wings: [0, 0, 6, HEAP], body: [0, 0, 6, 3], tail: [0, 0, 6, 4] }; // 6 = its hover in art pixels: down on the floor
  A.death = { length: 1150, keys: [[0, 'ease', p(0, U1, { head: [0, 0, -2, 2], body: [0, 0, 0, 1] })], [150, 'ease', p(-3, U2, { head: [0, 0, -2, 6], body: [0, 0, 0, 1], tail: [0, 0, 0, 1] })], [320, 'ease', p(-2, U1, { head: [-3, 0, 0, 6], tail: [0, 0, 0, 3] })],
    [420, 'ease', p(0, L1, { head: [4, 0, 1, 6], tail: [0, 0, 0, 3] })], [560, 'ease', p(5, L2, { head: [2, 0, 2, 6], tail: [0, 0, 0, 3] })],
    [620, 'ease', { ...HEAPED, head: [0, 0, 12, 7] }], [720, 'ease', { ...HEAPED, head: [0, 0, 22, 7] }], [800, 'ease', { ...HEAPED, head: [4, 1, 19.5, 7] }], [900, 'ease', { ...HEAPED, head: [6, 1, 22, 7] }], [1150, 'ease', { ...HEAPED, head: [6, 1, 22, 7] }]] };
  // BONE BREATH: draws itself up, eyes blaze, the glow grows in its jaw and shakes...
  const held = (h, y, x = 0) => p(-3, U2, { head: [0, x, y, h], body: [0, 0, 0, 1], tail: [0, 0, 0, 2] });
  A.windup_bone_breath = { length: 1200, keys: [[0, 'ease', p(0, R, { head: [0, 0, 0, 1] })], [180, 'ease', p(-1, U1, { head: [0, 0, -1, 1] })], [360, 'ease', held(1, -2)], [560, 'ease', held(2, -3)], [740, 'ease', held(3, -3)], [820, 'ease', held(3, -3, 0.7)], [900, 'ease', held(3, -4, -0.7)], [980, 'ease', held(4, -4, 0.7)], [1050, 'ease', held(3, -4, -0.7)], [1120, 'ease', held(4, -4, 0.7)], [1200, 'ease', held(4, -4)]] };
  // ...then the head comes down and the green fire pours out toward the squad
  const pour = (f, w, x = 0) => p(1, w, { head: [0, x, 3, 4], breath: [0, x, 5, f], tail: [0, 0, 0, 1] });
  A.release_bone_breath = { length: 900, keys: [[0, 'ease', held(4, -4)], [60, 'ease', p(0, R, { head: [0, 0, 2, 4], breath: [0, 0, 4, 1] })], [120, 'ease', pour(2, L1)], [190, 'ease', pour(3, L1)], [260, 'ease', pour(4, L2, 0.5)], [330, 'ease', pour(5, L2, -0.5)], [400, 'ease', pour(3, L1, 0.5)], [470, 'ease', pour(4, L1, -0.5)], [540, 'ease', pour(5, L1)], [600, 'ease', pour(2, R)], [660, 'ease', p(0, R, { head: [0, 0, 2, 3], breath: [0, 0, 4, 1] })], [720, 'ease', p(0, R, { head: [0, 0, 1, 2] })], [900, 'ease', p(0, R)]] };
  return { parts, anims: Object.fromEntries(Object.entries(A).map(([id, c]) => [id, build(parts, c)])) };
}

// ================================================ BONE ABOMINATION ================================================
const FIST = ['..kkkkk..', '.kbbbbsk.', 'kbbbbbbsk', 'kbkbkbbsk', 'kbkbkbssk', '.kkkkkkk.'];
const armPic = (pts, hand, at) => pic((cv) => { limb(cv, pts.map(([x, y], i) => [x, y, [2.5, 2.7, 2.4][i] ?? 2])); if (hand) put(cv, hand, at[0], at[1]); });
const OPEN = ['.kkkkkkk.', 'kbbbbbbsk', 'kbbbbbbsk', 'kbkbkbbsk', 'kbkbkbkk.', '.k.k.k...'];
const ARMS = [
  pic((cv) => put(cv, ABOM.ARM, 36, 63)),                                      // 0 hangs
  armPic([[44, 66], [37, 69], [35, 64]], FIST, [30, 59]),                      // 1 hauled back, fist at the shoulder
  armPic([[44, 65], [36, 64], [35, 58]], FIST, [30, 52]),                      // 2 as high as it goes
  armPic([[44, 66], [37, 69], [40, 74]], FIST, [36, 74]),                      // 3 smashed down in front
  armPic([[44, 67], [40, 71], [39, 75]], OPEN, [34, 74]),                      // 4 dangles
  armPic([[44, 66], [38, 68], [36, 72]], FIST, [31, 72]),                      // 5 out wide
  pic((cv) => { limb(cv, [[43, 75, 2.2], [35, 73, 2.2]]); limb(cv, [[43, 78, 1.9], [36, 78, 2.1]]); }), // 6 loose bones on the floor
];
const LEG = { down: ABOM.LEGS, l: ['...kbsk..kbsk...', '..kbbsk..kbsk...', '.kbbbsk..kbbsk..', '.kkkkkk..kbbbsk.', '.........kkkkkk.'] };
const LEGS = [pic((cv) => put(cv, LEG.down, 44, 75)), pic((cv) => put(cv, LEG.l, 44, 75))]; LEGS.push(mirror(LEGS[1]), EMPTY);
const BODYS = [pic((cv) => put(cv, ABOM.BODY, 44, 65)), pic((cv) => put(cv, ['...kkkkkkkkkk...', '.kkbbbbbbbbbskk.', 'kbb###bbb###bbsk', 'kbbbbbbbbbbbbbsk', 'kkkkkkkkkkkkkkkk'], 44, 75))];
const HBLAZE = [['###bbbb###', '#g#bbbb#g#'], ['#g##', '#yg#'], ['##g#', '#gy#']], HDARK = [['#g##', '####'], ['##g#', '####']];
const ROAR = ABOM.HEAD.slice(0, 12).concat(['..kb#b#b#b#b#bsk..', '..k############k..', '..kb#b#b#b#b#bsk..', '..kkssssssssskkk..', '...kkkkkkkkkkkk...']);
const HEAD3 = [ABOM.HEAD, eyes(ABOM.HEAD, HBLAZE), eyes(ROAR, HBLAZE), eyes(ABOM.HEAD, HDARK), eyes(ROAR, HDARK)].map((r) => pic((cv) => put(cv, r, 43, 50))); // 0 rest, 1 blaze, 2 roar, 3 dark, 4 dark + open
const SBLAZE = [['#g#', 'gyg']], SDARK = [['#g#', '###']];
const chat = (r) => [...r.slice(0, 8), '..k#####sk..', '..kb#b#bsk..', '..kkssssk...', '....kkkk....'];
const SMALLS = [ABOM.SMALL, eyes(ABOM.SMALL, SBLAZE), chat(ABOM.SMALL), eyes(ABOM.SMALL, SDARK), eyes(chat(ABOM.SMALL), SBLAZE)].map((r) => pic((cv) => put(cv, r, 33, 55))); // 0 rest, 1 blaze, 2 jaw open, 3 dark, 4 blaze + open
const SMALLR = [ABOM.SMALL, eyes(ABOM.SMALL, SBLAZE), chat(ABOM.SMALL), eyes(ABOM.SMALL, SDARK), eyes(chat(ABOM.SMALL), SBLAZE)].map((r) => pic((cv) => put(cv, r, 59, 55)));
function abomination() {
  const parts = { headL: make(SMALLS, [40, 65]), headR: make(SMALLR, [64, 65]), legs: make(LEGS, [52, 80]), body: make(BODYS, [52, 75]), armL: make(ARMS, [44, 66]), armR: make(ARMS.map(mirror), [60, 66]), head: make(HEAD3, [52, 65]) };
  // up(y, ...) moves everything above the legs: y = hunch (+ down); [angle, x, y, picture] per part on top of it
  const up = (y, o = {}, x = 0) => { const q = { legs: o.legs || [0, 0, 0, 0] }; for (const n of ['headL', 'headR', 'body', 'armL', 'armR', 'head']) { const e = o[n] || [0, 0, 0, 0]; q[n] = [e[0], e[1] + x, e[2] + y, e[3] || 0]; } return q; };
  const A = {};
  // breathes heavily; the two small skulls bob on their own and chatter now and then
  A.idle = { length: 1800, keys: [[0, 0, 0, 0, 0, 0], [225, 0.4, 0.6, -0.5, 0, 0], [450, 1, 0, -1, 0, 2], [600, 1, -0.3, -0.6, 0, 0], [750, 0.7, -0.6, 0, 0, 2], [900, 0, -0.6, 0.6, 0, 0], [1125, 0.4, 0, 0.6, 0, 0], [1350, 1, 0.8, 0, 2, 0], [1500, 1, 0.8, 0, 0, 0], [1650, 0.6, 0.4, 0, 2, 0], [1800, 0, 0, 0, 0, 0]].map(([t, y, l, r, fl, fr]) => [t, 'ease', up(y, { headL: [0, 0, l, fl], headR: [0, 0, r, fr], armL: [0, 0, -y * 0.4, 0], armR: [0, 0, -y * 0.4, 0] })]) };
  // stomps from foot to foot, facing the player; the heads knock about
  A.walk = { length: 840, keys: [[0, 1, 0, 0, 0], [105, 0, 1, 1, -0.6], [210, -1, 1, 1, -0.6], [315, 0, 1, 0, 0], [420, 1, 0, 0, 0], [525, 0, 2, -1, 0.6], [630, -1, 2, -1, 0.6], [735, 0, 2, 0, 0], [840, 1, 0, 0, 0]].map(([t, y, leg, d, x]) => [t, 'ease', up(y, { legs: [0, 0, 0, leg], headL: [0, 0, -d * 0.8, 0], headR: [0, 0, d * 0.8, 0], armL: [0, 0, -d, 0], armR: [0, 0, d, 0] }, -x)]) };
  // smash: hunches, hauls one fist back over the shoulder, brings it down on the target; the next one with the other fist
  const smash = (a, b, h, g, s) => ({ length: 620, hitAt: 300, keys: [[0, 'ease', up(0)], [90, 'ease', up(1.5, { [a]: [0, 0, 0, 1], [b]: [0, 0, 0, 5], head: [0, 0, 1, 1], [h]: [0, 0, 1, 1], [g]: [0, 0, 0, 1] })], [210, 'ease', up(-0.5, { [a]: [0, 0, 0, 2], [b]: [0, 0, 0, 5], head: [0, s * 0.8, 0, 2], [h]: [0, 0, 2, 1], [g]: [0, 0, -1, 4] })],
    [265, 'ease', up(0.5, { [a]: [0, 0, 0, 1], [b]: [0, 0, 0, 5], head: [0, 0, 1, 2], [h]: [0, 0, 1, 1], [g]: [0, 0, -1, 4] })], [300, 'ease', up(3, { [a]: [0, 0, -1, 3], [b]: [0, 0, 0, 5], head: [0, 0, 2, 2], [h]: [0, 0, -2, 4], [g]: [0, 0, -2, 4] })], [340, 'ease', up(2, { [a]: [0, 0, 0, 3], [b]: [0, 0, 0, 5], head: [0, 0, 1, 2], [h]: [0, 0, 1, 4], [g]: [0, 0, 1, 4] })],
    [430, 'ease', up(2.5, { [a]: [0, 0, -0.5, 3], head: [0, 0, 1, 1], [h]: [0, 0, 0, 1], [g]: [0, 0, 0, 1] })], [530, 'ease', up(1)], [620, 'ease', up(0)]] });
  A.attack = smash('armL', 'armR', 'headL', 'headR', 1);
  A.attack_2 = smash('armR', 'armL', 'headR', 'headL', -1);
  A.hurt = { length: 260, keys: [[0, 'ease', {}], [50, 'ease', { head: [0, 0, -2, 0], headL: [-8, -1, -1, 2], headR: [8, 1, -1, 2], body: [0, 0, 1, 0] }], [130, 'ease', { head: [0, 0, 1, 0], headL: [4, 0, 1, 0], headR: [-4, 0, 1, 0] }], [260, 'ease', {}]] };
  A.stunned = { length: 1200, keys: [[0, 0], [300, 1], [600, 0], [900, -1], [1200, 0]].map(([t, d]) => [t, 'ease', up(2, { armL: [0, 0, 0, 4], armR: [0, 0, 0, 4], head: [d * 6, d, 1 + Math.abs(d) * 0.5, 4], headL: [-6 - d * 6, 0, 1.5 + d, 3], headR: [6 - d * 6, 0, 1.5 - d, 3] })]) };
  // falls apart: the small skulls come off first, the arms drop, the ribs go down, the big skull lands on the heap
  const F = { armL: [0, 0, 0, 6], armR: [0, 0, 0, 6], body: [0, 0, 0, 1], legs: [0, 0, 0, 3] };
  A.death = { length: 1100, keys: [[0, 'ease', up(0, { head: [0, 0, 0, 4] })], [140, 'ease', up(-1.5, { head: [0, 0, -1, 4], headL: [-12, -2, -3, 2], headR: [12, 2, -3, 2], armL: [0, 0, 0, 5], armR: [0, 0, 0, 5] })], [300, 'ease', up(1, { head: [-4, 0, 1, 4], headL: [-40, -6, 4, 3], headR: [30, 5, 1, 3], armL: [0, 0, 0, 4], armR: [0, 0, 0, 4] })],
    [430, 'ease', up(3, { head: [3, 0, 1, 4], headL: [-80, -8, 9, 3], headR: [75, 8, 8, 3], armL: [0, 0, 0, 4], armR: [0, 0, 0, 4] })], [500, 'ease', { ...F, head: [2, 0, 6, 3], headL: [-90, -9, 7, 3], headR: [90, 9, 9.5, 3] }], [590, 'ease', { ...F, head: [0, 0, 12, 3], headL: [-90, -10, 9, 3], headR: [90, 10, 8, 3] }],
    [670, 'ease', { ...F, head: [-3, 0, 9.5, 3], headL: [-90, -11, 9.5, 3], headR: [90, 11, 9.5, 3] }], [780, 'ease', { ...F, head: [-7, -1, 12, 3], headL: [-90, -11, 9.5, 3], headR: [90, 11, 9.5, 3] }], [1100, 'ease', { ...F, head: [-7, -1, 12, 3], headL: [-90, -11, 9.5, 3], headR: [90, 11, 9.5, 3] }]] };
  return { parts, anims: Object.fromEntries(Object.entries(A).map(([id, c]) => [id, build(parts, c)])) };
}

const url = new URL('../../../src/data/enemies.json', import.meta.url), E = JSON.parse(fs.readFileSync(url, 'utf8'));
const LOOK = {
  skeleton_dragon: { ...dragon(), set: { height: 46, hover: 18 }, note: 'It flies: the wings beat all the time. Bone Breath has a wind-up (it draws itself up and glows) and then the green fire.' },
  bone_abomination: { ...abomination(), set: { height: 30 }, note: 'It takes turns between two smashes: left fist, right fist.' },
};
for (const [id, { parts, anims, set, note }] of Object.entries(LOOK)) {
  const d = { ...E[id], ...set, parts, anims };
  fs.writeFileSync(new URL(`../../../docs/proposals/art-redraw/bone-army/${id}-anims.json`, import.meta.url), JSON.stringify({ ...d, id, note }));
  console.log(id, Object.entries(parts).map(([n, p]) => `${n} ${p.w}x${p.h} (${1 + (p.frames || []).length})`).join(', '), '|', Object.keys(anims).join(' '));
  if (process.argv.includes('--apply')) E[id] = d;
}
if (process.argv.includes('--apply')) fs.writeFileSync(url, JSON.stringify(E, null, 2) + '\n');
