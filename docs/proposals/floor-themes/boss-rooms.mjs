// THE BOSS ROOMS (samples): floors 20, 40, 60, 80, 100. The fullest build-up, but the back wall is built around the boss and the door is part of it; the fight area only gets flat things.
// Data = `boss` of a theme (see buildUp in src/systems/floorThemes.js). Run: node docs/proposals/floor-themes/boss-rooms.mjs <out folder>   -> boss-20 / 40 / 60 / 80 / 100 .png
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
import { THEMES, hex, grid, seeded, web, round } from './below-100.mjs';
const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(''));

// A carved shape: height(x, y) > 0 is inside; it is lit from the top left in the letters of `tones` (dark to light), its edge one step darker, a few nicks.
function carve(w, h, height, tones, seed = 1, nicks = 0.05) {
  const g = grid(w, h), rnd = seeded(seed), H = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Math.max(0, height(x + 0.5, y + 0.5))), n = tones.length;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (H(x, y) <= 0) continue;
    const v = (H(x + 1, y) - H(x - 1, y)) * 0.3 + (H(x, y + 1) - H(x, y - 1)) * 0.5, edge = H(x + 1, y) <= 0 || H(x, y + 1) <= 0;
    g.set(x, y, tones[Math.max(0, Math.min(n - 1, Math.round((n - 1) * (0.55 + v * 0.5)) - (edge ? 1 : 0) + (rnd() < nicks ? (rnd() < 0.5 ? -1 : 1) : 0)))]); }
  return g;
}
const ball = (x, y, cx, cy, rx, ry) => { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return d < 1 ? Math.sqrt(1 - d) * Math.min(rx, ry) : 0; };
// a bent limb: points [x, y, radius]
const limb = (x, y, pts) => { let m = 0; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))), r = ar + (br - ar) * t, d = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t); if (d < r) m = Math.max(m, Math.sqrt(r * r - d * d)); } return m; };
const both = (w, f) => (x, y) => Math.max(f(x, y), f(w - x, y));

// ---- GRUKK (20): two giant tusks around the door, the skull of the beast above it, a hide on the floor
const tuskGate = carve(62, 56, both(62, (x, y) => limb(x, y, [[17, 56, 5.5], [10, 46, 5.2], [7, 34, 4.6], [10, 22, 3.6], [17, 13, 2.4], [24, 9, 0.8]])), ['n', 'd', 'B', 'b', 'e'], 4);
for (const y0 of [38, 27]) for (let k = 0; k < 4; k++) for (let x = 0; x < 62; x++) { const y = y0 + k + (x < 31 ? Math.round((x - 6) * 0.35) : Math.round((55 - x) * 0.35)); if (tuskGate[y]?.[x] !== '.' && tuskGate[y]) tuskGate[y][x] = k === 0 ? 'R' : k === 3 ? 's' : (x + y) % 5 === 0 ? 's' : 'r'; }
const beast = carve(54, 34, (x, y) => { const s = both(54, (a, b) => limb(a, b, [[20, 13, 3.6], [13, 12, 3.4], [6, 8, 2.6], [2, 1, 0.8]])); return Math.max(s(x, y), ball(x, y, 27, 14, 10, 9), ball(x, y, 27, 22, 6.5, 11)); }, ['n', 'd', 'B', 'b', 'e'], 7);
for (const sx of [-1, 1]) { for (const [i, y] of [[4, 14], [5, 14], [6, 14], [3, 15], [4, 15], [5, 15], [6, 15], [7, 15], [4, 16], [5, 16], [6, 16], [5, 17]]) beast.set(26.5 + sx * i, y, y === 15 && i === 5 ? 'o' : 'x'); for (const [i, y] of [[1, 27], [2, 27], [1, 28], [2, 26]]) beast.set(26.5 + sx * i, y, 'x'); for (let y = 6; y < 13; y++) beast.set(26.5 + sx * (1 + (y > 9 ? 1 : 0)), y, 'r'); }
const peltIn = (x, y) => { const f = both(62, (a, b) => Math.max(limb(a, b, [[20, 14, 7], [12, 10, 5], [6, 9, 3.4]]), limb(a, b, [[20, 35, 8], [13, 41, 5.4], [8, 45, 3.6]]))), fur = Math.sin(x * 1.7 + y) * 0.55 + Math.sin(y * 2.1 - x * 0.6) * 0.55; return Math.max(f(x, y), ball(x, y, 31, 25, 20, 19), ball(x, y, 31, 6, 7, 7), ball(x, y, 31, 47, 2.6, 6)) - 1.2 - fur; };
const pelt = grid(62, 54); for (let y = 0; y < 54; y++) for (let x = 0; x < 62; x++) { const v = peltIn(x + 0.5, y + 0.5), mid = Math.abs(x - 30.5), tuft = Math.sin(x * 0.9 + Math.sin(y * 0.7) * 2) + Math.sin(y * 0.8 + x * 0.35); if (v > 0) pelt.set(x, y, v < 1.1 ? 'n' : mid < 1.6 + Math.sin(y * 0.9) && y > 8 && y < 46 ? 'w' : v < 3 ? 'L' : tuft > 1.25 ? 'L' : tuft < -1.3 ? 'w' : 'W'); }
const fence = ['..b......b.....', '.bB..b..bB...b.', '.WL.bB..WL..bB.', '.WL.WL.bWL..WL.', '.WLwWL.BWLw.WL.', 'wWLnWLnWWLn.WLn', '.WLwWL.WWL.wWL.', '.WL.WLwWWLw.WL.', 'nWLnWLnnWLnnWLn', '.WLwWL.WWLw.WL.', '.WL.WL.wWL.wWL.', '.wWwwWw.wWwwWw.'];
const firepit = ['......y......', '...y.oy..o...', '..o..yyo.y...', '..oo.yHyoo...', '...oyHHyyo...', '..ooyHHHyoo..', '..oyyHHHyyo..', '.JooyyHyyooJ.', 'iIJWooyooWJIi', 'IIiLWLwLWLiII', 'iIIiWLWLWiIIi', '.iiIIiIiIIii.', '..ciiciiciic.'];

