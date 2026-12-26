// THE FIRST HERO: HIS ARMOUR BREAKS (phase 2 -> 3; user: 'yeah start on the armour break'). It begins as he really is in phase 1 and 2 (clip
// break_in of first-hero-anims.mjs) and ends exactly on the picked phase 3 look (first-hero-phase3-refine.mjs, 8B + 6C).
// PICKED by the user from two versions: 'armor break 1 with eyes armor break 2 where the eyes lights up only at the end', plus a spine under the helmet 'like he
// ripped his head apart' and 'make the helmet transition overlapping the body'. It starts where his death ends: on his knees, eyes closed. He gets up without eyes,
// bursts; his new smoke arm rips the helmet up out of the hood, the spine stretches, snaps, and it all swings down in front of his body to his side; the hood is black;
// fire climbs, the black flame grows; silence; then his eyes light up.
// The sword stays in his hand, he stays upright and faces us.
// Usage: node scripts/art/boss-draw/first-hero-break.mjs -> docs/proposals/art-redraw/first-hero/break.json
import fs from 'node:fs';
import { samplePose } from '../../../src/systems/animClips.js';
import { firstHero } from './first-hero-anims.mjs';
import { part, cloud, CLOUD } from './first-hero-party-rig.mjs';
import { PIECES } from './first-hero-phase3-refine.mjs';

const { INK, PICS, NEXT, EYES, FIRE, UPPER, LOWER, CLAW, THIN, SMOKE_FINGERS, CHEST_HALF, SKIRT, BELT, ARM, FUR, COLLAR, LEGL, LEGR, sword, tune, deco, xy, flat, torn, inner, smoke, light, move, cape, chestWith, darkBlade, heldHelmet, emptyHood, fullHood, mixed, spine, hangingSpine, JOINTS } = PIECES;
tune.spine = true;
const NONE = new Map(), STEP = 60, clamp = (v) => Math.max(0, Math.min(1, v)), join = (...maps) => { const m = new Map(); for (const a of maps) for (const [q, c] of a) { m.delete(q); m.set(q, c); } return m; };
const shift = (m, dx, dy) => (dx || dy ? new Map([...m].map(([q, c]) => { const [x, y] = xy(q); return [`${x + dx},${y + dy}`, c]; })) : m), rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const pick = (t, list) => { let v = list[0][1]; for (const [a, b] of list) if (t >= a) v = b; return v; };

// ---- HIM IN PHASE 1 at time t of a clip: [capes, the rest]
const one = firstHero(), FX = /^(floor|slash|power|ghost)/;
function before(clip, t) { const pose = samplePose(one.anims[clip], t), out = [new Map(), new Map()];
  for (const [n, p] of Object.entries(one.parts)) { if (FX.test(n)) continue; const o = pose[n] || {}, rows = o.frame ? p.frames[o.frame - 1] : p.art.rows, X = Math.round(p.x + (o.x || 0) - p.w / 2 + 23.5), Y = Math.round(p.y + (o.y || 0) - p.h / 2 + 41), m = out[n.startsWith('cape') ? 0 : 1];
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { const q = `${X + i},${Y + j}`; m.delete(q); m.set(q, p.art.palette[parseInt(c, 36)].replace('0x', '')); } })); }
  return out; }
// light cracks open in his armour, from the chest outwards: [starts at 0..1, points]
const CRACKS = [[0, [[24, 24], [26, 22], [25, 20], [28, 18], [31, 19], [32, 22]]], [0.2, [[24, 24], [22, 25], [23, 27], [20, 29], [21, 32]]], [0.3, [[25, 20], [23, 18], [25, 16], [24, 14], [26, 12], [25, 7], [26, 4]]], [0.5, [[31, 19], [31, 25], [30, 28], [32, 31]]], [0.55, [[22, 25], [18, 23], [16, 20], [13, 24], [15, 28]]], [0.7, [[26, 12], [29, 13], [30, 10]]]];
function cracked(m, u, dy) { if (u <= 0) return m; const out = new Map(m), on = new Set();
  for (const [from, pts] of CRACKS) { const all = []; for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let j = 0; j < n; j++) all.push(`${Math.round(x1 + ((x2 - x1) * j) / n)},${Math.round(y1 + ((y2 - y1) * j) / n) + dy}`); }
    all.slice(0, Math.ceil(all.length * clamp((u - from) / 0.4))).forEach((q) => { if (m.has(q) && m.get(q) !== INK.y) on.add(q); }); }
  for (const q of on) { out.set(q, INK[4]); if (u > 0.5) { const [x, y] = xy(q); for (const [a, b] of [[1, 0], [0, 1]]) { const n = `${x + a},${y + b}`; if (m.has(n) && !on.has(n) && m.get(n) !== INK.y) out.set(n, INK[5]); } } }
  return out; }
