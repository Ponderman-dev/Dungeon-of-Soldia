// THE FIRST HERO (floor 200) MOVES: the picked look (first-hero-looks.mjs, SKETCH2 'big' = the user's own clothes sketch with three big
// runes on the cape) cut into parts. Every pose is DRAWN as a picture of its own (no part is tilted or stretched):
// the cape = a ribbon along a line of points with a wave running through it; the sword arm = shoulder, elbow, hand + the sword in the
// fist (the hand leads, the elbow follows, the sword never leaves the hand and never crosses his face); the legs lose rows when he
// crouches, so the hips stay on the body. Parts, back to front: cape / legL, legR / torso / armR / armL (with the sword) / slash / mantle / head.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs   -> docs/proposals/art-redraw/first-hero/anims.json   (review page: EXTRA=)
import fs from 'node:fs';
import { build, part } from '../anim-kit.mjs';
import { canvas, typed, lerp } from './kit.mjs';
import { LAYERS } from './first-hero-looks.mjs';

const { COLOURS, STAR_CLOTH, BIG_RUNES, S_CAPE, S_CHEST, S_HOOD, S_RIM, S_FACE, S_GOLD, PLEAT, BARE, LEGS, ARM_L, ARM_R, EDGE, form, outlined, mirror, cutTop, signAt, OWN_SWORD, DX, UP } = LAYERS;
const INK = { ...COLOURS, ...STAR_CLOTH, W: 'eef0ff', m: '6468b8', f: 'ffd890', o: '7a3a34' }; // W = a rune / slash at full light, m = a rune gone out, f = eyes blazing, o = eyes nearly out
const hex = (c) => '0x' + String(c).replace(/^(#|0x)/, ''), pal = [...new Set(Object.values(INK).map(hex))], ink = Object.fromEntries(Object.entries(INK).map(([k, c]) => [k, pal.indexOf(hex(c)).toString(36)]));
const OX = -52.5, OY = -75; // the drawing grid's corner in character pixels: his middle = 0, his soles = 0

// ---- drawing: layers (typed or a Map of 'x,y' -> letter) onto one grid of palette letters
function picture(layers, dy = 0) {
  const g = Array.from({ length: 84 }, () => Array(104).fill('.'));
  const put = (x, y, c) => { const X = x + DX, Y = y + UP + dy; if (ink[c] && g[Y] && X >= 0 && X < 104) g[Y][X] = ink[c]; };
  for (const p of layers) { if (p instanceof Map) { for (const [k, c] of p) { const [x, y] = k.split(',').map(Number); put(x, y, c); } continue; }
    const [x, y, rows, whole] = p; (rows.length > 1 && !whole ? outlined(rows) : rows).forEach((r, j) => [...r].forEach((c, i) => put(x + i, y + j, c))); }
  return g;
}
const swapInk = (layers, map) => layers.map((p) => (p instanceof Map ? new Map([...p].map(([k, c]) => [k, map[c] || c])) : [p[0], p[1], p[2].map((r) => [...r].map((c) => map[c] || c).join('')), p[3]]));
const store = (draw, first) => { const list = [first], pics = [draw(first)]; return { pics, at: (k) => { let i = list.indexOf(k); if (i < 0) { i = list.length; list.push(k); pics.push(draw(k)); } return i; } }; };

// ---- time helpers
const go = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [a, v] = m[i - 1], [b, w] = m[i]; return lerp(v, w, 0.5 - Math.cos(((t - a) / (b - a)) * Math.PI) / 2); } return m.at(-1)[1]; };
const pick = (t, ...m) => { let v = m[0][1]; for (const [a, x] of m) if (t >= a) v = x; return v; };
const wave = (t, ms, s = 0) => Math.sin((t / ms + s) * Math.PI * 2);
const shake = (t, n) => (Math.floor(t / 45) % 2 ? n : -n);

