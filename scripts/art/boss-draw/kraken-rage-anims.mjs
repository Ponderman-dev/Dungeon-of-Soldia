// THE ABYSS KRAKEN's second phase and her tentacle (user, 2026-12-25): 'Make from normal death animation she transition to enraged version.
// Also make a tentacles rising from the ground animation a new tentacle only sprites. And then som spinning and whipping animations too'.
// Art + animation only, no fight rules. Three characters for the review page:
//   change.json    her normal death, her own arms close round her like a bud, two eyes open in it, it bursts: the enraged form
//   rage-anims.json  the enraged form: all her moves, plus spin (+ _2), whip (+ _2) and rise
//   tentacle.json  ONE tentacle out of the floor: rise, idle, slam, whip, spin, sink
// A SPIN is never a tilted or squeezed picture: her front and her back are wrapped round a column and read off again at each angle,
// and the octopus arms are eight arms on a circle, drawn anew at every step. Usage: node scripts/art/boss-draw/kraken-rage-anims.mjs
import fs from 'node:fs';
import { part, build } from '../anim-kit.mjs';
import { canvas, tube, typed, lerp, curve } from './kit.mjs';
import { c, paint } from './kraken-looks.mjs';
import { limb, SKIRT, face } from './sea-witch-looks.mjs';
import { K, Q, LIMBS, gown, hips } from './kraken-detail.mjs';
import { kraken, armCanvas, palm, bones, turn, go, pick, pose, wave, shake } from './kraken-anims.mjs';
import { LOOKS, ARMS, PLATES, EARS, CROWN } from './kraken-rage.mjs';
import { MANES, WHITE, hairMass, front } from './kraken-rage-hair.mjs';

const OX = -52, OY = -84, W = 104, H = 84, look = LOOKS[0][2], A = look.arms;
// her calm colours -> the enraged ones
const swap = new Map([[K.b, A.b], [K.r, A.r], [K.t, A.t], [K.p, A.p], [K.s, look.skin.s], [K.d, look.skin.d], [K.h, look.hair.b], [K.o, look.hair.r], [K.l, look.hair.t], [Q.P, A.p]]);
const cloth = new Map([...swap, [Q.T, Q.T], [Q.L, Q.L]]);
const layer = (cv, draw, twin = false, map = swap) => { const l = canvas(); draw(l); l.g.forEach((r, y) => r.forEach((q, x) => { if (!q) return; const v = map.get(q) || q; cv.put(x, y, v); if (twin) cv.put(W - 1 - x, y, v); })); };
const flip = (g) => g.map((r) => [...r].reverse());
const palette = () => { const pal = []; return { pal, letters: (cv) => cv.g.map((r) => r.map((q) => { if (!q) return '.'; if (!pal.includes(q)) pal.push(q); return pal.indexOf(q).toString(36); })) }; };
const store = (draw, first) => { const ids = new Map([[first, 0]]), pics = [draw(first)]; return { pics, at(id) { if (!ids.has(id)) { const p = draw(id), same = pics.findIndex((q) => q.every((r, y) => r.every((v, x) => v === p[y][x]))); if (same >= 0) ids.set(id, same); else { ids.set(id, pics.length); pics.push(p); } } return ids.get(id); } }; };
const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
const film = (she) => (length, step, f, hitAt) => { const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'linear', she(f((length * i) / n))]) }; };
const mod = (v, n) => ((v % n) + n) % n;

// ---- skeletons: every pose is a row of joints; a step between two poses turns the joints -----------------------------------
const spread = (pts, n) => { const p = curve(pts, 30); return Array.from({ length: n }, (_, i) => p[Math.round((i / (n - 1)) * (p.length - 1))]); }; // n joints along a drawn arm
const R3 = (l) => l.map((p) => p[2]);
const S = {
  far: { rest: spread(ARMS.far, 7), wind: [[47, 65], [42, 55], [36, 46], [33, 36], [36, 27], [43, 23], [47, 28]], mid: [[47, 65], [41, 57], [33, 50], [25, 42], [19, 32], [23, 23], [31, 22]], roll: [[47, 65], [40, 58], [31, 53], [21, 49], [12, 45], [8, 37], [14, 32]],
    crack: [[47, 65], [39, 58], [30, 55], [22, 58], [15, 63], [8, 64], [4, 59]], floor: [[47, 65], [39, 61], [31, 62], [23, 69], [16, 77], [9, 79], [4.5, 74]], droop: [[47, 65], [39, 60], [31, 63], [23, 68], [16, 74], [12, 78], [15, 81]], up: [[47, 65], [42, 57], [37, 49], [33, 41], [32, 33], [34, 26], [39, 22]], limp: [[47, 71], [40, 68], [34, 70], [28, 75], [22, 79], [16, 81], [10, 81.5]], curl: [[47, 65], [42, 59], [38, 52], [36, 44], [39, 37], [44, 34], [47, 37]] },
  back: { rest: ARMS.back, up: [[46, 66], [37, 62], [30, 55], [25, 47], [27, 39]], curl: [[46, 66], [39, 62], [34, 55], [36, 48], [41, 46]], slam: [[46, 66], [37, 63], [28, 64], [22, 70], [17, 77]], limp: [[46, 72], [38, 73], [31, 76], [25, 79], [20, 81.5]] },
  side: { rest: ARMS.side, up: [[46, 67], [37, 68], [28, 64], [21, 57], [19, 49]], curl: [[46, 67], [39, 71], [32, 70], [30, 63], [34, 58]], slam: [[46, 67], [38, 71], [29, 75], [21, 79], [14, 81.5]], limp: [[46, 73], [38, 76], [31, 79], [24, 81], [18, 81.5]] },
  front: { rest: SKIRT.front, up: [[47, 67], [41, 73], [33, 74], [26, 70], [23, 65]], curl: [[47, 67], [43, 74.5], [37, 78], [32, 75.5], [34, 71.5]], slam: [[47, 67], [42, 75], [35, 80], [28, 81], [22, 81.5]], step: [[47, 67], [41, 74], [33, 78], [26, 78], [22, 74]], limp: [[47, 73], [42, 78], [35, 80.5], [28, 81], [23, 81.5]] },
  mid: { rest: SKIRT.mid, up: [[49.5, 68], [47, 75], [42, 78], [38, 75]], curl: [[49.5, 68], [48.5, 75], [46, 79], [42.5, 79.5]], slam: [[49.5, 68], [47, 75], [42, 80], [36, 81.5]], step: [[49.5, 68], [47, 75], [42, 79], [36, 79]], limp: [[49.5, 74], [48, 78], [43, 81], [37, 81.5]] },
};
const LASHES = ['wind', 'mid', 'roll', 'crack', 'floor', 'droop'], SINK = 6; // the lash pictures are a part of their own (at most 41 pictures per part)
const bend = (P, a, b, q, phase, amount, radii) => {
  const X = P[a], Y = P[b], ba = bones(X), bb = bones(Y), pts = [[lerp(X[0][0], Y[0][0], q), lerp(X[0][1], Y[0][1], q)]];
  ba.forEach(([an, len], i) => { const w = phase * Math.PI * 2, sway = amount * ((i + 0.5) / ba.length) * (Math.sin(w - i * 0.9) + Math.sin(i * 0.9)), g = turn(an, bb[i][0], q) + sway, L = lerp(len, bb[i][1], q), [x, y] = pts[i]; pts.push([x + Math.cos(g) * L, y + Math.sin(g) * L]); });
  return pts.map(([x, y], i) => [x, y, radii[i]]);
};
const THICK = [4.4, 4.4, 4.2, 3.8, 3.2, 2.5, 1.7]; // the tall arm while it lashes: closer to you, so thicker
const ground = (pts) => pts.map(([x, y, r]) => [x, Math.min(y, 83.6 - r), r]);
const SWAY = { far: 0.2, back: 0.27, side: 0.28, front: 0.12, mid: 0.08 }, PH = 8;
const LIMB = { far: { cups: 4 }, back: { ...LIMBS.back, rings: [] }, side: { ...LIMBS.side, rings: [] }, front: LIMBS.front, mid: LIMBS.mid };