// one moment of light: he glows from inside, bright where he was bright, his shape stays readable (and the eyes stay)
const flash = (m, eyes = []) => { const out = new Map(); for (const q of m.keys()) { const [x, y] = xy(q), c = m.get(q), v = parseInt(c.slice(0, 2), 16) * 0.3 + parseInt(c.slice(2, 4), 16) * 0.5 + parseInt(c.slice(4, 6), 16) * 0.2; out.set(q, NEXT.some(([a, b]) => !m.has(`${x + a},${y + b}`)) || v < 52 ? INK[6] : v < 84 ? INK[5] : INK[4]); } for (const q of eyes) out.set(q, INK.y); return out; };

// ---- HIM IN PHASE 3, being put together
const glove = flat([-5, -4, SMOKE_FINGERS[2]]), gloveLeft = inner(new Map([...glove].map(([q, c]) => { const [x, y] = xy(q); return [`${-y},${x}`, c]; })));
const helmet = shift(heldHelmet(), -13, -34); // his split helmet where it sat on his head
// the smoke arm from his shoulder over the elbow to the hand
function arm(hand, elbow, left, k) { const m = new Map(), mid = new Set(), at = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
  for (let i = 0; i <= 40; i++) { const t = i / 40, x = at(35, elbow[0], hand[0], t), y = at(12, elbow[1], hand[1], t), r = 4.3 - 1.9 * Math.sin(t * Math.PI * 0.62) + 0.35 * Math.sin(t * 13 + 1); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (Math.hypot(a, b) <= r) m.set(`${Math.round(x) + a},${Math.round(y) + b}`, INK.x); if (t > 0.12 && t < 0.8) mid.add(`${Math.round(x + Math.sin(t * 15) * 0.9)},${Math.round(y)}`); }
  const out = inner(m); for (const q of mid) { out.set(q, INK[4]); const [x, y] = xy(q); for (const [a, b] of NEXT) { const n = `${x + a},${y + b}`; if (out.has(n) && !mid.has(n) && (k >> 1) % 3) out.set(n, INK[6]); } }
  return join(out, shift(left ? gloveLeft : glove, Math.round(hand[0]), Math.round(hand[1]))); }
