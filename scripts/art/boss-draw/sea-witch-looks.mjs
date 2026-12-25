// FLOOR 180 BOSS, the ABYSS KRAKEN as a grand SEA WITCH (user, 2026-12-25: 'like the villain of little mermaid vibe'):
// a proud, heavy figure above, a skirt of octopus arms below. OUR OWN character: never lilac skin + white hair + black dress.
// Usage: node scripts/art/boss-draw/sea-witch-looks.mjs   -> docs/proposals/art-redraw/kraken/looks.json
import fs from 'node:fs';
import { canvas, tube, poly, line, typed } from './kit.mjs';
import { c, C, mass, arm, paint, finish } from './kraken-looks.mjs';

// the skirt: eight fat arms, back to front, all growing out of the hips
const SKIRT = {
  back: [[43, 66, 5], [33, 66, 4.6], [25, 60, 3.8], [21, 51, 2.8], [24, 44, 2], [29, 45, 1.3]],
  side: [[44, 67, 5.4], [35, 73, 5], [26, 75, 4.2], [19, 70, 3.2], [18, 63, 2.2], [22, 60, 1.4]],
  front: [[46, 67, 5.6], [41, 75, 4.8], [34, 79, 3.8], [26, 80, 2.7], [22, 76, 1.6]],
  mid: [[49, 68, 4.6], [48, 75, 4], [45, 80, 2.9], [40, 81, 1.7]],
};
// her face, left half (the last letter touches the middle): arched brow, painted lid, burning eye, one smug grin
const FACE = [
  '...oooooooo', '..olllsssss', '.olllssssss', '.olmmssssss', 'olmssmmmsss', 'olseeeemmss', 'osoyyyyoomd', 'osdoYyyyosd',
  'ossdoooosds', 'osssssssssd', 'orsssssssnn', 'osrrsssssss', '.osrwrrrrrr', '.oodrwwwwww', '..oosrrrrrr', '....oodssss', '......ooooo'];
const face = (cv, K, y = 37) => paint(cv, FACE, { o: K.line2, l: K.flesh[0], s: K.flesh[1], d: K.flesh[2], n: K.flesh[2], m: K.brow, e: K.lid, y: K.eye[0], Y: K.eye[1], r: K.lip, w: c('f4f2ea') }, 41, y);
const flesh = (cv, K, pts, twin = true) => cv.lay(tube(pts, K.flesh), K.line2, twin);
// shoulders and neckline in skin, the gown over them (`dip` = how deep the neckline goes)
function bust(cv, K, dip = 57) {
  cv.lay(mass(49, 59, (t) => 9 + 5 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2), [K.flesh[0], K.flesh[1], K.flesh[1], K.flesh[2]]), K.line2);
  cv.lay(new Map([...mass(53, 72, (t) => 13.4 - 2.4 * Math.sin(Math.min(1, t * 1.7) * Math.PI) + 3.4 * t * t, K.skin)].filter(([k]) => { const [x, y] = k.split(',').map(Number), u = Math.abs(x + 0.5 - 52); return y >= dip - u * 0.42 + (u < 1.5 ? 1 : 0); })), K.line);
}
// the front arms start INSIDE the gown: their round tops are painted over again in gown colour, so there is no hem
function skirtFront(cv, K) {
  arm(cv, SKIRT.front, K, -1, true, 13, 22); arm(cv, SKIRT.mid, K, 0);
  cv.lay(new Map([...mass(53, 72, (t) => 13.4 - 2.4 * Math.sin(Math.min(1, t * 1.7) * Math.PI) + 3.4 * t * t, K.skin)].filter(([k]) => { const [x, y] = k.split(',').map(Number), u = Math.abs(x + 0.5 - 52); return y > 60 && y < 69 - (u > 5 ? 0 : 2) && u < 11.4 + (y - 60) * 0.2; })), null);
}
const gem = (cv, x, y, a, b, o) => cv.lay(typed(['.oo.', 'oabo', 'obbo', '.oo.'], { a, b, o }, x, y), null);

