// Shared helpers of the animation builders (boss-anims.mjs, enemy-anims.mjs): cutting a picture into parts and
// turning POSES into clip tracks. A key is [time ms, ease, pose]; a pose: Y = the whole character shifts (pixels,
// -Y = up), and per part name: [angle, x, y, picture].
export const round = (v) => Math.round(v * 100) / 100;

// ---- cutting a picture into parts ---------------------------------------------------------------------------------
// A grid is a list of rows of single characters ('.' = empty). cut() takes the cells `inside(row, col)` out of the
// grid (they become '.'), and returns them as a new grid of the same size.
export const grid = (rows) => rows.map((r) => [...r]);
export function cut(g, inside) {
  const out = g.map((r) => r.map(() => '.'));
  g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.' && inside(y, x)) { out[y][x] = c; r[x] = '.'; } }));
  return out;
}
// A game part from a grid: trimmed to its pixels; (ox, oy) = where the grid's top-left is in character pixels;
// anchor = the turning point in character pixels.
export function part(g, palette, ox, oy, anchor, extra = []) {
  let x0 = Infinity, x1 = -1, y0 = Infinity, y1 = -1;
  for (const gg of [g, ...extra]) gg.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  const rowsOf = (gg) => gg.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1).join(''));
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const p = { x: ox + x0 + w / 2, y: oy + y0 + h / 2, w, h, art: { palette, rows: rowsOf(g) }, anchor: [anchor[0] - (ox + x0), anchor[1] - (oy + y0)] };
  if (extra.length) p.frames = extra.map(rowsOf);
  return p;
}
export const copy = (g) => g.map((r) => [...r]);
export const paint = (g, y, x, text) => { [...text].forEach((c, i) => { if (c !== ' ') g[y][x + i] = c; }); return g; };

// ---- poses to tracks ----------------------------------------------------------------------------------------------
export function build(parts, { length, hitAt, keys }) {
  const tracks = {};
  for (const name of Object.keys(parts)) {
    const t = { x: [], y: [], angle: [], frame: [] };
    for (const [time, ease, pose] of keys) {
      const e = pose[name] || [0, 0, 0, 0];
      const at = Math.round(time);
      t.angle.push({ t: at, v: round(e[0] || 0), ease });
      t.x.push({ t: at, v: round(e[1] || 0), ease });
      t.y.push({ t: at, v: round((pose.Y || 0) + (e[2] || 0)), ease });
      t.frame.push({ t: at, v: e[3] || 0, ease: 'hold' });
    }
    for (const prop of Object.keys(t)) if (t[prop].every((k) => Math.abs(k.v) < 0.01)) delete t[prop];
    if (Object.keys(t).length) tracks[name] = t;
  }
  return hitAt ? { length, hitAt, tracks } : { length, tracks };
}
export const REST = {};
// A held pose that shakes (the end of a wind-up): `amount` degrees on part `name`.
export function tremble(from, to, pose, name, amount, steps = 6) {
  const keys = [];
  for (let i = 0; i <= steps; i++) {
    const p = pose[name] || [0, 0, 0, 0];
    const d = i === steps ? 0 : (i % 2 ? amount : -amount);
    keys.push([from + ((to - from) * i) / steps, 'ease', { ...pose, [name]: [p[0] + d, p[1], p[2], p[3]] }]);
  }
  return keys;
}

