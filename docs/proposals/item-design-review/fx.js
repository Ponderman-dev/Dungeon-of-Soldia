// ITEM EFFECT LOOKS (proposal page, not game code; session 74). The new / reworked items' battle effects, each as
// options A / B / C drawn with the game's own pixel pen, sprites and shot looks at game size (characters x3).
// The picked option is then moved into the game (src/systems/*Fx.js + the scene). EFFECTS lists the page;
// drawEffect(ctx, id, key, t) draws one frame.
import heroes from '../../../src/data/heroes.json';
import enemies from '../../../src/data/enemies.json';
import minions from '../../../src/data/minions.json';
import { artPixels, partArt } from '../../../src/systems/pixelArt.js';
import { bodyBox, pen, rnd, FX_COLORS as C } from '../../../src/systems/statusFx.js';
import { projectileFx, impactFx, deathPuffFx } from '../../../src/systems/hitFx.js';
import { PAL } from './icon-draft.mjs';

export const Z = 3, W = 150, H = 92;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const on = (k, a, b) => k >= a && k < b;
const easeOut = (p) => 1 - (1 - p) * (1 - p);
const easeIn = (p) => p * p;
const lerp = (a, b, p) => a + (b - a) * p;
const X = { black: 0x1a1020, void: 0x0c0612, lilac: 0xd9b8ff, purple: 0x8a4fd0, deep: 0x4a2470, cyan: 0x7fd8ff, blue: 0x3b6fd0,
  orange: 0xff7a3d, red: 0xd0413a, ember: 0xc8361e, coral: 0xff4a4a, steel: 0xc8ccd6, frost: 0xdff6ff };
const ELEM = { fire: [C.fire, C.fire2, 0xc8361e], ice: [C.ice, C.white, 0x3b8ee0], electric: [C.elec, C.white, 0xc9a200], dark: [C.dark, C.lilac || 0xd9b8ff, C.dark2] };

// ---- fighters ------------------------------------------------------------------------------------
function actor(def, fx, fy, faceLeft) {
  const box = bodyBox(def.parts, def.height);
  const parts = Object.values(def.parts).map((p) => {
    const px = artPixels(partArt(p)); const h = px.length, w = Math.max(...px.map((r) => r.length));
    return { px, left: p.x - w / 2, top: p.y - h / 2 };
  });
  return { def, fx, fy, faceLeft, parts, box };
}
const mix = (a, b, k) => { const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };
function drawActor(ctx, a, st) {
  if (st.hide) return;
  ctx.globalAlpha = st.alpha ?? 1;
  for (const p of a.parts) p.px.forEach((row, y) => row.forEach((c, x) => {
    if (c === null) return;
    const relX = p.left + x;
    const gx = Math.round((a.faceLeft ? a.fx - relX - 1 : a.fx + relX) + (st.dx || 0)), gy = Math.round(a.fy + p.top + y + (st.dy || 0));
    ctx.fillStyle = hex(st.tint ? mix(c, st.tint[0], st.tint[1]) : c); ctx.fillRect(gx * Z, gy * Z, Z, Z);
  }));
  ctx.globalAlpha = 1;
}
function body(a, st = {}, side = -1) {
  const x = a.fx + (a.faceLeft ? -a.box.cx : a.box.cx) + (st.dx || 0), y = a.fy + (st.dy || 0);
  return { x, y, top: y + a.box.top, mid: y + a.box.mid, bot: y + a.box.bot, hw: a.box.hw, side };
}
function room(ctx) {
  ctx.fillStyle = '#1b1624'; ctx.fillRect(0, 0, W * Z, H * Z);
  ctx.fillStyle = '#231d2e';
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < W; x += 12) ctx.fillRect(x * Z, y * Z, 11 * Z, 7 * Z);
}
function paint(ctx, draws) {
  for (const [x, y, w, h, c, a] of draws) { ctx.globalAlpha = a ?? 1; ctx.fillStyle = hex(c); ctx.fillRect(Math.round(x) * Z, Math.round(y) * Z, w * Z, h * Z); }
  ctx.globalAlpha = 1;
}
const hero = (id) => heroes.find((h) => h.id === id);
// Round 2 (user: 'a different design of dark spirit'): 3 new spirit bodies, outline added by icon-draft build().
// Round 6 (user: 'just try make a new spirit with force mixing ideas'): each spirit MIXES ideas, drawn by hand in the
// game's creature style (like the Shade Wisp: outline in a dark shade of its own colour, flat colour, one highlight, simple face).
const SP_PAL = { o: '0x30243d', d: '0x4a2e80', m: '0x7a4fc0', h: '0xa884e0', w: '0xf4f2ea', g: '0xe8d8ff', k: '0x1a1020', s: '0xc8bfd8' };
const SPIRIT_BODIES = {
  A: { note: 'Wraith king (your notes: dark face, glowing eyes; smaller, meaner eyes = small slanted slits): a hooded cloak with only darkness inside and two glowing eyes, a purple flame crown and two little claws, trailing a wisp tail', map: [
    ".......o........", "......oho...o...", "...o..ogho.oho..", "..oho.oghhooho..", "..ohhoohghhhho..", "...ohhhhhhhho...",
    "...odmmmmmmdo...", "..odmkkkkkkmdo..", "..odkkkkkkkkdo..", "..odkgkkkkgkdo..", "..odkkwkkwkkdo..", "..odkkkkkkkkdo..",
    ".odmmkkkkkkmmdo.", "oho.ommmmmmo.oho", ".ooommmmmmmmooo.", "...ommmmmmmdo...", "....ommmmmdo....", ".....ommmdo.....",
    ".......omdo.....", "........ooo....."] },
  B: { note: 'Horned eye bat: a shadow orb with one big glowing eye, two horns and bat wings, trailing a wisp tail', map: [
    "....o........o....", "....oho....oho....", ".....oho..oho.....", "o.....oooooo.....o", "oo...ohmmmmmo...oo", "odo.ohmmmmmmmo.odo",
    "oddoohmwwwwmmooddo", "odddohwgkkgwmodddo", "oddddhwgkkgwmddddo", ".oddohmwwwwmmodo..", "..oo.ommmmmmdo.oo.", ".....ommmmmmdo....",
    "......ommmmdo.....", ".......ommdo......", "........omdo......", ".........odo......", "..........o......."] },
  C: { note: 'Fox spirit: a fox head with glowing eyes and a white muzzle on a ghost body, its tail a curling purple flame', map: [
    ".o............o.", "oho..........oho", "ohgo........ogmo", "ohggoooooooogmmo", "ohhmmmmmmmmmmmdo", "ohmmmmmmmmmmmmdo",
    "ohmgkmmmmmmgkmdo", "ohmggmmmmmmggmdo", ".ommmmwwwwmmmdo.", ".ohmmwwkkwwmmdo.", "..ommmwwwwmmdo..", "...ommmmmmmdo...",
    "...odmmmmmmdo...", "....odmmmmdo....", ".....odmmdoo....", "......odmdohoo..", ".......ooohgho..", "..........ooo..."] },
};
const spArt = (map) => { const W0 = Math.max(...map.map((r) => r.length)), rows0 = map.map((r) => r.padEnd(W0, '.')), keys = Object.keys(SP_PAL);
  return { palette: keys.map((k) => SP_PAL[k]), rows: rows0.map((r) => [...r].map((ch) => (ch === '.' ? '.' : String(keys.indexOf(ch)))).join('')) }; };
