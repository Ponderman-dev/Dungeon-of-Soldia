// MORTHUL'S ARMY, round 2 (user, 2026-12-25: round 1 was 'very detailed', 'super contrasts' with the basic Skeleton and Archer and
// 'can be looked as a boss'). Now the BASIC SKELETON'S OWN STYLE: a big round head, the same sockets and teeth, a small body,
// flat bone with one light and one shade, few pixels, small. Typed as whole pictures; the light comes from the left like his.
// Usage: node scripts/art/boss-draw/bone-army-simple.mjs   -> docs/proposals/art-redraw/bone-army/{abomination,dragon}-simple.json
import fs from 'node:fs';
import { canvas, typed, tube, poly } from './kit.mjs';
import { c, finish } from './kraken-looks.mjs';
const K = Object.fromEntries(Object.entries({
  k: '7a4e2e', l: 'f4ecd7', b: 'efe6cf', s: 'b8ac90', d: '94835f', '#': '1a1020', g: '8cc24a', G: '4f8f3a', y: 'c8e87a', // exactly the basic Skeleton's colours, with Morthul's brown bone edge, like every skeleton (scripts/art/bone-edge.mjs)
  n: '9068d0', m: '7a4fc0', M: '5f3da0', N: '4a2e80', u: 'a89cb4', t: '8c809a', T: '6c5f80', U: '51466a', // wing skin: purple, grey (light, mid, dark, deepest)
}).map(([a, h]) => [a, c(h)]));
const put = (cv, rows, x, y) => cv.lay(typed(rows, K, x, y), null);
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));
// the basic skeleton's head, a little wider
const HEAD = ['...kkkkkkkk...', '.kklbbbbbbkk..', 'klbbbbbbbbbsk.', 'klbbbbbbbbbssk', 'kbbbbbbbbbbssk', 'kb#g#bbb#g#ssk', 'kb###bbb###ssk', '.kbbbb#bbbssk.', '..klbbbbbssk..', '..k#b#b#b#sk..', '..kssssssssk..', '...kkkkkkkk...'];
const SMALLHEAD = ['..kkkkkk..', '.klbbbbsk.', 'klbbbbbbsk', 'kb#gb#gbsk', 'kb##b##bsk', '.kbb#bbsk.', '..k#b#bk..', '...kkkkk..'];
const BODY = ['..kkkkkkkk..', '.klbbbbbbsk.', 'klb##bb##bsk', '.kbbbbbbbsk.', '.kb##bb##sk.', '..kbbbbbsk..', '..kkkkkkkk..'];
const LEGS = ['.kbbk..kbsk.', '.kbbk..kbsk.', 'klbbk..kbbsk', 'kkkkk..kkkkk'];
// a heavy arm with a round fist, hanging
const ARM = ['..kkkk.', '.klbbsk', '.kbbbsk', '..kbsk.', '..kbsk.', '.kkbskk', 'klbbbsk', 'kbbbbsk', 'kb#b#sk', '.kk.kk.'];
const UPARM = ['.kk.kk.', 'kbkbkbk', 'kbbbbsk', '.kbbsk.', '..kbsk.', '..kbsk.', '..kbbkk', '...kbbb', '....kkk'];

function hulk() { const cv = canvas(); put(cv, LEGS, 46, 76); put(cv, BODY, 46, 69); put(cv, ARM, 40, 67); put(cv, ARM, 57, 67); put(cv, HEAD, 45, 59); return finish(cv); }
function heads() { const cv = canvas(); put(cv, SMALLHEAD, 37, 60); put(cv, SMALLHEAD, 57, 60); put(cv, LEGS, 46, 76); put(cv, BODY, 46, 69); put(cv, ARM.slice(0, 8).concat('.kkkkk.'), 41, 68); put(cv, ARM.slice(0, 8).concat('.kkkkk.'), 56, 68); put(cv, HEAD, 45, 56); return finish(cv); }
function horns() { const cv = canvas(); put(cv, LEGS, 46, 76); put(cv, BODY, 46, 69); put(cv, UPARM, 40, 62); put(cv, ARM, 57, 67);
  const H = ['kk....', 'klk...', 'kbbk..', '.kbbkk', '..kbbb', '...kkk']; put(cv, H, 41, 56); put(cv, flip(H), 57, 56); put(cv, HEAD, 45, 58); return finish(cv); }

