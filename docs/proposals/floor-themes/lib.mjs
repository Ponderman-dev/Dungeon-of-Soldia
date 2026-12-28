// Shared helpers for the floor theme samples: the real floor / door / torch / character art put into one picture, and a small PNG writer (no libraries).
import fs from 'node:fs';
import zlib from 'node:zlib';
import { partArt, artPixels, artSize } from '../../../src/systems/pixelArt.js';
import { doorArtLayers } from '../../../src/systems/doorArt.js';
import { torchLayers } from '../../../src/systems/torchArt.js';
export const json = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}.json`, import.meta.url), 'utf8'));
export const W = 130, H = 282, WALL = 67;
export const art = json('floorArt');
export { shade, mix, floorArtPixels } from '../../../src/systems/floorArt.js';
import { mix, shade } from '../../../src/systems/floorArt.js';

export function seeded(a) {
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function canvas(pixels = new Uint32Array(W * H), seed = 1) {
  const rnd = seeded(seed);
  const C = {
    px: pixels, rnd,
    int: (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick: (l) => l[Math.floor(rnd() * l.length)],
    in: (x, y) => x >= 0 && y >= 0 && x < W && y < H,
    get: (x, y) => (C.in(x, y) ? pixels[y * W + x] : 0),
    set(x, y, c, a = 1) { x = Math.round(x); y = Math.round(y); if (C.in(x, y)) pixels[y * W + x] = a >= 1 ? c : mix(pixels[y * W + x], c, a); },
    lit(x, y, d) { x = Math.round(x); y = Math.round(y); if (C.in(x, y)) C.set(x, y, shade(C.get(x, y), d)); },
    // hand-typed sprite: rows of letters, '.' = empty. shadow = a soft 1-pixel shadow on the floor under it.
    stamp(rows, x0, y0, pal, { flip = false, shadow = 14 } = {}) {
      const w = Math.max(...rows.map((r) => r.length)), at = (x, y) => (rows[y] || '')[flip ? w - 1 - x : x] || '.';
      for (let y = 0; y < rows.length; y++) for (let x = 0; x < w; x++) {
        const ch = at(x, y); if (ch === '.' || ch === ' ') continue;
        if (pal[ch] === undefined) throw new Error('no colour ' + ch);
        C.set(x0 + x, y0 + y, pal[ch]);
        if (shadow && '. '.includes(at(x, y + 1))) C.lit(x0 + x, y0 + y + 1, -shadow);
      }
    },
    glow(cx, cy, r, c, a, steps = 4, sq = 1.15) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y * sq) / r; if (d < 1) C.set(cx + x, cy + y, c, (a * (Math.floor((1 - d) * steps) + 1)) / steps); } },
    layer(L, x, y, flip = false) { for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) { const c = L.pixels[j * L.w + i]; if (c >= 0) C.set(flip ? x - 1 - (i - L.ax) : x + i - L.ax, y + j - L.ay, c, L.alpha ? L.alpha[j * L.w + i] : 1); } },
  };
  return C;
}
export function door(C, colors = {}) {
  const L = doorArtLayers({ ...art.door, art: { ...art.door.art, colors: { ...art.door.art.colors, ...colors } } }, false);
  C.layer(L.frame, 65, WALL); C.layer(L.hole, 65, WALL); C.layer(L.leaf, 65 - L.size.halfW, WALL); C.layer(L.leaf, 65 + L.size.halfW, WALL, true);
}
export function torches(C, colors = {}, xs = art.torchPillars, dy = 0) {
  const L = torchLayers({ ...art.torch, colors: { ...art.torch.colors, ...colors } });
  xs.forEach((x, i) => { const y = WALL - 33 + dy; C.layer(L.glow, x, y); C.layer(L.holder, x, y); C.layer(L.flames[i % 3], x, y); });
}
export function actor(C, def, x, y) { // (x, y) = its feet
  let low = -1e9; const cells = [];
  for (const p of Object.values(def.parts)) { const a = partArt(p), { w, h } = artSize(a); artPixels(a).forEach((r, j) => r.forEach((c, i) => { if (c !== null) { const X = Math.round(p.x - w / 2) + i, Y = Math.round(p.y - h / 2) + j; cells.push([X, Y, c]); low = Math.max(low, Y); } })); }
  for (let i = -7; i <= 7; i++) for (let j = -2; j <= 2; j++) if (Math.hypot(i / 7, j / 2) < 1) C.lit(x + i, y + j, -14);
  for (const [X, Y, c] of cells) C.set(x + X, y + Y - low, Number(c));
}
export function squad(C, foes) {
  const heroes = json('heroes'), en = json('enemies'), list = Array.isArray(en) ? en : Object.entries(en.enemies || en).map(([id, v]) => ({ id, ...v }));
  foes.forEach(([id, x, y]) => { const d = list.find((e) => e.id === id); if (!d) throw new Error(id); actor(C, d, x, y); });
  [['knight', 65, 176], ['mage', 42, 198], ['archer', 88, 198]].forEach(([id, x, y]) => actor(C, heroes.find((h) => h.id === id), x, y));
}
export function png(C, file, z = 3) {
  const w = W * z, h = H * z, raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = C.px[Math.floor(y / z) * W + Math.floor(x / z)], o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = c >> 16; raw[o + 1] = c >> 8; raw[o + 2] = c; }
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
