// VHAROX FLYING: art of its own (user: tilting the front view was 'not these, i think u need to do a new art for the flying part').
// side() = flying to the LEFT, seen from the side (the game flips it for the right); dive() = flying DOWN the screen, at you.
// Usage: node scripts/art/boss-draw/vharox-fly.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json (review page)
import fs from 'node:fs';
import { W, H, canvas, tube, typed } from './kit.mjs';
import { palette, drawWing, drawTail, oldBody } from './vharox-detail.mjs';

const hex = (c) => palette[parseInt(c, 36)], KEY = Object.fromEntries([...'0123456789abcdefghij'].map((c) => [c, hex(c)]));
const B = [hex('2'), hex('4'), hex('g')], FAR = [hex('4'), hex('g'), hex('j')], LINE = hex('j'), NAVY = hex('a'), BONE = [hex('5'), hex('9'), hex('9')], BL = hex('3');
// HIS BODY (user, on a long thin first try: 'they look so different compared to what we have, the body shape'): the same chunky
// barrel, big head, horns and short thick limbs as the front view. A barrel through points [x, y, radius]; the striped belly is
// the side `t` > 0.2 of it (across), one plate every 3 pixels along it.
function barrel(cv, pts, stripes) {
  const cells = tube(pts, B), [a, z] = [pts[0], pts.at(-1)], L = Math.hypot(z[0] - a[0], z[1] - a[1]), d = [(z[0] - a[0]) / L, (z[1] - a[1]) / L];
  cv.lay(cells, LINE);
  if (stripes) for (const k of cells.keys()) {
    const [x, y] = k.split(',').map(Number), along = (x - a[0]) * d[0] + (y - a[1]) * d[1], across = (x - a[0]) * d[1] - (y - a[1]) * d[0];
    if (cv.g[y][x] !== LINE && across < -2.6 && across > -9.2 && along > -6 && along < L + 6) cv.put(x, y, hex(['c', 'd', 'h'][(((Math.floor(along) % 3) + 3) % 3)]));
  }
}
const horn = (cv, x, y) => oldBody().forEach((r, ry) => { if (ry >= 2 && ry <= 9) for (let c = 40; c <= 45; c++) if ('359'.includes(r[c])) cv.put(x + c - 40, y + ry - 2, hex(r[c])); });
const scales = (cv, list) => { for (const [x, y] of list) cv.lay(typed(['g2g', '.g.'], KEY, x, y), null); };
const claws = (cv, x, y, rows) => cv.lay(typed(rows, KEY, x, y), null);

export const SIDE_WING = { shoulder: [53, 51], elbow: [57, 39], wrist: [53, 27], tips: [[59, 13], [72, 19], [79, 32], [77, 46]], root: [67, 57], sag: 0.12, spark: false };
export function side(wing = SIDE_WING) {
  const cv = canvas();
  // the far wing, a step darker, just ahead of the near one
  const back = canvas(); drawWing(back, { ...wing, ...Object.fromEntries(['shoulder', 'elbow', 'wrist', 'root'].map((k) => [k, [wing[k][0] - 9, wing[k][1] - 2]])), tips: wing.tips.map(([x, y]) => [x - 12, y + 1]) }, false);
  const dim = { [hex('8')]: hex('6'), [hex('6')]: hex('7'), [hex('i')]: hex('8'), [hex('2')]: hex('4'), [hex('4')]: hex('g'), [hex('g')]: hex('j'), [hex('5')]: hex('9') };
  back.g.forEach((r, y) => r.forEach((c, x) => cv.put(x, y, c && (dim[c] || c))));
  // far leg and far arm
  cv.lay(tube([[55, 70, 5.4], [61, 78, 4.4]], FAR), LINE); claws(cv, 63, 77, ['.353.', '45453', '.3553', '45453', '.353.']);
  cv.lay(tube([[40, 54, 4.6], [33, 58, 4]], FAR), LINE); claws(cv, 28, 59, ['35g5g5gj', '350505j.', '.3.3.3..']);
  // both tails stream out behind him
  drawTail(cv, [[64, 61, 4], [73, 60, 3.3], [80, 62, 2.6], [85, 58, 1.7]]);
  drawTail(cv, [[64, 67, 4.6], [74, 70, 3.9], [83, 68, 3], [89, 71, 1.8]]);
  barrel(cv, [[45, 51, 10.5], [51, 58, 12], [57, 65, 10.5]], true);
  scales(cv, [[53, 47], [58, 52], [50, 51], [61, 58], [55, 56], [63, 63], [58, 61]]);
  // near leg tucked back, near arm held against his side: short and thick, like standing
  cv.lay(tube([[61, 69, 6.4], [70, 73, 5]], B), LINE); claws(cv, 73, 69, ['.353.', '45453', '.3553', '45453', '.3553', '45453', '.353.']);
  cv.lay(tube([[55, 53, 4.8], [57, 61, 4.4]], B), LINE); claws(cv, 53, 63, ['35g5g5gj', '350505j.', '3535353.', '.3.3.3..']);
  drawWing(cv, wing, false);
  // his head, the same face turned to the left
  horn(cv, 23, 26); horn(cv, 39, 25);
  cv.lay(typed([
    '........jjjjjjjj........', '......jjg22222ggjj......', '....jjg2221122244gjj....', '...jg4422g22g2244444gj..', '..aaaag4411444g4444444gj', '..jg4aaaa444aaaaa44444gj',
    '.jg4bbbaaaabbbb4444444gj', '.jg444bb44bbb4444444gggj', '.jg44g114444444g444444gj', '.jg4g2222g4444444g444ggj', '.jgg4411444444g44444ggj.', '.jg4aa444aa444444444ggj.',
    '.jg444444444444444gggj..', '.0cacaccacacac44ggggj...', '.0caaaaaaaaaac4ggjjj....', '..jjjjjjjjjjjjjjj.......',
  ], KEY, 21, 30), null);
  return cv;
}

