// THE OCEAN ENEMIES: PARTS + CLIPS (user, 2026-12-26: 'simpler version for all, start animating them'). Art: ocean2.mjs FINAL.
// Rules: normal enemies = FEW PICTURES (most of it is moving / tilting the parts), top-down (no sideways lunges: the scene does the
// 'forward'), a weapon never leaves its hand (a lifted arm = one extra body picture).
// Usage: node scripts/art/ocean-draw/ocean-anims.mjs  -> docs/proposals/art-redraw/ocean/<id>-anims.json (EXTRA= of make-anim-review.mjs)
import fs from 'node:fs';
import { LETTERS, flip } from './ocean.mjs';
import { FINAL } from './ocean2.mjs';
import { build, part } from '../anim-kit.mjs';

// ---- pictures: rows of letters again, on one shared grid per part ----
const INV = Object.fromEntries(Object.entries(LETTERS).map(([a, h]) => ['0x' + h, a]));
const typed = (p) => p.art.rows.map((r) => [...r].map((c) => (c === '.' ? '.' : INV[p.art.palette[parseInt(c, 36)]])).join(''));
const left = (p) => p.x - p.w / 2, top = (p) => p.y - p.h / 2;
// put text on rows: [row, col, text]; ' ' = leave, '.' = erase; rows / columns outside the picture make it grow (see pics)
const over = (rows, list) => { const m = { rows: rows.map((r) => [...r]), dy: 0 }; const up = Math.max(0, ...list.map(([y]) => -y)); m.dy = -up; for (let i = 0; i < up; i++) m.rows.unshift([]);
  for (const [y, x, text] of list) { const r = (m.rows[y + up] ||= []); [...text].forEach((c, i) => { if (c !== ' ') { while (r.length < x + i) r.push('.'); r[x + i] = c; } }); }
  return { rows: m.rows.map((r) => Array.from(r, (c) => c || '.').join('')), dx: 0, dy: -up }; };
const at = (rows, dx = 0, dy = 0) => ({ rows, dx, dy }); // a whole new picture, moved from the first one's top-left
const EMPTY = at(['.']);
function pics(p, ...more) {
  const all = [at(typed(p)), ...more], PAD = 40, W = 120, H = 120, letters = [];
  const grids = all.map(({ rows, dx, dy }) => { const g = Array.from({ length: H }, () => Array(W).fill('.')); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; if (!LETTERS[c]) throw new Error('letter ' + c); if (!letters.includes(c)) letters.push(c); g[y + dy + PAD][x + dx + PAD] = letters.indexOf(c).toString(36); })); return g; });
  return part(grids[0], letters.map((c) => '0x' + LETTERS[c]), left(p) - PAD, top(p) - PAD, [left(p) + p.anchor[0], top(p) + p.anchor[1]], grids.slice(1));
}
const same = (p) => pics(p);
const recolour = (rows, map) => rows.map((r) => [...r].map((c) => map[c] || c).join(''));
const swapText = (rows, list) => rows.map((r, y) => list.reduce((s, [row, a, b]) => { if (row !== y) return s; if (!s.includes(a) || a.length !== b.length) throw new Error(`row ${y}: ${a} -> ${b}`); return s.replace(a, b); }, r));
// one leg lifted a pixel: the columns from..to of the rows below `row` move up
const step = (rows, row, from, to) => rows.map((r, y) => [...r].map((c, x) => (y >= row && x >= from && x < to ? rows[y + 1]?.[x] || '.' : c)).join(''));

// ---- poses: whole-body lean (degrees, around `pivot`) + Y + per part [turn, x, y, picture] ----
const poser = (parts, pivot = [0, 0]) => (Y = 0, lean = 0, own = {}) => {
  const a = (lean * Math.PI) / 180, out = { Y };
  for (const [n, p] of Object.entries(parts)) {
    const [turn = 0, x = 0, y = 0, pic = 0] = own[n] || [], ax = left(p) + p.anchor[0], ay = top(p) + p.anchor[1];
    const px = ax + x - pivot[0], py = ay + y - pivot[1];
    out[n] = [turn + lean, pivot[0] + px * Math.cos(a) - py * Math.sin(a) - ax, pivot[1] + px * Math.sin(a) + py * Math.cos(a) - ay, pic];
  }
  return out;
};
const loop = (length, n, pose) => ({ length, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'ease', pose(Math.sin((i / n) * 2 * Math.PI), Math.cos((i / n) * 2 * Math.PI), i % n)]) });
const clip = (length, keys, hitAt) => ({ length, hitAt, keys: keys.map((k) => (typeof k[1] === 'string' ? k : [k[0], 'ease', k[1]])) });

