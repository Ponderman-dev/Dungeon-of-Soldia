// THE FIRST HERO (floor 200) MOVES: the picked look (first-hero-looks.mjs, SKETCH2 'big' = the user's own clothes sketch with three big
// runes on the cape) cut into parts. Every pose is DRAWN as a picture of its own (no part is tilted or stretched):
// the cape = a ribbon along a line of points with a wave running through it; the sword arm = shoulder, elbow, hand + the sword in the
// fist (the hand leads, the elbow follows, the sword never leaves the hand and never crosses his face; behind the hood is fine).
// ROUND 2 (user: 'it feel robotic and that swing is bad, that walk is robotic. and do not make eye expression'): (1) his EYES NEVER CHANGE;
// (2) every clip has ONE body path `body(t)`; the shoulders follow it 30 ms later, the head 70 ms, the cape's tip 170 ms, so nothing
// starts or stops together; (3) the feet stay where they stand: hip, knee and foot are joints, his weight moves over them; (4) the
// slash = the area the blade really swept in the last moments. Parts, back to front: cape / legR, legL / torso / armR / slash / armL (+ sword) / mantle / head.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs   -> docs/proposals/art-redraw/first-hero/anims.json   (review page: EXTRA=)
import fs from 'node:fs';
import { build, part } from '../anim-kit.mjs';
import { canvas, typed, lerp } from './kit.mjs';
import { LAYERS } from './first-hero-looks.mjs';

