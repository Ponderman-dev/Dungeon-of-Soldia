// The effect painter (entities/pixelPaint.js) joins neighbour pixels: the picture must be the same as drawing them one by one.
import { paintPixels } from '../../src/entities/pixelPaint.js';
import { statusLook } from '../../src/systems/statusFx.js';
const check = (name, ok) => console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);

// A pretend canvas: every spot remembers the colours laid on it, in order (order matters for see-through pixels).
function canvas() {
  const at = new Map(); let col, rects = 0;
  return { at, get rects() { return rects; }, fillStyle(c, a) { col = c + '/' + a.toFixed(6); },
    fillRect(x, y, w, h) { rects++; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = (x + i) + ',' + (y + j); at.set(k, (at.get(k) || '') + col + ' '); } } };
}
const plain = (g, draws, ox, oy, S, alpha) => { for (const [x, y, w, h, c, a] of draws) { g.fillStyle(c, a * alpha); g.fillRect(ox + x * S, oy + y * S, w * S, h * S); } };
const same = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v);

const box = { hw: 6, top: -22, mid: -11, bot: 0 };
let ok = true, before = 0, after = 0;
for (const type of ['burn', 'poison', 'shield', 'freeze', 'chill', 'stun', 'mark', 'regen', 'regenBoost', 'taunt', 'fear', 'shock', 'bleed']) {
  for (let t = 0; t < 3000; t += 130) {
    const { draws } = statusLook({ [type]: { stacks: 3, age: t } }, box, t), A = canvas(), B = canvas();
    plain(A, draws, 40, 50, 3, 0.75); paintPixels(B, draws, 40, 50, 3, 0.75);
    ok = ok && same(A.at, B.at); before += A.rects; after += B.rects;
  }
}
check('every status effect looks the same', ok && before > 0);
check('with fewer rectangles', after < before);
const C = canvas(), D = canvas(), over = [[0, 0, 1, 1, 1, 0.5], [0, 0, 1, 1, 1, 0.5], [1, 0, 1, 1, 1, 0.5], [2, 0, 1, 1, 2, 0.5], [3, 0, 1, 2, 2, 0.5], [4, 0, 1, 2, 2, 0.4]];
plain(C, over, 0, 0, 1, 1); paintPixels(D, over, 0, 0, 1, 1);
check('pixels on top of each other, other colours, heights and alphas are never joined', same(C.at, D.at) && D.rects === 5);
const E = canvas(); paintPixels(E, [], 0, 0, 1);
check('nothing to draw draws nothing', E.rects === 0);
