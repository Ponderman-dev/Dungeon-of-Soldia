// THE PICTURE BEHIND A HERO on their page: MINIMALIST (user, 2026-12-26, after two busier rounds: 'how about we make a minimalist, and
// also reduce the size for the banner'). Every hero = one colour family, one big disc behind them, ONE flat dark shape far away (their
// story), plain ground. Seven flat colours, no texture, no props, no dither. 98 x 75 art px, shown 4x.
//   node scripts/art/hero-backs/make.mjs [outDir]   ->  src/assets/scenes/<hero>.png
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const W = 98, H = 75, CX = 49;

// `sky` from top to bottom, `disc` [x, y, r], `far` = the shape's colour, `ground` = [edge, field, the lighter pool under the hero].
// shape(set, box): draws the far shape; everything it draws stands on the ground (row `floor`).
const BACKS = {
  mage: { // the academy that expelled her: one light still on
    sky: [0x231c3f, 0x2b234c, 0x342a59], disc: [CX, 33, 25], disc1: 0x54457f, disc2: 0x493b71, far: 0x1c1735, ground: [0x3d3263, 0x18132c, 0x231c3e], floor: 55,
    shape(set, box) {
      box(0, 97, 47); // the long low hall
      for (const [x, r, top, cap] of [[4, 4, 28, 11], [17, 5, 18, 14], [81, 5, 23, 13], [94, 4, 33, 10]]) { box(x - r, x + r, top); box(x - r - 1, x + r + 1, top, top + 1); for (let j = 0; j < cap; j++) { const w = Math.round((j * (r + 1)) / cap); box(x - w, x + w, top - cap + j, top - cap + j); } }
      for (let y = 24; y < 29; y++) for (let x = 16; x < 19; x++) if (y > 24 || x === 17) set(x, y, 0xe0a850);
    },
  },
  knight: { // the wall of the city he sealed, one tower broken
    sky: [0x33191f, 0x3e1f26, 0x4a272d], disc: [CX, 33, 25], disc1: 0x7a4440, disc2: 0x6a3a39, far: 0x251318, ground: [0x57302f, 0x1f1014, 0x301a1e], floor: 55,
    shape(set, box) {
      box(0, 97, 41); for (let x = 1; x < 98; x += 6) box(x, x + 2, 38);
      box(6, 20, 24); box(5, 21, 22, 25); for (const x of [5, 10, 15, 20]) box(x, x + 1, 19, 22);
      const broken = [37, 34, 33, 29, 28, 28, 30, 25, 24, 26, 26, 31, 32, 36, 39]; broken.forEach((t, i) => box(77 + i, 77 + i, t));
      for (let y = 29; y < 34; y++) set(13, y, 0x4a272d); // an arrow slit
    },
  },
};

function draw(B) {
  const p = new Uint32Array(W * H), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) p[y * W + x] = c; };
  const [dx, dy, r] = B.disc;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - dx, y + 0.5 - dy);
    set(x, y, d < r - 4 ? B.disc1 : d < r ? B.disc2 : B.sky[Math.min(2, Math.floor((y / B.floor) * 3))]);
  }
  B.shape(set, (x0, x1, y0, y1 = B.floor) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, B.far); });
  for (let y = B.floor; y < H; y++) for (let x = 0; x < W; x++) set(x, y, y === B.floor ? B.ground[0] : ((x + 0.5 - CX) / 31) ** 2 + ((y - 67) / 6) ** 2 < 1 ? B.ground[2] : B.ground[1]);
  return p;
}
function png(p) {
  const raw = Buffer.alloc((W * 3 + 1) * H), chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b) >>> 0, b.length + 4); return o; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) raw.writeUIntBE(p[y * W + x], y * (W * 3 + 1) + 1 + x * 3, 3);
  const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const out = process.argv[2] || fileURLToPath(new URL('../../../src/assets/scenes', import.meta.url));
for (const [id, B] of Object.entries(BACKS)) { fs.writeFileSync(`${out}/${id}.png`, png(draw(B))); console.log('made', id); }
