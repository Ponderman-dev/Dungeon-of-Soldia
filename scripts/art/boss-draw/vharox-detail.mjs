// VHAROX, the OLD picked look with more detail (user, 2026-12-24: 'the old vharox is still better, just add more details or
// tweak that details'). Starts from the picked art (bosses-final-parts.json VHAROX) and paints ON it: the shape stays.
// Usage: node scripts/art/boss-draw/vharox-detail.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox.json
import fs from 'node:fs';
import { W as CW, canvas, tube, typed, bolt, poly, line, lerp } from './kit.mjs';
const DIR = new URL('../../../docs/proposals/art-redraw/', import.meta.url);
const old = JSON.parse(fs.readFileSync(new URL('bosses-final-parts.json', DIR), 'utf8')).VHAROX.body;
const src = old.art.rows.map((r) => [...r]), W = old.w, g = src.map((r) => [...r]);
const palette = [...old.art.palette, '0x4468c4', '0x9aa4bc', '0x7466a0', '0x2c4aa0']; // g body shade, h plate shade, i wing light, j dark outline
const at = (x, y) => (src[y] && src[y][x]) || '.';
const both = (x, y, c, on) => { for (const X of [x, W - 1 - x]) if (g[y] && (on ? on.includes(g[y][X]) : g[y][X] !== '.')) g[y][X] = c; };
src.forEach((r, y) => r.forEach((c, x) => {
  // round shading: the underside and the outer side of every blue mass is a step darker
  if (c === '4' && (at(x, y + 1) === '0' || (x < W / 2 ? at(x - 1, y) : at(x + 1, y)) === '0')) g[y][x] = 'g';
  // the outline against the background is darker, inner lines stay soft
  if (c === '0' && x > 13 && x < W - 14 && y > 5 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === '.')) g[y][x] = 'j';
}));
// belly: real plates (lit top, dark gap) in place of the dots
for (let y = 21; y <= 36; y++) for (let x = 28; x <= 33; x++) if ('d5'.includes(src[y][x])) g[y][x] = ['c', 'd', 'h'][(y - 21) % 3];
// scales: small shaded arcs, in rows, on the chest, shoulders and thighs
for (const [x, y] of [[24, 24], [26, 26], [23, 28], [25, 31], [22, 32], [26, 34], [20, 39], [23, 41], [20, 43], [17, 29]]) { both(x, y, 'g', '4'); both(x + 1, y + 1, 'g', '4'); both(x + 2, y, 'g', '4'); both(x + 1, y, '2', '4'); }
// forehead: a ridge of three plates down to the nose
for (const [x, y, c] of [[30, 8, '1'], [29, 9, 'g'], [30, 10, '1'], [29, 11, 'g'], [30, 14, '1'], [28, 15, 'g'], [30, 16, '1'], [27, 9, '2'], [26, 10, 'g']]) both(x, y, c, '1244g');
// cheeks: two scales, and a longer corner fang
both(26, 15, 'g', '4'); both(25, 16, 'g', '4'); both(26, 17, '2', '4');
both(26, 20, 'c');
// horns: ridges
for (const [x, y] of [[18, 4], [19, 5], [19, 7], [20, 7], [20, 8], [21, 8]]) both(x, y, '9', '5');
// wing skin: a light edge along each finger, and one thin bolt
src.forEach((r, y) => r.forEach((c, x) => { if (c === '8' && x < W / 2 && at(x + 1, y) === '6' && y > 9) both(x, y, 'i'); }));
for (const [x, y] of [[13, 6], [12, 7], [12, 8], [11, 9], [12, 10], [13, 10], [13, 11], [12, 12], [12, 13], [11, 14], [12, 15], [13, 15], [13, 16], [12, 17], [12, 18]]) { both(x + 1, y, 'f', '68i'); both(x, y, 'b', '68if'); }
// tail: bands
for (const [x, y] of [[50, 41], [50, 42], [47, 43], [47, 44], [53, 38]]) if ('24'.includes(g[y][x])) g[y][x] = 'g';