// ================= LANTERN JELLY: its bell squeezes, the stingers trail behind =================
function lanternJelly() {
  const F = FINAL.lanternJelly, arms = typed(F.arms);
  const parts = {
    arms: pics(F.arms, at(flip(arms)), // 1 the stingers curl the other way
      at(recolour(arms, { t: 'y', y: 'h', u: 'O', h: 'O' })), // 2 the shock runs through them
      at(['y..tt...y..y...tt..y', '.yy..yyy.yy.yyy..yy.'], -1, 9)), // 3 limp on the floor
    bell: pics(F.bell, at(['.......tttttt.......', '....tttuuuuuuttt....', '...tuiiuuuuuuuuut...', '..tuiuuhhuuhhuuuut..', '..tiuuuhhuuhhuuuut..', '.tuuuuuuuuuuuuuuuut.', '.tuuu##uuuuuu##uuut.', '.tuuu##uuuuuu##uuut.', '.tyyuuuuuuuuuuuuyyt.', '..tyuuuuuuuuuuuuyt..', '..tyytyyytyyytyyyt..', '...tt.ttt..ttt.tt...'], 0, -1), // 1 squeezed
      at(['......tttttttttt......', '...tttuiiuuuuuuuttt...', '..tuuuuuhhuuuhhuuuut..', '.tuuuttuuuuuuuuttuuut.', 'tyyuuuuuuuuuuuuuuuuyyt', '.tyyytyyyytyyyytyyyyt.'], -1, 14)), // 2 a puddle
  };
  const p = poser(parts, [0, -14]);
  const swim = (len, k) => clip(len, [[0, p(0, 0)], [len * 0.22, p(1.5 * k, 0, { bell: [0, 0, 0, 1], arms: [0, 0, 0.5] })], [len * 0.45, p(-2.5 * k, 0, { arms: [0, 0, 1.5, 1] })], [len * 0.72, p(-1.5 * k, 0, { arms: [0, 0, 0, 1] })], [len, p(0, 0)]]);
  return { parts, set: { tier: 'fodder', flying: true, hover: 24, height: 21 }, note: 'Attack = an electric sting.', anims: {
    idle: swim(1300, 1), walk: swim(760, 1.3),
    attack: clip(460, [[0, p()], [150, p(-3, 0, { bell: [0, 0, 0, 1], arms: [0, 0, -1] })], [230, p(1.5, 0, { arms: [0, 0, 0.5, 2] })], [280, p(1, 0, { arms: [0, 1, 0.5, 2] })], [330, p(1, 0, { arms: [0, -1, 0.5, 2] })], [380, p(0, 0, { arms: [0, 0, 0, 0] })], [460, p()]], 230),
    hurt: clip(240, [[0, p()], [60, p(-1.5, 9, { bell: [0, 0, 0, 1] })], [240, p()]]),
    stunned: loop(1000, 4, (s) => p(2, 9 * s, { arms: [-5 * s, 0, 0] })),
    death: clip(900, [[0, p(-1, 8, { bell: [0, 0, 0, 1] })], [140, p(-3, -8, { bell: [0, 0, 0, 1], arms: [0, 0, 0, 2] })], [240, p(-3, 4)], [560, 'linear', p(8, 0, { arms: [0, 0, -2] })], [570, p(8, 0, { bell: [0, 0, -1, 2], arms: [0, 0, 0, 3] })], [650, p(8, 0, { bell: [0, 0, 1, 2], arms: [0, 0, 0, 3] })], [760, p(8, 0, { bell: [0, 0, 0, 2], arms: [0, 0, 0, 3] })], [900, p(8, 0, { bell: [0, 0, 0, 2], arms: [0, 0, 0, 3] })]]),
  } };
}

