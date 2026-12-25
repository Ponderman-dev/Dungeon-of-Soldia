// THE FIRST HERO: HIS ARMOUR BREAKS (phase 2 -> 3; user: 'yeah start on the armour break'). It begins as he really is in phase 1 and 2 (clips break_in,
// break_in_2 of first-hero-anims.mjs) and ends exactly on the picked phase 3 look (first-hero-phase3-refine.mjs, 8B + 6C). Two versions:
// armour_break   = light cracks open in his armour, it bursts; his new smoke arm takes the split helmet and drags it off his head; fire climbs, the black flame grows out of his sword.
// armour_break_2 = false death: he goes down on his knees and is still; then the fire comes back, he gets up, it bursts, the helmet flies off and he catches it.
// His eyes never change and are always seen, the sword stays in his hand, he stays upright and faces us.
// Usage: node scripts/art/boss-draw/first-hero-break.mjs -> docs/proposals/art-redraw/first-hero/break.json
import fs from 'node:fs';
import { samplePose } from '../../../src/systems/animClips.js';
import { firstHero } from './first-hero-anims.mjs';
import { part } from './first-hero-party-rig.mjs';
import { PIECES } from './first-hero-phase3-refine.mjs';

const { INK, PICS, NEXT, EYES, FIRE, UPPER, LOWER, CLAW, THIN, SMOKE_FINGERS, CHEST_HALF, SKIRT, BELT, ARM, FUR, COLLAR, LEGL, LEGR, sword, tune, deco, xy, flat, torn, inner, smoke, light, move, cape, chestWith, darkBlade, heldHelmet, emptyHood, fullHood, mixed } = PIECES;
const NONE = new Map(), STEP = 40, clamp = (v) => Math.max(0, Math.min(1, v)), join = (...maps) => { const m = new Map(); for (const a of maps) for (const [q, c] of a) { m.delete(q); m.set(q, c); } return m; };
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
const EYE = new Map([...EYES].map((q) => [q, INK.y]));
// o: k = picture of the loop, dy = sunk, fire = where the capes burn (0.32 = the final look), grow = the black flame 0..1, on = helmet on his head, helm = [dx, dy] of the helmet in the air, reach = [hand, elbow, fingers to the left]; none of them = the final look
function after({ k, dy = 0, fire = 0.32, grow = 1, on = false, helm = null, reach = null }) {
  tune.fire = fire; const capes = deco('burn', (n) => join(cape(n, LOWER), cape(n, UPPER)))(k); tune.fire = 0.32;
  const blade = grow > 0 ? deco('burn', (n) => darkBlade(n, 'flame', grow))(k) : NONE;
  if (!dy && !on && !helm && !reach && grow >= 1) return [capes, join(...deco('burn', (n) => mixed(n, false, 'flame'))(k).slice(2))];
  const hangs = !reach && (on || helm) ? light(smoke(CLAW), THIN, 34, 13, k) : reach ? NONE : light(smoke([CLAW[0], CLAW[1], CLAW[2].slice(0, 21)]), THIN, 34, 13, k);
  let hood = on ? fullHood() : emptyHood(); if (on) for (const q of HELM_CRACK) if (hood.has(q)) hood.set(q, INK[4]);
  const upper = join(hangs, chestWith(CHEST_HALF, FIRE, 26, 14, k, '5'), flat(move(SKIRT, 0, 1)), flat(BELT), ...(!on && !helm ? [heldHelmet(), flat(SMOKE_FINGERS)] : []), blade, flat(ARM, ...sword), flat(FUR), flat(COLLAR), hood, helm ? shift(helmet, ...helm) : NONE, reach ? arm(...reach, k) : NONE, EYE);
  return [shift(capes, 0, dy), join(flat(LEGL), torn(flat(LEGR), LEG_HOLE, inner(flat(LEGR))), shift(upper, 0, dy))]; }

// ---- WHAT FLIES: broken plates (typed) that jump off him, fall and are gone; a ring of light over the floor; sparks from the fire
const BITS = [['...dd', '.ddac', 'dabcd', '.dcd.', '..d..'], ['dd....', 'dabd..', '.dabcd', '..dccd', '...dd.'], ['.GgwG', 'Ggwg.', '.dabd', '..dd.'], ['d..', 'dad', 'dbc', '.bd', '.d.'], ['ddd...', 'dabbd.', '.dbbcd', '.dcd..', '..d...'], ['GG...', '.gwG.', '..GgG'], ['.dabbd', 'dabccd', '.dd.d.']];
function shards(age, [cx, cy], n, power, seed = 0) { const m = new Map(); if (age < 0) return m;
  for (let i = 0; i < n; i++) { const life = 460 + rnd(i + seed + 3) * 320, u = age / life; if (u >= 1) continue; const a = ((i + rnd(i + seed) * 0.8) / n) * Math.PI * 2, far = (16 + rnd(i + seed + 40) * 24) * power * (1 - (1 - u) ** 1.8), x = cx + Math.cos(a) * (7 + far), y = cy + (rnd(i + seed + 70) - 0.5) * 18 + Math.sin(a) * (3 + far * 0.55) - 15 * power * 4 * u * (1 - u) + u * u * 14, rows = BITS[(i + seed) % BITS.length], turned = Math.floor(u * 5 + i) % 2;
    rows.forEach((r, j) => [...r].forEach((c, q) => { if (c !== '.') m.set(`${Math.round(x) + (turned ? rows.length - 1 - j : q)},${Math.round(y) + (turned ? q : j)}`, u < 0.16 && power >= 1 ? INK[4] : INK[c]); })); }
  for (const q of m.keys()) { const [x, y] = xy(q); if (Math.hypot((x - 23) / 8, (y - 2) / 7) < 1) m.delete(q); } // never over his face
  return m; }
