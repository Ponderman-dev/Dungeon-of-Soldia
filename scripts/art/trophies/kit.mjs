// Small pixel tools for the ACHIEVEMENTS drawings: grids of colours (numbers, null = empty), pictures of the game's characters, PNG writing.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { artPixels, partArt } from '../../../src/systems/pixelArt.js';

export const ROOT = new URL('../../../', import.meta.url).pathname;
export const read = (f) => JSON.parse(fs.readFileSync(ROOT + f, 'utf8'));
export const blank = (w, h) => Array.from({ length: h }, () => Array(w).fill(null));
export const put = (g, src, x, y) => { src.forEach((r, j) => r.forEach((c, i) => { if (c !== null && g[y + j] && x + i >= 0 && x + i < g[0].length) g[y + j][x + i] = c; })); return g; };
export const crop = (g, x, y, w, h) => Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => (g[y + j] && g[y + j][x + i] !== undefined ? g[y + j][x + i] : null)));
export function trim(g) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  g.forEach((r, y) => r.forEach((c, x) => { if (c !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  return crop(g, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
// Typed rows + a letter palette -> grid. '.' or ' ' = empty.
export const typed = (pal, rows) => { const w = Math.max(...rows.map((r) => r.length)); return rows.map((r) => [...r.padEnd(w, '.')].map((ch) => { if (ch === '.' || ch === ' ') return null; if (pal[ch] === undefined) throw new Error('no colour ' + ch); return pal[ch]; })); };
// Half typed, the other half mirrored (odd = the last column is the middle one, not doubled).
export const mirror = (rows, odd = false) => rows.map((r) => r + [...r].reverse().join('').slice(odd ? 1 : 0));

// A character standing still, all parts (or only `names`), on one grid. Feet = the bottom row, ox = the column of x 0.
export function figure(parts, names = null) {
  const W = 200, H = 200, g = blank(W, H);
  for (const [n, p] of Object.entries(parts)) { if (names && !names.includes(n)) continue; const a = artPixels(partArt(p)); put(g, a, Math.round(W / 2 + p.x - a[0].length / 2), Math.round(H - 40 + p.y - a.length / 2)); }
  return g;
}
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(g, scale = 1, bg = null) {
  const h = g.length * scale, w = g[0].length * scale, raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = g[Math.floor(y / scale)][Math.floor(x / scale)]; if (c === null) c = bg; if (c === null) continue; const o = y * (w * 4 + 1) + 1 + x * 4; raw[o] = c >> 16; raw[o + 1] = (c >> 8) & 255; raw[o + 2] = c & 255; raw[o + 3] = 255; }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
// Many grids on one sheet, `cols` per row.
export function sheet(list, cols, cw, ch) { const g = blank(cols * cw, Math.ceil(list.length / cols) * ch); list.forEach((s, i) => put(g, s, (i % cols) * cw + Math.floor((cw - s[0].length) / 2), Math.floor(i / cols) * ch + Math.floor((ch - s.length) / 2))); return g; }
