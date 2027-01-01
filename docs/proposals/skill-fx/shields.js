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
export const hex = (n) => '#' + n.toString(16).padStart(6, '0');
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ph = (q, a, b) => clamp((q - a) / (b - a));
export const easeOut = (p) => 1 - (1 - p) * (1 - p);
const CAST = 400, LAND = CAST + 380, HITS = [2000, 2800, 3600], GAP = 90;
export const LOOP = 5400, STILL = 2120; // STILL = the picture shown while paused: just after the first hit

// Round 1 (2027-01-01): today / A bubble on hits / B small shield / C highlight. User: 'C but maybe thicker line'.
// Round 2 shows only C: the same highlight, thicker outwards (the hero's own pixels stay as they are).
export const OPTS = {
  C: { name: 'The one you picked', desc: 'The line is 1 pixel thick, drawn on the hero\'s edge.', out: 0 },
  C2: { name: 'Thicker', desc: 'The line is 2 pixels thick. The extra pixel is outside the hero, so less of the art is covered.', out: 1 },
  C3: { name: 'Thickest', desc: 'The line is 3 pixels thick, and the outer pixel is softer.', out: 2 },
};

// Round 2b (user: 'now make shield for other items like fireheart'): the same 2-pixel line, each item its own colour and one
// small detail of its own. Colours from the item icons.
export const ITEMS = {
  fire: { name: 'Fire Heart', desc: 'A red line with small flames on top. It bursts into fire when it breaks.' },
  aegis: { name: 'Spiked Aegis', desc: 'A steel line with little spikes. The spikes shoot out on a hit and fly off when it breaks.' },
  charm: { name: 'Warding Charm', desc: 'The normal light-blue line, with a small gold glint that runs around it.' },
  banner: { name: 'Cautious Banner', desc: 'Red and gold stripes, like the banner, that wave up the line. It tears into little scraps when it breaks.' },
  phoenix: { name: 'Phoenix Feather', desc: 'A pale gold line, with feathers floating up beside the hero. Hits do nothing until it ends.' },
};

export function actor(def, fx, fy, faceLeft) {
  const parts = Object.values(def.parts).map((p) => { const px = artPixels(partArt(p)); return { px, left: p.x - Math.max(...px.map((r) => r.length)) / 2, top: p.y - px.length / 2 }; });
  return { def, fx, fy, faceLeft, parts, box: bodyBox(def.parts, def.height) };
}
export const mix = (a, b, k) => { const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };
export function drawActor(ctx, a, tint, dx) {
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
export const body = (a) => ({ x: a.fx + (a.faceLeft ? -a.box.cx : a.box.cx), y: a.fy, top: a.fy + a.box.top, mid: a.fy + a.box.mid, bot: a.fy + a.box.bot, hw: a.box.hw, side: 1 });
export function paint(ctx, draws) {
  for (const [x, y, w, h, c, a] of draws) { ctx.globalAlpha = a ?? 1; ctx.fillStyle = hex(c); ctx.fillRect(Math.round(x) * Z - 1, Math.round(y) * Z, w * Z, h * Z); }
  ctx.globalAlpha = 1;
}
const floor = (ctx) => {
  ctx.fillStyle = '#1b1624'; ctx.fillRect(0, 0, W * Z, H * Z); ctx.fillStyle = '#231d2e';
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < W; x += 12) ctx.fillRect(x * Z, y * Z, 11 * Z, 7 * Z);
};