// ---- the spin ---------------------------------------------------------------------------------------------------------------
const TURN = 12; // pictures of her in one turn
// eight arms on a circle. h: 0 = gathered under her, 1 = thrown wide over the floor, 2 = lifted; near = the half in front of her
const RING = [{ q: [4, 8, 13, 18, 22], y: [66, 72, 77, 80, 79] }, { q: [5, 14, 22, 28, 31], y: [65, 65, 68, 71, 70] }, { q: [5, 13, 21, 27, 31], y: [65, 61, 57, 53, 48] }];
function ring(cv, h, angle, near) {
  const i0 = Math.min(1, Math.floor(h)), f = h - i0, a = RING[i0], b = RING[i0 + 1], list = [];
  for (let k = 0; k < 8; k++) {
    const pts = [4.2, 4, 3.4, 2.5, 1.5].map((r, i) => { const t = angle + (k * Math.PI) / 4 - i * 0.2, q = lerp(a.q[i], b.q[i], f), deep = Math.cos(t); return [52 + q * Math.sin(t), lerp(a.y[i], b.y[i], f) + q * 0.3 * deep, r * (1 + 0.08 * deep), deep]; }); // the tips trail behind
    list.push([pts[2][3], pts]);
  }
  for (const [deep, pts] of list.sort((m, n) => m[0] - n[0])) if (deep >= 0 === near) limb(cv, ground(pts), A, { cups: 4, twin: false, side: -1 });
}
// strokes of wind round her, the same at every third of a turn
function wind(cv, k, h) { const m = new Map(); for (let a = 0; a < 360; a += 1.2) { const u = mod(a + k * 40, 120); if (u > 58) continue; const t = (a * Math.PI) / 180, x = 52 + 30.5 * Math.sin(t), y = (h ? 66 : 77) + 5 * Math.cos(t); if (Math.cos(t) > -0.15) m.set(`${Math.floor(x)},${Math.floor(y)}`, u > 40 ? c('f4f2ea') : u > 16 ? A.p : A.t); } cv.lay(m, null); }

// ---- her own arms close round her like a flower bud: they grow out of the ink, two eyes in the gap, light between them, the burst
function ink(cv, k) { const rx = [0, 31, 31, 24, 14][k]; if (!rx) return; const m = new Map(); for (let y = 76; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x + 0.5 - 52) / rx, (y + 0.5 - 80) / 4); if (d <= 1) m.set(`${x},${y}`, d > 0.84 ? A.t : A.r); } cv.lay(m, null); }
const BUD = { outer: [[44, 82, 7], [27, 74, 7.6], [21, 58, 7.4], [25, 42, 6.4], [38, 30, 4.8], [51, 23, 2.4]], inner: [[49, 83, 7], [38, 74, 7.6], [34, 58, 7.4], [36, 43, 6.4], [44, 32, 4.8], [52, 27, 2.6]] };
const BUD_OPEN = { outer: [[44, 82, 6], [29, 78, 6], [16, 69, 5.2], [8, 55, 4.2], [7, 42, 3], [13, 34, 1.7]], inner: [[48, 82, 5], [36, 74, 5], [24, 60, 4.6], [18, 43, 3.8], [21, 28, 2.8], [30, 22, 1.6]] };
const partOf = (pts, f) => { const q = curve(pts, 20).slice(0, Math.max(8, Math.round(f * (pts.length - 1) * 21))), n = 6; return Array.from({ length: n }, (_, i) => { const [x, y, w] = q[Math.round((i / (n - 1)) * (q.length - 1))]; return [x, y, f < 1 ? w * (1 - 0.75 * (i / (n - 1)) ** 2) : w]; }); };
const mound = (cv, rx, top) => { const m = new Map(); for (let y = top; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot((x + 0.5 - 52) / rx, (y + 0.5 - 84) / (84 - top)) <= 1) m.set(`${x},${y}`, A.r); cv.lay(m, A.b); };
function drop(cv, k, grown = 1) { // k 1 = growing (`grown` 0..1), 4 closed, 5 eyes, 6 light, 7 / 8 the burst
  if (!k) return;
  const o = { cups: 5, side: -1 };
  if (k === 7) { limb(cv, BUD_OPEN.outer, A, o); return; }
  if (k === 8) { for (const [x, y, w] of [[8, 38, 2.4], [16, 26, 2], [28, 19, 1.7], [42, 15, 1.5], [6, 56, 2]]) cv.lay(tube([[x, y, w], [x, y + 1.4, w * 0.9]], [A.b, A.b, A.b]), A.r, true); return; }
  const f = k === 1 ? grown : 1;
  if (k >= 4) { const m = new Map(); for (let y = 28; y < 80; y++) for (let x = 34; x < 70; x++) m.set(`${x},${y}`, A.r); cv.lay(m, null); } // the dark inside
  if (k < 5) mound(cv, k === 4 ? 40 : 30 + 16 * f, k === 4 ? 75 : Math.round(79 - 7 * f));
  limb(cv, partOf(BUD.outer, f), A, o); limb(cv, partOf(BUD.inner, f), A, o);
  if (k === 4 || (k === 1 && f > 0.6)) mound(cv, k === 4 ? 38 : 44, k === 4 ? 78 : 77);
  if (k >= 5) { // the gap in front of her face opens a little: her eyes, right where they will be
    const m = new Map(); for (let y = 36; y < 51; y++) for (let x = 41; x < 63; x++) if (Math.hypot((x + 0.5 - 52) / 10.6, (y + 0.5 - 43.5) / 6.4) <= 1) m.set(`${x},${y}`, A.r); cv.lay(m, k === 6 ? A.p : null);
    paint(cv, ['e.....', 'eeee..', '..eee.'], { e: look.eye }, 46, 42); paint(cv, ['f..', '.ff'], { f: look.trail }, 44, 41);
  }
  if (k === 6) { // light breaks out along every seam
    const g = cv.g.map((q) => [...q]), seam = (x, y) => g[y]?.[x] === A.r && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => g[y + j]?.[x + i]) && Math.hypot((x - 52) / 11, (y - 43.5) / 7) > 1;
    for (let y = 26; y < 82; y++) for (let x = 0; x < W; x++) if (seam(x, y)) cv.put(x, y, seam(x - 1, y) && seam(x + 1, y) && seam(x - 2, y) && seam(x + 2, y) ? A.t : A.p);
  }
}
const snap = (cv, k, x, y) => { const r = [[], ['..w..', '.pwp.', 'wwwww', '.pwp.', '..w..'], ['p...w...p', '.p..w..p.', '..p.w.p..', '...www...', 'wwwwwwwww', '...www...', '..p.w.p..', '.p..w..p.', 'p...w...p'], ['p..p..p', '.......', 'p.....p', '.......', 'p..p..p']][k]; if (r.length) cv.lay(typed(r, { w: c('f4f2ea'), p: A.p }, x - Math.floor(r[0].length / 2), y - Math.floor(r.length / 2)), null); };