// ROUND 2 (user: 'maybe a better wings and bigger tail, two tails'): the same body and face, new wings and two thick tails.
const hex = (c) => palette[parseInt(c, 36)];
const SKIN = hex('8'), DARK = hex('6'), EDGE = hex('7'), B = [hex('2'), hex('4'), hex('g')], LINE = hex('j'), Y = hex('b'), G = hex('f'), O = hex('e'), BONE = [hex('5'), hex('9'), hex('9')], BL = hex('3');
export { palette };
// (user, on a 90 wide version: 'chill, that's SUPER BIG': he stays about as wide as the old look, 62; on the next one:
// 'still not a good wings, and his tail make it only one side')
// WING: skin panels between pointed fingers; each lower edge is a curve pulled up towards the wrist (`sag`).
// `bolts`: lightning runs down the fingers (1 / 2 = two flickers)
export function drawWing(cv, { shoulder, elbow, wrist, tips, root, sag = 0.13, spark: lit = true, bolts = 0 }, twin = true) {
  const ends = [...tips, root], scoop = ends.slice(1).map((t, i) => { const m = [(ends[i][0] + t[0]) / 2, (ends[i][1] + t[1]) / 2]; return [lerp(m[0], wrist[0], sag * 2), lerp(m[1], wrist[1], sag * 2)]; });
  const edge = [ends[0]];
  scoop.forEach((c, i) => { for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; edge.push([0, 1].map((d) => u * u * ends[i][d] + 2 * u * t * c[d] + t * t * ends[i + 1][d])); } });
  cv.lay(poly([shoulder, elbow, wrist, ...edge], SKIN), EDGE, twin);
  const inside = (cells) => new Map([...cells].filter(([k]) => { const [x, y] = k.split(',').map(Number); return cv.g[y][x] === SKIN; }));
  const inside2 = (cells) => new Map([...cells].filter(([k]) => { const [x, y] = k.split(',').map(Number); return cv.g[y][x] === SKIN || cv.g[y][x] === DARK; }));
  const R = (p) => p.map(Math.round);
  for (const t of tips.slice(1)) { // a shadow on the inner side of every finger, then the finger itself
    cv.lay(inside(line([R([wrist[0] + 1, wrist[1] + 1]), R([t[0] + 1, t[1] - 1])], DARK, 2)), null, twin);
    cv.lay(inside2(line([R(wrist), R(t)], hex('i'))), null, twin);
  }
  if (lit) { const i = 1, m = [(tips[i][0] + tips[i + 1][0]) / 2, (tips[i][1] + tips[i + 1][1]) / 2], at = (t, off) => R([lerp(wrist[0], m[0], t) + off, lerp(wrist[1], m[1], t)]); bolt(cv, [at(0.3, 1), at(0.45, -1), at(0.52, 2), at(0.72, 0)], Y, G, twin); }
  cv.lay(tube([[...shoulder, 2.6], [...elbow, 2.1], [...wrist, 1.7]], B), LINE, twin);
  cv.lay(tube([[...wrist, 1.7], [lerp(wrist[0], tips[0][0], 0.5) - 0.8, lerp(wrist[1], tips[0][1], 0.5) - 0.8, 1.4], [...tips[0], 0.8]], B), LINE, twin);
  cv.lay(typed(['.o.', 'owo', 'owo'], { o: BL, w: BONE[0] }, Math.round(wrist[0]) - 1, Math.round(wrist[1]) - 4), null, twin); // claw
  if (bolts) for (const [n, t] of tips.slice(1).entries()) { // jagged light down each finger
    const pts = [0.12, 0.34, 0.5, 0.7, 0.92].map((q, k) => { const off = k % 4 ? ((k + n + bolts) % 2 ? 1.6 : -1.6) : 0, L = Math.hypot(t[0] - wrist[0], t[1] - wrist[1]); return R([lerp(wrist[0], t[0], q) + (off * (t[1] - wrist[1])) / L, lerp(wrist[1], t[1], q) - (off * (t[0] - wrist[0])) / L]); });
    const cells = [...line(pts, 'x').keys()].map((k) => k.split(',').map(Number)); // thin: a bright line with a soft edge on one side
    for (const [x, y] of cells) if (cv.has(x + 1, y)) cv.put(x + 1, y, G);
    for (const [x, y] of cells) if (cv.has(x, y)) cv.put(x, y, bolts === 1 ? hex('c') : Y);
  }
}
// A TAIL through points [x, y, radius], with its spark just past the tip. `glow`: 0 the spark, 1 a taller one, 2 a burst, 3 none
export function drawTail(cv, pts, glow = 0) {
  cv.lay(tube(pts, B), LINE);
  const n = pts.length, dx = pts[n - 1][0] - pts[n - 2][0], dy = pts[n - 1][1] - pts[n - 2][1], L = Math.hypot(dx, dy) || 1;
  const x = Math.round(pts[n - 1][0] + (dx / L) * 3 - 2), y = Math.round(pts[n - 1][1] + (dy / L) * 3 - 2), key = { e: O, Y, w: hex('c') };
  if (glow === 0) cv.lay(typed(['..e..', '.eYe.', 'eYwYe', 'eYYYe', '.eee.'], key, x, y), null);
  if (glow === 1) cv.lay(typed(['.e...', '.eYe.', '.eYYe', 'eYwYe', 'eYYYe', '.eee.'], key, x, y - 1), null);
  if (glow === 2) cv.lay(typed(['Y...Y...Y', '.e.eYe.e.', '..eYYYe..', 'YeYwwwYeY', '.YYwwwYY.', 'YeYwwwYeY', '..eYYYe..', '.e.eYe.e.', 'Y...Y...Y'], key, x - 2, y - 2), null);
}
export const TAIL_BIG = [[60, 77, 4], [70, 79.5, 3.6], [80, 78, 3], [86, 72, 2.2], [86, 67, 1.5]];
export const TAIL_SMALL = [[60, 71, 3.4], [68, 74, 3], [75, 72, 2.4], [77, 67, 1.6]];
// The old body without wings and tail: its left half, mirrored (a grid of palette letters, 62 x 47)
export function oldBody() {
  const out = g.map((row) => row.map(() => '.'));
  for (let y = 0; y < old.h; y++) for (let x = 0; x < W / 2; x++) {
    const c = g[y][x];
    if (c === '.' || (x < 14 && y < 22) || (x < 22 && y < 20 && 'bf'.includes(c)) || ('678i'.includes(c) && y < 34)) continue;
    out[y][x] = out[y][W - 1 - x] = c;
  }
  return out;
}
function winged(o) {
  const cv = canvas();
  drawWing(cv, o);
  // two tails, both on HIS LEFT (the right of the picture): the small one behind, the big one in front
  drawTail(cv, TAIL_SMALL); drawTail(cv, TAIL_BIG);
  oldBody().forEach((r, y) => r.forEach((c, x) => { if (c !== '.') cv.put(21 + x, 37 + y, hex(c)); }));
  const pal = [...new Set(cv.g.flat().filter(Boolean))], ys = cv.g.map((r, y) => (r.some(Boolean) ? y : -1)).filter((y) => y >= 0), xs = cv.g[0].map((_, x) => (cv.g.some((r) => r[x]) ? x : -1)).filter((x) => x >= 0);
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - CW / 2, y: -h / 2, w, h, anchor: [w / 2, h], art: { palette: pal, rows: cv.g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
}
export const LOOKS = [
  ['A', 'Spread: wide open, like the old wings but with proper pointed panels.', { shoulder: [43, 60], elbow: [34, 49], wrist: [25, 39], tips: [[16, 55], [21, 65], [31, 69]], root: [43, 70] }],
  ['B', 'Raised: held high above his head, long fingers reaching out.', { shoulder: [43, 60], elbow: [36, 47], wrist: [28, 34], tips: [[17, 41], [15, 54], [23, 64], [33, 68]], root: [43, 70] }],
  ['C', 'Swept up: the tips point up and out, the most aggressive. No lightning on the skin.', { shoulder: [43, 60], elbow: [36, 55], wrist: [27, 48], tips: [[19, 34], [14, 50], [21, 62], [32, 68]], root: [43, 70], spark: false }],
];
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
const options = LOOKS.map(([label, idea, o]) => ({ label, idea, parts: { body: winged(o) } }));
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
fs.writeFileSync(new URL('vharox-upgrade/vharox.json', DIR), JSON.stringify({ id: 'vharox', name: 'Vharox: pick his wings', zoom: 3, options }, null, 1));
}
