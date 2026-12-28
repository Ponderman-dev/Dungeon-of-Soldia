// Boss move effects (no Phaser). Same pixel pen as hitFx.js: everything in CHARACTER pixels (screen / CHAR_SCALE),
// the scene multiplies. Frost Warden (session 30): Hailstorm, Ice Spikes.
import { pen, rnd, FX_COLORS as C } from './statusFx.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Hailstorm: an icy wind sweeps the fight from left to right. q = 0..1, area = { x0, x1, y0, y1 } (char px).
// The FRONT crosses the area as q goes 0 -> SWEEP_END; behind it trail wind streaks, hail and snow, which fade out.
export const HAIL_SWEEP_END = 0.8;
export function hailstormFx(q, area) {
  const g = pen();
  const W = area.x1 - area.x0, H = area.y1 - area.y0;
  const front = area.x0 - 10 + (W + 50) * (q / HAIL_SWEEP_END); // where the wind's leading edge is now
  const fade = 1 - clamp((q - HAIL_SWEEP_END) / (1 - HAIL_SWEEP_END)); // all of it fades after the front has gone
  // Wind streaks: white and pale ice lines, each its own row, length and lag behind the front.
  for (let i = 0; i < 105; i++) {
    const y = area.y0 + rnd(i * 7 + 1) * H;
    const lag = rnd(i * 7 + 2) * 46, len = 6 + rnd(i * 7 + 3) * 14;
    const head = front - lag;
    if (head < area.x0 - 2) continue;
    const a = (1 - lag / 52) * fade;
    const col = rnd(i * 7 + 4) < 0.45 ? C.white : C.ice2;
    g.line(Math.max(area.x0, head - len), y, Math.min(area.x1, head), y, col, a * 0.85);
    if (i % 3 === 0) g.line(Math.max(area.x0, head - len * 0.6), y + 1, Math.min(area.x1, head - 2), y + 1, C.ice, a * 0.5); // some gusts are 2 rows thick
    if (head < area.x1) g.px(head, y, C.white, a); // a bright tip
  }
  // Hail: small ice pellets driven along with the wind, slanting down a little.
  for (let i = 0; i < 140; i++) {
    const lag = rnd(i * 11 + 5) * 50;
    const x = front - lag;
    if (x < area.x0 || x > area.x1) continue;
    const y = area.y0 + rnd(i * 11 + 6) * H + (x - area.x0) * 0.12;
    const a = (1 - lag / 56) * fade;
    g.px(x, y, C.white, a);
    g.px(x - 1, y, C.ice, a * 0.8);
    g.px(x - 2, y - 0.3, C.ice2, a * 0.4);
  }
  // Snow left behind the front: flakes that drift down and fade.
  for (let i = 0; i < 88; i++) {
    const sx = area.x0 + rnd(i * 13 + 8) * W;
    if (sx > front - 8) continue;
    const since = clamp((front - 8 - sx) / 60);
    const y = area.y0 + rnd(i * 13 + 9) * H + since * 10;
    g.px(sx + Math.sin(since * 6 + i) * 2, y, rnd(i) < 0.5 ? C.white : C.ice2, (1 - since) * fade * 0.8);
  }
  return g.out;
}

// Ice Spikes: where a spike will burst up, a frost circle grows on the floor (radius r = the hit radius) and blinks
// faster as it gets close; frost cracks reach in. The icicle itself is itemFx.iceSpikeFx (the Frozen Demon Head's).
export const FREE_SPIKE_MS = 650; // how long a spike that caught nobody stands before it shatters
export function spikeWarnFx(q, x, y, r, t) {
  const g = pen();
  const grow = 0.35 + 0.65 * Math.min(1, q * 1.6);
  const blink = 0.55 + 0.45 * Math.sin(t / (q > 0.7 ? 45 : 110)); // faster just before it lands
  const ry = r * 0.45; // flat on the floor
  for (let k = 1; k < r * grow - 1; k += 2) g.ring(x, y, k, C.ice, 0.16 * blink, k * 0.45); // a pale frost patch
  g.ring(x, y, r * grow, C.white, 0.95 * blink, ry * grow);
  g.ring(x, y, r * grow - 1, C.ice, 0.8 * blink, ry * grow - 0.5);
  // frost cracks from the edge towards the middle
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rnd(i + Math.round(x)) * 0.5;
    const r0 = r * grow, r1 = r * grow * (1 - 0.55 * Math.min(1, q * 1.3));
    g.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.45, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.45, C.ice2, 0.6 * blink);
  }
  if (q > 0.75) g.disc(x, y, 1 + (q - 0.75) * 8, C.white, (q - 0.75) * 3); // the middle lights up as it comes
  return g.out;
}

// Frozen Rest: while the Frost Warden heals inside his ice, pale frost motes and small plus signs rise off him and a
// soft frost ring pulses at his feet. b = his body in char px ({ x, y (feet), top, hw }), t = clock (ms).
export function frostHealFx(b, t) {
  const g = pen();
  const tall = b.y - b.top + 12, GLOW = 0x7ff0ff;
  for (let i = 0; i < 18; i++) {
    const p = (t / 1500 + rnd(i * 5 + 1)) % 1;
    const x = b.x + (rnd(i * 5 + 2) - 0.5) * 3 * b.hw + Math.sin(p * 6 + i) * 1.5;
    const y = b.y - 2 - p * tall;
    const a = Math.sin(p * Math.PI);
    if (i % 3 === 0) { // a plus sign
      g.rect(x - 2, y, 5, 1, GLOW, a); g.rect(x, y - 2, 1, 5, GLOW, a); g.px(x, y, C.white, a);
    } else { g.rect(x, y, 2, 2, GLOW, a * 0.9); g.px(x, y, C.white, a); }
  }
  const pulse = 0.5 + 0.5 * Math.sin(t / 260);
  g.ring(b.x, b.y, b.hw + 3 + pulse * 2, GLOW, 0.4 + 0.35 * pulse, (b.hw + 3 + pulse * 2) * 0.35);
  return g.out;
}