const RISE_BURST = 4700; // when the bud bursts
// ================================================ the enraged form ===========================================================
function headOf(cv, id, crown = true) {
  layer(cv, (l) => face(l, { ...K, k: K.s, e: K.s, x: K.s }));
  const closed = id === 'shut' || id === 'sing', open = id === 'shout' || id === 'sing' || id === 'hurt';
  if (id === 'hurt') { paint(cv, ['..kk..', '.k..kk'], { k: K.k }, 46, 41); paint(cv, ['..eee.'], { e: look.eye }, 46, 43); } // one brow up, the light in her eyes low
  else if (closed) paint(cv, ['kk....', '.kkkk.'], { k: K.k }, 46, 42);
  else { paint(cv, ['kk....', '.kkk..', '...kk.'], { k: K.k }, 46, 41); paint(cv, id === 'glare' || id === 'shout' ? ['e.....', 'eeee..', '.eeee.'] : ['e.....', 'eeee..', '..eee.'], { e: id === 'glare' ? c('f4f2ea') : look.eye }, 46, 42); }
  front(cv); if (!closed && id !== 'hurt') paint(cv, ['f..', '.ff'], { f: look.trail }, 44, 41);
  layer(cv, (l) => paint(l, EARS, Q, 38, 41));
  paint(cv, id === 'shout' ? ['.x', 'xn', 'xn', '.x'] : open ? ['.x', 'xn', '.x'] : id === 'smile' ? ['x.', '.x'] : ['x'], { x: K.x, n: K.o }, open || id === 'smile' ? 50 : 51, open || id === 'smile' ? 45 : 46);
  if (crown) layer(cv, (l) => paint(l, CROWN, Q, 41, 24));
}
// her hair: the locks sway; `flare` lifts them out to the sides
const maneAt = (phase, flare) => MANES.small.map((l, n) => l.map(([x, y, r], i) => { const deep = i / 5, w = phase * Math.PI * 2; return [x + 1.3 * deep * (Math.sin(w - i * 0.8 - n) + Math.sin(i * 0.8 + n)) - flare * 3.2 * deep, y - flare * (n ? 3 : 4) * deep * deep, r]; }));
const mane = (cv, phase = 0, flare = 0) => hairMass(cv, maneAt(phase, flare), WHITE, 10);
const EDGE = c('2f6474');
function armOf(cv, a, b, q) {
  const l = armCanvas(a, b, q); // her own arm in the enraged colours, with the dark edge that lifts it off the white hair
  l.g.forEach((r, y) => r.forEach((v, x) => { if (v) for (const [i, j] of [[1, 0], [-1, 0], [0, -1]]) if (!l.g[y + j]?.[x + i]) cv.put(x + i, y + j, EDGE); }));
  l.g.forEach((r, y) => r.forEach((v, x) => { if (v) cv.put(x, y, swap.get(v) || v); }));
}
// she herself, seen from any side (arms crossed on her chest)
const FRONT_VIEW = (() => { const cv = canvas(); mane(cv, 0, 1); layer(cv, gown); layer(cv, (l) => hips(l, true), false, cloth); const a = canvas(); armOf(a, 'chest', 'chest', 0); a.g.forEach((r, y) => r.forEach((v, x) => { if (v) { cv.put(x, y, v); cv.put(W - 1 - x, y, v); } })); layer(cv, (l) => paint(l, PLATES, Q, 41, 48)); headOf(cv, 'glare', false); return cv.g; })();
const BACK_VIEW = (() => { const cv = canvas(); layer(cv, gown); layer(cv, (l) => hips(l, false), false, cloth); layer(cv, (l) => paint(l, PLATES, Q, 41, 48));
  hairMass(cv, [...maneAt(0, 1), [[48, 38, 6], [46, 46, 6], [46, 54, 5], [47, 61, 3.6], [46, 65, 2.2]], [[51, 37, 5], [51, 46, 5], [50, 56, 4.4], [51, 64, 2.6]]], WHITE, 11); return cv.g; })();
const rim = new Map([[WHITE.b, WHITE.r], [WHITE.m, WHITE.r], [WHITE.d, WHITE.r], [look.skin.s, look.skin.d], [A.b, A.r], [A.t, A.r]]);
const HAIR = [WHITE.b, WHITE.m, WHITE.d, WHITE.r];
function twirl(cv, k) {
  const th = (k / TURN) * Math.PI * 2, out = canvas();
  for (let y = 0; y < 67; y++) {
    const half = Math.max(...[FRONT_VIEW, BACK_VIEW].map((g) => { const i = g[y].findIndex(Boolean); return i < 0 ? 0 : 52 - i; })); if (half <= 0) continue;
    for (let x = 52 - half; x < 52 + half; x++) { const p = Math.asin((x + 0.5 - 52) / half) - th, g = Math.cos(p) >= -1e-9 ? FRONT_VIEW : BACK_VIEW, s = Math.cos(p) >= -1e-9 ? Math.sin(p) : -Math.sin(p); let v = g[y][Math.floor(52 + s * (half - (k && half > 6 ? 2.5 : 0.001)))];
      if (k && Math.abs(s) > 0.72 && HAIR.includes(v)) { const n = mod(Math.floor(p / 0.21 + (y > 48 ? 0.5 : 0)), 5); v = n === 0 ? WHITE.m : n === 2 && y > 42 ? WHITE.m : WHITE.b; } // the sides have no picture of their own: plain strands that turn with her
      out.put(x, y, v); }
  }
  if (k) { layer(out, (l) => paint(l, ['.......ooooo', '.....ohhhhhh'], { o: K.o, h: K.h }, 40, 32)); }
  if (k) out.g.forEach((r, y) => r.forEach((v, x) => { if (v && (!r[x - 1] || !r[x + 1]) && rim.has(v)) cv.put(x, y, rim.get(v)); else if (v) cv.put(x, y, v); })); else out.g.forEach((r, y) => r.forEach((v, x) => cv.put(x, y, v)));
  layer(cv, (l) => paint(l, CROWN, Q, 41, 24));
}

// her end: the whole of her, limp, sinks into her own ink a step at a time (the crown is a part of its own and stays)
const MELT = (() => { const cv = canvas(), low = (draw) => { const l = canvas(); draw(l); l.g.forEach((q, y) => q.forEach((v, x) => { if (v) cv.put(x, y + SINK, v); })); }, arms = (k) => limb(cv, ground(S[k].limp.map(([x, y], i) => [x, y, R3(S[k].rest)[i]])), A, LIMB[k]);
  arms('far'); arms('back'); arms('side'); low((l) => mane(l)); low((l) => layer(l, gown)); arms('front'); arms('mid'); low((l) => layer(l, (m) => hips(m, true), false, cloth));
  low((l) => { const a = canvas(); armOf(a, 'low', 'low', 0); a.g.forEach((q, y) => q.forEach((v, x) => { if (v) { l.put(x, y, v); l.put(W - 1 - x, y, v); } })); }); low((l) => layer(l, (m) => paint(m, PLATES, Q, 41, 48))); low((l) => headOf(l, 'shut', false)); return cv.g; })();
const melt = (cv, n) => MELT.forEach((q, y) => q.forEach((v, x) => { if (v && y + n <= 82 - Math.min(2, n / 4)) cv.put(x, y + n, v); }));
// ink she holds in her hands, with light in it; 4, 5 = it bursts
const ORB = [[], ['.t.', 'tpt', '.t.'], ['.tt.', 'tbpt', 'tppt', '.tt.'], ['..ttt..', '.tbbbt.', 'tbbpbbt', 'tbpwpbt', 'tbbpbbt', '.tbbbt.', '..ttt..'], ['t..t..t', '.pbbbp.', '.bpwpb.', 'tbwwwbt', '.bpwpb.', '.pbbbp.', 't..t..t'], ['t...p...t', '..b...b..', '....w....', '.b.www.b.', 'p.wwwww.p', '.b.www.b.', '....w....', '..b...b..', 't...p...t']];
const orb = (cv, k) => { const g = ORB[k]; if (g.length) cv.lay(typed(g, { t: A.t, b: A.b, p: A.p, w: c('f4f2ea') }, 52 - Math.floor(g[0].length / 2), 42 - Math.floor(g.length / 2)), null); };

