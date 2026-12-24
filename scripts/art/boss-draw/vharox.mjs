// VHAROX UPGRADE: three looks for the Storm Wyrm (user, 2026-12-24: 'we need to upgrade vharox'). The first round (the three
// BIG dragons below) was 'overkill' and he is no longer the final boss: they are kept as IDEAS FOR FLOOR 200
// (`floor200-ideas.json`). Round 2 = the simple ones: NOT USED
// either: the user prefers the OLD look with more detail (`vharox-detail.mjs`).
// Usage: node scripts/art/boss-draw/vharox.mjs <out dir>   -> <out dir>/simple-ideas.json + floor200-ideas.json
// A look = LAYERS painted back to front on one grid: tubes (necks, tails, limbs, horns: shaded round), sheets (wing skin) and
// little hand-typed pictures (heads, claws). Everything with `twin` is painted on both sides. Each layer has a `part` name, so the
// picked look can be cut into moving parts later.
import fs from 'node:fs';
import path from 'node:path';

const W = 104, H = 84;
function canvas(down = 0) { // `down`: the whole look sits this much lower on the grid
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y0, c) => { const y = y0 + down; if (c && x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
  // paints a set of cells `cells` (key 'x,y' -> colour) with an outline INSIDE the shape
  const stamp = (cells, line) => { for (const [k, c] of cells) { const [x, y] = k.split(',').map(Number); const edge = line && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !cells.has(`${x + a},${y + b}`)); put(x, y, edge ? line : c); } };
  const flip = (cells) => new Map([...cells].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [`${W - 1 - x},${y}`, c]; }));
  const lay = (cells, line, twin) => { stamp(cells, line); if (twin) stamp(flip(cells), line); };
  const has = (x, y) => !!(g[y + down] && g[y + down][x]);
  return { g, put, lay, has };
}
const lerp = (a, b, t) => a + (b - a) * t;
// a smooth curve through points [x, y, radius]
function curve(pts, n = 40) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3))); }
  }
  return out;
}
// a round tube: tones = [light, mid, dark]; lit from above, a little from the middle of the picture
function tube(pts, tones) {
  const best = new Map();
  for (const [cx, cy, r] of curve(pts)) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
    if (d > r) continue;
    const k = `${x},${y}`, q = d / r;
    if (best.has(k) && best.get(k)[0] <= q) continue;
    const lit = (-dy * 0.8 + (cx < W / 2 ? dx : -dx) * 0.45) / r;
    best.set(k, [q, lit > 0.38 ? tones[0] : lit < -0.42 ? tones[2] : tones[1]]);
  }
  return new Map([...best].map(([k, v]) => [k, v[1]]));
}
function poly(pts, colour) {
  const out = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let inside = false; const px = x + 0.5, py = y + 0.5;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside; }
    if (inside) out.set(`${x},${y}`, typeof colour === 'function' ? colour(x, y) : colour);
  }
  return out;
}
function line(pts, c, thick = 1) {
  const out = new Map();
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) for (let t = 0; t < thick; t++) out.set(`${Math.round(lerp(x0, x1, k / n)) + t},${Math.round(lerp(y0, y1, k / n))}`, c); }
  return out;
}
// a picture typed as its LEFT HALF (the last column touches the middle), or whole with `whole`
function typed(rows, key, x, y) { const out = new Map(); rows.forEach((r, j) => [...r].forEach((c, i) => { if (key[c]) out.set(`${x + i},${y + j}`, key[c]); })); return out; }
// lightning: a jagged bright line with a glow round it, only where the picture already is (skin, scales)
function bolt(cv, pts, core, glow, twin) {
  for (const side of twin ? [0, 1] : [0]) {
    const c = [...line(pts, core).keys()].map((k) => k.split(',').map(Number)).map(([x, y]) => [side ? W - 1 - x : x, y]);
    for (const [x, y] of c) for (const [a, b] of [[1, 0], [-1, 0]]) if (cv.has(x + a, y + b)) cv.put(x + a, y + b, glow);
    for (const [x, y] of c) if (cv.has(x, y)) cv.put(x, y, core);
  }
}
// a wing: arm (shoulder -> elbow -> wrist), skin hung between the finger tips with a scalloped lower edge
function wing(cv, { shoulder, elbow, wrist, tips, root, skin, skinDark, edge, bone, boneLine, armR = 3, hook }) {
  const pts = [shoulder, elbow, wrist];
  let prev = wrist;
  tips.forEach((t, i) => { if (i) { const m = [(prev[0] + t[0]) / 2, (prev[1] + t[1]) / 2 - 7 + i]; pts.push([lerp(prev[0], m[0], 0.55), lerp(prev[1], m[1], 0.75)], m, [lerp(m[0], t[0], 0.45), lerp(m[1], t[1], 0.25)]); } pts.push(t); prev = t; });
  pts.push(root);
  const near = (x, y) => { let d = 99; for (const t of tips) { const L = Math.hypot(t[0] - wrist[0], t[1] - wrist[1]), u = Math.max(0, Math.min(1, ((x - wrist[0]) * (t[0] - wrist[0]) + (y - wrist[1]) * (t[1] - wrist[1])) / (L * L))); const s = (x - wrist[0]) * (t[1] - wrist[1]) - (y - wrist[1]) * (t[0] - wrist[0]); if (s < 0) d = Math.min(d, Math.abs(s) / L + (u <= 0 ? 9 : 0)); } return d; };
  cv.lay(poly(pts, (x, y) => (near(x, y) < 3.4 ? skinDark : skin)), edge, true);
  for (const t of tips) cv.lay(tube([[...wrist, 1.5], [(wrist[0] + t[0]) / 2 - 1.5, (wrist[1] + t[1]) / 2 - 1, 1.3], [...t, 0.8]], bone), null, true);
  cv.lay(tube([[...shoulder, armR + 0.6], [...elbow, armR], [...wrist, armR - 0.8]], bone), boneLine, true);
  if (hook) cv.lay(tube([[...wrist, 1.8], [wrist[0] + 1, wrist[1] - 4, 1.4], [wrist[0] + 4, wrist[1] - 7, 0.7]], hook.tones), hook.line, true);
}
// a foot or a hand: round toes, each with a hooked claw
function paw(cv, x, y, n, B, L, bone, dark, r = 2.6, step = 4.6) {
  for (let i = 0; i < n; i++) { const tx = x + i * step; cv.lay(typed(['oooo', 'owwo', 'owso', '.oo.'], { o: dark, w: bone[0], s: bone[1] }, Math.round(tx - 2), Math.round(y + r - 1.2)), null, true); cv.lay(tube([[tx, y - 1.5, r], [tx, y, r]], B), L, true); }
}
// ---- A: STORM KING ---------------------------------------------------------------------------------------------------
// Upright on two huge legs, wings spread as wide as the lane, a long plated neck, a crown of horns, a storm core in his chest.
function stormKing() {
  const cv = canvas();
  const L = '0x24306e', B = ['0x6f9bea', '0x4a72cc', '0x3450a4'], D = ['0x4a72cc', '0x3450a4', '0x2a3f88'], BONE = ['0xefe6cf', '0xcfc3a4', '0x9a8c70'], BL = '0x5a4030', Y = '0xffe880', G = '0xf2b63c', C = '0xb8e8ff';
  wing(cv, { shoulder: [41, 48], elbow: [26, 22], wrist: [13, 12], tips: [[1, 46], [10, 60], [21, 64], [32, 62]], root: [41, 58], skin: '0x5a4c86', skinDark: '0x483a70', edge: '0x2e2450', bone: D, boneLine: L, hook: { tones: BONE, line: BL } });
  bolt(cv, [[13, 18], [9, 25], [12, 28], [7, 36], [9, 39], [6, 45]], Y, G, true);
  bolt(cv, [[17, 20], [17, 28], [21, 33], [17, 40], [20, 44], [17, 53]], Y, G, true);
  bolt(cv, [[24, 27], [27, 35], [25, 39], [30, 45], [28, 49], [31, 56]], Y, G, true);
  cv.lay(tube([[60, 70, 5], [76, 76, 4.4], [90, 72, 3.4], [96, 62, 2.4], [93, 55, 1.6]], B), L); // tail
  cv.lay(typed(['....y....', '...yYy...', '..yYYy.y.', '.yYYYyyY.', '.yYYYYYy.', '..yYYYy..', '...yyy...'], { y: G, Y }, 88, 48), null);
  cv.lay(tube([[42, 62, 9], [33, 67, 7.6], [34, 75, 5.6]], B), L, true); // legs, wide apart
  paw(cv, 27, 78, 4, B, L, BONE, BL, 2.8, 4.8);
  cv.lay(tube([[52, 65, 11], [52, 56, 13.5], [52, 49, 12]], B), L); // body
  cv.lay(tube([[52, 53, 9.5], [52, 43, 7.4], [52, 33, 6.4], [52, 24, 6]], B), L); // the long neck
  cv.lay(tube([[39, 49, 7.6], [29, 55, 6.2], [29, 62, 5]], B), L, true); // arms, elbows out
  cv.lay(line([[32, 47], [36, 45]], '0xb8d2f8'), null, true);
  paw(cv, 25, 66, 3, B, L, BONE, BL, 2.4, 4.2);
  for (let y = 31; y <= 72; y += 4) { const w = y < 44 ? 4 : y < 64 ? 7 : 5; cv.lay(new Map([...Array(w * 2 * 3)].map((_, i) => [`${52 - w + (i % (w * 2))},${y + Math.floor(i / (w * 2))}`, i < w * 2 ? '0xe6ecf6' : '0xb4bfd8'])), null); }
  cv.lay(typed(['...yy', '..yYY', '.yYCC', 'yYCCC', 'yYCCC', '.yYCC', '..yYY', '...yy'], { y: G, Y, C: '0xf4f2ea' }, 47, 52), null, true); // storm core
  bolt(cv, [[46, 54], [42, 52], [42, 57], [38, 60]], Y, G, true); bolt(cv, [[47, 60], [43, 65], [45, 68], [40, 73]], Y, G, true);
  cv.lay(tube([[44, 16, 3], [37, 10, 2.6], [33, 3, 1]], BONE), BL, true); cv.lay(tube([[42, 20, 2.4], [34, 18, 2], [29, 13, 0.9]], BONE), BL, true); cv.lay(tube([[48, 13, 2.2], [46, 6, 1.8], [46, 1, 0.8]], BONE), BL, true);
  cv.lay(typed([
    '......oooooo', '....oollllhh', '...ollllllhh', '..ollmmllllh', '.ommmmmmllll', 'oLLLmmmmmlll', '.oLLLLmmmmll', '..oyyYLLmmml', '..omyYYYLmml', '...ommyymmll', '....ommmmmll', '....ommmmmll', '...ommmmmmll', '..ommmLLmmml', '..ommmLLmmmm', '.oomwLwLLwLw', '..oLwLLwLLwL', '...oLLLwLLLL', '...odwddddwd', '....oddddddd', '.....ooooooo'],
  { o: L, L: '0x161c48', l: B[0], h: '0xb8d2f8', m: B[1], d: B[2], y: G, Y, w: '0xf4f2ea' }, 40, 12), null, true);
  return cv;
}