// ================= DROWNED HARPOONER: heavy anchor on a rope =================
function harpooner() {
  const F = FINAL.harpooner, body = typed(F.body), head = typed(F.head);
  const hand = typed(F.weapon).map((r, y) => (y < 13 || y > 16 ? '...........' : ['....jjj....', '...j000j...', '...j099j...', '....jjj....'][y - 13]));
  const parts = {
    body: pics(F.body, over(body, [[4, 13, 'gggG'], [3, 13, 'ggggG'], [2, 14, 'ggggG'], [1, 14, 'GggggG'], [0, 15, 'GgggG'], [-1, 15, 'GgggG']]), // 1 arm up
      at(step(body, 12, 0, 8)), at(step(body, 12, 8, 16))), // 2, 3 a foot lifted
    head: pics(F.head, at(recolour(head, { u: '#', i: '#' }))), // 1 the lights in the hood are out
    weapon: pics(F.weapon, over(hand, [[17, 6, 'v'], [18, 6, 'v'], [19, 5, 'v'], [20, 5, 'v'], [21, 6, 'v']])), // 1 thrown: the hand with the end of the rope
  };
  const p = poser(parts), w = (turn, x = 0, y = 0, pic = 0) => [turn, x, y, pic], UP = [0, 0, 0, 1];
  const fall = (deg, Y, turn = 6) => p(Y, deg, { head: [-4, 0, 0, 1], weapon: w(turn, deg < -50 ? -9 : 0) });
  return { parts, set: { height: 31 }, note: 'Attack = swings the hook as the shot leaves. Harpoon = throws the anchor on its rope, then hauls it back in.', abilities: [{ id: 'harpoon', name: 'Harpoon' }], anims: {
    idle: loop(1200, 4, (s) => p(-0.4 + 0.4 * s, 0, { head: [0, 0, -0.5 * s], weapon: w(1.5 * s, 0, -0.5 * s) })),
    walk: clip(560, [[0, p(0, 0, { body: [0, 0, 0, 0] })], [140, p(-1, -2, { body: [0, 0, 0, 2], head: [2, 0, 0], weapon: w(3) })], [280, p()], [420, p(-1, 2, { body: [0, 0, 0, 3], head: [-2, 0, 0], weapon: w(-3) })], [560, p()]]),
    attack: clip(420, [[0, p(-1, 0, { body: UP, head: [-3, 0, -0.5], weapon: w(14, 0.5, -8) })], [40, 'linear', p(-0.5, 0, { head: [-1, 0, 0], weapon: w(24, 0.2, -3) })], [110, p(1, 0, { head: [4, 0, 1], weapon: w(52, 0, 0) })], [190, p(1, 0, { head: [3, 0, 0.5], weapon: w(46, 0, 0) })], [420, p()]]),
    windup_harpoon: clip(900, [[0, p()], [260, p(1.5, 0, { head: [-3, 0, 0], weapon: w(10, 0, -1) })], [320, p(1, 0, { body: UP, head: [-4, 0, 0], weapon: w(12, 0.2, -6) })], [460, p(-0.5, 0, { body: UP, head: [-5, 0, -0.5], weapon: w(16, 0.5, -8) })], [600, p(0, 0, { body: UP, head: [-5, 0, 0], weapon: w(9, 0.5, -8) })], [740, p(0, 0, { body: UP, head: [-5, 0, 0], weapon: w(19, 0.5, -8) })], [900, p(0.5, 0, { body: UP, head: [-6, 0, 0], weapon: w(12, 0.5, -8) })]]),
    release_harpoon: clip(1000, [[0, p(-1, 0, { body: UP, head: [-3, 0, 0], weapon: w(20, 0.5, -8) })], [90, p(1.5, 0, { head: [6, 0, 1.5], weapon: w(0, 0, 1, 1) })], [330, p(1.5, 0, { head: [5, 0, 1], weapon: w(0, 0, 1, 1) })], [430, p(-0.5, 0, { head: [-6, 0, 0], weapon: w(0, 0, -2, 1) })], [540, p(1, 0, { head: [2, 0, 0.5], weapon: w(0, 0, 0.5, 1) })], [660, p(-0.5, 0, { head: [-6, 0, 0], weapon: w(0, 0, -2, 1) })], [760, p(1, 0, { head: [2, 0, 0.5], weapon: w(24, 0, 0.5) })], [1000, p()]]),
    hurt: clip(240, [[0, p()], [60, p(0.5, 0, { head: [-9, 0, -0.5], weapon: w(9) })], [240, p()]]),
    stunned: clip(1000, [[0, p(1, -2, { head: [8, 0, 0.5], weapon: w(14) })], [500, p(1, 2, { head: [-8, 0, 0.5], weapon: w(20) })], [1000, p(1, -2, { head: [8, 0, 0.5], weapon: w(14) })]]),
    death: clip(900, [[0, p(0, 0, { head: [-10, 0, 0], weapon: w(9) })], [170, p(-1, -5, { head: [-10, 0, 0, 1], weapon: w(6) })], [300, p(0, 4, { head: [6, 0, 0.5, 1], weapon: w(6) })], [440, 'linear', fall(-22, 0)], [560, 'linear', fall(-60, -4)], [640, fall(-86, -7)], [710, fall(-80, -8)], [790, fall(-86, -7)], [900, fall(-86, -7)]]),
  } };
}

