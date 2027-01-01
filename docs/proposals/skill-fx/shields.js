// SHIELD REVIEW (user: 'major clutter is our shield visual'): TODAY (the game's own code) + looks A / B / C, each on a full
// squad: the shield arrives, takes two hits, breaks on the third. The picked look then goes into statusFx.js / hitFx.js /
// heroLooks.js. Drawn with the game's pixel pen at game size (characters x3). drawLook(ctx, key, t) draws one frame.
import heroes from '../../../src/data/heroes.json';
import enemies from '../../../src/data/enemies.json';
import { artPixels, partArt } from '../../../src/systems/pixelArt.js';
import { bodyBox, pen, rnd, FX_COLORS as C } from '../../../src/systems/statusFx.js';
import { impactFx, IMPACT_MS } from '../../../src/systems/hitFx.js';
import { LOOKS, LOOK_MS } from '../../../src/systems/heroLooks.js';

export const Z = 3, W = 130, H = 104;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) * (1 - p);
const CAST = 400, LAND = CAST + 380, HITS = [2000, 2800, 3600], GAP = 90;
export const LOOP = 5400, STILL = 2120; // STILL = the picture shown while paused: just after the first hit

// Round 1 (2027-01-01): today / A bubble on hits / B small shield / C highlight. User: 'C but maybe thicker line'.
// Round 2 shows only C: the same highlight, thicker outwards (the hero's own pixels stay as they are).
export const OPTS = {
  C: { name: 'The one you picked', desc: 'The line is 1 pixel thick, drawn on the hero\'s edge.', out: 0 },
  C2: { name: 'Thicker', desc: 'The line is 2 pixels thick. The extra pixel is outside the hero, so less of the art is covered.', out: 1 },
  C3: { name: 'Thickest', desc: 'The line is 3 pixels thick, and the outer pixel is softer.', out: 2 },
};

function actor(def, fx, fy, faceLeft) {
  const parts = Object.values(def.parts).map((p) => { const px = artPixels(partArt(p)); return { px, left: p.x - Math.max(...px.map((r) => r.length)) / 2, top: p.y - px.length / 2 }; });
  return { def, fx, fy, faceLeft, parts, box: bodyBox(def.parts, def.height) };
}
const mix = (a, b, k) => { const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };
function drawActor(ctx, a, tint, dx) {
  for (const p of a.parts) p.px.forEach((row, y) => row.forEach((c, x) => {
    if (c === null) return;
    const gx = Math.round((a.faceLeft ? a.fx - p.left - x - 1 : a.fx + p.left + x) + dx), gy = Math.round(a.fy + p.top + y);
    ctx.fillStyle = hex(tint ? mix(c, tint[0], tint[1]) : c); ctx.fillRect(gx * Z, gy * Z, Z, Z);
  }));
}
// The lit edge of a fighter on the top and the sides (not under the feet): layer 0 = its own outermost pixels, 1, 2 = one
// and two pixels outside it. -> [x, y, layer]
function edges(a) {
  if (a.edge) return a.edge;
  const on = new Set(), key = (x, y) => x * 4096 + y, at = (k) => [Math.floor(k / 4096), k % 4096];
  for (const p of a.parts) p.px.forEach((row, y) => row.forEach((c, x) => { if (c !== null) on.add(key(Math.round(a.faceLeft ? a.fx - p.left - x - 1 : a.fx + p.left + x), Math.round(a.fy + p.top + y))); }));
  const out = [...on].map(at).filter(([x, y]) => y < a.fy - 1 && (!on.has(key(x, y - 1)) || !on.has(key(x - 1, y)) || !on.has(key(x + 1, y)))).map(([x, y]) => [x, y, 0]);
  const full = new Set(on);
  for (const layer of [1, 2]) {
    const next = new Set();
    for (const k of full) { const [x, y] = at(k); for (const [nx, ny] of [[x, y - 1], [x - 1, y], [x + 1, y]]) if (ny < a.fy - 1 && !full.has(key(nx, ny))) next.add(key(nx, ny)); }
    for (const k of next) { full.add(k); out.push([...at(k), layer]); }
  }
  return (a.edge = out);
}
const body = (a) => ({ x: a.fx + (a.faceLeft ? -a.box.cx : a.box.cx), y: a.fy, top: a.fy + a.box.top, mid: a.fy + a.box.mid, bot: a.fy + a.box.bot, hw: a.box.hw, side: 1 });
function paint(ctx, draws) {
  for (const [x, y, w, h, c, a] of draws) { ctx.globalAlpha = a ?? 1; ctx.fillStyle = hex(c); ctx.fillRect(Math.round(x) * Z - 1, Math.round(y) * Z, w * Z, h * Z); }
  ctx.globalAlpha = 1;
}
const floor = (ctx) => {
  ctx.fillStyle = '#1b1624'; ctx.fillRect(0, 0, W * Z, H * Z); ctx.fillStyle = '#231d2e';
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < W; x += 12) ctx.fillRect(x * Z, y * Z, 11 * Z, 7 * Z);
};

