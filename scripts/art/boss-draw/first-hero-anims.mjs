// THE FIRST HERO (floor 200) MOVES, started again from nothing in ROUND 3. Look = first-hero-art.mjs: the picked look at 3/4 size.
// REFUSED: round 1 ('robotic', 'that swing is bad', 'do not make eye expression'), round 2 ('why u animate it like a sidescroller? also horse
// legs???', 'this round is all bad, do not follow this round'). RULES NOW: the game is seen FROM ABOVE and he FACES THE PLAYER, upright: his middle
// never moves sideways, no side steps, no lunge (the scene does the 'forward'); his EYES NEVER CHANGE; arms and legs are his own TYPED art: they get
// shorter when they point at us, longer when they come down, the forearm is typed standing up or lying out: never a bent stick limb.
// Every move = a few strong poses with their own time (quick into the hit, slow out), not a smooth slide. The cape is the user's, waving.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs   -> docs/proposals/art-redraw/first-hero/anims.json   (review page: EXTRA=)
import fs from 'node:fs';
import { build, part } from '../anim-kit.mjs';
import { canvas, typed, lerp } from './kit.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { HEAD, MANTLE, TORSO, LEG, LEG_AT, SKIRT, CROSS, ARM, SWORD, SWORD_STRAIGHT } from './first-hero-art.mjs';

const { COLOURS, STAR_CLOTH, EDGE, form: shape } = LAYERS;
const DX = 36, UP = 30, COLS = 144, ROWS = 134; // the drawing grid: his own numbers + this margin (room for the slash and the cape)
const form = (f) => shape(f, -34, -28, 104, 70);
const INK = { ...COLOURS, ...STAR_CLOTH, W: 'eef0ff', m: '6468b8', 1: '3f63d8', 2: '6f9bff', 3: 'b4d0ff', 4: 'ffc4ae', 5: 'e2745f', 6: '8f4a78' }; // W = a rune / slash at full light, m = a rune gone out
const hex = (c) => '0x' + String(c).replace(/^(#|0x)/, ''), pal = [...new Set(Object.values(INK).map(hex))], ink = Object.fromEntries(Object.entries(INK).map(([k, c]) => [k, pal.indexOf(hex(c)).toString(36)]));
const OX = -23.5 - DX, OY = -41 - UP; // the drawing grid's corner in character pixels: his middle = 0, his soles = 0

// ---- drawing: layers (typed or a Map of 'x,y' -> letter) onto one grid of palette letters
function picture(layers, dy = 0) {
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  const put = (x, y, c) => { const X = x + DX, Y = y + UP + dy; if (ink[c] && g[Y] && X >= 0 && X < COLS) g[Y][X] = ink[c]; };
  for (const p of layers) { if (p instanceof Map) { for (const [k, c] of p) { const [x, y] = k.split(',').map(Number); put(x, y, c); } continue; }
    const [x, y, rows] = p; rows.forEach((r, j) => [...r].forEach((c, i) => put(x + i, y + j, c))); }
  return g;
}
const swapInk = (layers, map) => layers.map((p) => (p instanceof Map ? new Map([...p].map(([k, c]) => [k, map[c] || c])) : [p[0], p[1], p[2].map((r) => [...r].map((c) => map[c] || c).join('')), p[3]]));
const store = (draw, first) => { const list = [first], pics = [draw(first)]; return { pics, at: (k) => { let i = list.indexOf(k); if (i < 0) { i = list.length; list.push(k); pics.push(draw(k)); } return i; } }; };

const go = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [a, v] = m[i - 1], [b, w] = m[i]; return lerp(v, w, 0.5 - Math.cos(((t - a) / (b - a)) * Math.PI) / 2); } return m.at(-1)[1]; };
const pick = (t, ...m) => { let v = m[0][1]; for (const [a, x] of m) if (t >= a) v = x; return v; };
const wave = (t, ms, s = 0) => Math.sin((t / ms + s) * Math.PI * 2);

// ---- HIS TWO CAPES (user picked '9B': both whole, gold border, no runes): six points each from the shoulder to the tip; poses are mixed, a wave runs to the tip
const CAPES = {
  up: { half: 4.1, ph: 0, rest: [[29, 15], [35.4, 13], [41.8, 11.3], [48.2, 9.8], [54.6, 8.4], [59.6, 7.2]],
    pull: [[29, 16], [35.5, 16.4], [42, 15.8], [48, 14.6], [54, 14], [59.4, 12.8]],   // drawn out flat behind a hard move
    up: [[28.5, 16], [34.6, 11.5], [39.8, 6], [45, 1], [50, -3.5], [54, -8]],           // thrown up while he comes down
    fall: [[28.5, 16.5], [34, 20.5], [37.6, 25.6], [41.4, 31], [46.6, 35.4], [53.4, 37.6]],
    floor: [[28.5, 16.5], [33, 22], [35.4, 28.6], [38.4, 34.6], [45, 37.6], [52.6, 38]] }, // lying on the ground
  low: { half: 3, ph: 0.22, rest: [[31, 18], [35.8, 20.4], [40.6, 22.2], [45.4, 23.9], [50.2, 25.5], [54, 26.6]],
    pull: [[31, 18.5], [36, 20.6], [41, 21.8], [46, 22.2], [51, 22], [55, 21.4]],
    up: [[31, 18], [36.6, 16.4], [42, 13.6], [47, 10.2], [51.4, 6.6], [55, 2.8]],
    fall: [[30, 18], [31.6, 23], [32.6, 28], [34, 32.6], [37, 36.4], [41.6, 38.6]],
    floor: [[30, 18], [31, 23.6], [32, 29.4], [33.2, 34.8], [37, 38.4], [43.6, 39.2]] },
};
const PH = 12, NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// one cape as a Map 'x,y' -> letter. lit 1..3 = a glint runs along the gold; 11..13 = its end burns (the summoning); -1..-3 = the gold goes dull (death)
function oneCape(c, a, b, q, ph, amp, lit, burns) {
  const pts = c[a].map((p, i) => { const u = i / 5; return [lerp(p[0], c[b][i][0], q), lerp(p[1], c[b][i][1], q) + amp * 0.75 * u ** 0.8 * Math.sin((u * 1.15 - ph / PH - c.ph) * Math.PI * 2)]; });
  const line = []; // the points joined by a smooth curve: [x, y, how far along 0..1]
  for (let i = 0; i < 5; i++) for (let k = 0; k < 14; k++) { const t = k / 14, P = (o) => pts[Math.max(0, Math.min(5, i + o))]; line.push([0, 1].map((d) => 0.5 * (2 * P(0)[d] + (P(1)[d] - P(-1)[d]) * t + (2 * P(-1)[d] - 5 * P(0)[d] + 4 * P(1)[d] - P(2)[d]) * t * t + (3 * P(0)[d] - P(-1)[d] - 3 * P(1)[d] + P(2)[d]) * t ** 3)).concat((i + t) / 5)); }
  line.push([...pts[5], 1]);
  const dir = (i) => { const p = line[Math.max(0, i - 6)], n = line[Math.min(line.length - 1, i + 6)], L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [(n[0] - p[0]) / L, (n[1] - p[1]) / L]; }, dirs = line.map((_, i) => dir(i));
  const info = new Map(), m = new Map(), key = (x, y) => `${x},${y}`;
  for (let y = -28; y <= 41; y++) for (let x = 20; x <= 70; x++) { let best = 99, at = 0; for (let i = 0; i < line.length; i++) { const d = (x - line[i][0]) ** 2 + (y - line[i][1]) ** 2; if (d < best || !i) { best = d; at = i; } }
    const [dx, dy] = dirs[at], [px, py, u] = line[at], v = (-(x - px) * dy + (y - py) * dx) / (c.half * (0.72 + 0.45 * Math.sin(0.35 + u * 2.4))), along = (x - px) * dx + (y - py) * dy;
    if (Math.abs(v) > 1 || (at === line.length - 1 && along > -0.6 * v - 1.2 * v * v) || (at === 0 && along < -3)) continue; info.set(key(x, y), [u, v, Math.abs(dx) >= Math.abs(dy)]); }
  for (let n = 0; n < 4; n++) for (const [k, [u]] of [...info]) { const [x, y] = k.split(',').map(Number), at = ([i, j]) => info.has(key(x + i, y + j)); if (u > 0.5 && (NEXT.filter(at).length < 2 || (!at(NEXT[0]) && !at(NEXT[1])) || (!at(NEXT[2]) && !at(NEXT[3])))) info.delete(k); } // no thin horns at the corners
  const has = (x, y) => info.has(key(x, y)), rim = (x, y) => NEXT.some(([i, j]) => !has(x + i, y + j));
  for (const [k, [u, v, flat]] of info) { const [x, y] = k.split(',').map(Number); if (rim(x, y)) { m.set(k, 'e'); continue; }
    const side = flat ? !has(x, y - 2) || !has(x, y + 2) : !has(x - 2, y) || !has(x + 2, y), end = u > 0.93 && (flat ? !has(x + 2, y) : !has(x, y + 2)), fold = Math.abs(v - 0.12 - 0.2 * Math.sin(u * 5 + 1)) < 0.12 && u > 0.12;
    if ((side && u > 0.04) || end) { const upper = v < 0 || end, s = lit > 0 && lit < 10 && u < lit / 3 && u > lit / 3 - 0.5, dull = lit < 0 && u > 1 + lit / 3; m.set(k, dull ? 'G' : s ? (upper ? 'W' : 'w') : upper ? ((x + 2) % 7 < 2 ? 'w' : 'g') : 'G'); }
    else m.set(k, v < -0.45 ? 'u' : v > 0.45 || fold ? 'R' : 'r'); }
  if (burns > 0) for (const [k, [u]] of info) { const [x, y] = k.split(',').map(Number), h = (u - 1 + burns) / 0.45; if (h <= 0) continue; // burning edge, as on his phase 3 capes
    const spark = (n) => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); }; if (rim(x, y)) m.set(k, spark(x * 7 + y * 13 + (ph >> 1) * 31) < h * 0.45 ? '4' : '5'); else if (h > 0.25 && NEXT.some(([i, j]) => rim(x + i, y + j) && has(x + i, y + j))) m.set(k, '6'); }
  return m;
}
function capePic(key) {
  const [a, b, q, ph, amp, lit] = key.split('|').map((v) => (isNaN(v) ? v : Number(v))), n = lit > 10 ? lit - 10 : 0; // one friend = the end of the upper cape burns, two = both, three = the fire climbs higher
  return picture([oneCape(CAPES.low, a, b, q, ph, amp, lit, [0, 0, 0.3, 0.55][n]), oneCape(CAPES.up, a, b, q, ph, amp, lit, [0, 0.3, 0.4, 0.62][n])]);
}

