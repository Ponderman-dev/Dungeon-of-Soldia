// THE FIRST HERO (floor 200) MOVES, started again from nothing in ROUND 3. Look = first-hero-art.mjs: the picked look at 3/4 size.
// REFUSED: round 1 ('robotic', 'that swing is bad', 'do not make eye expression'), round 2 ('why u animate it like a sidescroller? also horse
// legs???', 'this round is all bad, do not follow this round'). RULES NOW: the game is seen FROM ABOVE and he FACES THE PLAYER, upright: his middle
// never moves sideways, no side steps, no lunge (the scene does the 'forward'); his EYES NEVER CHANGE; arms and legs are his own TYPED art: they get
// shorter when they point at us, longer when they come down, the forearm is typed standing up or lying out: never a bent stick limb.
// Every move = a few strong poses with their own time (quick into the hit, slow out), not a smooth slide. The cape is the user's, waving.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs   -> docs/proposals/art-redraw/first-hero/anims.json   (review page: EXTRA=)
import fs from 'node:fs';
import { build, part } from '../anim-kit.mjs';
import { canvas, typed, lerp } from './kit.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { HEAD, MANTLE, TORSO, LEG, ARM, SWORD, RUNES } from './first-hero-art.mjs';

const { COLOURS, STAR_CLOTH, EDGE, form: shape, signAt } = LAYERS;
const DX = 36, UP = 30, COLS = 144, ROWS = 104; // the drawing grid: his own numbers + this margin (room for the slash and the cape)
const form = (f) => shape(f, -34, -28, 104, 70);
const INK = { ...COLOURS, ...STAR_CLOTH, W: 'eef0ff', m: '6468b8' }; // W = a rune / slash at full light, m = a rune gone out
const hex = (c) => '0x' + String(c).replace(/^(#|0x)/, ''), pal = [...new Set(Object.values(INK).map(hex))], ink = Object.fromEntries(Object.entries(INK).map(([k, c]) => [k, pal.indexOf(hex(c)).toString(36)]));
const OX = -23.5 - DX, OY = -41 - UP; // the drawing grid's corner in character pixels: his middle = 0, his soles = 0

// ---- drawing: layers (typed or a Map of 'x,y' -> letter) onto one grid of palette letters
function picture(layers, dy = 0) {
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  const put = (x, y, c) => { const X = x + DX, Y = y + UP + dy; if (ink[c] && g[Y] && X >= 0 && X < COLS) g[Y][X] = ink[c]; };
  for (const p of layers) { if (p instanceof Map) { for (const [k, c] of p) { const [x, y] = k.split(',').map(Number); put(x, y, c); } continue; }
    const [x, y, rows] = p; rows.forEach((r, j) => [...r].forEach((c, i) => put(x + i, y + j, c))); }
  return g;
}
const swapInk = (layers, map) => layers.map((p) => (p instanceof Map ? new Map([...p].map(([k, c]) => [k, map[c] || c])) : [p[0], p[1], p[2].map((r) => [...r].map((c) => map[c] || c).join('')), p[3]]));
const store = (draw, first) => { const list = [first], pics = [draw(first)]; return { pics, at: (k) => { let i = list.indexOf(k); if (i < 0) { i = list.length; list.push(k); pics.push(draw(k)); } return i; } }; };

const go = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [a, v] = m[i - 1], [b, w] = m[i]; return lerp(v, w, 0.5 - Math.cos(((t - a) / (b - a)) * Math.PI) / 2); } return m.at(-1)[1]; };
const pick = (t, ...m) => { let v = m[0][1]; for (const [a, x] of m) if (t >= a) v = x; return v; };
const wave = (t, ms, s = 0) => Math.sin((t / ms + s) * Math.PI * 2);

