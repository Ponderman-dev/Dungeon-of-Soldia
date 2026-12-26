// VHAROX FLYING. Refused so far: the standing picture tilted; a long thin body; his pixels sheared ('want u to draw a new body');
// a new dragon with a profile head ('these are 3 different dragon', 'u just have to draw it as closely at the current vharox').
// his own limbs pasted on ('u get the idea but now it's choppy blocky').
// limbs redrawn smooth but long and fat with tiny claws ('OBSERVE THE SIZE OF THE LEGS AND HANDS!'); true limbs on a body twice as
// long as his ('HELL NO').
// So: face, horns, arms and feet are his OWN art at true size, the body is COMPACT as his, and body, thighs and tails
// run into each other (`grow`). side() = flying to the LEFT (three poses were shown, picked: A, flat); right = flipped; down() = towards you.
// Usage: node scripts/art/boss-draw/vharox-fly.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json (review page)
import fs from 'node:fs';
import { W, H, canvas, tube, curve } from './kit.mjs';
import { vharox } from './vharox-anims.mjs';
import { palette, drawWing, drawTail } from './vharox-detail.mjs';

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
function own(cv, name, x, y, pic = 0) {
  const p = P[name], pal = p.art.palette;
  (pic ? p.frames[pic - 1] : p.art.rows).forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(x + i, y + k, pal[parseInt(c, 36)])));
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
const FOOT = ['j4g2g44gj.', '354545453.', '.353535353', '..3.3.3.3.'];
function leg(cv, [hx, hy], [ax, ay]) {
  grow(cv, (b) => flesh(b, [[hx, hy, 5.2], [(hx + ax) / 2, (hy + ay) / 2, 4.4], [ax, ay, 3.5]], { seed: 3 }), [hx, hy], 6.5);
  FOOT.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(Math.round(ax) - 4 + i, Math.round(ay) + 1 + k, hex(c))));
}
// HIS HEAD FROM THE SIDE (user: 'go with A but I want the head facing sideway too'): the brow, eye and cheek are the right half
// of his own face, same height; the snout in front, the skull behind; the horns are his own horn, twice
// ('the eyes should be more in front and the horns pushed back').
const PROFILE = [
  '..........jjjjjjj......', '.......jjg2222222gjj...', '......jg2221122224ggj..', '.....jg22114g22g2244gj.', '....jg2114444aaag4444gj',
  '...jg21144aaaa4g44g44gj', '.jj2214aaaabbb444g444gj', 'j222g4444bb4444g4444g4j', 'jgaa44444444444g4444ggj', 'j44444g2g4444444g2g4gj.',
  '0444444g444444444g44gj.', '0cacacacacacac4444ggj..', '0caaaaaaaaaaaac44ggj...', '.0gggggggggggggggjj....', '..jjjjjjjjjjjjjjj......',
];
const HORN = P.head.art.rows.slice(0, 9).map((r) => r.slice(20));
const rowsAt = (cv, rows, x, y, pal = palette) => rows.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && cv.put(x + i, y + k, pal[parseInt(c, 36)])));
function sideHead(cv, x, y) {
  far(cv, (b) => rowsAt(b, HORN, x + 12, y - 6, P.head.art.palette));
  rowsAt(cv, PROFILE, x, y);
  rowsAt(cv, HORN, x + 18, y - 4, P.head.art.palette);
}

