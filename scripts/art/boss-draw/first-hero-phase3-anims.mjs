// THE FIRST HERO, PHASE 3: HIS MOVES (user: 'yeah start on the phase 3 moves'). The picked look (first-hero-phase3-refine.mjs, 8B + 6C, his helmet with the spine in
// the smoke hand) cut into parts that move apart: capes, legs, body, smoke arm + helmet, sword, sword arm, scarf, hood. Same rules as phase 1: seen from
// above, he faces us and stays upright, his middle never moves sideways, the sword stays in his hand and never crosses his face, his eyes never change;
// the sword is ONE drawing held at 12 fixed angles (quarter turns and mirrors), so it never changes its shape. A slash = a piece of the black flame.
// Usage: node scripts/art/boss-draw/first-hero-phase3-anims.mjs -> docs/proposals/art-redraw/first-hero/phase3-anims.json
import fs from 'node:fs';
import { LEG, SWORD, SWORD_STRAIGHT } from './first-hero-art.mjs';
import { TURN, angle } from './first-hero-anims.mjs';
import { part } from './first-hero-party-rig.mjs';
import { PIECES } from './first-hero-phase3-refine.mjs';

const { INK, PICS, NEXT, FIRE, UPPER, LOWER, CLAW, THIN, SMOKE_FINGERS, CHEST_HALF, SKIRT, BELT, ARM, FUR, COLLAR, tune, deco, xy, flat, torn, inner, smoke, light, cape, chestWith, darkBlade, heldHelmet, emptyHood, spine, hangingSpine } = PIECES;
const NONE = new Map(), STEP = 40, KSTEP = 120, join = (...maps) => { const m = new Map(); for (const a of maps) for (const [q, c] of a) { m.delete(q); m.set(q, c); } return m; };
const shift = (m, dx, dy) => (dx || dy ? new Map([...m].map(([q, c]) => { const [x, y] = xy(q); return [`${x + dx},${y + dy}`, c]; })) : m), rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const pick = (t, list) => { let v = list[0][1]; for (const [a, b] of list) if (t >= a) v = b; return v; };

// ---- CAPES: rest, and how far their ends are thrown up (+) or hang (-); fire = where the burning begins (0.32 = the look)
const capes = (k, lift, fire) => { tune.fire = fire; const to = ({ to: [x, y], ...c }, f) => ({ ...c, to: [x - Math.abs(lift) * 2, y - lift * f] }); const m = deco('burn', (n) => join(cape(n, to(LOWER, 5)), cape(n, to(UPPER, 6))))(k); tune.fire = 0.32; return m; };

// ---- LEGS: the typed poses of phase 1, his longer thighs = extra rows; the right one is half smoke
const SINK = ['bend1', 'bend2', 'bend3', 'bend4', 'kneel', 'kneel2'], HOLE = [[26, 24], [34, 24], [34, 33], [31, 31], [29, 34], [26, 31]];
function leg(side, name, sink) { const step = Boolean(name), rows = [...LEG[name || (sink > 2 ? SINK[sink - 3] : 'stand')]]; const extra = Math.max(0, 2 - sink); for (let i = 0; i < extra; i++) rows.splice(1, 0, rows[1]); if (step && sink > 2) rows.splice(1, sink - 2);
  const y = 26 + sink, swap = { a: 'c', c: 'a' }, l = side === 'L' ? [13, y, rows] : [25, y, rows.map((r) => [...r.padEnd(9, '.')].reverse().map((c) => swap[c] || c).join(''))], m = flat(l);
  return side === 'L' ? m : torn(m, [HOLE.map(([a, b]) => [a, b + sink])], inner(m)); }
const skirt = (sway) => flat(...SKIRT[2].map((r, i) => [SKIRT[0] + (i > 6 ? sway : i > 3 ? Math.sign(sway) : 0), SKIRT[1] + 1 + i, [r]]), BELT);