// ---- THE CAPE: six points from his shoulder to the tip; poses are mixed, a wave runs to the tip (bigger the further out)
const CAPE = {
  rest: [[28.5, 16], [36, 15.4], [42, 11.8], [48, 9.4], [54, 11.6], [59.4, 11.2]],
  pull: [[28.5, 16], [35.5, 16.8], [42, 16.4], [48, 15], [54, 14.4], [59.4, 12.8]],   // drawn out flat behind a hard move
  up: [[28.5, 16], [34.6, 11.5], [39.8, 6], [45, 1], [50, -3.5], [54, -8]],               // thrown up while he comes down
  fall: [[28.5, 16.5], [34, 20.5], [37.6, 25.6], [41.4, 31], [46.6, 35.4], [53.4, 37.6]],
  floor: [[28.5, 16.5], [33, 22], [35.4, 28.6], [38.4, 34.6], [45, 37.6], [52.6, 38]],    // lying on the ground
};
const PH = 12;
function capePic(key) {
  const [a, b, q, ph, amp, lit] = key.split('|').map((v) => (isNaN(v) ? v : Number(v)));
  const pts = CAPE[a].map((p, i) => { const u = i / 5; return [lerp(p[0], CAPE[b][i][0], q), lerp(p[1], CAPE[b][i][1], q) + amp * 0.75 * u ** 0.8 * Math.sin((u * 1.15 - ph / PH) * Math.PI * 2)]; });
  const line = []; // the points joined by a smooth curve: [x, y, how far along 0..1]
  for (let i = 0; i < 5; i++) for (let k = 0; k < 14; k++) { const t = k / 14, P = (o) => pts[Math.max(0, Math.min(5, i + o))]; line.push([0, 1].map((d) => 0.5 * (2 * P(0)[d] + (P(1)[d] - P(-1)[d]) * t + (2 * P(-1)[d] - 5 * P(0)[d] + 4 * P(1)[d] - P(2)[d]) * t * t + (3 * P(0)[d] - P(-1)[d] - 3 * P(1)[d] + P(2)[d]) * t ** 3)).concat((i + t) / 5)); }
  line.push([...pts[5], 1]);
  const dir = (i) => { const p = line[Math.max(0, i - 6)], n = line[Math.min(line.length - 1, i + 6)], L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [(n[0] - p[0]) / L, (n[1] - p[1]) / L]; };
  const runes = [0.27, 0.58, 0.85].map((u, i) => { const p = line[Math.round(u * (line.length - 1))]; return signAt(Math.round(p[0]), Math.round(p[1]), RUNES[i]); });
  const cloth = form((x, y) => {
    let best = 99, at = 0; line.forEach(([px, py], i) => { const d = Math.hypot(x - px, y - py); if (d < best) { best = d; at = i; } });
    const [dx, dy] = dir(at), [px, py, u] = line[at], v = -(x - px) * dy + (y - py) * dx, along = (x - px) * dx + (y - py) * dy, half = u < 0.6 ? 4.3 - u : 3.7 + (u - 0.6) * 2.6;
    if (Math.abs(v) > half || (at === line.length - 1 && along > 0.5) || (at === 0 && along < -3) || y > 41) return null;
    const r = runes.findIndex((f) => f(x, y)); if (r >= 0) return lit < 0 ? (r < -lit ? 'm' : 't') : r < lit ? 'W' : 't';
    return v > half * 0.55 ? 'R' : 'r';
  });
  return picture([new Map([...cloth].map(([k, c]) => [k, c]))]);
}
Object.assign(EDGE, { W: 'e', m: 'e' });