// Ice Slam: he crashes down; a jagged frost crack runs along the floor from his feet to the hero, ice shards burst up
// round the hero in a fan, hold, then shatter and fall. from / to = feet in char px ({ x, y }), q = 0..1.
export const ICE_SLAM_MS = 750;
const ICE_DEEP = 0x3a78b0;
function shard(g, x, y, h, lean, a) { // one ice shard standing on the floor (bottom at y), h tall, leaning
  for (let i = 0; i < h; i++) {
    const w = Math.max(1, Math.round((1 - i / h) * 4));
    const cx = x + lean * i;
    for (let k = -w; k <= w; k++) g.px(cx + k, y - i, k === -w || i === h - 1 ? C.white : k === w ? ICE_DEEP : C.ice, a);
  }
}
export function iceSlamFx(q, from, to) {
  const g = pen();
  const crack = Math.min(1, q / 0.25), fade = 1 - clamp((q - 0.6) / 0.4);
  // the crack along the floor
  const dx = to.x - from.x, dy = to.y - from.y, n = Math.max(4, Math.round(Math.hypot(dx, dy) / 4));
  let px = from.x, py = from.y;
  for (let i = 1; i <= n * crack; i++) {
    const p = i / n, j = i < n ? (rnd(i * 3 + 7) - 0.5) * 4 : 0;
    const nx = from.x + dx * p + j, ny = from.y + dy * p + j * 0.4;
    g.line(px, py - 1, nx, ny - 1, C.white, 0.8 * fade); g.line(px, py, nx, ny, C.ice2, 0.95 * fade); g.line(px, py + 1, nx, ny + 1, ICE_DEEP, 0.8 * fade);
    if (i % 3 === 0) g.line(nx, ny, nx + (rnd(i) - 0.5) * 8, ny + (rnd(i + 9) - 0.5) * 3, C.ice2, 0.6 * fade); // little side cracks
    px = nx; py = ny;
  }
  // the shards burst up round the hero, then shatter
  const up = clamp((q - 0.18) / 0.14), broke = clamp((q - 0.62) / 0.38);
  if (up > 0 && broke <= 0) {
    for (let i = 0; i < 7; i++) {
      const off = (i - 3) * 4, h = Math.round((15 + rnd(i * 5) * 12) * (1 - Math.abs(i - 3) * 0.14) * up);
      shard(g, to.x + off, to.y + 1 + Math.abs(i - 3) * 0.6, h, (i - 3) * 0.12, 1);
    }
  }
  if (broke > 0) { // shards fly out and fall
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI * (0.1 + 0.8 * rnd(i * 7 + 2)), d = (8 + rnd(i * 7 + 3) * 20) * broke;
      g.px(to.x + Math.cos(a) * d, to.y - 8 + Math.sin(a) * d + broke * broke * 14, [C.white, C.ice, C.ice2, ICE_DEEP][i % 4], 1 - broke);
    }
  }
  // frost puff at the hero's feet as it lands
  if (q < 0.45) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, d = 4 + q * 26; g.px(to.x + Math.cos(a) * d, to.y + Math.sin(a) * d * 0.35, C.white, 1 - q / 0.45); }
  return g.out;
}

// ARMOR PLATES (Frost Warden): ice armor pieces on his body, one per plate left (left and right shoulder pieces, then
// the breastplate), with a glint that runs over them now and then. b = body in char px, left = plates left, t = clock.
export function plateSpots(b) {
  const h = b.y - b.top;
  return [{ x: b.x - b.hw * 0.78, y: b.top + h * 0.32 }, { x: b.x + b.hw * 0.78, y: b.top + h * 0.32 }, { x: b.x, y: b.top + h * 0.52 }];
}
const PAULDRON = [ // an ice shoulder piece with icicles dripping off its edge
  '....xxxxxxx....',
  '..xxxxxxxxxxx..',
  '.xxxxxxxxxxxxx.',
  'xxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxx',
  'x.xx.xxx.xx.x.x',
  'x..x..x...x...x',
  '...x......x....',
];
const BREASTPLATE = [ // an ice breastplate
  'xxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxx',
  '.xxxxxxxxxxxxx.',
  '.xxxxxxxxxxxxx.',
  '..xxxxxxxxxxx..',
  '..xxxxxxxxxxx..',
  '...xxxxxxxxx...',
  '....xxxxxxx....',
];
function plateArt(g, mask, x, y, t, crack) {
  const H = mask.length, W = mask[0].length, x0 = Math.round(x - W / 2), y0 = Math.round(y - H / 2);
  const on = (c, r) => r >= 0 && r < H && mask[r][c] === 'x';
  const glint = (t % 2000) / 2000 * (W + H + 6) - 3;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!on(c, r)) continue;
    let col = C.ice, a = 0.88;
    if (!on(c, r - 1) || !on(c - 1, r)) { col = C.white; a = 1; } // lit top-left edges
    else if (!on(c, r + 1) || !on(c + 1, r)) { col = ICE_DEEP; a = 1; } // shaded bottom-right edges
    if (Math.abs(c + r - glint) < 0.8) { col = C.white; a = 1; } // a glint runs over it
    g.px(x0 + c, y0 + r, col, a);
  }
  if (mask === BREASTPLATE) for (let r = 1; r < H - 2; r++) g.px(x0 + (W >> 1), y0 + r, C.ice2, 0.9); // its middle ridge
  if (crack) g.line(x0 + 3, y0 + 1, x0 + 6, y0 + 4, ICE_DEEP, 0.9);
}
export function platesFx(b, left, t) {
  const g = pen();
  const spots = plateSpots(b);
  for (let k = 0; k < Math.min(left, spots.length); k++) plateArt(g, k < 2 ? PAULDRON : BREASTPLATE, spots[k].x, spots[k].y, t + k * 400, false);
  return g.out;
}

