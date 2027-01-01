// SHIELD REVIEW (user: 'major clutter is our shield visual'): TODAY (the game's own code) + looks A / B / C, each on a full
// squad: the shield arrives, takes two hits, breaks on the third. The picked look then goes into statusFx.js / hitFx.js /
// heroLooks.js. Drawn with the game's pixel pen at game size (characters x3). drawLook(ctx, key, t) draws one frame.
import heroes from '../../../src/data/heroes.json';
import enemies from '../../../src/data/enemies.json';
import { artPixels, partArt } from '../../../src/systems/pixelArt.js';
import { bodyBox, pen, rnd, statusLook, FX_COLORS as C } from '../../../src/systems/statusFx.js';
import { impactFx, soakFx, shieldBreakFx, IMPACT_MS, MOMENT_MS } from '../../../src/systems/hitFx.js';
import { LOOKS, LOOK_MS } from '../../../src/systems/heroLooks.js';

export const Z = 3, W = 130, H = 104;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) * (1 - p);
const CAST = 400, LAND = CAST + 380, HITS = [2000, 2800, 3600], GAP = 90;
export const LOOP = 5400, STILL = 2120; // STILL = the picture shown while paused: just after the first hit

export const OPTS = {
  today: { name: 'Today', desc: 'Rings the whole time, a ring on every hit, and sparks circling each hero.' },
  A: { name: 'Bubble on hits', desc: 'The bubble closes once and goes. On a hit, only the struck side lights up.' },
  B: { name: 'Small shield', desc: 'A little shield pops up in front of the hero to take the hit, then goes. It splits in two when it breaks.' },
  C: { name: 'Light-blue highlight', desc: 'No shape. Only the edge of the hero glows light blue while shielded, and it lights up brighter on a hit.' },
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
// The lit edge of a fighter: its outermost pixels on the top and the sides (not the feet).
function edges(a) {
  if (a.edge) return a.edge;
  const on = new Set(), key = (x, y) => x * 4096 + y;
  for (const p of a.parts) p.px.forEach((row, y) => row.forEach((c, x) => { if (c !== null) on.add(key(Math.round(a.faceLeft ? a.fx - p.left - x - 1 : a.fx + p.left + x), Math.round(a.fy + p.top + y))); }));
  return (a.edge = [...on].map((k) => [Math.floor(k / 4096), k % 4096]).filter(([x, y]) => y < a.fy - 1 && (!on.has(key(x, y - 1)) || !on.has(key(x - 1, y)) || !on.has(key(x + 1, y)))));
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

// the little shield of look B: hand-typed, lit from the left, its edge a darker blue of its own colour
const SHIELD = ['....0....', '0000200..', '021332550', '021112550', '023111350', '021313550', '021131550', '021111550', '.0211550.', '..02150..', '...010...', '....0....'];
SHIELD[1] = '000121000';
const SCOL = [0x3a7fc0, 0x6fd0ff, 0xb9ecff, 0xffffff, 0, 0x4aa2e0];
function shieldPx(g, x, y, a, half = 0, white = 0) {
  SHIELD.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    const split = 4 + (j % 3 === 1 ? 1 : 0); // a jagged crack down the middle
    if ((half < 0 && i >= split) || (half > 0 && i < split)) return;
    g.px(x - 4 + i, y - 6 + j, white ? mix(SCOL[+ch], C.white, white) : SCOL[+ch], a);
  }));
}
const flecks = (g, x, y, n, p, dist, seed) => { if (p > 0 && p < 1) for (let i = 0; i < n; i++) { const an = -1.5 + (i / (n - 1)) * 2.4, d = dist * easeOut(p) * (0.6 + rnd(seed + i) * 0.5); g.px(x + Math.cos(an) * d, y + Math.sin(an) * d + p * p * 12, i % 2 ? C.shield : C.white, 1 - p); } };

