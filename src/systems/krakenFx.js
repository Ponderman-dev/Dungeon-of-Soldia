// NEREZZA THE ABYSS KRAKEN (floor 180): what her fight looks like, less her body and her portals (no Phaser). Everything in CHARACTER pixels
// (screen / CHAR_SCALE), drawn by scenes/battle/krakenView.js. Her colours: deep water, sea foam, violet arms, gold and coral.
import { pen, rnd } from './statusFx.js';

const K = { deep: 0x12303c, water: 0x24586a, mid: 0x346878, light: 0x5fa3b0, foam: 0xa4dfe4, white: 0xe8fbff, ice: 0x9fe0ff, pink: 0xe986b2, gold: 0xf2b63c, goldD: 0xb86a1e, goldL: 0xffe880, violet: 0x5a4c78 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (p) => 1 - (1 - p) * (1 - p);
export const KRAKEN_MS = { shieldFall: 700, armSplash: 620, lance: 380, lanceHit: 420 };

// HER WATER SHIELD: water climbs up round her in thin streams and curls over at the top; she stays easy to see. k = 0..1 how far it has risen.
export function shieldFx(u, t, k = 1) {
  const g = pen(), R = u.hw + 5, H = (u.y - u.top + 7) * k;
  for (let x = -R; x <= R; x++) {
    const bend = Math.sqrt(1 - (x / (R + 0.5)) ** 2), top = H * (0.35 + 0.65 * bend), edge = Math.abs(x) / R, base = u.y + 3 * bend;
    const strong = edge > 0.8 ? 0.5 : edge > 0.55 ? 0.26 : 0.13, wob = Math.round(Math.sin(t / 260 + x * 0.5) * 1.2);
    for (let s = 0; s < 3; s++) { // rising streams
      const seed = x * 7 + s * 31, len = 5 + rnd(seed) * 12, p = (t / (900 + rnd(seed + 1) * 700) + rnd(seed + 2)) % 1;
      if (rnd(seed + 3) > 0.45 + edge * 0.5) continue;
      const y1 = base - p * (top + len), y0 = Math.max(base - top, y1), n = Math.min(base, y1 + len) - y0;
      if (n > 0) g.rect(u.x + x, y0, 1, Math.round(n), rnd(seed + 4) < 0.35 ? K.foam : K.light, strong + 0.1);
    }
    if (edge > 0.86) g.rect(u.x + x, base - top + 2, 1, Math.round(top), K.mid, 0.4);
    g.px(u.x + x, base - top + wob, (x + Math.floor(t / 120)) % 5 ? K.foam : K.white, 0.75); // the curling top
    g.px(u.x + x, base - top + 1 + wob, K.light, 0.45);
    if ((x * 3 + Math.floor(t / 150)) % 4) g.px(u.x + x, base + (x % 2 ? 1 : 0), K.foam, 0.6); // foam at her feet
  }
  return g.out;
}

// ...and it falls: the whole curtain drops and splashes outwards.
export function shieldFallFx(q, u) {
  const g = pen(), R = u.hw + 5, H = u.y - u.top + 7;
  for (let i = 0; i < 90; i++) {
    const a = (rnd(i) * 2 - 1), x0 = a * R, y0 = -rnd(i + 200) * H * Math.sqrt(1 - a * a * 0.9), late = rnd(i + 400) * 0.25, p = clamp((q - late) / 0.75);
    const x = x0 + Math.sign(a) * p * (6 + rnd(i + 600) * 16), y = Math.min(4, y0 + p * p * (H + 8));
    if (p < 1) g.rect(u.x + x, u.y + y, 1, y < 4 ? 3 : 1, i % 3 ? K.foam : K.white, 1 - p * 0.7);
  }
  for (let i = -R - 10; i <= R + 10; i++) if (rnd(i + 900) > q * 0.9) g.px(u.x + i * (0.7 + q * 0.7), u.y + 3 + Math.round(Math.sin(i * 1.7) * 1.4), i % 3 ? K.light : K.white, 1 - q);
  return g.out;
}

// A patch of dark water: a ragged edge that moves, never a clean circle.
function pool(g, x, y, r, t, a) {
  for (let yy = -Math.ceil(r * 0.6); yy <= r * 0.6; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) {
    const an = Math.atan2(yy / 0.6, xx), edge = r * (0.84 + 0.1 * Math.sin(an * 3 + t / 400) + 0.06 * Math.sin(an * 7 - t / 260)), d = Math.hypot(xx, yy / 0.6);
    if (d <= edge) g.px(x + xx, y + yy, d > edge - 1.2 ? K.light : d > edge * 0.6 ? K.water : K.deep, a * (d > edge - 1.2 ? 0.8 : 0.85));
  }
}

// BUBBLES: her tentacle comes up here soon. q = 0..1 of the warning; r = the reach of the slam (shown faintly by drops at its edge).
export function bubblesFx(q, x, y, r, t) {
  const g = pen(), grow = 5 + 9 * ease(clamp(q * 1.6));
  pool(g, x, y, grow, t, 0.9);
  for (let i = 0; i < 11; i++) {
    const p = (t / (420 - 180 * q) + rnd(i)) % 1, bx = x + (rnd(i + 20) * 2 - 1) * grow * 0.75, by = y + (rnd(i + 40) - 0.5) * grow * 0.7 - p * 5, big = i % 3 === 0 && p < 0.75;
    if (p > 0.82) { g.px(bx - 1, by, K.white, 0.9); g.px(bx + 2, by - 1, K.foam, 0.8); continue; } // it pops
    g.rect(bx, by, big ? 3 : 2, big ? 3 : 2, K.light, 0.85); g.px(bx, by, K.white, 0.95);
  }
  for (let i = 0; i < 26; i++) { const an = (i / 26) * Math.PI * 2 + t / 1500, w = 0.94 + rnd(i + 70) * 0.1; if ((i + Math.floor(t / 110)) % 4) g.px(x + Math.cos(an) * r * w, y + 7 + Math.sin(an) * r * w, i % 3 ? K.light : K.foam, 0.3 + 0.55 * q); }
  return g.out;
}

// The slam lands: water jumps up along the whole floor round it.
export function armSplashFx(q, x, y, r) {
  const g = pen(), p = ease(q);
  for (let i = 0; i < 64; i++) {
    const an = rnd(i) * Math.PI * 2, d = r * (0.25 + p * (0.35 + rnd(i + 50) * 0.5)), up = Math.sin(clamp(q * 1.15) * Math.PI) * (4 + rnd(i + 100) * 13), h = Math.max(1, Math.round((1 - q) * 4));
    g.rect(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.75 - up, 1, h, i % 4 === 0 ? K.white : i % 2 ? K.foam : K.light, 1 - q * q);
  }
  for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2, d = r * (0.3 + p * 0.65) * (0.9 + rnd(i + 300) * 0.16); if (rnd(i + 350) > q) { g.px(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.75, K.white, 0.9 - q * 0.7); g.px(x + Math.cos(an) * d * 0.93, y + Math.sin(an) * d * 0.7, K.light, 0.7 - q * 0.6); } }
  return g.out;
}

