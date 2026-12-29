// THE PICTURE BEHIND A HERO on their page: MINIMALIST (user, 2026-12-26, after two busier rounds: 'how about we make a minimalist, and
// also reduce the size for the banner'). Every hero = one colour family, one big disc behind them, ONE flat dark shape far away (their
// story), plain ground. Seven flat colours, no texture, no props, no dither. NO CROSSES (user). 98 x 75 art px, shown 4x.
//   node scripts/art/hero-backs/make.mjs [outDir]   ->  src/assets/scenes/<hero>.png
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const W = 98, H = 75, CX = 49;

// `sky` from top to bottom, `disc` [x, y, r], `far` = the shape's colour, `ground` = [edge, field, the lighter pool under the hero].
// shape(set, box): draws the far shape; everything it draws stands on the ground (row `floor`).
const BACKS = {
  mage: { // the academy that expelled her: one light still on (gold moon: a purple one was exactly her hat's colour, the hat vanished)
    sky: [0x231c3f, 0x2b234c, 0x342a59], disc: [CX, 33, 25], disc1: 0xb8935a, disc2: 0x9f7d50, far: 0x1c1735, ground: [0x3d3263, 0x18132c, 0x231c3e], floor: 55,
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
  berserker: { // the war camps that threw him out: tents on the hill
    sky: [0x33200f, 0x402814, 0x4e321a], disc: [CX, 33, 25], disc1: 0x8a5a2c, disc2: 0x764b26, far: 0x231509, ground: [0x5e3d1f, 0x1d1208, 0x302010], floor: 55,
    shape(set, box) {
      box(0, 97, 48);
      for (const [x, top, h, lean] of [[13, 22, 27, 0.62], [31, 34, 15, 0.7], [86, 26, 23, 0.6], [69, 35, 14, 0.7]]) {
        for (let j = 0; j < h; j++) { const w = Math.round(j * lean + Math.sin((j / h) * 3.1) * -1.5); box(x - w, x + w, top + j, top + j); }
        for (let j = 1; j < 6; j++) { box(x - 1 - (j >> 1), x - 1 - (j >> 1), top - j, top - j); box(x + 1 + (j >> 1), x + 1 + (j >> 1), top - j, top - j); } // the poles crossing on top
      }
    },
  },
  rogue: { // the lord's town at night, one window lit
    sky: [0x141d33, 0x1a2640, 0x21304e], disc: [CX, 33, 25], disc1: 0x4a6388, disc2: 0x3d5375, far: 0x0f1626, ground: [0x2e4264, 0x0d1320, 0x172034], floor: 55,
    shape(set, box) {
      box(0, 97, 47);
      for (const [x, r, top] of [[8, 11, 25], [27, 8, 36], [72, 8, 33], [90, 11, 22]]) { box(x - r + 1, x + r - 1, top + r); for (let j = 0; j <= r; j++) box(x - j, x + j, top + j, top + j); }
      box(13, 16, 21, 34); box(12, 17, 20, 20); box(82, 85, 18, 32); box(81, 86, 17, 17); // chimneys
      for (let y = 32; y < 37; y++) for (let x = 87; x < 92; x++) if (x !== 89 && y !== 34) set(x, y, 0xe0b058);
    },
  },
  archer: { // the forest round the tower, seen from its edge
    sky: [0x16291f, 0x1c3427, 0x244030], disc: [CX, 33, 25], disc1: 0x5c8260, disc2: 0x4c6e53, far: 0x0f1e17, ground: [0x35573f, 0x0c1812, 0x162a1e], floor: 55,
    shape(set, box) {
      box(0, 97, 48);
      for (const [x, top, r] of [[3, 20, 9], [16, 9, 11], [28, 28, 7], [70, 30, 7], [80, 14, 11], [94, 23, 9]]) {
        const h = 50 - top; for (let j = 0; j < h; j++) { const tier = 7, w = Math.max(0, Math.round((j / h) * r * 0.72 + ((j % tier) / tier) * r * 0.36)); box(x - w, x + w, top + j, top + j); }
      }
    },
  },
  samurai: { // the hill where he buried his master, under a red sky
    sky: [0x27191e, 0x311f24, 0x3c262b], disc: [CX, 33, 25], disc1: 0xa63a34, disc2: 0x8c312e, far: 0x1b1014, ground: [0x5a2e2e, 0x170d10, 0x291a1c], floor: 55,
    shape(set, box) {
      for (let x = 0; x < 98; x++) box(x, x, Math.round(41 + 7 * Math.sin((x / 97) * Math.PI))); // the ground dips in the middle
      // a bare old tree on the left, its branches bent by the wind
      const limb = (pts, w) => pts.slice(1).forEach(([x1, y1], i) => { const [x0, y0] = pts[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n); box(x, x + w - 1, y, y); } });
      limb([[9, 44], [10, 36], [8, 28], [11, 20]], 3); limb([[11, 21], [16, 15], [24, 13], [29, 9]], 2); limb([[9, 29], [4, 23], [3, 16]], 2); limb([[18, 15], [22, 19], [27, 19]], 1); limb([[11, 20], [10, 13], [13, 8]], 1); limb([[3, 17], [0, 12]], 1); limb([[24, 13], [26, 5]], 1);
      // the grave: a tall stone, a small one beside it
      box(82, 88, 26); box(83, 87, 24, 25); box(80, 90, 39); box(92, 95, 34); box(93, 94, 33);
    },
  },
  cleric: { // the chapel of the dawn, the last candle in its window
    sky: [0x2a2c40, 0x3a3848, 0x4e4650], disc: [CX, 33, 25], disc1: 0xa88a5c, disc2: 0x90754f, far: 0x1e1f2e, ground: [0x6a5a50, 0x191a26, 0x2b2a34], floor: 55,
    shape(set, box) {
      box(0, 97, 48);
      box(8, 22, 27); for (let j = 0; j < 20; j++) { const w = Math.round((j * 8) / 20); box(15 - w, 15 + w, 8 + j, 8 + j); } box(15, 15, 4, 8); box(14, 16, 3, 5); // the bell tower, a small round sun on top
      box(0, 8, 36); // the low nave beside it
      for (let y = 30; y < 37; y++) for (let x = 14; x < 17; x++) if (y > 30 || x === 15) set(x, y, 0xf0c468);
      for (const [x, top, r] of [[74, 34, 3], [83, 24, 4], [92, 30, 4]]) for (let y = top; y < 50; y++) { const t = (y - top) / (50 - top), w = Math.round(r * Math.sin(Math.min(1, t * 1.5 + 0.12) * 1.57)); box(x - w, x + w, y, y); } // cypress trees
    },
  },
  necromancer: { // the village graveyard on its hill
    sky: [0x1c2620, 0x243128, 0x2d3d30], disc: [CX, 33, 25], disc1: 0x7a8f56, disc2: 0x677a4b, far: 0x131b16, ground: [0x445a3c, 0x101712, 0x1e2a20], floor: 55,
    shape(set, box) {
      for (let x = 0; x < 98; x++) box(x, x, Math.round(39 + 8 * Math.sin((x / 97) * Math.PI)));
      const stone = (x, r, top) => { box(x - r, x + r, top + 2, 46); box(x - r + 1, x + r - 1, top + 1, top + 1); box(x - r + 2, x + r - 2, top, top); };
      stone(5, 4, 29); stone(28, 3, 37); stone(71, 3, 37); stone(94, 3, 31);
      // a bare, crooked tree among the stones
      [[17, 44], [17, 34], [15, 27], [17, 20], [16, 13], [18, 8]].forEach(([x, y], i, a) => { if (!i) return; const [px, py] = a[i - 1]; for (let k = 0; k <= py - y; k++) { const q = Math.round(px + ((x - px) * k) / (py - y)); box(q, q + (i < 3 ? 2 : 1), py - k, py - k); } });
      for (const [x, y, dx, n] of [[15, 27, -1, 9], [17, 22, 1, 10], [16, 16, -1, 7], [18, 13, 1, 6]]) for (let k = 0; k < n; k++) box(x + dx * k, x + dx * k, y - Math.floor(k * 0.7), y - Math.floor(k * 0.7) + (k < 3 ? 1 : 0));
      box(77, 89, 25, 44); for (let j = 0; j < 7; j++) box(83 - j, 83 + j, 18 + j, 18 + j); // the crypt
      for (let y = 31; y < 41; y++) for (let x = 81; x < 86; x++) if (y > 31 || (x > 81 && x < 85)) set(x, y, 0x86a852);
    },
  },
  warden: { // the deep cells: barred doors and the chains he still carries
    sky: [0x1c2630, 0x23303c, 0x2b3a47], disc: [CX, 33, 25], disc1: 0x587080, disc2: 0x4a606f, far: 0x121a22, ground: [0x3d5160, 0x0f161d, 0x1b2630], floor: 55,
    shape(set, box) {
      box(0, 97, 49);
      for (const x0 of [0, 78]) { // two cell gates, arched
        box(x0, x0 + 19, 12, 49);
        for (let y = 16; y < 49; y++) for (let x = 3; x < 17; x++) { const d = Math.hypot(x + 0.5 - 10, Math.min(0, y - 23)); if (d < 7 && (x - 3) % 4 !== 3 && y !== 30 && y !== 31) set(x0 + x, y, 0x2b3a47); }
      }
      const links = (x, end) => { for (let y = 0; y < end; y++) { const k = y % 5; if (k === 0 || k === 3) box(x, x + 1, y, y); else if (k < 3) { box(x - 1, x - 1, y, y); box(x + 2, x + 2, y, y); } else box(x, x + 1, y, y); } };
      links(26, 23); links(70, 13);
      box(23, 30, 23, 24); box(23, 24, 25, 29); box(29, 30, 25, 29); // an open shackle
    },
  },
  alchemist: { // his crooked workshop, smoking again
    sky: [0x142a2c, 0x1a3537, 0x224244], disc: [CX, 33, 25], disc1: 0x4f8a7c, disc2: 0x42756b, far: 0x0e1d1f, ground: [0x2f5a58, 0x0b1718, 0x15292a], floor: 55,
    shape(set, box) {
      box(0, 97, 48);
      for (let j = 0; j < 14; j++) box(15 - j + Math.round((14 - j) / 4), 15 + Math.round(j * 0.8) + Math.round((14 - j) / 4), 19 + j, 19 + j); box(5, 23, 33); // a house with a bent roof
      box(6, 9, 15, 30); box(5, 10, 14, 14);
      for (const [x, y, r] of [[9, 9, 3], [14, 5, 4], [21, 2, 5]]) for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); box(x - w, x + w, y + j, y + j); }
      for (let y = 36; y < 41; y++) for (let x = 17; x < 21; x++) set(x, y, 0xb8d468);
      // the great round flask on its stand, bubbling
      for (let j = -9; j <= 9; j++) { const w = Math.round(Math.sqrt(90 - j * j)); box(84 - w, 84 + w, 34 + j, 34 + j); } box(81, 87, 14, 27); box(79, 89, 12, 13); box(74, 94, 43);
      for (let j = 1; j <= 7; j++) { const w = Math.round(Math.sqrt(56 - j * j)); for (let x = 84 - w; x <= 84 + w; x++) set(x, 34 + j, 0x5c9a50); }
      for (const [x, y] of [[82, 31], [86, 28], [84, 23], [83, 8], [86, 4]]) set(x, y, 0x86c068);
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
