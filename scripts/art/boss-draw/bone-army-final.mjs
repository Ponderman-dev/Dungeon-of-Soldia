// MORTHUL'S ARMY, round 3: the user's picks from round 2 (bone-army-simple.mjs) with their notes (review page, 2026-12-25).
// Abomination: 'B but 25% bigger and more detail i dont like that simple hand'. Dragon: 'B but maybe have hands, and the tails look
// more spine like and the wings too must look skeleton part'.
// Then: 'not too much detail, they both looks more detailed than morthul' = only Morthul's own two bone tones, one outline round a
// whole limb (no line between its bones, a joint is a shade pixel), no cracks, short simple fingers like his.
// Usage: node scripts/art/boss-draw/bone-army-final.mjs   -> docs/proposals/art-redraw/bone-army/{abomination,dragon}-final.json
import fs from 'node:fs';
import { canvas, typed, tube } from './kit.mjs';
import { c, finish } from './kraken-looks.mjs';
const K = Object.fromEntries(Object.entries({
  k: '7a4e2e', l: 'efe6cf', b: 'efe6cf', s: 'b8ac90', d: 'b8ac90', '#': '1a1020', g: '8cc24a', G: '4f8f3a', y: 'c8e87a',
}).map(([a, h]) => [a, c(h)]));
const put = (cv, rows, x, y) => { const w = rows[0].length; for (const r of rows) if (r.length !== w) throw new Error(`row '${r}' is ${r.length}, not ${w}`); cv.lay(typed(rows, K, x, y), null); };
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));

// ---- BONE ABOMINATION: three skulls on one ribcage, long arms with real finger bones ----
const HEAD = ['....kkkkkkkkkk....', '..kkbbbbbbbbbbkk..', '.kbbbbbbbbbbbbssk.', '.kbbbbbbbbbbbbssk.', 'kbbbbbbbbbbbbbbssk', 'kbbbbbbbbbbbbbbssk', 'kbb###bbbb###bbssk', 'kbb#g##bb##g#bbssk', 'kbbb###bb###bbbssk', '.kbbbbbbbbbbbbssk.', '.kkbbbb##bbbbbskk.', '..kbbbbbbbbbbssk..', '..kb#b#b#b#b#bsk..', '..kkssssssssskkk..', '...kkkkkkkkkkkk...'];
const SMALL = ['...kkkkkk...', '.kkbbbbbbkk.', 'kbbbbbbbbssk', 'kbbbbbbbbssk', 'kb#g#bb#g#sk', 'kb###bb###sk', '.kbbbbbbbsk.', '..kb#b#bsk..', '..kkssssk...', '....kkkk....'];
const BODY = ['...kkkkkkkkkk...', '.kkbbbbbbbbbskk.', 'kbb###bbb###bbsk', 'kbbbbbbbbbbbbbsk', '.kb###bbb###bsk.', '.kbbbbbbbbbbbsk.', '..kbbbbbbbbbsk..', '...kkkbbsskkk...', '..kbbbbbbbbbsk..', '..kkkkkkkkkkkk..'];
const LEGS = ['...kbsk..kbsk...', '...kbsk..kbsk...', '..kbbsk..kbbsk..', '.kbbbsk..kbbbsk.', '.kkkkkk..kkkkkk.'];
const ARM = ['....kkkk..', '...kbbbbk.', '...kbbbsk.', '...kbbsk..', '..kbbsk...', '..kbbk....', '..kbbk....', '..kssk....', '..kbbk....', '..kbbsk...', '.kbbbbsk..', '.kbbbbbsk.', '.kbkbkbsk.', '.kbkbkbkk.', '..k.k.k...'];
export const ABOM = { HEAD, SMALL, BODY, LEGS, ARM };
function abomination() {
  const cv = canvas();
  put(cv, SMALL, 33, 55); put(cv, SMALL, 59, 55);
  put(cv, LEGS, 44, 75); put(cv, BODY, 44, 65);
  put(cv, ARM, 36, 63); put(cv, flip(ARM), 58, 63);
  put(cv, HEAD, 43, 50);
  return finish(cv);
}