// ================= REEF SHARK: a big heavy chop, and a bite =================
function reefShark() {
  const F = FINAL.reefShark, body = typed(F.body), head = typed(F.head);
  const parts = {
    body: pics(F.body, over(body, [[4, 24, '1.'], [5, 23, '1..'], [6, 21, '1....'], [3, 20, 'DZZZZD31'], [2, 20, 'DZZZZD3331'], [1, 24, '133331'], [0, 26, '13331'], [-1, 26, '13331'], [-2, 26, '13331']]), // 1 arm up
      at(step(body, 12, 0, 13)), at(step(body, 12, 13, 26))), // 2, 3 a foot lifted
    head: pics(F.head, at([...head.slice(0, 13), '......13O#OO##OO#O31......', '......13##O####O##31......', '......13##DDDDDD##31......', '......13#DDDDDDDD#31......', '......13#O#DDDD#O#31......', '......1eO#OO##OO#Oe1......', '.......1eeeeeeeeee1.......', '........1111111111........']), // 1 jaws wide
      at(swapText(head, [[7, '14h#', '1433'], [7, '#h31', '3331'], [8, '13##', '1311'], [8, '##31', '1131']]))), // 2 eyes shut
    weapon: same(F.weapon),
  };
  const p = poser(parts), w = (turn, x = 0, y = 0) => [turn, x, y, 0], UP = [0, 0, 0, 1];
  const fall = (deg, Y) => p(Y, deg, { head: [-3, 0, 0, 2], weapon: w(4, -14, 3) });
  return { parts, set: { height: 33 }, note: 'Attack = club from above. Attack 2 = a bite. It takes turns.', anims: {
    idle: loop(1100, 4, (s) => p(-0.4 + 0.4 * s, 0, { head: [0, 0, -0.7 * s], weapon: w(2 * s, 0, -0.4 * s) })),
    walk: clip(600, [[0, p()], [150, p(-1, -2.5, { body: [0, 0, 0, 2], head: [2.5, 0, 0], weapon: w(4) })], [300, p()], [450, p(-1, 2.5, { body: [0, 0, 0, 3], head: [-2.5, 0, 0], weapon: w(-3) })], [600, p()]]),
    attack: clip(620, [[0, p()], [130, p(1, 0, { head: [0, 0, 1], weapon: w(8, 0, 0) })], [165, p(0.5, 0, { body: UP, head: [-1, 0, 0.5], weapon: w(9, 0.3, -7) })], [240, p(-1, 0, { body: UP, head: [-3, 0, -0.5], weapon: w(12, 0.5, -9) })], [320, p(-1.5, 0, { body: UP, head: [-4, 0, -0.5], weapon: w(6, 0.5, -9) })], [345, 'linear', p(0, 0, { head: [0, 0, 0.5], weapon: w(50, 0, -2) })], [400, 'linear', p(1.5, 0, { head: [4, 0, 1.5], weapon: w(124, 0, 1) })], [480, p(1.5, 0, { head: [3, 0, 1], weapon: w(116, 0, 0.5) })], [620, p()]], 400),
    attack_2: clip(560, [[0, p()], [160, p(1, 0, { head: [0, 0, -2, 0], weapon: w(6) })], [240, p(0, 0, { head: [-3, 0, -3, 1], weapon: w(8) })], [330, 'linear', p(1.5, 0, { head: [2, 0, 4, 1], weapon: w(10) })], [370, p(2, 0, { head: [2, 0, 5, 0], weapon: w(10) })], [430, p(1.5, 0, { head: [-5, 0, 4, 0], weapon: w(8) })], [490, p(1, 0, { head: [4, 0, 2.5, 0], weapon: w(4) })], [560, p()]], 370),
    hurt: clip(240, [[0, p()], [60, p(0.5, 0, { head: [-7, 0, -1], weapon: w(8) })], [240, p()]]),
    stunned: clip(1100, [[0, p(1, -2, { head: [6, 0, 1, 2], weapon: w(22) })], [550, p(1, 2, { head: [-6, 0, 1, 2], weapon: w(28) })], [1100, p(1, -2, { head: [6, 0, 1, 2], weapon: w(22) })]]),
    death: clip(1000, [[0, p(0, 0, { head: [-8, 0, -1, 1], weapon: w(8) })], [240, p(-1, 4, { head: [6, 0, 0, 1], weapon: w(14) })], [400, p(1, -4, { head: [-4, 0, 1, 2], weapon: w(10) })], [540, 'linear', fall(-24, 0)], [660, 'linear', fall(-62, -6)], [740, fall(-88, -11)], [820, fall(-81, -12)], [900, fall(-88, -11)], [1000, fall(-88, -11)]]),
  } };
}