function outlined(map0) { const W0 = Math.max(...map0.map((r) => r.length)), map = map0.map((r) => r.padEnd(W0, '.')); // any size: the 1-pixel outline round the drawing (like icon-draft build, no 16x16 box)
  const h = map.length, w = map[0].length, at = (x, y) => (map[y] && map[y][x] && map[y][x] !== '.' ? map[y][x] : null);
  const palette = ['0x1a1020'], rows = [], D = '0123456789abcdefghijklmnopqrstuvwxyz';
  for (let y = -1; y <= h; y++) { let r = ''; for (let x = -1; x <= w; x++) { const ch = at(x, y);
    if (ch) { const c = '0x' + PAL[ch]; let k = palette.indexOf(c); if (k < 0) { palette.push(c); k = palette.length - 1; } r += D[k]; }
    else r += at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1) ? '0' : '.'; } rows.push(r); }
  return { palette, rows };
}
function shadeBeast(map0) { // dark body by rule: 'v' with open air above = light rim, open air below = deepest shade, else dark body; drawn 'p' = shade
  const W0 = Math.max(...map0.map((r) => r.length)), m = map0.map((r) => r.padEnd(W0, '.'));
  const filled = (x, y) => m[y] && m[y][x] && m[y][x] !== '.';
  return m.map((row, y) => [...row].map((ch, x) => {
    if (ch === 'p') return 'n';
    if (ch !== 'v') return ch;
    if (!filled(x, y - 1)) return 'v';
    if (!filled(x, y + 1)) return 'n';
    return 'p';
  }).join(''));
}
const spiritDef = (key) => { const art = spArt(SPIRIT_BODIES[key].map); return { ...minions.dark_spirit, parts: { body: { x: 0, y: -art.rows.length / 2, art } } }; };
let CAST = null;
function cast() {
  if (CAST) return CAST;
  CAST = {
    he: [actor(hero('knight'), 34, 80, false), actor(hero('mage'), 52, 64, false)],
    en: [[96, 60], [112, 80], [126, 56], [140, 76]].map(([x, y]) => actor(enemies.goblin, x, y, true)),
    spirit: actor(minions.dark_spirit, 16, 46, false),
    spirits: Object.fromEntries(Object.keys(SPIRIT_BODIES).map((k) => [k, actor(spiritDef(k), 16, 50, false)])),
  };
  return CAST;
}

// ---- drawing pieces ------------------------------------------------------------------------------
function sparks(g, x, y, n, cols, p, dist, seed, grav = 0) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.6, d = dist * easeOut(p) * (0.5 + rnd(seed + i * 3) * 0.6);
    g.px(x + Math.cos(a) * d, y + Math.sin(a) * d + grav * p * p * 10, cols[i % cols.length], 1 - p);
  }
}
function bolt(g, x0, y0, x1, y1, c, seed, segs = 4, jag = 3, a = 1, off = 0) {
  let px = x0, py = y0;
  for (let i = 1; i <= segs; i++) {
    const p = i / segs;
    const nx = x0 + (x1 - x0) * p + (i < segs ? (rnd(seed + i) - 0.5) * jag * 2 : 0), ny = y0 + (y1 - y0) * p + (i < segs ? (rnd(seed + i * 7) - 0.5) * jag * 2 : 0);
    g.line(px, py + off, nx, ny + off, c, a); px = nx; py = ny;
  }
}
function orb(g, x, y, el, r = 2, a = 1, t = 0) {
  const [c1, c2, c3] = ELEM[el];
  g.disc(x, y, r + 0.6, X.black, a); g.disc(x, y, r, c1, a); g.px(x - 1, y - 1, c2, a); g.px(x, y, c2, a * 0.8);
  if (el === 'electric') for (let i = 0; i < 2; i++) { const an = t / 60 + i * 3; g.px(x + Math.cos(an) * (r + 2), y + Math.sin(an) * (r + 2), c1, a); }
  if (el === 'fire') g.px(x + 1, y - r - 1, c2, a * (0.5 + 0.5 * Math.sin(t / 40)));
  if (el === 'dark') g.px(x + 1, y + 1, c3, a);
  if (el === 'ice') g.px(x + 1, y + 1, c3, a);
}
function trail(g, pts, el, a = 1) { const [c1, c2] = ELEM[el]; pts.forEach((p, i) => g.px(p.x, p.y, i % 2 ? c2 : c1, a * (1 - i / pts.length))); }
function arc(from, to, p, lift) { return { x: lerp(from.x, to.x, p), y: lerp(from.y, to.y, p) - Math.sin(p * Math.PI) * lift }; }
const SWORD = ['..c..', '..c..', '..c..', '..c..', 'bbbbb', '..d..', '..d..'];
const SHIELD = ['ccccc', 'cbbbc', 'cbbbc', 'cbbbc', '.cbc.', '..c..'];
const DOWN = ['.ccc.', '.ccc.', 'ccccc', '.ccc.', '..c..'];
function icon(g, map, x, y, cols, a = 1, sx = 1) {
  const w = map[0].length;
  map.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; const ox = Math.round((i - (w - 1) / 2) * sx); g.px(x + ox, y + j, cols[ch], a); }));
}
function flames(g, u, t, seed, a = 1) { // a burning enemy: flickering flame pixels on the body
  for (let i = 0; i < 4; i++) {
    const p = ((t / 380 + rnd(seed + i)) % 1);
    const x = u.x + (rnd(seed + i * 5) - 0.5) * u.hw * 2, y = u.mid + 2 - p * 9;
    g.px(x, y, p < 0.5 ? C.fire2 : C.fire, a * (1 - p)); if (p < 0.4) g.px(x, y + 1, C.fire, a * (1 - p));
  }
}
function snow(g, u, t, seed, a = 1) { for (let i = 0; i < 3; i++) { const p = ((t / 900 + rnd(seed + i)) % 1); g.px(u.x + (rnd(seed + i * 3) - 0.5) * u.hw * 2.4, u.top - 2 + p * 14, C.white, a * Math.sin(p * Math.PI)); } }
function hpBar(g, u, frac, col) { g.rect(u.x - 7, u.top - 5, 14, 2, X.black); g.rect(u.x - 7, u.top - 5, Math.round(14 * frac), 2, col); }

// ---- the effects ---------------------------------------------------------------------------------
// Each option fn(k, s) draws into s.g (pen) and sets s.en[i] / s.he[i] = { dx, dy, tint, hide, alpha }.
// s.u(i) = enemy i's body, s.h(i) = hero i's body, s.sp = the spirit's body. k = ms inside the loop.
function shot(s, type, from, to, p, t) { s.g.out.push(...projectileFx(type, from, { x: lerp(from.x, to.x, p), y: lerp(from.y, to.y, p) }, t)); }
function hit(s, type, q, i, t, seed = 0, from = null) {
  if (q <= 0 || q >= 1) return;
  const o = impactFx(type, q, s.u(i), t, seed, from); s.g.out.push(...o.draws);
  if (o.tint) s.en[i].tint = o.tint; if (o.dx) s.en[i].dx = (s.en[i].dx || 0) + o.dx;
}
const mid = (u) => ({ x: u.x, y: u.mid });

