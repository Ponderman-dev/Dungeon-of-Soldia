// MORTHUL'S BIG SKELETONS: PARTS + CLIPS (user OK'd both looks 2026-12-25: 'Yes, animate both'). Looks: bone-army-final.mjs
// (abomination), bone-dragon-designs.mjs PICKED (dragon). FEW PICTURES (user: 'Limit the pixel
// animation on these two, they are minion, I reserve most pixel animation for bosses'; round 1 had 25+ each): the parts are moved and
// tilted; extra pictures only for the wing beat (up / down), an open jaw and one puff of breath.
// Then: 'add another attack animation, and dragon needs detailed death animation' = `attack_2` for both; only the dragon's DEATH has
// pictures of its own. TOP-DOWN: they face the player, no side steps, no sideways lunges; the scene does the 'forward'.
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
const EMPTY = pic(() => {});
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
  up: [[36, 45], [27, 34], [21, 34], [[29, 62], [21, 57], [15, 49], [14, 41]]],
  low: [[35, 54], [25, 55], [19, 61], [[35, 76], [30, 78], [23, 75], [17, 70]]],
};
function wings([el, wr, tip, ends], blades = 4) {
  return pic((cv) => {
    ends.forEach((e, i) => { if (i >= blades) return; const t = 0.1 + i * 0.3, a = [lerp(el[0], wr[0], t), lerp(el[1], wr[1], t)], r = 1.8 - i * 0.05; limb(cv, [[...a, r], [lerp(a[0], e[0], 0.6), lerp(a[1], e[1], 0.6), r + 0.3], [...e, 0.8]], true); });
    limb(cv, [[46, 59, 2.4], [...el, 2.6], [...wr, 2.1], [...tip, 1.2]], true);
  });
}
const wingHeap = pic((cv) => limb(cv, [[46, 74, 2.2], [37, 71, 2.4], [28, 76, 2], [22, 78, 1.4]], true)); // only the arm bones are left, on the floor
const TAILS = [[[52, 68, 2.4], [55, 74, 2.1], [61, 78, 1.8], [67, 77, 1.4], [70, 73, 0.8]], // curled
  [[52, 68, 2.5], [60, 66, 2.3], [70, 67, 2], [80, 69, 1.5], [85, 69, 0.9]],               // stretched out: the tail whip
  [[52, 77, 2.2], [59, 78, 2], [66, 78, 1.8], [73, 78, 1.4], [78, 76, 0.8]]].map((t) => pic((cv) => spine(cv, t))); // on the floor
