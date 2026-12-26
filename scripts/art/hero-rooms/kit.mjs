// HERO ROOMS: the picture behind a hero on their page, made from the GAME'S OWN dungeon (user, 2026-12-26: the painted scenes
// felt like an 'entirely different game'). The wall, pillars and floor come from systems/floorArt.js, the arch from doorArt.js,
// the torches from torchArt.js, camp props through campArt.propLayer; only the story pieces are new, in the same muted colours.
// 98 x 124 art pixels, shown 4x (= the squad screen's close-up pixel). The wall meets the floor at row WALL.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { floorArtPixels, mix, shade } from '../../../src/systems/floorArt.js';
import { doorArtLayers } from '../../../src/systems/doorArt.js';
import { torchLayers } from '../../../src/systems/torchArt.js';
import { propLayer } from '../../../src/systems/campArt.js';

const data = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}.json`, import.meta.url)));
export const floorArt = data('floorArt'), camp = data('camp');
export const W = 98, H = 124, WALL = 72;
export { shade, mix };
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Room {
  constructor({ seed, tint = '0x1d1730', pillars = [2, 86], moss = 5 }) {
    const D = floorArt.decor;
    const art = { ...floorArt, pillars: { ...floorArt.pillars, x: pillars }, torchPillars: pillars.map((x) => x + 5), decor: { ...D, props: null, mossPatches: moss, puddles: 1, bones: 0, skulls: 0, rubble: 4 } };
    this.px = Float64Array.from(floorArtPixels(art, { width: W, height: H, wallH: WALL, tint, seed }).pixels);
    this.glows = []; this.bright = new Map(); this.rnd = random(seed + 9);
  }
  get(x, y) { return this.px[y * W + x]; }
  // glow = this pixel shines: the room's darkness leaves it alone.
  set(x, y, c, glow = false) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; this.px[y * W + x] = c; if (glow) this.bright.set(y * W + x, c); else this.bright.delete(y * W + x); }
  layer(L, x, y, glow = false) { for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) { const c = L.pixels[j * L.w + i]; if (c >= 0) this.set(x + i - L.ax, y + j - L.ay, c, glow); } }
  // Letters -> colours, '.' = empty; bottom centre at (x, y). shines = letters that glow. A soft shadow falls under it on the floor.
  sprite(rows, pal, x, y, { shines = '', flip = false, shadow = true } = {}) {
    const w = rows[0].length, x0 = x - Math.floor(w / 2), y0 = y - rows.length;
    if (shadow) this.shadow(x, y, w / 2 + 1);
    rows.forEach((r, j) => { if (r.length !== w) throw new Error(`row ${j} is ${r.length}, not ${w}: ${r}`); [...r].forEach((ch, i) => { if (ch === '.') return; if (pal[ch] === undefined) throw new Error('no colour ' + ch); this.set(x0 + (flip ? w - 1 - i : i), y0 + j, pal[ch], shines.includes(ch)); }); });
  }
  prop(name, x, y, flip = false) { const d = camp.props[name]; this.shadow(x, y, d.rows[0].length / 2); this.layer(propLayer(d, flip, { noOutline: true, style: camp.propLook.style }), x, y); }
  shadow(x, y, r) { for (let j = -1; j <= 1; j++) for (let i = -Math.ceil(r); i <= r; i++) { const X = Math.round(x + i), Y = y + j; if (X < 0 || X >= W || Y < WALL || Y >= H || (i / r) ** 2 + (j / 1.6) ** 2 > 1) continue; this.px[Y * W + X] = shade(this.get(X, Y), -14); } }
  arch(x = W / 2) { const L = doorArtLayers(floorArt.door, true); this.layer(L.hole, x, WALL); this.layer(L.frame, x, WALL); return { half: 15, open: 37, arch: 11 }; }
  torch(x, y) { const T = torchLayers(floorArt.torch); this.layer(T.holder, x, y); this.layer(T.flames[0], x, y, true); this.light(x, y - 3, 34, 0xff9a40, 0.16); }
  light(x, y, r, color, a) { this.glows.push({ x, y, r, color, a }); }
  // The dungeon's dark: `ambient` far from any light, in solid rings like the camp's (no dither, no smooth fade).
  finish(ambient = 0.74, steps = 6) {
    const out = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (this.bright.has(i)) { out[i] = this.bright.get(i); continue; }
      let c = this.px[i], best = 0;
      for (const g of this.glows) { const b = Math.ceil(Math.max(0, 1 - Math.hypot(x - g.x, (y - g.y) * 1.1) / g.r) * steps) / steps; if (b) c = mix(c, g.color, g.a * b); best = Math.max(best, b); }
      out[i] = mix(0, c, ambient + (1 - ambient) * best);
    }
    return out;
  }
  save(file, ambient) {
    const p = this.finish(ambient), raw = Buffer.alloc((W * 3 + 1) * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) raw.writeUIntBE(p[y * W + x], y * (W * 3 + 1) + 1 + x * 3, 3);
    const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b) >>> 0, b.length + 4); return o; };
    const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
    fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
  }
}