// ================= DEEP ANGLER: swims in the air, its lamp hangs in front =================
function deepAngler() {
  const F = FINAL.deepAngler, body = typed(F.body), lure = typed(F.lure);
  const glow = []; // the lamp flares: rings of light with four long rays, around (10, 7) of the lure's picture
  for (let y = -8; y <= 8; y++) { let s = ''; for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y), ray = (x === 0 || y === 0) && d <= 8, diag = Math.abs(x) === Math.abs(y) && Math.abs(x) <= 5; s += d < 3.2 ? 'O' : d < 4.6 ? 'h' : ray ? 'h' : diag ? 'g' : ' '; } glow.push([y + 7, 2, s]); }
  const parts = {
    tail: same(F.tail), throat: same(F.throat), jaw: same(F.jaw),
    body: pics(F.body, at(swapText(body, [[7, '55hh5', '77777'], [8, '5h##5', '75555'], [9, '55#5', '7777']]))), // 1 eye shut
    fin: same(F.fin),
    lure: pics(F.lure, over(lure, glow), at(recolour(lure, { h: '6', g: '5', O: '7' }))), // 1 flash, 2 the lamp is out
  };
  const p = poser(parts, [0, -14]);
  const swim = (len, k) => loop(len, 8, (s, c) => p(-1 * k + k * s, 1.5 * c, { tail: [14 * c * k], fin: [-14 * s * k], jaw: [2 + 2 * s], lure: [5 * c, 0, 0] }));
  const roll = (deg, Y, pic = 1) => p(Y, deg, { body: [0, 0, 0, pic], jaw: [8], tail: [-8], lure: [-12, 0, 0, 2], fin: [20] });
  return { parts, set: { flying: true, hover: 24, height: 28 }, note: 'Attack = opens its jaw and snaps it shut. Blinding Light = the lamp flares.', abilities: [{ id: 'light', name: 'Blinding Light' }], anims: {
    idle: swim(1500, 1), walk: swim(800, 1.2),
    attack: clip(520, [[0, p()], [200, p(-2, -7, { jaw: [20], tail: [16], fin: [-18], lure: [-12] })], [250, p(-2, -8, { jaw: [22], tail: [18], fin: [-20], lure: [-14] })], [320, 'linear', p(1.5, 5, { jaw: [-17], tail: [-14], fin: [12], lure: [12] })], [390, p(1.5, 4, { jaw: [-14], tail: [-8], fin: [8], lure: [6] })], [520, p()]], 320),
    windup_light: clip(900, [[0, p()], [400, p(2, -3, { jaw: [-6], tail: [-8], fin: [10], lure: [-6] })], [560, p(2, -4, { jaw: [-6], tail: [-10], fin: [10], lure: [-10, 0, 0, 2] })], [680, p(2, -4, { jaw: [-6], tail: [-8], fin: [10], lure: [-8, 0, 0, 0] })], [780, p(2, -4, { jaw: [-6], tail: [-10], fin: [10], lure: [-10, 0, 0, 2] })], [900, p(2, -5, { jaw: [-6], tail: [-10], fin: [12], lure: [-12, 0, 0, 0] })]]),
    release_light: clip(620, [[0, p(1, -3, { lure: [-12, 0, 0, 1], jaw: [-4] })], [110, p(-2, 4, { jaw: [12], tail: [14], fin: [-14], lure: [8, 0, 0, 1] })], [340, p(-1.5, 3, { jaw: [10], tail: [6], fin: [-8], lure: [6, 0, 0, 1] })], [360, p(-1.5, 3, { jaw: [10], tail: [4], fin: [-6], lure: [6, 0, 0, 0] })], [620, p()]]),
    hurt: clip(240, [[0, p()], [60, p(-1, -7, { jaw: [10], tail: [12], lure: [-14] })], [240, p()]]),
    stunned: loop(1200, 4, (s) => p(3, 7 * s, { body: [0, 0, 0, 1], jaw: [9 + 2 * s], tail: [-6 * s], lure: [-10 * s, 0, 0, 2] })),
    death: clip(1300, [[0, p(-1, -8, { jaw: [16], tail: [14], lure: [-12] })], [160, p(-2, 5, { jaw: [12], tail: [-12], lure: [8, 0, 0, 2] })], [280, p(-2, 0, { jaw: [10], lure: [4, 0, 0, 0] })], [360, roll(-15, -2)], [560, 'linear', roll(-70, 0)], [760, 'linear', roll(-130, 2)], [940, 'linear', roll(-172, 4)], [1080, roll(-184, 6.5)], [1180, roll(-178, 6)], [1300, roll(-180, 6.5)]]),
  } };
}

