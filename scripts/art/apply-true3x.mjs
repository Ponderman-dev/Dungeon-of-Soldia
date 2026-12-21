// PUTS THE TRUE-3x REDRAWS INTO THE GAME (session 77, user: "okay animate this just like the old ones").
// For each enemy in docs/proposals/art-redraw/true3x/: the new parts replace the old ones (same names), the OLD clips
// are kept move for move (every x / y offset x 2/3, because one art pixel is now 3 screen pixels instead of 2: the
// motion on screen is the same; angles, timing and picture numbers unchanged), and the extra PICTURES the clips use
// (slime squash, wisp flicker, rat on its back...) are redrawn here, in the old order.
// Rules untouched: `bodyWidth` is pinned to what the old picture measured. `minZoom: 3` replaces `artScale`.
// Run true3x-trial.mjs first. Usage: node scripts/art/apply-true3x.mjs [id ...]   (re-runnable: reads the old look
// from git-tracked enemies.json only the first time; afterwards it keeps the stored clips, see DONE below)
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const FILE = root + 'src/data/enemies.json', DIR = root + 'docs/proposals/art-redraw/true3x/';
const E = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const K = 2 / 3, r2 = (v) => Math.round(v * 100) / 100;

// ---- helpers ----
const check = (rows) => { for (const r of rows) if (r.length !== rows[0].length) throw new Error('row width: ' + r); return rows; };
// one-part blob: pictures of any size, stood on the ground line, centred; picture 0 = the art, the rest = frames
function blob(palette, pictures) {
  pictures.forEach(check);
  let W = Math.max(...pictures.map((p) => p[0].length)); W += W % 2; // even: the left edge on a whole pixel
  const H = Math.max(...pictures.map((p) => p.length));
  const fit = (rows) => { const l = Math.floor((W - rows[0].length) / 2), rr = W - rows[0].length - l;
    return [...Array(H - rows.length).fill('.'.repeat(W)), ...rows.map((x) => '.'.repeat(l) + x + '.'.repeat(rr))]; };
  const [first, ...rest] = pictures.map(fit);
  return { x: 0, y: -H / 2, w: W, h: H, anchor: [W / 2, H], art: { palette, rows: first }, frames: rest };
}
const shut = (rows, eye, skin) => { const at = rows.findIndex((r) => r.includes(eye)); return rows.map((r, i) => (i === at ? r.replaceAll(eye, skin) : r)); };
const withFrames = (part, frames) => { frames.forEach((f) => { check(f); if (f.length !== part.h || f[0].length !== part.w) throw new Error('frame size'); }); return { ...part, frames }; };
const blank = (rows, keepFrom) => rows.map((r, y) => (y < keepFrom ? '.'.repeat(r.length) : r));
const swapRow = (rows, y, text) => rows.map((r, i) => (i === (y < 0 ? rows.length + y : y) ? text : r));
// rows added on TOP of a part (hidden under the part above it, so a lifted head / cap shows body, not a hole)
const grow = (part, top) => ({ ...part, h: part.h + top.length, y: part.y - top.length / 2, anchor: [part.anchor[0], part.anchor[1] + top.length], art: { ...part.art, rows: check([...top, ...part.art.rows]) } });
// a leg drawn on 2 pixels INTO the body (the body is on top), so it never comes off when it turns
function rooted(part, side) {
  const rows = part.art.rows, col = side === 'L' ? part.w - 1 : 0, at = rows.findIndex((r) => r[col] !== '.');
  const out = rows.map((r, i) => (side === 'L' ? r + (i === at ? '00' : '..') : (i === at ? '00' : '..') + r));
  return { ...part, w: part.w + 2, x: part.x + (side === 'L' ? 1 : -1), anchor: [part.anchor[0] + (side === 'L' ? 0 : 2), part.anchor[1]], art: { ...part.art, rows: out } };
}
const legs = (parts) => Object.fromEntries(Object.entries(parts).map(([n, p]) => [n, /^leg[LR]/.test(n) ? rooted(p, n[3]) : p]));
// wisps: 0 rest, 1 / 2 the tip blown left / right (the tail the other way), 3 flared, 4 shrunk, 5 ember, 6 spark
function wisp(part, o) {
  const R = part.art.rows, push = (r, d) => (d < 0 ? r.slice(1) + '.' : '.' + r.slice(0, -1));
  const blow = (d) => R.map((r, y) => (y < o.tip ? push(r, d) : o.tail && y >= o.tail ? push(r, -d) : r));
  return blob(part.art.palette, [R, blow(-1), blow(1), R.flatMap((r, y) => (o.grow.includes(y) ? [r, r] : [r])), R.filter((r, y) => !o.shrink.includes(y)), o.ember, o.spark]);
}