// ---- SKELETON DRAGON: every limb is separate bones with knobs at the joints ----
const DHEAD = ['.....kkkkk', '...kkbbbbb', '..kbbbbbbb', '.kbbbbbbbb', 'kbbbbbbbbb', 'kbbbbbbbbb', '.kk###bbbb', '..k#gy#bbb', '..ks###bbb', '...ksbbbbb', '....ksbbbb', '....kbbbbb', '...kbbb#bb', '...kbbbbbb', '...ksssss' + 's', '...k#b#b#b', '....kkkkkk'];
const DBODY = ['..kkkkkkk', '.kbbbbbbb', 'kbb####bb', 'kbbbbbbbb', '.kb####bb', '.kbbbbbbb', '..kb###bb', '..kbbbbbb', '..ksbbbbb', '..kkkkkkk'];
const FOOT = ['..kkkk.', '.kbbsk.', 'kbbbbsk', 'kbkbkbk', '.k.k.k.'];
const HAND = ['..kkkk.', '.kbbbsk', 'kbbbbsk', 'kbkbkbk', '.k.k.k.'];
const both = (cv, rows, x, y) => cv.lay(typed(rows, K, x, y), null, true);
const T = [K.b, K.b, K.s];
// a limb of bones through its joints: ONE outline round it all, a wider spot and one shade pixel at each joint
function limb(cv, pts, r, fat = 0.6) {
  const m = new Map(), add = (o) => { for (const [a, b] of o) m.set(a, b); };
  for (let i = 0; i < pts.length - 1; i++) add(tube([[...pts[i], r], [...pts[i + 1], r]], T));
  for (const [x, y] of pts.slice(1, -1)) { add(tube([[x, y, r + fat], [x + 0.05, y, r + fat]], [K.b, K.b, K.b])); m.set(`${Math.floor(x)},${Math.floor(y)}`, K.s); }
  cv.lay(m, K.k, true);
}
// the tail: a spine, one outline: each vertebra is bone with its spike on top, a shade column between two
const TAIL = ['......................kk', '.....................kbk', '....................kbbk', '..kk...kk...kk...kkkbbk.', '.kbbk.kbbk.kbbk.kbbkbsk.', 'kbbbskbbbskbbbskbbbskk..', 'bbbbsbbbbsbbbbsbbbbsk...', 'kbbskkbbskkbbskkbbsk....', '.kkk..kkk..kkk..kkk.....'];
function lightLeft(cv) { // the light comes from the left: on the right half the bone is a step darker near its edge
  const down = new Map([[K.l, K.b], [K.b, K.s], [K.s, K.d]]), g = cv.g.map((r) => [...r]);
  for (let y = 0; y < g.length; y++) for (let x = 52; x < 104; x++) if (down.has(g[y][x]) && g[y][x - 1] !== K.k && (g[y][x + 1] === K.k || g[y][x + 2] === K.k)) cv.g[y][x] = down.get(g[y][x]);
}
function dragon() {
  const cv = canvas();
  put(cv, TAIL, 62, 71);
  // wings: finger bones in 2-3 pieces from the wrist, then the forearm and the upper arm
  const sh = [44, 60], el = [35, 52], wr = [26, 43];
  for (const f of [[wr, [18.5, 48], [14.5, 60]], [wr, [24.5, 53], [22.5, 64]]]) {
    limb(cv, f, 1.75, 0.4);
    const [x, y] = f.at(-1); both(cv, ['.g.', 'gyg', '.g.'], Math.round(x) - 2, Math.round(y));
  }
  limb(cv, [sh, el, wr], 2);
  both(cv, ['kk..', 'kbk.', '.kbk', '.kbk'], 23, 37);
  limb(cv, [[45, 68], [40, 72], [41, 76]], 2.2, 0.3); both(cv, FOOT, 37, 75); // legs
  both(cv, DBODY, 43, 59);
  limb(cv, [[44, 62], [36, 63], [33, 68]], 1.8, 0.4); both(cv, HAND, 29, 67); // arms with hands
  cv.lay(tube([[45, 46, 2], [40, 43, 1.7], [38, 38, 1.1], [39, 35, 0.6]], T), K.k, true); // horns
  both(cv, ['.....g', '..g.gg', '.gggyy', 'ggyyyy'], 46, 41);
  both(cv, DHEAD, 42, 44);
  lightLeft(cv);
  return finish(cv);
}
export const LOOKS = { abomination: [['A', 'Your B: 25% bigger, simple hands with fingers.', abomination]], dragon: [['A', 'Your B: with hands, a tail of spine bones, and wings of real bones with joints.', dragon]] };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const dir = new URL('../../../docs/proposals/art-redraw/bone-army/', import.meta.url);
  for (const [id, name] of [['abomination', 'Bone Abomination'], ['dragon', 'Skeleton Dragon']]) {
    const options = LOOKS[id].map(([label, idea, draw]) => ({ label, idea, parts: { body: draw() } }));
    console.log(name, options.map((o) => `${o.parts.body.w}x${o.parts.body.h}, ${o.parts.body.art.palette.length} colours`).join());
    fs.writeFileSync(new URL(id + '-final.json', dir), JSON.stringify({ id, name: `${name}: your B, changed`, zoom: 3, options }, null, 1));
  }
}