// THE DRAGON = A MINI BOSS (user): the same flat style and few colours, but big: about 44 tall, Morthul is 47.
const both = (cv, rows, x, y) => cv.lay(typed(rows, K, x, y), null, true); // a left half, mirrored
const shaft = (cv, pts, tones = [K.l, K.b, K.s]) => cv.lay(tube(pts, tones), K.k, true);
const DHEAD = ['.....kkkkk', '...kklllll', '..kllbbbbb', '.klbbbbbbl', 'klbbbbbbbl', 'kbkkkbbbbl', '.kk##kkbbl', '..kd#gy#bl', '..kds###sb', '...kdddssb', '....kdssbl', '....ksbbbl', '...klbb#bb', '...kbbbbbb', '...kdsssss', '...k#b#b#b', '....k#b#b#', '.....kkkkk'];
const DBODY = ['..kkkkkkk', '.kddddddd', 'kls####sl', 'kbbbbbbbl', '.ks####sl', '.kbbbbbbl', '..ks###sb', '..ksbbbbb', '.kbs##ssb', '.ksssssss', '..kkkkkkk'];
const DFOOT = ['..kkkk.', '.klbsk.', 'klbbssk', 'kbksksk', 'kk.k.kk'];
// The light comes from the left, like on the basic skeleton: on the right half the bone is one step darker near its edge.
function lightLeft(cv) {
  const down = new Map([[K.l, K.b], [K.b, K.s], [K.s, K.d]]), g = cv.g.map((r) => [...r]);
  for (let y = 0; y < g.length; y++) for (let x = 52; x < 104; x++) if (down.has(g[y][x]) && (g[y][x + 1] === K.k || g[y][x + 2] === K.k)) cv.g[y][x] = down.get(g[y][x]);
}
// wing skin: light where it bulges between two finger bones, dark beside a bone, deepest right under the arm
function skinTone(x, y, [hi, mid, lo, deep]) {
  const el = [36, 52], sh = [44, 61], wr = [27, 44], tips = [[17, 55], [20, 65], [30, 70]];
  const far = (a, b) => { const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L)); return Math.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])); };
  const arm = Math.min(far(wr, el), far(el, sh)), fingers = tips.map((t) => far(wr, t)), near = Math.min(...fingers);
  if (arm < 4.4) return deep;
  if (arm < 6.4) return lo;
  if (near < 2.6 && x > wr[0] - 9) return lo;
  return near > 4 && near < 7.5 && y < 66 ? hi : mid;
}
function wings(cv, skinCol, edge, bare) {
  const sh = [44, 61], el = [36, 52], wr = [27, 44], tips = [[17, 55], [20, 65], [30, 70]];
  if (!bare) cv.lay(poly([sh, el, wr, [21, 49], tips[0], [20, 58], tips[1], [25, 64], tips[2], [34, 65], [40, 69], [45, 66]], (x, y) => skinTone(x, y, skinCol)), edge, true);
  for (const t of tips) cv.lay(tube([[...wr, 1.2], [(wr[0] + t[0]) / 2 - 1.5, (wr[1] + t[1]) / 2 - 1.5, 1], [...t, 0.8]], [K.l, K.b, K.s]), bare ? null : K.d, true);
  if (bare) for (const t of tips) both(cv, ['.y.', 'gyg', 'gyg', '.G.'], t[0] - 1, t[1] - 2);
  shaft(cv, [[...sh, 2.3], [...el, 1.9]]); shaft(cv, [[...el, 2], [...wr, 1.6]]); both(cv, ['kk..', 'klk.', '.kbk', '.kbk'], wr[0] - 2, wr[1] - 5);
}
function dragon(col, edge, { bare, horn = 'up', extra } = {}) {
  const cv = canvas();
  cv.lay(tube([[61, 74, 2.2], [66, 76, 2.1], [71, 75, 1.8], [75, 70, 1.4], [75, 66, 0.9]], [K.l, K.b, K.d]), K.k); // tail
  wings(cv, col, edge, bare);
  shaft(cv, [[45, 70, 2.8], [41, 73, 2.4], [42, 76, 1.8]]); both(cv, DFOOT, 37, 75);
  both(cv, DBODY, 43, 59);
  if (horn === 'up') shaft(cv, [[45, 46, 2], [40, 43, 1.7], [38, 38, 1.1], [39, 35, 0.6]]);
  else shaft(cv, [[45, 46, 2.2], [39, 45, 2], [36, 49, 1.6], [38, 53, 0.8]]); // ram horns
  if (extra) extra(cv);
  both(cv, DHEAD, 42, 44);
  lightLeft(cv);
  return finish(cv);
}
const flame = (cv) => both(cv, ['....g.', '.g..gG', '.gg.gy', 'gGygyy', 'GyygyG'], 46, 40);
const crest = (cv) => both(cv, ['.....k', '.....b', '.k..kb', 'kbk.kb', 'kbbkbb'], 46, 40);
export const LOOKS = {
  abomination: [['A', 'Hulk: one big head, two heavy fists.', hulk], ['B', 'Three Heads: a big head and two small ones on one body.', heads], ['C', 'Horned: two horns, one fist raised.', horns]],
  dragon: [['A', 'Purple wings and tall horns.', () => dragon([K.n, K.m, K.M, K.N], K.N)], ['B', 'Bare bone wings, green soul fire on its head and wing tips.', () => dragon(null, null, { bare: true, extra: flame })], ['C', 'Grey wings, curled ram horns and a bone crest.', () => dragon([K.u, K.t, K.T, K.U], K.U, { horn: 'ram', extra: crest })]],
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const dir = new URL('../../../docs/proposals/art-redraw/bone-army/', import.meta.url);
  for (const [id, name] of [['abomination', 'Bone Abomination'], ['dragon', 'Skeleton Dragon']]) {
    const options = LOOKS[id].map(([label, idea, draw]) => ({ label, idea, parts: { body: draw() } }));
    console.log(name, options.map((o) => `${o.label} ${o.parts.body.w}x${o.parts.body.h}, ${o.parts.body.art.palette.length} colours`).join(' | '));
    fs.writeFileSync(new URL(id + '-simple.json', dir), JSON.stringify({ id, name: `${name}, simpler: pick a look`, zoom: 3, options }, null, 1));
  }
}