// 1) DARK SPIRIT: volley at 3 enemies, then the blessing on the heroes.
const SPIRIT = {
  A: { note: 'Game\'s dark wisp shots; blessing = purple ring at the feet + rising motes + purple tint', fn(k, s, t) {
    const from = mid(s.sp);
    [0, 1, 2].forEach((i, n) => { const a = 250 + n * 90; if (on(k, a, a + 450)) shot(s, 'dark', from, mid(s.u(i)), ph(k, a, a + 450), t); hit(s, 'dark', ph(k, a + 450, a + 970), i, t, n); });
    blessA(k, s, t);
  } },
  B: { note: 'Small purple orbs with a tail; blessing = a dotted purple arc from the spirit to each hero, then sparkles', fn(k, s, t) {
    const from = mid(s.sp);
    [0, 1, 2].forEach((i, n) => { const a = 250 + n * 90, to = mid(s.u(i)), p = ph(k, a, a + 450);
      if (on(k, a, a + 450)) { const pts = []; for (let j = 0; j < 5; j++) pts.push(arc(from, to, Math.max(0, p - j * 0.04), 10)); trail(s.g, pts, 'dark'); orb(s.g, pts[0].x, pts[0].y, 'dark', 1.5, 1, t); }
      if (on(k, a + 450, a + 800)) { const q = ph(k, a + 450, a + 800); sparks(s.g, to.x, to.y, 8, [X.lilac, C.dark], q, 8, n * 9); s.en[i].tint = [C.dark, 0.4 * (1 - q)]; } });
    if (on(k, 1500, 1900)) { const q = ph(k, 1500, 1900); s.he.forEach((_, i) => { const to = mid(s.h(i)); for (let j = 0; j < 9; j++) { const pp = j / 9; if (pp > q) break; const pt = arc(from, to, pp, 12); s.g.px(pt.x, pt.y, j % 2 ? X.lilac : C.dark, 1 - q * 0.5); } }); }
    if (on(k, 1800, 2800)) { const q = ph(k, 1800, 2800); s.he.forEach((_, i) => { const u = s.h(i); for (let j = 0; j < 4; j++) { const r = rnd(j + i * 9 + Math.floor(t / 160)); if (r > 0.6) star(s.g, u.x + (rnd(j * 3 + i) - 0.5) * u.hw * 2.6, u.top + rnd(j * 7 + i) * (u.y - u.top), X.lilac, 1 - q); } }); }
  } },
  C: { note: 'Quick violet beams (instant); blessing = a purple flame flickering over each hero\'s head', fn(k, s, t) {
    const from = mid(s.sp);
    [0, 1, 2].forEach((i, n) => { const a = 300 + n * 70, to = mid(s.u(i));
      if (on(k, a, a + 160)) { s.g.line(from.x, from.y, to.x, to.y, X.lilac, 1); s.g.line(from.x, from.y + 1, to.x, to.y + 1, C.dark2, 0.8); }
      if (on(k, a + 120, a + 500)) { const q = ph(k, a + 120, a + 500); s.g.line(to.x - 3, to.y - 3, to.x + 3, to.y + 3, X.lilac, 1 - q); s.g.line(to.x - 3, to.y + 3, to.x + 3, to.y - 3, X.lilac, 1 - q); s.en[i].tint = [C.dark, 0.45 * (1 - q)]; } });
    if (on(k, 1500, 2900)) { const q = ph(k, 1500, 2900), a = q < 0.1 ? q * 10 : q > 0.85 ? (1 - q) / 0.15 : 1; s.he.forEach((_, i) => { const u = s.h(i);
      for (let j = 0; j < 5; j++) { const p = ((t / 300 + j / 5) % 1); s.g.px(u.x - 2 + (j % 3) * 2 + Math.round(Math.sin(t / 90 + j)), u.top - 2 - p * 6, p < 0.4 ? X.lilac : C.dark, a * (1 - p)); }
      s.g.px(u.x, u.top - 3, C.white, a * 0.7); if (q < 0.15) s.he[i].tint = [C.dark, 0.4 * (1 - q / 0.15)]; }); }
  } },
};
function blessA(k, s, t) {
  if (!on(k, 1500, 2900)) return;
  const q = ph(k, 1500, 2900);
  s.he.forEach((_, i) => { const u = s.h(i);
    if (q < 0.25) s.g.ring(u.x, u.y, 3 + q * 4 * 8, C.dark, 1 - q * 4, (3 + q * 32) * 0.35);
    for (let j = 0; j < 4; j++) { const p = ((t / 700 + j / 4 + i * 0.3) % 1); s.g.px(u.x + (rnd(j + i * 5) - 0.5) * u.hw * 2.4, u.y - p * 18, j % 2 ? X.lilac : C.dark, (1 - p) * (1 - ph(q, 0.8, 1))); }
    s.he[i].tint = [C.dark, 0.18 + 0.1 * Math.sin(t / 120)]; });
}
function star(g, x, y, c, a) { g.px(x, y, C.white, a); g.px(x + 1, y, c, a); g.px(x - 1, y, c, a); g.px(x, y + 1, c, a); g.px(x, y - 1, c, a); }

// 2) ECLIPSE IDOL: black hole opens on the group, pulls for 2s, bursts.
const HOLE = { x: 118, y: 62 };
function pull(k, s, open = 300, end = 2300, fast = 0) {
  const p = fast ? easeOut(ph(k, open, open + fast)) * 0.62 : easeIn(ph(k, open, end)) * 0.55;
  s.en.forEach((st, i) => { const a = s.base[i]; st.dx = (HOLE.x - a.x) * p; st.dy = (HOLE.y - a.y) * p * 0.6 + Math.sin(t0(k) / 50 + i) * (p > 0 ? 0.6 : 0); });
}
const t0 = (k) => k;
function burstHit(k, s, a, b, col) { if (on(k, a, b)) { const q = ph(k, a, b); s.en.forEach((st) => { st.tint = [col, 0.6 * (1 - q)]; st.dx += Math.round(Math.sin(q * 30) * (1 - q)); }); } }
const ECLIPSE = {
  A: { note: 'Black disc with a turning purple rim, bits spiral in; bursts as a purple shock ring', fn(k, s, t) {
    pull(k, s); const grow = easeOut(ph(k, 0, 300)), shrink = 1 - ph(k, 2300, 2450), r = 6 * grow * shrink;
    if (r > 0.5) { s.g.disc(HOLE.x, HOLE.y, r + 1, C.dark, 0.9); s.g.disc(HOLE.x, HOLE.y, r, X.void);
      for (let i = 0; i < 6; i++) { const an = t / 180 + (i / 6) * Math.PI * 2; s.g.px(HOLE.x + Math.cos(an) * (r + 1.5), HOLE.y + Math.sin(an) * (r + 1.5), X.lilac, 0.9); }
      if (on(k, 300, 2300)) for (let i = 0; i < 10; i++) { const p = ((t / 900 + i / 10) % 1), an = i * 2.4 + p * 3, d = (1 - p) * 26 + r; s.g.px(HOLE.x + Math.cos(an) * d, HOLE.y + Math.sin(an) * d * 0.7, i % 2 ? X.lilac : C.dark, p); } }
    if (on(k, 2300, 2900)) { const q = ph(k, 2300, 2900); s.g.ring(HOLE.x, HOLE.y, 3 + easeOut(q) * 30, C.dark, 1 - q, (3 + easeOut(q) * 30) * 0.6); s.g.ring(HOLE.x, HOLE.y, 2 + easeOut(q) * 24, X.lilac, (1 - q) * 0.7, (2 + easeOut(q) * 24) * 0.6); if (q < 0.25) s.g.disc(HOLE.x, HOLE.y, 8 * (1 - q * 4), C.white, 1 - q * 4); }
    burstHit(k, s, 2300, 2800, C.dark);
  } },
  B: { note: 'A real eclipse: black disc with a gold flickering corona and slow rays; bursts in a white flash', fn(k, s, t) {
    pull(k, s); const grow = easeOut(ph(k, 0, 300)), shrink = 1 - ph(k, 2300, 2400), r = 6 * grow * shrink;
    if (r > 0.5) { for (let i = 0; i < 8; i++) { const an = t / 900 + (i / 8) * Math.PI * 2, len = r + 3 + (i % 2) * 2 + Math.sin(t / 100 + i); s.g.line(HOLE.x + Math.cos(an) * (r + 1), HOLE.y + Math.sin(an) * (r + 1), HOLE.x + Math.cos(an) * len, HOLE.y + Math.sin(an) * len, i % 2 ? C.gold : C.gold2, 0.8); }
      s.g.disc(HOLE.x, HOLE.y, r + 1, C.gold2); s.g.disc(HOLE.x, HOLE.y, r, X.void); s.g.px(HOLE.x + r * 0.6, HOLE.y - r * 0.6, C.white, 0.9); }
    if (on(k, 2300, 2900)) { const q = ph(k, 2300, 2900); if (q < 0.3) s.g.disc(HOLE.x, HOLE.y, 14 * (1 - q / 0.3) + 2, C.white, 1 - q / 0.3);
      for (let i = 0; i < 12; i++) { const an = (i / 12) * Math.PI * 2, d0 = 4 + easeOut(q) * 10, d1 = d0 + 10 * (1 - q); s.g.line(HOLE.x + Math.cos(an) * d0, HOLE.y + Math.sin(an) * d0 * 0.7, HOLE.x + Math.cos(an) * d1, HOLE.y + Math.sin(an) * d1 * 0.7, i % 2 ? C.dark : C.gold, 1 - q); } }
    burstHit(k, s, 2300, 2800, C.gold2);
  } },
  C: { note: 'A purple vortex: three turning spiral arms round a small black core; bursts into dark shards', fn(k, s, t) {
    pull(k, s); const grow = easeOut(ph(k, 0, 400)), shrink = 1 - ph(k, 2250, 2350);
    if (grow * shrink > 0.05) { for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 14; j++) { const d = j * 1.3 * grow * shrink, an = -t / 220 + arm * 2.09 + j * 0.42; s.g.px(HOLE.x + Math.cos(an) * d, HOLE.y + Math.sin(an) * d * 0.75, j < 5 ? C.dark2 : j < 10 ? C.dark : X.lilac, 1 - j / 18); }
      s.g.disc(HOLE.x, HOLE.y, 2.5 * grow * shrink, X.void); }
    if (on(k, 2300, 2950)) { const q = ph(k, 2300, 2950); s.g.disc(HOLE.x, HOLE.y, 6 * (1 - q), C.dark2, 1 - q);
      for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2 + rnd(i) * 0.4, d = easeOut(q) * (18 + rnd(i * 3) * 10); s.g.line(HOLE.x + Math.cos(an) * d, HOLE.y + Math.sin(an) * d * 0.75, HOLE.x + Math.cos(an) * (d + 3), HOLE.y + Math.sin(an) * (d + 3) * 0.75, i % 2 ? C.dark : X.black, 1 - q); } }
    burstHit(k, s, 2300, 2800, C.dark);
  } },
};

