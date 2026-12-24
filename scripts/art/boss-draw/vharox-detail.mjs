// VHAROX, the OLD picked look with more detail (user, 2026-12-24: 'the old vharox is still better, just add more details or
// tweak that details'). Starts from the picked art (bosses-final-parts.json VHAROX) and paints ON it: the shape stays.
// Usage: node scripts/art/boss-draw/vharox-detail.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox.json
import fs from 'node:fs';
import { W as CW, H as CH, canvas, tube, typed, bolt, wing } from './kit.mjs';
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
const now = { ...old, art: { palette, rows: g.map((r) => r.join('')) } };

// ROUND 2 (user: 'maybe a better wings and bigger tail, two tails'): the same body and face, new wings and two thick tails.
function winged() {
  const cv = canvas(), hex = (c) => palette[parseInt(c, 36)];
  const SKIN = hex('8'), DARK = hex('6'), EDGE = hex('7'), B = [hex('2'), hex('4'), hex('g')], LINE = hex('j'), Y = hex('b'), G = hex('f'), O = hex('e'), BONE = [hex('5'), hex('9'), hex('9')], BL = hex('3');
  wing(cv, { shoulder: [45, 58], elbow: [32, 42], wrist: [18, 34], tips: [[8, 50], [15, 58], [25, 63], [35, 63]], root: [44, 68], skin: SKIN, skinDark: DARK, edge: EDGE, bone: B, boneLine: LINE, armR: 2.6, finger: hex('i') });
  cv.lay(tube([[17, 34, 2.4], [12, 40, 1.9], [8, 48, 1.1]], B), LINE, true); // the front edge of the wing: blue, like the old one
  cv.lay(tube([[18, 33, 1.9], [17.5, 30, 1.5], [19, 28, 0.9]], BONE), BL, true); // the claw on top
  bolt(cv, [[25, 41], [23, 45], [27, 48], [23, 53], [26, 55], [24, 59]], Y, G, true);
  // the tails: out from behind the hips, along the floor and up, a spark at the end
  cv.lay(tube([[41, 75, 5], [31, 77, 4.3], [20, 75, 3.6], [13, 69, 2.8], [12, 62, 1.9]], B), LINE, true);
  for (const [x, y] of [[33, 76], [28, 76], [23, 75], [18, 72]]) cv.lay(typed(['.l.', 'l.l'], { l: hex('1') }, x, y), null, true);
  cv.lay(typed(['..e...', '..ee..', '.eYYe.', '.eYYYe', 'eYwYYe', 'eYYYYe', '.eYYe.', '..ee..'], { e: O, Y, w: hex('c') }, 9, 54), null, true);
  // the old body on top: its left half without wing and tail, mirrored
  for (let y = 0; y < old.h; y++) for (let x = 0; x < W / 2; x++) {
    const c = g[y][x];
    if (c === '.' || (x < 14 && y < 22) || (x < 22 && y < 20 && 'bf'.includes(c)) || ('678i'.includes(c) && y < 34)) continue;
    cv.put(21 + x, 37 + y, hex(c)); cv.put(21 + W - 1 - x, 37 + y, hex(c));
  }
  const pal = [...new Set(cv.g.flat().filter(Boolean))], ys = cv.g.map((r, y) => (r.some(Boolean) ? y : -1)).filter((y) => y >= 0), xs = cv.g[0].map((_, x) => (cv.g.some((r) => r[x]) ? x : -1)).filter((x) => x >= 0);
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - CW / 2, y: -h / 2, w, h, anchor: [w / 2, h], art: { palette: pal, rows: cv.g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
}
const big = winged(); console.log(`${big.w}x${big.h}, ${big.art.palette.length} colours`);
fs.writeFileSync(new URL('vharox-upgrade/vharox.json', DIR), JSON.stringify({ id: 'vharox', name: 'Vharox: new wings, two tails', zoom: 3, options: [
  { label: 'Before', idea: 'The detailed one from last time.', parts: { body: now } },
  { label: 'New', idea: 'Same body and face. Bigger wings with a real arm, finger bones and a small claw on top, and two long thick tails with a spark on each tip.', parts: { body: big } }] }, null, 1));
