// THE ABYSS KRAKEN's parts and moves (art + animation only: she has NO fight rules, name of moves or numbers yet).
// Every octopus arm is a SKELETON: a pose is a set of joints, a move turns the joints from one pose to the next, and each step is
// drawn again pixel by pixel with the same brush as the picked look (kraken-detail.mjs). Her own arms work the same way, her hair
// waves by whole pixels. The roots stay under the gown, so nothing ever comes loose. Pictures are drawn when a clip asks for them.
// Usage: node scripts/art/boss-draw/kraken-anims.mjs   -> docs/proposals/art-redraw/kraken/anims.json (for the review page)
import fs from 'node:fs';
import { part, build } from '../anim-kit.mjs';
import { canvas, tube, typed, line, lerp } from './kit.mjs';
import { c } from './kraken-looks.mjs';
import { limb, SKIRT } from './sea-witch-looks.mjs';
import { K, Q, LIMBS, BACK_HAIR, gown, hips, plates, head, armsOnHips } from './kraken-detail.mjs';

const OX = -52, OY = -84, W = 104, SINK = 6; // SINK: how far her hips go down when the arms under her give way
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pal = [], letters = (cv) => cv.g.map((r) => r.map((q) => { if (!q) return '.'; if (!pal.includes(q)) pal.push(q); return pal.indexOf(q).toString(36); }));
const flip = (g) => g.map((r) => [...r].reverse());

// ---- time helpers
export const go = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [t0, v0] = m[i - 1], [t1, v1] = m[i]; return lerp(v0, v1, 0.5 - Math.cos(((t - t0) / (t1 - t0)) * Math.PI) / 2); } return m.at(-1)[1]; };
export const pick = (t, ...m) => { let v = m[0][1]; for (const [a, x] of m) if (t >= a) v = x; return v; };
// from pose to pose along [time, name] marks -> [a, b, how far]
export const pose = (t, ...m) => { if (t <= m[0][0]) return [m[0][1]]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) return [m[i - 1][1], m[i][1], go(t, [m[i - 1][0], 0], [m[i][0], 1])]; return [m.at(-1)[1]]; };
export const wave = (t, ms, shift = 0) => Math.sin((t / ms + shift) * Math.PI * 2);
export const shake = (t, n) => (Math.floor(t / 45) % 2 ? n : -n);
// ---- the octopus arms (left side; the right side is the mirror) -----------------------------------------------------------
const POSES = {
  back: { up: [[46, 66], [38, 63], [32, 57], [28, 49], [30, 41]], slam: [[46, 66], [38, 62], [30, 63], [25, 70], [20, 77]], curl: [[46, 66], [39, 62], [35, 55], [37, 48], [42, 46]], limp: [[46, 72], [38, 73], [31, 76], [25, 79], [20, 81.5]] },
  side: { up: [[46, 67], [38, 69], [30, 66], [24, 59], [22, 52]], slam: [[46, 67], [38, 71], [30, 75], [23, 79], [17, 81.5]], curl: [[46, 67], [39, 71], [32, 70], [30, 63], [34, 58]], limp: [[46, 73], [38, 76], [31, 79], [24, 81], [18, 81.5]] },
  front: { up: [[47, 67], [41, 73], [33, 74], [26, 70], [23, 65]], slam: [[47, 67], [42, 75], [35, 80], [28, 81], [22, 81.5]], curl: [[47, 67], [43, 74.5], [37, 78], [32, 75.5], [34, 71.5]], step: [[47, 67], [41, 74], [33, 78], [26, 78], [22, 74]], limp: [[47, 73], [42, 78], [35, 80.5], [28, 81], [23, 81.5]] },
  mid: { up: [[49.5, 68], [47, 75], [42, 78], [38, 75]], slam: [[49.5, 68], [47, 75], [42, 80], [36, 81.5]], curl: [[49.5, 68], [48.5, 75], [46, 79], [42.5, 79.5]], step: [[49.5, 68], [47, 75], [42, 79], [36, 79]], limp: [[49.5, 74], [48, 78], [43, 81], [37, 81.5]] },
};
for (const k of Object.keys(POSES)) POSES[k].rest = SKIRT[k].map(([x, y]) => [x, y]);
export const bones = (pts) => pts.slice(1).map(([x, y], i) => [Math.atan2(y - pts[i][1], x - pts[i][0]), Math.hypot(x - pts[i][0], y - pts[i][1])]);
export const turn = (a, b, q) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * q; };
const PHASES = 16;
// `sway`: a wave runs from the hip to the tip; phase 0 = exactly the pose itself
function joints(kind, a, b, q, phase, amount) {
  const A = POSES[kind][a], B = POSES[kind][b], ba = bones(A), bb = bones(B), pts = [[lerp(A[0][0], B[0][0], q), lerp(A[0][1], B[0][1], q)]];
  ba.forEach(([an, len], i) => {
    const w = (phase / PHASES) * Math.PI * 2, wave = amount * ((i + 0.5) / ba.length) * (Math.sin(w - i * 0.9) + Math.sin(i * 0.9));
    const g = turn(an, bb[i][0], q) + wave, L = lerp(len, bb[i][1], q) * (a === 'slam' && kind === 'back' && i > 1 ? 1 - 0.3 * Math.sin(Math.PI * q) : 1), [x, y] = pts[i]; pts.push([x + Math.cos(g) * L, y + Math.sin(g) * L]);
  });
  const near = (GROWN[kind] || 0) * ((a === 'slam' ? 1 - q : 0) + (b === 'slam' && a !== b ? q : 0));
  if (a === 'slam' && kind === 'back') { const bow = 5 * Math.sin(Math.PI * q); pts.forEach((p, i) => { if (i === 2) p[1] += bow * 0.5; if (i > 2) p[1] -= bow * (i - 2) * 0.5; }); } // drawn back in a bow, never a stiff stick
  return pts.map(([x, y], i) => { const r = SKIRT[kind][i][2] + (i > 1 ? near : 0); return [x, Math.min(y, 83.6 - r), r]; });
}
const AMOUNT = { back: 0.27, side: 0.28, front: 0.12, mid: 0.08 };
const GROWN = { back: 0.8, side: 0.3 }; // a slapping arm comes towards you: a little thicker at the end, never a thin stick
const limbPic = (kind, a, b, q, phase, big) => { const cv = canvas(); limb(cv, joints(kind, a, b, q, phase, AMOUNT[kind] * (big ? 1.7 : 1)), K, { ...LIMBS[kind], twin: false }); return letters(cv); };