// 3) EUCLID OF ELEMENTS: one ball per element, each hits 3 enemies (220% + its status).
const ELS = ['fire', 'ice', 'electric', 'dark'];
const ROUTE = [[0, 2, 1], [1, 3, 0], [2, 0, 3], [3, 1, 2]];
const HIT_TYPE = { fire: 'fire', ice: 'ice', electric: 'electric', dark: 'dark' };
function bounceRoute(k, s, t, start, el, n, look) {
  const legs = [mid(s.h(1)), ...ROUTE[n].map((i) => mid(s.u(i)))];
  const legMs = [330, 230, 230];
  let a = start;
  for (let l = 0; l < 3; l++) {
    const b = a + legMs[l], from = l === 0 ? look.from || legs[0] : legs[l], to = legs[l + 1];
    if (on(k, a, b)) look.draw(s.g, from, to, ph(k, a, b), el, t, l);
    hit(s, HIT_TYPE[el], ph(k, b, b + 420), ROUTE[n][l], t, n * 3 + l);
    a = b;
  }
}
const EUCLID = {
  A: { note: 'The 4 balls orbit the hero first, then fly out one by one and bounce through 3 enemies each', fn(k, s, t) {
    const h = mid(s.h(1));
    ELS.forEach((el, n) => { const appear = n * 180, launch = 900 + n * 200;
      if (on(k, appear, launch)) { const an = t / 160 + n * Math.PI / 2; orb(s.g, h.x + Math.cos(an) * 9, h.y - 4 + Math.sin(an) * 6, el, 2, ph(k, appear, appear + 150), t); }
      if (k >= launch) { const an = launch / 160 + n * Math.PI / 2; const from = { x: h.x + Math.cos(an) * 9, y: h.y - 4 + Math.sin(an) * 6 };
        bounceRoute(k, s, t, launch, el, n, { from, draw: (g, a, b, p, e, tt, l) => { const pt = arc(a, b, p, l ? 8 : 4); const pts = []; for (let j = 1; j < 4; j++) pts.push(arc(a, b, Math.max(0, p - j * 0.06), l ? 8 : 4)); trail(g, pts, e, 0.8); orb(g, pt.x, pt.y, e, 2, 1, tt); } }); } });
  } },
  B: { note: 'Comets: each ball shoots straight out with a long tail of its colour and ricochets enemy to enemy', fn(k, s, t) {
    ELS.forEach((el, n) => { bounceRoute(k, s, t, 300 + n * 220, el, n, { draw: (g, a, b, p, e, tt) => { const [c1, c2, c3] = ELEM[e];
      for (let j = 8; j >= 1; j--) { const pp = Math.max(0, p - j * 0.035); g.px(lerp(a.x, b.x, pp), lerp(a.y, b.y, pp), j < 3 ? c2 : j < 6 ? c1 : c3, 1 - j / 9); }
      orb(g, lerp(a.x, b.x, p), lerp(a.y, b.y, p), e, 2.5, 1, tt); } }); });
  } },
  C: { note: 'Each ball flies up above the enemies and splits into 3 that rain down on them', fn(k, s, t) {
    const h = mid(s.h(1));
    ELS.forEach((el, n) => { const a = 200 + n * 260, top = { x: 100 + n * 10, y: 8 };
      if (on(k, a, a + 450)) { const p = ph(k, a, a + 450), pt = arc(h, top, p, 10); const pts = []; for (let j = 1; j < 4; j++) pts.push(arc(h, top, Math.max(0, p - j * 0.05), 10)); trail(s.g, pts, el); orb(s.g, pt.x, pt.y, el, 2.5, 1, t); }
      if (on(k, a + 450, a + 560)) { const q = ph(k, a + 450, a + 560); sparks(s.g, top.x, top.y, 8, ELEM[el], q, 5, n * 7); }
      ROUTE[n].forEach((i, j) => { const b = a + 450 + j * 60, to = mid(s.u(i));
        if (on(k, b, b + 300)) { const p = easeIn(ph(k, b, b + 300)), x = lerp(top.x, to.x, p), y = lerp(top.y, to.y, p); s.g.line(x, y, lerp(top.x, to.x, Math.max(0, p - 0.18)), lerp(top.y, to.y, Math.max(0, p - 0.18)), ELEM[el][0], 0.7); orb(s.g, x, y, el, 1.5, 1, t); }
        hit(s, HIT_TYPE[el], ph(k, b + 300, b + 720), i, t, n * 3 + j); }); });
  } },
};

