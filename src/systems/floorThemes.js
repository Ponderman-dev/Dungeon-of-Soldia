// FLOOR THEMES (no Phaser): the floors that do not look like the plain dungeon. Goblin props on the way to Grukk, the catacombs after
// floor 100, and the forge that heats up on the way to Ignatius. Look numbers and sprites: data/floorThemes.json; which floors:
// dungeons.json `floorThemes`. The door and the torches are the scene's own objects, drawn over the picture.
//   themeFor(dungeon, n, room) -> null (a plain floor) or { id, step, layout, room, boss, key, torches, door }
//   themePixels(look, floorArt, { width, height, wallH }) -> { width, height, pixels } like floorArtPixels
import themes from '../data/floorThemes.json' with { type: 'json' };
import { floorArtPixels, mix, shade } from './floorArt.js';
import { roadPixels } from './roadFloors.js';

const num = (c) => (typeof c === 'number' ? c : Number(c));
const nums = (list) => list.map(num);
const paletteOf = (p) => Object.fromEntries(Object.entries(p).map(([k, c]) => [k, num(c)]));
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// room = a special room's floor: its own props stand there, so the theme only gives the stones.
export function themeFor(dungeon, n, room = false) {
  const T = (dungeon.floorThemes || []).find((t) => n >= t.from && (t.to === undefined || n <= t.to));
  if (!T || (room && ['props', 'road'].includes(themes[T.theme].kind))) return null; // (a theme of props only: a room there is a plain one)
  const D = themes[T.theme], at = n - T.from;
  if (D.kind === 'road') return { id: T.theme, road: true, gate: true, layout: 0, key: `${T.theme}-gate`, torches: false, door: null }; // the castle gate: drawn by entities/roadFloor.js
  const step = room ? 1 : T.steps ? Math.min(T.steps, at + 1) : 1; // a room in the forge has not caught fire
  const boss = !room && !!D.boss && n === T.to; // the boss floor: a room of its own
  const layout = D.layouts ? at % D.layouts.length : D.seeds ? Math.min(at, D.seeds.length - 1) : step - 1;
  const warm = D.doorWarm ? D.warmIron[step - 1] : 0;
  const door = D.door && Object.fromEntries(Object.entries(D.door).map(([k, c]) => [k, warm && ['iron', 'ironLight', 'rivet'].includes(k) ? mix(num(c), num(D.doorWarm), warm) : num(c)]));
  return { id: T.theme, step, layout, room, boss, key: `${T.theme}-${boss ? 'boss' : layout}${room ? '-np' : ''}`, torches: D.torches !== false, door: door ? { key: `${T.theme}${warm ? step : ''}`, colors: door } : null };
}

// The long road before floor n (dungeons.json `walk`; it does not count as floors): the looks of its pictures in order, [] = no walk there.
export function walkLooks(dungeon, n) {
  const W = dungeon.walk;
  return W && W.before === n ? themes[W.theme].floors.map((f, i) => ({ id: W.theme, road: true, gate: false, layout: i, key: `${W.theme}-${i}`, torches: false, door: null })) : [];
}