// ---- HIS SWORD ARM: ['down', short, dx] = hanging (short = rows gone because it points at us), 'up' = forearm beside the hood, 'out' = to the side; hand() = where the sword is held
const PLATE = 8, GONE = [5, 3, 7, 4, 6, 8, 1], lower = ARM[2].slice(PLATE), fore = lower.slice(2), cut = (rows, list, n) => rows.filter((_, i) => !list.slice(0, n).includes(i));
const hand = ([mode, short = 0, dx = 0]) => (mode === 'up' ? [4 + dx, 6 + short] : mode === 'out' ? [-7 + short, 18 + dx] : [11 + dx, 32 - short]);
function swordArm([mode, short = 0, dx = 0]) { const plate = [ARM[0], ARM[1], ARM[2].slice(0, PLATE)];
  if (mode === 'down') { const rows = cut(lower, GONE, short), n = rows.length - 4; return flat(...rows.map((r, i) => [ARM[0] + Math.round(dx * Math.min(1, i / (n - 1))), ARM[1] + PLATE + i, [r]]), plate); }
  const rows = cut(fore, [3, 1, 5, 2, 4, 6], short), m = new Map(), put = (x, y, c) => c !== '.' && m.set(`${x},${y}`, INK[c]);
  if (mode === 'up') { rows.forEach((r, i) => [...r].forEach((c, a) => put(a - 2 + dx, 17 - i, c))); return join(flat([2 + dx, 17, ['nnnnnnnN'.slice(0, 8 - dx), 'nnnnnnnN'.slice(0, 8 - dx), 'NNNNNNNN'.slice(0, 8 - dx)]], plate), m); }
  rows.forEach((r, i) => [...r].forEach((c, a) => put(4 - i, 12 + dx + a, c))); return join(flat([4, 15 + dx, ['NnnnnN', 'NnnnnN', 'NnnnnN', 'NnnnN.', 'NnnN..', '.NN...']], plate), m); }

// ---- HIS SWORD with the black flame, round the point where he holds it; stuck = rows of the blade above the ground (his fire is almost out then)
const cells = (list, hx, hy) => shift(flat(...list), -hx, -hy), STEEL = [cells(SWORD, 15, 31), flat([-6, 2, SWORD_STRAIGHT])];
function blade(k, deg, stuck) { const a = angle(deg), straight = a % 90 === 0, steel = STEEL[straight ? 1 : 0], m = new Map();
  const dark = stuck ? NONE : straight ? deco('burn', (n) => darkBlade(n, 'flame', 1, [0, 4], [0, 1], 0, 47))(k) : shift(deco('burn', (n) => darkBlade(n, 'flame'))(k), -11, -32);
  for (const [q, c] of join(dark, steel)) { const [x, y] = xy(q); if (stuck && y > 3 + stuck) continue; m.set(TURN[a](x, y).join(), c); }
  if (stuck) for (let i = 0; i < 9; i++) { const u = (k / PICS + rnd(i)) % 1; m.set(`${Math.round((rnd(i + 9) - 0.5) * 9)},${Math.round(4 + stuck - u * 9)}`, u < 0.4 ? INK[4] : u < 0.7 ? INK[5] : INK[6]); }
  return m; }

// ---- THE SMOKE ARM with his helmet and the spine: short = pulled up, dx = the hand to the side; swing = how the spine trails
const smokeArm = (k, short, dx, swing) => { const all = CLAW[2].slice(0, 21), rows = cut(all, [9, 11, 7, 13, 8, 12], short), arm = light(smoke([CLAW[0], CLAW[1], rows]), THIN, 34, 13, k), bend = new Map([...arm].map(([q, c]) => { const [x, y] = xy(q); return [`${x + Math.round(dx * Math.min(1, Math.max(0, (y - 12) / 14)))},${y}`, c]; }));
  const bones = hangingSpine(k).map(([x, y, a, b], j) => [x + (swing * (j + 1)) / 2, y, a, b]); return [bend, shift(join(spine(bones, k), heldHelmet(), flat(SMOKE_FINGERS)), dx, -short)]; };

// ---- A SLASH OF BLACK FLAME seen from above: [centre x, y, width, height, from, to in degrees, age 0..3, turned, thickness]; it burns at its edges and falls apart in embers
function slash(cx, cy, rx, ry, from, to, age, turned = 0, fat = 0.3) { const m = new Map(), lo = Math.min(from, to), T = (turned * Math.PI) / 180, tail = [0, 0.16, 0.4, 0.6][age], hot = new Map(), R = Math.max(rx, ry) + 2;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { const ux = (x - cx) * Math.cos(T) + (y - cy) * Math.sin(T), uy = -(x - cx) * Math.sin(T) + (y - cy) * Math.cos(T), X = ux / rx, Y = uy / ry, d = Math.hypot(X, Y); if (d > 1 || d < 0.4) continue;
    let a = (Math.atan2(Y, X) * 180) / Math.PI; while (a < lo) a += 360; const p = (a - from) / (to - from); if (p < tail || p > 1) continue; const u = (p - tail) / (1 - tail), lick = 0.045 * Math.sin(p * 46 + age * 2) + 0.03 * Math.sin(p * 21), thick = fat * (1 - age * 0.26) * Math.sin(u * Math.PI * 0.74) ** 0.9 + (u > 0.08 && u < 0.97 ? lick : 0); if (d < 1 - thick) continue; hot.set(`${x},${y}`, (1 - d) / thick); }
  for (const [q, v] of hot) { const [x, y] = xy(q), rim = NEXT.some(([i, j]) => !hot.has(`${x + i},${y + j}`)), n = rnd(x * 7 + y * 13 + age * 31); if (age === 3 && n < 0.55) continue; if (age === 2 && !rim && n < 0.12) continue; m.set(q, age === 3 ? (n < 0.8 ? INK[6] : INK[5]) : rim ? (v < 0.5 ? (n < 0.6 - age * 0.2 ? INK[4] : INK[5]) : n < 0.5 ? INK[5] : INK[6]) : v < 0.3 && age < 2 && n < 0.5 ? INK[6] : INK.x); }
  return m; }
