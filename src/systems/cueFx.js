// FIGHT CUES: small pictures that took the place of fight words (user, 2027-01-01: Perfect Cut, Bloodthirst, Convergence...
// 'can be replaced with minor visual cue instead'; all picked on the review page). No Phaser: every recipe is
// CUES.name(s, c, t) -> { draws, back (drawn behind the fighter), tints: [['u' | 'v', [colour, amount]]] }.
// s = ms since it started, c = { u (body of the one it happens to), v (the other one), ... }, t = the clock. Bodies as in
// hitFx.js ({ x, y, top, mid, bot, hw, wx, wtop }), everything in character pixels. Which event plays which: CUE_OF.
import { pen, rnd, statusLook } from './statusFx.js';
import { artPixels } from './pixelArt.js';
import icons from '../data/cueIcons.json' with { type: 'json' };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) * (1 - p);
const ART = Object.fromEntries(Object.entries(icons).filter(([k]) => k[0] !== '_').map(([k, a]) => [k, artPixels(a)]));
const GOLD = 0xf6b49a;

// A passive's / trait's `proc` label (its number left out) -> the cue that shows it. null = nothing: its icon, its number or
// its own effect already says it. A label that is not here still pops up as a word.
export const CUE_OF = {
  'Perfect Cut!': 'perfectCut', 'Convergence!': 'convergence', 'Echo!': 'echo', 'Split!': 'split', 'Leech!': 'leech', 'Detonate!': 'detonate',
  'Doom lifted!': 'doomGone', 'Hunt!': 'hunt', 'Punish!': 'punish', 'Time Warp!': 'timeWarp', 'Phoenix Page!': 'phoenixPage',
  'Bloodthirst!': null, // its heartbeat shows as long as it lasts (bloodthirstFx)
  'Souls!': null, 'Grudge!': null, Feed: null, // icons with their count over the health bar
  'Volley!': null, 'Counter!': null, 'Arc!': null, 'Fumble!': null,
};
// -> the cue's name, null (show nothing) or undefined (show the word)
export const cueOf = (label) => CUE_OF[label.replace(/ x\d+/, '')];

export const CUE_MS = {
  interrupted: 700, perfectCut: 420, convergence: 420, echo: 650, split: 620, leech: 800, detonate: 1400, levelUp: 950, doomGone: 600, hunt: 260,
  punish: 560, timeWarp: 900, phoenixPage: 850, revived: 840, hatched: 640, rise: 900,
};
export const CLIMB_MS = 480; // one that comes out of the floor (revived, risen)
export const HOP_MS = 300; // the small ones that jump out of a split body or an egg

// A picture with its middle at (x, y), `k` character pixels per icon pixel.
function stamp(g, name, x, y, a = 1, k = 1) {
  const grid = ART[name], x0 = Math.round(x - grid[0].length / 2) - ((k - 1) * grid[0].length) / 2, y0 = Math.round(y - grid.length / 2) - ((k - 1) * grid.length) / 2;
  if (a > 0) grid.forEach((row, j) => row.forEach((c, i) => { if (c !== null) g.out.push([x0 + i * k, y0 + j * k, k, k, c, Math.min(1, a)]); }));
}
const pop = (s) => (s > 60 && s < 130 ? 4 / 3 : 1); // one step bigger for a moment
const tip = (u) => [u.wx ?? u.x + 7, u.wtop !== undefined ? u.wtop + 2 : u.mid - 4];
const over = (u) => u.top - 11 - (u.up || 0); // a picture's middle: over the health bar, and over u.up (the status icons' height)

// A status stack's colours when it goes off at once (Detonate): [dark, middle, light]
const STACK = { poison: [0x4a9a2a, 0x8fd84a, 0xe0ffa0], burn: [0xc83a1e, 0xff8a2a, 0xffe07a], bleed: [0x8e2a2a, 0xe0403a, 0xffa8a0] };
const DOOM = [0x5a2c9c, 0x8a4dff, 0xd8b8ff], EMBERS = [0xc83a1e, 0xf0702a, 0xffb040], SHELL = [0xe8e0c8, 0xcdbf9c, 0xa8946c], GRAVE = [0x3f8a3a, 0x7ad860, 0xd8ffb0];
const ELEMENTS = [[0xff8a3c, 0xffd27a], [0x8fd8ff, 0xe8f8ff], [0xffe45a, 0xffffff]]; // fire, ice, lightning