// WHIRLPOOL on the floor: dark water turning into a hole, foam arms winding in. k = 0..1 how big it is (grows as it is warned, shrinks at the end), pull = it is dragging.
export function whirlpoolFx(x, y, r, k, t, pull) {
  const g = pen(), R = r * k, sq = 0.62, spin = t / (pull ? 230 : 480);
  if (R < 2) return g.out;
  for (let yy = -Math.ceil(R * sq); yy <= R * sq; yy++) for (let xx = -Math.ceil(R); xx <= R; xx++) {
    const Y = yy / sq, d = Math.hypot(xx, Y) / R, an = Math.atan2(Y, xx);
    if (d > 0.93 + 0.07 * Math.sin(an * 5 + spin)) continue;
    const arm = ((an + spin + Math.log(d + 0.08) * 2.6) / (Math.PI * 2) * 4 % 1 + 1) % 1; // four arms winding inwards
    const c = d < 0.17 ? 0x081820 : arm < 0.13 ? (d > 0.4 ? K.foam : K.light) : arm < 0.26 ? K.light : arm < 0.62 ? K.water : K.deep;
    g.px(x + xx, y + yy, c, d < 0.17 ? 0.95 : d > 0.85 ? 0.55 : 0.8);
  }
  if (pull) for (let i = 0; i < 26; i++) { // drops dragged in over the floor from far outside
    const p = (t / 900 + rnd(i)) % 1, an = rnd(i + 30) * 6.28 + p * 1.6 + t / 2600, d = R * (2.1 - 1.4 * p);
    g.line(x + Math.cos(an) * d, y + Math.sin(an) * d * sq, x + Math.cos(an + 0.1) * d * 0.94, y + Math.sin(an + 0.1) * d * 0.94 * sq, i % 3 ? K.light : K.white, 0.75 * Math.sin(p * Math.PI));
  }
  return g.out;
}