function enraged() {
  const { pal, letters } = palette(), pic = (f) => (id) => { const cv = canvas(); f(cv, ...String(id).split('|').map((v) => (v !== '' && !Number.isNaN(+v) ? +v : v))); return letters(cv); };
  const OFF = 'off', or = (f) => (cv, ...v) => { if (v[0] !== OFF) f(cv, ...v); };
  const kinds = Object.keys(S), REST = 'rest|rest|0|0';
  const limbS = Object.fromEntries(kinds.map((k) => [k, store(pic(or((cv, a, b, q, ph) => { const rest = S[k].rest; limb(cv, a === 'rest' && !q && !ph ? (k === 'far' ? ARMS.far : rest) : ground(bend(S[k], a, b, q, ph / PH, SWAY[k], R3(rest))), A, { ...LIMB[k], twin: false }); })), REST)]));
  const lashS = store(pic(or((cv, a, b, q) => limb(cv, ground(bend(S.far, a, b, q, 0, 0, THICK.map((w, i) => lerp(w, S.far.rest[i][2], (a === 'rest' ? 1 - q : 0) + (b === 'rest' ? q : 0))))), A, { ...LIMB.far, twin: false }))), OFF);
  const st = { hair: store(pic(or(mane)), '0|0'), arm: store(pic(or(armOf)), 'rage|rage|0'), gown: store(pic(or((cv) => layer(cv, gown))), '0'), hips: store(pic(or((cv, n) => layer(cv, (l) => hips(l, true, n), false, cloth))), '0'), plates: store(pic(or((cv) => layer(cv, (l) => paint(l, PLATES, Q, 41, 48)))), '0'), head: store(pic(or(headOf)), 'rest') };
  const half = (f, left) => (cv, ...v) => { const l = canvas(); f(l, ...v); l.g.forEach((r, y) => r.forEach((q, x) => { if (q && x < 52 === left) cv.put(x, y, q); })); };
  const ringS = {}; for (const [n, near] of [['ringBack', false], ['ringFront', true]]) for (const s of ['L', 'R']) ringS[n + s] = store(pic(or(half((cv, h, a) => ring(cv, h, (a * Math.PI) / 12, near), s === 'L'))), OFF);
  const twirlS = store(pic(or(twirl)), OFF), windS = store(pic(or(wind)), OFF), inkS = store(pic(ink), '0'), dropS = store(pic(drop), '0'), orbS = store(pic(orb), '0'), meltS = store(pic(or(melt)), OFF), crownS = store(pic(or((cv) => layer(cv, (l) => paint(l, CROWN, Q, 41, 24)))), OFF), snapS = store(pic(or((cv, k, low) => snap(cv, k, 5, low ? 74 : 59))), '0|0');
  // one pose. spin: null, or { h: height of the ring 0..2, step: 15 degrees each }: then she is drawn by `twirl` + `ring` alone
  const pair = (v) => (Array.isArray(v[0]) ? v : [v, v]);
  const she = ({ Y = 0, y = 0, limbs = {}, arm = ['rage'], hair = [0, 0], head: hd = [0, 0, 'rest'], sash = 0, spin = null, ink: ik = 0, drop: dr = 0, dx = 0, snaps = [0, 0], low = 0, hide = false, orbs = [0, 0], melted = null }) => {
    const o = { Y }, off = !!spin || hide || melted !== null;
    for (const k of kinds) pair(limbs[k] || ['rest']).forEach((v, i) => {
      let [a, b = a, q = 0, ph = 0] = v; const steps = k === 'far' ? 4 : 3; q = Math.round(q * steps) / steps; if (q === 1) { a = b; q = 0; } if (!q) b = a;
      ph = q || !['rest', 'up'].includes(a) ? 0 : mod(Math.round(ph * PH), PH);
      const lash = k === 'far' && (LASHES.includes(a) || LASHES.includes(b)), sunk = SINK * ((a === 'limp' ? 1 - q : 0) + (b === 'limp' && a !== b ? q : 0)); // (a limp arm's joints are already that much lower)
      const own = k === 'front' || k === 'mid' || sunk > SINK * 0.9 ? Math.min(0, y - sunk) : y - sunk;
      o[k + 'LR'[i]] = [0, 0, own, limbS[k].at(off || lash ? OFF : [a, b, q, ph].join('|'))];
      if (k === 'far') o['lash' + 'LR'[i]] = [0, 0, own, lashS.at(lash && !off ? [a, b, q].join('|') : OFF)];
    });
    pair(arm).forEach((v, i) => { let [a, b = a, q = 0] = v; q = Math.round(q * 4) / 4; if (q === 1) { a = b; q = 0; } if (!q) b = a; const [px, py] = palm(a, b, q); o['orb' + 'LR'[i]] = [0, i ? 52 - px : px - 52, y + py - 42, orbS.at(String(orbs[i]))]; o['arm' + 'LR'[i]] = [0, 0, y, st.arm.at(off ? OFF : [a, b, q].join('|'))]; });
    const fl = Math.round(hair[1] * 2) / 2, hp = mod(Math.round(hair[0] * PH), PH); o.hair = [0, 0, y, st.hair.at(off ? OFF : [(fl ? hp - (hp % 2) : hp) / PH, fl].join('|'))];
    o.melt = [0, 0, 0, meltS.at(melted === null ? OFF : String(Math.round(melted / 5) * 5))]; o.crown = [0, 0, Math.min(47, SINK + (melted || 0)), crownS.at(melted === null ? OFF : '0')];
    for (const n of ['gown', 'plates']) o[n] = [0, 0, y, st[n].at(off ? OFF : '0')];
    o.hips = [0, 0, y, st.hips.at(off ? OFF : String(Math.round(sash)))]; o.head = [hd[0] || 0, 0, y + (hd[1] || 0), st.head.at(off ? OFF : hd[2] || 'rest')];
    const k = spin ? mod(spin.step, 24) : 0, h = spin ? Math.round(spin.h * 4) / 4 : 0;
    for (const n of Object.keys(ringS)) o[n] = [0, 0, y, ringS[n].at(spin ? `${h}|${k % 3}` : OFF)];
    o.twirl = [0, 0, y, twirlS.at(spin ? String(Math.floor(k / 2)) : OFF)]; o.wind = [0, 0, y * 0.5, windS.at(spin && spin.h > 0.6 ? `${k % 3}|${h > 1.5 ? 1 : 0}` : OFF)];
    o.ink = [0, 0, -Y, inkS.at(String(ik))]; o.drop = [0, dx, -Y, dropS.at(String(dr))]; snaps.forEach((n, i) => { o['snap' + 'LR'[i]] = [0, 0, 0, snapS.at(`${n}|${n ? low : 0}`)]; });
    return o;
  };
  const F = film(she), ends = (clip) => { clip.keys[0][2] = she({}); clip.keys.at(-1)[2] = she({}); return clip; };
  // she never holds still: every arm waves, the hair drifts
  const boil = (t, ms = 1600) => ({ y: 0.7 * (wave(t, ms, 0.25) - 1), limbs: Object.fromEntries(kinds.map((k) => [k, ['rest', 'rest', 0, t / (k === 'front' || k === 'mid' ? ms * 2 : ms)]])), hair: [t / ms, 0], sash: 1.4 * wave(t, ms * 2), head: [0, 0.5 * wave(t, ms, 0.1), 'rest'] });
  const step = (t, t0) => Math.floor((t - t0) / 30 + 0.01); // 15 degrees every 30 ms
  // one lash: the arm coils up, the bend runs along it, the tip cracks last
  const LASH = (t0, end = 'crack') => [[t0, 'rest'], [t0 + 240, 'wind'], [t0 + 330, 'wind'], [t0 + 400, 'mid'], [t0 + 450, 'roll'], [t0 + 500, end], [t0 + 600, end], [t0 + 740, 'droop'], [t0 + 980, 'rest']];
  const star = (t, at) => pick(t, [0, 0], [at, 1], [at + 40, 2], [at + 90, 3], [at + 150, 0]);
  const clips = {
    idle: F(6400, 100, (t) => { const q = boil(t), glare = t > 3300 && t < 4900; return { ...q, arm: pose(t, [3000, 'rage'], [3400, 'high'], [4700, 'high'], [5200, 'rage']), hair: [t / 1600, glare ? 1 : 0], head: [go(t, [900, 0], [1200, -3], [2000, -3], [2400, 0]), q.head[1], (t > 2500 && t < 2650) || (t > 5700 && t < 5850) ? 'shut' : glare ? 'glare' : 'rest'] }; }),
    // SPIN: she pulls everything in, whirls round twice with her arms thrown wide, and stops with a slap on both sides
    spin: ends(F(2040, 30, (t) => {
      if (t >= 300 && t < 1500) return { y: go(t, [300, 1.5], [500, -2], [1300, -2], [1500, 0]), spin: { h: go(t, [300, 0], [560, 1], [1290, 1], [1490, 0.25]), step: step(t, 300) } };
      return t < 300 ? { y: go(t, [0, 0], [280, 1.5]), arm: pose(t, [0, 'rage'], [260, 'chest']), limbs: { far: pose(t, [0, 'rest'], [260, 'up']), back: pose(t, [0, 'rest'], [260, 'curl']), side: pose(t, [0, 'rest'], [260, 'curl']), front: pose(t, [0, 'rest'], [260, 'curl']), mid: pose(t, [0, 'rest'], [260, 'curl']) }, hair: [0, go(t, [120, 0], [280, 1])], head: [0, go(t, [0, 0], [280, 1.5]), t > 80 ? 'glare' : 'rest'] }
        : { y: go(t, [1500, 0], [1600, 1.5], [1960, 0]), arm: pose(t, [1500, 'chest'], [1590, 'out'], [1720, 'out'], [1980, 'rage']), limbs: { far: pose(t, [1500, 'up'], [1980, 'rest']), back: pose(t, [1500, 'curl'], [1590, 'slam'], [1700, 'slam'], [1980, 'rest']), side: pose(t, [1500, 'curl'], [1590, 'slam'], [1700, 'slam'], [1980, 'rest']), front: pose(t, [1500, 'curl'], [1590, 'slam'], [1700, 'slam'], [1980, 'rest']), mid: pose(t, [1500, 'curl'], [1590, 'slam'], [1700, 'slam'], [1980, 'rest']) }, hair: [0, go(t, [1500, 1.5], [1620, 2], [1960, 0])], head: [0, go(t, [1500, 0], [1600, 1], [1960, 0]), t < 1760 ? 'shout' : 'rest'] };
    }, 700)),
    // second version: she screws herself up into the air, the arms fold up round her, and comes down wide
    spin_2: ends(F(2520, 30, (t) => {
      if (t >= 300 && t < 1920) return { Y: go(t, [330, 0], [1000, -9], [1500, -9], [1680, 0]), y: 0, spin: { h: go(t, [300, 0], [700, 1.25], [1050, 2], [1500, 2], [1690, 1], [1910, 0.25]), step: step(t, 300) }, ink: pick(t, [0, 0], [1680, 4], [1740, 3], [1800, 0]) };
      return t < 300 ? { y: go(t, [0, 0], [280, 3]), arm: pose(t, [0, 'rage'], [260, 'chest']), limbs: { far: pose(t, [0, 'rest'], [260, 'up']), back: pose(t, [0, 'rest'], [260, 'curl']), side: pose(t, [0, 'rest'], [260, 'curl']), front: pose(t, [0, 'rest'], [260, 'curl']), mid: pose(t, [0, 'rest'], [260, 'curl']) }, hair: [0, go(t, [120, 0], [280, 1])], head: [0, go(t, [0, 0], [280, 2]), 'shut'] }
        : { y: go(t, [1920, 0], [2060, 1], [2440, 0]), arm: pose(t, [1920, 'chest'], [2030, 'high'], [2200, 'high'], [2460, 'rage']), limbs: { far: pose(t, [1920, 'up'], [2460, 'rest']), back: pose(t, [1920, 'curl'], [2030, 'up'], [2200, 'up'], [2460, 'rest']), side: pose(t, [1920, 'curl'], [2030, 'up'], [2200, 'up'], [2460, 'rest']), front: pose(t, [1920, 'curl'], [2460, 'rest']), mid: pose(t, [1920, 'curl'], [2460, 'rest']) }, hair: [0, go(t, [1920, 1.5], [2040, 2], [2440, 0])], head: [0, 0, t < 2240 ? 'shout' : 'rest'] };
    }, 1690)),
    // WHIP: the tall left arm lashes out, then the right one
    whip: ends(F(1440, 30, (t) => { const q = boil(t); return { ...q, y: go(t, [0, 0], [240, 1], [480, -1.5], [700, 0.5], [900, -1.5], [1400, 0]), limbs: { ...q.limbs, far: [pose(t, ...LASH(0)), pose(t, ...LASH(420))] }, arm: [pose(t, [0, 'rage'], [240, 'high'], [340, 'high'], [480, 'out'], [640, 'out'], [1000, 'rage']), pose(t, [420, 'rage'], [660, 'high'], [760, 'high'], [900, 'out'], [1060, 'out'], [1400, 'rage'])],
      hair: [t / 720, go(t, [300, 0], [500, 1], [1000, 1], [1350, 0])], head: [go(t, [0, 0], [300, 4], [480, -5], [700, -3], [900, 5], [1080, 4], [1400, 0]), 0, pick(t, [0, 'rest'], [90, 'glare'], [430, 'shout'], [620, 'glare'], [850, 'shout'], [1060, 'glare'], [1330, 'rest'])], snaps: [star(t, 490), star(t, 910)] }; }, 500)),
    // second version: both together, a crack to the sides and at once another one along the floor
    whip_2: ends(F(1680, 30, (t) => { const q = boil(t); const L = pose(t, ...LASH(0).slice(0, 7), [780, 'wind'], [860, 'wind'], [930, 'mid'], [980, 'roll'], [1030, 'floor'], [1200, 'floor'], [1600, 'rest']); return { ...q, y: go(t, [0, 0], [280, -1.5], [500, 1.5], [800, -2.5], [1030, 2], [1600, 0]), limbs: { ...q.limbs, far: L, side: pose(t, [600, 'rest'], [800, 'up'], [950, 'up'], [1030, 'slam'], [1200, 'slam'], [1600, 'rest']) },
      arm: pose(t, [0, 'rage'], [240, 'high'], [380, 'high'], [500, 'out'], [600, 'out'], [780, 'high'], [920, 'high'], [1030, 'low'], [1200, 'low'], [1600, 'rage']), hair: [t / 840, go(t, [350, 0], [500, 1.5], [780, 0.5], [1030, 2], [1500, 0])], head: [0, go(t, [0, 0], [280, -1], [500, 1], [800, -1], [1030, 1.5], [1600, 0]), pick(t, [0, 'rest'], [90, 'glare'], [430, 'shout'], [640, 'glare'], [960, 'shout'], [1240, 'glare'], [1560, 'rest'])], snaps: [0, 1].map(() => Math.max(star(t, 490), star(t, 1020))), low: t > 800 ? 1 : 0 }; }, 500)),
    // RISE: the bud (change.json plays it straight after her normal death; user: 'the transition prolly can be longer'). It closes slowly,
    // stays dark and still, two eyes open, blink, look up; the light beats like a heart, faster and faster; the burst; a long roar.
    rise: F(6600, 40, (t) => {
      const B = RISE_BURST, open = t >= B, grow = go(t, [120, 0.12], [1250, 1]), dr = t < 120 ? 0 : t < 1250 ? `1|${Math.round(grow * 11) / 11}` : pick(t, [1250, 4], [2150, 5], [2420, 4], [2560, 5], [3300, 6], [3420, 5], [3820, 6], [3940, 5], [4200, 6], [4290, 5], [4420, 6], [4490, 5], [4560, 6], [B, 7], [B + 120, 8], [B + 260, 0]);
      const lit = [3300, 3820, 4200, 4420].some((x) => t >= x && t < x + 160), beat = open || t < 1250 ? 0 : t > 4560 ? shake(t, 1.5) : lit ? shake(t, 1) : 0, R = B + 1150; // R: the roar ends
      const burst = (s, to) => pose(t, [B, 'curl'], [B + 130 + s, to], [R + s, to], [6500, 'rest']), held = (v) => (v.length === 1 && v[0] === 'up' ? ['up', 'up', 0, (t - B) / 600] : v);
      return { hide: !open, drop: dr, dx: beat, ink: pick(t, [0, 2], [B, 1], [R, 3], [R + 250, 4], [R + 450, 0]), y: go(t, [B, 5], [B + 170, -3.5], [R, -3], [6450, 0]) + (open && t > B + 170 && t < R ? shake(t, 0.5) : 0),
        limbs: { far: pose(t, [B, 'curl'], [B + 150, 'up'], [R, 'up'], [6520, 'rest']), back: held(burst(0, 'up')), side: held(burst(40, 'up')), front: burst(20, 'slam'), mid: burst(20, 'slam') },
        arm: pose(t, [B, 'chest'], [B + 140, 'high'], [R, 'high'], [R + 300, 'out'], [R + 420, 'out'], [6480, 'rage']), hair: [t / 500, go(t, [B, 0], [B + 170, 2], [R, 2], [6400, 0])], sash: open && t < R ? shake(t, 1) : 0,
        head: [open && t > B + 170 && t < R ? shake(t, 1.5) : 0, go(t, [B, 1], [B + 170, -1.5], [R, -1], [6400, 0]), open ? pick(t, [B, 'glare'], [B + 90, 'shout'], [R + 60, 'glare'], [6350, 'rest']) : 'rest'] };
    }, RISE_BURST),
    // she storms forward: the front arms claw in turn, everything else streams behind
    walk: F(800, 50, (t) => { const st2 = (q0) => { const q = mod(t / 800 + q0, 1) * 2; return ['rest', 'step', q < 1 ? 0.5 - Math.cos(q * Math.PI * 2) / 2 : 0]; }; return { y: 1 * (wave(t, 400, 0.25) - 1), limbs: { far: ['rest', 'rest', 0, t / 800], back: ['rest', 'rest', 0, t / 800], side: ['rest', 'rest', 0, t / 800], front: [st2(0), st2(0.5)], mid: [st2(0.5), st2(0)] }, hair: [t / 800, 0.5], sash: 1.8 * wave(t, 800), head: [0, 0.6 * wave(t, 400), 'glare'] }; }),
    // ATTACK: every arm she has goes up, all of them come down at once
    attack: ends(F(860, 30, (t) => { const a = (up) => pose(t, [0, 'rest'], [280, up], [350, up], [430, 'slam'], [560, 'slam'], [830, 'rest']); return { y: go(t, [0, 0], [280, -3], [350, -3], [430, 2.5], [560, 2], [830, 0]), limbs: { far: pose(t, [0, 'rest'], [280, 'wind'], [340, 'wind'], [390, 'mid'], [440, 'floor'], [570, 'floor'], [840, 'rest']), back: a('up'), side: a('up'), front: a('curl'), mid: a('curl') },
      arm: pose(t, [0, 'rage'], [260, 'high'], [350, 'high'], [430, 'low'], [580, 'low'], [830, 'rage']), hair: [0, go(t, [0, 0], [280, 0], [430, 2], [600, 1.5], [820, 0])], head: [0, go(t, [0, 0], [280, -1.5], [430, 1.5], [820, 0]), pick(t, [0, 'rest'], [80, 'glare'], [330, 'shout'], [580, 'glare'], [780, 'rest'])], snaps: [star(t, 430), star(t, 430)], low: 1 }; }, 430)),
    // second version: a double rake, her left side tears outwards, at once the right side after it
    attack_2: ends(F(980, 30, (t) => { const rake = (t0) => pose(t, [t0, 'rest'], [t0 + 210, 'curl'], [t0 + 260, 'curl'], [t0 + 330, 'slam'], [t0 + 440, 'slam'], [t0 + 680, 'rest']), hand = (t0) => pose(t, [t0, 'rage'], [t0 + 200, 'chest'], [t0 + 260, 'chest'], [t0 + 330, 'out'], [t0 + 460, 'out'], [t0 + 680, 'rage']), two = (f) => [f(0), f(270)];
      return { y: go(t, [0, 0], [230, 1.5], [330, -1.5], [480, 1], [600, -1.5], [940, 0]), limbs: { far: pose(t, [0, 'rest'], [250, 'up'], [640, 'up'], [950, 'rest']), back: two(rake), side: two(rake), front: two(rake), mid: ['rest'] }, arm: two(hand), hair: [0, go(t, [200, 0], [340, 1.5], [640, 1.5], [940, 0])],
        head: [go(t, [0, 0], [230, 4], [330, -6], [500, -3], [600, 6], [760, 4], [940, 0]), 0, pick(t, [0, 'rest'], [80, 'glare'], [290, 'shout'], [440, 'glare'], [560, 'shout'], [730, 'glare'], [920, 'rest'])] }; }, 330)),
    hurt: { length: 280, keys: [[0, 'ease', {}], [70, 'ease', { Y: 1, head: [-7, 0, 1, st.head.at('hurt')], farL: [7, 0, 0], farR: [-7, 0, 0], backL: [-6, 0, 0], backR: [6, 0, 0], sideL: [5, 0, 0], sideR: [-5, 0, 0] }], [280, 'ease', {}]] },
    stunned: F(1600, 80, (t) => { const l = ['rest', 'limp', 0.67]; return { y: SINK * 0.7 + 0.4 * wave(t, 800), limbs: { far: ['rest', 'limp', 0.75], back: l, side: l, front: l, mid: l }, arm: ['low'], hair: [t / 1600, 0], sash: wave(t, 1600), head: [8 * wave(t, 1600), 1.5 + 0.5 * wave(t, 800), 'hurt'] }; }),
    // DEATH, for good this time: a last fight, the arms fall one pair after the other, she goes down into her own ink and only the crown is left
    death: F(4600, 50, (t) => {
      const M = 2650, wild = (s, z) => pose(t, [0, 'rest'], [150 + s, 'up'], [320 + s, 'curl'], [490 + s, 'up'], [660 + s, 'slam'], [830 + s, 'up'], [1150 + z, 'up'], [1550 + z, 'limp']);
      return { melted: t >= M ? go(t, [M, 0], [3900, 60]) : null, y: go(t, [0, 0], [200, -3], [1150, -3], [1750, SINK]), ink: pick(t, [0, 0], [1900, 4], [2100, 3], [2350, 2], [3900, 3]),
        limbs: { far: pose(t, [0, 'rest'], [200, 'up'], [1500, 'up'], [2000, 'limp']), back: wild(100, 150), side: wild(0, 0), front: pose(t, [0, 'rest'], [200, 'curl'], [450, 'slam'], [700, 'curl'], [950, 'slam'], [1250, 'slam'], [1600, 'limp']), mid: pose(t, [1100, 'rest'], [1550, 'limp']) },
        arm: pose(t, [0, 'rage'], [200, 'high'], [520, 'out'], [760, 'high'], [1200, 'high'], [1750, 'low']), hair: [t < 1700 ? t / 450 : 0, t < 1200 ? 2 : go(t, [1200, 2], [1750, 0])], sash: t < 1300 ? shake(t, 1) : 0,
        head: [t < 1200 ? shake(t, 2.5) : go(t, [1200, 0], [1750, -6], [2150, 5], [2550, 0]), go(t, [0, 0], [200, -1], [1200, -1], [1750, 0]), pick(t, [0, 'hurt'], [120, 'shout'], [1250, 'hurt'], [2100, 'shut'])] };
    }),
    // SPELL 1: ink with light in it wells up in both hands, her hair and all her arms lift...
    windup_spell: F(900, 45, (t) => ({ y: go(t, [0, 0], [420, -3]) + (t > 520 ? shake(t, 0.4) : 0), limbs: { far: pose(t, [0, 'rest'], [420, 'up']), back: pose(t, [40, 'rest'], [460, 'up']), side: pose(t, [80, 'rest'], [500, 'up']) }, arm: pose(t, [0, 'rage'], [360, 'up']), hair: [t / 600, go(t, [100, 0], [560, 2])], head: [0, go(t, [0, 0], [420, -1]), pick(t, [0, 'rest'], [120, 'shut'], [560, 'glare'])], orbs: [0, 0].map(() => pick(t, [0, 0], [300, 1], [500, 2], [680, 3])) })),
    // ...and she flings it out with a scream
    release_spell: F(1200, 40, (t) => ({ y: go(t, [0, -3], [120, 1.5], [340, -1.5], [760, -1], [1140, 0]), limbs: { far: pose(t, [0, 'up'], [60, 'wind'], [120, 'mid'], [180, 'crack'], [420, 'crack'], [620, 'droop'], [1100, 'rest']), back: pose(t, [0, 'up'], [140, 'slam'], [420, 'slam'], [1080, 'rest']), side: pose(t, [0, 'up'], [160, 'slam'], [420, 'slam'], [1080, 'rest']), front: pose(t, [0, 'rest'], [140, 'slam'], [640, 'slam'], [1050, 'rest']) },
      arm: pose(t, [0, 'up'], [130, 'out'], [700, 'out'], [1100, 'rage']), hair: [t / 500, t < 700 ? 2 : go(t, [700, 2], [1100, 0])], sash: t < 700 ? shake(t, 1) : 0, head: [t > 120 && t < 640 ? shake(t, 1.5) : 0, go(t, [0, -1], [120, 1], [1100, 0]), pick(t, [0, 'glare'], [60, 'shout'], [680, 'glare'], [1080, 'rest'])], orbs: [0, 0].map(() => pick(t, [0, 3], [40, 4], [110, 5], [240, 0])) })),
    // SPELL 2: everything closes in, she hums with her eyes shut, the ink gathers under her...
    windup_spell_2: F(1000, 40, (t) => ({ y: go(t, [0, 0], [460, 3]) + (t > 600 ? shake(t, 0.5) : 0), limbs: { far: pose(t, [0, 'rest'], [440, 'up']), back: pose(t, [0, 'rest'], [420, 'curl']), side: pose(t, [40, 'rest'], [460, 'curl']), front: pose(t, [80, 'rest'], [500, 'curl']), mid: pose(t, [80, 'rest'], [500, 'curl']) }, arm: pose(t, [0, 'rage'], [400, 'chest']), hair: [t / 700, go(t, [600, 0], [950, 1])], head: [0, go(t, [0, 0], [460, 2]), pick(t, [0, 'rest'], [120, 'sing'], [640, 'glare'])], ink: pick(t, [0, 0], [500, 4], [680, 3], [860, 2]) })),
    // ...she shoots up, laughs, and brings the whole sea down
    release_spell_2: F(1400, 40, (t) => ({ y: go(t, [0, 3], [180, -4], [420, -4], [520, 2.5], [760, 2], [1300, 0]), limbs: { far: pose(t, [0, 'up'], [180, 'wind'], [400, 'wind'], [460, 'mid'], [530, 'floor'], [800, 'floor'], [1320, 'rest']), ...Object.fromEntries(['back', 'side'].map((k) => [k, pose(t, [0, 'curl'], [180, 'up'], [420, 'up'], [520, 'slam'], [800, 'slam'], [1280, 'rest'])])), front: pose(t, [0, 'curl'], [420, 'curl'], [520, 'slam'], [820, 'slam'], [1280, 'rest']), mid: pose(t, [0, 'curl'], [420, 'curl'], [520, 'slam'], [820, 'slam'], [1240, 'rest']) },
      arm: pose(t, [0, 'chest'], [180, 'high'], [410, 'high'], [520, 'low'], [820, 'low'], [1300, 'rage']), hair: [t / 700, go(t, [0, 1], [180, 0], [520, 2], [820, 2], [1280, 0])], head: [0, go(t, [0, 2], [180, -2], [420, -2], [520, 2], [1280, 0]), pick(t, [0, 'glare'], [110, 'shout'], [840, 'smile'], [1300, 'rest'])], orbs: [0, 0].map(() => pick(t, [0, 0], [140, 2], [220, 3], [380, 4], [450, 5], [540, 0])), ink: pick(t, [0, 2], [180, 3], [320, 4], [420, 0], [520, 4], [580, 3], [640, 2], [860, 3], [980, 4], [1080, 0]), snaps: [star(t, 520), star(t, 520)], low: 1 }), 520),
  };
  for (const id of ['rise', 'release_spell', 'release_spell_2']) clips[id].keys.at(-1)[2] = she({});
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax, OY + ay], pics.slice(1)), both = (k, s, ax, ay) => ({ [k + 'L']: P(s.pics, ax, ay), [k + 'R']: P(s.pics.map(flip), W - ax, ay) });
  const parts = { ink: P(inkS.pics, 52, 80), ringBackL: P(ringS.ringBackL.pics, 52, 66), ringBackR: P(ringS.ringBackR.pics, 52, 66), ...both('far', limbS.far, 47, 65), ...both('lash', lashS, 47, 65), ...both('back', limbS.back, 46, 66), ...both('side', limbS.side, 46, 67), hair: P(st.hair.pics, 52, 46), gown: P(st.gown.pics, 52, 60),
    ...both('front', limbS.front, 47, 67), ...both('mid', limbS.mid, 49, 68), hips: P(st.hips.pics, 52, 62), ...both('arm', st.arm, 44, 53), plates: P(st.plates.pics, 52, 52), head: P(st.head.pics, 52, 49), twirl: P(twirlS.pics, 52, 60), ringFrontL: P(ringS.ringFrontL.pics, 52, 66), ringFrontR: P(ringS.ringFrontR.pics, 52, 66), wind: P(windS.pics, 52, 70), ...both('orb', orbS, 52, 42), melt: P(meltS.pics, 52, 80), crown: P(crownS.pics, 52, 30), ...both('snap', snapS, 5, 63), drop: P(dropS.pics, 52, 80) };
  const order = ['idle', 'walk', 'attack', 'attack_2', 'spin', 'spin_2', 'whip', 'whip_2', 'hurt', 'stunned', 'death', 'windup_spell', 'release_spell', 'windup_spell_2', 'release_spell_2', 'rise'];
  const anims = Object.fromEntries(order.map((id) => [id, lean(build(parts, clips[id]))]));
  return { id: 'kraken_rage', name: 'Abyss Kraken, enraged', boss: true, note: 'Buttons ending in 2 are second versions. "Spell" is only a gesture for now.', height: 59, bodyWidth: 68, parts, anims };
}