// ---- BROOD MOTHER (40): one web over the whole wall, a tunnel of silk around the door, her nest web on the floor
const silkArch = carve(48, 40, (x, y) => { const strands = Math.sin((x - 24) * 1.7 + y * 0.35) * 0.45 + Math.sin(y * 1.9 - x * 0.5) * 0.4 + Math.sin(x * 0.5 + y * 0.8) * 0.35; const v = both(48, (a, b) => limb(a, b, [[9, 40, 8], [9.5, 28, 5.5], [12, 17, 5.5], [18, 9, 5], [24, 7, 5]]))(x, y); return v > 0.4 ? v + strands : 0; }, ['g', 'v', 'w', 'd', 'W', 'c'], 3);
function mound(w, h, eggs, seed) { const g = grid(w, h); eggs.forEach(([cx, cy, r], k) => { const e = carve(w, h, (x, y) => ball(x, y, cx, cy, r, r * 1.2), ['g', 'f', 'e', 'E'], seed + k, 0.02); e.forEach((row, y) => row.forEach((c, x) => c !== '.' && g.set(x, y, c))); for (const [i, j, c] of [[0, 0, 'R'], [1, -1, 'r'], [-1, 1, 'r'], [-1, -1, 'r'], [2, 1, 'r'], [1, 2, 'r']]) g.set(cx + i, cy + j, c); }); return g.rows(); }
const nest = mound(34, 26, [[17, 8, 6], [9, 13, 5.5], [25, 13, 5.5], [5, 20, 4.5], [29, 20, 4.5], [17, 17, 6], [11, 21, 4], [23, 21, 4]], 5);

// ---- FROST WARDEN (60): a crown of ice spikes growing out of the wall around the door, lights in the ice instead of torches
function spikes(w, h, list) { const g = grid(w, h); for (const [bx, deg, len, r] of list) { const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = -Math.sin(a); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x + 0.5 - bx, py = y + 0.5 - h, t = px * dx + py * dy, s = -px * dy + py * dx; if (t < 0 || t > len) continue; const u = t / len, half = r * (u < 0.72 ? 0.8 + 0.28 * u : (1 - u) * 3.55); if (Math.abs(s) > half) continue;
  const v = s / half; g.set(x, y, v < -0.72 ? 'S' : v < -0.12 ? 'I' : v < 0.12 ? 'S' : v < 0.7 ? 'i' : 'j'); if (v > 0.12 && Math.sin(t * 0.5 + bx) > 0.86) g.set(x, y, 'j'); if (u < 0.2 && v > 0.12) g.set(x, y, 'J'); } } return g.rows(); }
