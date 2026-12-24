// VHAROX FLYING. Refused so far: the standing picture tilted; a long thin body; his pixels sheared ('want u to draw a new body');
// a new dragon with a profile head ('these are 3 different dragon', 'u just have to draw it as closely at the current vharox').
// So: his face, horns, arms, legs, claws and wings are his OWN art, pixel for pixel (only moved, or turned by exact quarter
// turns), and the TORSO alone is drawn new for the pose, with his measured width, plates and scales.
// side() = to the LEFT (flipped for the right); dive() = DOWN the screen, at you.
// Usage: node scripts/art/boss-draw/vharox-fly.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json (review page)
import fs from 'node:fs';
import { W, canvas, tube, curve, H } from './kit.mjs';
import { vharox } from './vharox-anims.mjs';
import { palette, drawTail } from './vharox-detail.mjs';

const hex = (c) => palette[parseInt(c, 36)], KEY = Object.fromEntries([...'0123456789abcdefghij'].map((c) => [c, hex(c)]));
const LINE = hex('j');
const DIM = { [hex('8')]: hex('6'), [hex('6')]: hex('7'), [hex('i')]: hex('8'), [hex('1')]: hex('2'), [hex('2')]: hex('4'), [hex('4')]: hex('g'), [hex('g')]: hex('j'), [hex('5')]: hex('9'), [hex('c')]: hex('d') };
// everything `draw` paints, one step darker (the far side of him)
const far = (cv, draw) => { const b = canvas(); draw(b); b.g.forEach((r, y) => r.forEach((c, x) => cv.put(x, y, c && (DIM[c] || c)))); };

// A FLESH shape through points [x, y, radius]: shaded in bands (light from above), his little scale marks, a closed outline.
// `belly` [from, to]: that band across it (-1 .. 1 = its two edges) becomes his striped plates, which follow the curve.
function flesh(cv, pts, { belly, marks = true, seed = 0 } = {}) {
  const c = curve(pts, 30), len = [0]; for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const cells = new Map();
  for (const k of tube(pts, ['x', 'x', 'x']).keys()) {
    const [x, y] = k.split(',').map(Number), px = x + 0.5, py = y + 0.5;
    let b = 0, bd = 1e9; c.forEach(([cx, cy, r], i) => { const d = Math.hypot(px - cx, py - cy) / r; if (d < bd) { bd = d; b = i; } });
    const i = Math.min(b, c.length - 2), dx = c[i + 1][0] - c[i][0], dy = c[i + 1][1] - c[i][1], L = Math.hypot(dx, dy) || 1, r = c[b][2];
    const across = ((px - c[b][0]) * dy - (py - c[b][1]) * dx) / L / r, along = len[b] + ((px - c[b][0]) * dx + (py - c[b][1]) * dy) / L, up = -(py - c[b][1]) / r;
    let col = up > 0.52 ? '2' : up < -0.55 ? 'g' : '4';
    if (marks && bd < 0.8) { const m = (Math.round(x) + 2 * Math.round(y) + seed) % 7, n = (y + (seed >> 1)) % 4; if (n === 0 && (m === 0 || m === 2)) col = 'g'; else if (n === 0 && m === 1) col = '2'; else if (n === 1 && m === 3) col = 'g'; }
    if (belly && across > belly[0] && across < belly[1]) col = 'cdh'[((Math.floor(along) % 3) + 3) % 3];
    cells.set(k, hex(col));
  }
  cv.lay(cells, LINE);
}
// HIS OWN PARTS. turn: 0 as he stands, 1 = a quarter turn (feet to the right), 2 = upside down (feet up)
const P = vharox().parts;
const TURN = [(r) => r, (r) => [...r[0]].map((_, y) => r.map((q) => q[r[0].length - 1 - y]).join('')), (r) => [...r].reverse()];
function own(cv, name, x, y, { turn = 0, frame = 0 } = {}) {
  const p = P[name], pal = p.art.palette;
  TURN[turn](frame ? p.frames[frame - 1] : p.art.rows).forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(x + i, y + k, pal[parseInt(c, 36)])));
}

export function side() {
  const cv = canvas();
  far(cv, (b) => { own(b, 'wingR', 32, 10); own(b, 'legL', 52, 65, { turn: 1 }); own(b, 'armL', 24, 57); });
  drawTail(cv, [[60, 60, 3.4], [69, 61, 3], [77, 58, 2.4], [80, 53, 1.6]]);
  drawTail(cv, [[60, 65, 4], [71, 68, 3.6], [81, 67, 3], [88, 62, 2]]);
  flesh(cv, [[35, 50, 7], [42, 55, 10], [50, 60, 11], [56, 62, 9]], { belly: [-0.86, -0.3] });
  own(cv, 'legL', 57, 58, { turn: 1 });
  own(cv, 'wingR', 42, 12);
  own(cv, 'armL', 38, 57);
  own(cv, 'head', 16, 33);
  return cv;
}

export function dive() {
  const cv = canvas();
  own(cv, 'wingL', 10, 26); own(cv, 'wingR', 58, 26);
  drawTail(cv, [[57, 42, 3.4], [64, 38, 3], [69, 32, 2.4], [68, 25, 1.6]]);
  drawTail(cv, [[57, 46, 4], [68, 44, 3.6], [77, 37, 3], [78, 28, 2]]);
  own(cv, 'legL', 35, 36, { turn: 2 }); own(cv, 'legR', 55, 36, { turn: 2 });
  flesh(cv, [[52, 48, 7.5], [52, 53, 9.5], [52, 57, 10.5]]);
  own(cv, 'armL', 34, 60, { frame: 1 }); own(cv, 'armR', 61, 60, { frame: 1 });
  own(cv, 'head', 38, 50);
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
    { label: 'Left', idea: 'Same face, horns, arms, legs, claws and wings as the standing one. Only his body is turned into the flight.', parts: { body: l } },
    { label: 'Right', idea: 'The same drawing, turned round.', parts: { body: flip(l) } },
    { label: 'Down', idea: 'The same Vharox coming down at you: head low, claws in front, legs and tails up behind.', parts: { body: d } },
  ];
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', name: 'Vharox flying: new drawings', zoom: 3, verdict: true, options }, null, 1));
}