// 4) FROSTFIRE CORE: a freeze it would cause bursts instead (fire + ice) and breaks armour.
function chillUp(k, s, t, i, until) { // ice shots stacking chill on enemy i before the burst
  const from = mid(s.h(1)), to = mid(s.u(i));
  for (let n = 0; n < 3; n++) { const a = n * 300; if (on(k, a, a + 250)) shot(s, 'ice', from, to, ph(k, a, a + 250), t); }
  if (k < until) { const c = clamp(k / until); s.en[i].tint = [C.ice, 0.15 + c * 0.35]; snow(s.g, s.u(i), t, 3, c); }
}
function armorBreak(k, s, i, a) {
  if (!on(k, a, a + 900)) return; const u = s.u(i), q = ph(k, a, a + 900);
  const cols = { c: X.black, b: C.grey };
  if (q < 0.45) icon(s.g, SHIELD, u.x, u.top - 10, cols, 1);
  else { const p = ph(q, 0.45, 1); s.g.out.push(...pen().out);
    SHIELD.forEach((row, j) => [...row].forEach((ch, x) => { if (ch === '.') return; const left = x < 2.5, dx = (left ? -1 : 1) * p * 4, dy = p * p * 8; s.g.px(u.x + x - 2 + dx, u.top - 10 + j + dy, cols[ch], 1 - p); })); }
}
const FROSTFIRE = {
  A: { note: 'Burst = a half fire / half ice ring popping out, flames rise on one side, ice bits fall on the other', fn(k, s, t) {
    chillUp(k, s, t, 0, 1000); const u = s.u(0), x = u.x, y = u.mid;
    if (on(k, 1000, 1700)) { const q = ph(k, 1000, 1700), r = 2 + easeOut(q) * 14;
      for (let i = 0; i < 28; i++) { const an = (i / 28) * Math.PI * 2, left = Math.cos(an) < 0; s.g.px(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, left ? C.fire : C.ice, 1 - q); s.g.px(x + Math.cos(an) * (r - 1), y + Math.sin(an) * (r - 1) * 0.8, left ? C.fire2 : C.white, (1 - q) * 0.6); }
      if (q < 0.3) s.g.disc(x, y, 5 * (1 - q / 0.3) + 1, C.white, 1);
      for (let i = 0; i < 5; i++) { s.g.px(x - 4 - i, y - easeOut(q) * (6 + i * 2), C.fire, 1 - q); s.g.px(x + 4 + i, y + easeIn(q) * (4 + i), C.ice, 1 - q); }
      s.en[0].tint = [q < 0.5 ? C.fire : C.ice, 0.6 * (1 - q)]; s.en[0].dx = Math.round(Math.sin(q * 40) * (1 - q) * 2); }
    armorBreak(k, s, 0, 1500);
  } },
  B: { note: 'An ice crystal grows round the enemy, then shatters into flying shards and a burst of fire', fn(k, s, t) {
    chillUp(k, s, t, 0, 900); const u = s.u(0), x = u.x, hgt = u.y - u.top + 4;
    if (on(k, 900, 1150)) { const p = easeOut(ph(k, 900, 1150)), top = u.y - hgt * p;
      for (let yy = Math.round(top); yy <= u.y; yy++) { const w = Math.round((u.hw + 3) * Math.min(1, (yy - (u.y - hgt)) / 4 + 0.2)); s.g.px(x - w, yy, C.ice, 0.9); s.g.px(x + w, yy, C.ice2, 0.9); }
      s.g.line(x - u.hw - 3, top + 3, x, top, C.white, 0.9); s.g.line(x, top, x + u.hw + 3, top + 3, C.white, 0.9); s.en[0].tint = [C.ice, 0.6]; }
    if (on(k, 1150, 1850)) { const q = ph(k, 1150, 1850);
      for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2 + 0.3, d = easeOut(q) * 16; s.g.line(x + Math.cos(an) * d, u.mid + Math.sin(an) * d, x + Math.cos(an) * (d + 2), u.mid + Math.sin(an) * (d + 2), i % 2 ? C.ice : C.white, 1 - q); }
      sparks(s.g, x, u.mid, 12, [C.fire, C.fire2, 0xc8361e], q, 12, 5, -1); if (q < 0.25) s.g.disc(x, u.mid, 6 * (1 - q * 4), C.fire2, 1);
      s.en[0].tint = [C.fire, 0.5 * (1 - q)]; }
    armorBreak(k, s, 0, 1600);
  } },
  C: { note: 'Fire and ice sparks spiral into the enemy, then one big pop half orange half blue', fn(k, s, t) {
    chillUp(k, s, t, 0, 1000); const u = s.u(0), x = u.x, y = u.mid;
    if (on(k, 800, 1100)) { const p = ph(k, 800, 1100); for (let i = 0; i < 10; i++) { const an = i * 0.63 + p * 6, d = (1 - p) * 16; s.g.px(x + Math.cos(an) * d, y + Math.sin(an) * d, i % 2 ? C.fire : C.ice, 1); } }
    if (on(k, 1100, 1700)) { const q = ph(k, 1100, 1700), r = 3 + easeOut(q) * 10;
      for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d > 1 || d < q * 0.9) continue; s.g.px(x + xx, y + yy * 0.8, d > 0.8 ? (xx < 0 ? 0xc8361e : 0x3b8ee0) : (xx < 0 ? C.fire : C.ice), (1 - q) * 0.95); }
      s.en[0].tint = [C.white, 0.5 * (1 - q)]; }
    armorBreak(k, s, 0, 1500);
  } },
};

// 5) STORM FURNACE: electric hits add fire; when a burning enemy dies its burn jumps to the 2 nearest.
function furnaceSetup(k, s, t) {
  const from = mid(s.h(1)), to = mid(s.u(0));
  if (on(k, 0, 300)) shot(s, 'electric', from, to, ph(k, 0, 300), t);
  hit(s, 'electric', ph(k, 300, 700), 0, t, 1, from);
  if (on(k, 300, 700)) sparks(s.g, to.x, to.y, 7, [C.fire, C.fire2], ph(k, 300, 700), 8, 4, -1);
  if (on(k, 350, 1400)) flames(s.g, s.u(0), t, 2);
  if (on(k, 1200, 1400)) s.en[0].tint = [C.fire, 0.5];
  if (k >= 1400) s.en[0].hide = true;
  if (on(k, 1400, 1900)) s.g.out.push(...deathPuffFx(ph(k, 1400, 1900), s.u(0).x, s.u(0).y));
  [1, 2].forEach((i, n) => { if (on(k, 1950 + n * 40, 3200)) flames(s.g, s.u(i), t, 7 + n); if (on(k, 1900 + n * 40, 2200)) s.en[i].tint = [C.fire, 0.5 * (1 - ph(k, 1900, 2200))]; });
}
const FURNACE = {
  A: { note: 'Plasma jump = two burning embers lobbed in an arc to the 2 nearest enemies', fn(k, s, t) {
    furnaceSetup(k, s, t); const from = mid(s.u(0));
    [1, 2].forEach((i, n) => { const a = 1450, b = 1900 + n * 40, to = mid(s.u(i));
      if (on(k, a, b)) { const p = ph(k, a, b); for (let j = 4; j >= 0; j--) { const pt = arc(from, to, Math.max(0, p - j * 0.05), 16); s.g.px(pt.x, pt.y, j ? (j < 2 ? C.fire : 0xc8361e) : C.fire2, 1 - j / 5); } const pt = arc(from, to, p, 16); s.g.disc(pt.x, pt.y, 1.5, C.fire); s.g.px(pt.x, pt.y, C.fire2); }
      if (on(k, b, b + 400)) sparks(s.g, to.x, to.y, 8, [C.fire, C.fire2], ph(k, b, b + 400), 7, n * 5, -1); });
  } },
  B: { note: 'Plasma jump = crackling orange-and-yellow lightning arcs to the 2 nearest enemies', fn(k, s, t) {
    furnaceSetup(k, s, t); const from = mid(s.u(0));
    [1, 2].forEach((i, n) => { const to = mid(s.u(i));
      if (on(k, 1400, 1950)) { const seed = Math.floor(t / 70) * 3 + n; bolt(s.g, from.x, from.y, to.x, to.y, C.fire, seed, 5, 3, 1); bolt(s.g, from.x, from.y, to.x, to.y, C.fire2, seed + 1, 5, 2, 0.8); }
      if (on(k, 1900, 2300)) sparks(s.g, to.x, to.y, 8, [C.fire, C.elec], ph(k, 1900, 2300), 8, n * 5); });
  } },
  C: { note: 'Plasma jump = the fire runs along the floor like a fuse to the 2 nearest enemies', fn(k, s, t) {
    furnaceSetup(k, s, t); const from = s.u(0);
    [1, 2].forEach((i, n) => { const to = s.u(i);
      if (on(k, 1400, 1950)) { const p = ph(k, 1400, 1950);
        for (let j = 0; j <= 20; j++) { const pp = j / 20; if (pp > p) break; const x = lerp(from.x, to.x, pp), y = lerp(from.y, to.y, pp), age = p - pp; if (age > 0.35) continue;
          s.g.px(x, y - 1 - Math.round(rnd(j + Math.floor(t / 80)) * 2), age < 0.1 ? C.fire2 : C.fire, 1 - age / 0.35); s.g.px(x, y, 0xc8361e, 1 - age / 0.35); } }
      if (on(k, 1900, 2300)) sparks(s.g, to.x, to.mid, 8, [C.fire, C.fire2], ph(k, 1900, 2300), 8, n * 5, -1); });
  } },
};