// ---- her own arms: shoulder fixed, upper arm and forearm keep their length and turn (degrees, 90 = down, 180 = out, 270 = up) ----
const ARM = { hip: [118, 55], out: [152, 196], up: [178, 258], high: [212, 272], low: [128, 112], chest: [112, -28], give: [140, 158], rage: [166.3, 230.1] };
export function armCanvas(a, b, q) {
  const cv = canvas();
  if (a === 'hip' && (b === 'hip' || q === 0)) { armsOnHips(cv, false); return cv; } // the drawn arm of the picked look
  const rad = (d) => (d * Math.PI) / 180, u = rad(lerp(ARM[a][0], ARM[b][0], q)), f = rad(lerp(ARM[a][1], ARM[b][1], q));
  const s = [44, 53], e = [s[0] + Math.cos(u) * 5.6, s[1] + Math.sin(u) * 5.6], w = [e[0] + Math.cos(f) * 6, e[1] + Math.sin(f) * 6];
  cv.lay(tube([[...s, 2.1], [...e, 2], [...w, 1.8]], [K.s, K.s, K.s]), K.d);
  // the gold band, just past the elbow, across the forearm
  const m = [e[0] + Math.cos(f) * 2.4, e[1] + Math.sin(f) * 2.4], n = [-Math.sin(f) * 1.5, Math.cos(f) * 1.5], R = (x, y) => [Math.floor(x), Math.floor(y)];
  const band = line([R(m[0] - n[0], m[1] - n[1]), R(m[0] + n[0], m[1] + n[1])], Q.g), ks = [...band.keys()]; band.set(ks[0], Q.G); band.set(ks.at(-1), Q.G); cv.lay(band, null);
  // the hand: closed when it hangs or rests on her, open fingers when it points up or out
  const [hx, hy] = R(w[0], w[1]), open = Math.sin(f) < -0.6 ? ['d.d.d', 'sdsds', 'dsssd'] : Math.cos(f) < -0.6 ? ['.dd', 'dss', '.ds', 'dss', '.dd'] : null;
  if (open) cv.lay(typed(open, { s: K.s, d: K.d }, hx - (open[0].length === 5 ? 2 : 3), hy - (open[0].length === 5 ? 3 : 2)), null);
  return cv;
}
const armPic = (a, b, q) => letters(armCanvas(a, b, q));
// where the palm is (for the water she holds)
export const palm = (a, b, q) => { const rad = (d) => (d * Math.PI) / 180, u = rad(lerp(ARM[a][0], ARM[b][0], q)), f = rad(lerp(ARM[a][1], ARM[b][1], q)); return [44 + Math.cos(u) * 5.6 + Math.cos(f) * 10, 53 + Math.sin(u) * 5.6 + Math.sin(f) * 10]; };