// Each look: (u body, s since the shield arrived, h since the last hit, broke) -> { draws, tint }
// n spots spread around the line (left foot, over the head, right foot), each with the way out: [x, y, dx, dy]
function rim(a, u, n) {
  const key = 'rim' + n; if (a[key]) return a[key];
  const line = edges(a).filter(([, , l]) => l === 1), out = [];
  for (let i = 0; i < n; i++) {
    const an = Math.PI * (1.06 + 0.88 * (i / (n - 1))), dx = Math.cos(an), dy = Math.sin(an); let best = null, far = -1e9;
    for (const [x, y] of line) { const px = x - u.x, py = y - u.bot + 8, along = px * dx + py * dy, off = Math.abs(px * dy - py * dx), sc = along - off * 3; if (sc > far) { far = sc; best = [x, y, dx, dy]; } }
    out.push(best);
  }
  return (a[key] = out);
}
const FEATHER = ['..01', '.012', '0120', '120.', '2...'], FCOL = [0xff8a3d, 0xf2b632, 0xffe9a0];
export function itemLook(kind, a, u, s, h, broke, t) {
  const g = pen(), line = edges(a).filter(([, , n]) => n <= 1), H = u.bot - u.top, hitK = h < 300 ? 1 - ph(h, 60, 300) : 0;
  const col = (x, y, i) => {
    const v = (u.bot - y) / H; // 0 at the feet, 1 at the top
    if (kind === 'fire') return v + 0.15 * Math.sin(t / 110 + x * 0.9) > 0.85 ? 0xff9a2e : v > 0.4 ? 0xff5a2a : 0xd9302a;
    if (kind === 'aegis') return v > 0.75 ? 0xf2f6ff : x < u.x ? 0xc8d2e2 : 0x9aa6bc;
    if (kind === 'banner') return Math.sin(y * 0.55 + t / 170) > 0.1 ? 0xffd75a : 0xe0453a;
    if (kind === 'phoenix') return Math.sin(t / 260 + y * 0.25) > 0 ? 0xfffbe0 : 0xffec9a;
    return 0x8fdcff;
  };
  const gone = broke ? 1 - ph(h, 60, 240) : 1, k = (1 - 0.15 * ph(s, 200, 420)) * gone, white = broke ? 0.9 : Math.max(0.5 * (1 - ph(s, 200, 420)), 0.85 * hitK), rise = u.bot - (H + 2) * ph(s, 0, 220);
  for (const [x, y, n] of line) if (y >= rise) g.px(x, y, mix(col(x, y), C.white, white), k * (n ? 1 : 0.35));
  const on = ph(s, 180, 360) * gone;
  if (kind === 'fire') { // flames: a wide foot, one-sided above it (they must never read as a cross)
    rim(a, u, 9).forEach(([x, y, dx, dy], i) => { const tall = Math.round(1 + (Math.sin(t / 95 + i * 2.1) + 1) * (dy < -0.5 ? 1.2 : 0.6) + 1.4 * hitK); const fx = x + Math.sign(dx) * (Math.abs(dx) > 0.7 ? 1 : 0), lean = Math.sin(t / 130 + i) > 0 ? 1 : -1; for (let j = 0; j <= tall; j++) g.px(fx + (j === tall && tall > 2 ? lean : 0), y - j, j === tall ? 0xffe07a : 0xff8a2a, on); for (const sx of [-1, 1]) { g.px(fx + sx, y, 0xff5a2a, on); if (tall > 3 && sx === -lean) g.px(fx + sx, y - 1, 0xff5a2a, on); } });
    if (broke) for (let i = 0; i < 20; i++) { const p = ph(h, 0, 420 + rnd(i) * 160), an = (i / 20) * Math.PI * 2, d = 6 + 15 * easeOut(p) * (0.6 + rnd(i + 4) * 0.5); if (p > 0 && p < 1) { g.px(u.x + Math.cos(an) * d, u.mid + Math.sin(an) * d - p * 4, [0xffe07a, 0xff8a2a, 0xf0502c][i % 3], 1 - p); g.px(u.x + Math.cos(an) * d, u.mid + Math.sin(an) * d - p * 4 - 1, 0xffc23e, (1 - p) * 0.7); } }
  } else if (kind === 'aegis') {
    rim(a, u, 9).forEach(([x, y, dx, dy]) => {
      const fly = broke ? 16 * easeOut(ph(h, 0, 420)) : 0, len = (broke ? 3 : 2 + Math.round(2 * hitK)), al = broke ? 1 - ph(h, 160, 480) : on;
      for (let j = 1; j <= len; j++) g.px(x + dx * (j + fly), y + dy * (j + fly), j === len ? C.white : 0xaab6cc, al);
    });
  } else if (kind === 'charm') {
    const ring = a.round || (a.round = line.filter(([, , n]) => n).map(([x, y]) => [x, y, Math.atan2(x - u.x, -(y - u.mid))]).sort((p, q) => p[2] - q[2])), at = ((t / 1700) % 1) * ring.length;
    for (let j = 0; j < 7; j++) { const e = ring[Math.floor(at - j + ring.length) % ring.length]; g.px(e[0], e[1], j < 2 ? 0xfff2b0 : 0xf2c544, on * (1 - j / 8)); }
    if (broke) line.forEach(([x, y], i) => { if (i % 6) return; const p = ph(h, 40 + rnd(i) * 80, 480); if (p > 0 && p < 1) g.px(x + Math.sign(x - u.x) * 5 * easeOut(p), y + p * p * 10, i % 4 ? 0x8fdcff : 0xf2c544, 1 - p); });
  } else if (kind === 'banner') {
    if (broke) line.forEach(([x, y], i) => { if (i % 5) return; const p = ph(h, 40 + rnd(i) * 80, 620); if (p > 0 && p < 1) g.rect(x + Math.sign(x - u.x) * 6 * easeOut(p) + Math.sin(p * 9 + i), y + p * p * 12, 2, 1, i % 2 ? 0xe0453a : 0xf2b632, 1 - p); });
  } else if (kind === 'phoenix') {
    for (let i = 0; i < 4; i++) { const q = (t / 2400 + i / 4) % 1, x = u.x + (i % 2 ? 1 : -1) * (u.hw + 4) + Math.sin(t / 330 + i * 2) * 2, y = u.mid + 5 - q * 24; FEATHER.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') g.px(x - 2 + (i % 2 ? 3 - c : c), y - 2 + r, FCOL[+ch], on * Math.sin(q * Math.PI)); })); }
  }
  return g.out;
}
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
  const item = ITEMS[key] ? key : null;
  if (!item && ms > 0 && ms < 400) {
    const o = LOOKS.arcaneWardNew(ms / lookMs, { caster: mage, targets: bodies, hitMs: 380 }, t);
    fx.push(...(o.draws || o));
  }
  squad.forEach((a, i) => {
    const u = bodies[i], at = LAND + i * 40; let n = -1, h = Infinity;
    HITS.forEach((hit, k) => { const d = t - hit - i * GAP; if (d >= 0) { n = k; h = d; } if (d > -150 && d < 200 && i !== 1) steps[i] = -4 * Math.sin(Math.PI / 2 * (d < 0 ? 1 + d / 150 : 1 - d / 200)); });
    const s = t - at, broke = n === 2;
    if (h < IMPACT_MS.melee) { const o = impactFx('melee', h / IMPACT_MS.melee, u, t, 1, null, i !== 1); fx.push(...(o.draws || [])); }
    if (s >= 0) {
      if (item) fx.push(...itemLook(item, a, u, s, h, broke, t));
      else { const o = NEW.C(u, s, h, broke, a, OPTS[key].out); fx.push(...o.draws); if (o.tint) tints[i] = o.tint; }
    }
    bars.push([u, 1, s < 0 || item === 'phoenix' ? 0 : [0.66, 0.33, 0][n] ?? 1]); // (invulnerable: no shield strip)
  });
  foes.forEach((a, i) => drawActor(ctx, a, null, Math.round(steps[i])));
  squad.forEach((a, i) => drawActor(ctx, a, tints[i], 0));
  paint(ctx, fx);
  for (const b of bars) bar(ctx, ...b);
}