// A: THE SEA QUEEN: hands on her hips, hair standing up like a flame under water
function A() {
  const cv = canvas(), K = C({ skin: ['6a5aa8', '4a3d86', '352c68', '261f50'], line: '161232', cup: ['f28ac0', 'b0488c'], flesh: ['b4e4d4', '7cc4b8', '4a9098'], line2: '1c3c50', brow: '1c3c50', lid: '9a4ab0', eye: ['ffe880', 'f2b63c'], lip: 'd83a6a' });
  const H = C({ t: ['ffb08a', 'f0705c', 'b8405c'], o: '64203c' });
  arm(cv, SKIRT.back, K, 1);
  for (const p of [[[44, 47, 4], [38, 43, 4], [35, 36, 3.2], [38, 30, 1.6]], [[45, 42, 5], [41, 35, 4.6], [41, 29, 3.2], [45, 25, 1.5]], [[49, 40, 5], [48, 32, 4.6], [49, 27, 3.2], [52, 22, 1.6]]]) cv.lay(tube(p, H.t), H.o, true);
  for (const [pts, q] of [[[[43, 36], [42, 31], [43, 26]], 0], [[[39, 41], [37, 37], [38, 34]], 0], [[[49, 35], [49, 29], [50, 24]], 0], [[[45, 37], [45, 31], [46, 27]], 2], [[[41, 43], [40, 39]], 2], [[[51, 34], [51, 27]], 2]]) cv.lay(line(pts, H.t[q]), null, true);
  arm(cv, SKIRT.side, K, -1);
  bust(cv, K); skirtFront(cv, K);
  flesh(cv, K, [[39, 54, 3.4], [33, 59, 3.2], [35, 64, 2.7], [40, 65, 2.2]]);
  cv.lay(typed(['.oooo', 'olsso', 'osdsd', 'osdsd', '.oooo'], { o: K.line2, l: K.flesh[0], s: K.flesh[1], d: K.flesh[2] }, 38, 63), null, true);
  face(cv, K);
  paint(cv, ['.....oohhhh', '..oohhhhtth', '.ohhtthhhoo', 'ohhthhooo..', 'ohhhoo.....', 'ohoo.......'], { o: H.o, h: H.t[1], t: H.t[0] }, 41, 35);
  // shell pendant
  cv.lay(line([[43, 52], [47, 55], [51, 56]], c('f2b63c')), null, true);
  cv.lay(typed(['.oooo.', 'oywywo', 'oYyyYo', '.oYYo.', '..oo..'], { o: c('7a4e2e'), y: c('ffe880'), w: c('ffffff'), Y: c('f2b63c') }, 49, 56), null);
  return finish(cv);
}
// B: THE KRAKEN EMPRESS: octopus arms for hair, a gold crown, a trident
function B() {
  const cv = canvas(), K = C({ skin: ['f07a6a', 'c83a4c', '962a44', '6c1e3a'], line: '3c1028', cup: ['ffd8a8', 'd08a6a'], flesh: ['c8b0e8', '9a7cc8', '6a509c'], line2: '32204e', brow: '32204e', lid: '3a9ab0', eye: ['b8fff0', '4ad8c8'], lip: 'e04a5c' });
  const G = C({ o: '7a4e2e', d: 'b86a1e', g: 'f2b63c', y: 'ffe880' });
  arm(cv, SKIRT.back, K, 1);
  for (const p of [[[45, 42, 4.6], [37, 40, 4.2], [33, 46, 3.4], [35, 53, 2.4], [31, 56, 1.4]], [[46, 40, 4.6], [38, 35, 4], [31, 36, 3], [28, 31, 2], [31, 28, 1.2]]]) arm(cv, p, K, -1, true, 15, 20);
  arm(cv, SKIRT.side, K, -1);
  bust(cv, K); skirtFront(cv, K);
  flesh(cv, K, [[39, 54, 3.4], [33, 59, 3.2], [35, 64, 2.7], [40, 65, 2.2]], false);
  cv.lay(typed(['.oooo', 'olsso', 'osdsd', 'osdsd', '.oooo'], { o: K.line2, l: K.flesh[0], s: K.flesh[1], d: K.flesh[2] }, 38, 63), null, false);
  // the trident stands upright beside her, in her fist
  cv.lay(typed(['..o...o...o..', '.oyo.oyo.oyo.', '.ogo.oyo.ogo.', '.ogo.ogo.ogo.', '.ogo.ogo.ogo.', '.oggoogoogdo.', '..oggggggdo..', '...oogggoo...', '.....ogo.....'], G, 71, 25), null);
  cv.lay(new Map(Array.from({ length: 48 }, (_, j) => [[`76,${34 + j}`, G.o], [`77,${34 + j}`, j % 9 === 4 ? G.y : G.g], [`78,${34 + j}`, G.o]]).flat()), null);
  cv.lay(tube([[65, 54, 3.4], [70, 60, 3.2], [76, 58, 2.7]], K.flesh), K.line2);
  cv.lay(typed(['.oooo.', 'olslso', 'osssso', '.oooo.'], { o: K.line2, l: K.flesh[0], s: K.flesh[1] }, 74, 55), null);
  face(cv, K);
  cv.lay(mass(33, 40, (t) => 6 + 5 * Math.sqrt(t), K.skin), K.line);
  paint(cv, ['o....o....o', 'yo..oyo..oy', 'oyo.oyo.oyy', 'ogyoygyoygg', '.oggggggggg', '.ogrggwggrg', '..ooooooooo'], { ...G, r: c('e04a5c'), w: c('b8fff0') }, 41, 30);
  cv.lay(line([[43, 52], [47, 54], [51, 55]], G.g), null, true); gem(cv, 50, 55, c('ffffff'), c('4ad8c8'), G.o);
  return finish(cv);
}
// C: THE INK WITCH: a smooth octopus head instead of hair, a finned collar, ink fire in both raised hands
function D() {
  const cv = canvas(), K = C({ skin: ['4a9cb0', '2c6a8c', '224c70', '1a3556'], line: '101e38', cup: ['a8f0c0', '4ab094'], flesh: ['f0a8c8', 'cc6ca4', '94447e'], line2: '48204a', brow: '48204a', lid: '2c6a8c', eye: ['f0ffb0', 'a8e060'], lip: '6a1e4e' });
  const F = C({ o: '48204a', a: 'e88a5c', b: 'c05a58' });
  arm(cv, SKIRT.back.map(([x, y, r]) => [x, y + 5, r]), K, 1);
  // collar: a fan of fins behind the head
  cv.lay(poly([[45, 58], [36, 54], [28, 46], [33, 45], [29, 37], [36, 40], [36, 32], [43, 39], [51, 44]], (x, y) => ((x * 2 + y) % 6 < 2 ? F.b : F.a)), F.o, true);
  arm(cv, SKIRT.side, K, -1);
  bust(cv, K, 59); skirtFront(cv, K);
  cv.lay(mass(22, 48, (t) => 13.5 * Math.sqrt(Math.max(0.05, 1 - ((0.5 - Math.min(t, 0.5)) / 0.51) ** 2)) - Math.max(0, t - 0.5) * 5, [K.flesh[0], K.flesh[1], K.flesh[1], K.flesh[2]]), K.line2);
  for (const [x, y] of [[43, 30], [47, 26], [41, 35], [49, 32]]) cv.lay(typed(['dd', 'dd'], { d: K.flesh[2] }, x, y), null, true);
  paint(cv, FACE.slice(3).map((r) => r.replace(/^[.o]+(?=[lsdor])/, (m) => '.'.repeat(m.length))), { o: K.line2, l: K.flesh[1], s: K.flesh[1], d: K.flesh[2], n: K.flesh[2], m: K.brow, e: K.lid, y: K.eye[0], Y: K.eye[1], r: K.lip, w: c('f4f2ea') }, 41, 40);
  flesh(cv, K, [[39, 55, 3.4], [32, 60, 3.2], [27, 56, 2.8], [26, 52, 2.4]]);
  paint(cv, ['...o....', '..oio.o.', '.oiio.io', '.oiaioio', 'oiaaaiio', 'oiawaaio', 'oiawwaio', '.oiaaio.', '..oooo..'], { o: K.line, i: K.skin[1], a: K.cup[1], w: K.cup[0] }, 22, 41);
  cv.lay(line([[43, 53], [47, 56], [51, 57]], K.cup[0]), null, true); gem(cv, 50, 57, c('ffffff'), K.eye[1], K.line);
  return finish(cv);
}
const options = [
  ['A', 'Sea Queen: sea-green skin, coral hair that stands up like a flame under water, hands on her hips, a gold shell on her chest. The closest to the vibe you asked for.', A()],
  ['B', 'Kraken Empress: violet skin, red octopus arms for hair as well as for a skirt, a gold crown and a trident.', B()],
  ['C', 'Ink Witch: a smooth pink octopus head, a collar of fins, ink fire in both hands. The least human.', D()],
].map(([label, idea, body]) => ({ label, idea, parts: { body } }));
console.log(options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h} ${o.parts.body.art.palette.length} colours`).join(' | '));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/kraken/looks.json', import.meta.url), JSON.stringify({ id: 'kraken', name: 'Abyss Kraken (floor 180): pick a look', zoom: 3, options }, null, 1));