// ---- B: THUNDERCLOUD WYRM ----------------------------------------------------------------------------------------------
// No legs: one enormous snake body coiled in the air on a storm cloud, long whiskers, antlers, a mane of cloud, ragged wings.
function cloudWyrm() {
  const cv = canvas(5);
  const L = '0x12303c', B = ['0x5fc4c0', '0x2f8c96', '0x1f6472'], BELLY = ['0xf2e8c8', '0xd8c898', '0xa89468'], BONE = ['0xf2e8c8', '0xd8c898', '0xa89468'], BL = '0x5a4030', Y = '0xffe880', G = '0xf2b63c';
  const CL = ['0xaab4d0', '0x7480a4', '0x525c80'], CO = '0x363c5c';
  wing(cv, { shoulder: [40, 36], elbow: [27, 22], wrist: [10, 16], tips: [[2, 38], [12, 46], [24, 46], [34, 44]], root: [42, 44], skin: '0x3a5a78', skinDark: '0x2c4664', edge: '0x162a40', bone: B, boneLine: L, armR: 2.8, hook: { tones: BONE, line: BL } });
  bolt(cv, [[9, 21], [6, 27], [9, 30], [5, 36]], Y, G, true); bolt(cv, [[16, 21], [15, 29], [19, 33], [15, 41]], Y, G, true); bolt(cv, [[25, 25], [24, 32], [28, 35], [26, 41]], Y, G, true);
  const puff = (list) => { const m = new Map(); for (const [x, y, r] of list) for (const [k, c] of tube([[x, y, r], [x + 0.1, y, r]], CL)) if (!m.has(k)) m.set(k, c); return m; };
  cv.lay(puff([[14, 66, 6], [24, 63, 8], [36, 62, 8]]), CO, true); // the cloud behind
  cv.lay(tube([[70, 52, 6], [86, 50, 5], [95, 42, 3.6], [92, 33, 2.4], [97, 27, 1.4]], B), L); // tail curls up on the right
  cv.lay(typed(['...y...y', '..yY.yY.', '.yYYyYy.', 'yYYYYy..', '.yYYYYy.', '..yYYy..', '...yy...'], { y: G, Y }, 92, 20), null);
  cv.lay(tube([[24, 53, 6], [36, 45, 8], [52, 43, 9], [68, 45, 8], [80, 53, 6]], B), L); // far coil
  cv.lay(tube([[62, 50, 8], [60, 40, 8], [51, 33, 7.4], [52, 22, 6.6]], B), L); // neck: an S out of the coil
  for (let k = 0; k < 6; k++) { const p = [[57, 47], [56, 42.5], [53, 38], [50, 33.5], [49, 29], [49, 25]][k]; cv.lay(new Map([...Array(24)].map((_, i) => [`${Math.round(p[0]) - 1 + (i % 8)},${Math.round(p[1]) + Math.floor(i / 8)}`, i < 16 ? BELLY[0] : BELLY[1]])), null); }
  cv.lay(tube([[80, 54, 6.5], [70, 63, 9], [52, 66, 10], [34, 63, 9], [24, 54, 6.5]], B), L); // near coil
  for (let i = 0; i <= 12; i++) { const a = i / 12, x = lerp(28, 75, a), y = 63 + Math.sin(a * Math.PI) * 7; cv.lay(new Map([0, 1, 2].flatMap((dx) => [0, 1, 2, 3].map((dy) => [`${Math.round(x + dx)},${Math.round(y + dy)}`, dy === 3 ? BELLY[1] : BELLY[0]]))), null); }
  for (const [x, y] of [[33, 57], [41, 59], [49, 60], [57, 60], [65, 58]]) cv.lay(typed(['.l.', 'lLl', '.L.'], { l: B[0], L: B[2] }, x, y), null); // scales
  bolt(cv, [[28, 57], [34, 61], [37, 58], [44, 63], [48, 59], [56, 63], [60, 59], [68, 62], [74, 57]], Y, G);
  cv.lay(puff([[36, 27, 5], [33, 20, 5], [37, 13, 5], [42, 30, 5], [43, 9, 5]]), CO, true); // the mane
  cv.lay(tube([[46, 10, 2.2], [42, 4, 1.8], [41, -1, 0.9]], BONE), BL, true); cv.lay(tube([[43, 6, 1.6], [37, 4, 1.4], [33, 0, 0.8]], BONE), BL, true); // antlers
  cv.lay(typed([
    '.....ooooooo', '...oollllhhh', '..ollmmlllhh', '..ommmmmllll', 'oLLLLmmmmlll', '.oLLLLLmmmll', '..oyYYLLmmml', '...oyyYYmmll', '....ommmmmll', '....ommmmmll', '...ommmmmlll', '..ommmmmmlll', '.ommmLLmmmll', '.ommmLLLmmmm', '.oowLLwLLLwL', '..owLLLwLLLL', '...oLLLLLLLL', '...oowdddwdd', '.....oddbbbb', '......obbbbb', '.......ooooo'],
  { o: L, L: '0x0a1c26', l: B[0], h: '0xb4f0e4', m: B[1], d: B[2], b: BELLY[1], y: G, Y, w: '0xf4f2ea' }, 40, 9), null, true);
  cv.lay(line([[42, 23], [37, 25], [32, 24], [28, 28], [24, 34], [25, 38]], Y), null, true); cv.lay(line([[43, 27], [39, 32], [38, 37], [35, 41]], G), null, true); // whiskers
  { const m = puff([[6, 72, 5], [15, 70, 7], [27, 71, 6.6], [38, 73, 5.4], [47, 74, 4.6], [56, 74, 4.6], [65, 73, 5.4], [76, 71, 6.6], [88, 70, 7], [97, 72, 5]]); cv.lay(m, CO); } // the cloud in front
  bolt(cv, [[14, 67], [18, 70], [15, 72], [19, 76]], Y, G, true);
  return cv;
}