// ---- AN ARM from his typed arm: [mode, short, dx]. down = hanging (short = rows gone because it points at us, dx = the hand moved in, row by row),
// up = forearm standing up beside the hood, out = forearm lying out to the side. hand() = the middle of the fist.
const GONE = [4, 2, 6, 1, 3, 5];
const armRows = (side, short) => ARM[side][2].filter((_, i) => !GONE.slice(0, short).includes(i));
const hand = ([mode, short = 0, dx = 0]) => (mode === 'up' ? [8 + dx, 12 + short] : mode === 'out' ? [4 + short, 24 + dx] : [15 + dx, 31 - short]);
function armLayers(side, [mode, short = 0, dx = 0]) {
  if (mode === 'down') { const rows = armRows(side, short), n = rows.length - 3; return rows.map((row, i) => [ARM[side][0] + Math.round(dx * Math.min(1, Math.max(0, i / (n - 1)))), 22 + i, [row]]); }
  const fore = ARM.L[2].slice(3).filter((_, i) => ![1, 3, 0, 2].slice(0, short).includes(i)), n = fore.length, m = new Map(), put = (x, y, c) => c !== '.' && m.set(`${side === 'L' ? x : 46 - x},${y}`, c);
  if (mode === 'up') { ['NNNNNN', 'nnnnnN', 'NNNNNN'].forEach((row, j) => [...row].forEach((c, i) => put(7 + i, 19 + j, c))); fore.forEach((row, i) => [...row].forEach((c, k) => put(6 + dx + k, 19 - i, c))); }
  else { ['NNNNN', 'nnnnn', 'NNNNN'].forEach((row, j) => [...row].forEach((c, i) => put(10 + i, 23 + j, c))); fore.forEach((row, i) => [...row].forEach((c, k) => put(3 + short + n - 1 - i, 22 + dx + k, c))); }
  return [m];
}
// THE SWORD in the fist (user: 'make it consistent, currently too much change when the sword moves'): ONE typed sword. It is held at 12 fixed angles
// only, and each one is the same pixels turned by a quarter or mirrored, so it never gets longer, shorter, thicker or another shape.
// deg 90 = down, 180 = left, 270 = up; stuck > 0 = its tip is in the ground: only `len` rows of the blade are seen; 2 = its glow is out
const cellsOf = (list, [hx, hy]) => { const m = new Map(); for (const [x, y, rows] of list) rows.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && m.set(`${x + i - hx},${y + j - hy}`, c))); return m; };
const SLANT = cellsOf(SWORD, [15, 31]), STRAIGHT = cellsOf([[-6, 2, SWORD_STRAIGHT]], [0, 0]);
const TURN = { 90: (x, y) => [x, y], 270: (x, y) => [x, -y], 180: (x, y) => [-y, x], 0: (x, y) => [y, x], 117: (x, y) => [x, y], 63: (x, y) => [-x, y], 243: (x, y) => [x, -y], 297: (x, y) => [-x, -y], 153: (x, y) => [-y, -x], 207: (x, y) => [-y, x], 27: (x, y) => [y, -x], 333: (x, y) => [y, x] };
const angle = (deg) => Object.keys(TURN).map(Number).reduce((v, w) => (Math.abs(((w - deg + 540) % 360) - 180) < Math.abs(((v - deg + 540) % 360) - 180) ? w : v));
function swordAt([hx, hy], deg, len = 0, stuck = 0) { const a = angle(deg), out = new Map(); for (const [k, c] of a % 90 ? SLANT : STRAIGHT) { const [x, y] = k.split(',').map(Number); if (stuck && y > 3 + len) continue; const [X, Y] = TURN[a](x, y); out.set(`${hx + X},${hy + Y}`, c); } return [out]; }
const swordArm = (key) => { const [arm, sw] = key === 'still' ? [['down', 0, 0], null] : JSON.parse(key), blade = swordAt(hand(arm), ...(sw || [117])); return picture([...((sw || [])[2] > 1 ? swapInk(blade, { y: 'd' }) : (sw || [])[3] ? swapInk(blade, sw[3] > 1 ? { y: 'W', a: 't', b: 't', c: 't', d: 'm' } : { y: 'W', a: 't' }) : blade), ...armLayers('L', arm)]); };
const freeArm = (key) => key.includes('cross') ? picture([]) : picture(armLayers('R', key === 'still' ? ['down', 0, 0] : JSON.parse(key)));

// ---- THE SLASH, seen from above: pieces of rings round him, each [centre x, y, width, height, from, to in degrees, age 0..2, even = thick in the middle, turned, thickness]
const slashPic = (key) => { if (key === 'none') return picture([]); const given = JSON.parse(key), m = new Map();
  for (const [cx, cy, rx, ry, from, to, age, even, turned = 0, fat = 0.36] of typeof given[0] === 'number' ? [given] : given) { const lo = Math.min(from, to), T = (turned * Math.PI) / 180;
    for (let y = -28; y < 102; y++) for (let x = -35; x < 106; x++) { const ux = (x - cx) * Math.cos(T) + (y - cy) * Math.sin(T), uy = -(x - cx) * Math.sin(T) + (y - cy) * Math.cos(T), X = ux / rx, Y = uy / ry; let a = (Math.atan2(Y, X) * 180) / Math.PI; while (a < lo) a += 360; const p = (a - from) / (to - from), d = Math.hypot(X, Y), tail = even ? 0 : age * 0.3; if (p < tail || p > 1) continue;
      const thick = fat * (1 - age * 0.28) * Math.sin(((p - tail) / (1 - tail)) * Math.PI * (even ? 1 : 0.72)) ** 0.8; if (d > 0.985 || d < 1 - thick) continue; m.set(`${x},${y}`, age < 2 && d < 1 - thick * 0.15 && d > 1 - thick * 0.62 ? 'W' : 't'); } }
  return picture([m]); };

// ---- THE BLUE SWORD he summons: his own sword made of rune light. key = list of [x, y of its grip, degrees, rows of it that are there, tail behind it]
const ghostPic = (key) => { if (key === 'none') return picture([]); const layers = [];
  for (const [x, y, deg, rows = 99, tail = 0] of JSON.parse(key)) { const a = angle(deg), m = new Map(), T = tail && new Map();
    for (const [k, c] of a % 90 ? SLANT : STRAIGHT) { const [u, v] = k.split(',').map(Number); if (v > rows) continue; const [X, Y] = TURN[a](u, v); m.set(`${x + X},${y + Y}`, v === rows ? 'W' : { d: '1', a: '3', b: '2', c: '2', y: 'W', G: '1', g: '2', w: '3' }[c] || c); }
    if (T) { for (let i = 0; i < tail; i++) for (const w of i < tail * 0.4 ? [-3, -2, 0, 2, 3] : i < tail * 0.75 ? [-2, 0, 2] : [0]) T.set(`${x + w},${y + 1 - i}`, i < tail * 0.35 && !w ? '3' : i < tail * 0.6 ? '2' : '1'); layers.push(T); }
    layers.push(m); }
  return picture(layers); };