// embers that fly out of a hit, and rise from the floor where the blade came down
const embers = (cx, cy, wide, age, n = 22) => { const m = new Map(); for (let i = 0; i < n; i++) { const u = age / (300 + rnd(i + 3) * 400); if (u >= 1) continue; const a = rnd(i) * Math.PI * 2, d = wide * (0.3 + rnd(i + 7) * 0.7) * (1 - (1 - u) ** 2), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.45 - u * (6 + rnd(i + 11) * 12)); if (Math.hypot((x - 23) / 9, (y - 3) / 9) < 1) continue; m.set(`${x},${y}`, u < 0.35 ? INK[4] : u < 0.7 ? INK[5] : INK[6]); if (u < 0.4) m.set(`${x},${y + 1}`, INK[5]); } return m; };

// ---- one moment of him, whole pixels. y = how far he sinks; top / head / arms come later; feet = walking poses [left, right]; L, R = arms; sw = [degrees, stuck]
const LAYERS = ['cape', 'legL', 'legR', 'claw', 'body', 'helm', 'fx', 'blade', 'arm', 'mantle', 'hood'], store = Object.fromEntries(LAYERS.map((n) => [n, { pics: [], known: new Map(), keys: new Map() }]));
const put = (n, key, draw) => { const s = store[n]; if (s.keys.has(key)) return s.keys.get(key); const m = draw(); let i = -1; if (m.size) { const id = [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).join(';'); i = s.known.get(id) ?? s.pics.push(m) - 1; s.known.set(id, i); } s.keys.set(key, i); return i; };
const D = (short = 0, dx = 0) => ['down', short, dx], UP = (short = 0, dx = 0) => ['up', short, dx], OUT = (short = 0, dy = 0) => ['out', short, dy];
function him({ k, y = 0, top = y, head = top, arms = top, feet = null, L = D(), sw = [117], R = [0, 0], swing = 0, lift = 0, fire = 0.32, fx = null }) { const i = Math.round, [hx, hy] = hand(L), front = (f) => f === 'land' || f === 'reach', sway = !feet ? 0 : front(feet[0]) ? -1 : front(feet[1]) ? 1 : 0; y = i(y); top = i(top); arms = i(arms); head = Math.max(top, Math.min(top + 4, i(head)));
  const side = `${k}|${R}|${i(swing * 2) / 2}`;
  return { cape: [0, top, put('cape', `${k}|${lift}|${fire}`, () => capes(k, lift, fire))], legL: [0, 0, put('legL', `${feet?.[0]}|${y}`, () => leg('L', feet?.[0], y))], legR: [0, 0, put('legR', `${feet?.[1]}|${y}`, () => leg('R', feet?.[1], y))],
    claw: [0, arms, put('claw', side, () => smokeArm(k, ...R, swing)[0])], body: [0, y, put('body', `${k}|${sway}`, () => join(chestWith(CHEST_HALF, FIRE, 26, 14, k, '5'), skirt(sway)))], helm: [0, arms, put('helm', side, () => smokeArm(k, ...R, i(swing * 2) / 2)[1])],
    blade: [hx, hy + arms, put('blade', `${sw[1] ? k : k}|${sw}`, () => blade(k, ...sw))], arm: [0, arms, put('arm', JSON.stringify(L), () => swordArm(L))], mantle: [0, top, put('mantle', '', () => flat(FUR, COLLAR))], hood: [0, head, put('hood', '', () => emptyHood())],
    fx: [0, 0, fx ? put('fx', JSON.stringify(fx), () => join(...fx.map(([n, ...q]) => (n === 'slash' ? slash(...q) : embers(...q))))) : -1] }; }