// ---- C: BLACK TEMPEST ----------------------------------------------------------------------------------------------------
// Crouched to strike: the head hangs LOW in front with the jaws open and a storm in his throat, wings raised like two walls
// behind him, black scales split by glowing cracks.
function blackTempest() {
  const cv = canvas(5);
  const L = '0x0e0c1a', B = ['0x5c5a7c', '0x3a3856', '0x26243e'], BONE = ['0xd8dcec', '0x9aa0bc', '0x646a88'], BL = '0x24223a', Y = '0xe8fbff', G = '0x4cc8f4', V = '0x2f6fd8';
  wing(cv, { shoulder: [38, 44], elbow: [20, 28], wrist: [20, 5], tips: [[1, 22], [3, 42], [13, 55], [27, 56]], root: [40, 54], skin: '0x3c2f74', skinDark: '0x2c2258', edge: '0x181236', bone: B, boneLine: L, armR: 3.4, hook: { tones: BONE, line: BL } });
  bolt(cv, [[17, 9], [12, 13], [13, 17], [7, 19], [4, 22]], Y, G, true); bolt(cv, [[18, 13], [13, 22], [15, 26], [8, 33], [9, 36], [5, 40]], Y, G, true); bolt(cv, [[20, 32], [17, 37], [20, 40], [15, 47], [16, 50]], Y, G, true); bolt(cv, [[27, 37], [29, 43], [26, 46], [28, 52]], Y, G, true);
  cv.lay(tube([[64, 56, 7], [82, 62, 5.4], [95, 60, 4], [99, 49, 2.8], [95, 41, 1.6]], B), L); // tail with spikes
  for (const [x, y] of [[80, 54], [88, 53], [93, 50]]) cv.lay(typed(['.o.', 'oBo', 'oBo', 'BBB'], { o: BL, B: BONE[1] }, x, y), null);
  cv.lay(tube([[42, 50, 12], [31, 60, 9], [27, 69, 6]], B), L, true); // haunches
  cv.lay(tube([[52, 48, 18], [52, 38, 15], [52, 31, 9]], B), L); // the great hunched back
  for (const [x, y, h, w] of [[34, 34, 7, 3.4], [40, 26, 8, 3.6]]) cv.lay(poly([[x - w, y + h - 2], [x - 4, y - h + 1], [x + w, y + h - 5]], (px) => (px < x - 1 ? BONE[0] : BONE[1])), BL, true); // spikes along the shoulders
  for (const [y, h, w] of [[22, 13, 4], [31, 11, 5], [40, 10, 6]]) cv.lay(poly([[52 - w, y + h], [52, y - 2], [52 + w, y + h]], (px) => (px < 52 ? BONE[0] : BONE[2])), BL); // a ridge of plates down the spine
  cv.lay(tube([[38, 48, 8], [24, 58, 7], [22, 69, 5.4]], B), L, true); // front legs, elbows out
  paw(cv, 14, 73, 4, B, L, BONE, BL, 3, 5);
  bolt(cv, [[36, 43], [31, 50], [34, 53], [26, 58], [28, 62], [22, 67]], Y, G, true); bolt(cv, [[45, 31], [41, 37], [44, 40], [39, 45]], Y, G, true);
  cv.lay(tube([[40, 47, 3.4], [32, 41, 2.8], [30, 33, 1.1]], BONE), BL, true); cv.lay(tube([[39, 53, 2.8], [31, 51, 2.2], [26, 45, 0.9]], BONE), BL, true); cv.lay(tube([[40, 58, 2], [35, 60, 1.6], [31, 58, 0.8]], BONE), BL, true); // horns sweep back
  cv.lay(typed([
    '.......ooooooooo', '....ooolllllhhhh', '..oolmmmmlllllhh', '.olmmmmmmmmlllhh', '.oLLLmmmmmmmllll', 'oLLLLLLmmmmmmlll', '.oLLLLLLLmmmmmll', '..oGGYYLLLmmmmll', '...oGGYYYLLmmmll', '....oLGGYLmmmmll', '....ommLLmmmmmll', '...ommmmmmmmmmll', '...ommmmmLLmmmml', '..ommmmmmLLLmmmm', '..owwomwwoLwwoLL', '..owwLowwLLwwLLw', '..oLwLVwwVVGwVGY', '..oLLVVwVVGGVGYY', '..oLVVVVVGGGGYYY', '..oLVVwVVVGGwGYY', '..oowVwwVVwwVVGw', '...owwwwLwwwLLww', '...odwwddwwddddw', '....oddddddddddd', '......oooddddddd', '.........ooooooo'],
  { o: L, L: '0x06050e', l: B[0], h: '0x8a88ae', m: B[1], d: B[2], G, Y, V, w: '0xf4f2ea' }, 36, 47), null, true);
  return cv;
}