// ---- POWER GATHERING for the big slash (user: 'more cinematic on the visual, like power particles gathering'): motes of rune light curl in from far
// away and vanish into the blade. key = [stage 1..4, step 0..11] (a loop), ['in', 0..3] = everything rushes in at once, ['star', 0..3] = the glint,
// ['burst', 0..8] = sparks thrown out in front of him. Drawn round the raised blade (AT); the other version moves the whole picture.
const AT = [9, 5], STEPS = 12;
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const powerPic = (key) => { if (key === 'none') return picture([]); const [stage, step] = JSON.parse(key), m = new Map(), dot = (x, y, c) => m.set(`${Math.round(x)},${Math.round(y)}`, c);
  const path = (i, u, far) => { const r = far * (1 - u ** 1.7), a = rnd(i) * Math.PI * 2 + u * 1.5; return [AT[0] + Math.cos(a) * r, AT[1] + Math.sin(a) * r * 0.92]; };
  const mote = (i, u, far, long) => { for (let k = long; k >= 0; k--) { const w = u - k * 0.011; if (w <= 0) continue; const [x, y] = path(i, w, far); dot(x, y, k > long * 0.6 ? '1' : k > long * 0.25 ? '2' : u > 0.55 ? 'W' : '3'); }
    if (i % 4 === 0 && u > 0.12 && u < 0.7) { const [x, y] = path(i, u, far); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, '2'); dot(x, y, 'W'); } };
  if (stage === 'star') { const n = [7, 15, 10, 4][step]; for (let k = -n; k <= n; k++) { const c = Math.abs(k) > n * 0.65 ? '2' : Math.abs(k) > n * 0.35 ? '3' : 'W'; dot(AT[0] + k, AT[1] - 4, c); dot(AT[0], AT[1] - 4 + k, c); if (Math.abs(k) < n * 0.3) { dot(AT[0] + k, AT[1] - 4 + k, '3'); dot(AT[0] + k, AT[1] - 4 - k, '3'); } }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(AT[0] + a, AT[1] - 4 + b, 'W'); }
  else if (stage === 'burst') for (let i = 0; i < 46; i++) { const u = (step + 1) / 9, life = 0.45 + rnd(i + 50) * 0.55; if (u > life) continue; const a = (-10 + rnd(i + 9) * 200) * (Math.PI / 180), v = 26 + rnd(i + 20) * 34; for (let k = u < life * 0.6 ? 4 : 1; k >= 0; k--) { const d = 1 - (1 - Math.max(0, u - k * 0.018)) ** 2; dot(23 + Math.cos(a) * (10 + d * v), 36 + Math.sin(a) * (4 + d * v * 0.95), k > 2 ? '1' : u > life * 0.7 ? '2' : k ? '3' : 'W'); } }
  else if (stage === 'in') for (let i = 0; i < 64; i++) mote(i, 0.12 + step * 0.2 + rnd(i + 80) * 0.42 < 0.98 ? 0.12 + step * 0.2 + rnd(i + 80) * 0.42 : 0, 36, 8 + Math.floor(rnd(i + 90) * 12));
  else { const [n, far, long] = [[9, 24, 2], [20, 29, 5], [36, 33, 9], [54, 34, 13]][stage - 1]; for (let i = 0; i < n; i++) mote(i, (step / STEPS + rnd(i + 40)) % 1, far * (0.75 + rnd(i + 60) * 0.25), long); }
  return picture([m]); };
// the floor under him while he charges: broken circles of light shrink towards his feet and motes lift off the floor; ['wave', 0..5] = one circle runs outwards at the hit
const floorPic = (key) => { if (key === 'none') return picture([]); const [stage, step] = JSON.parse(key), m = new Map(), dot = (x, y, c) => m.set(`${Math.round(x)},${Math.round(y)}`, c);
  const circle = (r, c, gap, turn) => { for (let a = 0; a < 360; a += 1) if ((a + turn) % gap < gap * 0.62) dot(23 + Math.cos((a * Math.PI) / 180) * r, 38 + Math.sin((a * Math.PI) / 180) * r * 0.42, c((a + turn) % gap)); };
  if (stage === 'wave') { const w = 16 + step * 8; circle(w, () => (step < 3 ? 'W' : '2'), 60, step * 9); circle(w - 2, () => (step < 3 ? '2' : '1'), 60, step * 9); return picture([m]); }
  for (let q = 0; q < (stage > 2 ? 2 : 1); q++) { const u = (step / STEPS + q / 2) % 1, r = 36 - u * 24; circle(r, (g) => (u > 0.6 ? (g < 18 ? '3' : '2') : u > 0.25 ? '2' : '1'), 45, u * 30); }
  for (let i = 0; i < stage * 6; i++) { const u = (step / STEPS + rnd(i + 7)) % 1, a = rnd(i + 33) * 6.283, x = 23 + Math.cos(a) * (14 + rnd(i + 3) * 18), y = 38 + Math.sin(a) * 12 - u * (10 + stage * 4); dot(x, y, u < 0.5 ? '3' : u < 0.8 ? '2' : '1'); if (u < 0.6) dot(x, y + 1, '1'); }
  return picture([m]); };
const crossPic = (key) => (key === 'none' ? picture([]) : picture([[CROSS[0], CROSS[1] + Number(key), CROSS[2]]]));

// ---- A LEG from the front: a typed pose (first-hero-art.mjs LEG), its hip `sink` lower; walking poses lose a thigh row when he sinks, so the foot stays
const SINK = { '-2': 'tall2', '-1': 'tall1', 0: 'stand', 1: 'bend1', 2: 'bend2', 3: 'bend3', 4: 'bend4', 5: 'kneel', 6: 'kneel2' };
const legPic = (side) => (key) => { const [name, sink] = key.split('|'), step = !Object.values(SINK).includes(name), rows = LEG[name].filter((_, i) => !(step && +sink > 0 && i === 2)), swap = { a: 'c', c: 'a' };
  return picture([side === 'L' ? [LEG_AT[0], LEG_AT[1] + +sink, rows] : [46 - LEG_AT[0] - 8, LEG_AT[1] + +sink, rows.map((q) => [...q].reverse().map((c) => swap[c] || c).join(''))]]); };

// ---- HEAD and MANTLE pictures (runes normal, lit, out)
// eyes: 0 = open, 1 = half closed (only the lower row is left), 2 = the last bit of light, 3 = closed. ONLY for his death and the start of the armour break
// (user: 'phase one death needs eyes close in the end. then the armor break starts with no eyes'); everywhere else his eyes never change
const LIDS = [(r) => r, (r, i) => (i === 10 ? r.replace(/y/g, 'k') : r), (r, i) => r.replace(/y/g, i === 10 ? 'k' : '6'), (r) => r.replace(/y/g, 'k')];
const headPic = (map, eyes = 0) => picture(swapInk([[HEAD[0], HEAD[1], HEAD[2].map(LIDS[eyes])]], map));
const chestPic = (map) => picture(swapInk(MANTLE, map));

// the waist cloth: key = sink | sway (the hem follows the foot that comes forward, one pixel row by row)
const skirtPic = (key) => { const [sink, sway] = key.split('|').map(Number); return picture(SKIRT[2].map((q, i) => [SKIRT[0] + (i > 5 ? sway : i > 3 ? Math.sign(sway) : 0), SKIRT[1] + sink + i, [q]]).filter(([, y]) => y < 41)); };