const LEG_HOLE = [[[26, 24], [34, 24], [34, 33], [31, 31], [29, 34], [26, 31]]], HELM_CRACK = ['23,-7', '24,-6', '23,-5', '22,-4', '23,-3', '24,-2', '24,-1', '23,0', '23,3', '24,4', '23,5', '22,6', '23,7'];
const lids = (n) => new Map([...EYES].map((q) => [q, n === 0 || (n < 3 && xy(q)[1] === 2) ? (n === 2 ? INK[6] : INK.y) : INK.k])); // 0 open .. 3 closed
// o: k = picture of the loop, dy = sunk, fire = where the capes burn (0.32 = the final look), grow = the black flame 0..1, on = helmet on his head, helm = [dx, dy] of the helmet in the air, reach = [hand, elbow, fingers to the left]; none of them = the final look
function after({ k, dy = 0, fire = 0.32, grow = 1, on = false, helm = null, reach = null, eyes = 0, bones = null }) {
  tune.fire = fire; const capes = deco('burn', (n) => join(cape(n, LOWER), cape(n, UPPER)))(k); tune.fire = 0.32;
  const blade = grow > 0 ? deco('burn', (n) => darkBlade(n, 'flame', grow))(k) : NONE;
  if (!dy && !on && !helm && !reach && !eyes && !bones && grow >= 1) return [capes, join(...deco('burn', (n) => mixed(n, false, 'flame'))(k).slice(2))];
  const hangs = !reach && (on || helm) ? light(smoke(CLAW), THIN, 34, 13, k) : reach ? NONE : light(smoke([CLAW[0], CLAW[1], CLAW[2].slice(0, 21)]), THIN, 34, 13, k);
  let hood = on ? fullHood() : emptyHood(); if (on) for (const q of HELM_CRACK) if (hood.has(q)) hood.set(q, INK[4]);
  const upper = join(hangs, chestWith(CHEST_HALF, FIRE, 26, 14, k, '5'), flat(move(SKIRT, 0, 1)), flat(BELT), ...(!on && !helm ? [spine(bones || hangingSpine(k), k), heldHelmet(), flat(SMOKE_FINGERS)] : []), blade, flat(ARM, ...sword), flat(FUR), flat(COLLAR), hood, helm && bones ? spine(bones, k) : NONE, helm ? shift(helmet, ...helm) : NONE, reach ? arm(...reach, k) : NONE, lids(eyes));
  return [shift(capes, 0, dy), join(flat(LEGL), torn(flat(LEGR), LEG_HOLE, inner(flat(LEGR))), shift(upper, 0, dy))]; }

// ---- WHAT FLIES: broken plates (typed) that jump off him, fall and are gone; a ring of light over the floor; sparks from the fire
const BITS = [['...dd', '.ddac', 'dabcd', '.dcd.', '..d..'], ['dd....', 'dabd..', '.dabcd', '..dccd', '...dd.'], ['.GgwG', 'Ggwg.', '.dabd', '..dd.'], ['d..', 'dad', 'dbc', '.bd', '.d.'], ['ddd...', 'dabbd.', '.dbbcd', '.dcd..', '..d...'], ['GG...', '.gwG.', '..GgG'], ['.dabbd', 'dabccd', '.dd.d.']];
function shards(age, [cx, cy], n, power, seed = 0) { const m = new Map(); if (age < 0) return m;
  for (let i = 0; i < n; i++) { const life = 1150 + rnd(i + seed + 3) * 800, u = age / life; if (u >= 1) continue; const a = ((i + rnd(i + seed) * 0.8) / n) * Math.PI * 2, far = (16 + rnd(i + seed + 40) * 24) * power * (1 - (1 - u) ** 1.8), x = cx + Math.cos(a) * (7 + far), y = cy + (rnd(i + seed + 70) - 0.5) * 18 + Math.sin(a) * (3 + far * 0.55) - 15 * power * 4 * u * (1 - u) + u * u * 14, rows = BITS[(i + seed) % BITS.length], turned = Math.floor(u * 6 + i) % 2;
    rows.forEach((r, j) => [...r].forEach((c, q) => { if (c !== '.') m.set(`${Math.round(x) + (turned ? rows.length - 1 - j : q)},${Math.round(y) + (turned ? q : j)}`, u < 0.16 && power >= 1 ? INK[4] : INK[c]); })); }
  for (const q of m.keys()) { const [x, y] = xy(q); if (Math.hypot((x - 23) / 8, (y - 2) / 7) < 1) m.delete(q); } // never over his face
  return m; }
function ring(age, big = 1) { const m = new Map(), u = age / 900; if (u < 0 || u >= 1) return m; const r = (12 + 46 * (1 - (1 - u) ** 2)) * big, c = u < 0.35 ? [INK[4], INK[5]] : u < 0.7 ? [INK[5], INK[6]] : [INK[6], INK[6]];
  for (let a = 0; a < 720; a++) { const g = (a / 2 + u * 40) % 72; if (g > 72 * (0.86 - u * 0.5)) continue; const w = (a / 360) * Math.PI; for (const [d, col] of [[2, c[1]], [1, c[0]], [0, c[0]]]) m.set(`${Math.round(23 + Math.cos(w) * (r - d))},${Math.round(38 + Math.sin(w) * (r - d) * 0.42)}`, col); }
  return m; }