// ---- THE CAPE: six points from his shoulder to the tip; poses are mixed, a wave runs to the tip (bigger the further out)
const CAPE = {
  rest: [[38, 21], [48, 20.4], [56, 15.8], [64, 12.6], [72, 15.4], [79, 15]],
  pull: [[38, 21], [47, 22.5], [56, 22], [64, 20], [72, 19.4], [79, 17]],                    // drawn out flat behind a hard move
  up: [[38, 21], [46, 15], [53, 8], [60, 1], [66, -5], [71, -11]],                               // thrown up while he comes down
  fall: [[38, 22], [45, 27], [50, 34], [55, 41], [62, 47], [71, 50]],
  floor: [[38, 22], [44, 29], [47, 38], [51, 46], [60, 50], [70, 50.5]],                      // lying on the ground
};
const PH = 10;
function capePic(key) {
  if (key === 'still') return picture([S_CAPE('big')]);
  const [a, b, q, ph, amp, lit] = key.split('|').map((v) => (isNaN(v) ? v : Number(v)));
  const pts = CAPE[a].map((p, i) => { const u = i / 5; return [lerp(p[0], CAPE[b][i][0], q), lerp(p[1], CAPE[b][i][1], q) + amp * u ** 0.8 * Math.sin((u * 1.15 - ph / PH) * Math.PI * 2)]; });
  const line = []; // the points joined by a smooth curve: [x, y, how far along 0..1]
  for (let i = 0; i < 5; i++) for (let k = 0; k < 14; k++) { const t = k / 14, P = (o) => pts[Math.max(0, Math.min(5, i + o))]; line.push([0, 1].map((d) => 0.5 * (2 * P(0)[d] + (P(1)[d] - P(-1)[d]) * t + (2 * P(-1)[d] - 5 * P(0)[d] + 4 * P(1)[d] - P(2)[d]) * t * t + (3 * P(0)[d] - P(-1)[d] - 3 * P(1)[d] + P(2)[d]) * t ** 3)).concat((i + t) / 5)); }
  line.push([...pts[5], 1]);
  const dir = (i) => { const p = line[Math.max(0, i - 6)], n = line[Math.min(line.length - 1, i + 6)], L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [(n[0] - p[0]) / L, (n[1] - p[1]) / L]; };
  const runes = [0.27, 0.58, 0.85].map((u, i) => { const p = line[Math.round(u * (line.length - 1))]; return signAt(Math.round(p[0]), Math.round(p[1]), BIG_RUNES[i]); });
  const cloth = form((x, y) => {
    let best = 99, at = 0; line.forEach(([px, py], i) => { const d = Math.hypot(x - px, y - py); if (d < best) { best = d; at = i; } });
    const [dx, dy] = dir(at), [px, py, u] = line[at], v = -(x - px) * dy + (y - py) * dx, along = (x - px) * dx + (y - py) * dy, half = u < 0.6 ? 5.6 - u * 1.4 : 4.8 + (u - 0.6) * 4;
    if (Math.abs(v) > half || (at === line.length - 1 && along > 0.5) || (at === 0 && along < -4) || y > 54) return null;
    const r = runes.findIndex((f) => f(x, y)); if (r >= 0) return lit < 0 ? (r < -lit ? 'm' : 't') : r < lit ? 'W' : 't';
    return v > half * 0.55 ? 'R' : 'r';
  });
  return picture([new Map([...cloth].map(([k, c]) => [k, c]))]);
}
Object.assign(EDGE, { W: 'e', m: 'e' });

