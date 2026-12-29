// THE ROAD AFTER THE KRAKEN (no Phaser): the pictures of the empty floors (one straight stone road over the nothing) and of the
// castle gate at its end. Data: floorThemes.json `road`. entities/roadFloor.js puts them on the screen and moves the living bits.
//   roadLayers(D, layout, size) -> { back, front, lamps, jellies, motes }   back = the mist (wider than the screen: it sways), front = everything that stands still
//   gateLayers(D, size)         -> { floor, frame, leaf, hall, braziers }   frame = the wall round the opening, drawn over the two leaves
//   roadPixels(D, look, size)   -> one flat picture ({ width, height, pixels }) like the other themes
import { mix, shade } from './floorArt.js';

const num = Number, clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const paletteOf = (p) => Object.fromEntries(Object.entries(p).map(([k, c]) => [k, num(c)]));

// Smooth random numbers over the plane, and one random number per pair of whole numbers.
const lattice = (seed) => (i, j) => { let t = (i * 374761393 + j * 668265263 + seed * 144269) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const field = (cell, seed) => {
  const h = lattice(seed);
  return (x, y) => { const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
};
const hash = lattice(9);

// A see-through picture (-1 = nothing there) with its own seeded random.
function layer(w, h, seed = 1) {
  const pixels = new Int32Array(w * h).fill(-1);
  const rnd = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const C = {
    w, h, pixels, rnd, int: (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)),
    set(x, y, c, alpha = 1) { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (alpha >= 1) pixels[i] = c; else if (pixels[i] >= 0) pixels[i] = mix(pixels[i], c, alpha); },
    lit(x, y, d) { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (pixels[i] >= 0) pixels[i] = shade(pixels[i], d); },
    stamp(rows, x0, y0, pal, shadow = 10) {
      rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; C.set(x0 + x, y0 + y, pal[ch]); if (shadow && ((rows[y + 1] || '')[x] || '.') === '.') C.lit(x0 + x, y0 + y + 1, -shadow); }));
    },
  };
  return C;
}
const statue = (D, C, P, who, x, y, broken) => { // on its foot; broken = only the legs are left
  const all = D.sprites[who], cut = broken ? all.length - 7 : 0;
  const rows = all.slice(cut).map((r, j) => [...r].map((ch, i) => (broken && j < 3 && hash(i + x, 9) * 4 > j + 0.6 ? '.' : ch)).join(''));
  C.stamp(D.sprites.foot, x, y, P); C.stamp(rows, x + 1, y - rows.length + 1, P, 0);
};

