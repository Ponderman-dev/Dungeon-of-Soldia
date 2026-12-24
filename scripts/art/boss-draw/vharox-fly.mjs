// VHAROX FLYING. Refused so far: the standing picture tilted; a long thin body; his pixels sheared ('want u to draw a new body');
// a new dragon with a profile head ('these are 3 different dragon', 'u just have to draw it as closely at the current vharox').
// his own limbs pasted on ('u get the idea but now it's choppy blocky').
// limbs redrawn smooth but long and fat with tiny claws ('OBSERVE THE SIZE OF THE LEGS AND HANDS!'); true limbs on a body twice as
// long as his ('HELL NO').
// So: head, wings, arms and feet are his OWN art at true size, the body is COMPACT as his, and body, thighs and tails
// run into each other (`grow`). side(k) = flying to the LEFT in three poses to pick from; right = flipped; down = after the pick.
// Usage: node scripts/art/boss-draw/vharox-fly.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json (review page)
import fs from 'node:fs';
import { W, H, canvas, tube, curve } from './kit.mjs';
import { vharox } from './vharox-anims.mjs';
import { palette, drawTail } from './vharox-detail.mjs';

const hex = (c) => palette[parseInt(c, 36)], KEY = Object.fromEntries([...'0123456789abcdefghij'].map((c) => [c, hex(c)]));
const LINE = hex('j');
const DIM = { [hex('8')]: hex('6'), [hex('6')]: hex('7'), [hex('i')]: hex('8'), [hex('1')]: hex('2'), [hex('2')]: hex('4'), [hex('4')]: hex('g'), [hex('g')]: hex('j'), [hex('5')]: hex('9'), [hex('c')]: hex('d') };
// everything `draw` paints, one step darker (the far side of him)
const far = (cv, draw) => { const b = canvas(); draw(b); b.g.forEach((r, y) => r.forEach((c, x) => cv.put(x, y, c && (DIM[c] || c)))); };

// A FLESH shape through points [x, y, radius]: shaded in bands (light from above), his little scale marks, a closed outline.
// `belly`: his 6 wide band of striped plates, that many pixels off the middle (minus = the lower side), following the curve.
function flesh(cv, pts, { belly, marks = true, seed = 0 } = {}) {
  const c = curve(pts, 30), len = [0]; for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const cells = new Map();
  for (const k of tube(pts, ['x', 'x', 'x']).keys()) {
    const [x, y] = k.split(',').map(Number), px = x + 0.5, py = y + 0.5;
    let b = 0, bd = 1e9; c.forEach(([cx, cy, r], i) => { const d = Math.hypot(px - cx, py - cy) / r; if (d < bd) { bd = d; b = i; } });
    const i = Math.min(b, c.length - 2), dx = c[i + 1][0] - c[i][0], dy = c[i + 1][1] - c[i][1], L = Math.hypot(dx, dy) || 1, r = c[b][2];
    const up = -(py - c[b][1]) / r;
    let col = up > 0.52 ? '2' : up < -0.55 ? 'g' : '4';
    if (marks && bd < 0.8) { const m = (Math.round(x) + 2 * Math.round(y) + seed) % 7, n = (y + (seed >> 1)) % 4; if (n === 0 && (m === 0 || m === 2)) col = 'g'; else if (n === 0 && m === 1) col = '2'; else if (n === 1 && m === 3) col = 'g'; }
    if (belly !== undefined) { // (measured from the nearest point of the middle line, so the plates keep one width)
      let n = 0, nd = 1e9; c.forEach(([cx, cy], q) => { const d = Math.hypot(px - cx, py - cy); if (d < nd) { nd = d; n = q; } });
      const m = Math.min(n, c.length - 2), ex = c[m + 1][0] - c[m][0], ey = c[m + 1][1] - c[m][1], E = Math.hypot(ex, ey) || 1;
      const off = ((px - c[n][0]) * ey - (py - c[n][1]) * ex) / E, to = len[n] + ((px - c[n][0]) * ex + (py - c[n][1]) * ey) / E;
      if (Math.abs(off - belly) < 3 && nd < Math.abs(belly) + 5 && to < len.at(-1) + 5) col = 'cdh'[((Math.floor(to) % 3) + 3) % 3];
    }
    cells.set(k, hex(col));
  }
  cv.lay(cells, LINE);
}