// 6) GRAVE FROST: an enemy that dies frozen leaves a cold patch (4s) that chills enemies near it once a second.
const PATCH_R = 23;
function graveSetup(k, s, t) {
  const u = s.u(1);
  if (k < 900) { s.en[1].tint = [C.ice, 0.55]; s.g.ring(u.x, u.mid, u.hw + 3, C.ice2, 0.7, (u.y - u.top) / 2 + 2); snow(s.g, u, t, 8, 1); }
  if (on(k, 600, 900)) shot(s, 'dark', mid(s.h(1)), mid(u), ph(k, 600, 900), t);
  if (on(k, 900, 1300)) { const q = ph(k, 900, 1300); for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2, d = easeOut(q) * 12; s.g.px(u.x + Math.cos(an) * d, u.mid + Math.sin(an) * d + q * q * 6, i % 2 ? C.ice : C.white, 1 - q); } }
  if (k >= 900) s.en[1].hide = true;
  [0, 3].forEach((i, n) => { for (const tick of [1600, 2600]) if (on(k, tick + n * 80, tick + 500 + n * 80)) { const q = ph(k, tick + n * 80, tick + 500 + n * 80); s.en[i].tint = [C.ice, 0.45 * (1 - q)]; const v = s.u(i); s.g.px(v.x, v.top - 3 - q * 4, C.white, 1 - q); s.g.px(v.x - 1, v.top - 3 - q * 4, C.ice, 1 - q); s.g.px(v.x + 1, v.top - 3 - q * 4, C.ice, 1 - q); }
    if (k >= 1600) s.en[i].tint = s.en[i].tint || [C.ice, 0.15]; });
}
const patchA = (k) => (k < 1000 ? 0 : k > 3300 ? 0 : Math.min(1, ph(k, 1000, 1250)) * (1 - ph(k, 3000, 3300)));
const GRAVE = {
  A: { note: 'A frosty pale ground patch with purple mist puffing up from it', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], r = PATCH_R * easeOut(Math.min(1, ph(k, 1000, 1250)));
    for (let yy = -Math.ceil(r * 0.35); yy <= r * 0.35; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = (xx * xx) / (r * r) + (yy * yy) / (r * r * 0.12); if (d > 1) continue; s.g.px(u.x + xx, u.y + yy, d > 0.75 ? C.ice : (xx + yy * 3) % 7 === 0 ? C.white : X.frost, a * (d > 0.75 ? 0.8 : 0.45)); }
    for (let i = 0; i < 6; i++) { const p = ((t / 1100 + i / 6) % 1); s.g.disc(u.x + (rnd(i) - 0.5) * r * 1.6, u.y - p * 10, 1 + (i % 2), i % 2 ? C.dark : C.dark2, a * 0.6 * Math.sin(p * Math.PI)); }
  } },
  B: { note: 'A ring of small ice spikes jutting out of the floor, snowflakes drifting over it', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], grow = easeOut(ph(k, 1000, 1300));
    for (let yy = -6; yy <= 6; yy++) for (let xx = -PATCH_R; xx <= PATCH_R; xx++) if ((xx * xx) / (PATCH_R * PATCH_R) + (yy * yy) / 49 <= 1) s.g.px(u.x + xx, u.y + yy, 0x2f6fd0, a * 0.25);
    for (let i = 0; i < 11; i++) { const an = (i / 11) * Math.PI * 2, x = u.x + Math.cos(an) * PATCH_R * 0.9, y = u.y + Math.sin(an) * 6, h = Math.round((3 + (i % 3)) * grow);
      for (let j = 0; j < h; j++) { s.g.px(x, y - j, j === h - 1 ? C.white : C.ice, a); if (j < h - 2) s.g.px(x + 1, y - j, 0x3b8ee0, a); } }
    for (let i = 0; i < 6; i++) { const p = ((t / 1600 + i / 6) % 1); s.g.px(u.x + (rnd(i * 3) - 0.5) * PATCH_R * 1.8 + Math.sin(t / 300 + i) * 1.5, u.y - 18 + p * 18, C.white, a * Math.sin(p * Math.PI)); }
  } },
  C: { note: 'A dark purple frozen pool with glowing blue cracks and little ice motes floating up', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], r = PATCH_R * easeOut(Math.min(1, ph(k, 1000, 1250)));
    for (let yy = -Math.ceil(r * 0.3); yy <= r * 0.3; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = (xx * xx) / (r * r) + (yy * yy) / (r * r * 0.09); if (d > 1) continue; s.g.px(u.x + xx, u.y + yy, d > 0.8 ? C.dark : C.dark2, a * 0.75); }
    const glow = 0.6 + 0.4 * Math.sin(t / 200);
    [[-1, 0.2], [0.8, -0.3], [0.3, 0.9], [-0.6, -0.8]].forEach(([dx, dy], i) => s.g.line(u.x, u.y, u.x + dx * r * 0.8, u.y + dy * r * 0.22, i % 2 ? C.ice : C.ice2, a * glow));
    for (let i = 0; i < 5; i++) { const p = ((t / 1300 + i / 5) % 1); s.g.px(u.x + (rnd(i * 5) - 0.5) * r * 1.6, u.y - p * 14, C.ice2, a * Math.sin(p * Math.PI)); }
  } },
};

// 7) CHAIN OF NIGHT: every 4th electric / dark hit, black lightning through 4 enemies (150% dark + Weaken).
const CHAIN = [0, 2, 1, 3];
function weaken(k, s, i, a) { if (!on(k, a, a + 1300)) return; const q = ph(k, a, a + 1300), u = s.u(i); icon(s.g, DOWN, u.x, u.top - 9 + Math.round(q * 3), { c: C.dark }, q < 0.8 ? 1 : (1 - q) / 0.2); }
function chainRun(k, s, t, draw) {
  const pts = [mid(s.h(1)), ...CHAIN.map((i) => mid(s.u(i)))];
  CHAIN.forEach((i, n) => { const a = 200 + n * 110;
    if (on(k, a, a + 380)) draw(pts[n], pts[n + 1], ph(k, a, a + 380), n);
    if (on(k, a + 40, a + 450)) { const q = ph(k, a + 40, a + 450); s.en[i].tint = [n % 2 ? C.dark : X.black, 0.55 * (1 - q)]; s.en[i].dx = Math.round(Math.sin(q * 30) * (1 - q)); }
    weaken(k, s, i, a + 200); });
}
const CHAINS = {
  A: { note: 'Black lightning with a purple glow round it, jumping enemy to enemy', fn(k, s, t) {
    chainRun(k, s, t, (a, b, q, n) => { const seed = Math.floor(t / 60) + n * 11, al = 1 - easeIn(q);
      bolt(s.g, a.x, a.y, b.x, b.y, C.dark, seed, 5, 3, al, -1); bolt(s.g, a.x, a.y, b.x, b.y, C.dark, seed, 5, 3, al, 1); bolt(s.g, a.x, a.y, b.x, b.y, X.black, seed, 5, 3, al); });
  } },
  B: { note: 'A chain of little purple links that snaps from enemy to enemy, white-hot centre', fn(k, s, t) {
    chainRun(k, s, t, (a, b, q, n) => { const al = 1 - easeIn(q), len = Math.hypot(b.x - a.x, b.y - a.y), m = Math.floor(len / 4);
      for (let j = 0; j <= m; j++) { const p = j / m; if (p > q * 3) break; const x = lerp(a.x, b.x, p) + Math.sin(t / 50 + j) * 0.6, y = lerp(a.y, b.y, p); if (j % 2) s.g.ring(x, y, 1.5, C.dark, al); else { s.g.px(x, y, C.white, al); s.g.px(x - 1, y, X.lilac, al); s.g.px(x + 1, y, X.lilac, al); } } });
  } },
  C: { note: 'A thick black bolt that hangs in the air a moment, purple sparks raining off each enemy', fn(k, s, t) {
    chainRun(k, s, t, (a, b, q, n) => { const seed = n * 17, al = q < 0.6 ? 1 : 1 - ph(q, 0.6, 1);
      bolt(s.g, a.x, a.y, b.x, b.y, X.black, seed, 4, 3, al); bolt(s.g, a.x, a.y, b.x, b.y, X.black, seed, 4, 3, al, 1); bolt(s.g, a.x, a.y, b.x, b.y, C.dark, seed, 4, 3, al * 0.9, -1);
      for (let j = 0; j < 4; j++) { const p = ph(q, j * 0.1, 1); if (p > 0 && p < 1) s.g.px(b.x + (rnd(seed + j) - 0.5) * 8, b.y + p * 9, j % 2 ? X.lilac : C.dark, 1 - p); } });
  } },
};