// A plate breaks: it cracks, then bursts into shards that fly out and fall. at = where the plate was, q = 0..1.
export const PLATE_BREAK_MS = 600;
export function plateBreakFx(q, at) {
  const g = pen();
  if (q < 0.15) for (const [ex, ey] of [[-3, -3], [3, 2], [-1, 4], [2, -4]]) g.line(at.x, at.y, at.x + ex, at.y + ey, C.white, 1);
  const p = clamp((q - 0.1) / 0.9);
  for (let i = 0; i < 22; i++) {
    const a = rnd(i * 5 + 1) * Math.PI * 2, d = (4 + rnd(i * 5 + 2) * 16) * Math.sqrt(p);
    const x = at.x + Math.cos(a) * d, y = at.y + Math.sin(a) * d * 0.8 + p * p * 16;
    const col = [C.white, C.ice, ICE_DEEP, C.ice2][i % 4];
    g.px(x, y, col, 1 - p); if (i % 3 === 0) g.px(x + 1, y, col, 1 - p);
  }
  return g.out;
}

// ---- Rask & Vesh (session 43) ----------------------------------------------------------------------
// GANG CHARGE warning (user's pick: no outline): the whole lane (one of the 3 big columns) turns red and blinks faster
// as the charge comes; it reaches `upPx` above his feet so he stands inside it. lane in char px (x1,y1 -> x2,y2, w wide);
// q = 0..1 over the whole wind-up; nothing shows during the first `waitQ` (he is still jumping), t = clock.
const RED = 0xff3a2a, RED2 = 0xffb0a0;
function laneFrame(lane) {
  const dx = lane.x2 - lane.x1, dy = lane.y2 - lane.y1, L = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / L, uy = dy / L;
  return { L, ux, uy, at: (s, k) => ({ x: lane.x1 + ux * s - uy * k, y: lane.y1 + uy * s + ux * k }) };
}
export function chargeLaneFx(q, lane, t, waitQ = 0, upPx = 0) {
  const g = pen();
  if (q < waitQ) return g.out;
  const p = (q - waitQ) / Math.max(0.001, 1 - waitQ);
  const fast = 0.5 + 0.5 * Math.sin(t / (30 + 120 * (1 - p)));
  const x0 = Math.round(Math.min(lane.x1, lane.x2) - lane.w / 2), x1 = Math.round(Math.max(lane.x1, lane.x2) + lane.w / 2);
  const y0 = Math.round(Math.min(lane.y1, lane.y2) - upPx), y1 = Math.round(Math.max(lane.y1, lane.y2));
  const appear = Math.min(1, p * 5); // fades in quickly once he has landed
  g.rect(x0, y0, x1 - x0, y1 - y0, RED, (0.14 + 0.2 * fast) * appear);
  return g.out;
}

// GANG CHARGE dash: a bright streak down the lane behind him (white core, red glow), speed lines and dust, all fading.
// q = 0..1 over CHARGE_TRAIL_MS; the dash itself takes the first `dashQ` of it.
// Drowned Harpooner: the anchor flies out on its rope (hitQ = the part of q it takes), bites with a splash, and the rope
// stays taut while the hero (`to`, where it is right now) is hauled over; at the end the rope drops away.
export function harpoonFx(q, from, to, hitQ, t) {
  const g = pen(), ROPE = 0xc8a878, ROPE2 = 0x7a5a3c, IRON = 0xd8e2e6, IRON2 = 0x7d8f98, WET = 0x9fe6e8;
  const out = clamp(q / hitQ), end = clamp((q - 0.92) / 0.08);
  const head = { x: from.x + (to.x - from.x) * out, y: from.y + (to.mid - from.y) * out };
  const dx = head.x - from.x, dy = head.y - from.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, n = Math.round(d);
  for (let i = 0; i <= n; i += 1) { // a twisted rope: it snakes on the way out, then it is tight
    const k = i / n, w = out < 1 ? Math.sin(k * Math.PI * 3 - t / 45) * 2.5 * Math.sin(k * Math.PI) : 0;
    g.px(from.x + dx * k - uy * w, from.y + dy * k + ux * w + end * 6 * Math.sin(k * Math.PI), i % 3 ? ROPE : ROPE2, 1 - end);
  }
  // the anchor: its shank along the rope, two arms with flukes bent back
  const at = (f, s, c) => g.px(head.x + ux * f - uy * s, head.y + uy * f + ux * s, c, 1 - end);
  for (let f = -4; f <= 2; f++) at(f, 0, f % 2 ? IRON2 : IRON);
  for (const s of [-1, 1]) { at(2, s, IRON); at(1.5, 2 * s, IRON); at(0.5, 3 * s, IRON2); at(-1, 3.5 * s, IRON); }
  for (const s of [-1, 1]) at(-3, s, IRON2);
  const hit = clamp((q - hitQ) / 0.3);
  if (hit > 0 && hit < 1) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i), r = 3 + 11 * hit; g.px(head.x + Math.cos(a) * r, head.y + Math.sin(a) * r * 0.8 + hit * hit * 6, i % 2 ? WET : 0xffffff, 1 - hit); }
  return g.out;
}