const film = (length, f, every = KSTEP) => ({ length, list: Array.from({ length: Math.ceil(length / STEP) }, (_, n) => { const t = n * STEP; return [t, him({ k: Math.floor(t / every) % PICS, ...f(t) })]; }) });
// a list of poses; hood, scarf and arms follow one step later, the capes and the spine on their own times
const poses = (length, list, more = () => ({})) => film(length, (t) => { const p = pick(t, list), later = pick(t - 40, list), last = pick(t - 80, list); return { ...p, top: p.top ?? later.y ?? 0, head: p.head ?? last.y ?? 0, arms: p.arms ?? p.y ?? 0, ...more(t) }; });

const CHOP = (to, age) => ['slash', 8, 22, 52, 54, 272, to, age, 0, 0.27], SWEEP = (to, age) => ['slash', 9, 28, 61, 40, 2, to, age, 0, 0.32];
const clips = {
  // the black flame, the burning capes and the spine never rest; a slow breath goes up through him
  idle: film(2880, (t) => { const b = (ms) => (Math.sin(((t - ms) / 2880) * Math.PI * 2) > 0 ? 1 : 0); return { y: 0, top: b(0), head: b(160), arms: b(320) }; }),
  // WALK: as in phase 1, but heavier: he sinks on every landing, the long blade follows his hand, helmet and spine swing against his steps
  walk: film(1200, (t) => { const foot = (s) => pick((t / 1200 + s) % 1, [[0, 'land'], [0.2, 'under'], [0.38, 'toe'], [0.5, 'lift'], [0.62, 'knee'], [0.84, 'reach']]), bob = (ms) => 0.6 + 0.9 * Math.cos(((t - ms) / 600) * Math.PI * 2 - 0.7), arm = (s) => Math.round(1 - Math.cos((t / 1200 + s) * Math.PI * 2 - 0.5));
    return { y: Math.max(0, bob(0)), top: Math.max(0, bob(40)), head: Math.max(0, bob(90)), arms: Math.max(0, bob(60)), feet: [foot(0), foot(0.5)], L: D(arm(0.5)), R: [arm(0), 0], swing: Math.sin((t / 1200) * Math.PI * 2) * 1.5 }; }, 100),
  // CHOP: he gathers, the burning sword goes up beside his hood and waits; then straight down in front of him, the black flame tears a crescent behind it
  attack: poses(1440, [[0, {}], [80, { y: 1, L: D(2), R: [1, 0] }], [160, { y: 2, L: D(4), sw: [153], R: [2, 0] }], [240, { y: 2, L: UP(4), sw: [207], R: [2, 0] }], [320, { y: 1, L: UP(2), sw: [243], R: [2, 0] }], [400, { y: 0, L: UP(), sw: [270], R: [1, 0] }], [480, { y: -1, L: UP(), sw: [270], R: [1, 0] }], [680, { y: 0, L: UP(1), sw: [270], R: [2, 0] }],
    [720, { y: 2, L: OUT(1), sw: [180], R: [3, 0], fx: [CHOP(181, 0)] }], [760, { y: 4, L: D(3, 5), sw: [90], R: [4, 0], fx: [CHOP(84, 0), ['embers', 16, 68, 22, 0]] }], [800, { y: 4, L: D(3, 5), sw: [90], R: [4, 0], fx: [CHOP(84, 1), ['embers', 16, 68, 22, 80]] }], [880, { y: 4, L: D(3, 5), sw: [90], R: [3, 0], fx: [CHOP(84, 2), ['embers', 16, 68, 22, 190]] }], [960, { y: 3, L: D(3, 5), sw: [90], R: [3, 0], fx: [CHOP(84, 3), ['embers', 16, 68, 22, 320]] }], [1040, { y: 3, L: D(3, 5), sw: [90], R: [2, 0], fx: [['embers', 16, 68, 22, 460]] }],
    [1120, { y: 2, L: D(3, 4), sw: [90], R: [2, 0] }], [1200, { y: 2, L: D(2, 2), R: [1, 0] }], [1280, { y: 1, L: D(1), R: [1, 0] }], [1360, {}]],
  (t) => ({ lift: pick(t, [[0, 0], [240, -1], [440, 0], [760, 1], [840, 2], [960, 3], [1080, 2], [1200, 1], [1320, 0]]), swing: pick(t, [[0, 0], [160, 1], [480, 0], [760, -2], [880, 2], [1000, -1], [1120, 1], [1240, 0]]) })),
  // SWEEP: the sword is drawn in across him, waits, and goes flat round in front of him to the other side
  attack_2: poses(1440, [[0, {}], [80, { y: 1, L: D(1, 3), sw: [90] }], [160, { y: 2, L: D(3, 7), sw: [63], R: [1, 1] }], [240, { y: 2, L: D(5, 10), sw: [27], R: [2, 2] }], [320, { y: 3, L: D(6, 12), sw: [0], R: [3, 2] }], [640, { y: 4, L: D(6, 13), sw: [0], R: [3, 3] }],
    [720, { y: 3, L: D(4, 8), sw: [63], R: [2, 1], fx: [SWEEP(70, 0)] }], [760, { y: 3, L: D(2, 1), sw: [117], R: [1, 0], fx: [SWEEP(125, 0)] }], [800, { y: 2, L: OUT(), sw: [180], R: [2, 0], fx: [SWEEP(192, 0)] }], [840, { y: 2, L: OUT(), sw: [180], R: [2, 0], fx: [SWEEP(192, 1)] }], [920, { y: 2, L: OUT(), sw: [180], R: [2, 0], fx: [SWEEP(192, 2)] }], [1000, { y: 2, L: OUT(1), sw: [180], R: [1, 0], fx: [SWEEP(192, 3)] }],
    [1080, { y: 2, L: OUT(2), sw: [180], R: [1, 0] }], [1180, { y: 2, L: D(4, -2), sw: [153], R: [1, 0] }], [1260, { y: 1, L: D(2) }], [1360, {}]],
  (t) => ({ lift: pick(t, [[0, 0], [240, -1], [760, 1], [840, 2], [1000, 1], [1160, 0]]), swing: pick(t, [[0, 0], [240, -1], [720, 2], [840, -2], [960, 2], [1080, -1], [1200, 0]]) })),
  // A hard hit: his knees give, embers burst out of the wound in his chest, the helmet jerks on its spine
  hurt: poses(480, [[0, {}], [40, { y: 3, L: D(3), R: [4, 0], head: 6, fx: [['embers', 28, 18, 26, 0, 16]] }], [120, { y: 3, L: D(3), R: [3, 0], fx: [['embers', 28, 18, 26, 110, 16]] }], [200, { y: 2, L: D(2), R: [2, 0], fx: [['embers', 28, 18, 26, 220, 16]] }], [280, { y: 1, L: D(1), R: [1, 0], fx: [['embers', 28, 18, 26, 340, 16]] }], [400, {}]], (t) => ({ swing: pick(t, [[0, 0], [40, 2], [160, -2], [280, 1], [400, 0]]), lift: pick(t, [[0, 0], [40, 1], [240, 0]]) })),
  // Down on his knees, the sword in the floor and its black flame gone out, only the tips of the capes still glow; heavy breath
  stunned: film(2880, (t) => { const b = (ms) => (Math.sin(((t - ms) / 1440) * Math.PI * 2) > 0 ? 1 : 0); return { y: 7, top: 7 + b(0), head: 8 + b(160), arms: 7, L: D(6, 9), sw: [90, 9], R: [6, 1], lift: -2, fire: 0.72 }; }),
};

