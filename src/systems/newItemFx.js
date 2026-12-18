// Looks for the session-74 item batch (user picks on the item design review page, docs/proposals/item-design-review/fx.js,
// which keeps its own copies). No Phaser: every function returns pixel draws [x, y, w, h, colour, alpha] in CHARACTER
// pixels (world px / CHAR_SCALE), like itemFx.js.
//   Dark Spirit shots       = the game's own dark shot (hitFx 'dark'), scene kind 'darkShot'; blessing = statusFx darkBlessing
//   Eclipse Idol            = C: a purple vortex while the hole pulls, then a DRAMATIC burst (blackHoleFx / blackHoleBurstFx)
//   Euclid of Elements      = B: comets with a long tail in their element's colour, ricocheting enemy to enemy (cometFx)
//   Frostfire Core          = C scaled down: fire + ice sparks spiral in, then a half orange / half blue pop (frostfireBurstFx)
//   Storm Furnace           = B: crackling orange-yellow plasma bolts to the 2 nearest enemies (plasmaFx)
//   Grave Frost             = C: a ROUND dark purple frozen pool with glowing blue cracks, ice motes rising (coldPoolFx)
//   Chain of Night          = A: black lightning with a purple glow, jumping enemy to enemy (nightBoltFx)
import { pen, rnd, FX_COLORS as C } from './statusFx.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) * (1 - p);
const easeIn = (p) => p * p;
const lerp = (a, b, p) => a + (b - a) * p;
const X = { black: 0x1a1020, void: 0x0c0612, lilac: 0xd9b8ff };

export const NEW_FX_MS = { nightBolt: 380, plasma: 520, comet: 330, cometHop: 230, frostfireBurst: 900, blackHoleBurst: 900 };

function bolt(g, x0, y0, x1, y1, c, seed, segs = 5, jag = 3, a = 1, off = 0) {
  let px = x0, py = y0;
  for (let i = 1; i <= segs; i++) {
    const p = i / segs;
    const nx = x0 + (x1 - x0) * p + (i < segs ? (rnd(seed + i) - 0.5) * jag * 2 : 0), ny = y0 + (y1 - y0) * p + (i < segs ? (rnd(seed + i * 7) - 0.5) * jag * 2 : 0);
    g.line(px, py + off, nx, ny + off, c, a); px = nx; py = ny;
  }
}
function sparks(g, x, y, n, cols, p, dist, seed, grav = 0) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.6, d = dist * easeOut(p) * (0.5 + rnd(seed + i * 3) * 0.6);
    g.px(x + Math.cos(a) * d, y + Math.sin(a) * d + grav * p * p * 10, cols[i % cols.length], 1 - p);
  }
}

// CHAIN OF NIGHT: one jump of the black lightning (a -> b), q = 0..1 over NEW_FX_MS.nightBolt.
export function nightBoltFx(q, a, b, t, seed = 0) {
  const g = pen(), s = Math.floor(t / 60) + seed * 11, al = 1 - easeIn(q);
  bolt(g, a.x, a.y, b.x, b.y, C.dark, s, 5, 3, al, -1);
  bolt(g, a.x, a.y, b.x, b.y, C.dark, s, 5, 3, al, 1);
  bolt(g, a.x, a.y, b.x, b.y, X.black, s, 5, 3, al);
  return g.out;
}

// STORM FURNACE plasma jump: crackling orange + yellow bolts from the dead enemy to a new one, then sparks there.
export function plasmaFx(q, a, b, t, seed = 0) {
  const g = pen();
  if (q < 0.75) { const s = Math.floor(t / 70) * 3 + seed, al = 1 - ph(q, 0.55, 0.75); bolt(g, a.x, a.y, b.x, b.y, C.fire, s, 5, 3, al); bolt(g, a.x, a.y, b.x, b.y, C.fire2, s + 1, 5, 2, al * 0.8); }
  sparks(g, b.x, b.y, 8, [C.fire, C.elec], ph(q, 0.45, 1), 8, seed * 5);
  return g.out;
}

// EUCLID comet: the ball flying a -> b (q = 0..1 of one leg) with a long tail of its element's colours.
export const COMET_COLORS = { fire: [C.fire, C.fire2, 0xc8361e], ice: [C.ice, C.white, 0x3b8ee0], electric: [C.elec, C.white, 0xc9a200], dark: [C.dark, X.lilac, C.dark2] };
export function cometFx(q, a, b, t, el = 'fire') {
  const g = pen(), [c1, c2, c3] = COMET_COLORS[el] || COMET_COLORS.fire;
  for (let j = 8; j >= 1; j--) { const p = Math.max(0, q - j * 0.035); g.px(lerp(a.x, b.x, p), lerp(a.y, b.y, p), j < 3 ? c2 : j < 6 ? c1 : c3, 1 - j / 9); }
  const x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q), r = 2.5;
  g.disc(x, y, r + 0.6, X.black); g.disc(x, y, r, c1); g.px(x - 1, y - 1, c2); g.px(x, y, c2, 0.8);
  if (el === 'electric') for (let i = 0; i < 2; i++) { const an = t / 60 + i * 3; g.px(x + Math.cos(an) * (r + 2), y + Math.sin(an) * (r + 2), c1); }
  if (el === 'fire') g.px(x + 1, y - r - 1, c2, 0.5 + 0.5 * Math.sin(t / 40));
  if (el === 'dark' || el === 'ice') g.px(x + 1, y + 1, c3);
  return g.out;
}