// FLYING LEFT (picked: A, the flat pose). COMPACT, as he is: chin to hips 16, about 20 wide (every stretched body was refused).
// `q` 0..1 = where he is in one wingbeat: a quick push down, a slower lift.
export const BEAT = { frames: 16, ms: 60 };
// HIS WINGS FROM THE SIDE, drawn for this view (his front view wings reused here: 'That wings?!?!?'): same arm, claw, skin and
// four fingers, but rooted along his back. Key poses from thrown up (0) over level to beaten down (4), blended in between.
const SWEEP = [
  { shoulder: [45, 51], elbow: [50, 37], wrist: [45, 26], tips: [[51, 9], [65, 13], [75, 24], [74, 38]], root: [59, 55] },
  { shoulder: [45, 51], elbow: [52, 41], wrist: [53, 33], tips: [[67, 21], [80, 28], [84, 38], [76, 47]], root: [59, 55] },
  { shoulder: [45, 51], elbow: [53, 47], wrist: [58, 45], tips: [[76, 42], [84, 50], [82, 59], [72, 61]], root: [59, 55] },
  { shoulder: [45, 51], elbow: [52, 53], wrist: [56, 57], tips: [[68, 71], [78, 70], [82, 61], [74, 54]], root: [59, 55] },
  { shoulder: [45, 51], elbow: [50, 57], wrist: [50, 66], tips: [[60, 81], [70, 77], [76, 68], [72, 58]], root: [59, 55] },
];
const mix = (a, b, t) => (typeof a === 'number' ? a + (b - a) * t : a.map((v, k) => mix(v, b[k], t)));
const ease = (t) => 0.5 - Math.cos(t * Math.PI) / 2;
function wingAt(q, keys = SWEEP) {
  q = ((q % 1) + 1) % 1;
  const lift = q >= 0.42, u = 4 * (lift ? 1 - ease((q - 0.42) / 0.58) : ease(q / 0.42)), k = Math.min(3, Math.floor(u)), o = {};
  for (const n of ['shoulder', 'elbow', 'wrist', 'tips', 'root']) o[n] = mix(keys[k][n], keys[k + 1][n], u - k);
  if (lift) o.tips = o.tips.map((t) => mix(t, o.wrist, 0.14 * Math.sin(((q - 0.42) / 0.58) * Math.PI))); // half folded on the way up
  return { ...o, sag: 0.12, spark: false };
}
const moved = (o, dx, dy) => ({ ...o, ...Object.fromEntries(['shoulder', 'elbow', 'wrist', 'root'].map((n) => [n, [o[n][0] + dx, o[n][1] + dy]])), tips: o.tips.map(([x, y]) => [x + dx, y + dy]) });
export function side(q = 0) {
  const cv = canvas(), w = (shift) => Math.sin((q + shift) * Math.PI * 2), wing = wingAt(q);
  // the tails wave: the further out, the wider and the later
  const tail = ([x, y], h, shift) => [[x, y, 4.4 * h], [x + 12 * h, y + 3 + 0.8 * w(shift), 3.8 * h], [x + 22 * h, y + 2.2 * w(shift - 0.15), 3 * h], [x + 27 * h, y - 7 + 3.4 * w(shift - 0.28), 1.8]];
  far(cv, (b) => { drawWing(b, moved(wingAt(q - 0.05), -7, -5), false); leg(b, [48, 61], [56 + 1.6 * w(0.5), 71 + w(0.3)]); own(b, 'armL', 23, 53 + Math.round(w(0.55))); });
  drawTail(cv, tail([56, 54], 0.85, 0.5));
  flesh(cv, [[34, 50, 7], [42, 54, 8.8], [51, 57, 9.4]], { belly: -5.4 });
  const t2 = tail([57, 57], 1, 0.62);
  grow(cv, (b) => drawTail(b, t2), [57, 57], 8);
  leg(cv, [55, 60], [66 + 1.6 * w(0), 67 + w(0.8)]);
  drawWing(cv, wing, false); // the near wing is ALWAYS in front of him, the far one always behind ('overlapping then underlapping the body')
  own(cv, 'armL', 36, 55 + Math.round(w(0.3)));
  sideHead(cv, 13, 38 + Math.round(0.8 * w(0.45)));
  return cv;
}