// ---- as parts for the review page: at most 40 pictures per part (more = a twin at the same place)
const MOST = 40, parts = {}, anims = {}; for (const n of LAYERS) for (let i = 0; i * MOST < store[n].pics.length; i++) parts[n + (i || '')] = part([NONE, ...store[n].pics.slice(i * MOST, (i + 1) * MOST)]);
for (const [id, { length, list }] of Object.entries(clips)) { const tracks = {}; for (const [t, moment] of list) for (const [n, [x, y, pic]] of Object.entries(moment)) for (let i = 0; i * MOST < store[n].pics.length; i++) { const T = (tracks[n + (i || '')] ||= { x: [], y: [], frame: [] }), on = pic >= 0 && Math.floor(pic / MOST) === i; for (const [w, v] of [['x', x], ['y', y], ['frame', on ? (pic % MOST) + 1 : 0]]) if (!T[w].length || T[w].at(-1).v !== v) T[w].push({ t, v, ease: 'hold' }); } anims[id] = { length, tracks }; }
console.log(Object.entries(parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${p.frames.length} c${p.art.palette.length}`).join(' | '));
fs.writeFileSync('docs/proposals/art-redraw/first-hero/phase3-anims.json', JSON.stringify({ id: 'first_hero_phase3', name: 'Phase 3', boss: true, solo: true, below: 46, note: 'Attack = he waits with the burning sword up, then chops down. Attack 2 = a wide sweep in front of him. Slashes are made of the black flame. Stunned = his fire is almost out.', height: 56, bodyWidth: 40, parts, anims }));