// ---- ROUND 2: simple and smaller ------------------------------------------------------------------------------------------
const K = 0.68, s2 = (pts) => pts.map(([x, y, r]) => [52 + (x - 52) * K, 83 - (83 - y) * K, ...(r === undefined ? [] : [Math.max(0.8, r * K)])]);
const HEAD = [ // left half, touches the middle
  '...oooooo', '.oollllhh', '.olmmlllh', 'oLLmmmmll', '.oLLLmmml', '..oyYLmml', '...oymmll', '...ommmll', '..ommLmml', '..ommmmmm', '..oLwLLwL', '...oddddd', '....ooooo'];
function smallKing() {
  const cv = canvas(), L = '0x24306e', B = ['0x6f9bea', '0x4a72cc', '0x3450a4'], D = ['0x4a72cc', '0x3450a4', '0x2a3f88'], BONE = ['0xefe6cf', '0xcfc3a4', '0x9a8c70'], BL = '0x5a4030', Y = '0xffe880', G = '0xf2b63c';
  const [shoulder, elbow, wrist, root, ...tips] = s2([[41, 50], [27, 30], [14, 24], [41, 60], [3, 50], [12, 60], [30, 63]]);
  wing(cv, { shoulder, elbow, wrist, tips, root, skin: '0x5a4c86', skinDark: '0x483a70', edge: '0x2e2450', bone: D, boneLine: L, armR: 2.2 });
  bolt(cv, s2([[17, 32], [15, 40], [19, 44], [15, 53]]).map((q) => q.map(Math.round)), Y, G, true);
  cv.lay(tube(s2([[60, 70, 5], [76, 76, 4.6], [90, 72, 3.6], [95, 62, 2.6]]), B), L);
  cv.lay(typed(['..y..', '.yYy.', 'yYYYy', '.yYy.', '..y..'], { y: G, Y }, 79, 62), null);
  cv.lay(tube(s2([[42, 62, 9], [34, 68, 8], [34, 75, 6]]), B), L, true); paw(cv, 36, 80, 3, B, L, BONE, BL, 2, 3.6);
  cv.lay(tube(s2([[52, 66, 12], [52, 56, 13], [52, 49, 11]]), B), L);
  cv.lay(tube(s2([[52, 52, 9], [52, 42, 8], [52, 34, 8]]), B), L);
  cv.lay(tube(s2([[39, 50, 7], [30, 56, 6], [30, 62, 5]]), B), L, true); paw(cv, 34, 71, 3, B, L, BONE, BL, 1.7, 3);
  for (let y = 55; y <= 74; y += 3) { const w = y < 60 ? 3 : 4; cv.lay(new Map([...Array(w * 4)].map((_, i) => [`${52 - w + (i % (w * 2))},${y + Math.floor(i / (w * 2))}`, i < w * 2 ? '0xe6ecf6' : '0xb4bfd8'])), null); }
  cv.lay(tube([[46, 42, 1.9], [41, 38, 1.6], [39, 33, 0.8]], BONE), BL, true);
  cv.lay(typed(HEAD, { o: L, L: '0x161c48', l: B[0], h: '0xb8d2f8', m: B[1], d: B[2], y: G, Y, w: '0xf4f2ea' }, 43, 39), null, true);
  return cv;
}
function smallWyrm() {
  const cv = canvas(), L = '0x12303c', B = ['0x5fc4c0', '0x2f8c96', '0x1f6472'], BELLY = ['0xf2e8c8', '0xd8c898'], BONE = ['0xf2e8c8', '0xd8c898', '0xa89468'], BL = '0x5a4030', Y = '0xffe880', G = '0xf2b63c';
  const [shoulder, elbow, wrist, root, ...tips] = s2([[42, 50], [29, 33], [16, 28], [44, 58], [6, 48], [16, 57], [32, 57]]);
  wing(cv, { shoulder, elbow, wrist, tips, root, skin: '0x3a5a78', skinDark: '0x2c4664', edge: '0x162a40', bone: B, boneLine: L, armR: 2 });
  bolt(cv, s2([[19, 34], [17, 42], [21, 45], [18, 52]]).map((q) => q.map(Math.round)), Y, G, true);
  cv.lay(tube(s2([[72, 66, 6], [88, 66, 5], [97, 58, 3.6], [94, 48, 2.2]]), B), L);
  cv.lay(typed(['..y..', '.yYy.', 'yYYYy', '.yYy.', '..y..'], { y: G, Y }, 78, 53), null);
  cv.lay(tube(s2([[26, 65, 6.5], [38, 58, 8], [52, 56, 9], [66, 58, 8], [78, 65, 6.5]]), B), L);
  cv.lay(tube(s2([[62, 62, 8], [59, 52, 8.4], [52, 45, 8.4], [52, 36, 8]]), B), L); // neck
  for (const [x, y] of [[52, 65], [51, 62], [49, 59], [49, 56]]) cv.lay(new Map([...Array(12)].map((_, i) => [`${x + (i % 6)},${y + Math.floor(i / 6)}`, i < 6 ? BELLY[0] : BELLY[1]])), null);
  cv.lay(tube(s2([[80, 66, 6.5], [70, 73, 8.6], [52, 75, 9.4], [34, 73, 8.6], [24, 66, 6.5]]), B), L);
  for (let i = 0; i <= 9; i++) { const a = i / 9; cv.lay(new Map([0, 1].flatMap((dx) => [0, 1].map((dy) => [`${Math.round(lerp(36, 66, a)) + dx},${Math.round(79 + Math.sin(a * Math.PI) * 2) + dy}`, dy ? BELLY[1] : BELLY[0]]))), null); }
  cv.lay(tube([[46, 41, 1.8], [42, 36, 1.5], [37, 34, 0.8]], BONE), BL, true);
  cv.lay(typed(HEAD, { o: L, L: '0x0a1c26', l: B[0], h: '0xb4f0e4', m: B[1], d: BELLY[1], y: G, Y, w: '0xf4f2ea' }, 43, 39), null, true);
  cv.lay(line([[44, 48], [40, 49], [37, 53], [38, 57]], Y), null, true); // whiskers
  return cv;
}
function smallTempest() {
  const cv = canvas(), L = '0x0e0c1a', B = ['0x5c5a7c', '0x3a3856', '0x26243e'], BONE = ['0xd8dcec', '0x9aa0bc', '0x646a88'], BL = '0x24223a', Y = '0xe8fbff', G = '0x4cc8f4';
  const [shoulder, elbow, wrist, root, ...tips] = s2([[39, 52], [24, 40], [20, 24], [40, 62], [4, 42], [9, 58], [26, 63]]);
  wing(cv, { shoulder, elbow, wrist, tips, root, skin: '0x3c2f74', skinDark: '0x2c2258', edge: '0x181236', bone: B, boneLine: L, armR: 2.3 });
  bolt(cv, s2([[18, 32], [13, 40], [16, 44], [11, 52]]).map((q) => q.map(Math.round)), Y, G, true);
  cv.lay(tube(s2([[64, 64, 7], [82, 70, 5.4], [95, 67, 4], [98, 56, 2.4]]), B), L);
  cv.lay(tube(s2([[42, 60, 11], [32, 68, 8], [28, 74, 6]]), B), L, true);
  cv.lay(tube(s2([[52, 58, 17], [52, 50, 14], [52, 45, 9]]), B), L);
  for (const [y, w] of [[51, 2.4], [57, 3.2]]) cv.lay(poly([[52 - w, y + 7], [52, y - 2], [52 + w, y + 7]], (px) => (px < 52 ? BONE[0] : BONE[2])), BL);
  cv.lay(tube(s2([[38, 57, 8], [26, 66, 7], [25, 74, 5.6]]), B), L, true); paw(cv, 29, 80, 4, B, L, BONE, BL, 2, 3.6);
  cv.lay(tube([[44, 63, 2.2], [38, 60, 1.9], [36, 54, 0.9]], BONE), BL, true);
  cv.lay(typed([
    '.....oooooo', '..oolllllhh', '.olmmmmlllh', 'oLLLmmmmmll', '.oLLLLmmmml', '..oGYYLmmml', '...oGGLmmll', '..ommmmmmml', '..ommmmLmmm', '.oowwowwoww', '..owLowwLow', '..oLGGGYYYY', '..owwLwwLww', '...oddddddd', '....ooooooo'],
  { o: L, L: '0x06050e', l: B[0], h: '0x8a88ae', m: B[1], d: B[2], G, Y, w: '0xf4f2ea' }, 41, 61), null, true);
  return cv;
}