// ---- her long hair: rows slide by whole pixels, more towards the ends; `flare` = both sides drift out as if under water
function hairPic(phase, flare) {
  const cv = canvas(), w = (phase / PHASES) * Math.PI * 2, key = { o: K.o, h: K.h, l: K.l };
  for (const side of [0, 1]) BACK_HAIR.forEach((r, j) => {
    const deep = j / BACK_HAIR.length, wave = Math.round(1.5 * deep * (Math.sin(w - deep * 3) + Math.sin(deep * 3))), out = Math.round(flare * 1.7 * deep * deep * 1.6);
    const row = [...r], dx = side ? wave + out : wave - out;
    if (flare && j > 11 && row.length > 0) row.push('.'); // (nothing: the ends are split)
    row.forEach((q, i) => { if (key[q]) cv.put((side ? W - 1 - (37 + i) : 37 + i) + dx, 46 + j - Math.round(flare * deep * 1.5), key[q]); });
    if (j < 12) for (let k = 0; k <= Math.abs(dx); k++) { const x = side ? 52 + k : 51 - k; if (!cv.has(x, 46 + j)) cv.put(x, 46 + j, K.h); }
  });
  return letters(cv);
}

// ---- faces: she keeps ONE mouth; eyes are plain slits of light, never an iris
const LOOKS = {
  rest: null,
  shut: { 3: 'ssssss', 4: 'skkkss' },
  glare: { 3: 'skkkks', 4: 'swwwws' },
  smile: { 6: 'ssssxs', 7: 'dssssx' },
  sing: { 3: 'ssssss', 4: 'skkkss', 6: 'sssssx', 7: 'dssssn', 8: '.ddssx' },
  shout: { 3: 'skkkks', 4: 'swwwws', 6: 'ssssxx', 7: 'dsssnn', 8: '.dssnn', 9: '..ddxx' },
  hurt: { 3: 'sskkss', 4: 'skssss', 6: 'sssssx', 7: 'dssssn' },
};
const FACES = Object.keys(LOOKS);
const headPic = (look) => { const cv = canvas(); head(cv, true, (g) => { for (const [y, r] of Object.entries(LOOKS[look] || {})) g.lay(typed([r], { ...Q, w: c('f4f2ea'), n: K.o }, 46, 39 + Number(y)), null, true); }); return letters(cv); };

// ---- water in her hands: a bubble that grows, and a splash
const WATER = [[], ['.T.', 'TLT', '.T.'], ['.TT.', 'TLwT', 'TLLT', '.TT.'], ['..TTT..', '.TLLLT.', 'TLwwLLT', 'TLwLLLT', 'TLLLLLT', '.TLLLT.', '..TTT..'], ['..TT...', '.TLLT.T', 'TLwLLT.', 'TLLwLLT', 'TLLLLLT', '.TLLLT.', 'T.TTT..'],
  ['T...L...T', '..L...L..', '....w....', '.L.www.L.', 'T.wwwww.T', '.L.www.L.', '....w....', '..L...L..', 'T...L...T']];
const waterPic = (k) => { const cv = canvas(), r = WATER[k]; if (r.length) cv.lay(typed(r, { T: Q.T, L: Q.L, w: c('f4f2ea') }, 52 - Math.floor(r[0].length / 2), 42 - Math.floor(r.length / 2)), null); return letters(cv); };
// ---- the ink she melts into
const inkPic = (k) => { const cv = canvas(), rx = [0, 16, 28, 38, 45][k]; if (rx) { const m = new Map(); for (let y = 76; y <= 83; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x + 0.5 - 52) / rx, (y + 0.5 - 80) / 4); if (d <= 1) m.set(`${x},${y}`, d > 0.82 ? K.t : d > 0.6 && (x * 3 + y * 5) % 17 < 3 ? K.p : K.r); } cv.lay(m, null); } return letters(cv); };