// FROSTFIRE CORE: a freeze turned into a burst. u = the enemy's body (fxBody). Sparks spiral in (first 25%), then a
// half orange / half blue pop with flying shards (scaled to about 2/3 of the round-2 look, user: 'scale it bit down').
export function frostfireBurstFx(q, u) {
  const g = pen(), x = u.x, y = u.mid;
  if (q < 0.25) { const p = q / 0.25; for (let i = 0; i < 16; i++) { const an = i * 0.39 + p * 7, d = (1 - p) * 16; g.px(x + Math.cos(an) * d, y + Math.sin(an) * d, i % 2 ? C.fire : C.ice); g.px(x + Math.cos(an - 0.15) * (d + 1), y + Math.sin(an - 0.15) * (d + 1), i % 2 ? C.fire2 : C.white, 0.6); } return { draws: g.out, tint: null }; }
  const p = ph(q, 0.25, 1);
  if (p < 0.1) g.disc(x, y, 6, C.white);
  const r = 3 + easeOut(p) * 13;
  for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) {
    const d = Math.hypot(xx, yy) / r; if (d > 1 || d < p * 0.95) continue;
    g.px(x + xx, y + yy * 0.85, d > 0.85 ? (xx < 0 ? 0xc8361e : 0x3b8ee0) : d > 0.6 ? (xx < 0 ? C.fire : C.ice) : (xx < 0 ? C.fire2 : C.white), (1 - p) * 0.95);
  }
  for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, d = 4 + easeOut(p) * (16 + rnd(i * 3) * 5), left = Math.cos(an) < 0; g.line(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.85, x + Math.cos(an) * (d + 2), y + Math.sin(an) * (d + 2) * 0.85, left ? C.fire : C.ice, 1 - p); }
  sparks(g, x, y, 12, [C.fire2, C.white, C.fire, C.ice], p, 16, 11, 0.5);
  return { draws: g.out, tint: [C.white, Math.round(0.6 * (1 - p) * 20) / 20] };
}

// ECLIPSE IDOL vortex while the hole pulls: x, y = its centre; age = ms since it opened; left = ms until it bursts.
export function blackHoleFx(x, y, age, left, t) {
  const g = pen(), grow = easeOut(clamp(age / 400)), shrink = clamp(left / 250), k = grow * shrink;
  if (k <= 0.05) return g.out;
  for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 14; j++) { const d = j * 1.3 * k, an = -t / (left < 250 ? 90 : 220) + arm * 2.09 + j * 0.42; g.px(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.75, j < 5 ? C.dark2 : j < 10 ? C.dark : X.lilac, 1 - j / 18); }
  g.disc(x, y, 2.5 * k + (left < 250 ? 1.5 * (1 - shrink) : 0), X.void);
  return g.out;
}

// ECLIPSE IDOL burst (user: 'more dramatic'): white flash, a big double shock ring, dark shards and sparks. R = the
// burst radius in character pixels. Returns draws (the scene shakes the camera and pushes the hit enemies back).
export function blackHoleBurstFx(q, x, y, R = 30) {
  const g = pen();
  if (q < 0.09) g.disc(x, y, 12, C.white);
  const r1 = 4 + easeOut(q) * R * 1.3, r2 = 2 + easeOut(ph(q, 0.12, 1)) * R;
  g.disc(x, y, 9 * (1 - q), C.dark2, 1 - q);
  for (const [r, c, a] of [[r1, C.dark, 1 - q], [r1 - 1, X.lilac, (1 - q) * 0.8], [r2, X.lilac, 1 - q], [r2 - 1, C.white, (1 - q) * 0.6]]) if (r > 0) g.ring(x, y, r, c, a, r * 0.6);
  for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2 + rnd(i) * 0.3, d = easeOut(q) * (R * 0.7 + rnd(i * 3) * R * 0.5); g.line(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7, x + Math.cos(an) * (d + 4), y + Math.sin(an) * (d + 4) * 0.7, i % 3 ? C.dark : X.black, 1 - q); }
  sparks(g, x, y, 16, [X.lilac, C.dark, C.white], q, R, 21);
  return g.out;
}

// GRAVE FROST cold patch: a ROUND dark purple frozen pool (r in character pixels) with glowing blue cracks and ice
// motes floating up. a = 0..1 (fades in when it opens and out at its end). Drawn on the floor under the fighters.
export function coldPoolFx(x, y, r, t, a = 1, seed = 0) {
  const g = pen();
  if (a <= 0) return g.out;
  for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d <= 1) g.px(x + xx, y + yy, d > 0.85 ? C.dark : C.dark2, a * 0.75); }
  const glow = 0.6 + 0.4 * Math.sin(t / 200);
  [[-1, 0.2], [0.8, -0.5], [0.3, 0.9], [-0.6, -0.8], [0.9, 0.4]].forEach(([dx, dy], i) => g.line(x, y, x + dx * r * 0.85, y + dy * r * 0.85, i % 2 ? C.ice : C.ice2, a * glow));
  for (let i = 0; i < 5; i++) { const p = ((t / 1300 + i / 5 + seed * 0.13) % 1); g.px(x + (rnd(i * 5 + seed) - 0.5) * r * 1.4, y + r * 0.5 - p * r * 1.5, C.ice2, a * Math.sin(p * Math.PI)); }
  return g.out;
}