// ---- export
const LOOKS = [
  ['A', 'Storm drake: your blue Vharox, standing, with a real neck, two horns and a yellow bolt in each wing. Closest to the old one.', smallKing],
  ['B', 'Storm wyrm: no legs, a coiled snake body with small wings and two whiskers.', smallWyrm],
  ['C', 'Dark drake: crouched low, black scales, blue bolts and glowing teeth.', smallTempest],
];
const IDEAS = [
  ['A', 'Storm King: stands tall with a long plated neck, a crown of six horns and wings as wide as the room. A storm core burns in his chest. The closest to the old Vharox.', stormKing],
  ['B', 'Thundercloud Wyrm: no legs, one huge snake body coiled on a storm cloud, with a cloud mane, antlers and long whiskers. The most different from the others.', cloudWyrm],
  ['C', 'Black Tempest: crouched to strike, his big head low in front with lightning in his open jaws. Black scales, blue glowing cracks. The scariest one.', blackTempest],
];
const out = process.argv[2];
const pack = (list) => list.map(([label, idea, make]) => {
  const { g } = make(), palette = [...new Set(g.flat().filter(Boolean))];
  if (palette.length > 36) throw new Error(`${label}: ${palette.length} colours`);
  let x0 = W, x1 = 0, y0 = H; g.forEach((r, y) => r.forEach((c, x) => { if (c) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); } }));
  const last = H - 1 - [...g].reverse().findIndex((r) => r.some(Boolean));
  const rows = g.slice(y0, last + 1).map((r) => r.slice(x0, x1 + 1).map((c) => (c ? palette.indexOf(c).toString(36) : '.')).join(''));
  const w = x1 - x0 + 1, h = rows.length;
  return { label, idea, parts: { body: { x: x0 + w / 2 - W / 2, y: -h / 2, w, h, anchor: [w / 2, h], art: { palette, rows } } } };
});
fs.mkdirSync(out, { recursive: true });
const write = (file, name, list) => { const options = pack(list); fs.writeFileSync(path.join(out, file), JSON.stringify({ id: 'vharox', name, zoom: 3, options }, null, 1)); console.log(file, options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | ')); };
write('simple-ideas.json', 'Simple dragon ideas (not used)', LOOKS);
write('floor200-ideas.json', 'Floor 200: big dragon ideas', IDEAS);