// QUEEN'S ORDER: her little gold crown with a pink pearl hangs over the hero all her creatures go for. left = 1..0 of its time.
const CROWN = ['..o...p...o..', '.oOo.oPo.oOo.', '.oLOooLooOLo.', '.oLLOLLLOLOo.', '.oLOLLOLLOOo.', '..dopdopdod..', '..ddddddddd..'];
export function orderFx(u, left, t) {
  const g = pen(), y = u.top - 17 + Math.round(Math.sin(t / 170) * 1.4), col = { o: K.gold, O: K.gold, L: K.goldL, d: K.goldD, p: K.pink, P: 0xffd0e4 };
  CROWN.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') g.px(u.x + i - 6, y + j, col[c], left < 0.2 && Math.floor(t / 110) % 2 ? 0.45 : 1); }));
  for (let i = 0; i < 7; i++) { const p = (t / 760 + i / 7) % 1, side = i % 2 ? 1 : -1; g.rect(u.x + side * (u.hw + 2 - p * 2), u.y - p * (u.y - u.top) * 0.9, 1, 2, i % 3 ? K.pink : K.goldL, 0.85 * (1 - p)); }
  return g.out;
}

// SEA LANCES: a long lance of frozen sea water falls on the hero. q = 0..1 of the fall.
export function lanceFx(q, u) {
  const g = pen(), p = q * q, tipY = u.mid - 78 * (1 - p), x = u.x + 20 * (1 - p), at = (d) => [x + d * 0.26, tipY - d];
  for (let d = 0; d < 24; d++) { const [cx, cy] = at(d), w = d < 6 ? Math.floor(d / 2.5) : d > 17 ? Math.max(0, 2 - Math.floor((d - 17) / 3)) : 2; for (let k = -w; k <= w; k++) g.px(cx + k, cy, k === -w ? K.white : k === w ? K.light : (d + k) % 5 === 0 ? K.white : K.ice); }
  for (let i = 0; i < 12; i++) { const [cx, cy] = at(26 + i * 2.4); g.px(cx + (rnd(i) - 0.5) * 5, cy, i % 2 ? K.foam : K.light, 0.8 * (1 - i / 12)); }
  for (let i = 0; i < 14; i++) if ((i + Math.floor(q * 12)) % 3) { const an = (i / 14) * 6.28; g.px(u.x + Math.cos(an) * (9 - 3 * q), u.y + 1 + Math.sin(an) * 3.4, K.ice, 0.35 + 0.5 * q); } // where it will land
  return g.out;
}
export function lanceHitFx(q, u) {
  const g = pen(), p = ease(q);
  for (let i = 0; i < 26; i++) { const an = rnd(i) * 6.28, d = 3 + p * (7 + rnd(i + 40) * 12), len = 1 + Math.round((1 - q) * 3), x = u.x + Math.cos(an) * d, y = u.mid + Math.sin(an) * d * 0.8 + q * q * 9; g.line(x, y, x + Math.cos(an) * len, y + Math.sin(an) * len, i % 3 === 0 ? K.white : i % 2 ? K.ice : K.light, 1 - q); }
  return g.out;
}