// 8) TURNCOAT CHARM: +25% damage; below 50% health it turns: +25% defense instead.
function turnSetup(k, s) {
  const frac = k < 1000 ? lerp(0.85, 0.42, ph(k, 0, 1000)) : 0.42;
  [300, 650, 950].forEach((a, n) => { if (on(k, a, a + 200)) { s.he[0].tint = [C.red, 0.5 * (1 - ph(k, a, a + 200))]; s.he[0].dx = -Math.round(Math.sin(ph(k, a, a + 200) * Math.PI)); } });
  hpBar(s.g, s.h(0), frac, frac > 0.5 ? 0x6dff8f : C.gold);
}
const SW = { c: 0xff6a5a, b: C.gold, d: 0x8a2420 }, SH = { c: 0x1f4a96, b: 0x7fb0ff };
const TURN = {
  A: { note: 'A small red sword over the hero\'s head flips round into a blue shield', fn(k, s, t) {
    turnSetup(k, s); const u = s.h(0), y = u.top - 14;
    if (k < 1000) icon(s.g, SWORD, u.x, y, SW, 1);
    else if (k < 1400) { const p = ph(k, 1000, 1400), sx = Math.cos(p * Math.PI); icon(s.g, p < 0.5 ? SWORD : SHIELD, u.x, y, p < 0.5 ? SW : SH, 1, Math.abs(sx) < 0.2 ? 0.2 : Math.abs(sx)); }
    else icon(s.g, SHIELD, u.x, y + 1, SH, 1 - ph(k, 2600, 3000));
  } },
  B: { note: 'The hero flashes red, then blue, and a blue shield shimmer sweeps across the front', fn(k, s, t) {
    turnSetup(k, s); const u = s.h(0);
    if (on(k, 1000, 1250)) s.he[0].tint = [C.red, 0.6];
    if (on(k, 1250, 1700)) s.he[0].tint = [0x3b6fd0, 0.6 * (1 - ph(k, 1250, 1700))];
    if (on(k, 1300, 2600)) { const q = ph(k, 1300, 2600), sweep = (q * 3) % 1; for (let j = 0; j <= u.y - u.top + 2; j++) { const yy = u.top - 1 + j, glint = Math.abs(j / (u.y - u.top) - sweep) < 0.15; s.g.px(u.x + u.hw + 3, yy, glint ? C.white : 0x7fb0ff, (glint ? 1 : 0.6) * (1 - ph(q, 0.8, 1))); } }
  } },
  C: { note: 'Red sparks circle the hero, turn blue as they go round, and close into blue shield corners', fn(k, s, t) {
    turnSetup(k, s); const u = s.h(0), cx = u.x, cy = (u.top + u.y) / 2;
    if (on(k, 1000, 1800)) { const q = ph(k, 1000, 1800); for (let i = 0; i < 8; i++) { const an = q * 9 + (i / 8) * Math.PI * 2, r = 12 - q * 3; s.g.px(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.9, (i / 8) < q ? 0x7fb0ff : C.red, 1); } }
    if (on(k, 1700, 2900)) { const q = ph(k, 1700, 2900), a = 1 - ph(q, 0.7, 1), p = u.hw + 3, top = u.top - 2, bot = u.y + 1;
      for (const [x, y, sx, sy] of [[cx - p, top, 1, 1], [cx + p, top, -1, 1], [cx - p, bot, 1, -1], [cx + p, bot, -1, -1]]) { s.g.px(x, y, 0x7fb0ff, a); s.g.px(x + sx, y, 0x7fb0ff, a); s.g.px(x, y + sy, 0x7fb0ff, a); } }
  } },
};

// ---- ROUND 2 (user notes on the picks) ----
const ECLIPSE2 = { C: { note: 'Faster pull + a dramatic burst: the vortex collapses inward, a white flash, then a big double shock ring, dark shards and the enemies thrown back', fn(k, s, t) {
  pull(k, s, 300, 2300, 550); s.en.forEach((st, i) => { if (on(k, 850, 2200)) { const an = t / 120 + i * 1.6; st.dx += Math.round(Math.cos(an) * 1.5); st.dy += Math.round(Math.sin(an) * 1); } });
  const shown = { ...s, en: s.en.map(() => ({})) };
  if (k < 2200) ECLIPSE.C.fn(Math.min(k, 2240), shown, t); // the vortex
  if (on(k, 2000, 2250)) { const p = ph(k, 2000, 2250); for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 12; j++) { const d = j * 1.3 * (1 - p), an = -t / 90 + arm * 2.09 + j * 0.42; s.g.px(HOLE.x + Math.cos(an) * d, HOLE.y + Math.sin(an) * d * 0.75, j < 6 ? C.dark : X.lilac, 1); } s.g.disc(HOLE.x, HOLE.y, 2 + p * 2, X.void); }
  if (on(k, 2250, 2330)) s.g.disc(HOLE.x, HOLE.y, 12, C.white, 1);
  if (on(k, 2250, 3100)) { const q = ph(k, 2250, 3100), r1 = 4 + easeOut(q) * 40, r2 = 2 + easeOut(ph(q, 0.12, 1)) * 30;
    s.g.disc(HOLE.x, HOLE.y, 9 * (1 - q), C.dark2, 1 - q);
    for (const [r, c, a] of [[r1, C.dark, 1 - q], [r1 - 1, X.lilac, (1 - q) * 0.8], [r2, X.lilac, 1 - q], [r2 - 1, C.white, (1 - q) * 0.6]]) if (r > 0) s.g.ring(HOLE.x, HOLE.y, r, c, a, r * 0.6);
    for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2 + rnd(i) * 0.3, d = easeOut(q) * (22 + rnd(i * 3) * 16); s.g.line(HOLE.x + Math.cos(an) * d, HOLE.y + Math.sin(an) * d * 0.7, HOLE.x + Math.cos(an) * (d + 4), HOLE.y + Math.sin(an) * (d + 4) * 0.7, i % 3 ? C.dark : X.black, 1 - q); }
    sparks(s.g, HOLE.x, HOLE.y, 16, [X.lilac, C.dark, C.white], q, 30, 21);
    s.en.forEach((st, i) => { const a = s.base[i], bx = HOLE.x + (a.x - HOLE.x) * 0.38, push = easeOut(Math.min(1, q * 2.5)) * 12 * (1 - ph(q, 0.6, 1)), dir = Math.sign(a.x - HOLE.x) || 1;
      st.dx = (bx - a.x) * (1 - ph(q, 0.3, 1)) + dir * push; st.dy = -Math.round(Math.sin(Math.min(1, q * 2) * Math.PI) * 4); st.tint = [q < 0.15 ? C.white : C.dark, 0.7 * (1 - q)]; }); }
} } };
const FROSTFIRE2 = { C: { note: 'Bigger burst, scaled a bit down (about two thirds of round 2)', fn(k, s, t) {
  chillUp(k, s, t, 0, 1000); const u = s.u(0), x = u.x, y = u.mid;
  if (on(k, 750, 1100)) { const p = ph(k, 750, 1100); for (let i = 0; i < 16; i++) { const an = i * 0.39 + p * 7, d = (1 - p) * 16; s.g.px(x + Math.cos(an) * d, y + Math.sin(an) * d, i % 2 ? C.fire : C.ice, 1); s.g.px(x + Math.cos(an - 0.15) * (d + 1), y + Math.sin(an - 0.15) * (d + 1), i % 2 ? C.fire2 : C.white, 0.6); } }
  if (on(k, 1100, 1200)) s.g.disc(x, y, 6, C.white, 1);
  if (on(k, 1100, 1900)) { const q = ph(k, 1100, 1900), r = 3 + easeOut(q) * 13;
    for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d > 1 || d < q * 0.95) continue; s.g.px(x + xx, y + yy * 0.85, d > 0.85 ? (xx < 0 ? 0xc8361e : 0x3b8ee0) : d > 0.6 ? (xx < 0 ? C.fire : C.ice) : (xx < 0 ? C.fire2 : C.white), (1 - q) * 0.95); }
    for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, d = 4 + easeOut(q) * (16 + rnd(i * 3) * 5), left = Math.cos(an) < 0; s.g.line(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.85, x + Math.cos(an) * (d + 2), y + Math.sin(an) * (d + 2) * 0.85, left ? C.fire : C.ice, 1 - q); }
    sparks(s.g, x, y, 12, [C.fire2, C.white, C.fire, C.ice], q, 16, 11, 0.5);
    s.en[0].tint = [C.white, 0.6 * (1 - q)]; s.en[0].dx = Math.round(easeOut(Math.min(1, q * 3)) * 3 * (1 - ph(q, 0.5, 1))); s.en[1].dx = Math.round(Math.sin(q * 40) * (1 - q) * 2); s.en[2].dx = Math.round(Math.sin(q * 40 + 1) * (1 - q) * 2); }
  armorBreak(k, s, 0, 1700);
} } };
const PR = 17; // round patch radius (char px)
function circle(s, u, r, fn) { for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) { const d = Math.hypot(xx, yy) / r; if (d <= 1) fn(u.x + xx, u.y - 7 + yy, d, xx, yy); } }
const GRAVE2 = {
  A: { note: 'Round frosty patch (a true circle), pale with an ice-blue rim, purple mist puffing up', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], r = PR * easeOut(Math.min(1, ph(k, 1000, 1250)));
    circle(s, u, r, (x, y, d, xx, yy) => s.g.px(x, y, d > 0.85 ? C.ice : (xx * 3 + yy * 5) % 11 === 0 ? C.white : X.frost, a * (d > 0.85 ? 0.85 : 0.4)));
    for (let i = 0; i < 6; i++) { const p = ((t / 1100 + i / 6) % 1); s.g.disc(u.x + (rnd(i) - 0.5) * r * 1.4, u.y - 7 + (rnd(i * 5) - 0.5) * r - p * 8, 1 + (i % 2), i % 2 ? C.dark : C.dark2, a * 0.6 * Math.sin(p * Math.PI)); }
  } },
  B: { note: 'Round ring of ice spikes standing in a circle, snowflakes drifting inside', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], grow = easeOut(ph(k, 1000, 1300));
    circle(s, u, PR, (x, y) => s.g.px(x, y, 0x2f6fd0, a * 0.22));
    for (let i = 0; i < 14; i++) { const an = (i / 14) * Math.PI * 2, x = u.x + Math.cos(an) * PR, y = u.y - 7 + Math.sin(an) * PR, h = Math.round((2 + (i % 3)) * grow);
      for (let j = 0; j < h; j++) s.g.px(x, y - j, j === h - 1 ? C.white : C.ice, a); }
    for (let i = 0; i < 6; i++) { const p = ((t / 1600 + i / 6) % 1); s.g.px(u.x + (rnd(i * 3) - 0.5) * PR * 1.4 + Math.sin(t / 300 + i) * 1.5, u.y - 7 - PR + p * PR * 2, C.white, a * Math.sin(p * Math.PI)); }
  } },
  C: { note: 'Round dark purple frozen pool with glowing blue cracks, ice motes floating up', fn(k, s, t) {
    graveSetup(k, s, t); const a = patchA(k); if (a <= 0) return; const u = s.base[1], r = PR * easeOut(Math.min(1, ph(k, 1000, 1250)));
    circle(s, u, r, (x, y, d) => s.g.px(x, y, d > 0.85 ? C.dark : C.dark2, a * 0.75));
    const glow = 0.6 + 0.4 * Math.sin(t / 200);
    [[-1, 0.2], [0.8, -0.5], [0.3, 0.9], [-0.6, -0.8], [0.9, 0.4]].forEach(([dx, dy], i) => s.g.line(u.x, u.y - 7, u.x + dx * r * 0.85, u.y - 7 + dy * r * 0.85, i % 2 ? C.ice : C.ice2, a * glow));
    for (let i = 0; i < 5; i++) { const p = ((t / 1300 + i / 5) % 1); s.g.px(u.x + (rnd(i * 5) - 0.5) * r * 1.4, u.y - 7 + r * 0.5 - p * r * 1.5, C.ice2, a * Math.sin(p * Math.PI)); }
  } },
};
const SPIRIT2 = Object.fromEntries(Object.entries(SPIRIT_BODIES).filter(([k]) => k === 'A').map(([k, b]) => [k, { note: b.note + ' (with your pick A: dark wisp shots + purple blessing)', body: k, fn: SPIRIT.A.fn }]));

