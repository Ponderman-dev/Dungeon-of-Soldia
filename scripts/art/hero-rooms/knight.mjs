// KNIGHT: the gate he sealed. The dungeon's own arch with the portcullis down, his shield chained over it, eyes behind the bars.
import { Room, W, WALL, shade } from './kit.mjs';
const I = 0x4a4744, IL = 0x77716a, ID = 0x2f2c2a;
const SHIELD = [
  'eLLLLLLLLLLLLe', 'LrrrrrrrrrrrrM', 'LrRRRrggrrrrrM', 'LrRRrrggrrrrrM', 'LrRrrrggrrrrqM', 'LrgggggggggggM', 'LrgyyyyyyyyggM', 'LrrrrrggrrrrqM',
  'LrrrrrggrrrrqM', 'MrrrrrggrrrqqM', '.MrrrrggrrrqM.', '.MrrrrggrrqqM.', '..MrrrggrqqM..', '...MrrggqqM...', '....MrggqM....', '.....MMMM.....'];
const SP = { e: 0x6f6a66, L: 0x9a948c, M: 0x5c5853, r: 0x7a2e2c, R: 0x964240, q: 0x5a2224, g: 0x8a6c34, y: 0xb08e4a };
const BANNER = [
  'nNNNNNNNNNNNn', '.rRrrrrrrrrq.', '.rRrrrrrrrrq.', '.rRrrrgrrrrq.', '.rRrrgygrrrq.', '.rRrgyyygrrq.', '.rRgyygyygrq.', '.rRrgyyygrrq.', '.rRrrgygrrrq.', '.rRrrrgrrrrq.', '.rRrrrgrrrrq.',
  '.rRrrrgrrrrq.', '.rRrrrrrrrqq.', '.rRrrrrrrrq..', '.rrrrrrrrrq..', '.rRrrqrrrrqq.', '.rRrqq.rrrrq.', '.rrrq..rrrrq.', '.rrq....rrq..', '.rq.....rrq..', '..q......q...'];
const BP = { n: 0x4a3324, N: 0x6b4a30, r: 0x6e2a2a, R: 0x86403c, q: 0x4e2022, g: 0x7c6230, y: 0xa08040 };
const SWORD = ['..g..', '..w..', '..w..', 'gyyyg', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.lsd.', '.dsd.'];
const WP = { g: 0x7c6230, y: 0xa08040, w: 0x4e3626, l: 0xa09c9a, s: 0x807c7c, d: 0x56535a };
const HELM = ['...qrq....', '..rRrrq...', '..lLLLsd..', '.lLLLLssd.', '.lLLLsssd.', '.lkkLkksd.', '.lLksLksd.', '.slskskdd.', '..sskskd..', '..dsdsd...'];
const HP = { q: 0x5a2224, r: 0x7a2e2c, R: 0x964240, l: 0x8d8986, L: 0xa39f9b, s: 0x74706f, d: 0x504d50, k: 0x262322 };

export default function knight(file) {
  const r = new Room({ seed: 5120 }), cx = W / 2;
  const { half, open, arch } = r.arch(cx);
  const top = (x) => Math.ceil(-open - arch * Math.sqrt(Math.max(0, 1 - ((x + 0.5) / half) ** 2)));
  for (const [x, y] of [[-9, -34], [6, -39], [9, -14]]) for (const d of [0, 3]) { r.set(cx + x + d, WALL + y, 0xd8402a, true); } // the ones still waiting
  // the portcullis: bars with a lit edge, cross bars riveted on them, points over the threshold
  for (let x = -half + 2; x < half - 1; x += 5) for (let y = top(x); y < -2; y++) { r.set(cx + x, WALL + y, y > -5 ? IL : I); if (y < -5) r.set(cx + x + 1, WALL + y, ID); }
  for (const y of [-41, -33, -25, -17, -9]) for (let x = -half; x < half; x++) { if (top(x) > y) continue; const bar = (x + half - 2) % 5 === 0; r.set(cx + x, WALL + y, bar ? IL : I); r.set(cx + x, WALL + y + 1, ID); }
  // his shield, held on the bars by two chains
  const link = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, i % 3 === 2 ? 0x3c3936 : i % 3 ? 0x8a847b : 0x67625c); };
  link(cx - 15, WALL - 36, cx - 6, WALL - 27); link(cx + 14, WALL - 36, cx + 5, WALL - 27); link(cx - 15, WALL - 6, cx - 4, WALL - 14); link(cx + 14, WALL - 6, cx + 3, WALL - 14);
  r.sprite(SHIELD, SP, cx, WALL - 12, { shadow: false });
  for (const [x, y] of [[-3, -25], [-2, -24], [-1, -23], [3, -18], [4, -17]]) r.set(cx + x, WALL + y, 0x4e2022); // the cuts it took
  r.sprite(BANNER, BP, 20, 48, { shadow: false }); r.sprite(BANNER, BP, 78, 48, { shadow: false, flip: true });
  r.torch(7, 37); r.torch(91, 37);
  r.prop('weaponRack', 14, WALL + 10); r.prop('barrel', 88, WALL + 8); r.prop('crate', 77, WALL + 5);
  r.sprite(SWORD, WP, 31, WALL + 11); r.sprite(SWORD, WP, 66, WALL + 15);
  r.sprite(HELM, HP, 90, 119); r.sprite(SWORD, WP, 6, 116);
  r.save(file);
}