const { COLOURS, STAR_CLOTH, BIG_RUNES, S_CAPE, S_CHEST, S_HOOD, S_RIM, S_FACE, S_GOLD, PLEAT, BARE, LEGS, ARM_L, ARM_R, EDGE, form: shape, outlined, mirror, cutTop, signAt, OWN_SWORD } = LAYERS;
const DX = 36, UP = 30, COLS = 144, ROWS = 104; // the drawing grid: his own numbers + this margin (room for the slash and the cape)
const form = (f) => shape(f, -34, -28, 104, 70);
const INK = { ...COLOURS, ...STAR_CLOTH, W: 'eef0ff', m: '6468b8' }; // W = a rune / slash at full light, m = a rune gone out
const hex = (c) => '0x' + String(c).replace(/^(#|0x)/, ''), pal = [...new Set(Object.values(INK).map(hex))], ink = Object.fromEntries(Object.entries(INK).map(([k, c]) => [k, pal.indexOf(hex(c)).toString(36)]));
const OX = -30.5 - DX, OY = -55 - UP; // the drawing grid's corner in character pixels: his middle = 0, his soles = 0

// ---- drawing: layers (typed or a Map of 'x,y' -> letter) onto one grid of palette letters
function picture(layers, dy = 0) {
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  const put = (x, y, c) => { const X = x + DX, Y = y + UP + dy; if (ink[c] && g[Y] && X >= 0 && X < COLS) g[Y][X] = ink[c]; };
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

// ---- THE CAPE: six points from his shoulder to the tip; poses are mixed, a wave runs to the tip (bigger the further out)
const CAPE = {
  rest: [[38, 21], [48, 20.4], [56, 15.8], [64, 12.6], [72, 15.4], [79, 15]],
  pull: [[38, 21], [47, 22.5], [56, 22], [64, 20], [72, 19.4], [79, 17]],                    // drawn out flat behind a hard move
  up: [[38, 21], [46, 15], [53, 8], [60, 1], [66, -5], [71, -11]],                               // thrown up while he comes down
  fall: [[38, 22], [45, 27], [50, 34], [55, 41], [62, 47], [71, 50]],
  floor: [[38, 22], [44, 29], [47, 38], [51, 46], [60, 50], [70, 50.5]],                      // lying on the ground
};
const PH = 12;
function capePic(key) {
  if (key === 'still') return picture([S_CAPE('big')]);
  const [a, b, q, ph, amp, lit, tx, ty] = key.split('|').map((v) => (isNaN(v) ? v : Number(v)));
  const pts = CAPE[a].map((p, i) => { const u = i / 5; return [lerp(p[0], CAPE[b][i][0], q) + tx * u ** 1.4, lerp(p[1], CAPE[b][i][1], q) + ty * u ** 1.4 + amp * u ** 0.8 * Math.sin((u * 1.15 - ph / PH) * Math.PI * 2)]; });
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
  const grip = form((x, y) => { const [u, v] = uv(x, y); return u < -2 || u > 3 ? null : Math.abs(v) < 1.1 ? 'N' : null; });
  const bar = new Map(); for (let v = -8; v <= 8; v += 0.4) for (let u = 2.4; u <= 4.6; u += 0.4) { const x = Math.round(hx + dx * u - dy * v), y = Math.round(hy + dy * u + dx * v); bar.set(`${x},${y}`, Math.abs(v) > 7.2 || u > 4 || u < 2.7 ? 'G' : Math.round(v) % 4 === 0 ? 'g' : 'w'); }
  return [blade, grip, bar];
}
const REST_L = [17, 42], REST_R = [44, 42], REST_DEG = 117;
const swordArm = (key) => { if (key === 'still') return picture([...OWN_SWORD(), cutTop(ARM_L, 8), mirror(ARM_R, 0, 7)]); const [x, y, deg, len, cold] = key.split('|').map(Number); const { H } = bones('L', [x, y]); return picture([...swapInk(swordAt(H, deg, len), cold ? { y: 'd' } : {}), ...arm('L', [x, y])]); };
const freeArm = (key) => (key === 'still' ? picture([ARM_R]) : picture(arm('R', key.split('|').map(Number))));

// ---- THE SLASH: what the blade swept: the last places of the blade [hand x, y, degrees], newest first; it narrows to the tip as it ages
const slashPic = (key) => { if (key === 'none') return picture([]); const list = JSON.parse(key), m = new Map(), n = list.length;
  for (let i = n - 2; i >= 0; i--) for (let k = 0; k < 16; k++) { const f = 1 - k / 16, [hx, hy, deg] = list[i].map((v, z) => lerp(v, list[i + 1][z], f)), a = (deg * Math.PI) / 180, age = (i + f) / (n - 1), from = 9 + 15 * age ** 0.75; // full at the blade, a thin line at its tail
    for (let u = from; u <= 25; u += 0.5) { const key2 = `${Math.round(hx + Math.cos(a) * u)},${Math.round(hy + Math.sin(a) * u)}`; m.set(key2, u > from + (25 - from) * 0.35 && u < 24.2 && age < 0.7 ? 'W' : 't'); } }
  return picture([m]); };

// ---- A LEG: hip -> knee -> ankle and the boot, in his own armour. key: hip x, y and foot x, y away from where he stands | toe (-1 left, 1 right) | knee side
const HIP = { L: [26.5, 41], R: [34.5, 41] }, BOOT = ['GggggG....', '.dbaabbbbd', 'dbaabbbbcd', 'dddddddddd'], T1 = 4.8, T2 = 5;
const legPic = (side) => (key) => {
  if (key === 'still') return picture([[LEGS[0] + (side === 'L' ? 0 : 11), LEGS[1], outlined(LEGS[2].map((q) => (side === 'L' ? q.slice(0, 11) : q.slice(11)))), 'whole']]);
  const [bx, by, fx, fy, toe, bend] = key.split('|').map(Number), [x0, y0] = HIP[side], H = [x0 + bx, y0 + by]; let A = [x0 + fx, 50.4 + fy], d = Math.hypot(A[0] - H[0], A[1] - H[1]); const far = T1 + T2 - 0.1;
  const a = Math.atan2(A[1] - H[1], A[0] - H[0]), dd = Math.min(d, far), c = Math.acos(Math.max(-1, Math.min(1, (T1 * T1 + dd * dd - T2 * T2) / (2 * T1 * Math.max(dd, 1))))), K = d > far ? [(H[0] + A[0]) / 2, (H[1] + A[1]) / 2] : [H[0] + Math.cos(a - c * bend) * T1, H[1] + Math.sin(a - c * bend) * T1];
  const seg = ([ax, ay], [bx2, by2], rad, ring) => form((x, y) => { const l = (bx2 - ax) ** 2 + (by2 - ay) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx2 - ax) + (y - ay) * (by2 - ay)) / l)), dx = x - ax - (bx2 - ax) * u, dy = y - ay - (by2 - ay) * u; if (Math.hypot(dx, dy) > rad) return null; return ring && Math.abs(u - ring) < 0.08 ? 'd' : dx < -0.6 && dx > -1.8 ? 'a' : dx > 1 ? 'c' : 'b'; });
  const boot = toe < 0 ? BOOT.map((q, i) => (i ? q : '...GggggG.')) : BOOT.map((q, i) => (i ? [...q].reverse().join('') : '.GggggG...'));
  return picture([seg(H, K, 3.1), seg(K, A, 2.9, 0.12), [Math.round(A[0]) - (toe < 0 ? 6 : 3), Math.round(A[1]) + 1, boot, 'whole']]);
};