// A picture to paint on, with its own small seeded random.
function painter({ width: W, height: H, pixels }, seed) {
  let a = seed;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const C = {
    W, H, pixels, rnd, int: (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)), pick: (l) => l[Math.floor(rnd() * l.length)],
    set(x, y, c, alpha = 1) { x = Math.round(x); y = Math.round(y); if (inside(x, y)) pixels[y * W + x] = alpha >= 1 ? c : mix(pixels[y * W + x], c, alpha); },
    lit(x, y, d) { x = Math.round(x); y = Math.round(y); if (inside(x, y)) pixels[y * W + x] = shade(pixels[y * W + x], d); },
    // rows of colour letters; shadow = how much darker the pixel under each bottom edge gets (0 = hangs on the wall)
    stamp(rows, x0, y0, palette, { flip = false, shadow = 14, alpha = 1 } = {}) {
      const w = Math.max(...rows.map((r) => r.length)), at = (x, y) => (rows[y] || '')[flip ? w - 1 - x : x] || '.';
      for (let y = 0; y < rows.length; y++) for (let x = 0; x < w; x++) {
        const ch = at(x, y); if (ch === '.') continue;
        C.set(x0 + x, y0 + y, palette[ch], alpha);
        if (shadow && at(x, y + 1) === '.') C.lit(x0 + x, y0 + y + 1, -shadow);
      }
    },
    glow(cx, cy, r, c, strength, steps = 4) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y * 1.15) / r; if (d < 1) C.set(cx + x, cy + y, c, (strength * (Math.floor((1 - d) * steps) + 1)) / steps); } },
    crack(x, y, n, d, down = 0.6) { for (; n > 0; n--) { C.lit(x, y, d); C.lit(x + 1, y, Math.round(d / 3)); x += rnd() < 0.5 ? 1 : -1; if (rnd() < down) y++; } },
    // smooth random numbers along y (wobbling edges)
    wobble(step, lo, hi) { const v = Array.from({ length: Math.ceil(H / step) + 3 }, () => lo + rnd() * (hi - lo)); return (y) => { const i = Math.floor(y / step), t = y / step - i, s = t * t * (3 - 2 * t); return v[i] * (1 - s) + v[i + 1] * s; }; },
  };
  return C;
}

export function themePixels(look, floorArt, size) {
  const D = themes[look.id];
  if (D.kind === 'road') return roadPixels(D, look, size);
  return { props: buildUp, catacombs, forge }[D.kind](D, look, floorArt, size);
}

const plainFloor = (floorArt, over, size, tint, seed) => floorArtPixels({
  ...floorArt, wall: { ...floorArt.wall, ...over.wall }, pillars: { ...floorArt.pillars, ...over.pillars }, floor: { ...floorArt.floor, ...over.floor }, decor: { ...floorArt.decor, props: null, ...over.decor },
}, { ...size, tint, seed });

// THE WAY TO A BOSS (kind 'props'): today's room, and more of the boss's things on every floor (Grukk's goblin camp).
// The boss floor itself (look.boss, D.boss): a room of its own = other stones (`art`), the build-up's things less the `skip` ones, plus its own lists;
// `under` = flat things on the floor (rugs, a web: [first step, sprite, x, y, flip, strength]), the only ones allowed in the fight area.
export function buildUp(D, { step, layout, boss = false }, floorArt, size) {
  const B = (boss && D.boss) || {}, skip = B.skip || [], sprites = { ...D.sprites, ...B.sprites }, P = paletteOf({ ...D.palette, ...B.palette });
  // `old` = built on the catacombs (the floors after 100): their stone, shelves and a few of their props ([last step it shows, prop, x, y, flip]).
  const seed = B.seed || D.seeds[layout], K = themes.catacombs, old = D.old;
  const pic = old ? catacombs({ ...K, art: { ...K.art, ...B.art }, layouts: [{ seed, fills: old.fills, props: old.props.filter((e) => step <= e[0]).map((e) => e.slice(1)) }] }, { layout: 0, room: boss && !!D.boss }, floorArt, size)
    : plainFloor(floorArt, B.art || {}, size, B.tint || D.tint, seed);
  const C = painter(pic, 1);
  const all = (k) => [...(D[k] || []).filter((e) => step >= e[0] && !skip.includes(e[1])), ...(B[k] || [])];
  for (const [, name, x, y, flip, alpha] of all('under')) C.stamp(sprites[name], x, y, P, { shadow: 0, flip, alpha });
  for (const [, name, x, y, flip] of all('wall')) C.stamp(sprites[name], x, y, P, { shadow: 0, flip });
  for (const [, x, y] of all('hands')) C.stamp(sprites.hand, x, y, P, { shadow: 0, alpha: D.handAlpha });
  for (const [, x, y, r, c, a] of all('glows')) C.glow(x, y, r, num(c), a);
  for (const [, name, x, y, flip] of all('props')) C.stamp(sprites[name], x, y, P, { flip });
  return pic;
}

