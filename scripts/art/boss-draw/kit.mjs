// Drawing helpers for big hand-built bosses: a grid, round tubes (limbs, tails, horns), wings, paws, typed pictures, lightning.
export const W = 104, H = 84;
export function canvas(down = 0) { // `down`: the whole look sits this much lower on the grid
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y0, c) => { const y = y0 + down; if (c && x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
  // paints a set of cells `cells` (key 'x,y' -> colour) with an outline INSIDE the shape
  const stamp = (cells, line) => { for (const [k, c] of cells) { const [x, y] = k.split(',').map(Number); const edge = line && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !cells.has(`${x + a},${y + b}`)); put(x, y, edge ? line : c); } };
  const flip = (cells) => new Map([...cells].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [`${W - 1 - x},${y}`, c]; }));
  const lay = (cells, line, twin) => { stamp(cells, line); if (twin) stamp(flip(cells), line); };
  const has = (x, y) => !!(g[y + down] && g[y + down][x]);
  return { g, put, lay, has };
}
export const lerp = (a, b, t) => a + (b - a) * t;
// a smooth curve through points [x, y, radius]
export function curve(pts, n = 40) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3))); }
  }
  return out;
}
// a round tube: tones = [light, mid, dark]; lit from above, a little from the middle of the picture
export function tube(pts, tones) {
  const best = new Map();
  for (const [cx, cy, r] of curve(pts)) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
    if (d > r) continue;
    const k = `${x},${y}`, q = d / r;
    if (best.has(k) && best.get(k)[0] <= q) continue;
    const lit = (-dy * 0.8 + (cx < W / 2 ? dx : -dx) * 0.45) / r;
    best.set(k, [q, lit > 0.38 ? tones[0] : lit < -0.42 ? tones[2] : tones[1]]);
  }
  return new Map([...best].map(([k, v]) => [k, v[1]]));
}
export function poly(pts, colour) {
  const out = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let inside = false; const px = x + 0.5, py = y + 0.5;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside; }
    if (inside) out.set(`${x},${y}`, typeof colour === 'function' ? colour(x, y) : colour);
  }
  return out;
}
export function line(pts, c, thick = 1) {
  const out = new Map();
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) for (let t = 0; t < thick; t++) out.set(`${Math.round(lerp(x0, x1, k / n)) + t},${Math.round(lerp(y0, y1, k / n))}`, c); }
  return out;
}
// a picture typed as its LEFT HALF (the last column touches the middle), or whole with `whole`
export function typed(rows, key, x, y) { const out = new Map(); rows.forEach((r, j) => [...r].forEach((c, i) => { if (key[c]) out.set(`${x + i},${y + j}`, key[c]); })); return out; }
// lightning: a jagged bright line with a glow round it, only where the picture already is (skin, scales)
export function bolt(cv, pts, core, glow, twin) {
  for (const side of twin ? [0, 1] : [0]) {
    const c = [...line(pts, core).keys()].map((k) => k.split(',').map(Number)).map(([x, y]) => [side ? W - 1 - x : x, y]);
    for (const [x, y] of c) for (const [a, b] of [[1, 0], [-1, 0]]) if (cv.has(x + a, y + b)) cv.put(x + a, y + b, glow);
    for (const [x, y] of c) if (cv.has(x, y)) cv.put(x, y, core);
  }
}
// a wing: arm (shoulder -> elbow -> wrist), skin hung between the finger tips with a scalloped lower edge
export function wing(cv, { shoulder, elbow, wrist, tips, root, skin, skinDark, edge, bone, boneLine, armR = 3, hook, finger }) {
  const pts = [shoulder, elbow, wrist];
  let prev = wrist;
  tips.forEach((t, i) => { if (i) { const m = [(prev[0] + t[0]) / 2, (prev[1] + t[1]) / 2 - 7 + i]; pts.push([lerp(prev[0], m[0], 0.55), lerp(prev[1], m[1], 0.75)], m, [lerp(m[0], t[0], 0.45), lerp(m[1], t[1], 0.25)]); } pts.push(t); prev = t; });
  pts.push(root);
  const near = (x, y) => { let d = 99; for (const t of tips) { const L = Math.hypot(t[0] - wrist[0], t[1] - wrist[1]), u = Math.max(0, Math.min(1, ((x - wrist[0]) * (t[0] - wrist[0]) + (y - wrist[1]) * (t[1] - wrist[1])) / (L * L))); const s = (x - wrist[0]) * (t[1] - wrist[1]) - (y - wrist[1]) * (t[0] - wrist[0]); if (s < 0) d = Math.min(d, Math.abs(s) / L + (u <= 0 ? 9 : 0)); } return d; };
  cv.lay(poly(pts, (x, y) => (near(x, y) < 3.4 ? skinDark : skin)), edge, true);
  // `finger`: one colour = thin finger bones (a line), otherwise round ones in the bone tones
  if (finger) for (const t of tips) cv.lay(line([wrist, [Math.round((wrist[0] + t[0]) / 2 - 1), Math.round((wrist[1] + t[1]) / 2)], [Math.round(lerp(wrist[0], t[0], 0.88)), Math.round(lerp(wrist[1], t[1], 0.88))]], finger), null, true);
  else for (const t of tips) cv.lay(tube([[...wrist, 1.5], [(wrist[0] + t[0]) / 2 - 1.5, (wrist[1] + t[1]) / 2 - 1, 1.3], [...t, 0.8]], bone), null, true);
  cv.lay(tube([[...shoulder, armR + 0.6], [...elbow, armR], [...wrist, armR - 0.8]], bone), boneLine, true);
  if (hook) cv.lay(tube([[...wrist, 1.8], [wrist[0] + 1, wrist[1] - 4, 1.4], [wrist[0] + 4, wrist[1] - 7, 0.7]], hook.tones), hook.line, true);
}
// a foot or a hand: round toes, each with a hooked claw
export function paw(cv, x, y, n, B, L, bone, dark, r = 2.6, step = 4.6) {
  for (let i = 0; i < n; i++) { const tx = x + i * step; cv.lay(typed(['oooo', 'owwo', 'owso', '.oo.'], { o: dark, w: bone[0], s: bone[1] }, Math.round(tx - 2), Math.round(y + r - 1.2)), null, true); cv.lay(tube([[tx, y - 1.5, r], [tx, y, r]], B), L, true); }
}