export function firstHero() {
  const skirt = store(skirtPic, '0|0');
  const cape = store(capePic, 'rest|rest|0|0|3|0'), armL = store(swordArm, 'still'), armR = store(freeArm, 'still'), slash = store(slashPic, 'none'), ghost = store(ghostPic, 'none'), cross = store(crossPic, 'none'), power = store(powerPic, 'none'), floor = store(floorPic, 'none'), legL = store(legPic('L'), 'stand|0'), legR = store(legPic('R'), 'stand|0');
  // ---- one pose, whole pixels: y = how far he sinks; top / head / arms = the same for those parts when they come later; feet [left, right] = walking poses; L, R = arms; sw = sword [deg, len, stuck]
  const he = ({ y = 0, hips = y, top = y, head = top, arms = top, feet = null, L = ['down', 0, 0], sw = null, R = ['down', 0, 0], glow = 0, c = ['rest', 'rest', 0, 0], cut = 'none', blue = null, power: pw = null, floor: fl = null, eyes = 0 }) => {
    head = Math.max(top, Math.min(top + 5, head)); // never off his shoulders
    const i = Math.round, still = (a) => a[0] === 'down' && !a[1] && !a[2], o = {}, [a, b, m, ph, amp = 3, lit = 0] = c, mix = i(m * 4) / 4;
    o.cape = [0, 0, i(top), cape.at([mix === 1 ? b : a, mix === 0 ? a : b, mix === 1 ? 0 : mix, ((Math.floor(ph * PH + 0.001) % PH) + PH) % PH, amp, lit].join('|'))];
    o.legL = [0, 0, 0, legL.at(`${feet ? feet[0] : SINK[i(hips)]}|${i(hips)}`)]; o.legR = [0, 0, 0, legR.at(`${feet ? feet[1] : SINK[i(hips)]}|${i(hips)}`)]; o.torso = [0, 0, i(y)]; { const front = (f) => f === 'land' || f === 'reach'; o.skirt = [0, 0, 0, skirt.at(`${i(hips)}|${!feet ? 0 : front(feet[0]) ? -1 : front(feet[1]) ? 1 : 0}`)]; }
    o.armL = [0, 0, i(arms), armL.at(still(L) && !sw ? 'still' : JSON.stringify([L, sw]))]; o.armR = [0, 0, i(arms), armR.at(still(R) ? 'still' : JSON.stringify(R))];
    o.power = [0, pw?.[2] || 0, pw?.[3] || 0, power.at(pw ? JSON.stringify(pw.slice(0, 2)) : 'none')]; o.floor = [0, 0, 0, floor.at(fl ? JSON.stringify(fl) : 'none')];
    o.ghost = [0, 0, 0, ghost.at(blue ? JSON.stringify(blue) : 'none')]; o.cross = [0, 0, i(arms), cross.at(R[0] === 'cross' ? String(R[1] || 0) : 'none')];
    o.slash = [0, 0, 0, slash.at(cut === 'none' ? cut : JSON.stringify(cut))]; o.mantle = [0, 0, i(top), glow]; o.head = [0, 0, i(head), glow + eyes * 4]; return o;
  };
  const film = (length, step, f, hitAt) => { const n = Math.round(length / step); return { length, hitAt, keys: Array.from({ length: n + 1 }, (_, k) => [(length * k) / n, 'hold', he(f((length * k) / n))]) }; };
  // a move as poses: [time, pose]; the cape waves on under it (its own list of [time, pose, mix])
  const poses = (length, list, cp, hitAt) => film(length, 20, (t) => { const p = pick(t, ...list), [, a, m] = cp.reduce((v, w) => (t >= w[0] ? w : v), cp[0]), later = pick(t - 40, ...list); const beat = Math.floor(t / 60) % STEPS; return { ...p, ...(p.charge ? { power: [p.charge, beat, ...(p.at || [])], floor: p.charge > 1 ? [p.charge, beat] : null } : {}), top: p.top ?? p.y ?? 0, head: p.head ?? later.y ?? 0, c: ['rest', a, m, p.sway ? Math.max(0, t - p.sway[0]) / 1400 : t / 1200, p.sway ? p.sway[1] : 3, p.lit || 0] }; }, hitAt);
  const D = (s = 0, dx = 0) => ['down', s, dx], UP_ = (s = 0, dx = 0) => ['up', s, dx], OUT = (s = 0, dy = 0) => ['out', s, dy];
  const CHOP = (to, age) => [13, 23, 14, 22, 285, to, age], SWEEP = (to, age) => [17, 30, 23, 13, -8, to, age];

  // SPELL poses: both hands on the sword, its tip in the ground; RING = a wave of rune light running out over the floor in front of him
  const GRIP = (y, more = {}) => ({ y, L: D(5, 8), R: D(5, -8), sw: [90, 13 - y, 1], ...more }), RING = (w, age) => [23, 37, w, w * 0.32, -6, 186, age, 1];
  const LET_GO = (t, lit = 3) => [[t, GRIP(3, { lit, glow: lit > 10 ? 3 : 1 })], [t + 120, GRIP(2)], [t + 200, { y: 1, L: D(4, 4), sw: [117], R: D(3, -3) }], [t + 270, { y: 1, L: D(2, 1), sw: [117], R: D(1) }], [t + 340, {}]];

  const X = (dy = 0) => ['cross', dy], LEFT = { y: 1, L: OUT(), sw: [180], R: D(3) }, RIGHT = { y: 2, L: D(5, 6), sw: [0], R: D(4) }, RIGHTLOW = { y: 2, L: D(5, 5), sw: [27], R: D(4) }, HIGH = { y: 0, L: UP_(), sw: [270], R: D(3) }, DOWN = { y: 3, L: D(2, 3), sw: [90], R: D(4) }, MID = { y: 2, L: D(5, 2), sw: [90], R: D(4) }, LOWLEFT = { y: 2, L: D(4, -1), sw: [153], R: D(4) };
  // BARRAGE: his slices one after the other, each in another direction: [pose after the slice, its ring]
  const SLICES = [[LEFT, [17, 30, 25, 14, -8, 190]], [RIGHT, [23, 29, 27, 15, 192, -10, 0, 0, -16]], [DOWN, [14, 23, 16, 24, 285, 82]], [HIGH, [13, 23, 18, 25, 80, 285]], [RIGHTLOW, [24, 27, 28, 19, 215, 5, 0, 0, 18]], [LEFT, [19, 29, 27, 16, -14, 188, 0, 0, 14]], [DOWN, [18, 23, 21, 26, 290, 70, 0, 0, -8]], [RIGHT, [23, 30, 30, 16, 190, -8, 0, 0, -8]], [LOWLEFT, [20, 27, 29, 21, -30, 170, 0, 0, 22]], [HIGH, [12, 23, 18, 26, 85, 290]]];
  const aged = (ring, age, fat = 0.36) => [ring[0], ring[1], ring[2], ring[3], ring[4], ring[5], age, 0, ring[8] || 0, fat];
  // every slice: a quick pass through the middle, the cut, and the one before still fading; keep = all marks stay in the air
  const flurry = (t0, step, keep) => SLICES.flatMap(([pose, ring], i) => { const t = t0 + i * step, before = SLICES[i - 1], old = keep ? SLICES.slice(0, i).map((q) => aged(q[1], 1, 0.13)) : before ? [aged(before[1], 2)] : [], on = { lit: 3, glow: 1 };
    return [[t, { ...MID, ...on, ...(old.length ? { cut: old } : {}) }], [t + 20, { ...pose, ...on, cut: [...old, aged(ring, 0)] }], [t + 60, { ...pose, ...on, cut: [...(keep ? old : []), aged(ring, 1)] }]]; });
  const HOME = (t) => [[t, { y: 2, L: D(3, 2), sw: [90], R: D(3) }], [t + 90, { y: 1, L: D(2, 1), sw: [117], R: D(2) }], [t + 170, { y: 1, L: D(1), sw: [117], R: D(1) }], [t + 240, {}]], CAPE_HOME = (t) => [[t, 'pull', 0.5], [t + 110, 'pull', 0.25], [t + 220, 'rest', 0]];
  // THROW: his free hand goes up beside the hood; row by row a sword of blue light grows out of it
  const CALL = (y, more = {}) => ({ y, R: UP_(), L: D(1), ...more }), grow = (rows) => [[38, 11, 270, rows]], three = (n, rows) => [[38, 11, 270], [47, 5, 270], [56, 11, 270]].slice(0, n + 1).map((q, i) => (i === n ? [...q, rows] : q));
  const FLUNG = { y: 3, R: D(4, -4), L: D(3, -1), sw: [153], lit: 3, glow: 1 }, FLY = [[31, 30, 8], [30, 43, 16], [29, 58, 22], [28, 75, 26]], flight = (x, i) => (i < 0 || i > 3 ? [] : [[x + FLY[i][0] - 31, FLY[i][1], 90, 99, FLY[i][2]]]);
  // BIG SLASH: both hands on the hilt beside his hood
  const TWO = (y, sw = [270], more = {}) => ({ y, L: UP_(0, 2), R: X(), sw, ...more }), SIDE = (y, sw = [180], more = {}) => ({ y, L: OUT(3, -1), R: X(5), sw, ...more }), charged = (n) => [undefined, 0, 0, n];
  // the long charge, the same for both versions: hold(y, blade light, more) = his pose; at = where the blade is. Slow motes, then more and more, everything
  // rushes in, one glint, and a moment of dead silence before the cut.
  const CHARGE = (hold, at) => { const on = { at, lit: 3, glow: 1 }, pulse = (t0, t1, y, a, b, more) => Array.from({ length: Math.ceil((t1 - t0) / 120) }, (_, k) => [t0 + k * 120, hold(y, k % 2 ? a : b, more)]), one = (stage, n) => ({ ...on, power: [stage, n, ...at] });
    return [[600, hold(0, 0, { at, charge: 1 })], [1100, hold(1, 0, { at, charge: 1, lit: 1 })], [1500, hold(1, 0, { at, charge: 2, lit: 1 })], [1900, hold(1, 1, { at, charge: 2, lit: 2 })], [2300, hold(2, 1, { at, charge: 3, lit: 2 })], ...pulse(2700, 3180, 2, 2, 1, { ...on, charge: 3 }), ...pulse(3180, 3780, 3, 1, 2, { ...on, charge: 4 }),
      ...[0, 1, 2, 3].map((n) => [3780 + n * 60, hold(3, 2, one('in', n))]), ...[0, 1, 2, 3].map((n) => [4020 + n * 60, hold(3, 2, one('star', n))]), [4260, hold(3, 2, { lit: 3, glow: 1 })]]; };
  // sparks and a circle on the floor from the moment of the cut on, laid under a list of poses
  const BLAST = (t0, list) => { const times = [...new Set([...list.map((q) => q[0]), ...Array.from({ length: 9 }, (_, k) => t0 + k * 60), t0 + 540])].sort((a, b) => a - b); return times.map((t) => { const k = Math.floor((t - t0) / 60), pose = pick(t, ...list); return [t, { ...pose, ...(k >= 0 && k < 9 ? { power: ['burst', k] } : {}), ...(k >= 0 && k < 6 ? { floor: ['wave', k] } : {}) }]; }); };
  const GIANT = (k, age, dy = 0, fat = 0.42) => [23, 20 + dy, 30 * k, 22 * k, -14, 194, age, 1, 0, fat];

  // a list of poses with the light of his capes on its own times
  const LIT_AT = (list, lits, eyes = [[0, 0]], sway = [[0, 3]]) => [...new Set([...list, ...lits, ...eyes, ...sway].map((q) => q[0]))].sort((x, y) => x - y).map((t) => [t, { ...pick(t, ...list), lit: pick(t, ...lits), eyes: pick(t, ...eyes), sway: [sway[1]?.[0] || 0, pick(t, ...sway)] }]);
  // dead on his knees (= the end of his death), a jolt goes through him, and the long way up until he stands, shakes and is still
  const KNEEL = { y: 5, L: D(5, 8), R: D(5, -8), sw: [90, 9, 2], head: 8 }, DEAD = { ...KNEEL, head: 9, glow: 2 }, JOLT = { ...KNEEL, y: 6, head: 8, sw: [90, 9, 1] };
  const RISE = (t0) => [[0, { ...KNEEL, sw: [90, 9, 1], head: 7 }], [400, { ...KNEEL, y: 4, head: 5, sw: [90, 10, 1] }], [800, { ...KNEEL, y: 3, head: 4, sw: [90, 10, 1] }], [1160, { ...KNEEL, y: 2, head: 3, sw: [90, 12, 1] }], [1460, { y: 1, L: D(4, 4), sw: [117], R: D(3, -3) }], [1680, { y: 1, L: D(2, 1), sw: [117], R: D(1) }], [1880, {}],
    ...Array.from({ length: 7 }, (_, i) => [2040 + i * 120, { y: i % 2 ? 2 : 1, L: D(1 + (i % 2)), sw: [117], R: D(2 - (i % 2)) }]), [2880, {}]].map(([t, p]) => [t0 + t, p]);
  const RISE_CAPE = (t0) => [[400, 'floor', 0.75], [800, 'floor', 0.5], [1160, 'floor', 0.25], [1460, 'rest', 0], [1900, 'up', 0.25], [2400, 'up', 0.5]].map(([t, ...q]) => [t0 + t, ...q]);

  const clips = {
    // He stands and waits: a slow breath goes up through shoulders, head and hands one after the other; the cape waves; now and then a glint runs along the gold border of his capes.
    idle: film(9600, 80, (t) => { const b = (ms) => (Math.sin(((t - ms) / 3200) * Math.PI * 2) > 0 ? 1 : 0), k = Math.floor((t - 5600) / 400); return { y: 0, top: b(0), head: b(160), arms: b(320), glow: t > 6000 && t < 7200 ? 1 : 0, c: ['rest', 'rest', 0, t / 1600, 3, [1, 2, 3, 3][k] || 0] }; }),
    // WALK towards us: a foot lifts, comes down nearer (lower on the screen), then slides back under him; he sinks on each landing; the hand of the other side comes forward.
    walk: film(960, 40, (t) => {
      const foot = (s) => pick((t / 960 + s) % 1, [0, 'land'], [0.2, 'under'], [0.38, 'toe'], [0.5, 'lift'], [0.62, 'knee'], [0.84, 'reach']), bob = (ms) => 0.5 + 0.7 * Math.cos(((t - ms) / 480) * Math.PI * 2 - 0.7), swing = (s) => Math.round(1 - 1 * Math.cos((t / 960 + s) * Math.PI * 2 - 0.5));
      return { y: bob(0), top: bob(40), head: bob(80), arms: bob(60), feet: [foot(0), foot(0.5)], L: D(swing(0.5)), R: D(swing(0)), c: ['rest', 'rest', 0, t / 960, 3] };
    }),
    // CHOP: sinks and gathers; the sword goes up beside his hood and WAITS; then straight down in front of him with all his weight; he stays down in it a moment.
    attack: poses(900, [
      [0, {}], [40, { y: 1, L: D(2), sw: [117], R: D(1) }], [90, { y: 2, L: D(4), sw: [153], R: D(2) }], [150, { y: 2, L: UP_(4), sw: [207], R: D(3) }], [200, { y: 1, L: UP_(2), sw: [243], R: D(3) }],
      [240, { y: -1, L: UP_(), sw: [270], R: D(2), glow: 1 }], [290, { y: -2, L: UP_(), sw: [270], R: D(2), glow: 1 }], [390, { y: -1, L: UP_(1), sw: [270], R: D(2), glow: 1 }],
      [410, { y: 2, L: D(5, -1), sw: [180], R: D(3), glow: 1, cut: CHOP(165, 0) }], [440, { y: 3, L: D(2, 3), sw: [90], R: D(4), glow: 1, cut: CHOP(82, 0) }], [490, { y: 3, L: D(2, 3), sw: [90], R: D(4), glow: 1, cut: CHOP(82, 1) }], [540, { y: 2, L: D(2, 3), sw: [90], R: D(4), glow: 1, cut: CHOP(82, 2) }],
      [590, { y: 2, L: D(2, 3), sw: [90], R: D(3) }], [700, { y: 2, L: D(2, 2), sw: [90], R: D(2) }], [760, { y: 2, L: D(2, 1), sw: [117], R: D(2) }], [810, { y: 1, L: D(1), sw: [117], R: D(1) }], [860, {}],
    ], [[0, 'rest', 0], [90, 'fall', 0.25], [240, 'rest', 0], [430, 'up', 0.25], [470, 'up', 0.5], [520, 'up', 0.75], [640, 'up', 0.5], [720, 'up', 0.25], [800, 'rest', 0]], 440),
    // SWEEP: draws the sword in across his waist and waits; then round in front of him to the other side, the arm stretched out.
    attack_2: poses(900, [
      [0, {}], [40, { y: 1, L: D(1, 2), sw: [90] }], [90, { y: 2, L: D(2, 4), sw: [63], R: D(2) }], [140, { y: 2, L: D(4, 5), sw: [27], R: D(3) }], [190, { y: 2, L: D(5, 6), sw: [0], R: D(4), glow: 1 }], [280, { y: 2, L: D(5, 7), sw: [0], R: D(4), glow: 1 }],
      [370, { y: 2, L: D(3, 4), sw: [63], R: D(3), glow: 1, cut: SWEEP(75, 0) }], [395, { y: 2, L: D(2, 0), sw: [117], R: D(2), glow: 1, cut: SWEEP(130, 0) }], [420, { y: 1, L: OUT(), sw: [180], R: D(2), glow: 1, cut: SWEEP(190, 0) }], [470, { y: 1, L: OUT(), sw: [180], R: D(2), glow: 1, cut: SWEEP(190, 1) }], [520, { y: 1, L: OUT(), sw: [180], R: D(2), glow: 1, cut: SWEEP(190, 2) }],
      [570, { y: 1, L: OUT(), sw: [180], R: D(2) }], [680, { y: 2, L: OUT(2), sw: [180], R: D(2) }], [730, { y: 2, L: D(4, -2), sw: [153], R: D(1) }], [790, { y: 1, L: D(2), sw: [117] }], [850, {}],
    ], [[0, 'rest', 0], [380, 'pull', 0.25], [420, 'pull', 0.75], [560, 'pull', 0.5], [660, 'pull', 0.25], [760, 'rest', 0]], 410),
    // SPELL (a gesture only): he sets the sword down in front of him with both hands; the runes on his cape light up one after the other and the cape
    // starts to rise; then he lifts the sword a little and rams it into the floor: a wave of light runs out.
    windup_spell: poses(960, [
      [0, {}], [40, { y: 1, L: D(2), sw: [117], R: D(1) }], [100, { y: 1, L: D(4, 3), sw: [117], R: D(3, -2) }], [160, { y: 1, L: D(5, 6), sw: [90], R: D(5, -5) }], [220, GRIP(1)],
      [400, GRIP(1, { lit: 1 })], [560, GRIP(1, { lit: 2 })], [720, GRIP(2, { lit: 3, glow: 1 })],
    ], [[0, 'rest', 0], [420, 'up', 0.25], [600, 'up', 0.5], [780, 'up', 0.75]]),
    release_spell: poses(860, [
      [0, GRIP(2, { lit: 3, glow: 1 })], [40, GRIP(0, { sw: [90], lit: 3, glow: 1 })], [80, GRIP(-1, { sw: [90], lit: 3, glow: 1 })], [160, GRIP(3, { lit: 3, glow: 1, cut: RING(15, 0) })], [205, GRIP(3, { lit: 3, glow: 1, cut: RING(23, 0) })],
      [250, GRIP(3, { lit: 3, glow: 1, cut: RING(30, 1) })], [300, GRIP(3, { lit: 3, glow: 1, cut: RING(35, 2) })], ...LET_GO(350),
    ], [[0, 'up', 0.75], [160, 'up', 1], [320, 'up', 0.75], [440, 'up', 0.5], [540, 'up', 0.25], [640, 'rest', 0]], 160),
    // SPELL 2: he holds the sword up beside his hood while the runes light up; then he brings it down into the floor in front of him with both hands.
    windup_spell_2: poses(960, [
      [0, {}], [40, { y: 1, L: D(1), sw: [117], R: D(1) }], [90, { y: 2, L: D(4), sw: [153], R: D(2) }], [150, { y: 2, L: UP_(4), sw: [207], R: D(3) }], [200, { y: 1, L: UP_(2), sw: [243], R: D(3) }], [250, { y: 0, L: UP_(), sw: [270], R: D(2) }],
      [400, { y: 0, L: UP_(), sw: [270], R: D(2), lit: 1 }], [560, { y: 0, L: UP_(), sw: [270], R: D(2), lit: 2 }], [720, { y: -1, L: UP_(), sw: [270], R: D(2), lit: 3, glow: 1 }],
    ], [[0, 'rest', 0], [420, 'pull', 0.5], [600, 'pull', 1], [780, 'pull', 1]]),
    release_spell_2: poses(860, [
      [0, { y: -1, L: UP_(), sw: [270], R: D(2), lit: 3, glow: 1 }], [40, { y: -2, L: UP_(), sw: [270], R: D(2), lit: 3, glow: 1 }], [100, { y: 1, L: D(5), sw: [180], R: D(4, -4), lit: 3, glow: 1, cut: CHOP(165, 0) }], [130, GRIP(3, { lit: 3, glow: 1, cut: CHOP(82, 0) })],
      [170, GRIP(3, { lit: 3, glow: 1, cut: RING(17, 0) })], [215, GRIP(3, { lit: 3, glow: 1, cut: RING(25, 0) })], [260, GRIP(3, { lit: 3, glow: 1, cut: RING(31, 1) })], [310, GRIP(3, { lit: 3, glow: 1, cut: RING(36, 2) })], ...LET_GO(360),
    ], [[0, 'pull', 1], [120, 'up', 0.5], [180, 'up', 1], [330, 'up', 0.75], [440, 'up', 0.5], [540, 'up', 0.25], [640, 'rest', 0]], 130),
    // IDLE of phase 2, after the summoning: the ends of his capes keep burning (used by first-hero-summon.mjs only)
    idle_embers: film(9600, 80, (t) => { const b = (ms) => (Math.sin(((t - ms) / 3200) * Math.PI * 2) > 0 ? 1 : 0); return { y: 0, top: b(0), head: b(160), arms: b(320), c: ['rest', 'rest', 0, t / 1600, 3, 12] }; }),
    // SUMMON (phase 2; the party itself: first-hero-summon.mjs): sword in the floor, the end of a cape catches fire for each friend; when all three stand there he rams it
    // once and their eyes light up. (The user picked this one over a version with one slam for all three.)
    summon: poses(6200, [
      [0, {}], [40, { y: 1, L: D(2), sw: [117], R: D(1) }], [100, { y: 1, L: D(4, 3), sw: [117], R: D(3, -2) }], [160, { y: 1, L: D(5, 6), sw: [90], R: D(5, -5) }], [220, GRIP(2)], [420, GRIP(1)], [640, GRIP(1, { lit: 11 })], [1240, GRIP(1, { lit: 12 })], [1840, GRIP(2, { lit: 13, glow: 3 })],
      [3980, GRIP(1, { sw: [90], lit: 13, glow: 3 })], [4040, GRIP(-1, { sw: [90], lit: 13, glow: 3 })], [4200, GRIP(3, { lit: 13, glow: 3, cut: RING(15, 0) })], [4245, GRIP(3, { lit: 13, glow: 3, cut: RING(23, 0) })], [4290, GRIP(3, { lit: 13, glow: 3, cut: RING(30, 1) })], [4340, GRIP(3, { lit: 13, glow: 3, cut: RING(35, 2) })], [4400, GRIP(3, { lit: 13, glow: 3 })], ...LET_GO(4900, 13).map(([t, p]) => [t, { ...p, lit: t < 5100 ? 13 : 12 }]),
    ], [[0, 'rest', 0], [640, 'up', 0.25], [1240, 'up', 0.5], [1840, 'up', 0.75], [4200, 'up', 1], [4500, 'up', 0.75], [4900, 'up', 0.5], [5050, 'up', 0.25], [5200, 'rest', 0]], 4200),
    // THE FIRST HALF OF 'HIS ARMOUR BREAKS' (first-hero-break.mjs goes on from here; user: 'we need more dramatic and slow'; 'the armor break starts with no eyes'):
    // both begin on the last picture of his death; his capes begin to sway again first, a little at a time (user: 'when it starts to armor break it sways back'). 1 = his eyes snap open while he is still on his knees, then he gets up. 2 = he gets up without eyes.
    break_in: poses(8100, LIT_AT([[0, DEAD], [2900, JOLT], [3040, { ...KNEEL, head: 9 }], [3500, JOLT], [3640, { ...KNEEL, head: 9 }], [4100, { ...KNEEL, head: 7, sw: [90, 9, 1] }], ...RISE(4900)],
      [[0, -3], [1700, 11], [2400, 12], [4100, 13]], [[0, 3], [4100, 1], [4180, 0]], [[0, 0], [600, 0.5], [1300, 1], [2400, 1.5], [3500, 2], [4900, 3]]), [[0, 'floor', 1], ...RISE_CAPE(4900)]),
    break_in_2: poses(8000, LIT_AT([[0, DEAD], [3900, JOLT], [4040, { ...KNEEL, head: 9 }], ...RISE(4800)],
      [[0, -3], [2200, 11], [3100, 12], [4800, 13]], [[0, 3]], [[0, 0], [700, 0.5], [1600, 1], [2900, 1.5], [3900, 2], [4800, 3]]), [[0, 'floor', 1], ...RISE_CAPE(4800)]),
    // BARRAGE (user: 'a barrage of slice animation'): sinks, draws the sword back; ten slices in every direction, faster than you can follow; the last one is a heavy chop.
    windup_barrage: poses(520, [[0, {}], [40, { y: 1, L: D(2), sw: [117], R: D(1) }], [90, { y: 1, L: D(3, 3), sw: [90], R: D(2) }], [140, { y: 2, L: D(5, 5), sw: [27], R: D(3) }], [200, { ...RIGHT, y: 3, lit: 1 }], [290, { ...RIGHT, y: 3, lit: 2 }], [380, { ...RIGHT, y: 3, lit: 3, glow: 1 }]], [[0, 'rest', 0], [240, 'pull', 0.25], [400, 'pull', 0.5]]),
    release_barrage: poses(1700, [...flurry(0, 100), [1000, { ...HIGH, y: -1, lit: 3, glow: 1 }], [1090, { ...DOWN, y: 4, lit: 3, glow: 1, cut: [[16, 22, 26, 31, 290, 70, 0, 0, 0, 0.42]] }], [1140, { ...DOWN, y: 4, lit: 3, glow: 1, cut: [[16, 22, 26, 31, 290, 70, 1, 0, 0, 0.42]] }], [1190, { ...DOWN, y: 3, lit: 3, glow: 1, cut: [[16, 22, 26, 31, 290, 70, 2, 0, 0, 0.42]] }], [1240, { ...DOWN }], ...HOME(1410)], [[0, 'pull', 0.75], [200, 'pull', 1], [360, 'up', 0.25], [520, 'pull', 1], [700, 'up', 0.25], [860, 'pull', 1], [1090, 'up', 0.75], [1260, 'up', 0.5], [1420, 'up', 0.25], [1520, 'rest', 0]], 20),
    // BARRAGE 2: the marks of all his slices stay hanging in the air; he lowers the sword, and they all flash at once.
    windup_barrage_2: poses(520, [[0, {}], [40, { y: 1, L: D(2), sw: [117], R: D(1) }], [90, { y: 1, L: D(3, 3), sw: [90], R: D(2) }], [140, { y: 2, L: D(5, 5), sw: [27], R: D(3) }], [200, { ...RIGHT, y: 3, lit: 1 }], [290, { ...RIGHT, y: 3, lit: 2 }], [380, { ...RIGHT, y: 3, lit: 3, glow: 1 }]], [[0, 'rest', 0], [240, 'pull', 0.25], [400, 'pull', 0.5]]),
    release_barrage_2: poses(1900, [...flurry(0, 90, true), ...[[900, 1, HIGH], [980, 1, MID], [1060, 1, DOWN], [1300, 0, DOWN], [1370, 1, DOWN], [1430, 0, DOWN], [1500, 2, DOWN]].map(([t, age, pose]) => [t, { ...pose, lit: 3, glow: 1, cut: SLICES.map((q) => aged(q[1], age, t < 1300 ? 0.13 : age === 0 ? 0.22 : 0.13)) }]), [1560, { ...DOWN, y: 2 }], ...HOME(1640)], [[0, 'pull', 0.75], [200, 'pull', 1], [360, 'up', 0.25], [520, 'pull', 1], [700, 'up', 0.25], [860, 'pull', 0.75], [1060, 'pull', 0.25], [1300, 'up', 0.75], [1500, 'up', 0.5], ...CAPE_HOME(1640)], 1300),
    // SWORD THROW (user: 'he lift right hand he is summoning a bluish sword projectile from his left hand and throws')
    windup_throw: poses(900, [[0, {}], [50, { y: 1, R: D(3) }], [100, { y: 1, R: D(5, 2) }], [150, { y: 1, R: UP_(3), L: D(1) }], [200, CALL(0)], [280, CALL(0, { lit: 1, blue: grow(3) })], [340, CALL(0, { lit: 1, blue: grow(5) })], [400, CALL(0, { lit: 2, blue: grow(8) })], [460, CALL(0, { lit: 2, blue: grow(11) })], [520, CALL(0, { lit: 3, glow: 1, blue: grow(14) })], [580, CALL(0, { lit: 3, glow: 1, blue: grow(99) })]], [[0, 'rest', 0], [400, 'up', 0.25], [600, 'up', 0.5]]),
    release_throw: poses(760, [[0, CALL(0, { lit: 3, glow: 1, blue: grow(99) })], [40, { ...CALL(-1), lit: 3, glow: 1, blue: [[38, 10, 270]] }], [130, { ...CALL(1), R: UP_(3), lit: 3, glow: 1, blue: [[38, 15, 333]] }], [170, { ...FLUNG, blue: flight(31, 0) }], [210, { ...FLUNG, blue: flight(31, 1) }], [250, { ...FLUNG, blue: flight(31, 2) }], [290, { ...FLUNG, blue: flight(31, 3) }], [330, FLUNG], [440, { y: 2, R: D(3, -2), L: D(2) }], [530, { y: 1, R: D(2, -1), L: D(1) }], [610, {}]], [[0, 'up', 0.5], [170, 'up', 0.75], [330, 'up', 0.5], [440, 'up', 0.25], [560, 'rest', 0]], 170),
    // SWORD THROW 2: three blue swords come up one after the other and fly out together.
    windup_throw_2: poses(1300, [[0, {}], [50, { y: 1, R: D(3) }], [100, { y: 1, R: D(5, 2) }], [150, { y: 1, R: UP_(3), L: D(1) }], [200, CALL(0)], ...[0, 1, 2].flatMap((n) => [3, 7, 11, 99].map((rows, i) => [280 + n * 280 + i * 60, CALL(0, { lit: n + 1, glow: n > 1 ? 1 : 0, blue: three(n, rows) })]))], [[0, 'rest', 0], [400, 'pull', 0.5], [700, 'pull', 1]]),
    release_throw_2: poses(860, [[0, CALL(0, { lit: 3, glow: 1, blue: three(2, 99) })], [40, { ...CALL(-1), lit: 3, glow: 1, blue: three(2, 99) }], [130, { ...CALL(1), R: UP_(3), lit: 3, glow: 1, blue: [[38, 15, 333], [47, 9, 333], [56, 15, 333]] }], ...[0, 1, 2, 3, 4, 5].map((i) => [170 + i * 45, { ...FLUNG, blue: [...flight(31, i), ...flight(12 - i * 3, i - 1), ...flight(50 + i * 3, i - 2)] }]), [440, { ...FLUNG }], [540, { y: 2, R: D(3, -2), L: D(2) }], [630, { y: 1, R: D(2, -1), L: D(1) }], [710, {}]], [[0, 'pull', 1], [170, 'up', 0.5], [260, 'up', 0.75], [440, 'up', 0.5], [540, 'up', 0.25], [660, 'rest', 0]], 170),
    // BIG SLASH (user: 'he lift his sword with two hands long wind up to unleash a very big slash'): both hands lift the sword beside his hood; he waits and waits,
    // sinking, the runes light up and the blade fills with light; then one cut, and a giant crescent rolls out in front of him.
    windup_bigslash: poses(4500, [[0, {}], [50, { y: 1, L: D(2), sw: [117], R: D(2) }], [110, { y: 1, L: D(4, 4), sw: [117], R: D(4, -4) }], [180, { y: 2, L: D(5, 5), sw: [153], R: D(5, -8) }], [250, { ...TWO(2, [207]), L: UP_(3, 2), R: X(3) }], [310, { ...TWO(1, [243]), L: UP_(1, 2), R: X(1) }], [370, TWO(-1)], [500, TWO(0)],
      ...CHARGE((y, light, more) => TWO(y, [270, 0, 0, light], more), [0, 0])], [[0, 'rest', 0], [1100, 'pull', 0.25], [1900, 'pull', 0.5], [2700, 'pull', 0.75], [3180, 'pull', 1]]),
    release_bigslash: poses(1500, [...BLAST(160, [[0, TWO(3, [270, 0, 0, 2], { lit: 3, glow: 1 })], [40, TWO(-1, [270, 0, 0, 2], { lit: 3, glow: 1 })], [70, TWO(-2, [270, 0, 0, 2], { lit: 3, glow: 1 })], [130, { ...MID, y: 2, L: D(5, -1), R: D(5, -6), sw: [180, 0, 0, 2], lit: 3, glow: 1, cut: [[12, 22, 30, 36, 282, 160, 0, 0, 0, 0.45]] }], [160, GRIP(4, { sw: [90, 0, 0, 2], lit: 3, glow: 1, cut: [[12, 22, 32, 38, 282, 75, 0, 0, 0, 0.45]] })],
      ...[[205, 1.1, 0, 4, 0.5], [255, 1.3, 0, 10, 0.5], [305, 1.45, 0, 17, 0.46], [360, 1.55, 1, 24, 0.44], [420, 1.6, 1, 31, 0.4], [480, 1.62, 2, 37, 0.36], [540, 1.62, 2, 42, 0.24]].map(([t, k, age, dy, fat]) => [t, GRIP(4, { sw: [90, 0, 0, t < 400 ? 2 : 1], lit: 3, glow: 1, cut: [...(t > 250 && t < 500 ? [GIANT(k * 0.74, 2, dy * 0.6, 0.2)] : []), GIANT(k, age, dy, fat)] })]), [600, GRIP(4, { sw: [90], lit: 3 })], [700, GRIP(4, { sw: [90] })]]), [800, GRIP(3, { sw: [90] })], [1000, GRIP(2, { sw: [90] })], [1100, { y: 1, L: D(4, 4), sw: [117], R: D(3, -3) }], [1190, { y: 1, L: D(2, 1), sw: [117], R: D(1) }], [1280, {}]], [[0, 'pull', 1], [130, 'up', 0.5], [200, 'up', 1], [600, 'up', 0.75], [800, 'up', 0.5], [1000, 'up', 0.25], [1150, 'rest', 0]], 160),
    // BIG SLASH 2: the same long wait with the sword drawn back at his side; the cut goes flat round in front of him, twice as wide.
    windup_bigslash_2: poses(4500, [[0, {}], [50, { y: 1, L: D(2), sw: [117], R: D(2) }], [120, { y: 1, L: D(4), sw: [153], R: D(4, -4) }], [200, SIDE(2, [153])], [280, SIDE(1)],
      ...CHARGE((y, light, more) => SIDE(y, [180, 0, 0, light], more), [-11, 21])], [[0, 'rest', 0], [1100, 'up', 0.25], [1900, 'up', 0.5], [2700, 'up', 0.75], [3180, 'up', 1]]),
    release_bigslash_2: poses(1500, [...BLAST(80, [[0, SIDE(3, [180, 0, 0, 2], { lit: 3, glow: 1 })], [50, { ...LOWLEFT, R: D(5, -5), sw: [153, 0, 0, 2], lit: 3, glow: 1, cut: [[23, 24, 44, 24, 195, 130, 0, 0, 0, 0.45]] }], [80, { ...MID, R: D(5, -6), sw: [90, 0, 0, 2], lit: 3, glow: 1, cut: [[23, 24, 46, 26, 195, 60, 0, 0, 0, 0.48]] }],
      ...[[110, 0, 26, 0.5], [160, 0, 27, 0.5], [220, 1, 28, 0.48], [290, 1, 28, 0.4], [360, 2, 29, 0.36]].map(([t, age, h, fat]) => [t, { ...RIGHT, y: 3, R: D(5, -2), sw: [0, 0, 0, t < 300 ? 2 : 1], lit: 3, glow: 1, cut: [[23, 24, 50, h, 195, -14, age, 0, 0, fat]] }]), [440, { ...RIGHT, y: 3, lit: 3 }], [640, { ...RIGHT, y: 3 }]]), [800, { ...RIGHT }], [1000, { ...RIGHTLOW }], ...HOME(1090)], [[0, 'up', 1], [80, 'pull', 0.75], [160, 'pull', 1], [500, 'pull', 0.75], [800, 'pull', 0.5], ...CAPE_HOME(1000)], 80),
    // A hard hit: his knees give and his hands jerk up; he catches himself.
    hurt: poses(340, [[0, {}], [20, { y: 2, L: D(3), sw: [117], R: D(4), head: 4 }], [100, { y: 2, L: D(3), sw: [117], R: D(3) }], [180, { y: 2, L: D(2), R: D(2) }], [260, { y: 1, L: D(1), R: D(1) }], [320, {}]], [[0, 'rest', 0]]),
    // Down on his knees, both hands on the sword, breathing hard.
    stunned: film(1600, 80, (t) => { const b = (ms) => (Math.sin(((t - ms) / 1600) * Math.PI * 2) > 0 ? 1 : 0); return { y: 5, hips: 5, top: 5 + b(0), head: 6 + b(160), arms: 5, L: D(5, 8), R: D(5, -8), sw: [90, 9, 1], c: ['fall', 'fall', 0, t / 1600, 1.5] }; }),
    // DEATH: the last hit, the gold of his capes flashes; he sets the sword down in front of him, tries to rise, sinks on his knees; gold and sword go dull; his head drops; his capes come to rest FIRST
    // (user: 'during his death, the cape should stop moving first'), then his eyes
    // grow heavy, come back once, and close. The armour break begins on this last picture.
    death: film(5800, 40, (t) => {
      const y = pick(t, [0, 0], [40, 3], [160, 2], [360, 1], [560, 2], [760, 3], [900, 2], [1040, 1], [1240, 2], [1320, 4], [1360, 6], [1440, 5]), grip = { L: D(5, 8), R: D(5, -8) }, flare = t >= 40 && t < 700;
      const arms = t < 40 ? {} : t < 200 ? { L: D(3), sw: [117], R: D(4) } : t < 460 ? { L: D(2), sw: [117], R: D(2) } : t < 560 ? { L: D(4, 3), sw: [117], R: D(3, -2) } : t < 640 ? { L: D(5, 5), sw: [90], R: D(5, -5) } : { ...grip, sw: [90, t < 1320 ? 12 : 9, t > 2900 ? 2 : 1] };
      return { y, ...arms, head: y + pick(t, [0, 0], [40, 1], [300, 0], [760, 1], [1400, 2], [2700, 3], [2760, 4]), glow: flare ? 1 : t < 2550 ? 0 : 2, eyes: pick(t, [0, 0], [3400, 1], [3720, 0], [4120, 1], [4560, 2], [4880, 3]),
        c: [...(t < 1100 ? ['rest', 'fall', go(t, [500, 0], [1100, 0.5])] : ['fall', 'floor', go(t, [1100, 0], [1800, 1])]), t < 1800 ? t / 1600 : t < 2600 ? 1.125 + 0.3 * (1 - (1 - (t - 1800) / 800) ** 2) : 0, t < 1100 ? 2 : t < 1900 ? 1 : t < 2600 ? 0.5 : 0, flare ? 3 : pick(t, [0, 0], [1850, -1], [2200, -2], [2550, -3])] }; }),
  };
  const P = (pics, ax, ay) => part(pics[0], pal, OX, OY, [OX + ax + DX, OY + ay + UP], pics.slice(1)), LIT = [{}, { t: 'W' }, { t: 'm' }, { t: '4' }];
  const parts = {
    floor: P(floor.pics, 23, 38), cape: P(cape.pics, 28, 16), legR: P(legR.pics, 27, 29), legL: P(legL.pics, 19, 29), skirt: P(skirt.pics, 23, 28), torso: P([picture([TORSO])], 23, 27), armR: P(armR.pics, 31, 22), slash: P(slash.pics, 13, 22), armL: P(armL.pics, 15, 22),
    power: P(power.pics, 9, 5), mantle: P(LIT.map(chestPic), 23, 18), cross: P(cross.pics, 20, 20), ghost: P(ghost.pics, 38, 12), head: P([0, 1, 2, 3].flatMap((e) => LIT.map((q) => headPic(q, e))), 23, 16),
  };
  // at most 41 pictures per part: the rest goes to a twin part drawn at the same place (empty while the other one shows)
  const MOST = 40, twins = {}, split = {};
  for (const [n, p] of Object.entries(parts)) {
    const rows = [p.art.rows, ...(p.frames || [])], none = rows[0].map((q) => '.'.repeat(q.length)); if (rows.length <= MOST + 1) { split[n] = p; continue; }
    twins[n] = []; for (let k = 0; k * MOST < rows.length; k++) { const own = rows.slice(k * MOST, (k + 1) * MOST), name = k ? n + (k + 1) : n; twins[n].push([name, k ? 0 : own.length, k ? 1 : 0]); const all = k ? [none, ...own] : [...own, none]; split[name] = { ...p, art: { ...p.art, rows: all[0] }, frames: all.slice(1) }; }
  }
  const share = (pose) => { const o = { ...pose }; for (const [n, list] of Object.entries(twins)) list.forEach(([name, empty, from], k) => { const v = pose[n] || [0, 0, 0, 0], f = v[3] || 0; o[name] = [v[0], v[1], v[2], Math.floor(f / MOST) === k ? (f % MOST) + from : empty]; }); return o; };
  const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
  return { id: 'first_hero', name: 'The First Hero', boss: true, note: 'Big Slash and Big Slash 2: longer charge (4.5 seconds), power gathers into the sword. Buttons ending in 2 are second versions. All special moves are only gestures for now.', height: 41, bodyWidth: 30, parts: split, anims: Object.fromEntries(Object.entries(clips).map(([id, c]) => [id, lean(build(split, { ...c, keys: c.keys.map(([t, e, o]) => [t, e, share(o)]) }))])) };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const k = firstHero();
  console.log(Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + (p.frames || []).length}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/first-hero/anims.json', import.meta.url), JSON.stringify(k));
}