const sparks = (t, from, to) => { const m = new Map(); if (t < from || t > to + 1200) return m;
  for (let i = 0; i < 26; i++) { const born = from + rnd(i + 5) * (to - from), u = (t - born) / 1200; if (u < 0 || u >= 1) continue; const cape3 = i % 3, x = (cape3 ? 40 + rnd(i + 11) * 36 : -4 + rnd(i + 12) * 14) + Math.sin(u * 5 + i) * 2, y = (cape3 ? 6 + (rnd(i + 13) - 0.5) * 14 : 44 + rnd(i + 14) * 18) - u * 20; m.set(`${Math.round(x)},${Math.round(y)}`, u < 0.4 ? INK[4] : u < 0.75 ? INK[5] : INK[6]); if (u < 0.35) m.set(`${Math.round(x)},${Math.round(y) + 1}`, INK[5]); }
  return m; };

// power rushes into the wound in his chest before he bursts (as in his Big Slash, but in the colour of his fire); u 0..1 = more and more
function gather(t, from, to) { const m = new Map(); if (t < from || t >= to) return m; const u = (t - from) / (to - from), n = Math.round(8 + u * 38);
  for (let i = 0; i < n; i++) { const p = ((t - from) / (1000 - u * 380) + rnd(i + 40)) % 1, far = 44 * (0.75 + rnd(i + 60) * 0.25), long = Math.round(1 + u * 6);
    for (let k = long; k >= 0; k--) { const w = p - k * 0.014; if (w <= 0.04 || w > 0.9) continue; const a = rnd(i) * Math.PI * 2 + w * 1.4, d = far * (1 - w ** 1.7), x = Math.round(24 + Math.cos(a) * d), y = Math.round(22 + Math.sin(a) * d * 0.9); if (Math.hypot((x - 23) / 6, (y - 10) / 5) < 1) continue; m.set(`${x},${y}`, k > long * 0.6 ? INK[6] : k ? INK[5] : INK[4]); } }
  return m; }
// black smoke pours out of the broken armour and thins away behind him
const pour = (s) => { const n = 5 + Math.floor(s / 170); return s < 0 || n >= CLOUD ? NONE : cloud(n); };

// ---- THE TWO CLIPS as lists of moments: { cape, body, back, front }. Slow on purpose (user: 'we need more dramatic and slow'): every beat has its own silence
const loop = (t) => Math.floor(t / 120) % PICS, ramp = (t, a, b) => clamp((t - a) / (b - a)), START = [23, 24], MIDDLE = [24, 14], F1 = 180, F2 = 420;
const along = (s, list) => { if (s <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (s < list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i], u = (s - a) / (b - a); return v.map((q, n) => q + (w[n] - q) * u); } return list.at(-1)[1]; };
// cracks open in jolts: [time, how far]
const jolts = (t, list) => { let v = 0; for (const [at, to] of list) if (t >= at) v += (to - v) * ramp(t, at, at + 180); return v; };
function moment(clip, T, t, script) { // T = the moment it bursts
  const bits = join(...(script.chips || []).map((at, i) => shards(t - at, [22 + (i % 3) * 3, 26], 3, 0.55, 11 + i * 4)));
  if (t < T) { const [c, b] = before(clip, t), y = Math.round(samplePose(one.anims[clip], t).torso?.y || 0); return { cape: c, body: cracked(b, script.cracks(t), y), back: NONE, front: join(bits, gather(t, ...script.gather)) }; }
  const s = t - T; if (s < F1) { const [c, b] = before(clip, T - 1), eyes = [...b].filter(([q, v]) => v === INK.y && xy(q)[1] < 18 && xy(q)[0] > 17 && xy(q)[0] < 29).map(([q]) => q); return { cape: c, body: flash(b, eyes), back: NONE, front: NONE }; }
  const o = { k: loop(t), ...script.him(s, loop(t)) }, [c, b] = after(o), rings = join(pour(s - F1), ring(s - F1), ring(s - F1 - 260, 0.8));
  if (s < F2) return { cape: c, body: flash(b, (o.eyes ? [] : [...EYES]).map((q) => { const [x, y] = xy(q); return `${x},${y + (o.dy || 0)}`; })), back: rings, front: shards(s - F1, START, 26, 1) };
  return { cape: c, body: b, back: join(rings, ring(s - script.second, 1.15), ring(s - script.second - 260, 0.9)), front: join(shards(s - F1, START, 26, 1), ...(script.tugs || []).map((at, i) => shards(s - at, MIDDLE, i === 3 ? 6 : 2, 0.7, 5 + i * 3)), sparks(s, ...script.sparks)) }; }