// CATACOMBS: burial shelves in the wall, tombs, urns and candles.
function catacombs(D, { layout, room }, floorArt, size) {
  const L = D.layouts[layout], pic = plainFloor(floorArt, D.art, size, D.tint, L.seed);
  if (room) return pic;
  const C = painter(pic, L.seed), S = paletteOf(D.shelf), B = paletteOf(D.bonePalette);
  D.shelves.forEach(([cx, y0], k) => {
    for (let y = 0; y < 11; y++) for (let i = -9; i <= 9; i++) { const top = y === 0 ? 6 : y === 1 ? 8 : 9; if (Math.abs(i) <= top) C.set(cx + i, y0 + y, y === 10 ? S.ledge : Math.abs(i) === top || y === 0 ? S.edge : y < 4 ? S.dark : S.back); }
    C.stamp(D.fills[L.fills[k]], cx - 7, y0 + 5, B, { shadow: 0 });
    for (let i = -9; i <= 9; i++) C.lit(cx + i, y0 + 11, -8);
  });
  const G = D.candle;
  for (const [name, x, y, flip] of L.props) {
    if (G.sprites.includes(name)) C.glow(x + G.dx, y + G.dy, G.radius, num(G.color), G.strength);
    C.stamp(D.sprites[name].rows, x, y, paletteOf(D.sprites[name].palette), { flip });
  }
  return pic;
}

