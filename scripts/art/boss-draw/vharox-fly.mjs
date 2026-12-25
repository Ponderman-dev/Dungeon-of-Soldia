// VHAROX FLYING. Refused so far: the standing picture tilted; a long thin body; his pixels sheared ('want u to draw a new body');
// a new dragon with a profile head ('these are 3 different dragon', 'u just have to draw it as closely at the current vharox').
// his own limbs pasted on ('u get the idea but now it's choppy blocky').
// limbs redrawn smooth but long and fat with tiny claws ('OBSERVE THE SIZE OF THE LEGS AND HANDS!'); true limbs on a body twice as
// long as his ('HELL NO').
// So: head, wings, arms and feet are his OWN art at true size, the body is COMPACT as his, and body, thighs and tails
// run into each other (`grow`). side() = flying to the LEFT (three poses were shown, picked: A, flat); right = flipped; down = still to draw.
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
// HIS HEAD FROM THE SIDE (user: 'go with A but I want the head facing sideway too'): the brow, eye and cheek are the right half
// of his own face, same height; the snout in front, the skull behind; the horns are his own horn, twice.
const PROFILE = [
  '..........jjjjjjj......', '.......jjg2222222gjj...', '......jg2221122224ggj..', '.....jg22114g22g2244gj.', '....jg2114444444g4aaagj', '...jg21144g444aaaag44gj',
  '.jj22144444aaaabbb444gj', 'j222g44444444bb4444g4gj', 'jgaa44444444444g4444ggj', 'j44444g2g4444444g2g4gj.', '0444444g444444444g44gj.', '0cacacacacacac4444ggj..',
  '0caaaaaaaaaaaac44ggj...', '.0gggggggggggggggjj....', '..jjjjjjjjjjjjjjj......'];
const HORN = P.head.art.rows.slice(0, 9).map((r) => r.slice(20));
const rowsAt = (cv, rows, x, y, pal = palette) => rows.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(x + i, y + k, pal[parseInt(c, 36)])));
function sideHead(cv, x, y) {
  far(cv, (b) => rowsAt(b, HORN, x + 7, y - 6, P.head.art.palette));
  rowsAt(cv, PROFILE, x, y);
  rowsAt(cv, HORN, x + 15, y - 5, P.head.art.palette);
}

// FLYING LEFT (picked: A, the flat pose). COMPACT, as he is: chin to hips 16, about 20 wide (every stretched body was refused).
export function side() {
  const cv = canvas();
  const tail = ([x, y], h) => [[x, y, 4.4 * h], [x + 12 * h, y + 3, 3.8 * h], [x + 22 * h, y, 3 * h], [x + 27 * h, y - 7, 1.8]];
  far(cv, (b) => { own(b, 'wingR', 31, 10); leg(b, [48, 61], [56, 71]); own(b, 'armL', 23, 53); });
  own(cv, 'wingR', 40, 13);
  drawTail(cv, tail([56, 54], 0.85));
  flesh(cv, [[34, 50, 7], [42, 54, 8.8], [51, 57, 9.4]], { belly: -5.4 });
  grow(cv, (b) => drawTail(b, tail([57, 57], 1)), [57, 57], 8);
  leg(cv, [55, 60], [66, 67]);
  own(cv, 'armL', 36, 55);
  sideHead(cv, 13, 38);
  return cv;
}

const pack = (cv) => {
  const g = cv.g, pal = [...new Set(g.flat().filter(Boolean))], xs = g[0].map((_, x) => x).filter((x) => g.some((r) => r[x])), ys = g.map((_, y) => y).filter((y) => g[y].some(Boolean));
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - W / 2, y: y0 + h / 2 - H, w, h, anchor: [w / 2, h], art: { palette: pal, rows: g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const flip = (p) => ({ ...p, x: -p.x, art: { ...p.art, rows: p.art.rows.map((r) => [...r].reverse().join('')) } });
  const l = pack(side());
  const options = [
    { label: 'Left', idea: 'Pose A, with his head turned to the side: same brow, eye, teeth and horns.', parts: { body: l } },
    { label: 'Right', idea: 'The same drawing, turned round.', parts: { body: flip(l) } },
  ];
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', name: 'Vharox flying: pose A, head to the side', zoom: 3, verdict: true, options }, null, 1));
}