// Deep Angler: its lamp flares: rays shoot out of the light and a pale glow washes over the heroes.
export const LAMP_FLARE_MS = 650;
export function lampFlareFx(q, from, targets) {
  const g = pen(), WARM = 0xfff2a8, SEA = 0xb8fff0, a = 1 - q;
  for (let i = 0; i < 16; i++) {
    const an = (i / 16) * Math.PI * 2 + 0.2, r0 = 3 + q * 10, r1 = r0 + (i % 2 ? 9 : 16) * (1 - q * 0.5);
    g.line(from.x + Math.cos(an) * r0, from.y + Math.sin(an) * r0, from.x + Math.cos(an) * r1, from.y + Math.sin(an) * r1, i % 2 ? SEA : WARM, a);
  }
  for (const u of targets) {
    const p = clamp((q - 0.1) / 0.6);
    if (p <= 0 || p >= 1) continue;
    for (let i = 0; i < 14; i++) g.px(u.x + (rnd(i * 5) - 0.5) * u.hw * 3, u.top + rnd(i * 5 + 1) * (u.bot - u.top) - p * 4, i % 3 ? WARM : 0xffffff, 1 - p);
  }
  return g.out;
}

export const CHARGE_TRAIL_MS = 900;
export function chargeTrailFx(q, lane, dashQ = 0.4) {
  const g = pen();
  const f = laneFrame(lane), hw = lane.w / 2;
  const front = Math.min(1, q / dashQ) * f.L; // where he is
  const fade = 1 - clamp((q - dashQ) / (1 - dashQ));
  for (let s = 0; s < front; s++) { // the streak: brightest just behind him
    const near = clamp(1 - (front - s) / 60);
    const a = fade * (0.35 + 0.65 * near);
    for (let k = -4; k <= 4; k++) { const p = f.at(s, k); g.px(p.x, p.y, Math.abs(k) <= 1 ? 0xffffff : Math.abs(k) <= 2 ? RED2 : RED, a * (Math.abs(k) <= 2 ? 1 : 0.55)); }
  }
  for (let i = 0; i < 24; i++) { // speed lines in the lane
    const k = (rnd(i * 3 + 1) - 0.5) * lane.w * 0.9, len = 10 + rnd(i * 3 + 2) * 24, s1 = front - rnd(i * 3 + 3) * 40;
    for (let s = Math.max(0, s1 - len); s < s1; s++) { const p = f.at(s, k); g.px(p.x, p.y, i % 3 ? 0xffffff : RED2, 0.75 * fade * ((s - (s1 - len)) / len)); }
  }
  for (let i = 0; i < 30; i++) { // dust kicked up where his feet hit the floor
    const s = rnd(i * 5 + 7) * front, side = (rnd(i * 5 + 8) - 0.5) * 14;
    const age = clamp((front - s) / 50 + q * 0.4), p = f.at(s, side);
    g.disc(p.x, p.y - age * 3, 1 + age * 2, i % 2 ? 0xb8a68a : 0x8a7a6a, (1 - age) * 0.7 * fade);
  }
  return g.out;
}

// SHADOW KUNAI warning (Vesh, user's pick: a red line per knife): every knife's path shows as a thin blinking red
// line from its clone, drawn out from the clone as the warning starts; lines stop at the floor's bottom (`maxY`).
// knives in char px [{ x1, y1, x2, y2 }]; q = 0..1 over the warning, t = clock.
function segment(g, k, from, to, col, a, maxY = Infinity, thick = 1) { // a part (from..to, 0..1) of a knife's path
  const dx = k.x2 - k.x1, dy = k.y2 - k.y1, L = Math.max(1, Math.hypot(dx, dy));
  for (let s = from * L; s <= to * L; s++) {
    const x = k.x1 + (dx / L) * s, y = k.y1 + (dy / L) * s;
    if (y > maxY) break;
    g.px(x, y, col, a);
    if (thick > 1) g.px(x - dy / L, y + dx / L, col, a * 0.6);
  }
}
export function knifeLinesFx(q, knives, t, maxY = Infinity) {
  const g = pen();
  const grow = Math.min(1, q * 4); // the lines shoot out from the clones
  const fast = 0.5 + 0.5 * Math.sin(t / (30 + 120 * (1 - q)));
  for (const k of knives) segment(g, k, 0, grow, RED, 0.3 + 0.5 * fast, maxY);
  return g.out;
}