// THE FORGE: one room that heats up. `heat(x, y)` creeps in from the sides and everything reads it: straight paving cracks out of its
// grid, darkens, its gaps glow and the edges melt. Never swap whole tiles between a cold and a hot look (user: 'feels cut and paste').
function forge(D, { step, room }, floorArt, { width: W, height: H, wallH: WALL }) {
  const of = (list) => list[step - 1], pic = { width: W, height: H, pixels: new Uint32Array(W * H) }, C = painter(pic, D.seed);
  const I = paletteOf(D.palette), hot = nums(D.hot), mid = W / 2, heads = [mid - 22, mid + 22];
  const ramp = (v) => (v < 0.5 ? mix(0x1b1614, hot[0], v * 2) : v < 0.75 ? mix(hot[0], hot[1], (v - 0.5) * 4) : mix(hot[1], hot[2], (v - 0.75) * 4));
  const wob = [C.wobble(17, -0.13, 0.13), C.wobble(23, -0.13, 0.13)];
  const heat = (x, y) => clamp01((of(D.heat) - (Math.min(x, W - 1 - x) / mid) * 0.85 + (x < mid ? wob[0](y) : wob[1](y))) / 0.6);
  // Stones = points on a straight grid; heat pushes each one off its place, so squares turn into cracked rock without a border.
  const stones = (y0, y1, cw, ch, stagger, { cold, burnt }, k, inWall) => {
    const rows = [], a = nums(cold), b = nums(burnt), firstY = y0 - ch / 2;
    for (let j = -1, y = firstY; y < y1 + ch; j++, y += ch) {
      const row = []; rows.push(row);
      for (let x = -cw * 1.5 + (stagger && j % 2 ? cw / 2 : 0); x < W + cw * 1.5; x += cw) {
        const h = heat(Math.max(0, Math.min(W - 1, x)), y) * k, n = C.int(0, 3), sink = C.rnd() < 0.14 ? -8 : 0;
        row.push({ x: x + (C.rnd() - 0.5) * cw * 0.85 * h, y: y + (C.rnd() - 0.5) * ch * 0.85 * h, c: shade(mix(a[n], b[n], h), sink) });
      }
    }
    const near = new Array(W * H).fill(null); // the stone each pixel belongs to, null = a gap
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = 0; x < W; x++) {
      const p = 6 - 4 * clamp01(heat(x, y) * k * 1.4), j0 = Math.round((y - firstY) / ch);
      let d1 = 1e9, d2 = 1e9, best = null;
      for (let j = Math.max(0, j0 - 1); j <= Math.min(rows.length - 1, j0 + 1); j++) { // only the stones around it (a phone draws this too)
        const i0 = Math.round((x + cw * 1.5) / cw);
        for (let i = Math.max(0, i0 - 2); i <= Math.min(rows[j].length - 1, i0 + 1); i++) {
          const o = rows[j][i], d = (Math.abs(x + 1 - o.x) / cw) ** p + (Math.abs(y + 1 - o.y) / ch) ** p;
          if (d < d1) { d2 = d1; d1 = d; best = o; } else if (d < d2) d2 = d;
        }
      }
      if ((d2 ** (1 / p) - d1 ** (1 / p)) * Math.min(cw, ch) >= 0.95) near[y * W + x] = best;
    }
    const gapAt = (x, y) => x >= 0 && x < W && y >= y0 && y < y1 && y >= 0 && !near[y * W + x];
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = 0; x < W; x++) {
      const s = near[y * W + x];
      C.set(x, y, !s ? ramp(clamp01(heat(x, y) * k * 1.15 - 0.12) * (inWall ? 0.45 : 1)) : shade(s.c, (gapAt(x, y - 1) ? 6 : gapAt(x, y + 1) || gapAt(x + 1, y) ? -8 : 0) + (C.rnd() < 0.04 ? (C.rnd() < 0.5 ? -5 : 5) : 0)));
    }
  };
  stones(-3, WALL, 17, 10, true, D.stone.wall, 0.75, true);
  stones(WALL, H, 18, 18, false, D.stone.floor, 1, false);
  for (let i = 0; i < 10 + step * 3; i++) C.crack(C.int(16, 114), C.int(WALL + 8, H - 8), C.int(4, 11), -13);
  // iron rails along the wall
  for (const y of [9, 53]) for (let x = 0; x < W; x++) { C.set(x, y, 0x5b5553); for (let k = 1; k < 4; k++) C.set(x, y + k, k === 3 ? 0x2a2729 : 0x3e3a3b); if (x % 9 === 4) { C.set(x, y + 1, 0x7a7270); C.set(x, y + 2, 0x4a4546); } C.lit(x, y + 4, -9); }
  // Lava: how deep (x, y) lies in it; the sides and the pools under the mouths are one shape, so they run together.
  const left = C.wobble(12, 5, 16), right = C.wobble(13, 5, 16), flow = C.wobble(5, -2, 2), grow = of(D.lava), pool = of(D.pool);
  const wide = (v) => (grow < 0 ? grow + v * 0.35 : v * grow);
  const deep = (x, y) => {
    let d = Math.max(wide(left(y)) - x, x - (W - 1 - wide(right(y)))); if (y < WALL + 7) d = Math.min(d, y - WALL - 1);
    if (pool) for (const cx of heads) { if (Math.abs(x - mid) < 17) continue; d = Math.max(d, Math.min(6 - Math.max(0, Math.abs(x - cx) - pool) * 0.55 - (y - WALL), y - WALL + 1, Math.abs(x - mid) - 16) * (of(D.stream) ? 1 : 0.55)); }
    return d;
  };
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const d = deep(x, y); if (d < -7 || room) continue;
    if (d < 0) { C.set(x, y, hot[1], (1 + d / 7) * 0.34 * clamp01(0.3 + step * 0.16)); if (d > -1.2) C.lit(x, y, 7); continue; } // stone glows where it is about to go
    const s = Math.sin(y * 0.23 + x * 0.55 + flow(y)) + Math.sin(y * 0.09 - x * 0.8 + 2);
    C.set(x, y, d < 1 ? hot[0] : d < 2 ? hot[1] : s > 1.25 ? hot[4] : s > 0.5 ? hot[3] : s > -1.15 ? hot[2] : hot[1]);
  }
  if (!room) for (const [x, y] of D.crusts) if (deep(x + 3, y + 2) > 2.5) C.stamp(D.sprites.crust, x, y, I, { shadow: 0 });
  // pillars with iron rings; they redden from the foot up
  const up = of(D.redden);
  for (const cx of floorArt.pillars.x) {
    for (let y = 0; y < WALL + 1; y++) for (let i = -5; i < 5; i++) { const t = (i + 5) / 9; C.set(cx + i, y, t < 0.13 ? 0x3f3a39 : t < 0.4 ? 0x575150 : t < 0.78 ? 0x3e3938 : 0x282426); }
    for (const y of [0, 20, 43, 61]) for (let k = 0; k < 5; k++) for (let i = -6; i < 6; i++) C.set(cx + i, y + k, k === 0 ? 0x6d6463 : k === 4 ? 0x292528 : i > 2 ? 0x332e31 : i % 4 === 0 && k === 2 ? 0x877c77 : 0x4a4444);
    if (up) for (let y = WALL - up; y <= WALL; y++) for (let i = -6; i < 6; i++) C.set(cx + i, y, hot[1], ((y - WALL + up) / up) * 0.3);
  }
  const chain = (x, y1) => { for (let y = 0; y < y1; y++) { const k = y % 4; if (k === 1) { C.set(x - 1, y, 0x6b605e); C.set(x + 1, y, 0x3e373a); } else C.set(x, y, k === 0 ? 0x6b605e : 0x3e373a); } };
  for (const [x, y] of D.chains) { chain(x, y); C.stamp(D.sprites.hook, x - 2, y, I, { shadow: 0 }); }
  if (!room) {
    beastHeads(C, D, step, { I, hot, heads, WALL });
    for (const [name, x, y, flip] of D.props) C.stamp(D.sprites[name], x, y, I, { flip });
    const bars = { ...I, ...Object.fromEntries(Object.entries(D.metal).map(([k, l]) => [k, num(of(l))])) };
    for (const [x, y] of D.ingots) if (step > 2) C.glow(x + (x < mid ? 6 : 5), y + 2, 10, hot[2], step * 0.036);
    for (const [x, y, flip] of D.ingots) C.stamp(D.sprites.ingots, x, y, bars, { flip });
    for (let i = 0; i < of(D.sparks); i++) { const x = C.rnd() < 0.5 ? C.int(0, 34) : C.int(96, 129); C.set(x, C.int(WALL + 8, H - 6), C.pick(hot.slice(2))); }
  }
  const dim = Math.max(0, 14 - step * 3); // darker sides, until the lava lights them
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) / (W * 0.18); if (e < 1) C.lit(x, y, -Math.round(dim * (1 - e))); }
  return pic;
}