const RIBS = ['..kkkkkkk', '.kbbbbbbb', 'kbb####bb', 'kbbbbbbbb', '.kb####bb', '.kbbbbbbb', '..kb###bb', '...kbbbbb', '....kkkkk'];
const CLAW = ['.kkkk.', 'kbbbsk', 'kbkbkb', '.k.k.k'];
const BODY = pic((cv) => { put(cv, RIBS, 43, 57, true); limb(cv, [[47, 65, 1.8], [45, 70, 1.5]], true); put(cv, CLAW, 41, 70, true); });
const HEAP = pic((cv) => { put(cv, ['....kkkkkk', '..kkbbbbbb', '.kbb###bbb', 'kbbbbbbbbb', 'kbb####bbb', 'kkkkkkkkkk'], 42, 74, true); put(cv, ['.kkk..', 'kbbbkk', 'kbkbkb'], 35, 77, true); });
// DEATH: the bones that come off (drawn where they are on the floor, whatever the body does): blade by blade, then a horn and the jaw
const blade = (cv, a, b) => limb(cv, [[...a, 1.6], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2], [...b, 1.1]], true);
const DOWN = [[[14, 77], [26, 78]], [[24, 74], [33, 77]], [[31, 78], [42, 78]]];
const BITS = [EMPTY,
  pic((cv) => blade(cv, [13, 52], [12, 65])),
  pic((cv) => { blade(cv, [12, 67], [20, 75]); blade(cv, [21, 56], [22, 69]); }),
  pic((cv) => { blade(cv, ...DOWN[0]); blade(cv, [22, 65], [30, 74]); blade(cv, [31, 60], [30, 72]); }),
  pic((cv) => { for (const d of DOWN) blade(cv, ...d); }),
  pic((cv) => { for (const d of DOWN) blade(cv, ...d); limb(cv, [[67, 74, 2], [74, 74, 1.8], [79, 70, 0.9]]); put(cv, ['kkkkkkkk.', 'kb#b#b#bk', '.kbbbbbsk', '..kkkkkk.'], 30, 76); }),
];
const jaw = (inside, teeth = true) => DRAGON.slice(0, 16).concat(['....kb#b#b#', '....k#' + inside[0], '....k#' + inside[1], ...(inside[2] ? ['....k#' + inside[2]] : []), teeth ? '.....k#b#b#' : '.....k' + '#####', '.....kbbbbb', '......kssss', '.......kkkk']);
const HEADS = [
  DRAGON, jaw(['#####', '#####']), jaw(['ggyyy', 'gyyyy']), // 0 rest, 1 open, 2 green fire in the jaw
  eyes(jaw(['#####', '#####']), [['#gy#', '##G#']]), eyes(DRAGON, [['#gy#', '##G#']]), eyes(DRAGON, [['#gy#', '####']]), // death only: 3 eyes fading, 4 fading + a horn gone, 5 dark + a horn gone
].map((rows, i) => pic((cv) => { limb(cv, [[46, 46, 2.2], [40, 42, 2], [35, 39, 1.7], [33, 35, 1.2]], i < 4); if (i >= 4) limb(cv, [[57, 46, 2.2], [61, 43, 1.9]]); put(cv, rows, W / 2 - 11, 41, true); }));
// the BONE BREATH: green soul fire out of the open jaw, down toward the squad; its own part, empty in every other clip
const flame = (len, wide, seed) => pic((cv) => {
  const rnd = (n) => { const q = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return q - Math.floor(q); };
  for (let y = 0; y < len; y++) { const p = y / len, half = 3 + wide * p ** 0.8 * (p > 0.85 ? 0.8 : 1);
    for (let x = -Math.ceil(half); x < half; x++) { const q = Math.abs(x + 0.5) / half, edge = q + rnd(y * 3 + Math.floor(x / 2)) * 0.35 + (p > 0.7 ? (p - 0.7) * 1.6 : 0);
      if (edge < 0.45) cv.put(52 + x, 60 + y, K.y); else if (edge < 0.85) cv.put(52 + x, 60 + y, K.g); else if (edge < 1.1) cv.put(52 + x, 60 + y, K.G); } }
});
// the soul leaving the skull (death): a small green flame that rises and thins out
const soul = (rows) => pic((cv) => put(cv, rows, 52 - (rows[0].length >> 1), 60));
const FIRE = [EMPTY, flame(20, 10, 3), flame(6, 2, 1), soul(['...g...', '..gg...', '..gyg..', '.gyygg.', '.gyyyg.', 'gyyyyyg', 'gyyyyyg', '.gyyyg.', '..ggg..']), soul(['....g..', '...gg..', '..gyg..', '..gyyg.', '.gyyyg.', '.Ggygg.', '..GgG..']), soul(['..G.', '.gG.', '.gg.', 'GgG.', '.G..'])];
function dragon() {
  const parts = { tail: make(TAILS, [52, 68]), wings: make([...Object.values(WINGS).map((w) => wings(w)), wings(WINGS.low, 2), wings(WINGS.low, 0), wingHeap], [52, 60]), body: make([BODY, HEAP], [52, 66]), head: make(HEADS, [52, 57]), bits: make(BITS, [52, 78]), breath: make(FIRE, [52, 60]) };
  const R = 0, UP = 1, LOW = 2; // wing pictures
  const p = (Y, w, extra = {}) => ({ Y, wings: [0, 0, 0, w], ...extra });
  const A = {};
  // the wing beat: down = it is pushed up; the tail tilts after it
  const beat = (ms, up) => ({ length: ms, keys: [[0, R, 0, 0], [0.25, UP, 1, 4], [0.5, R, 0, 0], [0.75, LOW, -1, -4], [1, R, 0, 0]].map(([t, w, y, a]) => [t * ms, 'ease', p(y * up, w, { tail: [a, 0, 0, 0] })]) });
  A.idle = beat(1000, 1);
  A.walk = beat(680, 1.8);
  // ranged now (user: 'the skeleton dragon have long range attack'): it SPITS a green fireball; the ball leaves as the clip starts
  A.attack = { length: 480, hitAt: 240, keys: [[0, 'ease', p(0, R, { head: [0, 0, 0, 1] })], [50, 'ease', p(2, LOW, { head: [0, 0, 3, 2] })], [130, 'ease', p(1, LOW, { head: [0, 0, 2, 2] })], [220, 'ease', p(-2, R, { head: [0, 0, -2, 1] })], [330, 'ease', p(-1, UP, { head: [0, 0, 0, 0] })], [480, 'ease', p(0, R)]] };
  // TAIL SWEEP (a move of its own since the stun: was attack_2, the TAIL WHIP): jaw open, the tail stretches out and cracks round in front of it, through the target
  const whip = (Y, w, a, h = 1) => p(Y, w, { tail: [a, 0, 0, 1], head: [0, 0, 0, h] });
  A.windup_tail_sweep = { length: 700, keys: [[0, 'ease', p(0, R)], [250, 'ease', whip(-3, UP, -20)], [600, 'ease', whip(-4, UP, -35)], [700, 'ease', whip(-4, UP, -35)]] };
  A.release_tail_sweep = { length: 420, keys: [[0, 'linear', whip(-3, UP, -20)], [70, 'linear', whip(1, LOW, 85)], [150, 'ease', whip(1, LOW, 165)], [250, 'ease', whip(0, R, 195, 0)], [251, 'ease', p(0, R)], [420, 'ease', p(0, R)]] };
  A.hurt = { length: 220, keys: [[0, 'ease', {}], [60, 'ease', { Y: -1, head: [-4, 0, -1, 0] }], [220, 'ease', {}]] };
  A.stunned = { length: 1000, keys: [[0, 0], [250, 1], [500, 0], [750, -1], [1000, 0]].map(([t, d]) => [t, 'ease', p(2, LOW, { head: [d * 6, d, 1, 1], tail: [d * -5, 0, 0, 0] })]) };
  // DETAILED DEATH (user): rears up roaring, its fire sputters; the wings lose blade after blade; it falls out of the air (6 = its
  // hover in art pixels) and breaks on the floor: ribs, tail, a horn and the jaw apart; the skull bounces, its eyes fade; the soul leaves
  const PUFF = 2, die = (Y, w, bits, o = {}) => ({ ...p(Y, w, o), bits: [0, 0, 6 - Y, bits] });
  const heap = (h, y, a, bits, wisp) => ({ wings: [0, 0, 6, 5], body: [0, 0, 6, 1], tail: [0, 0, 6, 2], bits: [0, 0, 6, bits], head: [a, a ? 1 : 0, y, h], ...(wisp ? { breath: wisp } : {}) });
  A.death = { length: 2600, keys: [
    [0, 'ease', die(0, R, 0, { head: [0, 0, 0, 1] })], [130, 'ease', die(-4, UP, 0, { head: [-5, 0, -2, 1] })],
    [220, 'ease', die(-4, UP, 0, { head: [-5, 0.7, -2, 2], breath: [0, 0.7, 0, PUFF] })], [300, 'ease', die(-4, UP, 0, { head: [-4, -0.7, -2, 1] })], [380, 'ease', die(-4, UP, 0, { head: [-5, 0.7, -2, 2], breath: [0, 0.7, 0, PUFF] })], [460, 'ease', die(-3, UP, 0, { head: [0, -0.7, -1, 1] })],
    [560, 'ease', die(-1, LOW, 1, { head: [5, 0, 0, 3], tail: [15, 0, 0, 0] })], [680, 'ease', die(-2, 3, 2, { head: [-4, 0, 0, 3], tail: [-10, 0, 0, 0] })], [800, 'ease', die(-1, 3, 3, { head: [4, 0, 1, 3], tail: [15, 0, 0, 0] })], [900, 'linear', die(0, 4, 3, { head: [0, 0, 1, 3], tail: [0, 0, 0, 0] })],
    [1020, 'ease', heap(3, 10, 0, 4)], [1110, 'ease', heap(4, 22, 0, 5)], [1200, 'ease', heap(4, 17, 5, 5)], [1300, 'ease', heap(4, 22, 9, 5)], [1370, 'ease', heap(4, 21, 10, 5)], [1440, 'ease', heap(4, 22, 10, 5)],
    [1560, 'ease', heap(5, 22, 10, 5)], [1640, 'ease', heap(4, 22, 10, 5)], [1700, 'ease', heap(5, 22, 10, 5, [0, 0, -1, 3])], [1820, 'ease', heap(5, 22, 10, 5, [0, 1, -8, 3])], [1940, 'ease', heap(5, 22, 10, 5, [0, -1, -16, 4])], [2060, 'ease', heap(5, 22, 10, 5, [0, 1, -23, 5])], [2170, 'ease', heap(5, 22, 10, 5, [0, 0, -29, 0])], [2600, 'ease', heap(5, 22, 10, 5)]] };
  // BONE BREATH: draws itself up, jaw open, the green fire lights in it and shakes; then one long puff toward the squad
  const held = (x) => p(-3, UP, { head: [0, x, -2, 2] });
  A.windup_bone_breath = { length: 1200, keys: [[0, 'ease', p(0, R)], [300, 'ease', p(-3, UP, { head: [0, 0, -2, 1] })], [700, 'ease', held(0)], [850, 'ease', held(0.7)], [1000, 'ease', held(-0.7)], [1200, 'ease', held(0)]] };
  const pour = (x, y) => p(1, LOW, { head: [0, x, 3, 2], breath: [0, x, 4 + y, 1] });
  A.release_bone_breath = { length: 700, keys: [[0, 'ease', held(0)], [80, 'ease', pour(0, 0)], [200, 'ease', pour(0.6, 1)], [320, 'ease', pour(-0.6, 0)], [440, 'ease', pour(0.6, 1)], [540, 'ease', p(0, R, { head: [0, 0, 2, 1] })], [700, 'ease', p(0, R)]] };
  return { parts, anims: Object.fromEntries(Object.entries(A).map(([id, c]) => [id, build(parts, c)])) };
}