// SHADOW KUNAI throw: each knife flies along its path (a big white blade, steel guard, grip; a thick red trail), then
// the trails fade. q = 0..1 over KUNAI_MS; the knives reach the end of their paths at `flyQ`.
export const KUNAI_MS = 560;
export function kunaiFanFx(q, knives, flyQ = 0.6, maxY = Infinity) {
  const g = pen();
  for (const k of knives) {
    const p = clamp(q / flyQ), fade = 1 - clamp((q - flyQ) / (1 - flyQ));
    const dx = k.x2 - k.x1, dy = k.y2 - k.y1, L = Math.max(1, Math.hypot(dx, dy)), ux = dx / L, uy = dy / L;
    const hx = k.x1 + dx * p, hy = k.y1 + dy * p;
    segment(g, k, Math.max(0, p - 22 / L), p, 0xff6a5a, 0.9 * fade, maxY, 2); // the red trail just behind the blade
    segment(g, k, Math.max(0, p - 50 / L), Math.max(0, p - 22 / L), RED, 0.5 * fade, maxY);
    if (p < 1 && hy <= maxY) {
      for (let j = 0; j < 4; j++) { g.px(hx - ux * j, hy - uy * j, j === 0 ? 0xffffff : 0xd8dce6); g.px(hx - ux * j - uy, hy - uy * j + ux, j < 2 ? 0xffffff : 0xb7bcc8); } // 2 px wide blade
      g.px(hx - ux * 4 - uy * 2, hy - uy * 4 + ux * 2, 0xb7bcc8); g.px(hx - ux * 4 + uy, hy - uy * 4 - ux, 0xb7bcc8); // guard
      g.px(hx - ux * 5, hy - uy * 5, 0x3a2614); g.px(hx - ux * 6, hy - uy * 6, 0x3a2614); // grip
    }
  }
  return g.out;
}

// ---- Morthul's crystal (Phylactery) ----------------------------------------------------------------
const CRY = { deep: 0x1f7a3c, mid: 0x5fce52, light: 0x9bee68, pale: 0xd4ff96, white: 0xfbffe8 };
// BEHIND it (user: 'bigger and glowier'): a breathing green light round it and on the floor, light beams, soul sparks rising.
// b = fxBody-like { h } height of the crystal in character pixels (feet at y 0); t = ms.
export function crystalGlowFx(h, t) {
  const g = pen(), beat = 0.5 + 0.5 * Math.sin(t / 330), cy = -h * 0.55;
  for (const [r, a] of [[27, 0.05], [22, 0.08], [17, 0.12]]) g.disc(0, cy, r + beat * 2.5, CRY.mid, a + beat * 0.05);
  for (const [r, a] of [[25, 0.10], [19, 0.16], [12, 0.24]]) for (let y = -Math.round(r * 0.36); y <= r * 0.36; y++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (r * 0.36 + 0.5)) ** 2))); g.rect(-w, y, w * 2 + 1, 1, CRY.mid, a * (0.7 + 0.3 * beat)); }
  for (let i = 0; i < 7; i++) { // beams fan out from the skull and turn slowly
    const an = -Math.PI / 2 + (i - 3) * 0.42 + Math.sin(t / 1700 + i) * 0.12, a = 0.16 + 0.16 * Math.sin(t / 420 + i * 1.9);
    for (let d = 13; d < 33 + (i % 3) * 4; d++) { const k = 1 - (d - 13) / 28; if (k <= 0) break; g.px(Math.cos(an) * d, cy + Math.sin(an) * d, CRY.light, a * k); if (d > 20) g.px(Math.cos(an) * d + 1, cy + Math.sin(an) * d, CRY.light, a * k * 0.6); }
  }
  for (let i = 0; i < 12; i++) {
    const life = 1500 + rnd(i * 7.1) * 900, p = ((t + rnd(i * 3.3) * life) % life) / life, x = (rnd(i * 5.7) - 0.5) * 40 + Math.sin(t / 260 + i) * 1.5, y = 3 - p * (h + 16);
    g.px(x, y, p < 0.4 ? CRY.pale : CRY.light, 1 - p); g.px(x, y + 1, CRY.mid, (1 - p) * 0.6);
  }
  return g.out;
}
// IN FRONT: a band of light slides over the crystal, stars twinkle on its tips.
export function crystalShineFx(h, t) {
  const g = pen(), star = (x, y, k) => { if (k <= 0) return; const r = k > 0.6 ? 3 : 2; for (let i = 1; i <= r; i++) for (const [dx, dy] of [[i, 0], [-i, 0], [0, i], [0, -i]]) g.px(x + dx, y + dy, CRY.pale, k * (1 - i / (r + 1))); g.px(x, y, CRY.white, k); };
  for (const [x, y, s] of [[-1, -h + 1, 0], [-11, -h * 0.58, 700], [10, -h * 0.55, 1300], [3, -h * 0.72, 1900]]) star(x, Math.round(y), Math.sin((((t + s) % 2400) / 700) * Math.PI) * (((t + s) % 2400) < 700 ? 1 : 0));
  return g.out;
}