// ---- per enemy: new parts (+ the pictures its clips use) ----
const BUILD = {
  slime(p) {
    const rest = p.body.art.rows;
    const lite = ['....000000....', '..0013222000..', '.014222222000.', '.012552255200.', '.012552255200.', '01222222222000', '01222222222000', '00000000000000', '.000000000000.'];
    const flat = ['.....000000.....', '..00134222000...', '.01222222222000.', '0122552225520000', '0122552225520000', '0122222222220000', '0000000000000000', '.00000000000000.'];
    const tall = ['...0000...', '..012200..', '.03422200.', '.01422200.', '.01222200.', '.01222200.', '0155255000', '0155255000', '0122222000', '0122222000', '0122222000', '0000000000', '.00000000.'];
    const puddle = ['...0000000000...', '0012222222220000', '.00000000000000.'];
    const drop = ['.00000000.', '.01220000.'];
    return { body: blob(p.body.art.palette, [rest, lite, flat, tall, shut(rest, '5', '2'), shut(flat, '5', '2'), puddle, drop, shut(lite, '5', '2')]) };
  },
  bat: (p) => p,
  rat(p) { const R = p.body.art.rows; return { tail: p.tail, body: withFrames(p.body, [swapRow(R, -1, '..00.0...00.0'), [...R].reverse()]) }; },
  spider: legs,
  fireImp(p) {
    return { body: grow(p.body, ['.01110.']), head: p.head,
      flame: withFrames(p.flame, [['4..', '.54', '565', '464', '.4.'], ['...', '...', '.4.', '...', '...']]) };
  },
  frostWisp: (p) => ({ body: wisp(p.body, { tip: 3, grow: [4, 7], shrink: [1, 5], ember: ['.000.', '02410', '02110', '.000.'], spark: ['.0.', '030', '.0.'] }) }),
  shadeWisp: (p) => ({ body: wisp(p.body, { tip: 3, tail: 10, grow: [5, 7], shrink: [1, 9], ember: ['.000.', '01310', '01110', '.000.'], spark: ['.0.', '030', '.0.'] }) }),
  puffshroom(p) { const b = grow(p.body, ['67444456', '67444456']); return { body: withFrames(b, [blank(b.art.rows, b.h - 2)]), head: p.head }; },
  mushling(p) { const b = grow(p.body, ['54445']); return { body: withFrames(b, [blank(b.art.rows, b.h - 2)]), head: p.head }; },
  beetle(p) {
    const R = p.body.art.rows, h = p.head;
    const neck = { ...h, w: h.w + 2, x: h.x - 1, anchor: [h.anchor[0] + 2, h.anchor[1]], art: { ...h.art, rows: h.art.rows.map((r, y) => (y >= 4 && y <= 6 ? '33' : '..') + r) } };
    return { head: neck, body: withFrames(p.body, [swapRow(R, -1, '..8..8..8..'), R.map((r, y) => (y < R.length - 2 ? r : '.'.repeat(r.length)))]) };
  },
  stormSprite(p) {
    const R = p.body.art.rows, white = (rows) => rows.map((r) => r.replaceAll('5', '4'));
    const more = R.map((r) => [...r]);
    for (const [y, x, c] of [[0, 3, '5'], [4, 0, '5'], [4, 14, '5'], [9, 12, '5'], [0, 9, '4'], [9, 4, '4']]) more[y][x] = c;
    const extra = more.map((r) => r.join(''));
    return { body: blob(p.body.art.palette, [R, white(R), extra, white(extra), ['..000..', '.02310.', '0234110', '.01110.', '..000..'], ['.0.', '040', '.0.']]) };
  },
  egg_sac(p) { const R = p.body.art.rows; return { body: blob(p.body.art.palette, [R, R.slice(8).map((r, i) => (i === 0 ? [...r].map((c, x) => (x % 2 ? '.' : c)).join('') : r))]) }; },
  spiderling: legs,
  swarmling: (p) => ({ body: grow(p.body, ['0110']), head: p.head }),
  boneRat(p) {
    const R = p.body.art.rows;
    const pile = [...blank(R, R.length).slice(2), '..0..00...0000', '010.0110.01121'];
    return { tail: p.tail, body: withFrames(p.body, [swapRow(R, -1, '..050...050...'), pile]) };
  },
};