// ================= SIREN: plays her harp, then sings =================
function siren() {
  const F = FINAL.siren, body = typed(F.body), head = typed(F.head), harp = typed(F.weapon);
  const flick = body.map((r, y) => [...r].map((c, x) => (y >= 12 && x < 5 ? body[y + (x < 3 ? 2 : 1)]?.[x] || '.' : c)).join(''));
  const song = { x: 0, y: -30, w: 30, h: 14, anchor: [15, 7], art: { palette: ['0xf79cc6'], rows: Array(14).fill('.'.repeat(30)) } };
  const shut = [[10, 'VuVVuuuuVVuV', 'VuuuuuuuuuuV'], [11, 'uPOuuuuOPu', 'uVVuuuuVVu']];
  const parts = {
    body: pics(F.body, at(flick)), // 1 the tail fin flicks up
    head: pics(F.head, at(swapText(head, [...shut, [12, 'uuuuuuuuuu', 'uuuuzzuuuu'], [13, 'uuuuzzuuuu', 'uuuz##zuuu'], [14, 'uuuuuuuu', 'uuuzzuuu']])), at(swapText(head, shut))), // 1 singing, 2 eyes shut
    weapon: pics(F.weapon, over(harp, [[4, 3, '.OO.'], [5, 3, '.OO.'], [6, 3, '.OO.'], [7, 3, '.OO'], [-2, 7, 'i'], [-1, 6, 'iii'], [0, 7, 'i'], [4, 12, 'i']])), // 1 the strings ring
    song: pics(song, at(['.QQQQ.....................III.', '.Q..Q.....................I.I.', '.Q..Q.....................I...', 'QQ.QQ....................II...', 'QQ.QQ....................II...', '..............................', '...III................QQQQ....', '...I.I................Q..Q....', '...I..................Q..Q....', '..II.................QQ.QQ....', '..II.................QQ.QQ....'], 0, 0)), // 1 the notes
  };
  const p = poser(parts), w = (turn, x = 0, y = 0, pic = 0) => [turn, x, y, pic];
  const sway = (s, c, k = 1) => p(-0.4 + 0.4 * c, 1.5 * s * k, { body: [0, 0, 0, s > 0.5 ? 1 : 0], head: [-2.5 * s * k, 0, -0.4 * c], weapon: w(-2 * s * k) });
  const sing = (s, up, pic = 1) => p(-1, 2 * s, { body: [0, 0, 0, s > 0 ? 1 : 0], head: [-5 * s, 0, -1, 1], weapon: w(-6 + 4 * s, 0, -2, 1), song: [0, 0, up, pic] });
  const fall = (deg, Y) => p(Y, deg, { head: [-4, 0, 0, 2], weapon: w(10, deg > 40 ? -9 : -2, deg > 40 ? 2 : 0) });
  return { parts, set: { height: 37 }, note: 'Attack = a ringing chord on the harp. Siren Song = she sings while it charges, then the song takes a hero.', abilities: [{ id: 'song', name: 'Siren Song' }], anims: {
    idle: loop(1600, 8, (s, c) => sway(s, c)),
    walk: loop(760, 8, (s, c) => { const q = sway(s, c, 1.8); return { ...q, Y: -1 + c }; }),
    attack: clip(420, [[0, p(-1, 0, { head: [-4, 0, -0.5], weapon: w(-10, 0, -2, 1) })], [100, p(0.5, 0, { head: [3, 0, 0.5], weapon: w(6, 0, 0, 1) })], [220, p(0, 0, { head: [2, 0, 0], weapon: w(2, 0, 0, 1) })], [240, p(0, 0, { head: [1, 0, 0], weapon: w(2) })], [420, p()]]),
    windup_song: clip(1500, [[0, p()], [200, sing(0, 3, 0)], [220, sing(0, 3)], [420, sing(1, 1)], [640, sing(0, -1)], [860, sing(-1, -3)], [880, sing(-1, 3)], [1080, sing(0, 1)], [1300, sing(1, -1)], [1500, sing(0, -3)]]),
    release_song: clip(620, [[0, p(1, 0, { head: [3, 0, 1, 1], weapon: w(4, 0, 0, 1), song: [0, 0, -3, 1] })], [130, p(-2.5, 0, { body: [0, 0, 0, 1], head: [-7, 0, -1.5, 1], weapon: w(-12, 0, -3, 1), song: [0, 0, -6, 1] })], [330, p(-2, 0, { body: [0, 0, 0, 1], head: [-6, 0, -1, 1], weapon: w(-10, 0, -2.5, 1), song: [0, 0, -9, 1] })], [340, p(-2, 0, { head: [-5, 0, -1, 1], weapon: w(-8, 0, -2), song: [0, 0, -9, 0] })], [620, p()]]),
    hurt: clip(240, [[0, p()], [60, p(0, -3, { head: [-7, 0, 0], weapon: w(9) })], [240, p()]]),
    stunned: loop(1100, 4, (s) => p(1, 3 * s, { head: [7 * s, 0, 1, 2], weapon: w(12 - 3 * s, 0, 1) })),
    death: clip(1100, [[0, p(0, -3, { head: [-8, 0, 0], weapon: w(8) })], [240, p(-1.5, 4, { body: [0, 0, 0, 1], head: [6, 0, 0, 2], weapon: w(-6) })], [440, p(0.5, 0, { head: [8, 0, 1, 2], weapon: w(12) })], [620, 'linear', fall(22, 0)], [760, 'linear', fall(58, -4)], [860, fall(84, -7)], [940, fall(78, -7.5)], [1010, fall(84, -7)], [1100, fall(84, -7)]]),
  } };
}