const crown = spikes(76, 50, [[28, 128, 42, 3.4], [48, 52, 42, 3.4], [32, 109, 50, 4], [44, 71, 50, 4], [25, 148, 32, 3], [51, 32, 32, 3], [22, 164, 20, 2.6], [54, 16, 20, 2.6], [38, 90, 48, 4.4], [26, 118, 30, 3.2], [50, 62, 30, 3.2]]);
function lakeCracks(w, h, seed) { const g = grid(w, h), rnd = seeded(seed); for (let b = 0; b < 9; b++) { let x = w * (0.2 + rnd() * 0.6), y = h * (0.15 + rnd() * 0.7), a = rnd() * 6.3; for (let k = 0; k < 26 + rnd() * 24; k++) { g.set(x, y, k < 16 ? 'l' : 'k'); x += Math.cos(a); y += Math.sin(a) * 0.8; if (rnd() < 0.16) a += (rnd() - 0.5) * 1.8; } } return g.rows(); }
const iceKnight = THEMES.frost.sprites.frozen;

// ---- RASK & VESH (80): two thrones beside the door, a hill of gold, one torn carpet in both their colours
const throneR = ['.Y..........Y..', 'YGY..YYYY..YGY.', '.L.HLGGGGLH.L..', '.LHLRRRRRRLHL..', '.LLRRrRRrRRLL..', '.WLRrRRRRrRLw..', '.LLRRRyyRRRLL..', '.WLrRRyyRRrLw..', '.LLRRrRRrRRLL..', '.WLRrRRRRrRLw..', '.LLrRRRRRRrLL..', 'HLLRRrRRrRRLLHn', 'LWLsrrrrrrsLWLw', 'YLLRRRRRRRRLLYn', 'WLRRRHRRRRRRLWw', 'LWrRRRRRRHRrWLw', 'WLsrrrrrrrrsLWw', 'LWLLLHLLLHLLWLw', 'WLWWLWWLWWLWLWw', 'LWw.WLwwLWw.WLw', 'Ww...w..w...wWw'];
const throneP = throneR.map((r) => r.replace(/R/g, 'P').replace(/r/g, 'p').replace(/s/g, 'q').replace(/y/g, 'J'));
function gold(w, h, seed) { const rnd = seeded(seed), g = carve(w, h, (x, y) => { const u = (x / w) * 2 - 1, top = h * (1 - (1 - Math.abs(u) ** 1.9) * (0.86 + 0.08 * Math.sin(x * 0.7))); return y > top ? Math.min(6, y - top) : 0; }, ['g', 'G', 'G', 'Y'], seed, 0.3); for (let k = 0; k < w * 0.9; k++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); if (g[y][x] !== '.' && g[y][x + 1] && g[y][x + 1] !== '.') { g[y][x] = 'T'; g[y][x + 1] = 'Y'; if (g[y + 1]?.[x] && g[y + 1][x] !== '.') { g[y + 1][x] = 'g'; g[y + 1][x + 1] = 'g'; } } } for (const [x, y, c] of [[0.35, 0.55, 'R'], [0.6, 0.4, 'P'], [0.7, 0.75, 'R']]) { const X = Math.round(w * x), Y = Math.round(h * y); g.set(X, Y, c); g.set(X + 1, Y, c); g.set(X, Y + 1, c === 'R' ? 'r' : 'p'); } return g.rows(); }
function carpet(w, h, seed) { const g = grid(w, h), rnd = seeded(seed); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const left = x < w / 2, X = left ? x : w - 1 - x, c = left ? ['R', 'r', 's'] : ['P', 'p', 'q']; if ((y < 2 || y > h - 4) && x % 2) continue; if (X < 1 + (Math.sin(y * 0.7) > 0.75 ? 1 : 0)) continue; const dia = Math.abs(((y + 6) % 14) - 7) + Math.abs(X - 9); g.set(x, y, X === 2 || X === 4 ? 'g' : X === 3 ? c[1] : dia === 5 ? 'g' : dia < 3 ? c[2] : rnd() < 0.12 ? c[2] : rnd() < 0.55 ? c[1] : c[0]); }
  for (const [cx, cy, a, b] of [[7, h * 0.3, 3.4, 4.5], [w - 8, h * 0.62, 4, 5.4], [w * 0.45, h * 0.86, 3, 4]]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - cx) / a, (y - cy) / b) + Math.sin(x * 2 + y) * 0.13; if (d < 1) g[y][x] = '.'; else if (d < 1.3 && g[y][x] !== '.') g[y][x] = 'n'; } return g.rows(); }

