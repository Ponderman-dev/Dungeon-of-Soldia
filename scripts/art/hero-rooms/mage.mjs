// MAGE: what is left of the academy's bookcase. One end still smoulders, the other is frozen; her books and notes on the floor.
import { Room, W, WALL, shade, mix } from './kit.mjs';
const wood = 0x5a3a24, woodD = 0x3a2416, woodL = 0x74502f, back = 0x1c120c;
const BOOKS = [0x6e2f2c, 0x2f4666, 0x4a3560, 0x3f5636, 0x7a5a2c, 0x5c3a4c, 0x35555a, 0x6a5a48];
const ICE = [0x3c6280, 0x5a88a6, 0x8fb8cc, 0xc4dfe6];
const OPEN = ['..ppp..ppp..', '.pPPPppPPPp.', 'pPiiPdPiiPPp', 'pPPPPdPPPPPp', 'pPiiPdPiiiPp', 'bpPPPdPPPPpb', '.bbbbbbbbbb.'];
const PILE = ['..rrrrrrrr...', '..pppppppR...', '..rrrrrrrr...', '.uuuuuuuuuu..', '.Uppppppppu..', '.uuuuuuuuuu..', 'ggggggggggggg', 'pppppppppppGg', 'ggggggggggggg'];
const BP = { p: 0xa39a80, P: 0xbdb498, i: 0x7a7262, d: 0x7c745f, b: 0x5a3440, r: 0x6e2f2c, R: 0x8a4640, u: 0x2f4666, U: 0x46628a, g: 0x4a3560, G: 0x63497c };
const CANDLE = ['...y...', '...o...', '...c.y.', '...c.o.', '.y.C.c.', '.o.C.c.', '.c.C.C.', '.C.C.C.', 'wwCwCww'], CP = { y: 0xffd75a, o: 0xff9a30, c: 0xb8ae98, C: 0x8f866f, w: 0x6b634f };
const SHARD = ['....l....', '...lm....', '...lm..l.', '.l.lmdlm.', '.lmlmdlmd', 'lmdlmdlmd', 'dmdmmdmdd'], IP = { l: 0xa9cddb, m: 0x5a88a6, d: 0x3c6280 };
const POTION = ['..n..', '..g..', '.gGg.', 'gvVvg', 'vVvvu', '.uuu.'], PP = { n: 0x6b4a30, g: 0x6a7480, G: 0x97a2ac, v: 0x6a4a8a, V: 0x9270b4, u: 0x4a3560 };