function ring(age, big = 1) { const m = new Map(), u = age / 420; if (u < 0 || u >= 1) return m; const r = (12 + 46 * (1 - (1 - u) ** 2)) * big, c = u < 0.35 ? [INK[4], INK[5]] : u < 0.7 ? [INK[5], INK[6]] : [INK[6], INK[6]];
  for (let a = 0; a < 720; a++) { const g = (a / 2 + u * 40) % 72; if (g > 72 * (0.86 - u * 0.5)) continue; const w = (a / 360) * Math.PI; for (const [d, col] of [[2, c[1]], [1, c[0]], [0, c[0]]]) m.set(`${Math.round(23 + Math.cos(w) * (r - d))},${Math.round(38 + Math.sin(w) * (r - d) * 0.42)}`, col); }
  return m; }
const sparks = (t, from, to) => { const m = new Map(); if (t < from || t > to + 700) return m;
  for (let i = 0; i < 26; i++) { const born = from + rnd(i + 5) * (to - from), u = (t - born) / 700; if (u < 0 || u >= 1) continue; const cape3 = i % 3, x = (cape3 ? 40 + rnd(i + 11) * 36 : -4 + rnd(i + 12) * 14) + Math.sin(u * 5 + i) * 2, y = (cape3 ? 6 + (rnd(i + 13) - 0.5) * 14 : 44 + rnd(i + 14) * 18) - u * 20; m.set(`${Math.round(x)},${Math.round(y)}`, u < 0.4 ? INK[4] : u < 0.75 ? INK[5] : INK[6]); if (u < 0.35) m.set(`${Math.round(x)},${Math.round(y) + 1}`, INK[5]); }
  return m; };

// ---- THE TWO CLIPS as lists of moments: { cape, body, back, front }
const loop = (t) => Math.floor(t / 110) % PICS, ramp = (t, a, b) => clamp((t - a) / (b - a)), START = [23, 24], MIDDLE = [24, 14];
function moment(clip, T, t, script) { // T = the moment it bursts
  if (t < T) { const [c, b] = before(clip, t), y = Math.round(samplePose(one.anims[clip], t).torso?.y || 0); return { cape: c, body: cracked(b, script.cracks(t), y), back: NONE, front: NONE }; }
  const s = t - T; if (s < STEP * 2) { const [c, b] = before(clip, T - 1), eyes = [...b].filter(([q, v]) => v === INK.y && xy(q)[1] < 18 && xy(q)[0] > 17 && xy(q)[0] < 29).map(([q]) => q); return { cape: c, body: flash(b, eyes), back: NONE, front: NONE }; }
  const o = { k: loop(t), ...script.him(s) }, [c, b] = after(o);
  if (s < STEP * 4) return { cape: c, body: flash(b, [...EYES].map((q) => { const [x, y] = xy(q); return `${x},${y + (o.dy || 0)}`; })), back: ring(s - STEP * 2), front: shards(s - STEP * 2, START, 22, 1) };
  return { cape: c, body: b, back: join(ring(s - STEP * 2), ring(s - script.second, 1.15)), front: join(shards(s - STEP * 2, START, 22, 1), script.pull ? shards(s - script.pull, MIDDLE, 5, 0.7, 5) : NONE, sparks(s, ...script.sparks)) }; }