// ---- her normal death and then `rise`, as ONE character: calm parts at the back, enraged parts over them ----------------------
function change(rage) {
  const calm = kraken(), T0 = calm.anims.death.length, COVER = 1260, length = T0 + rage.anims.rise.length, parts = {}, tracks = {};
  const take = (src, clip, name, p, shift, from, to) => { // keeps only the pictures this clip shows; empty before `from` and after `to`
    const T = structuredClone(clip.tracks[p] || {}), all = [src.parts[p].art.rows, ...(src.parts[p].frames || [])], used = [], blank = all[0].map((r) => '.'.repeat(r.length));
    const id = (v) => { if (!used.includes(v)) used.push(v); return used.indexOf(v) + (from ? 1 : 0); };
    if (!from) id(0);
    let fr = (T.frame || [{ t: 0, v: 0, ease: 'hold' }]).map((k) => ({ ...k, t: k.t + shift, v: id(k.v) }));
    const end = used.length + (from ? 1 : 0); if (from) { const at = fr.filter((k) => k.t <= from).at(-1); fr = [{ t: 0, v: 0, ease: 'hold' }, { t: from, v: at.v, ease: 'hold' }, ...fr.filter((k) => k.t > from)]; } if (to) fr = [...fr.filter((k) => k.t < to), { t: to, v: end, ease: 'hold' }];
    const pics = used.map((v) => all[v]); if (from) pics.unshift(blank); if (to) pics.push(blank);
    const { frames, ...rest } = src.parts[p]; void frames; parts[name] = { ...rest, art: { ...rest.art, rows: pics[0] }, frames: pics.slice(1) };
    const o = { frame: fr }; for (const k of ['x', 'y', 'angle']) if (T[k]) o[k] = T[k].map((q) => ({ ...q, t: q.t + shift })); tracks[name] = o;
  };
  for (const p of Object.keys(calm.parts)) take(calm, calm.anims.death, p, p, 0, 0, T0 + COVER);
  for (const p of Object.keys(rage.parts)) { const f = rage.anims.rise.tracks[p]; if (/^(ring|twirl|wind|snap|orb|melt|crown)/.test(p) || (!f && p === 'ink')) continue; take(rage, rage.anims.rise, 'r' + p[0].toUpperCase() + p.slice(1), p, T0, T0 + (p === 'drop' ? 1 : COVER), 0); }
  return { id: 'kraken_change', name: 'Phase 2: death becomes rage', boss: true, note: 'Her normal death, then her tentacles close around her and the enraged form bursts out.', height: 59, bodyWidth: 68, parts, anims: { transform: lean({ length, hitAt: T0 + RISE_BURST, tracks }) } };
}