export function roadLayers(D, layout, { width: W, height: H }) {
  const T = D.floors[layout], N = D.floors[layout + 1] || T, P = paletteOf(D.palette), up = (D.floors.length - 1 - layout) * H; // y + up = the place on the whole road
  const wall = field(9, 4), big = field(19, 6), soft = field(9, 9), film = field(15, 13), slabs = D.slabs.map(num), cliffs = D.cliffs.map(num);
  const at = (k, y) => T[k] + (N[k] - T[k]) * (1 - y / H); // this floor's value at the bottom, the next floor's at the top: nothing jumps in the slide
  // the mist far below, wider than the screen
  const M = D.mist, back = layer(W + M.sway * 2, H), gap = num(M.gap), thin = M.thin.map(num), thick = M.thick.map(num);
  for (let y = 0; y < H; y++) {
    const g = y + up, light = at('light', y), a = mix(thin[0], thin[1], light), b = mix(thick[0], thick[1], light);
    for (let x = 0; x < back.w; x++) { const m = big(x - M.sway, g * 1.7) + (soft(x - M.sway, g * 2) - 0.5) * 0.3; back.pixels[y * back.w + x] = m > 0.68 ? b : m > 0.52 ? a : gap; }
  }
  const C = layer(W, H, T.seed), mid = W / 2;
  for (let y = 0; y < H; y++) {
    const g = y + up, water = at('water', y), cliff = at('cliff', y);
    if (water > 0) for (let x = 0; x < W; x++) { // the last black water, with a wet edge where it ends
      const d = water * 1.25 - big(x * 1.2 + 200, g) * 0.8 - soft(x, g) * 0.2; if (d <= 0) continue;
      C.set(x, y, d < 0.03 ? 0x1c3848 : d < 0.06 ? 0x102330 : big(x, g * 1.7) + (soft(x, g * 2) - 0.5) * 0.3 > 0.62 ? 0x0c1a26 : 0x081019);
    }
    if (cliff >= 1) for (let x = 0; x < W; x++) { // the cliffs of the abyss stand back
      const side = x < mid ? 0 : 1, e = side ? W - 1 - x : x; if (e > cliff + 8) continue;
      const edge = cliff + (wall(side * 60 + 5, g * 0.6) - 0.5) * 15; if (e > edge) continue;
      const c = cliffs[Math.floor(hash(Math.floor(e / 4 + (wall(x, g * 0.3) - 0.5) * 3), 31 + side) * 4)];
      C.set(x, y, e > edge - 1.4 ? 0x33475a : e > edge - 3 ? shade(c, 8) : c);
    }
  }
  for (let q = 0; q < 90; q++) { const x = C.int(0, W - 9), y = C.int(2, H - 2), n = C.int(3, 8); if (at('water', y) > 0.75) for (let i = 0; i < n; i++) C.set(x + i, y, 0x1f3d50, 0.7); }
  // the road
  const bay = (y) => {
    if (T.flare && y < T.flare) return y < T.flare - 22 ? 26 : y < T.flare - 11 ? 18 : 9; // three broad steps out to the terrace of the gate
    for (const [a, b] of T.bays || []) if (y >= a && y < b) return 15 - Math.max(0, 5 - (y - a), 5 - (b - 1 - y));
    return 0;
  };
  for (let y = 0; y < H; y++) {
    const g = y + up, r = Math.floor(g / 11), v = g % 11, more = bay(y), worn = at('worn', y), holes = at('holes', y), dark = at('dark', y), water = at('water', y);
    const l = D.half + more - (more ? 0 : Math.floor(hash(r, 41) * worn * 7)), rr = D.half + more - (more ? 0 : Math.floor(hash(r, 42) * worn * 7));
    for (let x = mid - l; x <= mid + rr; x++) {
      const u = x + (r % 2) * 7, i = Math.floor(u / 14), f = u % 14; if (!more && Math.abs(x - mid) > 13 && hash(i * 5, r + 7) < holes) continue;
      let c = slabs[Math.floor(hash(i, r + 3) * 4)];
      if (f < 1 || v === 0) c = 0x262834; else if (v === 1) c = shade(c, 6); else if (v === 10) c = shade(c, -6); else if (hash(x, g) > 0.97) c = shade(c, 7);
      if (x < mid - l + 1) c = 0x6a6d7e; else if (x > mid + rr - 1) c = 0x2a2c38;
      C.set(x, y, mix(c, 0x0a0d17, 0.14 + dark));
      if (water > 0.4) { const d = film(x, g) - (1.42 - water * 0.84); if (d > 0) C.set(x, y, d < 0.035 ? 0x3c6474 : 0x0d1f2c, d < 0.035 ? 0.7 : 0.8); }
    }
  }
  for (let q = 0; q < 9; q++) { let x = C.int(44, 86), y = C.int(6, H - 14); for (let k = C.int(4, 10); k > 0; k--) { C.lit(x, y, -13); x += C.rnd() < 0.5 ? 1 : -1; if (C.rnd() < 0.6) y++; } }
  // what stands on it; lamps, fire bowls and jellyfish get their moving part on the screen
  const lamps = [], jellies = [];
  for (const [name, x0, y, broken] of T.things) {
    const x = x0 === 'L' ? mid - D.half + 1 : x0 === 'R' ? mid + D.half - 6 : x0;
    if (name === 'jelly') { jellies.push([x, y]); continue; }
    if (['knight', 'mage', 'archer', 'rogue'].includes(name)) { statue(D, C, P, name, x, y, broken === 'broken'); continue; }
    if (name === 'lamp' || name === 'brazier') lamps.push([name, x, y]);
    C.stamp(D.sprites[name], x, y, P);
  }
  const motes = Array.from({ length: T.motes }, () => [C.int(2, W - 3), C.int(8, H - 8)]);
  return { back, front: { w: W, h: H, pixels: C.pixels }, lamps, jellies, motes };
}