// ---- HEAD and MANTLE pictures
const headPic = (map) => picture(swapInk([S_HOOD, S_RIM, [...S_FACE, 'whole']], map)); // his eyes never change (user); only the runes on the hood do
const chestPic = (map) => picture(swapInk([S_CHEST, [...PLEAT, 'whole'], ...S_GOLD()], map));

export function firstHero() {
  const cape = store(capePic, 'still'), armL = store(swordArm, 'still'), armR = store(freeArm, 'still'), slash = store(slashPic, 'none'), legL = store(legPic('L'), 'still'), legR = store(legPic('R'), 'still');
  const q = (v, n = 1) => Math.round(v / n) * n, near = (v, m) => Math.max(-m, Math.min(m, v));
  // ---- A CLIP is a set of functions of time: body [x, y down]; sword [hand x, y, degrees, blade showing, cold]; free [hand x, y];
  // feet [[x, y] left, [x, y] right] away from where they stand; toes / knees; cape [pose a, pose b, mix, wave phase, size, runes lit]; bow = head down; cut = [from, to] ms: the blade leaves a slash
  const film = (length, step, c, hitAt) => {
    const loop = c.loop, T = (t) => (loop ? ((t % length) + length) % length : Math.max(0, Math.min(length, t))), body = (t) => (c.body ? c.body(T(t)) : [0, 0]);
    const pose = (t) => {
      const [bx, by] = body(t), after = (ms, m) => { const [x, y] = body(t - ms); return [bx + near(x - bx, m), by + near(y - by, m)]; }, sh = after(30, 1), hd = after(70, 1.6), tip = body(t - 170), o = {};
      const sw = c.sword && c.sword(t), fr = c.free && c.free(t), feet = c.feet ? c.feet(t) : [[0, 0], [0, 0]], [toeL, toeR] = c.toes || [-1, 1], [kL, kR] = c.knees || [-1, 1];
      const leg = (i, side, toe, knee) => c.stand || [q(bx), q(by), q(feet[i][0]), q(feet[i][1])].every((v) => !v) && !c.toes ? 'still' : [q(bx), q(by), q(feet[i][0]), q(feet[i][1]), toe, knee].join('|');
      o.legL = [0, 0, 0, legL.at(leg(0, 'L', toeL, kL))]; o.legR = [0, 0, 0, legR.at(leg(1, 'R', toeR, kR))];
      o.torso = [0, bx, by]; o.mantle = [0, ...sh, c.glow ? c.glow(t) : 0]; o.head = [0, hd[0], hd[1] + (c.bow ? c.bow(t) : 0), c.glow ? c.glow(t) : 0];
      o.armL = [0, bx, by, armL.at(sw ? [q(sw[0]), q(sw[1]), q(sw[2], 6), q(sw[3] ?? LEN), sw[4] || 0].join('|') : 'still')]; o.armR = [0, bx, by, armR.at(fr ? [q(fr[0]), q(fr[1])].join('|') : 'still')];
      let [a, b, m, ph, amp = 3, lit = 0] = c.cape(t); m = q(m, 0.25); if (!m) b = a; if (m === 1) { a = b; m = 0; }
      o.cape = [0, ...sh, cape.at([a, b, m, ((Math.floor(ph * PH + 0.001) % PH) + PH) % PH, amp, lit, q(near((tip[0] - bx) * 1.8, 8), 2), q(near((tip[1] - by) * 1.8, 8), 2)].join('|'))];
      let cut = 'none'; if (c.cut && t > c.cut[0] && t < c.cut[1] + 90) { const list = []; for (let k = 0; k <= 26; k++) { const u = t - k * 3.6; if (u < c.cut[0] || u > c.cut[1]) continue; const [x, y, d] = c.sword(u), [ox, oy] = body(u), { H } = bones('L', [x, y]); list.push([Math.round((H[0] + ox) * 2) / 2, Math.round((H[1] + oy) * 2) / 2, Math.round(d)]); } if (list.length > 3) cut = JSON.stringify(list); }
      o.slash = [0, 0, 0, slash.at(cut)];
      return o;
    };
    const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'linear', pose((length * i) / n)]) };
  };
  // several values along the same marks: [time, a, b, c...]; smooth through the marks (no stop at each one)
  const path = (t, ...m) => { let i = 0; while (i < m.length - 2 && t > m[i + 1][0]) i++; const P = (k) => m[Math.max(0, Math.min(m.length - 1, k))], A = P(i), B = P(i + 1), dt = B[0] - A[0], u = Math.max(0, Math.min(1, (t - A[0]) / dt));
    return A.slice(1).map((v, k) => { const w = B[k + 1], g = (a, b) => (b[0] === a[0] ? 0 : (b[k + 1] - a[k + 1]) / (b[0] - a[0])), s0 = i === 0 ? 0 : g(P(i - 1), B) * dt, s1 = i + 2 >= m.length ? 0 : g(A, P(i + 2)) * dt; const lim = (z) => near(z, Math.abs(w - v) * 2.4), u2 = u * u, u3 = u2 * u; return v * (2 * u3 - 3 * u2 + 1) + lim(s0) * (u3 - 2 * u2 + u) + w * (3 * u2 - 2 * u3) + lim(s1) * (u3 - u2); }); };

  const clips = {
    // He stands and waits: slow breath, his weight goes from one leg to the other, the hands hang after it; once his runes light up in turn.
    idle: film(9600, 80, { loop: true, stand: true, body: (t) => [0.5 * wave(t, 9600), 0.45 + 0.45 * wave(t, 3200)], cape: (t) => { const k = Math.floor((t - 5600) / 400); return ['rest', 'rest', 0, t / 1600, 3, [1, 2, 3, 3][k] || 0]; }, glow: (t) => (t > 6000 && t < 7200 ? 1 : 0) }),
    // WALK: real steps to the left: the foot swings through with a bent knee, lands, and carries him; the arms swing against the legs.
    walk: film(1120, 40, { loop: true, toes: [-1, -1], knees: [1, 1],
      body: (t) => [0.5 * wave(t, 1120, 0.1), 1.1 + 1.1 * wave(t, 560, 0.05)],
      feet: (t) => [0, 0.5].map((s) => { const p = (t / 1120 + s) % 1; if (p < 0.56) return [lerp(-5, 5, p / 0.56), 0]; const u = (p - 0.56) / 0.44; return [lerp(5, -5, 0.5 - Math.cos(u * Math.PI) / 2), -4.2 * Math.sin(u * Math.PI) ** 0.9]; }),
      sword: (t) => { const s = wave(t, 1120, -0.02); return [16 + 2.6 * s, 41.4 - 0.7 * Math.abs(s), 120 - 7 * wave(t, 1120, -0.1)]; }, free: (t) => { const s = wave(t, 1120, 0.48); return [44.5 + 3.4 * s, 41.6 - 1.3 * Math.abs(s)]; },
      cape: (t) => ['rest', 'pull', 0.25, t / 1120, 3] }),
    // SLASH: he sinks back on his rear leg and draws the sword up behind his shoulder, then steps in and cuts down and through, all the way across.
    attack: film(1000, 25, {
      body: (t) => path(t, [0, 0, 0], [130, 1.5, 2], [320, 4, 1.5], [400, 4.4, 1], [470, -3, 3], [540, -5, 4], [660, -5, 3.6], [840, -1, 1], [1000, 0, 0]),
      feet: (t) => [path(t, [0, 0, 0], [370, 0, 0], [420, -4, -2.4], [470, -7, 0], [760, -7, 0], [830, -3, -2], [900, 0, 0], [1000, 0, 0]), [0, 0]],
      sword: (t) => (t < 15 || t > 975 ? null : path(t, [0, 17, 42, 117], [110, 12, 40, 138], [210, 7, 31, 190], [300, 9, 22, 262], [400, 12, 20, 296], [435, 7, 21, 262], [462, 4, 29, 205], [488, 7, 34, 140], [515, 17, 35, 82], [550, 27, 35, 28], [640, 29, 36, 12], [760, 25, 40, 50], [880, 18, 42, 105], [1000, 17, 42, 117])),
      free: (t) => (t < 15 || t > 975 ? null : path(t, [0, 44, 42], [180, 41, 38], [380, 38, 36], [500, 50, 34], [600, 53, 35], [760, 49, 40], [1000, 44, 42])),
      cape: (t) => ['rest', 'pull', go(t, [100, 0], [380, 0.25], [520, 1], [680, 0.75], [980, 0]), t / 1000, 3], glow: (t) => (t > 300 && t < 700 ? 1 : 0), cut: [415, 560] }, 490),
    // BACKHAND: he turns in with the sword low on the far side, then rips it back up across to the left.
    attack_2: film(1000, 25, {
      body: (t) => path(t, [0, 0, 0], [180, 2, 3], [360, 4, 4.4], [420, 4, 4.6], [500, -2, 1.4], [570, -4, 0.4], [690, -4, 0.8], [860, -1, 1], [1000, 0, 0]),
      feet: (t) => [path(t, [0, 0, 0], [400, 0, 0], [450, -3, -2.2], [500, -6, 0], [780, -6, 0], [850, -3, -2], [920, 0, 0], [1000, 0, 0]), [0, 0]],
      sword: (t) => (t < 15 || t > 975 ? null : path(t, [0, 17, 42, 117], [160, 22, 41, 74], [320, 29, 36, 22], [420, 30, 35, 8], [458, 25, 35, 48], [486, 14, 36, 108], [512, 4, 33, 176], [545, 3, 24, 226], [640, 5, 20, 250], [760, 6, 28, 205], [880, 14, 40, 135], [1000, 17, 42, 117])),
      free: (t) => (t < 15 || t > 975 ? null : path(t, [0, 44, 42], [200, 49, 37], [420, 51, 35], [520, 45, 40], [620, 42, 40], [1000, 44, 42])),
      cape: (t) => ['rest', 'pull', go(t, [380, 0], [540, 0.75], [700, 0.75], [980, 0]), t / 1000, 3], glow: (t) => (t > 300 && t < 700 ? 1 : 0), cut: [432, 565] }, 505),
    // A hard hit: he is knocked back over his rear leg and catches himself.
    hurt: film(360, 30, { body: (t) => path(t, [0, 0, 0], [70, 4, 2], [150, 3.4, 2.4], [360, 0, 0]), sword: (t) => (t < 15 || t > 345 ? null : path(t, [0, 17, 42, 117], [80, 12, 38, 138], [180, 13, 39, 132], [360, 17, 42, 117])), free: (t) => (t < 15 || t > 345 ? null : path(t, [0, 44, 42], [80, 48, 36], [180, 47, 38], [360, 44, 42])), cape: (t) => ['rest', 'rest', 0, t / 1600, 3] }),
    // Down on his knees, hanging on the sword, swaying.
    stunned: film(2000, 80, { loop: true, body: (t) => [0.9 * wave(t, 2000), 6.2 + 0.5 * wave(t, 1000, 0.2)], sword: (t) => [28 - 0.9 * wave(t, 2000), 33, 90, 11], free: (t) => [33 - 0.9 * wave(t, 2000), 32], bow: (t) => 2 + 0.7 * wave(t, 1000), cape: (t) => ['fall', 'fall', 0, t / 2000, 1.5] }),
    // DEATH: he reels back, his runes flare; he catches himself on the sword, fights to stay up, sinks on his knees; the runes and the sword go out, his head drops.
    death: film(3800, 50, {
      body: (t) => path(t, [0, 0, 0], [140, 4.5, 2], [420, 3.5, 1], [760, -1, 2.6], [1000, -0.5, 1.6], [1300, 0, 2.6], [1560, 0, 6.6], [1660, 0, 5.8], [1800, 0, 6.3], [3800, 0, 6.3]),
      feet: (t) => [[0, 0], path(t, [0, 0, 0], [90, 0, 0], [170, 3, -2], [240, 5, 0], [1200, 5, 0], [1400, 3, -0.6], [1550, 1, 0], [3800, 1, 0])],
      sword: (t) => (t < 15 ? null : [...path(t, [0, 17, 42, 117], [160, 9, 37, 150], [420, 11, 36, 146], [760, 27, 32, 94], [860, 28, 33, 90], [1560, 28, 33, 90], [3800, 28, 33, 90]), go(t, [760, LEN], [860, 16], [1300, 16], [1560, 11]), t > 3100 ? 1 : 0]),
      free: (t) => (t < 15 ? null : path(t, [0, 44, 42], [160, 51, 33], [420, 50, 36], [860, 36, 33], [1100, 33, 32], [3800, 33, 32])),
      cape: (t) => [...(t < 1250 ? ['rest', 'fall', go(t, [500, 0], [1250, 0.5])] : ['fall', 'floor', go(t, [1250, 0], [1900, 1])]), t < 1900 ? t / 1600 : 0, t < 1250 ? 2 : t < 1900 ? 1 : 0, pick(t, [0, 0], [100, 3], [800, 0], [2000, -1], [2350, -2], [2700, -3])],
      glow: (t) => pick(t, [0, 0], [100, 1], [800, 0], [2700, 2]), bow: (t) => go(t, [700, 0], [1000, 1], [1560, 1.5], [2400, 2], [2900, 5]) }),
  };
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax + DX, OY + ay + UP], pics.slice(1)), one = (l) => picture(l);
  const LIT = [{}, { t: 'W' }, { t: 'm' }];
  const parts = {
    cape: P(cape.pics, 38, 21), legR: P(legR.pics, 36, 42), legL: P(legL.pics, 26, 42), torso: P([one([BARE])], 30, 38), armR: P(armR.pics, 44, 28), slash: P(slash.pics, 17, 28), armL: P(armL.pics, 17, 28),
    mantle: P(LIT.map(chestPic), 30, 24), head: P(LIT.map(headPic), 30, 22),
  };
  // at most 41 pictures per part: the rest goes to a twin part drawn at the same place (empty while the other one shows)
  const MOST = 40, twins = {}, split = {};
  for (const [n, p] of Object.entries(parts)) {
    const rows = [p.art.rows, ...(p.frames || [])], none = rows[0].map((q) => '.'.repeat(q.length)); if (rows.length <= MOST + 1) { split[n] = p; continue; }
    twins[n] = []; for (let k = 0; k * MOST < rows.length; k++) { const own = rows.slice(k * MOST, (k + 1) * MOST), name = k ? n + (k + 1) : n; twins[n].push([name, k ? 0 : own.length, k ? 1 : 0]); const all = k ? [none, ...own] : [...own, none]; split[name] = { ...p, art: { ...p.art, rows: all[0] }, frames: all.slice(1) }; }
  }
  const share = (pose) => { const o = { ...pose }; for (const [n, list] of Object.entries(twins)) list.forEach(([name, empty, from], k) => { const v = pose[n] || [0, 0, 0, 0], f = v[3] || 0; o[name] = [v[0], v[1], v[2], Math.floor(f / MOST) === k ? (f % MOST) + from : empty]; }); return o; };
  const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
  return { id: 'first_hero', name: 'The First Hero', boss: true, note: 'Second round: a real walk, new swings, softer motion, eyes that never change. "Attack 2" is a second version of the attack.', height: 55, bodyWidth: 40, parts: split, anims: Object.fromEntries(Object.entries(clips).map(([id, c]) => [id, lean(build(split, { ...c, keys: c.keys.map(([t, e, o]) => [t, e, share(o)]) }))])) };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const k = firstHero();
  console.log(Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '), '| colours', pal.length);
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/first-hero/anims.json', import.meta.url), JSON.stringify(k));
}