// ---- AN ARM from his typed arm: [mode, short, dx]. down = hanging (short = rows gone because it points at us, dx = the hand moved in, row by row),
// up = forearm standing up beside the hood, out = forearm lying out to the side. hand() = the middle of the fist.
const GONE = [4, 2, 6, 1, 3, 5];
const armRows = (side, short) => ARM[side][2].filter((_, i) => !GONE.slice(0, short).includes(i));
const hand = ([mode, short = 0, dx = 0]) => (mode === 'up' ? [8 + dx, 12 + short] : mode === 'out' ? [4 + short, 24 + dx] : [15 + dx, 31 - short]);
function armLayers(side, [mode, short = 0, dx = 0]) {
  if (mode === 'down') { const rows = armRows(side, short), n = rows.length - 3; return rows.map((row, i) => [ARM[side][0] + Math.round(dx * Math.min(1, Math.max(0, i / (n - 1)))), 22 + i, [row]]); }
  const fore = ARM.L[2].slice(3).filter((_, i) => ![1, 3, 0, 2].slice(0, short).includes(i)), n = fore.length, m = new Map(), put = (x, y, c) => c !== '.' && m.set(`${side === 'L' ? x : 46 - x},${y}`, c);
  if (mode === 'up') { ['NNNNNN', 'nnnnnN', 'NNNNNN'].forEach((row, j) => [...row].forEach((c, i) => put(7 + i, 19 + j, c))); fore.forEach((row, i) => [...row].forEach((c, k) => put(6 + dx + k, 19 - i, c))); }
  else { ['NNNNN', 'nnnnn', 'NNNNN'].forEach((row, j) => [...row].forEach((c, i) => put(10 + i, 23 + j, c))); fore.forEach((row, i) => [...row].forEach((c, k) => put(3 + short + n - 1 - i, 22 + dx + k, c))); }
  return [m];
}
// THE SWORD in the fist: deg 90 = down, 180 = left, 270 = up; len = how much blade we see (less = it points at us); stuck = its tip is in the ground
const LEN = 16;
function swordAt([hx, hy], deg, len = LEN, stuck = 0) {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), uv = (x, y) => [(x - hx) * dx + (y - hy) * dy, -(x - hx) * dy + (y - hy) * dx], side = dx * 0.4 - dy > 0 ? 1 : -1, end = 2.6 + (stuck ? LEN : len);
  const blade = form((x, y) => { const [u, v] = uv(x, y); if (u < 2 || u > 2.6 + len || Math.abs(v) > 3 * Math.min(1, (end - u) / 5)) return null; const q = v * side; return Math.abs(v) < 0.52 && u < end - 4.5 ? 'y' : q > 0.6 ? 'a' : q < -0.6 ? 'c' : 'b'; });
  const bar = new Map(); for (let v = -6; v <= 6; v += 0.4) for (let u = 1.8; u <= 3.8; u += 0.4) bar.set(`${Math.round(hx + dx * u - dy * v)},${Math.round(hy + dy * u + dx * v)}`, Math.abs(v) > 5.3 || u > 3.3 || u < 2 ? 'G' : Math.round(v) % 4 === 0 ? 'g' : 'w');
  return [blade, bar];
}
// key = [arm, sword]: sword null = his typed sword, moving up and down with the hand
const swordArm = (key) => { const [arm, sw] = key === 'still' ? [['down', 0, 0], null] : JSON.parse(key);
  if (!sw) return picture([...SWORD.map((p) => [p[0] + (arm[2] || 0), p[1] - arm[1], p[2]]), ...armLayers('L', arm)]);
  const blade = swordAt(hand(arm), ...sw); return picture([...(sw[2] > 1 ? swapInk(blade, { y: 'd' }) : blade), ...armLayers('L', arm)]); };
const freeArm = (key) => picture(armLayers('R', key === 'still' ? ['down', 0, 0] : JSON.parse(key)));

// ---- THE SLASH, seen from above: a piece of a ring round him [centre x, y, width, height, from, to in degrees, age 0..2]
const slashPic = (key) => { if (key === 'none') return picture([]); const [cx, cy, rx, ry, from, to, age] = JSON.parse(key), m = new Map(), lo = Math.min(from, to);
  for (let y = -26; y < 72; y++) for (let x = -34; x < 100; x++) { const X = (x - cx) / rx, Y = (y - cy) / ry; let a = (Math.atan2(Y, X) * 180) / Math.PI; while (a < lo) a += 360; const p = (a - from) / (to - from), d = Math.hypot(X, Y), tail = age * 0.3; if (p < tail || p > 1) continue;
    const thick = (0.36 - age * 0.1) * Math.sin(((p - tail) / (1 - tail)) * Math.PI * 0.72) ** 0.8; if (d > 0.985 || d < 1 - thick) continue; m.set(`${x},${y}`, age < 2 && d < 1 - thick * 0.15 && d > 1 - thick * 0.62 ? 'W' : 't'); }
  return picture([m]); };

// ---- A LEG from the front: the typed leg; key: how far the hip sinks | the foot nearer to us (+, lower) or lifted (-)
const LESS = [6, 2, 7, 5, 1, 3], MORE = [6, 1, 5];
const legPic = (side) => (key) => { const [sink, foot] = key.split('|').map(Number), d = Math.max(-6, Math.min(3, foot - sink)), out = [];
  LEG[side][2].forEach((q, i) => { if (d < 0 && LESS.slice(0, -d).includes(i)) return; out.push(q); if (d > 0 && MORE.slice(0, d).includes(i)) out.push(q); });
  return picture([[LEG[side][0], LEG[side][1] + sink, out]]); };

// ---- HEAD and MANTLE pictures (runes normal, lit, out)
const headPic = (map) => picture(swapInk([HEAD], map));
const chestPic = (map) => picture(swapInk([MANTLE], map));