// HOW THE HELMET GOES: he rips it up out of the hood, one tug, it snaps, then it swings down in front of his body to his side: [s, [dx, dy]]
const PATH = [[4140, [0, -1]], [4300, [1, -6]], [4420, [2, -7]], [4480, [2, -9]], [4600, [2, -8]], [4700, [3, -10]], [4800, [4, -13]], [5000, [5, -13]], [5260, [6, -8]], [5500, [5, 4]], [5740, [5, 16]], [6000, [8, 27]], [6240, [13, 34]]], SNAP = 4700, DOWN_AT = 6240; // short (user: 'the spine pull is too long')
const helmAt = (s) => { const [x, y] = along(s, PATH), shake = s > 4300 && s < SNAP && Math.floor(s / 120) % 2 ? 1 : 0; return [Math.round(x) + shake, Math.round(y)]; };
// the spine: first it slides out of his neck, tight between neck and helmet; after the snap it is a loose chain behind the helmet until it hangs still
const NECK = [23, 9], root = (s) => { const [x, y] = helmAt(s); return [23 + x, 8 + y]; }, tight = (s) => { const [x, y] = root(s), dx = NECK[0] - x, dy = NECK[1] - y, d = Math.hypot(dx, dy) || 1, pull = Math.max(1, d / (JOINTS * 3)); return Array.from({ length: JOINTS }, (_, j) => [x + (dx / d) * (2 + j * 3) * pull, y + (dy / d) * (2 + j * 3) * pull, dx, dy, 2 + j * 3 <= d + 1]); };
const loose = new Map(); { let now = tight(SNAP).map(([x, y]) => [x, y]), old = now.map((p) => [...p]);
  for (let s = SNAP; s <= DOWN_AT + 2600; s += STEP) { loose.set(s, now.map((p, j) => { const a = j ? now[j - 1] : root(s); return [...p, p[0] - a[0], p[1] - a[1]]; }));
    const next = now.map(([x, y], j) => [x + (x - old[j][0]) * 0.72, y + (y - old[j][1]) * 0.72 + 0.8]); old = now; now = next;
    for (let n = 0; n < 12; n++) now.forEach((p, j) => { const a = j ? now[j - 1] : root(s + STEP), far = j ? 3 : 2, d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1; p[0] = a[0] + ((p[0] - a[0]) / d) * far; p[1] = a[1] + ((p[1] - a[1]) / d) * far; }); } }
const bonesAt = (s, k) => { if (s < SNAP) return tight(s).filter((p) => p[4]); const swing = loose.get(SNAP + Math.floor((s - SNAP) / STEP) * STEP), w = ramp(s, DOWN_AT + 600, DOWN_AT + 2400); return !swing || w >= 1 ? null : hangingSpine(k).map((h, j) => h.map((v, n) => (n > 1 && w > 0.5 ? v : n > 1 ? swing[j][n] : swing[j][n] * (1 - w) + v * w))); };