export default function mage(file) {
  const r = new Room({ seed: 777 }), R = r.rnd, x0 = 28, x1 = 70, y0 = 13, cx = W / 2;
  const box = (x, y, c) => r.set(x, y, R() < 0.12 ? shade(c, -7) : c);
  for (let y = y0; y < WALL + 1; y++) for (let x = x0; x <= x1; x++) box(x, y, x < x0 + 3 || x > x1 - 3 ? (x === x0 || x === x1 - 2 ? woodL : x === x0 + 2 || x === x1 ? woodD : wood) : back);
  // a carved top: it rises to a point in the middle, with a worn moon in it
  for (let x = x0 - 2; x <= x1 + 2; x++) { const up = Math.max(0, Math.round(5 - Math.abs(x - cx) / 3.2)); for (let y = y0 - 3 - up; y <= y0; y++) box(x, y, y === y0 - 3 - up ? woodL : y === y0 ? woodD : wood); }
  for (const [x, y] of [[0, -5], [-1, -4], [-1, -3], [0, -2], [1, -2], [1, -5]]) r.set(cx + x, y0 + y, 0x9a8048);
  const shelves = [y0 + 12, y0 + 24, y0 + 36, y0 + 48, WALL];
  for (const s of shelves) for (let x = x0 + 3; x <= x1 - 3; x++) { box(x, s - 1, woodL); r.set(x, s, wood); if (s < WALL) r.set(x, s + 1, 0x120b08); }
  shelves.forEach((s, row) => {
    for (let x = x0 + 4; x < x1 - 5;) {
      const w = 2 + Math.floor(R() * 2.4), h = 6 + Math.floor(R() * 4), burnt = x < x0 + 14 - row * 0.5 + (row > 2 ? 5 : 0);
      if (R() < 0.13) { x += w + 1; continue; } // a gap where a book was
      let c = BOOKS[Math.floor(R() * BOOKS.length)]; if (burnt) c = mix(c, 0x1a1412, 0.62);
      const lean = R() < 0.14 ? 1 : 0, hh = burnt ? h - Math.floor(R() * 3) : h;
      for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
        const X = x + i + (lean ? Math.floor(j / 4) : 0); if (X > x1 - 4) continue;
        const band = j === 2 || j === hh - 2; r.set(X, s - 2 - j, i === 0 ? shade(c, 16) : i === w - 1 && w > 2 ? shade(c, -14) : band && !burnt ? mix(c, 0xb08e4a, 0.55) : c);
      }
      x += w + (lean ? 2 : 0);
    }
  });
  // the fire's end: charred wood, glowing edges, two small flames still on the shelves
  for (let y = y0 + 20; y < WALL; y++) for (let x = x0; x < x0 + 15; x++) { const e = 3 + (y - y0 - 20) * 0.24 + Math.sin(y * 0.9) * 1.6 - (x - x0); if (e > 0) r.set(x, y, mix(r.get(x, y), 0x14100f, e > 2 ? 0.6 : 0.35)); else if (e > -1 && R() < 0.4) r.set(x, y, R() < 0.5 ? 0xc9452a : 0x8a2e1c, true); }
  const FL = ['...r...', '..ro...', '..oo.r.', '.ooyo..', '.oyyoo.', 'ooyYyo.', 'oyYYyoo', '.oyYyo.'], FP = { r: 0xc9452a, o: 0xff9a30, y: 0xffd75a, Y: 0xfff2b0 };
  r.sprite(FL, FP, x0 + 7, shelves[3] - 1, { shines: 'royY', shadow: false }); r.sprite(FL, FP, x0 + 5, WALL - 1, { shines: 'royY', shadow: false, flip: true });
  r.light(x0 + 7, shelves[3] - 4, 26, 0xff9a40, 0.2); r.light(x0 + 5, WALL - 4, 26, 0xff9a40, 0.2);
  // the ice's end: frost over the wood and books, icicles from every shelf
  for (let y = y0 - 3; y < WALL + 1; y++) for (let x = x1 - 18; x <= x1 + 2; x++) { const e = x - (x1 - 8) + Math.sin(y * 0.7) * 1.6 + Math.sin(y * 0.13 + 1.2) * 6; if (e < 0 || (x > x1 && y > y0 && R() < 0.5)) continue; const deep = e > 4; r.set(x, y, mix(r.get(x, y), ICE[deep ? 1 : 0], deep ? 0.6 : 0.42)); if (e < 1 && R() < 0.55) r.set(x, y, ICE[2]); }
  for (const s of [y0, ...shelves.slice(0, 4)]) for (let x = Math.round(x1 - 9 - Math.sin(s * 0.13 + 1.2) * 6 - R() * 3); x <= x1 + 1; x++) { const n = Math.floor(R() * 2.2 + Math.max(0, x - x1 + 11) * 0.38 * R()); r.set(x, s - 1, ICE[3]); r.set(x, s, ICE[2]); for (let j = 0; j < n; j++) r.set(x, s + 1 + j, ICE[j === n - 1 ? 3 : j % 2 ? 1 : 2]); }
  r.light(x1 - 3, 40, 24, 0x6ab0d8, 0.1);
  r.torch(7, 37); r.torch(91, 37);
  r.sprite(PILE, BP, 18, WALL + 5); r.sprite(CANDLE, CP, 20, WALL - 3, { shines: 'yo', shadow: false }); r.light(20, WALL - 10, 14, 0xffb050, 0.12);
  r.sprite(SHARD, IP, 74, WALL + 5); r.sprite(SHARD, IP, 82, WALL + 3, { flip: true }); r.sprite(OPEN, BP, 27, WALL + 13); r.sprite(POTION, PP, 68, WALL + 12);
  // her rune circle, chalked on the stones
  for (let a = 0; a < 360; a += 2) for (const k of [1, 0.84]) { if (R() < (k === 1 ? 0.12 : 0.3)) continue; const x = Math.round(cx + Math.cos((a * Math.PI) / 180) * 27 * k), y = Math.round(113 + Math.sin((a * Math.PI) / 180) * 7.5 * k); r.set(x, y, mix(r.get(x, y), 0x9a7ac0, k === 1 ? 0.42 : 0.24)); }
  r.sprite(PILE, BP, 91, 121, { flip: true }); r.sprite(OPEN, BP, 7, 119, { flip: true });
  r.save(file);
}