export const CUES = {
  // A wind-up stopped: smoke off the weapon (its bar snaps in two: effects.js snapBar).
  interrupted(s, { u }) {
    const g = pen(), [x, y] = tip(u);
    for (let i = 0; i < 6; i++) { const q = clamp(s / (420 + 45 * i)), w = q < 0.45 ? 2 : 1; if (q < 1) g.rect(x + (rnd(i) - 0.5) * 9 * easeOut(q), y - 9 * q - rnd(i + 9) * 3, w, w, i % 2 ? 0x8a8494 : 0xb4aebc, 0.9 * (1 - q)); }
    return { draws: g.out };
  },
  // Blade Flash killed: a long thin cut, far past the enemy, gone in a quarter second.
  perfectCut(s, { u }) {
    const g = pen(), q = ph(s, 0, 90), out = ph(s, 160, 380), L = 17;
    for (let i = -L; i <= L; i++) { const at = (i + L) / (2 * L), mid = 1 - Math.abs(i) / L; if (at <= q && at >= out) g.rect(u.x + i, u.mid + 1 - Math.round(i * 0.55), 1, mid > 0.55 && s < 220 ? 2 : 1, mid > 0.25 ? 0xffffff : 0xffe2a0); }
    return { draws: g.out };
  },
  // Three sparks (fire, ice, lightning) wind in on the staff's tip, then it flashes.
  convergence(s, { u }) {
    const g = pen(), [x, y] = tip(u);
    if (s < 290) { const q = ph(s, 0, 280), R = 15 * (1 - q * q); ELEMENTS.forEach(([c, l], i) => { for (let k = 0; k < 5; k++) { const a = (i * Math.PI * 2) / 3 + q * 7 - k * 0.28, w = k ? 1 : 2; g.rect(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8, w, w, k ? c : l, 1 - k * 0.2); } }); }
    else { const r = s < 340 ? 2 : 3; for (let j = -r; j <= r; j++) { const w = r - Math.abs(j); g.rect(x - w, y + j, w * 2 + 1, 1, Math.abs(j) < 2 ? 0xffffff : 0xe8d8ff, 1 - ph(s, 340, 420) * 0.6); } }
    return { draws: g.out };
  },
  echo(s, { u }) { const g = pen(); stamp(g, 'echo', u.x, over(u) - 2 - 3 * easeOut(s / 650), 1 - ph(s, 450, 650)); return { draws: g.out }; },
  // It bursts in bits of its own colours (c.colors); the small ones jump out of the middle (bossView.js showEnemySpawn).
  split(s, { u, colors }) {
    const g = pen();
    for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.06 + 0.88 * rnd(i)), v = 9 + 8 * rnd(i + 20), q = ph(s, 0, 300 + 190 * rnd(i + 5)), k = q < 0.4 ? 2 : 1; if (q < 1) g.rect(u.x + Math.cos(a) * v * q * 1.3, Math.min(u.y - 1, u.mid + Math.sin(a) * v * q * 1.5 + 17 * q * q), k, k, colors[i % colors.length], 1 - q * q); }
    return { draws: g.out };
  },
  // What the leech bites out of u flies to v.
  leech(s, { u, v }) {
    const g = pen();
    for (let i = 0; i < 5; i++) {
      const q = ph(s, i * 55, 370 + i * 55); if (q <= 0 || q >= 1) continue;
      const e = q * q * (3 - 2 * q), at = (k) => [u.x + (v.x - u.x) * k, u.mid + (v.mid - u.mid) * k - Math.sin(k * Math.PI) * (25 + (i % 2) * 4)], [x, y] = at(e);
      g.px(...at(Math.max(0, e - 0.1)), 0x9a2438, 0.6); g.px(...at(Math.max(0, e - 0.05)), 0xc8324a, 0.85); g.rect(x, y, 2, 2, 0xe8485a); g.px(x, y, 0xffa8a0);
    }
    return { draws: g.out, tints: s > 370 ? [['v', [0xff6a6a, 0.45 * (1 - ph(s, 370, 740))]]] : [] };
  },
  // Every stack goes off, one after another, in its status's colours (c.stacks = ['poison', 'poison', 'burn'...], 8 at most).
  detonate(s, { u, stacks }) {
    const g = pen(); let lit = null;
    stacks.slice(0, 8).forEach((type, k) => {
      const q = (s - k * 110) / 360, G = STACK[type] || STACK.poison; if (q <= 0 || q >= 1) return;
      const x = u.x + [-4, 4, 0, -3, 5, -5, 2, 0][k], y = u.mid + [1, -2, -5, 3, -4, -1, 2, -3][k];
      if (q < 0.2) lit = G[1];
      if (q < 0.3) for (let j = -3; j <= 3; j++) { const w = [1, 3, 3, 4, 4, 3, 1][j + 3]; g.rect(x - w, y + j, w * 2, 1, Math.abs(j) < 2 ? G[2] : G[1], 1 - q); }
      for (let i = 0; i < 11; i++) { const a = ((i + rnd(i + k * 20)) / 11) * Math.PI * 2, d = (4 + 10 * rnd(i * 3 + k)) * easeOut(q), w = q < 0.5 && i % 2 ? 2 : 1; g.rect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9 + 9 * q * q, w, w, G[i % 3], 1 - q * q); }
    });
    return { draws: g.out, tints: lit ? [['v', [lit, 0.45]], ['u', [lit, 0.45]]] : [] };
  },
  // Gold sparks rise; the arrow beside 'LV5' (the word itself: effects.js levelUp; c.arrowX / arrowY = where the arrow goes).
  levelUp(s, { u, arrowX, arrowY }) {
    const g = pen();
    for (let i = 0; i < 7; i++) { const q = (s - i * 45) / 480; if (q > 0 && q < 1) g.rect(u.x - u.hw - 1 + ((i * 5) % (u.hw * 2 + 3)), u.bot - 3 - q * 20, 1, 3, i % 2 ? GOLD : 0xfff2b0, 0.85 * Math.sin(Math.PI * q)); }
    stamp(g, 'arrow', arrowX, arrowY, 1 - ph(s, 750, 950), pop(s));
    return { draws: g.out };
  },
  // The doom is lifted: its swirl stops, blinks white and bursts apart. c.at = the clock when it stopped.
  doomGone(s, { u, at }) {
    const g = pen();
    if (s < 90) { const box = { hw: u.hw, top: u.top - u.y, mid: u.mid - u.y, bot: u.bot - u.y }; for (const [x, y, w, h, , a] of statusLook({ doom: { stacks: 1, age: 1e9 } }, box, at).draws) g.rect(x + u.x, y + u.y, w, h, 0xffffff, a); }
    else for (let i = 0; i < 20; i++) {
      const a = ((i + rnd(i)) / 20) * Math.PI * 2, q = ph(s, 90, 430 + 160 * rnd(i + 7)), d = 9 + (9 + 9 * rnd(i + 3)) * easeOut(q); if (q >= 1) continue;
      for (let k = 0; k < 3; k++) g.rect(u.x + Math.cos(a) * (d - k * 1.3), u.mid + Math.sin(a) * (d - k * 1.3) * 0.9 + 5 * q * q, k ? 1 : 2, 1, DOOM[(i + 2 - k) % 3], (1 - q) * (1 - k * 0.3));
    }
    return { draws: g.out, tints: s < 90 ? [['u', [0xb894ff, 0.6]]] : [] };
  },
  // The bite of the hunt: the eye over its prey (huntEye, there all the time it hunts) jumps and shuts.
  hunt(s, { u }) { const g = pen(); if (s < 170) stamp(g, 'eye', u.x, over(u), 1, 4 / 3); else g.rect(u.x - 5, over(u), 11, 1, 0x8a1c24); return { draws: g.out }; },
  // The Warden's (u) chain shoots out, winds round the enemy (v), pulls tight and fades.
  punish(s, { u, v }) {
    const g = pen(), back = pen(), d = v.x < u.x ? -1 : 1, out = ph(s, 0, 110), fade = 1 - ph(s, 430, 560), tight = ph(s, 250, 330), gap = Math.hypot(v.x - u.x, v.mid - u.mid) - 11, n = Math.max(0, Math.round(gap * out));
    const ex = v.x - d * 5, sx = u.x + d * 6, LINK = [0xa8b2c4, 0xeef2f8, 0xa8b2c4, 0x6c7488];
    for (let i = 0; i < n; i++) { const k = i / Math.max(1, gap), x = sx + (ex - sx) * k, y = u.mid + 1 + (v.mid - u.mid) * k + Math.sin(i * 0.35 + s / 60) * 2.5 * (1 - tight), r = i % 4; g.px(x, y, LINK[r], fade); if (r < 3) g.px(x, y + 1, r === 1 ? 0x6c7488 : 0x8a94a8, fade); }
    const rx = Math.max(7, v.hw + 3) - 2 * tight, m = Math.round(rx * 4.5), wound = ph(s, 110, 220);
    if (wound > 0) for (let i = 0; i < m; i++) { if (i / m > wound) break; const an = (i / m) * Math.PI * 2; (Math.sin(an) < 0 ? back : g).px(v.x - d * Math.cos(an) * rx, v.mid + 1 + Math.sin(an) * 3, LINK[i % 4], fade); }
    return { draws: g.out, back: back.out };
  },
  // A small clock whose hand spins round twice; the hero lights up as its skills are ready again.
  timeWarp(s, { u }) {
    const g = pen(), x = u.x, y = over(u) - 1, a = -Math.PI / 2 - easeOut(ph(s, 60, 560)) * Math.PI * 4, al = 1 - ph(s, 740, 900);
    stamp(g, 'clock', x, y, al, pop(s));
    for (let i = 0; i < 4; i++) g.px(x + Math.cos(a) * i * 0.8 - 0.5, y + Math.sin(a) * i * 0.8 - 0.5, 0x7a3c1c, al);
    if (s > 60 && s < 560) for (let i = 0; i < 9; i++) { const b = a + 0.5 + i * 0.16; g.px(x + Math.cos(b) * 7.5, y + Math.sin(b) * 7.5, i < 4 ? 0xfff4d8 : 0xd8b060, 1 - i / 9); }
    return { draws: g.out, tints: s > 520 && s < 640 ? [['u', [0xffe8a0, 0.35]]] : [] };
  },
  // Two fiery wings open behind the hero, embers rise.
  phoenixPage(s, { u }) {
    const g = pen(), back = pen(), W = ART.wing, C = icons.wing.palette.map(Number), lift = Math.round(Math.sin(s / 90)), w = Math.max(1, Math.round(W[0].length * easeOut(ph(s, 40, 260)))), al = 1 - ph(s, 650, 850);
    if (s > 40) for (const k of [-1, 1]) W.forEach((r, j) => r.forEach((c, i) => {
      const from = r.length - 1 - i; if (c === null || from >= w) return;
      back.px(u.x + k * (from + 3) - (k < 0 ? 0 : 1), u.mid - 14 + j + lift * (from > 6 ? 1 : 0), s % 160 < 80 && j % 3 === 0 ? C[(C.indexOf(c) + 1) % 4] : c, al);
    }));
    if (s > 40) for (let i = 0; i < 9; i++) { const q = (s / 600 + i / 9) % 1; g.rect(u.x + (rnd(i) - 0.5) * 26, u.bot - q * 26, 1, q < 0.5 ? 2 : 1, C[1 + (i % 3)], (1 - q) * al); }
    return { draws: g.out, back: back.out, tints: s < 300 ? [['u', [0xffb040, 0.5 * (1 - s / 300)]]] : [] };
  },
  // Embers gather into a body that climbs out of the floor. c.colors = other embers (Morthul's are purple).
  revived(s, { u, colors }) {
    const g = pen(), C = colors || EMBERS;
    for (let i = 0; i < 26; i++) { const q = ph(s, i * 14, 460 + i * 14); if (q <= 0 || q >= 1) continue; const a = rnd(i) * Math.PI * 2, d = 26 * (1 - q * q), y = u.bot - rnd(i + 40) * (u.bot - u.top) * 0.8, w = q > 0.6 ? 1 : 2; g.rect(u.x + Math.cos(a) * d, y + Math.abs(Math.sin(a)) * d * 0.35, w, w, C[i % 3], 0.3 + 0.7 * q); }
    return { draws: g.out, tints: s < 700 ? [['u', [C[2], 0.7 * (1 - ph(s, 200, 700))]]] : [] };
  },
  // The egg breaks into bits of shell; the spiders jump out.
  hatched(s, { u }) {
    const g = pen();
    for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.05 + 0.9 * rnd(i + 3)), v = 12 + 10 * rnd(i + 11), q = s / (430 + 200 * rnd(i)); if (q >= 1) continue; const x = u.x + Math.cos(a) * v * q * 1.5, y = Math.min(u.y - 1, u.mid + Math.sin(a) * v * q * 1.4 + 20 * q * q); g.rect(x, y, 3, 1, SHELL[i % 3], 1 - q * q); g.rect(x + (i % 2), y + 1, 2, 1, SHELL[(i + 1) % 3], 1 - q * q); }
    return { draws: g.out };
  },
  // Green soul wisps crawl from the acolyte (u) to the fallen one (v), which digs itself out.
  rise(s, { u, v }) {
    const g = pen(), d = v.x < u.x ? -1 : 1;
    for (let i = 0; i < 12; i++) { const q = ph(s, i * 20, 260 + i * 20); if (q <= 0 || q >= 1) continue; const x = u.x + d * 6 + (v.x - u.x - d * 6) * q, y = u.mid + (v.bot - u.mid) * q - Math.sin(q * Math.PI) * 9 + Math.sin(i * 2 + q * 9) * 1.5; g.rect(x, y, 2, 1, GRAVE[i % 3]); g.rect(x - d * 2, y, 2, 1, GRAVE[0], 0.5); }
    for (let i = 0; i < 10; i++) { const q = (s - i * 30) / 380; if (q > 0 && q < 1) g.rect(v.x + (rnd(i) - 0.5) * 18 * (0.5 + q), v.bot - 9 * Math.sin(Math.PI * q), i % 3 ? 1 : 2, 1, i % 2 ? 0x6a5a4e : 0x8f7c68, 1 - q); }
    return { draws: g.out, tints: [['v', [0x7ad860, 0.55 * (1 - ph(s, 250, 750))]]] };
  },
};