const SCRIPTS = {
  armour_break: ['break_in', 7700, 19200, { cracks: (t) => jolts(t, [[2900, 0.28], [3500, 0.5], [5300, 0.75], [6540, 1.1]]), chips: [2900, 3500, 5300, 6540], gather: [6000, 7380], second: 9740, tugs: [3300, 3720, 4080, SNAP], sparks: [7040, 8840], him: (s, k) => {
    const fire = 0.78 - 0.46 * ramp(s, 7040, 8440), grow = ramp(s, 7440, 8940), eyes = s < 9500 ? 3 : s < 9620 ? 2 : s < 9740 ? 1 : 0, tug = [3300, 3720, 4480].some((a) => s >= a && s < a + 180);
    const dy = pick(s, [[0, 3], [900, 2], [1300, 1], [1700, 0], [3000, 1], [SNAP, 0], [5740, 1], [6000, 2], [6300, 1], [6640, 0], [7740, 1], [8340, 2], [8940, 0]]) + (tug ? 1 : 0), all = { dy, fire, grow, eyes };
    if (s < 1700) return { ...all, on: true };
    if (s < 4140) { const [hx, hy, ex, ey] = along(s, [[1700, [38, 29, 43, 20]], [2100, [43, 23, 46, 20]], [2500, [44, 12, 49, 18]], [2800, [38, 4, 50, 14]], [3000, [31, 2, 49, 13]]]), shake = s > 3000 && Math.floor(s / 120) % 2 ? 1 : 0; return { ...all, on: true, reach: [[hx + (tug ? 1 : shake), hy - (tug ? 1 : 0)], [ex, ey], s > 2300] }; }
    if (s < DOWN_AT) { const [x, y] = helmAt(s), u = clamp(y / 30); return { ...all, helm: [x, y], bones: bonesAt(s, k), reach: [[23 + x + 7 * (1 - u) ** 2, y + 2 - 5 * u], [48 - 5 * u, 13 + 8 * u + Math.min(0, y) * 0.45], y < 12] }; }
    return { ...all, bones: bonesAt(s, k) }; } }],
};

// ---- as parts for the review page: every different picture once, at most 40 per part (more = a twin part at the same place)
const LAYER = ['back', 'cape', 'body', 'front'], lists = Object.fromEntries(LAYER.map((n) => [n, { pics: [], known: new Map() }])), clips = {};
const index = (n, m) => { if (!m.size) return -1; const id = [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).join(';'), L = lists[n]; if (!L.known.has(id)) { L.known.set(id, L.pics.length); L.pics.push(m); } return L.known.get(id); };
const shots = { idle: [PICS * 120, Array.from({ length: PICS }, (_, k) => [k * 120, (([c, b]) => ({ cape: c, body: b, back: NONE, front: NONE }))(after({ k }))])] };
for (const [id, [clip, T, length, script]] of Object.entries(SCRIPTS)) { const list = []; for (let t = 0; t < length; t += STEP) list.push([t, moment(clip, T, t, script)]); shots[id] = [length, list]; }
const seen = Object.fromEntries(Object.entries(shots).map(([id, [length, list]]) => [id, { length, list: list.map(([t, p]) => [t, Object.fromEntries(LAYER.map((n) => [n, index(n, p[n])]))]) }]));
const MOST = 40, parts = {}; for (const n of LAYER) for (let i = 0; i * MOST < lists[n].pics.length; i++) parts[n + (i || '')] = part([NONE, ...lists[n].pics.slice(i * MOST, (i + 1) * MOST)]);
for (const [id, { length, list }] of Object.entries(seen)) { const tracks = {}; for (const [t, p] of list) for (const n of LAYER) for (let i = 0; i * MOST < lists[n].pics.length; i++) { const v = p[n] >= 0 && Math.floor(p[n] / MOST) === i ? (p[n] % MOST) + 1 : 0, T = (tracks[n + (i || '')] ||= { frame: [] }).frame; if (!T.length || T.at(-1).v !== v) T.push({ t, v, ease: 'hold' }); } clips[id] = { length, tracks }; }
console.log(Object.entries(parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${p.frames.length} c${p.art.palette.length}`).join(' | '));
fs.writeFileSync('docs/proposals/art-redraw/first-hero/break.json', JSON.stringify({ id: 'first_hero_break', name: 'His armour breaks', boss: true, solo: true, below: 34, note: 'Starts where his Death ends: on his knees, no eyes. He bursts, rips the helmet off with the spine on it, and his eyes light up only at the end. Idle = phase 3.', height: 56, bodyWidth: 40, parts, anims: clips }));
// the break must begin on the last picture of his death
const same = (a, b) => a.size === b.size && [...a].every(([q, c]) => b.get(q) === c), end = before('death', one.anims.death.length - 1); for (const c of ['break_in']) before(c, 0).forEach((m, i) => { if (!same(m, end[i])) throw new Error(`${c} does not begin where death ends (${i ? 'body' : 'cape'})`); });