// FLYING DOWN the screen, towards you: his own face, hands and feet, mirrored round x 51.5. His front wings reused here were refused
// ('the wings don't look good': their skin hung in FRONT of him). Here the arm of the wing is the front edge and the skin and
// fingers stream out BEHIND it (up the screen), rooted on his back. Left wing, from thrown up (0) over level to beaten down (4).
const DIVE = [
  { shoulder: [45, 49], elbow: [36, 39], wrist: [27, 32], tips: [[13, 23], [13, 11], [22, 6], [33, 15]], root: [46, 40] },
  { shoulder: [45, 49], elbow: [34, 43], wrist: [23, 39], tips: [[7, 32], [8, 20], [18, 14], [31, 21]], root: [46, 40] },
  { shoulder: [45, 49], elbow: [33, 47], wrist: [21, 47], tips: [[4, 45], [5, 32], [15, 24], [30, 27]], root: [46, 40] },
  { shoulder: [45, 49], elbow: [33, 50], wrist: [22, 54], tips: [[7, 58], [5, 46], [14, 35], [30, 33]], root: [46, 40] },
  { shoulder: [45, 49], elbow: [34, 52], wrist: [24, 60], tips: [[13, 70], [8, 58], [14, 45], [30, 38]], root: [46, 41] },
];
const flipped = (draw) => (cv) => { const b = canvas(); draw(b); b.g.forEach((r, y) => r.forEach((c, x) => c && cv.put(W - 1 - x, y, c))); };
const both = (cv, draw) => { draw(cv); flipped(draw)(cv); };
const frontWing = (q) => wingAt(q, DIVE);
const SOLE = [...FOOT].reverse(); // a foot that trails behind: claws up
const HAND = P.armL.art.rows.slice(6);
export function down(q = 0) { // flat: his back behind his head, legs and tails trailing up the screen (a half upright one looked like sitting)
  const cv = canvas(), w = (s) => Math.sin((q + s) * Math.PI * 2), nod = Math.round(0.8 * w(0.45)), paw = Math.round(w(0.3));
  flesh(cv, [[52, 42, 8.2], [52, 48, 9.6], [52, 54, 10]], {});
  const hind = (s) => (b) => {
    const k = Math.round(1.2 * w(s));
    flesh(b, [[46, 43, 5], [41.5, 39.5, 4.5], [38.5, 35 + k, 3.6]], { seed: 3 });
    SOLE.forEach((r, n) => [...r].forEach((c, i) => c !== '.' && b.put(34 + i, 29 + n + k, hex(c))));
  };
  grow(cv, hind(0.1), [46, 43], 6.5); grow(cv, flipped(hind(0.35)), [57, 43], 6.5);
  // the tails grow out of the top of his rump, both to one side; the further out, the wider and the later they wave
  const t1 = [[50.5, 41, 4.4], [50 + 0.6 * w(0.5), 31, 3.8], [54 + 1.6 * w(0.35), 22, 3], [62 + 2.6 * w(0.22), 16.5, 1.8]];
  const t2 = [[55, 42, 3.7], [59 + 0.6 * w(0.6), 33.5, 3.1], [66 + 1.4 * w(0.45), 28, 2.4], [74 + 2 * w(0.32), 27 + w(0.32), 1.6]];
  grow(cv, (b) => drawTail(b, t2), [55, 42], 6); grow(cv, (b) => drawTail(b, t1), [50.5, 41], 6.5);
  // the arms grow out of his shoulders ('the hand is detached'): a round upper arm that runs into the body, his own hand on it
  const arm = (b) => { flesh(b, [[45, 53, 5], [39.5, 55.5, 4.6], [36.5, 59 + paw, 3.7]], { seed: 5 }); HAND.forEach((r, k) => [...r].forEach((c, i) => c !== '.' && b.put(32 + i, 60 + paw + k, P.armL.art.palette[parseInt(c, 36)]))); };
  grow(cv, arm, [45, 53], 7); grow(cv, flipped(arm), [58, 53], 7);
  // the wings sit on top of his back, always in front of the body, always behind the head
  const wing = (b) => drawWing(b, frontWing(q), false);
  grow(cv, wing, [45, 49], 4); grow(cv, flipped(wing), [58, 49], 4);
  own(cv, 'head', 38, 44 + nod);
  return cv;
}