// DRAGON BARRIER (user: 'a dragon barrier on the crystal'): while the Skeleton Dragon lives, a shell of ghostly dragon SCALES
// closes round the crystal with two folded dragon wings over it. k = 1 whole; `hit` 0..1 = just struck (it lights up).
const BAR = { deep: 0x5a2fb0, mid: 0x8f62e8, light: 0xc3a4ff, pale: 0xeee2ff };
const BAR_WING = [ // the right one (mirrored for the left): claw on top, three long fingers, torn skin between them
  '........p.......',
  '.......pl.......',
  '......lllp......',
  '.....llmmllp....',
  '....llmddmmllp..',
  '...llmdddddmmllp',
  '..llmddddmdddmll',
  '.llmdddddmddddml',
  '.lmddddddmddddml',
  'llmdddmddmdddd.l',
  'lmddddmddmdddd..',
  'lmddddmddmd.dm..',
  'lmdddmdddm..d...',
  'lmdddmddd.......',
  'lmdddmd.d.......',
  'lmddm.d.........',
  'lmddm...........',
  'lmd.............',
  'lm..............',
  'l...............',
];
const BAR_HEAD = [ // seen from the front: two swept horns, brow, burning eyes, snout with teeth
  'p...............p',
  'll.............ll',
  '.lm...........ml.',
  '.llm..mllm...mll.',
  '..llmllllllmmll..',
  '...lllmmmmmlll...',
  '...lmppmlmppml...',
  '...llmpmlmpmll...',
  '....llmlllmll....',
  '.....llmlmll.....',
  '.....lplmlpl.....',
  '......p.l.p......',
];
const barrierIn = (x, y, h) => ((x / 21) ** 2 + ((y + h * 0.5) / (h * 0.62)) ** 2);
export function dragonBarrierFx(h, t, hit = 0, k = 1) {
  const g = pen(), top = -Math.round(h * 1.12);
  const wave = ((t / 1500) % 1) * (h * 1.6); // a shimmer runs up the scales
  for (let y = 4; y >= top; y--) for (let x = -21; x <= 21; x++) {
    const d = barrierIn(x, y, h); if (d > 1) continue;
    const row = Math.floor((y + 200) / 5), sx = (((x + 105 + (row % 2) * 4) % 8) + 8) % 8, sy = (y + 200) % 5;
    const edge = (sy === 4 && sx >= 2 && sx <= 5) || (sy === 3 && (sx === 1 || sx === 6)) || (sy <= 2 && (sx === 0 || sx === 7)); // the round lower lip of a scale
    const near = Math.max(0, 1 - Math.abs(4 - y - wave) / 7), rim = d > 0.8;
    if (rim) g.px(x, y, d > 0.91 ? BAR.light : BAR.mid, (0.6 + 0.4 * hit) * k);
    else if (edge) g.px(x, y, near > 0.4 ? BAR.pale : BAR.mid, (0.08 + d * 0.36 + near * 0.25 + hit * 0.4) * k);
    else g.px(x, y, BAR.deep, (0.02 + d * 0.16 + hit * 0.25) * k);
  }
  // two ghostly dragon wings grow out of the shell's sides, and a horned dragon head watches from the top
  const cols = { l: hit > 0.3 ? BAR.pale : BAR.light, m: BAR.mid, d: BAR.deep, p: BAR.pale }, beat = Math.round(Math.sin(t / 480) * 1.2);
  const stamp = (rows, x0, y0, flip) => rows.forEach((r, y) => [...r].forEach((c, x) => { if (cols[c]) g.px(flip ? -(x0 + x) : x0 + x, y0 + y, cols[c], (c === 'd' ? 0.5 : 0.92) * k); }));
  stamp(BAR_WING, 16, -Math.round(h * 0.98) + beat, false); stamp(BAR_WING, 16, -Math.round(h * 0.98) + beat, true);
  stamp(BAR_HEAD, -8, top - 12, false);
  return g.out;
}
// The soul thread that feeds it: wisps run from the dragon to the crystal. a, b = { x, y } in character pixels.
export function barrierThreadFx(a, b, t) {
  const g = pen(), n = Math.max(8, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 2));
  for (let i = 0; i <= n; i++) { const p = i / n, w = Math.sin(p * 9 - t / 140) * 2.5 * Math.sin(p * Math.PI), run = (p * 3 - t / 500) % 1, lit = (run + 1) % 1 < 0.3; g.px(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p + w, lit ? BAR.pale : BAR.mid, lit ? 0.95 : 0.4); }
  return g.out;
}
// It breaks (the dragon fell): the scales burst off and fall. q = 0..1.
export function barrierBreakFx(h, q) {
  const g = pen();
  for (let i = 0; i < 34; i++) { const an = rnd(i * 2.3) * Math.PI * 2, r = 0.75 + rnd(i) * 0.25, d = 1 + q * (0.5 + rnd(i * 4.1) * 0.7), x = Math.cos(an) * 21 * r * d, y = -h * 0.5 + Math.sin(an) * h * 0.6 * r * d + q * q * 18, c = i % 3 ? BAR.light : BAR.pale, a = 1 - q;
    g.px(x, y, c, a); g.px(x + 1, y, c, a); g.px(x - 1, y - 1, BAR.mid, a); g.px(x + 2, y - 1, BAR.mid, a); g.px(x, y + 1, c, a * 0.8); }
  return g.out;
}