export const DIVE_WING = { shoulder: [42, 47], elbow: [32, 40], wrist: [21, 45], tips: [[13, 33], [16, 21], [27, 16], [38, 24]], root: [46, 38], sag: 0.1, spark: false };
export function dive(wing = DIVE_WING) {
  const cv = canvas();
  // behind him: the tails and the feet
  drawTail(cv, [[55, 34, 4], [59, 26, 3.4], [66, 21, 2.6], [67, 14, 1.7]]);
  drawTail(cv, [[51, 34, 4.4], [51, 25, 3.8], [47, 17, 2.8], [50, 9, 1.8]]);
  for (const s of [0, 1]) { const m = (x) => (s ? W - 1 - x : x); cv.lay(tube([[m(44), 38, 6], [m(40), 32, 5]], FAR), LINE); claws(cv, m(40) - 4, 25, ['.3.3.3.3.', '353535353', '354545453']); }
  drawWing(cv, wing);
  // his broad back, as wide as his chest: a ridge down the middle, scales on both sides
  barrel(cv, [[52, 40, 10.5], [52, 48, 13.5], [52, 54, 12]], false);
  for (const [y, big] of [[33, 0], [37, 1], [42, 1], [47, 1]]) cv.lay(typed(big ? ['.55.', '5599', '5..9'] : ['55', '59'], KEY, big ? 50 : 51, y), null);
  scales(cv, [[44, 42], [46, 37], [42, 47], [46, 47], [57, 42], [55, 37], [59, 47], [55, 47]]);
  // both arms reach down in front of him, the same thick arms and hands
  for (const s of [0, 1]) { const m = (x) => (s ? W - 1 - x : x); cv.lay(tube([[m(40), 53, 5.6], [m(35), 60, 5]], B), LINE); claws(cv, m(35) - 4, 63, ['35g5g5g53', '35.5.5.53', '.3.3.3.3.']); }
  // his own face, low in front, mouth open
  oldBody().forEach((r, y) => r.forEach((c, x) => { if (y <= 20 && c !== '.') cv.put(21 + x, 46 + y, hex(c === 'b' ? 'c' : c)); }));
  cv.lay(typed(['0cacaccacac0', '0caaaaaaaac0', '0aaaaaaaaaa0', '0aa666666aa0', '0cacaccacac0', 'jg44444444gj', '.jjjjjjjjjj.'], KEY, 46, 65), null);
  return cv;
}

const pack = (cv) => {
  const g = cv.g, pal = [...new Set(g.flat().filter(Boolean))], xs = g[0].map((_, x) => x).filter((x) => g.some((r) => r[x])), ys = g.map((_, y) => y).filter((y) => g[y].some(Boolean));
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - W / 2, y: y0 + h / 2 - H, w, h, anchor: [w / 2, h], art: { palette: pal, rows: g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const flip = (p) => ({ ...p, x: -p.x, art: { ...p.art, rows: p.art.rows.map((r) => [...r].reverse().join('')) } });
  const l = pack(side()), d = pack(dive());
  const options = [
    { label: 'Left', idea: 'The same chunky body, face, horns and striped belly, turned to the side. Legs tucked, both tails streaming behind.', parts: { body: l } },
    { label: 'Right', idea: 'The same drawing, turned round.', parts: { body: flip(l) } },
    { label: 'Down', idea: 'Diving: his face and claws low in front, his broad back, feet and tails behind.', parts: { body: d } },
  ];
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', name: 'Vharox flying: new drawings', zoom: 3, verdict: true, options }, null, 1));
}