const pack = (cv) => {
  const g = cv.g, pal = [...new Set(g.flat().filter(Boolean))], xs = g[0].map((_, x) => x).filter((x) => g.some((r) => r[x])), ys = g.map((_, y) => y).filter((y) => g[y].some(Boolean));
  const x0 = xs[0], w = xs.at(-1) - x0 + 1, y0 = ys[0], h = ys.at(-1) - y0 + 1;
  return { x: x0 + w / 2 - W / 2, y: y0 + h / 2 - H, w, h, anchor: [w / 2, h], art: { palette: pal, rows: g.slice(y0, y0 + h).map((r) => r.slice(x0, x0 + w).map((c) => (c ? pal.indexOf(c).toString(36) : '.')).join('')) } };
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const flip = (p) => ({ ...p, x: -p.x, art: { ...p.art, rows: p.art.rows.map((r) => [...r].reverse().join('')) } });
  // the whole body rises on the push of the wings
  const beat = (draw) => Array.from({ length: BEAT.frames }, (_, i) => { const q = i / BEAT.frames, p = pack(draw(q)); return { ...p, y: p.y + Math.round(-3 - 2 * Math.sin((q - 0.3) * Math.PI * 2)) }; });
  const pics = beat(side), dive = beat(down);
  const film = (f, list = pics) => ({ ms: BEAT.ms, pics: list.map((p) => ({ body: f(p) })) });
  const options = [
    { label: 'Down', idea: 'Flying down the screen, towards your heroes: new wings for this view, their skin streams out behind him, and his arms grow out of his shoulders. Same body as before.', parts: { body: dive[0] }, film: film((p) => p, dive) },
    { label: 'Left', idea: 'New wings, drawn for the side view: they sweep all the way from up to down. The near wing stays in front of his body, the far wing stays behind it.', parts: { body: pics[0] }, film: film((p) => p) },
    { label: 'Right', idea: 'The same, turned round.', parts: { body: flip(pics[0]) }, film: film(flip) },
  ];
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', note: 'vharox_fly3', name: 'Vharox flying down, left and right', zoom: 3, verdict: true, options }));
  // FEWER PICTURES PER SECOND ('do a comparison if the animation seems blocky with less fps'): the same beat (just under a second) in
  // fewer pictures, each held longer; the few that stay are the telling ones (top, half way, bottom, folded lift).
  const SPEEDS = [['A', 16, null], ['B', 8, null], ['C', 6, [0, 0.16, 0.28, 0.42, 0.6, 0.8]], ['D', 4, [0, 0.21, 0.42, 0.72]]], ALL = BEAT.frames * BEAT.ms;
  const few = (draw, n, at) => Array.from({ length: n }, (_, i) => { const q = at ? at[i] : i / n, p = pack(draw(q)); return { ...p, y: p.y + Math.round(-3 - 2 * Math.sin((q - 0.3) * Math.PI * 2)) }; });
  const IDEA = { A: 'as it is now: 16 pictures, about 17 a second.', B: '8 pictures, about 8 a second.', C: '6 pictures, about 6 a second.', D: '4 pictures, about 4 a second: the most old-school.' };
  const card = (id, name, draw, f) => ({ id: 'vharox', note: 'vharox_fps_' + id, name, zoom: 2, per: id === 'down' ? 1 : 2, bare: true, options: SPEEDS.map(([label, n, at]) => { const list = few(draw, n, at).map(f); return { label, idea: IDEA[label], parts: { body: list[0] }, film: { ms: ALL / n, pics: list.map((body) => ({ body })) } }; }) });
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fps.json', import.meta.url), JSON.stringify([card('down', 'Flying down', down, (p) => p), card('left', 'Flying left', side, (p) => p), card('right', 'Flying right', side, flip)]));
}