// ================================================ one tentacle, out of the floor =============================================
const TR = [7, 6.6, 6, 5.2, 4.3, 3.3, 2.3, 1.5];
const TP = {
  rest: [[52, 90], [50, 79], [53, 68], [57, 58], [56, 48], [49, 42], [42, 44], [42, 51]],
  tall: [[52, 90], [52, 79], [51, 67], [52, 55], [54, 44], [53, 34], [48, 27], [43, 29]],
  rear: [[52, 90], [54, 79], [59, 68], [64, 57], [65, 46], [60, 37], [52, 35], [48, 41]],
  over: [[52, 90], [51, 78], [49, 66], [43, 56], [34, 51], [25, 53], [18, 60], [16, 68]],
  slam: [[52, 90], [50, 78], [45, 68], [36, 64], [27, 67], [19, 74], [12, 80], [5, 81.5]],
  roll: [[52, 90], [51, 78], [47, 67], [39, 58], [29, 52], [20, 45], [19, 36], [27, 33]],
  crack: [[52, 90], [50, 78], [45, 68], [36, 62], [26, 61], [17, 63], [9, 64], [4, 60]],
};
function tentacle() {
  const { pal, letters } = palette(), one = (f) => { const cv = canvas(); f(cv); return letters(cv); };
  const draw = (cv, pts) => {
    limb(cv, pts, A, { twin: false, spots: [0.24, 0.31, 0.38, 0.45], streak: [0.12, 0.75] });
    const path = curve(pts, 30), n = path.length; // big suckers down one side, smaller to the tip. Which way the arm runs = from 3 points before to 3 after: curve() repeats the point at every joint, so 'the next point' gave no direction there and a sucker jumped to the middle (user: 'the second bottom dot behaves very weird')
    for (let k = 0; k < 9; k++) { const i = Math.floor((0.95 - k * 0.095) * (n - 2)), [x, y, w] = path[i], [sx, sy] = path[Math.max(0, i - 3)], [a, b] = path[Math.min(n - 1, i + 3)], L = Math.hypot(a - sx, b - sy) || 1, u = Math.floor(x + ((b - sy) / L) * w * -0.45), v = Math.floor(y - ((a - sx) / L) * w * -0.45), big = w > 3.4; for (let i2 = 0; i2 <= (w > 2.2 ? 1 : 0); i2++) for (let j = 0; j <= (big ? 1 : 0); j++) if (cv.g[v + j]?.[u + i2] && cv.g[v + j][u + i2] !== A.r) cv.put(u + i2, v + j, A.p); }
  };
  const S1 = store((id) => { const [a, b, q, ph, up] = id.split('|'); return one((cv) => {
    const pts = a === 'twist' ? TP.tall.map(([, y], i) => [52 + Math.sin((+ph / 8) * Math.PI * 2 - i * 1.05) * (i ? 2 + i * 1.15 * +q : 0), y + (i > 5 ? 3 : 0), TR[i]]) : bend(TP, a, b, +q, +ph / 8, 0.16, TR);
    draw(cv, pts.map(([x, y, r], i) => [x, (i > 2 && a !== 'twist' ? Math.min(y, 83.6 - r) : y) + +up, r]));
    for (let y = 78; y < H; y++) for (let x = 37; x < 67; x++) if (y + 0.5 > 79.6 + 3 * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - 52) / 13) ** 2)) - 0.6) cv.g[y][x] = null; // its foot stands IN the ink
  }); }, 'rest|rest|0|0|0');
  // the hole: ink on the floor
  const hole = (k) => one((cv) => { const rx = [0, 7, 12, 15][k]; if (!rx) return; const m = new Map(); for (let y = 76; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x + 0.5 - 52) / rx, (y + 0.5 - 80) / 3.6); if (d <= 1) m.set(`${x},${y}`, d > 0.8 ? A.t : A.r); } cv.lay(m, null); });
  const splash = (k) => one((cv) => { if (!k) return; // fat drops of ink thrown up in an arc
    for (const [d, up, w] of [[9, 12, 2.6], [15, 7, 2.2], [20, 13, 1.8], [12, 20, 1.6]]) { const q = [0, 0.6, 1, 1.2][k], x = 52 - d * q, y = 79 - up * [0, 0.7, 1, 0.45][k], z = w * [0, 1, 1, 0.7][k]; cv.lay(tube([[x, y, z], [x + 0.4, y + z * 0.9, z * 0.9]], [A.b, A.b, A.b]), A.r, true); } });
  const star = [0, 1, 2, 3].map((k) => one((cv) => snap(cv, k, 5, 59)));
  const she = ({ p = ['rest'], ph = 0, up = 0, hole: h = 3, splash: s = 0, snap: n = 0, x = 0 }) => {
    let [a, b = a, q = 0] = p; if (a !== 'twist') { q = Math.round(q * 3) / 3; if (q === 1) { a = b; q = 0; } if (!q) b = a; } else { b = a; q = Math.round(q * 2) / 2; }
    const w = a === 'twist' || (!q && a === 'rest') ? a === 'twist' ? mod(Math.round(ph * 5), 5) * (8 / 5) : mod(Math.round(ph * 6), 6) * (8 / 6) : 0;
    return { hole: [0, 0, 0, 3 - h], arm: [0, x, 0, S1.at([a, b, q, w, Math.round(up / 12) * 12].join('|'))], splash: [0, 0, 0, s], snap: [0, 0, 0, n] };
  };
  const F = film(she), boom = (t, at) => pick(t, [0, 0], [at, 1], [at + 70, 2], [at + 160, 3], [at + 260, 0]);
  const clips = {
    idle: F(1800, 75, (t) => ({ ph: t / 1800 })),
    // the floor turns to ink, a shake, and it shoots up, overshoots, curls over
    rise: F(1300, 40, (t) => ({ hole: pick(t, [0, 0], [40, 1], [140, 2], [260, 3]), up: go(t, [0, 60], [240, 60], [400, 44], [470, 48], [620, 0]), x: t > 380 && t < 480 ? shake(t, 1) : 0, p: pose(t, [0, 'tall'], [780, 'tall'], [1240, 'rest']), splash: boom(t, 480) }), 620),
    slam: F(1300, 35, (t) => ({ p: pose(t, [0, 'rest'], [330, 'rear'], [430, 'rear'], [500, 'over'], [560, 'slam'], [760, 'slam'], [1000, 'over'], [1260, 'rest']) }), 560),
    whip: F(1150, 35, (t) => ({ p: pose(t, [0, 'rest'], [280, 'rear'], [370, 'rear'], [440, 'roll'], [500, 'crack'], [620, 'crack'], [820, 'over'], [1110, 'rest']), snap: pick(t, [0, 0], [490, 1], [530, 2], [580, 3], [640, 0]) }), 500),
    // it whirls like a drill
    spin: F(1700, 35, (t) => (t < 220 || t > 1480 ? { p: t < 220 ? pose(t, [0, 'rest'], [200, 'tall']) : pose(t, [1480, 'tall'], [1660, 'rest']) } : { p: ['twist', 'twist', go(t, [220, 0], [480, 1], [1250, 1], [1480, 0])], ph: (t - 220) / 280 }), 480),
    sink: F(900, 40, (t) => ({ p: pose(t, [0, 'rest'], [260, 'tall']), up: go(t, [220, 0], [300, -4], [640, 60]), hole: pick(t, [0, 3], [680, 2], [780, 1], [860, 0]), splash: boom(t, 560) })),
  };
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax, OY + ay], pics.slice(1)), ks = [3, 2, 1, 0];
  const parts = { hole: P(ks.map((k) => hole(k)), 52, 80), arm: P(S1.pics, 52, 83), splash: P([0, 1, 2, 3].map(splash), 52, 80), snap: P(star, 6, 61) };
  return { id: 'kraken_tentacle', name: 'Tentacle from the floor', boss: true, note: 'One tentacle on its own, in the enraged colours.', height: 45, bodyWidth: 30, parts, anims: Object.fromEntries(Object.entries(clips).map(([id, q]) => [id, lean(build(parts, q))])) };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const rage = enraged(), all = { change: change(rage), 'rage-anims': rage, tentacle: tentacle() };
  for (const [f, k] of Object.entries(all)) {
    console.log(f, Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '), '| colours', Object.values(k.parts)[0].art.palette.length);
    fs.writeFileSync(new URL(`../../../docs/proposals/art-redraw/kraken/${f}.json`, import.meta.url), JSON.stringify(k));
  }
}