const off = (list, s) => pick(s, list);
const SCRIPTS = {
  // the helmet is dragged off: up to it, a grip that shakes, then down along his side
  armour_break: ['break_in', 1600, 5900, { cracks: (t) => ramp(t, 700, 1560), second: 3400, pull: 1720, sparks: [2200, 3500], him: (s) => { const fire = 0.78 - 0.46 * ramp(s, 2240, 3200), grow = ramp(s, 2480, 3320), dy = pick(s, [[0, 3], [320, 2], [520, 1], [700, 0], [1720, 1], [1880, 0], [2240, 1], [2700, 2], [3400, 0]]);
    if (s < 960) return { dy, fire, grow, on: true };
    if (s < 1320) return { dy, fire, grow, on: true, reach: off([[960, [[41, 26], [45, 18], false]], [1040, [[45, 18], [47, 18], true]], [1120, [[42, 8], [49, 16], true]], [1200, [[34, 2], [49, 13], true]]], s) };
    if (s < 1720) return { dy, fire, grow, on: true, reach: [[30 + (Math.floor(s / 80) % 2), 2], [49, 12], true] };
    if (s < 2200) { const [x, y] = off([[1720, [3, 1]], [1760, [8, 2]], [1800, [15, 5]], [1880, [20, 12]], [1960, [20, 22]], [2040, [16, 32]], [2120, [13, 35]]], s), u = clamp(y / 30); return { dy, fire, grow, helm: [x, y], reach: [[23 + x + 7 * (1 - u) ** 2, y + 2 - 5 * u], [47 - 4 * u, 13 + 8 * u], y < 12] }; }
    return { dy, fire, grow }; } }],
  // the helmet flies off by itself and he catches it
  armour_break_2: ['break_in_2', 3400, 6200, { cracks: (t) => ramp(t, 2300, 3360), second: 1560, pull: 160, sparks: [500, 1700], him: (s) => { const fire = 0.78 - 0.46 * ramp(s, 480, 1280), grow = ramp(s, 720, 1480), dy = pick(s, [[0, 2], [320, 1], [480, 0], [880, 2], [1000, 1], [1160, 0], [1240, 1], [1560, 0]]);
    if (s < 160) return { dy, fire, grow, on: true };
    if (s < 880) { const [x, y] = off([[160, [4, -5]], [200, [9, -11]], [260, [14, -16]], [340, [18, -18]], [440, [20, -16]], [540, [21, -9]], [620, [20, 3]], [700, [18, 16]], [780, [15, 28]]], s); return { dy, fire, grow, helm: [x, y], reach: s < 440 ? null : off([[440, [[44, 26], [46, 18], false]], [620, [[42, 28], [46, 19], false]], [780, [[38, 28], [44, 20], false]]], s) }; }
    if (s < 1000) return { dy, fire, grow, helm: [13, 34], reach: [[36, 32], [43, 21], false] };
    return { dy, fire, grow }; } }],
};

// ---- as parts for the review page: every different picture once, at most 40 per part (more = a twin part at the same place)
const LAYER = ['back', 'cape', 'body', 'front'], lists = Object.fromEntries(LAYER.map((n) => [n, { pics: [], known: new Map() }])), clips = {};
const index = (n, m) => { if (!m.size) return -1; const id = [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).join(';'), L = lists[n]; if (!L.known.has(id)) { L.known.set(id, L.pics.length); L.pics.push(m); } return L.known.get(id); };
const shots = { idle: [PICS * 110, Array.from({ length: PICS }, (_, k) => [k * 110, (([c, b]) => ({ cape: c, body: b, back: NONE, front: NONE }))(after({ k }))])] };
for (const [id, [clip, T, length, script]] of Object.entries(SCRIPTS)) { const list = []; for (let t = 0; t < length; t += STEP) list.push([t, moment(clip, T, t, script)]); shots[id] = [length, list]; }
const seen = Object.fromEntries(Object.entries(shots).map(([id, [length, list]]) => [id, { length, list: list.map(([t, p]) => [t, Object.fromEntries(LAYER.map((n) => [n, index(n, p[n])]))]) }]));
const MOST = 40, parts = {}; for (const n of LAYER) for (let i = 0; i * MOST < lists[n].pics.length; i++) parts[n + (i || '')] = part([NONE, ...lists[n].pics.slice(i * MOST, (i + 1) * MOST)]);
for (const [id, { length, list }] of Object.entries(seen)) { const tracks = {}; for (const [t, p] of list) for (const n of LAYER) for (let i = 0; i * MOST < lists[n].pics.length; i++) { const v = p[n] >= 0 && Math.floor(p[n] / MOST) === i ? (p[n] % MOST) + 1 : 0, T = (tracks[n + (i || '')] ||= { frame: [] }).frame; if (!T.length || T.at(-1).v !== v) T.push({ t, v, ease: 'hold' }); } clips[id] = { length, tracks }; }
console.log(Object.entries(parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${p.frames.length} c${p.art.palette.length}`).join(' | '));
fs.writeFileSync('docs/proposals/art-redraw/first-hero/break.json', JSON.stringify({ id: 'first_hero_break', name: 'His armour breaks', boss: true, solo: true, below: 34, note: 'Phase 2 to 3. Armour Break = the armour bursts, his smoke arm drags the helmet off. Armour Break 2 = he goes down as if beaten, then gets up and bursts. Idle = phase 3.', height: 56, bodyWidth: 40, parts, anims: clips }));