export function firstHero() {
  const cape = store(capePic, 'rest|rest|0|0|3|0'), armL = store(swordArm, 'still'), armR = store(freeArm, 'still'), slash = store(slashPic, 'none'), legL = store(legPic('L'), '0|0'), legR = store(legPic('R'), '0|0');
  // ---- one pose, whole pixels: y = how far he sinks; top / head / arms = the same for those parts when they come later; feet [left, right]; L, R = arms; sw = sword [deg, len, stuck]
  const he = ({ y = 0, hips = y, top = y, head = top, arms = top, feet = [0, 0], L = ['down', 0, 0], sw = null, R = ['down', 0, 0], glow = 0, c = ['rest', 'rest', 0, 0], cut = 'none' }) => {
    head = Math.max(top, Math.min(top + 5, head)); // never off his shoulders
    const i = Math.round, still = (a) => a[0] === 'down' && !a[1] && !a[2], o = {}, [a, b, m, ph, amp = 3, lit = 0] = c, mix = i(m * 4) / 4;
    o.cape = [0, 0, i(top), cape.at([mix === 1 ? b : a, mix === 0 ? a : b, mix === 1 ? 0 : mix, ((Math.floor(ph * PH + 0.001) % PH) + PH) % PH, amp, lit].join('|'))];
    o.legL = [0, 0, 0, legL.at(`${i(hips)}|${i(feet[0])}`)]; o.legR = [0, 0, 0, legR.at(`${i(hips)}|${i(feet[1])}`)]; o.torso = [0, 0, i(y)];
    o.armL = [0, 0, i(arms), armL.at(still(L) && !sw ? 'still' : JSON.stringify([L, sw]))]; o.armR = [0, 0, i(arms), armR.at(still(R) ? 'still' : JSON.stringify(R))];
    o.slash = [0, 0, 0, slash.at(cut === 'none' ? cut : JSON.stringify(cut))]; o.mantle = [0, 0, i(top), glow]; o.head = [0, 0, i(head), glow]; return o;
  };
  const film = (length, step, f, hitAt) => { const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, k) => [(length * k) / n, 'hold', he(f((length * k) / n))]) }; };
  // a move as poses: [time, pose]; the cape waves on under it (its own list of [time, pose, mix])
  const poses = (length, list, cp, hitAt) => film(length, 20, (t) => { const p = pick(t, ...list), [, a, m] = cp.reduce((v, w) => (t >= w[0] ? w : v), cp[0]), later = pick(t - 40, ...list); return { ...p, top: p.top ?? p.y ?? 0, head: p.head ?? later.y ?? 0, c: ['rest', a, m, t / 1200, 3, p.lit || 0] }; }, hitAt);
  const D = (s = 0, dx = 0) => ['down', s, dx], UP_ = (s = 0, dx = 0) => ['up', s, dx], OUT = (s = 0, dy = 0) => ['out', s, dy];
  const CHOP = (to, age) => [13, 23, 14, 22, 285, to, age], SWEEP = (to, age) => [17, 30, 23, 13, -8, to, age];

  const clips = {
    // He stands and waits: a slow breath goes up through shoulders, head and hands one after the other; the cape waves; now and then his runes light up in turn.
    idle: film(9600, 80, (t) => { const b = (ms) => (Math.sin(((t - ms) / 3200) * Math.PI * 2) > 0 ? 1 : 0), k = Math.floor((t - 5600) / 400); return { y: 0, top: b(0), head: b(160), arms: b(320), glow: t > 6000 && t < 7200 ? 1 : 0, c: ['rest', 'rest', 0, t / 1600, 3, [1, 2, 3, 3][k] || 0] }; }),
    // WALK towards us: a foot lifts, comes down nearer (lower on the screen), then slides back under him; he sinks on each landing; the hand of the other side comes forward.
    walk: film(960, 40, (t) => {
      const foot = (s) => { const p = (t / 960 + s) % 1; return p < 0.5 ? lerp(1.6, -1, p / 0.5) : lerp(-1, 1.6, (p - 0.5) / 0.5) - 3 * Math.sin(((p - 0.5) / 0.5) * Math.PI); }, bob = (ms) => 0.5 + 0.7 * Math.cos(((t - ms) / 480) * Math.PI * 2 - 0.7), swing = (s) => Math.round(1 - 1 * Math.cos((t / 960 + s) * Math.PI * 2 - 0.5));
      return { y: bob(0), top: bob(40), head: bob(80), arms: bob(60), feet: [foot(0), foot(0.5)], L: D(swing(0.5)), R: D(swing(0)), c: ['rest', 'rest', 0, t / 960, 3] };
    }),
    // CHOP: sinks and gathers; the sword goes up beside his hood and WAITS; then straight down in front of him with all his weight; he stays down in it a moment.
    attack: poses(900, [
      [0, {}], [40, { y: 1, L: D(2), sw: [122, 15], R: D(1) }], [90, { y: 2, L: D(4), sw: [140, 12], R: D(2) }], [150, { y: 2, L: UP_(4), sw: [215, 11], R: D(3) }], [200, { y: 1, L: UP_(2), sw: [255, 14], R: D(3) }],
      [240, { y: -1, L: UP_(), sw: [272], R: D(2), glow: 1 }], [290, { y: -2, L: UP_(), sw: [280], R: D(2), glow: 1 }], [390, { y: -1, L: UP_(1), sw: [285], R: D(2), glow: 1 }],
      [410, { y: 2, L: D(5, -1), sw: [165, 10], R: D(3), glow: 1, cut: CHOP(165, 0) }], [440, { y: 4, L: D(2, 3), sw: [92, 16], R: D(4), glow: 1, cut: CHOP(82, 0) }], [490, { y: 4, L: D(2, 3), sw: [92, 16], R: D(4), glow: 1, cut: CHOP(82, 1) }], [540, { y: 3, L: D(2, 3), sw: [92, 16], R: D(4), glow: 1, cut: CHOP(82, 2) }],
      [590, { y: 3, L: D(2, 3), sw: [92, 16], R: D(3) }], [700, { y: 2, L: D(2, 2), sw: [98, 16], R: D(2) }], [760, { y: 2, L: D(2, 1), sw: [106, 16], R: D(2) }], [810, { y: 1, L: D(1), sw: [114, 16], R: D(1) }], [860, {}],
    ], [[0, 'rest', 0], [90, 'fall', 0.25], [240, 'rest', 0], [430, 'up', 0.25], [470, 'up', 0.5], [520, 'up', 0.75], [640, 'up', 0.5], [720, 'up', 0.25], [800, 'rest', 0]], 440),
    // SWEEP: draws the sword in across his waist and waits; then round in front of him to the other side, the arm stretched out.
    attack_2: poses(900, [
      [0, {}], [40, { y: 1, L: D(1, 2), sw: [96, 14] }], [90, { y: 2, L: D(2, 4), sw: [66, 11], R: D(2) }], [140, { y: 2, L: D(4, 5), sw: [30, 13], R: D(3) }], [190, { y: 2, L: D(5, 6), sw: [10, 16], R: D(4), glow: 1 }], [280, { y: 3, L: D(5, 7), sw: [6, 16], R: D(4), glow: 1 }],
      [370, { y: 2, L: D(3, 4), sw: [60, 11], R: D(3), glow: 1, cut: SWEEP(75, 0) }], [395, { y: 2, L: D(2, 0), sw: [118, 12], R: D(2), glow: 1, cut: SWEEP(130, 0) }], [420, { y: 1, L: OUT(), sw: [180, 16], R: D(2), glow: 1, cut: SWEEP(190, 0) }], [470, { y: 1, L: OUT(), sw: [186, 16], R: D(2), glow: 1, cut: SWEEP(190, 1) }], [520, { y: 1, L: OUT(), sw: [186, 16], R: D(2), glow: 1, cut: SWEEP(190, 2) }],
      [570, { y: 1, L: OUT(), sw: [186, 16], R: D(2) }], [680, { y: 2, L: OUT(2), sw: [172, 14], R: D(2) }], [730, { y: 2, L: D(4, -2), sw: [146, 14], R: D(1) }], [790, { y: 1, L: D(2), sw: [126, 15] }], [850, {}],
    ], [[0, 'rest', 0], [380, 'pull', 0.25], [420, 'pull', 0.75], [560, 'pull', 0.5], [660, 'pull', 0.25], [760, 'rest', 0]], 410),
    // A hard hit: his knees give and his hands jerk up; he catches himself.
    hurt: poses(340, [[0, {}], [20, { y: 2, L: D(3), sw: [128, 14], R: D(4), head: 4 }], [100, { y: 2, L: D(3), sw: [128, 14], R: D(3) }], [180, { y: 2, L: D(2), R: D(2) }], [260, { y: 1, L: D(1), R: D(1) }], [320, {}]], [[0, 'rest', 0]]),
    // Down on his knees, both hands on the sword, breathing hard.
    stunned: film(1600, 80, (t) => { const b = (ms) => (Math.sin(((t - ms) / 1600) * Math.PI * 2) > 0 ? 1 : 0); return { y: 5, hips: 5, top: 5 + b(0), head: 6 + b(160), arms: 5, L: D(5, 8), R: D(5, -8), sw: [90, 9, 1], c: ['fall', 'fall', 0, t / 1600, 1.5] }; }),
    // DEATH: the last hit, his runes flare; he sets the sword down in front of him, tries to rise, sinks on his knees; runes and sword go out one by one; his head drops.
    death: film(3600, 40, (t) => {
      const y = pick(t, [0, 0], [40, 3], [160, 2], [360, 1], [560, 2], [760, 3], [900, 2], [1040, 1], [1240, 2], [1320, 4], [1360, 6], [1440, 5]), grip = { L: D(5, 8), R: D(5, -8) }, flare = t >= 40 && t < 700;
      const arms = t < 40 ? {} : t < 200 ? { L: D(3), sw: [130, 14], R: D(4) } : t < 460 ? { L: D(2), sw: [122, 15], R: D(2) } : t < 560 ? { L: D(4, 3), sw: [108, 13], R: D(3, -2) } : t < 640 ? { L: D(5, 5), sw: [96, 12], R: D(5, -5) } : { ...grip, sw: [90, t < 1320 ? 12 : 9, t > 2900 ? 2 : 1] };
      return { y, ...arms, head: y + pick(t, [0, 0], [40, 1], [300, 0], [760, 1], [1400, 2], [2700, 3], [2760, 4]), glow: flare ? 1 : t < 2550 ? 0 : 2,
        c: [...(t < 1100 ? ['rest', 'fall', go(t, [500, 0], [1100, 0.5])] : ['fall', 'floor', go(t, [1100, 0], [1800, 1])]), t < 1800 ? t / 1600 : 0, t < 1100 ? 2 : t < 1800 ? 1 : 0, flare ? 3 : pick(t, [0, 0], [1850, -1], [2200, -2], [2550, -3])] }; }),
  };
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax + DX, OY + ay + UP], pics.slice(1)), LIT = [{}, { t: 'W' }, { t: 'm' }];
  const parts = {
    cape: P(cape.pics, 28, 16), legR: P(legR.pics, 27, 31), legL: P(legL.pics, 19, 31), torso: P([picture([TORSO])], 23, 29), armR: P(armR.pics, 31, 22), slash: P(slash.pics, 13, 22), armL: P(armL.pics, 15, 22),
    mantle: P(LIT.map(chestPic), 23, 18), head: P(LIT.map(headPic), 23, 16),
  };
  // at most 41 pictures per part: the rest goes to a twin part drawn at the same place (empty while the other one shows)
  const MOST = 40, twins = {}, split = {};
  for (const [n, p] of Object.entries(parts)) {
    const rows = [p.art.rows, ...(p.frames || [])], none = rows[0].map((q) => '.'.repeat(q.length)); if (rows.length <= MOST + 1) { split[n] = p; continue; }
    twins[n] = []; for (let k = 0; k * MOST < rows.length; k++) { const own = rows.slice(k * MOST, (k + 1) * MOST), name = k ? n + (k + 1) : n; twins[n].push([name, k ? 0 : own.length, k ? 1 : 0]); const all = k ? [none, ...own] : [...own, none]; split[name] = { ...p, art: { ...p.art, rows: all[0] }, frames: all.slice(1) }; }
  }
  const share = (pose) => { const o = { ...pose }; for (const [n, list] of Object.entries(twins)) list.forEach(([name, empty, from], k) => { const v = pose[n] || [0, 0, 0, 0], f = v[3] || 0; o[name] = [v[0], v[1], v[2], Math.floor(f / MOST) === k ? (f % MOST) + from : empty]; }); return o; };
  const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
  return { id: 'first_hero', name: 'The First Hero', boss: true, note: 'Started again: he faces you, seen from above, with his own arms and legs. "Attack 2" is a second version of the attack.', height: 41, bodyWidth: 30, parts: split, anims: Object.fromEntries(Object.entries(clips).map(([id, c]) => [id, lean(build(split, { ...c, keys: c.keys.map(([t, e, o]) => [t, e, share(o)]) }))])) };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const k = firstHero();
  console.log(Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '), '| colours', pal.length);
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/first-hero/anims.json', import.meta.url), JSON.stringify(k));
}