// Each look: (u body, s since the shield arrived, h since the last hit, broke) -> { draws, tint }
const NEW = {
  C(u, s, h, broke, actorOf, out) {
    const g = pen(); const dim = out ? 0.2 : 0.4; let k = 1 - dim * ph(s, 200, 420), white = s < 420 ? 0.5 * (1 - ph(s, 200, 420)) : 0;
    if (h < 280) { k = 1 - dim * ph(h, 80, 280); white = 0.9 * (1 - ph(h, 40, 280)); }
    if (broke) k = 1 - ph(h, 60, 240);
    const H = u.bot - u.top, rise = u.bot - (H + 2) * ph(s, 0, 220); // it runs up from the feet as the shield arrives
    const line = edges(actorOf).filter(([, , n]) => n <= out), own = out ? 0.35 : 1; // thicker: the line sits outside, the hero's own edge is only tinted
    for (const [x, y, n] of line) if (y >= rise) g.px(x, y, mix(0x8fdcff, C.white, white), Math.min(1, k * (n === 0 ? own : n === 2 ? 0.45 : 1.25)));
    if (broke) line.forEach(([x, y], i) => { if (i % 5) return; const p = ph(h, 40 + rnd(i) * 80, 480); if (p > 0 && p < 1) g.px(x + Math.sign(x - u.x) * 5 * easeOut(p), y + p * p * 10, i % 2 ? C.shield : C.white, 1 - p); });
    return { draws: g.out, tint: null };
  },
};

let cast = null;
const H1 = (id) => heroes.find((h) => h.id === id);
const scene = () => (cast ||= {
  squad: [actor(H1('knight'), 52, 40, false), actor(H1('mage'), 30, 66, false), actor(H1('cleric'), 52, 94, false)],
  foes: [actor(enemies.goblin, 78, 40, true), actor(enemies.skeletonArcher, 106, 66, true), actor(enemies.goblin, 78, 94, true)],
});
function bar(ctx, u, hp, shield) { // the fight's own health bar: green, with the light-blue shield strip on top (every look keeps it)
  const w = 48, x = Math.round(u.x * Z - w / 2), y = Math.round(u.top * Z - 15);
  ctx.fillStyle = '#101018'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = '#4caf50'; ctx.fillRect(x, y, w * hp, 5);
  if (shield > 0) { ctx.fillStyle = '#103050'; ctx.fillRect(x - 1, y - 6, w * shield + 2, 5); ctx.fillStyle = '#6fd0ff'; ctx.fillRect(x, y - 5, w * shield, 3); }
}

export function drawLook(ctx, key, t0) {
  const t = t0 % LOOP, { squad, foes } = scene(), bodies = squad.map(body);
  ctx.imageSmoothingEnabled = false; floor(ctx);
  const mage = bodies[1], fx = [], tints = [null, null, null], steps = [0, 0, 0], bars = [];
  const ms = t - CAST, lookMs = LOOK_MS.arcaneWardNew; // the cast: Arcane Ward's runes
  if (ms > 0 && ms < 400) {
    const o = LOOKS.arcaneWardNew(ms / lookMs, { caster: mage, targets: bodies, hitMs: 380 }, t);
    fx.push(...(o.draws || o));
  }
  squad.forEach((a, i) => {
    const u = bodies[i], at = LAND + i * 40; let n = -1, h = Infinity;
    HITS.forEach((hit, k) => { const d = t - hit - i * GAP; if (d >= 0) { n = k; h = d; } if (d > -150 && d < 200 && i !== 1) steps[i] = -4 * Math.sin(Math.PI / 2 * (d < 0 ? 1 + d / 150 : 1 - d / 200)); });
    const s = t - at, broke = n === 2;
    if (h < IMPACT_MS.melee) { const o = impactFx('melee', h / IMPACT_MS.melee, u, t, 1, null, i !== 1); fx.push(...(o.draws || [])); }
    if (s >= 0) {
      const o = NEW.C(u, s, h, broke, a, OPTS[key].out); fx.push(...o.draws); if (o.tint) tints[i] = o.tint;
    }
    bars.push([u, 1, s < 0 ? 0 : [0.66, 0.33, 0][n] ?? 1]);
  });
  foes.forEach((a, i) => drawActor(ctx, a, null, Math.round(steps[i])));
  squad.forEach((a, i) => drawActor(ctx, a, tints[i], 0));
  paint(ctx, fx);
  for (const b of bars) bar(ctx, ...b);
}