// ---- IGNATIUS (floor 120, ignatius.js) ---------------------------------------------------------------------------------
// His fire's colours (the art's palette) by stage: `wild` = hotter orange, `blue` = the hottest. The iron keeps its colours.
const FORGE = {
  wild: { 0x7a2030: 0xb02a24, 0xc8403a: 0xe8502a, 0xf07850: 0xff8a30, 0xf2b63c: 0xffd048, 0xffe880: 0xfff4b0 },
  blue: { 0x7a2030: 0x23479c, 0xc8403a: 0x3468d0, 0xf07850: 0x4a8cf0, 0xf2b63c: 0x7cc8ff, 0xffe880: 0xd4f6ff },
};
// WILDFIRE: his iron looks a bit red too (user: 'just a bit red to highlight that he's burning'): `share` of the way to `to`.
const REDDEN = { to: 0xd83a22, share: 0.24 };
const mix = (a, b, k) => [16, 8, 0].reduce((n, sh) => n | (Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k) << sh), 0);
export const forgeColor = (flame, c) => (FORGE[flame] && FORGE[flame][c]) ?? (flame === 'wild' ? mix(c, REDDEN.to, REDDEN.share) : c);

// A burning hero's look with the fire turned blue (statusFx draws it in its own fire colours).
const TO_BLUE = { [C.fire]: 0x3f7cf0, [C.fire2]: 0x8fd4ff };
export function blueFlames(look) {
  return { ...look, tint: look.tint && [TO_BLUE[look.tint[0]] ?? look.tint[0], look.tint[1]], draws: look.draws.map(([x, y, w, h, c, a]) => [x, y, w, h, TO_BLUE[c] ?? c, a]) };
}

// HIS FIRE from half health on: `forgeFire(flame, frame)` = one picture of it, as [{ on, front, x, y, draws }] in his own pixels (x, y = its foot).
// `on` = the part it rides on (it moves with that part), `front` = drawn over him instead of behind him. The pictures loop.
// Each fire is a row of tongues that rise, narrow, sway and let go; [part, front, middle x, foot y, half width, height, tongues, thickness,
// bend = how many pixels lower the foot is at its two ends, so it sits on a round shoulder (minus = higher)].
export const FORGE_FIRE_FRAMES = 10, FORGE_FIRE_MS = 90;
// (User: the first version was 'too much fire': low flames, so his body stays clear to see.)
const FIRES = {
  wild: [
    ['body', false, 0, -31, 17, 17, 5, 3], // a low fire behind his back
    ['shoulderL', true, -18.5, -36, 5, 10, 3, 2.3, 4], ['shoulderR', true, 18.5, -36, 5, 10, 3, 2.3, 4],
    ['armL', false, -18.5, -13, 7.5, 13, 5, 2.6, -3], ['armR', false, 18.5, -13, 7.5, 13, 5, 2.6, -3], // round both fists, from behind them
  ],
  blue: [
    ['body', false, 0, -31, 21, 29, 7, 3.8],
    ['shoulderL', true, -18.5, -36, 5.5, 14, 3, 2.6, 4], ['shoulderR', true, 18.5, -36, 5.5, 14, 3, 2.6, 4],
    ['armL', false, -18.5, -13, 8.5, 17, 5, 3, -3], ['armR', false, 18.5, -13, 8.5, 17, 5, 3, -3],
  ],
};
const fireCache = {};
export function forgeFire(flame, frame) {
  const n = ((frame % FORGE_FIRE_FRAMES) + FORGE_FIRE_FRAMES) % FORGE_FIRE_FRAMES, key = flame + n;
  return (fireCache[key] ??= FIRES[flame].map((spec, i) => ({ on: spec[0], front: spec[1], x: spec[2], y: spec[3], draws: fireRow(FORGE[flame], spec, n / FORGE_FIRE_FRAMES, i * 40) })));
}
function fireRow(F, [, , cx, y0, half, high, count, thick, bend = 0], time, seed) {
  const g = pen(), TAU = Math.PI * 2;
  const cols = [F[0x7a2030], F[0xc8403a], F[0xf07850], F[0xf2b63c], F[0xffe880]], from = [0.05, 0.2, 0.4, 0.6, 0.78];
  const tongues = [...Array(count)].map((_, i) => {
    const at = count > 1 ? (i / (count - 1)) * 2 - 1 : 0, beat = 0.5 + 0.5 * Math.sin((time + rnd(seed + i * 7)) * TAU);
    return { x: cx + at * (half - thick) + (rnd(seed + i * 3) - 0.5) * 2, h: high * (1 - 0.45 * at * at) * (0.5 + 0.22 * rnd(seed + i * 5) + 0.28 * beat), ph: rnd(seed + i * 11) * TAU };
  });
  const small = half < 10; // a fire ON him: one closed foot that sits on the metal, and nothing that floats loose beside it (user: 'a bit detached')
  for (let x = Math.floor(cx - half - 3); x <= cx + half + 3; x++) for (let y = 0; y < high; y++) {
    const off = (x + 0.5 - cx) / half, foot = y0 + Math.round(bend * Math.min(1, off * off));
    if (small && Math.abs(off) > 1.1) continue;
    let hot = small && y < 2 && Math.abs(off) <= 1 ? 0.45 : 0;
    for (const t of tongues) {
      const p = y / t.h;
      if (p >= 1) continue;
      const mid = t.x + Math.sin(time * TAU - p * 4.2 + t.ph) * p * thick * 0.85, wide = thick * (p < 0.2 ? 0.75 + p * 1.25 : 1.15 * (1 - p) ** 0.75);
      hot = Math.max(hot, (1 - Math.abs(x + 0.5 - mid) / wide) * (1.15 - 0.75 * p));
    }
    for (let k = 4; k >= 0; k--) if (hot > from[k]) { g.px(x, foot - y, cols[k]); break; }
  }
  if (!small) for (let i = 0; i < Math.ceil(count / 2); i++) { // licks that let go of the top, and sparks
    const q = (time + rnd(seed + i * 13)) % 1, x = cx + (rnd(seed + i * 17) - 0.5) * half * 1.7, y = y0 - high * (0.55 + 0.55 * q);
    if (q < 0.6) { g.rect(x, y, 1, 2, cols[2]); g.px(x + 1, y + 1, cols[1]); } else g.px(x, y, cols[3]);
  }
  return g.out;
}