// ---- while it lasts (drawn every frame, effects.js drawStatusFx) ----
// BLOODTHIRST: a slow red heartbeat on the Berserker's body and red steam off his shoulders. u around the feet (x = 0).
export function bloodthirstFx(s, u, t) {
  const g = pen(), inn = ph(s, 0, 120), beat = Math.max(0, Math.sin(s / 105)) ** 3;
  for (let i = 0; i < 7; i++) { const k = s / 850 + i / 7, q = k % 1; if (k > 1 || i < 3) g.rect((i % 2 ? 1 : -1) * (u.hw - 1 + rnd(i) * 2) + Math.sin(t / 130 + i * 2), u.mid + 2 - q * 17, 1, q < 0.5 ? 2 : 1, i % 3 ? 0xff5a3a : 0xff9a6a, 0.9 * (1 - q) * inn); }
  return { draws: g.out, tint: [0xff3a2a, (0.1 + 0.17 * beat) * inn] };
}
// THE HUNT: the Deep Angler's red eye over the hero it is after; it opens when the hunt begins.
export function huntEye(s, u) { const g = pen(); if (s < 90) g.rect(u.x - 5, over(u), 11, 1, 0x8a1c24); else stamp(g, 'eye', u.x, over(u)); return g.out; }

// The two most used colours of a figure (not its darkest), for the bits it bursts into.
export function bodyColors(parts) {
  const n = new Map();
  for (const p of parts) for (const row of p) for (const c of row) if (c !== null && ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255) > 170) n.set(c, (n.get(c) || 0) + 1);
  const top = [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c);
  return top.length ? top : [0xb0a8b8];
}