// ---- AN ARM: shoulder -> elbow -> fist, in his own armour: mail, elbow plate, forearm plate, gauntlet
const SHO = { L: [17, 28], R: [44, 28] }, A1 = 7.6, A2 = 8;
function bones(side, hand) {
  const [sx, sy] = SHO[side], out = side === 'L' ? 1 : -1; let [hx, hy] = hand, d = Math.hypot(hx - sx, hy - sy); const far = A1 + A2 - 0.3;
  if (d > far) { hx = sx + ((hx - sx) * far) / d; hy = sy + ((hy - sy) * far) / d; d = far; }
  const a = Math.atan2(hy - sy, hx - sx), c = Math.acos(Math.max(-1, Math.min(1, (A1 * A1 + d * d - A2 * A2) / (2 * A1 * Math.max(d, 0.1)))));
  return { S: [sx, sy], E: [sx + Math.cos(a + c * out) * A1, sy + Math.sin(a + c * out) * A1], H: [hx, hy] };
}
function arm(side, hand) {
  const { S, E, H } = bones(side, hand);
  const near = (x, y, [ax, ay], [bx, by]) => { const l = (bx - ax) ** 2 + (by - ay) ** 2, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)), dx = x - ax - (bx - ax) * u, dy = y - ay - (by - ay) * u; return [Math.hypot(dx, dy), u, dx, dy]; };
  const tone = (dx, dy, r) => { const l = -(dx * 0.85 + dy * 0.45) / r; return l > 0.3 && l < 0.75 ? 'a' : l < -0.3 ? 'c' : 'b'; };
  const f = [(H[0] - E[0]) / A2, (H[1] - E[1]) / A2];
  return [form((x, y) => { const [d, u, dx, dy] = near(x, y, S, E); return d > 2.8 ? null : dx + dy > 0.8 ? 'N' : 'n'; }),
    form((x, y) => { const [d, u, dx, dy] = near(x, y, E, H); if (d > 3.5 || u > 0.86) return null; return Math.abs(u - 0.4) < 0.07 ? 'd' : tone(dx, dy, 3.5); }),
    form((x, y) => { const dx = x - H[0], dy = y - H[1], al = dx * f[0] + dy * f[1], ac = -dx * f[1] + dy * f[0]; if (Math.abs(al) > 2.8 || Math.abs(ac) > 3.5 || Math.abs(al) + Math.abs(ac) > 5.4) return null; return Math.round(al) === 0 && Math.abs(ac) < 2 ? 'd' : tone(dx, dy, 3.6); })];
}
// THE SWORD in the fist: deg 90 = pointing down, 180 = to the left, 270 = up; `len` = how much blade shows (less = stuck in the ground)
const LEN = 21;
function swordAt([hx, hy], deg, len = LEN) {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), uv = (x, y) => [(x - hx) * dx + (y - hy) * dy, -(x - hx) * dy + (y - hy) * dx], side = dx * 0.4 - dy * 1 > 0 ? 1 : -1; // (light from the left)
  const blade = form((x, y) => { const [u, v] = uv(x, y), end = 3.5 + LEN; if (u < 3 || u > 3.5 + len || Math.abs(v) > 3.2 * Math.min(1, (end - u) / 5)) return null; const q = v * side; return Math.abs(v) < 0.6 && u < end - 3 ? 'y' : q > 1.2 ? 'a' : q < -1.2 ? 'c' : 'b'; });
  const grip = form((x, y) => { const [u, v] = uv(x, y); return u < -6 || u > 3 ? null : u < -4 ? (Math.abs(v) < 1.7 ? 'g' : null) : Math.abs(v) < 1.1 ? 'N' : null; });
  const bar = new Map(); for (let v = -8; v <= 8; v += 0.4) for (let u = 2.4; u <= 4.6; u += 0.4) { const x = Math.round(hx + dx * u - dy * v), y = Math.round(hy + dy * u + dx * v); bar.set(`${x},${y}`, Math.abs(v) > 7.2 || u > 4 || u < 2.7 ? 'G' : Math.round(v) % 4 === 0 ? 'g' : 'w'); }
  return [blade, grip, bar];
}
const REST_L = [17, 42], REST_R = [44, 42], REST_DEG = 117;
const swordArm = (key) => { if (key === 'still') return picture([...OWN_SWORD(), cutTop(ARM_L, 8), mirror(ARM_R, 0, 7)]); const [x, y, deg, len, cold] = key.split('|').map(Number); const { H } = bones('L', [x, y]); return picture([...swapInk(swordAt(H, deg, len), cold ? { y: 'd' } : {}), ...arm('L', [x, y])]); };
const freeArm = (key) => (key === 'still' ? picture([ARM_R]) : picture(arm('R', key.split('|').map(Number))));

// ---- THE SLASH: a crescent of light behind the blade, round his shoulder: [from, to] degrees, `age` 0 fresh .. 2 fading
const slashPic = (key) => { if (key === 'none') return picture([]); const [cx, cy, from, to, R, age] = key.split('|').map(Number), m = new Map();
  for (let y = -20; y < 63; y++) for (let x = -21; x < 81; x++) { let a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI; while (a < Math.min(from, to)) a += 360; const q = (a - from) / (to - from), r = Math.hypot(x - cx, y - cy); if (q < age * 0.28 || q > 1) continue;
    const thick = (8 - age * 2.6) * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62) ** 1.2; if (r > R || r < R - thick) continue; m.set(`${x},${y}`, r > R - 1.2 ? 't' : r > R - thick * 0.6 ? (age ? 't' : 'W') : age ? 'm' : 't'); }
  return picture([m]); };

// ---- LEGS: `up` rows are left out above the foot (the foot lifts, or the body sinks: the hip stays on the body)
const SKIP = [8, 3, 7, 9, 4, 1, 6];
const legPic = (side) => (key) => { const up = Number(key), rows = LEGS[2].map((r) => (side === 'L' ? r.slice(0, 11) : r.slice(11)).replace(/^\./, '.')), keep = outlined(rows).filter((_, i) => !SKIP.slice(0, up).includes(i)); return picture([[LEGS[0] + (side === 'L' ? 0 : 11), LEGS[1], keep, 'whole']]); };