export const EFFECTS_ROUND1 = [
  { id: 'flame_spirit', title: 'Dark Spirit: volley + dark blessing', desc: 'The spirit shoots 2-3 enemies at once, then blesses random heroes (+30% dark on hits for 4s).', loop: 3200, spirit: true, opts: SPIRIT },
  { id: 'eclipse_idol', title: 'Eclipse Idol: black hole', desc: 'Opens on the biggest group, pulls enemies in for 2s, then bursts (500% dark).', loop: 3400, opts: ECLIPSE },
  { id: 'euclid_of_elements', title: 'Euclid of Elements: elemental barrage (new balls)', desc: 'One ball per element the hero has; each ball hits 3 enemies (220% + that element\'s status).', loop: 3300, opts: EUCLID },
  { id: 'frostfire_core', title: 'Frostfire Core: freeze becomes a burst', desc: 'Instead of freezing, the enemy bursts for 400% (half fire, half ice) and gets Armor Break (cracked shield).', loop: 2800, opts: FROSTFIRE },
  { id: 'storm_furnace', title: 'Storm Furnace: plasma jump', desc: 'Electric hits add fire + Burn. A burning enemy dies: its burn jumps to the 2 nearest enemies.', loop: 3300, opts: FURNACE },
  { id: 'grave_frost', title: 'Grave Frost: cold patch', desc: 'An enemy that dies frozen leaves a cold patch (4s) that chills enemies on it once a second.', loop: 3600, opts: GRAVE },
  { id: 'chain_of_night', title: 'Chain of Night: black lightning', desc: 'Every 4th electric / dark hit: black lightning through 4 enemies (150% dark each + Weaken, the purple arrow).', loop: 2600, opts: CHAINS },
  { id: 'turncoat_charm', title: 'Turncoat Charm: the turn', desc: 'Below 50% health the +25% damage turns into +25% defense. This is the moment it turns.', loop: 3200, opts: TURN },
];
// What the page shows now (round 2: only what the user's notes asked to change; the other picks are final).
export const EFFECTS = [ // round 4 (Eclipse dramatic burst + Frostfire scaled down: no notes = OK)
  { id: 'spirit_body8', title: 'Dark Spirit: Wraith king', desc: 'Your note: smaller eyes, it looked cute. Now two small slanted glowing slits (angry look). Close-up at the top.', loop: 3200, spirit: true, opts: SPIRIT2 },
];
const ALL = [...EFFECTS, ...EFFECTS_ROUND1, { id: 'eclipse_idol3', loop: 3600, opts: ECLIPSE2 }, { id: 'frostfire_core3', loop: 2800, opts: FROSTFIRE2 }, { id: 'grave_frost2', loop: 3600, opts: GRAVE2 }];

export function drawEffect(ctx, id, key, t) {
  const e = ALL.find((x) => x.id === id), o = e.opts[key], c = cast(), k = t % e.loop;
  ctx.imageSmoothingEnabled = false; room(ctx);
  const s = { g: pen(), en: c.en.map(() => ({})), he: c.he.map(() => ({})), base: c.en.map((a) => body(a)) };
  s.u = (i) => body(c.en[i], s.en[i]); s.h = (i) => body(c.he[i], s.he[i]);
  const bob = Math.round(Math.sin(t / 300) * 1.5); s.sp = body(o.body ? c.spirits[o.body] : c.spirit, { dy: bob });
  o.fn(k, s, t);
  if (o.body) { const b = c.spirits[o.body]; for (let i = 0; i < 6; i++) { const p = ((t / 1400 + i / 6) % 1); s.g.px(b.fx - 6 + (i * 5) % 20 + Math.sin(t / 300 + i) * 1.5, b.fy - 4 - p * 16, i % 2 ? C.dark : C.dark2, 0.7 * Math.sin(p * Math.PI)); } }
  if (e.spirit) drawActor(ctx, o.body ? c.spirits[o.body] : c.spirit, { dy: bob });
  c.he.forEach((a, i) => drawActor(ctx, a, s.he[i]));
  c.en.forEach((a, i) => drawActor(ctx, a, s.en[i]));
  paint(ctx, s.g.out);
  if (o.body) { // a big copy of the new spirit (x2) at the top, to judge the design
    const sp = c.spirits[o.body], ox = 92, oy = 43;
    ctx.fillStyle = '#15121c'; ctx.fillRect(62 * Z, 0, 50 * Z, 46 * Z);
    for (const p of sp.parts) p.px.forEach((row, y) => row.forEach((col, x) => { if (col === null) return; ctx.fillStyle = hex(col); ctx.fillRect((ox - 4 + (p.left + x) * 2) * Z, (oy + (p.top + y) * 2 + bob) * Z, 2 * Z, 2 * Z); }));
  }
}