// his own parts, as he stands
const P = vharox().parts;
function own(cv, name, x, y) {
  const p = P[name], pal = p.art.palette;
  p.art.rows.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(x + i, y + k, pal[parseInt(c, 36)])));
}
// Something that grows out of him at `root`: closer than `join` the two skins run into each other with no line between them
function grow(cv, draw, root, join) {
  const b = canvas(); draw(b);
  b.g.forEach((q, y) => q.forEach((c, x) => {
    if (!c) return;
    if (cv.has(x, y) && Math.hypot(x + 0.5 - root[0], y + 0.5 - root[1]) < join) { if (c !== LINE && cv.g[y][x] === LINE) cv.put(x, y, c); return; }
    cv.put(x, y, c);
  }));
}
// his leg at true size (10 wide at the thigh, 7 at the ankle) from hip to ankle, with his own foot on it
const FOOT = P.legR.art.rows.slice(9).map((r) => r.slice(4));
function leg(cv, [hx, hy], [ax, ay]) {
  grow(cv, (b) => flesh(b, [[hx, hy, 5.2], [(hx + ax) / 2, (hy + ay) / 2, 4.4], [ax, ay, 3.5]], { seed: 3 }), [hx, hy], 6.5);
  FOOT.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(Math.round(ax) - 4 + i, Math.round(ay) + 1 + k, P.legR.art.palette[parseInt(c, 36)])));
}
// COMPACT, as he is: 16 from chin to hips, about 20 wide (every stretched body was refused).
// Three poses from flat to upright; the head is the fixed point.
const POSES = {
  A: { torso: [[34, 50, 7], [42, 54, 8.8], [51, 57, 9.4]], belly: -5.4, legs: [[48, 61], [56, 71], [55, 60], [66, 67]], arms: [[23, 53], [36, 55]], wings: [[31, 10], [40, 13]], tails: [[56, 54], [57, 57]] },
  B: { torso: [[33, 52, 7], [39, 57, 8.8], [45, 63, 9.6]], belly: -4.4, legs: [[42, 67], [47, 77], [49, 66], [58, 75]], arms: [[20, 55], [37, 56]], wings: [[29, 11], [37, 14]], tails: [[50, 61], [51, 64]] },
  C: { head: 25, torso: [[40, 53, 7.2], [41, 59, 9.2], [44, 65, 10]], belly: -1.5, legs: [[39, 69], [42, 78], [48, 69], [56, 76]], arms: [[24, 57], [45, 56]], wings: [null, [42, 13]], tails: [[50, 63], [51, 67]] },
};
export function side(k = 'B') {
  const cv = canvas(), o = POSES[k], [f1, f2, n1, n2] = o.legs, [t1, t2] = o.tails;
  if (o.wings[0]) far(cv, (b) => own(b, 'wingR', ...o.wings[0])); else own(cv, 'wingL', 2, 13);
  far(cv, (b) => { leg(b, f1, f2); own(b, 'armL', ...o.arms[0]); });
  own(cv, 'wingR', ...o.wings[1]);
  const tail = ([x, y], w, h) => [[x, y, 4.4 * h], [x + 12 * w, y + 3, 3.8 * h], [x + 22 * w, y, 3 * h], [x + 27 * w, y - 7, 1.8]];
  drawTail(cv, tail(t1, 0.85, 0.85));
  flesh(cv, o.torso, { belly: o.belly });
  grow(cv, (b) => drawTail(b, tail(t2, 1, 1)), t2, 8);
  leg(cv, n1, n2);
  own(cv, 'armL', ...o.arms[1]);
  own(cv, 'head', o.head || 16, 33);
  return cv;
}

const pack = (cv) => {
  const g = cv.g, pal = [...new Set(g.flat().filter(Boolean))], xs = g[0].map((_, x) => x).filter((x) => g.some((r) => r[x])), ys = g.map((_, y) => y).filter((y) => g[y].some(Boolean));
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - W / 2, y: y0 + h / 2 - H, w, h, anchor: [w / 2, h], art: { palette: pal, rows: g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const WHY = { A: 'Flat: body level, legs trailing behind.', B: 'Diagonal: chest up, legs trailing low.', C: 'Upright: like he stands, but hovering, legs swept back.' };
  const options = Object.keys(POSES).map((k) => ({ label: k, idea: WHY[k], parts: { body: pack(side(k)) } }));
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', name: 'Vharox flying left: pick a pose', zoom: 3, options }, null, 1));
}