// ---- MORTHUL (100): a giant crowned skull, the door is its mouth; ribs rise out of the floor along both sides
const skull = carve(60, 58, (x, y) => { const f = both(60, (a, b) => Math.max(ball(a, b, 13, 37, 8, 8), limb(a, b, [[13, 40, 5.5], [15, 50, 4.6], [16, 58, 4]]))); return Math.max(ball(x, y, 30, 24, 26, 20), f(x, y), ball(x, y, 30, 34, 13, 9)); }, ['n', 'd', 'b', 'b', 'B', 'e'], 9);
for (const sx of [-1, 1]) {
  for (let y = 18; y < 38; y++) for (let x = 0; x < 30; x++) { const d = Math.hypot((x - 12) / 7.2, (y - 28 + (x - 12) * 0.28) / 6); if (d < 1) skull.set(29.5 + sx * (x + 0.5), y, d > 0.84 ? 'n' : d > 0.42 ? 'k' : d > 0.22 ? 'h' : d > 0.12 ? 'G' : 'l'); }
  for (const [i, y] of [[1, 33], [1, 34], [2, 34], [1, 35], [2, 35], [2, 36], [1, 36], [3, 36]]) skull.set(29.5 + sx * (i - 0.5), y, 'k');
  for (let k = 0; k < 4; k++) { const x = 9.5 + k * 0.9, y = 45 + k * 3.4; for (let i = 0; i < 4; i++) { skull.set(29.5 + sx * (x + i), y, 'e'); skull.set(29.5 + sx * (x + i), y + 1, 'B'); skull.set(29.5 + sx * (x + i), y + 2, 'n'); } }
}
let cx = 37, cy = 5; for (const [dx, dy] of [[0, 1], [1, 1], [0, 1], [-1, 1], [-1, 1], [0, 1], [1, 1], [1, 1], [0, 1], [1, 1], [-1, 1]]) { cx += dx; cy += dy; skull.set(cx, cy, 'n'); }
const crownGold = ['....Y.........Y.........Y....', 'Y...G....Y....G....Y....G...Y', 'G..YGy..YGY..YGy..YGY..YGy..G', 'Yy.GYy..GYy..GYy..GYy..GYy.Yy', 'GyYGGyYGGGyYGGlyYGGGyYGGyYGGy', 'yGGyGGGyGGGyGlGlGyGGGyGGGyGGy', '.yYYYYYYYYYYYYlYYYYYYYYYYYYy.', '..yyyyyyyyyyyyyyyyyyyyyyyyy..'].map((r) => r.replace(/G/g, 'Z'));
const ribPillar = carve(24, 46, (x, y) => limb(x, y, [[1, 46, 4.4], [1.5, 34, 4], [4, 20, 3.4], [10, 9, 2.4], [20, 3, 0.7]]), ['n', 'd', 'b', 'B', 'e'], 6).rows();
function soulRing(r, seed) { const w = r * 2 + 2, h = Math.round(r * 1.5) + 2, g = grid(w, h), rnd = seeded(seed), at = (a, k, c) => g.set(w / 2 + Math.cos(a) * r * k, h / 2 + Math.sin(a) * r * 0.74 * k, c); for (let a = 0; a < 6.283; a += 0.006) { const gap = Math.sin(a * 5 + 1) > 0.93; if (!gap) at(a, 0.99, 'g'); if (!gap && rnd() < 0.92) at(a, 0.76, 'h'); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, X = Math.round(w / 2 + Math.cos(a) * r * 0.875), Y = Math.round(h / 2 + Math.sin(a) * r * 0.74 * 0.875); [['g.g', '.G.', 'g..'], ['.g.', 'g.g', '.gG'], ['gg.', '.G.', '.gg'], ['g..', 'gG.', '..g']][k % 4].forEach((row, j) => [...row].forEach((c, i) => c !== '.' && g.set(X - 1 + i, Y - 1 + j, c))); } return g.rows(); }