// They wake up floor by floor: cold stone, embers in the eyes, first drops, a thin stream, the full pour.
function beastHeads(C, D, step, { I, hot, heads, WALL }) {
  const at = (l) => l[step - 1], eye = num(at(D.eyes)), core = num(at(D.eyeCores)), gullet = num(at(D.gullets)), half = at(D.stream), last = step === D.stream.length;
  for (const cx of heads) {
    if (step > 1) C.glow(cx, half ? 42 : 28, 8 + step * 3, hot[2], 0.03 + step * 0.038, 5);
    D.sprites.head.forEach((r, y) => [...r].forEach((ch, i) => {
      if (ch === '.') return;
      const mouth = y > 9 && 'yYo'.includes(ch), x = cx - 9 + (cx > C.W / 2 ? r.length - 1 - i : i);
      C.set(x, 19 + y, !last && mouth ? (half && Math.abs(i - 8.5) < 3 ? I[ch] : gullet) : ch === 'Y' ? core : ch === 'y' || ch === 'o' ? eye : step === 1 ? mix(I[ch], 0x4b4744, 0.25) : I[ch]);
    }));
    if (at(D.pool) && !half) for (const [i, y] of [[-1, 35], [-1, 36], [0, 44], [0, 45], [0, 46], [-1, 57], [-1, 58]]) { C.set(cx + i, y, hot[3]); C.set(cx + i, y + 1, hot[4]); } // drops
    if (half) for (let y = 34; y < WALL + 3; y++) { const w = half + (y > 60 ? 1 : 0) + (y > 64 ? 1 : 0); for (let i = -w; i < w; i++) { const s = Math.sin(i * 1.5 + cx) + Math.sin(y * 0.33 + i * 2.2) * 0.6; C.set(cx + i, y, i === -w || i === w - 1 ? hot[1] : s > 0.75 ? hot[4] : s > -0.1 ? hot[3] : hot[2]); } }
  }
}