// ================= CORAL TITAN: the big claw, and hiding in its shell =================
function coralTitan() {
  const F = FINAL.coralTitan, eyes = typed(F.eyes), shell = typed(F.shell), cL = typed(F.clawL), cR = typed(F.clawR);
  const parts = {
    legsL: pics(F.legsL, EMPTY), legsR: pics(F.legsR, EMPTY),
    shell: pics(F.shell, over(shell, [[21, 11, 'xxxxxxxxx'], [22, 9, 'xx#########xx'], [23, 8, 'x##hh###hh##xx'], [24, 7, 'xx##Gh###hG###x'], [25, 6, 'xx#############xx']])), // 1 it hides: two eyes in the dark
    body: pics(F.body, EMPTY), eyes: pics(F.eyes, EMPTY, at(swapText(eyes, [[2, '.hhD', '.ZZD'], [2, 'Dhh.', 'DZZ.'], [3, '.hh#h', '.DDDD'], [3, 'h#hh.', 'DDDD.'], [4, '.Gh#G', '.zzzz'], [4, 'G#hG.', 'zzzz.']]))), // 1 gone, 2 shut
    clawL: pics(F.clawL, EMPTY, at(['.....DDD........', '...DDZZZD.DD....', '..DZXXZzDDZzD...', '.DZXXZzDOZzzzD..', 'DZXXZzzDDZzzzD..', 'DZXZzzzODZzzzzD.', 'DZXZzzzDZzzzzzzD', 'DZXZzzzDZZzzzzzD', ...cL.slice(8)]), at([...cL.slice(0, 15), '........DZzzzD..', '.........DZzzD..', '.........DZzzzD.', '..........DZzzzD', '...........DZzzD', '...........DDDDD'])), // 1 gone, 2 shut
    clawR: pics(F.clawR, EMPTY, at(['......DD....', '..DD.DZZDD..', '.DzZDDzZZZD.', '.DzzZOzzZZZD', 'DzzzZDzzzZZD', 'DzzzzDzzzZZD', ...cR.slice(6)]), at([...cR.slice(0, 11), '..DzzZD.....', '..DzzZD.....', '.DzzzD......', 'DzzzD.......', 'DzzD........', 'DDDD........'])), // 3 = a longer arm, for a lifted claw
  };
  const p = poser(parts), HID = { legsL: [0, 0, 0, 1], legsR: [0, 0, 0, 1], body: [0, 0, 0, 1], eyes: [0, 0, 0, 1], clawL: [0, 0, 0, 1], clawR: [0, 0, 0, 1] };
  // the body sinks `d` pixels between its legs; the legs stay on the floor
  const low = (d, own = {}) => { const o = { shell: [0, 0, d], body: [0, 0, d], eyes: [0, 0, d], clawL: [0, 0, d], clawR: [0, 0, d], ...own }; return p(0, 0, o); };
  const hid = (turn, y) => p(0, 0, { ...HID, shell: [turn, 0, 9 + y, 1] });
  const tuck = low(5, { legsL: [0, 5, 0], legsR: [0, -5, 0], body: [0, 0, 4], eyes: [0, 0, 11], clawL: [0, 11, 9, 2], clawR: [0, -8, 9, 2] });
  const dead = (d, a, e = 2) => p(0, 0, { legsL: [-14, -2, 3], legsR: [14, 2, 3], shell: [a, 0, d + 2], body: [0, 0, d], eyes: [0, 0, d + 5, e], clawL: [-42, -1, d], clawR: [42, 1, d + 1] });
  return { parts, set: { tier: 'strong', height: 38 }, note: 'Attack = the big claw comes down. Attack 2 = both claws snap. Shell Up = hides in its shell, then bursts out.', abilities: [{ id: 'shell', name: 'Shell Up' }], anims: {
    idle: loop(1700, 8, (s, c, i) => low(0.5 - 0.5 * c, { eyes: [0, 0, 0.5 - 1.2 * s], clawL: [2 * s, 0, -0.8 * s, i === 5 ? 2 : 0], clawR: [-2 * s, 0, 0.8 * s, i === 2 ? 2 : 0] })),
    walk: clip(640, [[0, low(0)], [160, low(-1, { legsL: [4, 0, -2], shell: [-2, 0, -1], clawL: [4, 0, -2], clawR: [2, 0, 0] })], [320, low(0)], [480, low(-1, { legsR: [-4, 0, -2], shell: [2, 0, -1], clawL: [-2, 0, 0], clawR: [-4, 0, -2] })], [640, low(0)]]),
    attack: clip(760, [[0, low(0)], [90, low(0.7, { clawL: [-4, 0, -2, 3], clawR: [2, 0, 1], shell: [1, 0, 0.7], eyes: [0, 0, 0] })], [220, low(1.5, { clawL: [-10, -1, -6, 3], clawR: [6, 0, 2], shell: [2, 0, 1.5], eyes: [0, 0, 0.5] })], [360, low(1, { clawL: [-14, -1, -9, 3], clawR: [8, 0, 2], shell: [3, 0, 1], eyes: [0, 0, -0.5] })], [395, 'linear', low(2, { clawL: [2, 2, 0, 0], clawR: [3, 0, 1], shell: [0, 0, 2], eyes: [0, 0, 2] })], [450, 'linear', low(3, { clawL: [22, 5, 11, 2], clawR: [-4, 0, 0], shell: [-3, 0, 3], eyes: [0, 0, 4] })], [540, low(2.5, { clawL: [18, 5, 10, 2], clawR: [-2, 0, 1], shell: [-2, 0, 2.5], eyes: [0, 0, 3] })], [760, low(0)]], 450),
    attack_2: clip(640, [[0, low(0)], [220, low(1, { clawL: [-14, -1, -2, 3], clawR: [14, 1, -2, 3], eyes: [0, 0, 0] })], [260, 'linear', low(1.3, { clawL: [-4, 1, 0], clawR: [4, -1, 0], eyes: [0, 0, 1] })], [330, 'linear', low(2, { clawL: [14, 7, 5, 2], clawR: [-14, -6, 5, 2], eyes: [0, 0, 3] })], [400, low(1, { clawL: [4, 4, 2], clawR: [-4, -3, 2], eyes: [0, 0, 1] })], [470, 'linear', low(2, { clawL: [14, 7, 5, 2], clawR: [-14, -6, 5, 2], eyes: [0, 0, 3] })], [640, low(0)]], 330),
    windup_shell: clip(900, [[0, low(0)], [260, low(-1, { eyes: [0, 0, -2], clawL: [-6, 0, -2], clawR: [6, 0, -2] })], [460, tuck], [480, hid(0, -2)], [560, hid(0, 0)], [650, hid(-3, 0)], [750, hid(3, 0)], [830, hid(-1.5, 0)], [900, hid(0, 0)]]),
    release_shell: clip(700, [[0, hid(0, 0)], [80, hid(4, -1)], [160, hid(-4, -1)], [180, tuck], [225, low(1, { eyes: [0, 0, 3], clawL: [-2, 5, 2, 3], clawR: [2, -4, 2, 3] })], [300, low(-4, { legsL: [-6, -1, -1], legsR: [6, 1, -1], eyes: [0, 0, -7], clawL: [-14, 0, -7, 3], clawR: [14, 0, -7, 3] })], [430, low(2, { eyes: [0, 0, 3], clawL: [-6, 0, 1], clawR: [6, 0, 1] })], [700, low(0)]]),
    hurt: clip(240, [[0, low(0)], [60, low(1, { shell: [-2, 0, 1], eyes: [0, 0, 4, 2], clawL: [6, 0, 1], clawR: [-6, 0, 1] })], [240, low(0)]]),
    stunned: loop(1200, 4, (s) => low(2, { shell: [2 * s, 0, 2], eyes: [5 * s, 0, 4, 2], clawL: [-14 + 3 * s, 0, 5], clawR: [14 + 3 * s, 0, 5] })),
    death: clip(1300, [[0, low(0, { eyes: [0, 0, 3, 2], clawL: [6, 0, 0], clawR: [-6, 0, 0] })], [260, low(-3, { eyes: [0, 0, -5], clawL: [-14, 0, -7, 3], clawR: [14, 0, -7, 3], legsL: [-3, 0, -1], legsR: [3, 0, -1] })], [460, low(-2, { eyes: [0, 0, -4], clawL: [-11, 0, -6, 3], clawR: [16, 0, -6, 3] })], [620, 'linear', dead(5, 3)], [700, dead(3.5, -3)], [790, dead(5, 6)], [960, dead(5, 9)], [1080, dead(5, 7)], [1300, dead(5, 8)]]),
  } };
}

export const OCEAN = { lanternJelly, harpooner, reefShark, deepAngler, siren, coralTitan };
const NAME = { lanternJelly: 'Lantern Jelly', harpooner: 'Drowned Harpooner', reefShark: 'Reef Shark', deepAngler: 'Deep Angler', siren: 'Siren', coralTitan: 'Coral Titan' };
if (process.argv[1] === new URL(import.meta.url).pathname) for (const [id, make] of Object.entries(OCEAN)) {
  const { parts, set, note, abilities = [], anims } = make();
  const d = { id, name: NAME[id], minZoom: 3, ...set, note, abilities, parts, anims: Object.fromEntries(Object.entries(anims).map(([n, c]) => [n, build(parts, c)])) };
  fs.writeFileSync(new URL(`../../../docs/proposals/art-redraw/ocean/${id}-anims.json`, import.meta.url), JSON.stringify(d) + '\n');
  console.log(id, Object.entries(parts).map(([n, q]) => `${n} ${q.w}x${q.h} (${1 + (q.frames || []).length})`).join(', '), '|', Object.keys(anims).join(' '));
}