// ---- HEAD and MANTLE pictures
const FACE = ['rest', 'shut', 'blaze', 'dim', 'out'];
const headPic = (k) => { const map = { rest: {}, shut: { y: 'k' }, blaze: { t: 'W' }, dim: { y: 'o' }, out: { y: 'k', t: 'm' } }[k], eyes = k === 'blaze' ? [S_FACE[0], S_FACE[1], S_FACE[2].map((r, i) => (i === 7 ? 'ky..dbc..yk'.replace(/\./g, 'k') : i === 8 ? 'kffk.d.kffk' : i === 9 ? 'dkfykkkyfkd' : r))] : S_FACE; return picture(swapInk([S_HOOD, S_RIM, [...eyes, 'whole']], map)); };
const chestPic = (map) => picture(swapInk([S_CHEST, [...PLEAT, 'whole'], ...S_GOLD()], map));

export function firstHero() {
  const cape = store(capePic, 'still'), armL = store(swordArm, 'still'), armR = store(freeArm, 'still'), slash = store(slashPic, 'none'), legL = store(legPic('L'), '0'), legR = store(legPic('R'), '0');
  // ---- one pose. Y = everything; low = how far he sinks on his knees; feet [left, right] lifted; sword [hand x, y, degrees, blade showing]
  // degrees; a 5th value = its glow is out); free = the other hand; head [x, y, face]; cape [pose a, pose b, mix, wave phase, wave size, runes lit]; cut = slash
  const he = ({ Y = 0, low = 0, feet = [0, 0], sword, free, head = [], cape: c, glow = 0, cut = 'none', breath = 0 }) => {
    const y = Math.round(low), q = (v, n = 1) => Math.round(v / n) * n;
    const L = !sword ? 'still' : [q(sword[0]), q(sword[1]), q(sword[2], 9), q(sword[3] ?? LEN), sword[4] || 0].join('|'), R = !free ? 'still' : [q(free[0]), q(free[1])].join('|');
    let K = 'still'; if (c) { let [a, b, m, ph, amp = 3, lit = 0] = c; m = Math.round(m * 3) / 3; if (!m) b = a; if (m === 1) { a = b; m = 0; } K = [a, b, m, ((Math.floor(ph * PH + 0.001) % PH) + PH) % PH, amp, lit].join('|'); }
    const arms = [0, 0, y + breath];
    return { Y, cape: [0, 0, y + breath, cape.at(K)], legL: [0, 0, y - feet[0], legL.at(String(Math.max(0, Math.min(7, Math.round(y + feet[0])))))], legR: [0, 0, y - feet[1], legR.at(String(Math.max(0, Math.min(7, Math.round(y + feet[1])))))],
      torso: [0, 0, y + breath * 0.5], armL: [...arms, armL.at(L)], armR: [...arms, armR.at(R)], slash: [0, 0, y, slash.at(cut)], mantle: [0, 0, y + breath, glow], head: [0, head[0] || 0, y + breath + (head[1] || 0), FACE.indexOf(head[2] || 'rest')] };
  };
  const film = (length, step, f, hitAt) => { const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'hold', he(f((length * i) / n))]) }; };
  const wind = (t, amp = 3, ms = 1300) => ['rest', 'rest', 0, t / ms, amp];
  const breathe = (t, ms = 2600) => Math.round(0.5 + 0.5 * wave(t, ms)); // whole pixels
  const arc = (a, b, R, age, c = [17, 28]) => [...c, a, b, R, age].join('|');

  const clips = {
    // He stands and waits, the cape waving; he blinks, looks down on you, and once his runes light up one after the other.
    idle: film(10400, 65, (t) => {
      const b = breathe(t), lit = t > 5850 && t < 7150, blink = (t > 1700 && t < 1840) || (t > 4400 && t < 4530) || (t > 9000 && t < 9130), k = Math.floor(((t - 5850) / 1300) * 5);
      return { breath: b, cape: [...wind(t), lit ? [1, 2, 3, 3, 1][Math.max(0, Math.min(4, k))] : 0], glow: lit && k > 0 && k < 4 ? 1 : 0, head: [0, t > 2600 && t < 4000 ? 1 : 0, blink ? 'shut' : lit && k > 1 && k < 4 ? 'blaze' : 'rest'] };
    }),
    // A slow heavy walk: one knee at a time, the body drops on each step, the sword hangs ready.
    walk: film(1040, 65, (t) => {
      const q = t / 1040, foot = (s) => { const p = (q + s) % 1; return p < 0.4 ? Math.round(3 * Math.sin((p / 0.4) * Math.PI)) : 0; }, down = (q > 0.4 && q < 0.52) || q > 0.92 ? 1 : 0;
      return { low: down, feet: [foot(0), foot(0.5)], cape: ['rest', 'pull', 0.34, t / 1040, 3] , head: [0, 0, 'rest'] };
    }),
    // CHOP: the sword goes up beside his head, waits a moment, and comes down hard on the left; the cape flies up behind him.
    attack: film(880, 40, (t) => ({
      Y: go(t, [0, 0], [240, -2], [360, -2], [440, 0]), low: go(t, [0, 0], [120, 2], [240, 0], [380, 0], [440, 4], [600, 4], [800, 0]),
      sword: t < 40 || t > 830 ? null : [go(t, [0, 17], [120, 9], [260, 8], [370, 8], [440, 6], [600, 7], [820, 17]), go(t, [0, 42], [120, 36], [260, 19], [370, 18], [440, 36], [600, 37], [820, 42]), go(t, [0, 117], [120, 170], [260, 262], [370, 272], [440, 148], [600, 145], [820, 117])],
      free: t < 80 || t > 800 ? null : [go(t, [80, 44], [260, 48], [370, 48], [440, 46], [800, 44]), go(t, [80, 42], [260, 38], [370, 38], [440, 40], [800, 42])],
      cape: t < 380 ? ['rest', 'fall', go(t, [0, 0], [240, 0.34]), t / 1000, 2] : ['rest', 'up', go(t, [380, 0], [470, 0.67], [560, 0.67], [840, 0]), t / 1000, 2], head: [0, go(t, [0, 0], [240, -1], [440, 1], [600, 1], [800, 0]), t > 160 && t < 640 ? 'blaze' : 'rest'], glow: t > 160 && t < 640 ? 1 : 0,
      cut: t >= 420 && t < 470 ? arc(262, 150, 31, 0) : t >= 470 && t < 530 ? arc(262, 150, 31, 1) : t >= 530 && t < 600 ? arc(262, 150, 31, 2) : 'none' }), 430),
    // SWEEP: he winds back low on the left and cuts right across in front of his knees.
    attack_2: film(960, 40, (t) => ({
      low: go(t, [0, 0], [260, 3], [400, 3], [480, 2], [640, 2], [880, 0]),
      sword: t < 40 || t > 910 ? null : [go(t, [0, 17], [260, 5], [390, 5], [440, 14], [500, 30], [640, 31], [900, 17]), go(t, [0, 42], [260, 32], [390, 32], [440, 41], [500, 37], [640, 37], [900, 42]), go(t, [0, 117], [260, 190], [390, 198], [440, 110], [500, 22], [640, 18], [900, 117])],
      free: t < 80 || t > 860 ? null : [go(t, [80, 44], [260, 47], [400, 47], [500, 52], [640, 52], [860, 44]), go(t, [80, 42], [260, 40], [400, 40], [500, 33], [640, 33], [860, 42])],
      cape: ['rest', 'pull', go(t, [0, 0], [260, 0.34], [400, 0.34], [500, 1], [640, 1], [900, 0]), t / 1000, 2], head: [0, go(t, [0, 0], [260, 1], [640, 1], [860, 0]), t > 160 && t < 700 ? 'blaze' : 'rest'], glow: t > 160 && t < 700 ? 1 : 0,
      cut: t >= 440 && t < 480 ? arc(190, 80, 30, 0, [24, 32]) : t >= 480 && t < 540 ? arc(190, 20, 30, 0, [24, 32]) : t >= 540 && t < 600 ? arc(190, 20, 30, 1, [24, 32]) : t >= 600 && t < 660 ? arc(190, 20, 30, 2, [24, 32]) : 'none' }), 470),
    hurt: film(300, 50, (t) => ({ low: t > 20 && t < 200 ? 2 : 0, head: [0, t > 20 && t < 200 ? 1 : 0, t < 220 ? 'dim' : 'rest'], sword: t > 20 && t < 200 ? [14, 40, 126] : null, free: t > 20 && t < 200 ? [47, 38] : null, cape: ['rest', 'pull', t > 20 && t < 200 ? 0.67 : 0, 0, 2] })),
    // Down on his knees, leaning on the sword; his eyes flicker.
    stunned: film(1560, 65, (t) => ({ low: 6, breath: breathe(t, 1560), sword: [28, 33, 90, 11], free: [33, 32], head: [0, 2 + breathe(t, 1560), Math.floor(t / 130) % 6 === 0 ? 'out' : 'dim'], cape: ['fall', 'fall', 0, t / 1560, 1.5] })),
    // DEATH: he staggers, his runes flare up and go out one by one; he sets the sword down, sinks on his knees, bows his head, and his eyes go out.
    death: film(3400, 50, (t) => ({
      low: go(t, [0, 0], [150, 2], [420, 0], [800, 1], [1150, 6], [1250, 5], [1350, 6]), sword: t < 50 ? null : [go(t, [50, 17], [200, 12], [480, 12], [900, 27], [1150, 28]), go(t, [50, 42], [200, 38], [480, 38], [900, 32], [1150, 33]), go(t, [50, 117], [200, 144], [480, 144], [900, 90]), go(t, [900, LEN], [1150, 11]), t > 2700 ? 1 : 0],
      free: t < 50 ? null : [go(t, [50, 44], [200, 50], [480, 50], [900, 36], [1150, 33]), go(t, [50, 42], [200, 34], [480, 34], [900, 34], [1150, 32])],
      cape: [...(t < 900 ? ['rest', 'pull', go(t, [0, 0], [150, 0.67], [900, 0.34])] : ['rest', 'floor', go(t, [900, 0], [1500, 1])]), t < 1500 ? t / 900 : 0, t < 1300 ? 2 : 0, pick(t, [0, 0], [100, 3], [700, 0], [1500, -1], [1900, -2], [2300, -3])],
      glow: t < 100 ? 0 : t < 700 ? 1 : t < 2300 ? 0 : 2, head: [t < 700 ? shake(t, 0.5) * (t > 60) : 0, go(t, [0, 0], [150, 1], [500, -1], [1150, 1], [1700, 2], [2500, 4]), pick(t, [0, 'dim'], [150, 'blaze'], [700, 'rest'], [1200, 'dim'], [2500, 'rest'], [2580, 'dim'], [2700, 'out'])] })),
  };
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax + DX, OY + ay + UP], pics.slice(1)), one = (l) => picture(l);
  const parts = {
    cape: P(cape.pics, 38, 21), legL: P(legL.pics, 26, 42), legR: P(legR.pics, 36, 42), torso: P([one([BARE])], 30, 38), armR: P(armR.pics, 44, 28), armL: P(armL.pics, 17, 28), slash: P(slash.pics.length > 1 ? slash.pics : [one([])], 17, 28),
    mantle: P([chestPic({}), chestPic({ t: 'W' }), chestPic({ t: 'm' })], 30, 24), head: P(FACE.map(headPic), 30, 22),
  };
  // at most 41 pictures per part: the rest goes to a twin part drawn at the same place (empty while the other one shows)
  const MOST = 40, twins = {}, split = {};
  for (const [n, p] of Object.entries(parts)) {
    const rows = [p.art.rows, ...(p.frames || [])], none = rows[0].map((q) => '.'.repeat(q.length)); if (rows.length <= MOST + 1) { split[n] = p; continue; }
    twins[n] = []; for (let k = 0; k * MOST < rows.length; k++) { const own = rows.slice(k * MOST, (k + 1) * MOST), name = k ? n + (k + 1) : n; twins[n].push([name, k ? 0 : own.length, k ? 1 : 0]); const all = k ? [none, ...own] : [...own, none]; split[name] = { ...p, art: { ...p.art, rows: all[0] }, frames: all.slice(1) }; }
  }
  const share = (pose) => { const o = { ...pose }; for (const [n, list] of Object.entries(twins)) list.forEach(([name, empty, from], k) => { const v = pose[n] || [0, 0, 0, 0], f = v[3] || 0; o[name] = [v[0], v[1], v[2], Math.floor(f / MOST) === k ? (f % MOST) + from : empty]; }); return o; };
  const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
  return { id: 'first_hero', name: 'The First Hero', boss: true, note: 'First moves. "Attack 2" is a second version of the attack. His big special moves come after this.', height: 55, bodyWidth: 40, parts: split, anims: Object.fromEntries(Object.entries(clips).map(([id, c]) => [id, lean(build(split, { ...c, keys: c.keys.map(([t, e, o]) => [t, e, share(o)]) }))])) };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const k = firstHero();
  console.log(Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '), '| colours', pal.length);
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/first-hero/anims.json', import.meta.url), JSON.stringify(k));
}
