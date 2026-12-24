// VHAROX FLYING: art of its own (user: tilting the front view was 'not these, i think u need to do a new art for the flying part').
// side() = flying to the LEFT, seen from the side (the game flips it for the right); dive() = flying DOWN the screen, at you.
// Usage: node scripts/art/boss-draw/vharox-fly.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json (review page)
import fs from 'node:fs';
import { W, H, canvas } from './kit.mjs';
import { vharox } from './vharox-anims.mjs';
import { palette, drawWing, drawTail, oldBody } from './vharox-detail.mjs';

const hex = (c) => palette[parseInt(c, 36)], B = [hex('2'), hex('4'), hex('g')], LINE = hex('j');
// HIS BODY IS THE REAL ONE (user, on a long thin try and then a rebuilt chunky one: 'they look so different compared to what we
// have, the body shape', 'still looks off'): every part below is his own standing part, its pixel rows only slid sideways
// (`lean`: pixels per row, from row `from`), so chest, belly, limbs and head keep their exact shape. Wings and tails are redrawn.
const P = vharox().parts;
const DIM = { [hex('8')]: hex('6'), [hex('6')]: hex('7'), [hex('i')]: hex('8'), [hex('1')]: hex('2'), [hex('2')]: hex('4'), [hex('4')]: hex('g'), [hex('g')]: hex('j'), [hex('5')]: hex('9') };
function put(cv, part, { pic = 0, dx = 0, dy = 0, lean = 0, from = 0, dim = false, keep = () => true } = {}) {
  const rows = pic ? part.frames[pic - 1] : part.art.rows, x0 = Math.round(part.x - part.w / 2 + W / 2), y0 = Math.round(part.y - part.h / 2 + H);
  let out = 0;
  rows.forEach((r, k) => { if (!keep(k)) return; const y = y0 + out++, s = Math.round((y - from) * lean); [...r].forEach((c, x) => { if (c !== '.') cv.put(x0 + x + dx + s, y + dy, dim ? DIM[hex(c)] || hex(c) : hex(c)); }); });
}
// his head with the face slid over: he looks to the left
function lookLeft(cv, dx, dy) {
  const g = oldBody().slice(0, 21).map((q, y) => { if (y < 9) return q; const o = [...q], a = q.findIndex((c, x) => x >= 22 && c !== '.'), z = 61 - a; for (let x = a + 1; x < z; x++) o[x] = x + 2 < z ? q[x + 2] : y === 10 ? 'a' : 'g'; return o; });
  g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') cv.put(21 + x + dx, 37 + y + dy, hex(c)); }));
}

// any scale that touches the air gets the outline colour (a bent part shows edges that were covered before)
function closed(cv) {
  const open = [];
  cv.g.forEach((q, y) => q.forEach((c, x) => { if (B.includes(c) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !(cv.g[y + b] && cv.g[y + b][x + a]))) open.push([x, y]); }));
  for (const [x, y] of open) cv.put(x, y, LINE);
  return cv;
}

export const SIDE_WING = { shoulder: [57, 59], elbow: [63, 47], wrist: [59, 35], tips: [[66, 21], [78, 28], [85, 41], [82, 54]], root: [66, 66], sag: 0.12, spark: false };
export function side(wing = SIDE_WING) {
  const cv = canvas();
  const back = canvas(); drawWing(back, { ...wing, ...Object.fromEntries(['shoulder', 'elbow', 'wrist', 'root'].map((k) => [k, [wing[k][0] - 15, wing[k][1] - 1]])), tips: wing.tips.map(([x, y]) => [x - 18, y]) }, false);
  back.g.forEach((r, y) => r.forEach((c, x) => cv.put(x, y, c && (DIM[c] || c))));
  drawTail(cv, [[63, 70, 4], [72, 67, 3.3], [80, 68, 2.6], [85, 63, 1.7]]);
  drawTail(cv, [[63, 74, 4.4], [74, 75, 3.8], [84, 72, 2.9], [90, 74, 1.8]]);
  put(cv, P.legL, { lean: 1.25, from: 71, dim: true, dx: 1, dy: -1 });
  put(cv, P.legR, { lean: 1.25, from: 71, dx: -1, dy: -2 });
  put(cv, P.body, { lean: 0.55, from: 74 });
  drawWing(cv, wing, false);
  put(cv, P.armL, { dx: -5, lean: 0.5, from: 64 }); put(cv, P.armR, { dx: -7, lean: 0.5, from: 64, dy: 1 }); // (the near arm in front of his side)
  lookLeft(cv, -11, 2);
  return closed(cv);
}

// flying DOWN the screen, at you: head pushed forward, arms reaching, legs short below him, wings and tails swept up behind
export function dive() {
  const cv = canvas();
  put(cv, P.wingL, { pic: 1 }); put(cv, P.wingR, { pic: 1 });
  drawTail(cv, [[60, 66, 3.6], [69, 63, 3], [74, 55, 2.3], [72, 47, 1.6]]);
  drawTail(cv, [[60, 70, 4.4], [73, 70, 3.7], [82, 62, 2.8], [82, 53, 1.7]]);
  put(cv, P.legL, { dx: -1, dim: true, keep: (k) => k < 3 || k % 2 || k > 9 }); put(cv, P.legR, { dx: 1, dim: true, keep: (k) => k < 3 || k % 2 || k > 9 });
  put(cv, P.body);
  put(cv, P.armL, { pic: 1, dx: 0, dy: 1, lean: -0.35, from: 64 }); put(cv, P.armR, { pic: 1, dx: 0, dy: 1, lean: 0.35, from: 64 });
  put(cv, P.head, { pic: 5, dy: 5 });
  return closed(cv);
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
    { label: 'Left', idea: 'His own body, belly, arms, legs and head, leaning into the flight and looking where he goes. Wings and both tails stream behind.', parts: { body: l } },
    { label: 'Right', idea: 'The same drawing, turned round.', parts: { body: flip(l) } },
    { label: 'Down', idea: 'Coming down at you: head pushed forward, mouth open, claws reaching, wings and tails swept up behind.', parts: { body: d } },
  ];
  console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}`).join(' | '));
  fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-fly.json', import.meta.url), JSON.stringify({ id: 'vharox', name: 'Vharox flying: new drawings', zoom: 3, verdict: true, options }, null, 1));
}