// THE GATE: one great wooden gate (user, on a normal door inside a gate: 'door on door???') between two round towers.
export function gateLayers(D, { width: W, height: H, wallH: WALL }) {
  const C = layer(W, H, 7), P = paletteOf(D.palette), G = D.gate, mid = W / 2, near = field(17, 8), stones = [0x4d5060, 0x474a59, 0x535666, 0x434654], slabs = [0x4f5264, 0x484b5c, 0x55586b, 0x434656], big = field(19, 6);
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) { const r = Math.floor((WALL - y) / 9), o = x + (r % 2) * 9, v = (WALL - y) % 9; let c = shade(stones[Math.floor(hash(Math.floor(o / 18) + 3, r + 7) * 4)], -5); if (!(o % 18) || !v) c = 0x2b2d39; else if (v === 8) c = shade(c, 7); C.set(x, y, c); }
  for (const cx of [14, 116]) { // the towers, taller than the picture
    for (let y = 0; y < WALL; y++) for (let i = -17; i <= 17; i++) { const r = Math.floor((WALL - y) / 7), u = (i + 40 + (r % 2) * 5) % 10; let c = i < -13 ? 0x5d6071 : i < -5 ? 0x6b6e80 : i < 5 ? 0x5c5f70 : i < 12 ? 0x4a4d5c : 0x393b48; if ((WALL - y) % 7 === 0 || (u === 0 && Math.abs(i) < 14)) c = shade(c, -13); C.set(cx + i, y, c); }
    for (const [y, h] of [[2, 4], [60, 7]]) for (let j = 0; j < h; j++) for (let i = -18; i <= 18; i++) C.set(cx + i, y + j, j === 0 ? 0x8b8e9c : j === h - 1 ? 0x3a3c49 : i > 8 ? 0x4b4e5c : 0x686b7b);
    for (let i = -17; i <= 17; i++) if (hash(i + cx, 3) < 0.85) C.set(cx + i, 7, 0x84652f);
  }
  // the terrace: two steps up to the gate, wide slabs, the drop on both sides
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const Y = y - WALL, step = Y < 14 && x > 33 && x < 97 ? 1 + (Y >= 7) : 0, r = Math.floor(Y / 14), o = x + (r % 2) * 11 + 4, v = Y % 14; let c = slabs[Math.floor(hash(Math.floor(o / 22), r + 5) * 4)];
    if (step) { const q = Y % 7; c = q < 4 ? 0x666979 : q === 4 ? 0x7d8090 : 0x3a3c49; if (x === 34 || x === 96) c = 0x3a3c49; if (q < 4 && (x + step * 8) % 16 === 0) c = 0x4d4f5d; } else if (!(o % 22) || !v) c = 0x262834; else if (v === 1) c = shade(c, 6); else if (v === 13) c = shade(c, -6);
    if (hash(x + 9, y) > 0.975) c = shade(c, -6);
    if (Y >= 14) { const d = Math.min(x, W - 1 - x) - Math.floor(4 + near(x < mid ? 2 : 99, y) * 7); if (d < 0) c = big(x, y * 1.7) > 0.6 ? 0x141a30 : 0x080a12; else if (d < 1) c = x < mid ? 0x747788 : 0x2a2c38; }
    C.set(x, y, c);
  }
  // his carpet begins here; his banners on the towers; two of the first heroes beside the steps
  for (let y = WALL; y < 150; y++) for (let x = 55; x < 76; x++) { const s = Math.min(x - 55, 75 - x); if ((y > 141 && hash(x, 7) * 9 > 150 - y) || (s < 1 && hash(y >> 2, x) < 0.3)) continue; C.set(x, y, shade(s === 1 ? 0xa07f42 : (y + Math.abs(x - 65)) % 16 === 0 && s > 3 ? 0x44477f : 0x343467, y < WALL + 14 && (y - WALL) % 7 > 4 ? -12 : 0)); }
  for (const x0 of [7, 109]) for (let y = 0; y < 40; y++) for (let x = 0; x < 15; x++) {
    const a = Math.abs(x - 7), cut = Math.max(0, 6 - a), v = y - 9; if (y >= 40 - cut) continue;
    let c = x % 5 === 1 ? 0x55589c : x % 5 === 4 ? 0x2a2a57 : 0x3b3b78; if (v === 5 - a && a < 6) c = 0xdcc07a; else if ((v === 6 - a && a < 6) || (a === 0 && v > 6 && v < 10)) c = 0xb8924a;
    if (y === 39 - cut || x === 0) c = 0xb8924a; if (x === 14 || y === 1) c = 0x84652f; if (y === 0) c = 0xdcc07a; C.set(x0 + x, 14 + y, c);
  }
  statue(D, C, P, 'knight', 19, 78); statue(D, C, P, 'mage', 98, 78);
  for (const [x, y] of G.braziers) C.stamp(D.sprites.brazier, x, y + 3, P, 12);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) C.set(x, y, 0x0b0b13, 0.1 + clamp((y - 200) / 82) * 0.25);
  // the opening: the wall round it lies over the leaves, so a turning leaf never shows outside the arch
  const w = G.half + 5, frame = layer(w * 2 + 1, WALL), night = (c, d = 0.1) => mix(c, 0x0b0b13, d), foot = 27;
  for (let y = 0; y < WALL; y++) for (let i = -w; i <= w; i++) {
    const a = Math.abs(i), wide = y < foot ? Math.sqrt(Math.max(0, 1 - ((foot - y) / G.arch) ** 2)) * G.half : G.half, turn = Math.atan2(foot - y, i) * 5; let c;
    if (a <= wide - 1.5) continue;
    if (a <= wide) c = night(0x2c1f1b);
    else if (a > wide + 4.5 || (wide < 1 && y < 2)) c = C.pixels[y * W + mid + i];
    else { const b = y < foot ? Math.floor(turn) : Math.floor(y / 7); c = night(a > wide + 3.5 ? 0x353744 : (y >= foot ? y % 7 === 0 : Math.abs(turn % 1) < 0.12) ? 0x3a3c49 : i < 0 ? (b % 2 ? 0x8b8e9c : 0x7f8291) : b % 2 ? 0x696c7b : 0x5f6272); }
    frame.set(i + w, y, c);
  }
  // one leaf: x 0 = the middle of the gate, its hinge is on the other side. Gold bands, the brim of his helmet, a long pull handle
  const leaf = layer(G.half + 1, WALL);
  for (let y = 0; y < WALL; y++) for (let q = 0; q <= G.half; q++) {
    let c = q < 1 ? 0x17110f : q % 6 === 0 ? 0x2c1f1b : q % 6 === 1 ? 0x6b4a36 : hash(q, y >> 2) > 0.8 ? 0x4b3429 : 0x573c2e;
    if (q > 0) for (const b of [16, 40, 58]) if (y >= b && y < b + 4) c = y === b ? 0xdcc07a : y === b + 3 ? 0x5c4526 : q % 5 === 2 && y === b + 1 ? 0xf0dca0 : 0xa07f42;
    const v = y - 24 + (q >> 1); if (q < 15 && v >= 6 && v < 9) c = [0xdcc07a, 0xb8924a, 0x6e532e][v - 6];
    if (q > 2 && q < 5 && y > 44 && y < 57) c = y === 45 || y === 56 ? 0x6e532e : q === 3 ? 0xdcc07a : 0x8f6d36;
    leaf.set(q, y, night(c));
  }
  // behind it: his carpet runs into the dark between small lamps
  const hall = layer(G.half * 2 + 1, WALL);
  for (let y = 0; y < WALL; y++) for (let i = -G.half; i <= G.half; i++) {
    const a = Math.abs(i), side = (y - 40) * 0.3; let c = 0x07080f;
    if (y > 40) c = a <= 2 + side ? mix(0x0c0c1c, a > 1 + side ? 0x8f6d36 : 0x343467, (y - 38) / 29) : mix(0x07080f, 0x33353f, (y - 40) / 34);
    for (const [lx, ly, g] of [[6, 37, 3], [10, 42, 5], [15, 49, 7]]) { const d = Math.hypot(a - lx, y - ly); if (d < g) c = mix(c, 0xd99a50, 0.1 * Math.ceil((1 - d / g) * 3)); if (a === lx && (y === ly || (y === ly + 1 && g > 3))) c = 0xf0b860; }
    hall.set(i + G.half, y, c);
  }
  return { floor: { w: W, h: H, pixels: C.pixels }, frame, leaf, hall, braziers: G.braziers.map(([x, y]) => ['brazier', x, y + 3]) };
}

export function roadPixels(D, look, size) {
  const { width: W, height: H } = size, pixels = new Uint32Array(W * H);
  const put = (lay, x0, y0) => { for (let y = 0; y < lay.h; y++) for (let x = 0; x < lay.w; x++) { const c = lay.pixels[y * lay.w + x], X = x + x0; if (c >= 0 && X >= 0 && X < W) pixels[(y + y0) * W + X] = c; } };
  if (look.gate) {
    const G = gateLayers(D, size), mid = W / 2, flip = { ...G.leaf, pixels: G.leaf.pixels.map((c, i) => G.leaf.pixels[i - (i % G.leaf.w) + G.leaf.w - 1 - (i % G.leaf.w)]) };
    put(G.floor, 0, 0); put(flip, mid - D.gate.half, 0); put(G.leaf, mid, 0); put(G.frame, mid - (G.frame.w - 1) / 2, 0);
  } else { const R = roadLayers(D, look.layout, size); put(R.back, -D.mist.sway, 0); put(R.front, 0, 0); }
  return { width: W, height: H, pixels };
}
