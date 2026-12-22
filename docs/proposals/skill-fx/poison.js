// POISON SPLASH REVIEW (proposal page, not game code): the Alchemist's flasks today and two splash options, played with
// the GAME'S OWN effect code (heroLooks.js flaskThrow / flaskSplash, skillFx.js 'flask' shot) at game size (characters x3).
import heroes from '../../../src/data/heroes.json';
import enemies from '../../../src/data/enemies.json';
import combat from '../../../src/data/combat.json';
import skills from '../../../src/data/skills.json';
import { artPixels, partArt } from '../../../src/systems/pixelArt.js';
import { bodyBox } from '../../../src/systems/statusFx.js';
import { castFx, CAST_MS, shotFx } from '../../../src/systems/skillFx.js';

export const Z = 3, W = 130, H = 96;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const mix = (a, b, k) => { const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (p) => 1 - (1 - clamp(p)) * (1 - clamp(p));
const ALCH = heroes.find((h) => h.id === 'alchemist');
const LOB = ALCH.passive.lobbed, BAR = skills.alch_barrage.random;

function actor(def, fx, fy, faceLeft) {
  const parts = Object.entries(def.parts).map(([name, p]) => {
    const px = artPixels(partArt(p)); const h = px.length, w = Math.max(...px.map((r) => r.length));
    return { name, px, left: p.x - w / 2, top: p.y - h / 2, w, h };
  });
  return { def, fx, fy, faceLeft, parts, box: bodyBox(def.parts, def.height) };
}
function drawActor(ctx, a, tint, liftWeapon = 0, outWeapon = 0) {
  for (const p of a.parts) {
    const dy = p.name === 'weapon' ? -liftWeapon : 0, dx = p.name === 'weapon' ? outWeapon : 0;
    p.px.forEach((row, y) => row.forEach((c, x) => {
      if (c === null) return;
      const relX = p.left + x + dx;
      const gx = Math.round(a.faceLeft ? a.fx - relX - 1 : a.fx + relX), gy = Math.round(a.fy + p.top + y + dy);
      ctx.fillStyle = hex(tint ? mix(c, tint[0], tint[1]) : c); ctx.fillRect(gx * Z, gy * Z, Z, Z);
    }));
  }
}
// The body the game's effects get: feet x/y, top/mid/bot, half width, and the weapon (wx, wtop) for the hook tip.
function body(a, lift = 0) {
  const s = a.faceLeft ? -1 : 1, x = a.fx + s * a.box.cx, y = a.fy;
  const b = { x, y, top: y + a.box.top, mid: y + a.box.mid, bot: y + a.box.bot, hw: a.box.hw, side: s };
  const w = a.parts.find((p) => p.name === 'weapon');
  if (w) { b.wx = a.fx + s * (w.left + w.w / 2); b.wy = a.fy + w.top + w.h / 2 - lift; b.wtop = a.fy + w.top - lift; b.wbot = a.fy + w.top + w.h - lift; }
  return b;
}
function room(ctx) {
  ctx.fillStyle = '#1b1624'; ctx.fillRect(0, 0, W * Z, H * Z);
  ctx.fillStyle = '#231d2e';
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < W; x += 12) ctx.fillRect(x * Z, y * Z, 11 * Z, 7 * Z);
}
function paint(ctx, draws, ox = 0, oy = 0) {
  for (const [x, y, w, h, c, a] of draws) { ctx.globalAlpha = a ?? 1; ctx.fillStyle = hex(c); ctx.fillRect(Math.round(x + ox) * Z, Math.round(y + oy) * Z, w * Z, h * Z); }
  ctx.globalAlpha = 1;
}
const tintFor = (tints, list, j) => { for (const [l, i, v] of tints || []) if (l === list && i === j && v) return v; return null; };
function label(ctx, text, x, y, color = '#ffffff') { ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#000'; ctx.fillText(text, x + 1, y + 1); ctx.fillStyle = color; ctx.fillText(text, x, y); }

export const SCENES = [
  { id: 'basic-now', group: 'basic', opt: 'TODAY', what: 'The flask pops in a small ring. You cannot see that it also hits the enemies next to it.' },
  { id: 'basic-wave', group: 'basic', opt: 'A', name: 'Light ripple', what: 'One thin ripple runs to the edge of the splash, a small drop lands on each enemy it reaches, and a tiny puddle fades.' },
  { id: 'basic-cloud', group: 'basic', opt: 'B', name: 'Haze (stronger now)', what: 'Soft green gas drifts to the edge of the splash, bubbles a little and fades. About halfway between the faint haze and D.' },
  { id: 'basic-wave-bold', group: 'basic', opt: 'C', name: 'Splash wave (bold)', what: 'A thick wave of poison rolls to the edge of the splash, a blob slaps onto each enemy it reaches, and a puddle stays.' },
  { id: 'basic-cloud-bold', group: 'basic', opt: 'D', name: 'Toxic cloud (bold)', what: 'A big green cloud swells to the edge of the splash, bubbles, then thins out.' },
  { id: 'bar-now', group: 'bar', opt: 'TODAY', what: 'Five flasks, each leaves a small puddle under the enemy it hits.' },
  { id: 'bar-wave', group: 'bar', opt: 'A', name: 'Light ripple', what: 'The same thin ripple, one for each of the five flasks.' },
  { id: 'bar-cloud', group: 'bar', opt: 'B', name: 'Haze (stronger now)', what: 'The same haze, one for each of the five flasks.' },
  { id: 'bar-wave-bold', group: 'bar', opt: 'C', name: 'Splash wave (bold)', what: 'The thick wave, one for each of the five flasks.' },
  { id: 'bar-cloud-bold', group: 'bar', opt: 'D', name: 'Toxic cloud (bold)', what: 'Five big clouds that pile up over the group.' },
];
export const sceneMs = (id) => (id.startsWith('basic') ? 2600 : 4000);

let cast = null;
export function drawScene(ctx, id, t) {
  ctx.imageSmoothingEnabled = false;
  room(ctx);
  if (!cast) { const g = (x, y) => actor(enemies.risen_skeleton || enemies.skeletonArcher, x, y, true); cast = { al: actor(ALCH, 22, 88, false), foes: [g(74, 52), g(57, 46), g(90, 60), g(118, 32)] }; } // the last one stands out of reach
  const { al, foes } = cast, bodies = foes.map((a) => body(a)), me = body(al), k = t % sceneMs(id), [group, look, bold] = id.split('-');
  const basic = group === 'basic', draws = [], tint = foes.map(() => null), hitMs = basic ? LOB.flightMs : combat.skillFx.flask.hitMs;
  const throws = basic ? [0] : [0, 2, 1, 0, 3];
  throws.forEach((at, i) => {
    const age = k - 300 - i * BAR.intervalMs; if (age < 0) return;
    if (basic && look === 'now') { const q = age / (hitMs * 2); if (q < 1) draws.push(...shotFx('flask', q, { x: me.x, y: me.mid }, { x: bodies[at].x, y: bodies[at].mid }, t, 3, Number(LOB.color))); return; }
    const name = look === 'now' ? 'flaskThrow' : bold ? 'flaskSplashBold' : 'flaskSplash', q = age / CAST_MS[name]; if (q >= 1) return;
    const o = castFx(name, q, { caster: me, targets: [bodies[at]], squad: [], enemies: bodies, flask: BAR.pool[0], hitMs, seed: i + 3, style: look, big: !basic, radius: (basic ? LOB.splashRadius : BAR.splash.radius) / Z }, t);
    draws.push(...o.draws);
    for (const [list, j, v] of o.tints) if (v && v[1] > 0) tint[list === 'targets' ? at : j] = v;
  });
  foes.forEach((a, j) => { a.order = j; });
  [...foes].sort((a, b) => a.fy - b.fy).forEach((a) => drawActor(ctx, a, tint[a.order]));
  drawActor(ctx, al);
  paint(ctx, draws);
}