// A slag bomb bursts: a flash, a ring of fire on the floor and lumps that fly out (x, y, r in char px, q = 0..1).
export const SLAG_BOOM_MS = 620;
export function slagBoomFx(q, x, y, r) {
  const g = pen(), a = 1 - q, cols = [0xffe880, 0xf2b63c, 0xf07850, 0xc8403a];
  if (q < 0.25) g.disc(x, y - 4, 3 + q * 34, q < 0.12 ? 0xfff4d0 : 0xffd048, 1 - q * 2);
  const d = r * Math.min(1, q * 2.2);
  for (let k = 0; k < 3; k++) g.ring(x, y, Math.max(1, d - k), cols[k], a, Math.max(1, d - k) * 0.65);
  for (let i = 0; i < 18; i++) {
    const an = (i / 18) * Math.PI * 2, far = r * (0.4 + 0.6 * rnd(i * 5 + 1)) * Math.sqrt(q);
    g.rect(x + Math.cos(an) * far, y + Math.sin(an) * far * 0.6 - Math.sin(q * Math.PI) * (5 + rnd(i) * 10), 2, 2, i % 3 ? cols[i % 4] : 0x826c74, a);
  }
  return g.out;
}

// SLAG HAMMER (user: 'slag hammer needs like effects too'): the big blow, heavier than his burning punches. A curved white-hot
// swing comes down on the hero, a jagged flash, then a crown of molten slag is thrown up in thick crooked gobs that arc out, drip and
// cool to dark slag. u = the hero's body { x, y (feet), top, mid, hw }, blue = the Blue Flame colours.
export const SLAG_HAMMER_MS = 760;
const SLAG_HOT = [0xfff8dc, 0xffd848, 0xff8a26, 0xd8401c, 0x5e4c56], SLAG_BLUE = [0xf4ffff, 0x9fe8ff, 0x3f9cff, 0x2a50d8, 0x43506e];
export function slagHammerFx(q, u, blue = false) {
  const g = pen(), [core, hot, flame, deep, cold] = blue ? SLAG_BLUE : SLAG_HOT, mid = u.mid;
  const seg = (a, b) => Math.max(0, Math.min(1, (q - a) / (b - a)));
  const down = seg(0, 0.16), fade = 1 - seg(0.1, 0.3);
  if (fade > 0) for (let i = 0; i < 26; i++) { // the streak: a curved swing (never a straight beam: that reads as holy), wide where it lands, ragged at the top
    const k = i / 25, y = mid - (1 - (1 - k) * 0.35) * (1 - k) * 27, bend = (1 - k) * (1 - k) * 15; if (k < down - 0.7 || k > down + 0.4) continue;
    const w = 0.6 + k * 3.6 * (0.7 + rnd(i * 3) * 0.5), sway = (rnd(i * 7) - 0.5) * 2 * (1 - k);
    for (let x = -Math.round(w); x <= Math.round(w); x++) g.px(u.x + bend + x + sway, y, Math.abs(x) < w * 0.45 ? core : Math.abs(x) < w * 0.8 ? hot : flame, fade);
  }
  const s = seg(0.08, 0.42); // the flash: long uneven spikes
  if (s > 0 && s < 1) for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rnd(i) * 0.5, r1 = (9 + rnd(i * 11) * 9) * Math.min(1, s * 3), r0 = r1 * s;
    g.line(u.x + Math.cos(a) * r0, mid + Math.sin(a) * r0 * 0.8, u.x + Math.cos(a) * r1, mid + Math.sin(a) * r1 * 0.8, i % 3 ? hot : core, 1 - s * 0.6);
    g.line(u.x + 1 + Math.cos(a) * r0, mid + Math.sin(a) * r0 * 0.8, u.x + 1 + Math.cos(a) * r1 * 0.7, mid + Math.sin(a) * r1 * 0.56, flame, 1 - s * 0.6);
  }
  const p = seg(0.1, 1); // the gobs, each with a tail that cools behind it
  if (p > 0) for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, far = (7 + rnd(i * 5 + 1) * 17) * side, high = 9 + rnd(i * 3 + 2) * 15, big = i % 3 === 0;
    for (let k = 0; k < 5; k++) {
      const c = Math.min(1, p * (1.05 + rnd(i) * 0.5)) - k * 0.045; if (c <= 0) continue;
      const x = u.x + far * c, y = Math.min(u.y + 1, mid + 2 - Math.sin(c * Math.PI * 0.95) * high + c * c * (u.y - mid)), age = c + k * 0.12;
      const col = age < 0.3 ? core : age < 0.55 ? hot : age < 0.78 ? flame : age < 0.95 ? deep : cold, a = (1 - seg(0.72, 1)) * (1 - k * 0.17);
      g.px(x, y, col, a); if (k < 2) g.px(x + side, y, k ? flame : col, a); if (big && k < 3) { g.px(x, y - 1, col, a); g.px(x - side, y - 1, k ? deep : flame, a); g.px(x + side, y - 1, col, a * 0.9); }
    }
  }
  return g.out;
}
