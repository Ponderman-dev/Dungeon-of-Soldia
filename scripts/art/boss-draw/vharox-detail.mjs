// VHAROX, the OLD picked look with more detail (user, 2026-12-24: 'the old vharox is still better, just add more details or
// tweak that details'). Starts from the picked art (bosses-final-parts.json VHAROX) and paints ON it: the shape stays.
// Usage: node scripts/art/boss-draw/vharox-detail.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox.json
import fs from 'node:fs';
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
fs.writeFileSync(new URL('vharox-upgrade/vharox.json', DIR), JSON.stringify({ id: 'vharox', name: 'Vharox: old look, more detail', zoom: 3, options: [
  { label: 'Before', idea: 'The blue one you picked earlier, untouched.', parts: { body: old } },
  { label: 'Detailed', idea: 'Same shape, face and size. Added scales, shading, belly plates, ridged horns, longer fangs and one thin bolt in each wing.', parts: { body: now } }] }, null, 1));