// Each look: (u body, s since the shield arrived, h since the last hit, broke) -> { draws, tint }
const NEW = {
  A(u, s, h, broke) {
    const g = pen(), R = u.hw + 5, RY = (u.bot - u.top) / 2 + 3; let tint = null;
    if (s < 420) { const o = easeOut(ph(s, 0, 180)); g.ring(u.x, u.mid, R * (1.5 - 0.5 * o), C.shield, 0.8 * (1 - ph(s, 200, 420)), RY * (1.5 - 0.5 * o)); }
    if (h < 300 && !broke) for (const [r, c, a] of [[0, C.white, 0.95], [1, C.shield, 0.7]]) for (let an = -0.95; an <= 0.95; an += 0.06) g.px(u.x + Math.cos(an) * (R + r), u.mid + Math.sin(an) * (RY + r), c, a * (1 - ph(h, 90, 300)) * (1 - Math.abs(an) * 0.5));
    if (broke) flecks(g, u.x + R - 2, u.mid, 8, ph(h, 0, 480), 13, 3);
    return { draws: g.out, tint };
  },
  B(u, s, h, broke) {
    const g = pen(), x = u.x + 1, fx = u.x + u.hw + 1, y = u.mid + 1;
    if (s < 560) { const d = easeOut(ph(s, 0, 150)); shieldPx(g, x, y - 7 * (1 - d), Math.min(ph(s, 0, 80), 1 - ph(s, 400, 560)), 0, s > 150 && s < 240 ? 0.6 : 0); }
    if (h < 420 && !broke) shieldPx(g, fx - (h < 90 ? 1 : 0), y, 1 - ph(h, 260, 420), 0, h < 70 ? 0.7 : 0);
    if (broke && h < 560) { const p = ph(h, 90, 560), a = 1 - ph(h, 260, 560); shieldPx(g, fx - 4 * p, y + 8 * p * p, a, -1, h < 90 ? 0.8 : 0); shieldPx(g, fx + 5 * p, y + 8 * p * p, a, 1, h < 90 ? 0.8 : 0); flecks(g, fx, y, 5, ph(h, 60, 460), 10, 5); }
    return { draws: g.out, tint: null };
  },
  C(u, s, h, broke, actorOf) {
    const g = pen(); let k = s < 420 ? 1 - 0.4 * ph(s, 200, 420) : 0.6, white = s < 420 ? 0.5 * (1 - ph(s, 200, 420)) : 0;
    if (h < 280) { k = 1 - 0.4 * ph(h, 80, 280); white = 0.9 * (1 - ph(h, 40, 280)); }
    if (broke) k = 1 - ph(h, 60, 240);
    const H = u.bot - u.top, rise = u.bot - (H + 2) * ph(s, 0, 220); // it runs up from the feet as the shield arrives
    for (const [x, y] of edges(actorOf)) if (y >= rise) g.px(x, y, mix(0x8fdcff, C.white, white), k);
    if (broke) edges(actorOf).forEach(([x, y], i) => { if (i % 5) return; const p = ph(h, 40 + rnd(i) * 80, 480); if (p > 0 && p < 1) g.px(x + Math.sign(x - u.x) * 5 * easeOut(p), y + p * p * 10, i % 2 ? C.shield : C.white, 1 - p); });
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
  const t = t0 % LOOP, { squad, foes } = scene(), bodies = squad.map(body), today = key === 'today';
  ctx.imageSmoothingEnabled = false; floor(ctx);
  const mage = bodies[1], fx = [], tints = [null, null, null], steps = [0, 0, 0], bars = [];
  const ms = t - CAST, lookMs = LOOK_MS.arcaneWardNew; // the cast: Arcane Ward's runes (today: its bubble and sparks too)
  if (ms > 0 && ms < (today ? lookMs : 400)) {
    const o = LOOKS.arcaneWardNew(ms / lookMs, { caster: mage, targets: bodies, hitMs: 380 }, t);
    fx.push(...(o.draws || o)); if (today) for (const [, i, tint] of o.tints || []) if (tint) tints[i] = tint;
  }
  squad.forEach((a, i) => {
    const u = bodies[i], at = LAND + i * 40; let n = -1, h = Infinity;
    HITS.forEach((hit, k) => { const d = t - hit - i * GAP; if (d >= 0) { n = k; h = d; } if (d > -150 && d < 200 && i !== 1) steps[i] = -4 * Math.sin(Math.PI / 2 * (d < 0 ? 1 + d / 150 : 1 - d / 200)); });
    const s = t - at, broke = n === 2;
    if (h < IMPACT_MS.melee) { const o = impactFx('melee', h / IMPACT_MS.melee, u, t, 1, null, i !== 1); fx.push(...(o.draws || [])); }
    if (s >= 0) {
      if (today) {
        if (!broke) fx.push(...statusLook({ shield: { age: s, stacks: 1 } }, { hw: u.hw, top: a.box.top, mid: a.box.mid, bot: a.box.bot }, t).draws.map(([x, y, ...r]) => [x + u.x, y + u.y, ...r]));
        if (!broke && h < MOMENT_MS.soak) fx.push(...soakFx(h / MOMENT_MS.soak, u));
        if (broke && h < MOMENT_MS.shieldBreak) fx.push(...shieldBreakFx(h / MOMENT_MS.shieldBreak, u));
      } else { const o = NEW[key](u, s, h, broke, a); fx.push(...o.draws); if (o.tint) tints[i] = o.tint; }
    }
    bars.push([u, 1, s < 0 ? 0 : [0.66, 0.33, 0][n] ?? 1]);
  });
  foes.forEach((a, i) => drawActor(ctx, a, null, Math.round(steps[i])));
  squad.forEach((a, i) => drawActor(ctx, a, tints[i], 0));
  paint(ctx, fx);
  for (const b of bars) bar(ctx, ...b);
}