const oldWidth = (def) => { let x0 = Infinity, x1 = -Infinity; for (const [n, q] of Object.entries(def.parts)) { if (n === 'weapon') continue; x0 = Math.min(x0, q.x - q.w / 2); x1 = Math.max(x1, q.x + q.w / 2); } return x1 - x0; };
const asked = process.argv.slice(2);
for (const id of Object.keys(BUILD)) {
  if (asked.length && !asked.includes(id)) continue;
  const def = E[id];
  if (def.minZoom) { console.log(id, 'already converted: skipped (restore enemies.json from git to redo)'); continue; }
  const neu = JSON.parse(fs.readFileSync(DIR + id + '.json', 'utf8')).options[0].parts;
  const parts = BUILD[id](neu);
  for (const n of Object.keys(def.parts)) if (!parts[n]) throw new Error(`${id}: part ${n} missing`);
  // the clips: every picture number must exist, offsets x 2/3
  for (const [clip, c] of Object.entries(def.anims || {})) for (const [n, t] of Object.entries(c.tracks)) {
    for (const k of t.frame || []) if (k.v > (parts[n].frames || []).length) throw new Error(`${id}.${clip}: ${n} picture ${k.v} missing`);
    for (const prop of ['x', 'y']) if (t[prop]) t[prop] = t[prop].map((k) => ({ ...k, v: r2(k.v * K) }));
  }
  if (!def.bodyWidth) def.bodyWidth = r2(oldWidth(def)); // the rules keep the old body size
  const order = Object.keys(def.parts); // the old draw order
  def.parts = Object.fromEntries(order.map((n) => [n, parts[n]]));
  def.height = Object.keys(parts).length === 1 ? neu[order[0]].h : Math.max(...Object.values(neu).map((q) => -(q.y - q.h / 2)));
  delete def.artScale;
  def.minZoom = 3;
  console.log(id, order.join(' '), '| height', def.height, '| bodyWidth', def.bodyWidth);
}
// ---- clip fixes on top of the conversion (always run, safe to repeat) ----
// SPIDERLING WALK (session 78, user: "his legs are not balance"): the old walk swung the left and right legs out of step
// and turned them a few degrees, which on a sprite this small crumbles the 1-pixel legs. Now both sides step TOGETHER
// (every frame is a mirror image) in whole pixels: front + back pairs lift while the middle pair stands, then swap.
{
  const step = (first) => [{ t: 0, v: first ? -1 : 0, ease: 'hold' }, { t: 80, v: first ? 0 : -1, ease: 'hold' }, { t: 160, v: first ? -1 : 0, ease: 'hold' }];
  const tracks = { body: E.spiderling.anims.walk.tracks.body };
  for (const side of ['L', 'R']) for (const n of [1, 2, 3]) tracks['leg' + side + n] = { y: step(n !== 2) };
  E.spiderling.anims.walk = { length: 160, tracks };
}
fs.writeFileSync(FILE, JSON.stringify(E, null, 2) + '\n');