export function kraken() {
  // a store of pictures per part, filled as the clips ask for them (0 = the picked look)
  const store = (draw, first) => { const ids = new Map([[first, 0]]), pics = [draw(first)]; return { pics, at(id) { if (!ids.has(id)) { const p = draw(id), same = pics.findIndex((q) => q.every((r, y) => r.every((v, x) => v === p[y][x]))); if (same >= 0) ids.set(id, same); else { ids.set(id, pics.length); pics.push(p); } } return ids.get(id); } }; };
  const S = Object.fromEntries(Object.keys(POSES).map((k) => [k, store((id) => { const [a, b, q, ph, big] = id.split('|'); return limbPic(k, a, b, +q, +ph, +big); }, 'rest|rest|0|0|0')]));
  const armS = store((id) => { const [a, b, q] = id.split('|'); return armPic(a, b, +q); }, 'hip|hip|0');
  const hairS = store((id) => hairPic(...id.split('|').map(Number)), '0|0');
  const sashS = store((n) => { const cv = canvas(); hips(cv, true, Number(n)); return letters(cv); }, '0');
  const one = (f) => { const cv = canvas(); f(cv); return letters(cv); };

  // ---- one pose. limbs: { back, side, front, mid } each [pose a, pose b, how far 0..1, wave phase 0..1, big wave] or a pair [left, right];
  // arm: the same for her own arms; hair [phase, flare]; head [angle, y, face]; water [size left, right]; sash
  const norm = (v, steps) => { let [a, b = a, q = 0, ph = 0, big = 0] = v; q = Math.round(q * steps) / steps; if (q === 0) b = a; if (q === 1) { a = b; q = 0; } if (a === b) q = 0; return [a, b, q, ph, big]; };
  const pair = (v) => (Array.isArray(v[0]) ? v : [v, v]);
  const she = ({ Y = 0, y = 0, limbs = {}, arm = ['hip'], hair = [0, 0], head: hd = [0, 0, 'rest'], water = [0, 0], sash = 0, ink = 0 }) => {
    const o = { Y };
    for (const k of Object.keys(POSES)) pair(limbs[k] || ['rest']).forEach((v, i) => {
      const [a, b, q, ph, big] = norm(v, k === 'back' || k === 'front' ? 3 : 4), steps = q || !['rest', 'up'].includes(a) ? 0 : a === 'up' ? 8 : PHASES; // the wave runs only in a held pose
      const p = steps ? (((Math.round(ph * steps) % steps) + steps) % steps) * (PHASES / steps) : 0, sunk = SINK * ((a === 'limp' ? 1 - q : 0) + (b === 'limp' && a !== b ? q : 0)); // (its joints are already that much lower)
      const own = sunk > SINK * 0.9 ? Math.min(0, y - sunk) : k === 'back' || k === 'side' ? y - sunk : Math.min(0, y - sunk + 1); // the front arms stay on the floor
      o[k + 'LR'[i]] = [0, 0, own, S[k].at([a, b, q, p, big && p ? 1 : 0].join('|'))];
    });
    pair(arm).forEach((v, i) => {
      const [a, b, q] = norm(v, 5), side = 'LR'[i], [px, py] = palm(a, b, q), x = px - 52, up = py - 42;
      o['arm' + side] = [0, 0, y, armS.at([a, b, q].join('|'))];
      o['water' + side] = [0, i ? -x : x, y + up, water[i]];
    });
    const hp = ((Math.round(hair[0] * PHASES) % PHASES) + PHASES) % PHASES;
    o.hair = [0, 0, y, hairS.at([hp - (hp % 2), Math.round(hair[1])].join('|'))];
    o.gown = [0, 0, y]; o.plates = [0, 0, y]; o.hips = [0, 0, y, sashS.at(String(Math.round(sash)))];
    o.head = [hd[0] || 0, 0, y + (hd[1] || 0), FACES.indexOf(hd[2] || 'rest')]; o.ink = [0, 0, -Y, ink];
    return o;
  };
  // ---- time helpers: see the top level
  const film = (length, step, f, hitAt) => { const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'linear', she(f((length * i) / n))]) }; };
  const ends = (clip) => { clip.keys[0][2] = she({}); clip.keys.at(-1)[2] = she({}); return clip; };
  // the calm sea in her: each pair of arms waves in its own time, she floats a little
  const calm = (t, ms = 2400) => ({ y: 0.6 * (wave(t, ms, 0.25) - 1), limbs: { back: ['rest', 'rest', 0, t / ms], side: ['rest', 'rest', 0, t / ms + 0], front: ['rest', 'rest', 0, t / (ms * 2)], mid: ['rest', 'rest', 0, t / (ms * 2)] }, hair: [t / (ms * 1), 0], sash: 1.2 * wave(t, ms * 2), head: [0, 0.4 * wave(t, ms, 0.1), 'rest'] });

  const clips = {
    // she floats, blinks, looks down on you, then holds up one hand and plays with a drop of water
    idle: film(9600, 100, (t) => {
      const q = calm(t), blink = (t > 1500 && t < 1650) || (t > 3700 && t < 3850) || (t > 8600 && t < 8750), play = t > 5000 && t < 7600;
      return { ...q, arm: [['hip'], pose(t, [4700, 'hip'], [5200, 'up'], [7300, 'up'], [7800, 'hip'])], water: [0, play ? pick(t, [5300, 1], [5600, 2], [6900, 1], [7150, 0]) : 0],
        head: [go(t, [2200, 0], [2500, -3], [3300, -3], [3600, 0], [5000, 0], [5400, 3], [7000, 3], [7500, 0]), q.head[1], blink ? 'shut' : play && t > 5400 ? 'smile' : 'rest'] };
    }),
    // she glides: her front arms step in turn
    walk: film(960, 60, (t) => {
      const step = (s) => { const q = ((t / 960 + s) % 1) * 2; return ['rest', 'step', q < 1 ? 0.5 - Math.cos(q * Math.PI * 2) / 2 : 0]; };
      return { y: 0.8 * (wave(t, 480, 0.25) - 1), limbs: { back: ['rest', 'rest', 0, t / 960], side: ['rest', 'rest', 0, t / 960], front: [step(0), step(0.5)], mid: [step(0.5), step(0)] }, hair: [t / 960, 0], sash: 1.4 * wave(t, 960), head: [0, 0.5 * wave(t, 480), 'rest'] };
    }),
    // ATTACK: the two tall arms rear up and slap down on both sides
    attack: ends(film(700, 35, (t) => ({ y: go(t, [0, 0], [220, -2], [330, 2], [450, 1.5], [680, 0]), limbs: { back: pose(t, [0, 'rest'], [220, 'up'], [270, 'up'], [345, 'slam'], [440, 'slam'], [670, 'rest']), front: pose(t, [0, 'rest'], [220, 'curl'], [280, 'curl'], [345, 'slam'], [440, 'slam'], [660, 'rest']) },
      arm: pose(t, [0, 'hip'], [200, 'out'], [260, 'out'], [340, 'low'], [450, 'low'], [660, 'hip']), hair: [0, go(t, [0, 0], [200, 1], [330, 0], [400, 1], [600, 0])], head: [0, go(t, [0, 0], [220, -1], [330, 1.5], [640, 0]), pick(t, [0, 'rest'], [90, 'glare'], [290, 'shout'], [470, 'glare'], [620, 'rest'])] }), 340)),
    // second version: she sweeps one hand after the other, all the low arms crack outwards
    attack_2: ends(film(760, 38, (t) => ({ y: go(t, [0, 0], [240, 1.5], [360, -2], [480, -1], [730, 0]), limbs: { side: pose(t, [0, 'rest'], [240, 'curl'], [290, 'curl'], [375, 'slam'], [480, 'slam'], [720, 'rest']), front: pose(t, [0, 'rest'], [230, 'curl'], [290, 'curl'], [380, 'slam'], [500, 'slam'], [720, 'rest']), mid: pose(t, [0, 'rest'], [240, 'curl'], [300, 'curl'], [390, 'slam'], [520, 'slam'], [720, 'rest']), back: pose(t, [0, 'rest'], [240, 'curl'], [290, 'curl'], [390, 'up'], [500, 'up'], [730, 'rest']) },
      arm: pose(t, [0, 'hip'], [230, 'chest'], [290, 'chest'], [375, 'out'], [500, 'out'], [720, 'hip']), hair: [0, go(t, [300, 0], [380, 2], [520, 1], [700, 0])], head: [0, go(t, [0, 0], [240, 1.5], [370, -1], [700, 0]), pick(t, [0, 'rest'], [90, 'glare'], [330, 'shout'], [520, 'glare'], [660, 'rest'])] }), 375)),
    hurt: { length: 280, keys: [[0, 'ease', {}], [70, 'ease', { Y: 1, head: [-6, 0, 1, FACES.indexOf('hurt')], armL: [6, 0, 0], armR: [-6, 0, 0], backL: [-5, 0, 0], backR: [5, 0, 0], sideL: [4, 0, 0], sideR: [-4, 0, 0] }], [280, 'ease', {}]] },
    // her arms gave way under her, her head rolls
    stunned: film(1600, 80, (t) => ({ y: SINK * 0.75 + 0.4 * wave(t, 800), limbs: { back: ['rest', 'limp', 0.75], side: ['rest', 'limp', 0.75], front: ['rest', 'limp', 0.75], mid: ['rest', 'limp', 0.75] }, arm: ['low'], hair: [t / 1600, 0], sash: wave(t, 1600), head: [7 * wave(t, 1600), 1.5 + 0.5 * wave(t, 800), 'hurt'] })),
    // DEATH: she screams, every arm thrashes, then they drop one pair after the other, she sinks and her ink runs out over the floor
    death: film(3000, 60, (t) => {
      const wild = (s) => pose(t, [0, 'rest'], [160 + s, 'up'], [330 + s, 'curl'], [500 + s, 'up'], [670 + s, 'curl'], [840 + s, 'up'], [1000 + s, 'up'], [1450 + s, 'limp']);
      return { y: go(t, [0, 0], [200, -2], [1000, -2.5], [1500, SINK], [2300, SINK], [2800, SINK + 1.5]), limbs: { back: wild(300), side: wild(150), front: pose(t, [0, 'rest'], [200, 'up'], [450, 'slam'], [700, 'up'], [1000, 'up'], [1400, 'limp']), mid: pose(t, [900, 'rest'], [1350, 'limp']) },
        arm: pose(t, [0, 'hip'], [220, 'up'], [600, 'high'], [1050, 'high'], [1500, 'low']), hair: [t < 1500 ? t / 500 : 0, t < 1050 ? 2 : go(t, [1050, 2], [1500, 0])], sash: t < 1200 ? shake(t, 1) : 0, ink: pick(t, [0, 0], [1700, 1], [1950, 2], [2200, 3], [2500, 4]),
        head: [t < 1050 ? shake(t, 2) : go(t, [1050, 0], [1500, -5], [1900, 4], [2500, 9]), go(t, [0, 0], [200, -1], [1050, -1], [1500, 1], [2400, 3]), pick(t, [0, 'hurt'], [150, 'shout'], [1100, 'hurt'], [1900, 'shut'])] };
    }),
    // SPELL 1, a song: hands rise, her hair spreads as if under water...
    windup_spell: film(900, 45, (t) => ({ y: go(t, [0, 0], [420, -2.5]) + (t > 560 ? shake(t, 0.3) : 0), limbs: { back: t < 440 ? pose(t, [0, 'rest'], [420, 'up']) : ['up', 'up', 0, (t - 440) / 900], side: pose(t, [80, 'rest'], [480, 'curl']) }, arm: pose(t, [0, 'hip'], [420, 'up']), hair: [t / 900, go(t, [150, 0], [600, 2])], head: [0, go(t, [0, 0], [420, -1]), pick(t, [0, 'rest'], [140, 'shut'], [620, 'glare'])], water: [0, 0].map(() => pick(t, [0, 0], [360, 1], [560, 2], [740, 3])) })),
    // ...and she lets the song go, arms wide, everything swaying
    release_spell: film(1200, 50, (t) => { const f = t < 780; return { y: go(t, [0, -2.5], [120, 0], [300, -2], [780, -1.5], [1100, 0]), limbs: { back: t < 800 ? ['up', 'up', 0, t / 800] : pose(t, [800, 'up'], [1130, 'rest']), side: pose(t, [0, 'curl'], [130, 'up'], [760, 'up'], [1100, 'rest']), front: pose(t, [0, 'rest'], [140, 'slam'], [760, 'slam'], [1050, 'rest']) }, arm: pose(t, [0, 'up'], [130, 'out'], [800, 'out'], [1120, 'hip']), hair: [t / 600, f ? 2 : go(t, [780, 2], [1100, 0])], sash: f ? 1.5 * wave(t, 400) : 0, head: [f ? 3 * wave(t, 780) : 0, f ? -0.5 : 0, pick(t, [0, 'shout'], [120, 'sing'], [820, 'smile'], [1120, 'rest'])], water: [0, 0].map(() => pick(t, [0, 4], [60, 5], [220, 0])) }; }),
    // SPELL 2, the tide: she gathers the water at her chest, every arm curled in...
    windup_spell_2: film(900, 45, (t) => ({ y: go(t, [0, 0], [400, 2]) + (t > 560 ? shake(t, 0.3) : 0), limbs: { back: pose(t, [0, 'rest'], [400, 'curl']), side: pose(t, [40, 'rest'], [440, 'curl']), front: pose(t, [80, 'rest'], [460, 'curl']), mid: pose(t, [80, 'rest'], [460, 'curl']) }, arm: pose(t, [0, 'hip'], [380, 'chest']), hair: [t / 900, 0], head: [0, go(t, [0, 0], [400, 1.5]), pick(t, [0, 'rest'], [120, 'smile'], [560, 'glare'])] })),
    // ...throws both hands up with it, and brings everything down
    release_spell_2: film(1200, 40, (t) => ({ y: go(t, [0, 2], [180, -3.5], [340, -3.5], [450, 2], [700, 1.5], [1100, 0]), limbs: { back: pose(t, [0, 'curl'], [180, 'up'], [360, 'up'], [450, 'slam'], [720, 'slam'], [1080, 'rest']), side: pose(t, [0, 'curl'], [180, 'up'], [360, 'up'], [460, 'slam'], [740, 'slam'], [1100, 'rest']), front: pose(t, [0, 'curl'], [180, 'up'], [360, 'up'], [470, 'slam'], [760, 'slam'], [1100, 'rest']), mid: pose(t, [0, 'curl'], [180, 'rest'], [380, 'rest'], [470, 'slam'], [760, 'slam'], [1060, 'rest']) },
      arm: pose(t, [0, 'chest'], [180, 'high'], [350, 'high'], [450, 'low'], [720, 'low'], [1080, 'hip']), hair: [0, go(t, [0, 0], [180, 0], [440, 2], [760, 2], [1060, 0])], head: [0, go(t, [0, 1.5], [180, -1.5], [350, -1.5], [450, 1.5], [1000, 0]), pick(t, [0, 'glare'], [120, 'shout'], [700, 'glare'], [860, 'smile'], [1100, 'rest'])], water: [0, 0].map(() => pick(t, [0, 0], [150, 2], [230, 3], [320, 4], [390, 5], [500, 0])) })),
  };
  for (const id of ['release_spell', 'release_spell_2']) clips[id].keys.at(-1)[2] = she({});

  // ---- the parts, back to front
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax, OY + ay], pics.slice(1)), both = (k, st, ax, ay) => ({ [k + 'L']: P(st.pics, ax, ay), [k + 'R']: P(st.pics.map(flip), W - ax, ay) });
  const parts = {
    ink: P([0, 1, 2, 3, 4].map(inkPic), 52, 80), ...both('back', S.back, 46, 66), ...both('side', S.side, 46, 67), hair: P(hairS.pics, 52, 46), gown: P([one(gown)], 52, 60),
    ...both('front', S.front, 47, 67), ...both('mid', S.mid, 49, 68), hips: P(sashS.pics, 52, 62), ...both('arm', armS, 44, 53), plates: P([one(plates)], 52, 52), head: P(FACES.map(headPic), 52, 49),
  };
  const water = WATER.map((_, k) => waterPic(k)); parts.waterL = P(water, 52, 42); parts.waterR = P(water.map(flip), 52, 42);
  const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
  const anims = Object.fromEntries(Object.entries(clips).map(([id, q]) => [id, lean(build(parts, q))]));
  return { id: 'kraken', name: 'The Abyss Kraken', boss: true, note: 'Buttons ending in 2 are second versions. "Spell" is only a gesture for now: her real skills are not planned yet.', height: 55, bodyWidth: 62, parts, anims };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const k = kraken();
  console.log(Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '), '| colours', pal.length);
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/anims.json', import.meta.url), JSON.stringify(k));
}