const stones = (stone, gap, more = {}) => ({ stone: stone.map((c) => '0x' + c.toString(16)), gap: '0x' + gap.toString(16), dirtPatches: 0, grassTufts: 2, seamTufts: 2, mossSpecks: 4, ...more });
const calm = { puddles: 0, mossPatches: 0, bones: 3, skulls: 1 };
const ground = L.json('floorThemes').grukk;
export const ROOMS = {
  20: [{ ...ground }, { seed: 14, art: { floor: stones([0x40382f, 0x3a332b, 0x463d33, 0x352e28], 0x1d1814, { dirtPatches: 3 }), decor: { ...calm, bones: 7, skulls: 2 } }, palette: hex({ e: 0xc4b89b, x: 0x2b2320 }), skip: ['banner', 'skullPole', 'drum', 'smallDrum'],
    sprites: { tusks: tuskGate.rows(), beast: beast.rows(), pelt: pelt.rows(), fence, firepit },
    under: [[6, 'pelt', 34, 118, false, 0.85]], wall: [[6, 'banner', 28, 14], [6, 'banner', 86, 14, true], [6, 'tusks', 34, 12], [6, 'beast', 38, 8]],
    glows: [[6, 8, 107, 17, '0xc9682c', 0.2], [6, 121, 107, 17, '0xc9682c', 0.2]],
    props: [[6, 'fence', 13, 59], [6, 'fence', 100, 59, true], [6, 'drum', 28, 63], [6, 'drum', 88, 63, true], [6, 'firepit', 1, 97], [6, 'firepit', 115, 97, true], [6, 'skullPole', 1, 121], [6, 'skullPole', 118, 121, true], [6, 'smallDrum', 0, 182], [6, 'skullPole', 118, 188, true]] }, [['grukk', 65, 112]]],
  40: [THEMES.brood, { seed: 23, art: { floor: stones([0x3a363c, 0x343036, 0x403b43, 0x2f2b32], 0x1a171d), decor: calm }, skip: ['cocoon', 'cocoonArm', 'webBig', 'hangSpider', 'thread'],
    sprites: { wallWeb: round(112, 74, 17, [0.2, 0.34, 0.5, 0.66, 0.82, 0.97], 8), silkArch: silkArch.rows(), nest, floorNest: round(108, 78, 15, [0.18, 0.34, 0.52, 0.72, 0.93], 6) },
    under: [[6, 'floorNest', 11, 104, false, 0.34]], wall: [[6, 'wallWeb', 9, 2], [6, 'webBig', 0, 5], [6, 'webBig', 100, 5, true], [6, 'cocoon', 31, 4], [6, 'cocoon', 90, 6], [6, 'cocoonArm', 42, 10], [6, 'cocoonArm', 82, 3], [6, 'silkArch', 41, 29]],
    glows: [[6, 13, 88, 18, '0x8e3a5c', 0.13], [6, 116, 88, 18, '0x8e3a5c', 0.13]], props: [[6, 'nest', -8, 76], [6, 'nest', 104, 76, true], [6, 'nest', -16, 214], [6, 'nest', 112, 206, true]] }, [['brood_mother', 65, 124]]],
  60: [THEMES.frost, { seed: 47, torches: false, art: { floor: stones([0x41525f, 0x3b4b57, 0x475a68, 0x364550], 0x26323b, { grassTufts: 0, seamTufts: 0, mossSpecks: 0 }), wall: { vines: 0 }, decor: { ...calm, bones: 1, skulls: 0 } }, palette: hex({ l: 0x7894a2 }), skip: ['frozen', 'doorIce', 'steps', 'ice', 'iceSmall', 'driftLow'],
    sprites: { crown, lake: lakeCracks(100, 130, 21) },
    under: [[6, 'lake', 15, 88, false, 0.6]], wall: [[6, 'crown', 27, 18]],
    glows: [[6, 65, 40, 34, '0x7fb4c8', 0.16], [6, 24, 40, 14, '0x7fb4c8', 0.2], [6, 106, 40, 14, '0x7fb4c8', 0.2]],
    props: [[6, 'crystalSmall', 20, 33], [6, 'crystalSmall', 102, 33, true], [6, 'frozen', 22, 57], [6, 'frozen', 92, 57, true], [6, 'frozen', -1, 98], [6, 'frozen', 115, 98, true], [6, 'driftBig', -14, 226], [6, 'driftBig', 108, 218], [6, 'crystal', 118, 210, true]] }, [['frost_warden', 65, 122]]],
  80: [THEMES.bandits, { seed: 33, art: { floor: stones([0x443a34, 0x3e352f, 0x4a4039, 0x38302b], 0x201a17), decor: calm }, skip: ['poster', 'posterOld', 'map', 'keg', 'flag', 'flagP', 'chest', 'sack', 'lanterns', 'crate', 'coins', 'cards'],
    sprites: { throneR, throneP, hill: gold(34, 15, 3), hillBig: gold(44, 20, 9), carpet: carpet(38, 118, 7) },
    under: [[6, 'carpet', 46, 70, false, 0.72]], wall: [[6, 'flag', 35, 14], [6, 'flagP', 80, 14], [6, 'lanterns', 26, 5], [6, 'lanterns', 63, 5], [6, 'posterOld', 11, 30], [6, 'poster', 110, 28]],
    glows: [[6, 45, 14, 13, '0xe6a840', 0.1], [6, 84, 14, 13, '0xe6a840', 0.1]],
    props: [[6, 'hillBig', -14, 57], [6, 'hillBig', 100, 57, true], [6, 'throneR', 34, 50], [6, 'throneP', 81, 50], [6, 'chest', 12, 72], [6, 'chest', 103, 72, true], [6, 'sack', 0, 78], [6, 'sack', 120, 79, true], [6, 'keg', 118, 100], [6, 'keg', 121, 111], [6, 'hill', -18, 214], [6, 'chest', 115, 158, true], [6, 'hill', 112, 206, true], [6, 'cards', 14, 163]] }, [['rask', 44, 116], ['vesh', 88, 116]]],
  100: [THEMES.morthul, { seed: 61, art: { floor: stones([0x3a363f, 0x343039, 0x403b46, 0x2f2b34], 0x19161e), wall: { vines: 3 }, decor: { ...calm, bones: 6, skulls: 2 } }, palette: hex({ e: 0xd2c8ab, Z: 0xa98842, Y: 0xc6a552 }), skip: ['brazier', 'pile', 'niche', 'rune', 'wallCandles', 'chain', 'ribs', 'banner'],
    sprites: { skullGate: skull.rows(), crownGold, ribPillar, soulRing: soulRing(38, 5) },
    under: [[6, 'soulRing', 26, 110, false, 0.55]], wall: [[6, 'banner', 7, 12], [6, 'banner', 107, 12], [6, 'skullGate', 35, 10], [6, 'crownGold', 51, 9]],
    glows: [[6, 52, 38, 11, '0x4f8a45', 0.16], [6, 78, 38, 11, '0x4f8a45', 0.16], [6, 65, 139, 34, '0x4f8a45', 0.07]],
    props: [[6, 'brazier', 27, 58], [6, 'brazier', 92, 58], [6, 'pile', 6, 63], [6, 'pile', 104, 63, true], [6, 'ribPillar', 0, 78], [6, 'ribPillar', 106, 78, true], [6, 'ribPillar', 0, 186], [6, 'ribPillar', 106, 186, true]] }, [['morthul', 65, 122]]],
};
for (const [floor, [T, boss, foes]] of Object.entries(ROOMS)) {
  const D = { ...T, boss }, all = { ...D.sprites, ...boss.sprites }, pal = { ...D.palette, ...boss.palette };
  for (const l of [boss.under, boss.wall, boss.props]) for (const p of l) { if (!all[p[1]]) throw new Error(`${floor}: ${p[1]}`); for (const ch of all[p[1]].join('')) if (ch !== '.' && !pal[ch]) throw new Error(`${floor} ${p[1]}: no colour ${ch}`); }
  const C = L.canvas(buildUp(D, { step: 6, layout: 0, boss: true }, L.art, { width: L.W, height: L.H, wallH: L.WALL }).pixels); L.door(C); if (boss.torches !== false) L.torches(C); L.squad(C, foes); L.png(C, `${out}/floor-${floor}.png`);
}