// ================================================ BONE ABOMINATION ================================================
const ROAR = ABOM.HEAD.slice(0, 12).concat(['..kb#b#b#b#b#bsk..', '..k############k..', '..kb#b#b#b#b#bsk..', '..kkssssssssskkk..', '...kkkkkkkkkkkk...']);
const one = (rows, x, y) => pic((cv) => put(cv, rows, x, y)), ARM = one(ABOM.ARM, 36, 63);
function abomination() {
  const parts = { headL: make([one(ABOM.SMALL, 33, 55)], [40, 65]), headR: make([one(ABOM.SMALL, 59, 55)], [64, 65]), legs: make([one(ABOM.LEGS, 44, 75)], [52, 80]), body: make([one(ABOM.BODY, 44, 65)], [52, 75]),
    armL: make([ARM], [43, 65]), armR: make([mirror(ARM)], [61, 65]), head: make([one(ABOM.HEAD, 43, 50), one(ROAR, 43, 50)], [52, 65]) }; // only the big skull has a second picture: jaw open
  // everything above the legs moves down by y (a hunch) and sideways by x; [angle, x, y, picture] per part on top of it
  const up = (y, o = {}, x = 0) => { const q = { legs: o.legs || [0, 0, 0, 0] }; for (const n of ['headL', 'headR', 'body', 'armL', 'armR', 'head']) { const e = o[n] || [0, 0, 0, 0]; q[n] = [e[0], e[1] + x, e[2] + y, e[3] || 0]; } return q; };
  const A = {};
  A.idle = { length: 1400, keys: [[0, 0, 0], [350, 0.6, 0.7], [700, 1, 0], [1050, 0.6, -0.7], [1400, 0, 0]].map(([t, y, d]) => [t, 'ease', up(y, { headL: [0, 0, d, 0], headR: [0, 0, -d, 0] })]) };
  A.walk = { length: 720, keys: [[0, 1, 0], [180, -1, 1], [360, 1, 0], [540, -1, -1], [720, 1, 0]].map(([t, y, d]) => [t, 'ease', up(y, { legs: [0, 0, Math.min(0, y), 0], armL: [d * 6, 0, 0, 0], armR: [d * 6, 0, 0, 0], headL: [0, 0, d * 0.7, 0], headR: [0, 0, -d * 0.7, 0] }, d * 0.5)]) };
  // smash: hunches, one arm goes back over the shoulder and comes down on the target
  A.attack = { length: 560, hitAt: 280, keys: [[0, 'ease', up(0)], [190, 'ease', up(1.5, { armL: [135, 0, 0, 0], armR: [-12, 0, 0, 0], head: [0, 0, 0, 1] })], [280, 'ease', up(3, { armL: [-14, 0, 0, 0], armR: [-12, 0, 0, 0], head: [0, 0, 1, 1] })], [380, 'ease', up(2.5, { armL: [-12, 0, 0, 0], head: [0, 0, 1, 0] })], [560, 'ease', up(0)]] };
  // second attack, the BIG BITE: all three skulls rear back, then the big one drops on the target with its jaw and snaps shut
  A.attack_2 = { length: 560, hitAt: 280, keys: [[0, 'ease', up(0)], [190, 'ease', up(-0.5, { head: [0, 0, -4, 1], headL: [-10, 0, -1, 0], headR: [10, 0, -1, 0], armL: [16, 0, 0, 0], armR: [-16, 0, 0, 0] })], [260, 'linear', up(2.5, { head: [0, 0, 6, 1], headL: [6, 0, 2, 0], headR: [-6, 0, 2, 0], armL: [28, 0, 0, 0], armR: [-28, 0, 0, 0] })], [280, 'ease', up(3, { head: [0, 0, 7, 0], headL: [6, 0, 2, 0], headR: [-6, 0, 2, 0], armL: [28, 0, 0, 0], armR: [-28, 0, 0, 0] })], [390, 'ease', up(2, { head: [0, 0, 5, 0], armL: [16, 0, 0, 0], armR: [-16, 0, 0, 0] })], [560, 'ease', up(0)]] };
  A.hurt = { length: 220, keys: [[0, 'ease', {}], [60, 'ease', { head: [0, 0, -1, 0], headL: [-8, 0, -1, 0], headR: [8, 0, -1, 0] }], [220, 'ease', {}]] };
  // TAUNT (bodyguard): it crouches with its arms spread, then all three skulls roar at the heroes (existing pictures only)
  const crouch = up(2, { headL: [6, 0, 1, 0], headR: [-6, 0, 1, 0], armL: [20, 0, 0, 0], armR: [-20, 0, 0, 0] });
  const roar = (x) => up(-1, { head: [x * 2, 0, -2, 1], headL: [-14, -1, -1, 0], headR: [14, 1, -1, 0], armL: [38, 0, 0, 0], armR: [-38, 0, 0, 0] });
  A.windup_grave_taunt = { length: 500, keys: [[0, 'ease', up(0)], [350, 'ease', crouch], [500, 'ease', crouch]] };
  A.release_grave_taunt = { length: 700, keys: [[0, 'ease', crouch], [90, 'ease', roar(0)], [180, 'ease', roar(1)], [270, 'ease', roar(-1)], [360, 'ease', roar(1)], [450, 'ease', roar(0)], [700, 'ease', up(0)]] };
  A.stunned = { length: 1200, keys: [[0, 0], [300, 1], [600, 0], [900, -1], [1200, 0]].map(([t, d]) => [t, 'ease', up(2, { head: [d * 6, d, 1, 1], headL: [-6 - d * 6, 0, 1, 0], headR: [6 - d * 6, 0, 1, 0], armL: [d * 4, 0, 0, 0], armR: [d * 4, 0, 0, 0] })]) };
  // falls apart: the small skulls roll off, the arms drop flat, the ribs sit down, the big skull lands in front
  const END = { headL: [-90, -13, 10, 0], headR: [90, 13, 10, 0], body: [0, 0, 5, 0], armL: [68, 0, 9, 0], armR: [-68, 0, 9, 0], head: [-7, 0, 13, 0] };
  A.death = { length: 800, keys: [[0, 'ease', up(0, { head: [0, 0, 0, 1] })], [150, 'ease', up(-1, { headL: [-20, -3, -2, 0], headR: [20, 3, -2, 0], head: [0, 0, -1, 1] })], [430, 'ease', { ...END, head: [4, 0, 6, 1] }], [560, 'ease', END], [630, 'ease', { ...END, head: [-7, 0, 11, 0] }], [700, 'ease', END], [800, 'ease', END]] };
  return { parts, anims: Object.fromEntries(Object.entries(A).map(([id, c]) => [id, build(parts, c)])) };
}

const url = new URL('../../../src/data/enemies.json', import.meta.url), E = JSON.parse(fs.readFileSync(url, 'utf8'));
const LOOK = {
  skeleton_dragon: { ...dragon(), set: { height: 46, hover: 18, inFront: 60 }, note: 'Attack = spits green fire, Tail Sweep = its own move. New detailed death.' },
  bone_abomination: { ...abomination(), set: { height: 30 }, note: 'Attack = arm smash, Attack 2 = the big skull bites (it takes turns).' },
};
for (const [id, { parts, anims, set, note }] of Object.entries(LOOK)) {
  const d = { ...E[id], ...set, parts, anims };
  fs.writeFileSync(new URL(`../../../docs/proposals/art-redraw/bone-army/${id}-anims.json`, import.meta.url), JSON.stringify({ ...d, id, note }));
  console.log(id, Object.entries(parts).map(([n, p]) => `${n} ${p.w}x${p.h} (${1 + (p.frames || []).length})`).join(', '), '|', Object.keys(anims).join(' '));
  if (process.argv.includes('--apply')) E[id] = d;
}
if (process.argv.includes('--apply')) fs.writeFileSync(url, JSON.stringify(E, null, 2) + '\n');
