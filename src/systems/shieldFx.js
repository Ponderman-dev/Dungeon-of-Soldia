// SHIELDS (user's pick C2, 2027-01-01: 'major clutter is our shield visual'): no bubble, a thin lit LINE round the fighter's
// own shape. It runs up from the feet when the shield arrives, blinks white on a hit and falls apart when it breaks.
// An item's shield has its own colour and one small detail (KINDS). No Phaser: pixels in the fighter's own pixels around its
// feet (x = 0 its feet point, y = 0 the feet, up is negative). The scene draws them (effects.js drawShield).
import { pen, rnd } from './statusFx.js';

const WHITE = 0xffffff, BLUE = 0x8fdcff, BITS = 0x6fd0ff;
export const SHIELD_BREAK_MS = 620;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (q, a, b) => clamp((q - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) * (1 - p);
export const mix = (a, b, k) => { const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };

// Whose shield it is: the status key's end (`shield:<skillId>`) -> a look. Anything else = the plain light-blue line.
export const KEY_KINDS = { 'shield:fireheart': 'fire', 'shield:aegis': 'aegis', 'shield:warding': 'charm', 'shield:rally': 'banner' };
export const KINDS = ['plain', 'fire', 'aegis', 'charm', 'banner', 'phoenix'];
// The look a fighter's statuses ask for, or null. With two shields only the item's line shows (the newest one).
export function shieldKind(statuses) {
  let kind = null;
  for (const st of statuses) {
    if (st.type === 'invulnerable') return 'phoenix';
    if (st.type === 'shield' && (KEY_KINDS[st.key] || !kind)) kind = KEY_KINDS[st.key] || 'plain';
  }
  return kind;
}

// The pixels a figure covers right now, from its parts: { pixels (rows, null = empty), x, y (its turning point), ax, ay (that
// point inside the picture), angle (degrees) }. ox / oy = where the pixel grid sits.
export const KEY = (x, y) => (x + 2048) * 4096 + y + 2048;
export function shapeOf(parts, ox = 0, oy = 0) {
  const on = new Set();
  for (const { pixels, x, y, ax, ay, angle } of parts) {
    const h = pixels.length, w = Math.max(...pixels.map((r) => r.length)), turned = Math.abs(angle || 0) > 2;
    if (!turned) {
      const left = Math.round(x - ax - ox), top = Math.round(y - ay - oy);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (pixels[j][i] != null) on.add(KEY(left + i, top + j));
      continue;
    }
    const a = (-angle * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), R = Math.ceil(Math.hypot(Math.max(ax, w - ax), Math.max(ay, h - ay))) + 1;
    const cx = Math.round(x - ox), cy = Math.round(y - oy);
    for (let gy = cy - R; gy <= cy + R; gy++) for (let gx = cx - R; gx <= cx + R; gx++) { // (backwards from the screen: no holes)
      const dx = gx + 0.5 + ox - x, dy = gy + 0.5 + oy - y, i = Math.floor(dx * cos - dy * sin + ax), j = Math.floor(dx * sin + dy * cos + ay);
      if (pixels[j] && pixels[j][i] != null) on.add(KEY(gx, gy));
    }
  }
  return on;
}

// The line: [x, y, layer], top and sides only (nothing under the feet). Layer 1 = one pixel OUTSIDE the figure (drawn full),
// 0 = its own outermost pixels (only tinted, so the art stays).
export function edgeLine(on, flip = false) {
  const out = [], next = new Set(), put = (x, y, n) => out.push([flip ? -x - 1 : x, y, n]);
  for (const k of on) {
    const x = Math.floor(k / 4096) - 2048, y = (k % 4096) - 2048;
    let edge = false;
    for (const [a, b] of [[x, y - 1], [x - 1, y], [x + 1, y]]) if (!on.has(KEY(a, b))) { edge = true; if (b < -1) next.add(KEY(a, b)); }
    if (edge && y < -1) put(x, y, 0);
  }
  for (const k of next) put(Math.floor(k / 4096) - 2048, (k % 4096) - 2048, 1);
  return out;
}

// n spots spread over the line (left foot, over the head, right foot), each with its way out: [x, y, dx, dy]
function rim(line, u, n) {
  if (line.rim) return line.rim;
  const out = [];
  for (let i = 0; i < n; i++) {
    const an = Math.PI * (1.06 + 0.88 * (i / (n - 1))), dx = Math.cos(an), dy = Math.sin(an); let best = null, far = -1e9;
    for (const [x, y, l] of line) { if (!l) continue; const px = x - u.x, py = y - u.bot + 8, sc = px * dx + py * dy - Math.abs(px * dy - py * dx) * 3; if (sc > far) { far = sc; best = [x, y, dx, dy]; } }
    if (best) out.push(best);
  }
  return (line.rim = out);
}

const FEATHER = ['..01', '.012', '0120', '120.', '2...'], FCOL = [0xff8a3d, 0xf2b632, 0xffe9a0];
// One frame. u = the body { x, top, mid, bot, hw }, s = ms since the shield arrived, h = ms since its last hit (Infinity = none),
// broke = that hit broke it, t = the clock. -> draws
export function shieldLook(kind, line, u, s, h, broke, t) {
  const g = pen(), H = u.bot - u.top, hitK = h < 300 ? 1 - ph(h, 60, 300) : 0;
  const col = (x, y) => {
    const v = (u.bot - y) / H; // 0 at the feet, 1 at the top
    if (kind === 'fire') return v + 0.15 * Math.sin(t / 110 + x * 0.9) > 0.85 ? 0xff9a2e : v > 0.4 ? 0xff5a2a : 0xd9302a;
    if (kind === 'aegis') return v > 0.75 ? 0xf2f6ff : x < u.x ? 0xc8d2e2 : 0x9aa6bc;
    if (kind === 'banner') return Math.sin(y * 0.55 + t / 170) > 0.1 ? 0xffd75a : 0xe0453a;
    if (kind === 'phoenix') return Math.sin(t / 260 + y * 0.25) > 0 ? 0xfffbe0 : 0xffec9a;
    return BLUE;
  };
  const gone = broke ? 1 - ph(h, 60, 240) : 1, k = (1 - 0.15 * ph(s, 200, 420)) * gone;
  const white = broke ? 0.9 : Math.max(0.5 * (1 - ph(s, 200, 420)), 0.85 * hitK), rise = u.bot - (H + 4) * ph(s, 0, 220);
  for (const [x, y, n] of line) if (y >= rise) g.px(x, y, white > 0 ? mix(col(x, y), WHITE, white) : col(x, y), k * (n ? 1 : 0.35));
  const on = ph(s, 180, 360) * gone;
  const scraps = (every, ms, fn) => line.forEach(([x, y], i) => { if (i % every) return; const p = ph(h, 40 + rnd(i) * 80, ms); if (p > 0 && p < 1) fn(x, y, p, i); });
  if (kind === 'plain') {
    if (broke) scraps(5, 480, (x, y, p, i) => g.px(x + Math.sign(x - u.x) * 5 * easeOut(p), y + p * p * 10, i % 2 ? BITS : WHITE, 1 - p));
  } else if (kind === 'fire') { // flames: a wide foot, one-sided above it (they must never read as a cross)
    rim(line, u, 9).forEach(([x, y, dx, dy], i) => {
      const tall = Math.round(1 + (Math.sin(t / 95 + i * 2.1) + 1) * (dy < -0.5 ? 1.2 : 0.6) + 1.4 * hitK), fx = x + Math.sign(dx) * (Math.abs(dx) > 0.7 ? 1 : 0), lean = Math.sin(t / 130 + i) > 0 ? 1 : -1;
      for (let j = 0; j <= tall; j++) g.px(fx + (j === tall && tall > 2 ? lean : 0), y - j, j === tall ? 0xffe07a : 0xff8a2a, on);
      for (const sx of [-1, 1]) { g.px(fx + sx, y, 0xff5a2a, on); if (tall > 3 && sx === -lean) g.px(fx + sx, y - 1, 0xff5a2a, on); }
    });
    if (broke) for (let i = 0; i < 20; i++) {
      const p = ph(h, 0, 420 + rnd(i) * 160), an = (i / 20) * Math.PI * 2, d = 6 + 15 * easeOut(p) * (0.6 + rnd(i + 4) * 0.5);
      if (p > 0 && p < 1) { const x = u.x + Math.cos(an) * d, y = u.mid + Math.sin(an) * d - p * 4; g.px(x, y, [0xffe07a, 0xff8a2a, 0xf0502c][i % 3], 1 - p); g.px(x, y - 1, 0xffc23e, (1 - p) * 0.7); }
    }
  } else if (kind === 'aegis') { // little spikes: they shoot out on a hit and fly off when it breaks
    rim(line, u, 9).forEach(([x, y, dx, dy]) => {
      const fly = broke ? 16 * easeOut(ph(h, 0, 420)) : 0, len = broke ? 3 : 2 + Math.round(2 * hitK), al = broke ? 1 - ph(h, 160, 480) : on;
      for (let j = 1; j <= len; j++) g.px(x + dx * (j + fly), y + dy * (j + fly), j === len ? WHITE : 0xaab6cc, al);
    });
  } else if (kind === 'charm') { // a gold glint runs round the line
    const ring = line.ring || (line.ring = line.filter(([, , n]) => n).map(([x, y]) => [x, y, Math.atan2(x - u.x, -(y - u.mid))]).sort((p, q) => p[2] - q[2])), at = ((t / 1700) % 1) * ring.length;
    if (ring.length) for (let j = 0; j < 7; j++) { const e = ring[Math.floor(at - j + ring.length * 7) % ring.length]; g.px(e[0], e[1], j < 2 ? 0xfff2b0 : 0xf2c544, on * (1 - j / 8)); }
    if (broke) scraps(6, 480, (x, y, p, i) => g.px(x + Math.sign(x - u.x) * 5 * easeOut(p), y + p * p * 10, i % 4 ? BLUE : 0xf2c544, 1 - p));
  } else if (kind === 'banner') {
    if (broke) scraps(5, SHIELD_BREAK_MS, (x, y, p, i) => g.rect(x + Math.sign(x - u.x) * 6 * easeOut(p) + Math.sin(p * 9 + i), y + p * p * 12, 2, 1, i % 2 ? 0xe0453a : 0xf2b632, 1 - p));
  } else if (kind === 'phoenix') { // feathers float up beside it
    for (let i = 0; i < 4; i++) {
      const q = (t / 2400 + i / 4) % 1, x = u.x + (i % 2 ? 1 : -1) * (u.hw + 4) + Math.sin(t / 330 + i * 2) * 2, y = u.mid + 5 - q * 24;
      FEATHER.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') g.px(x - 2 + (i % 2 ? 3 - c : c), y - 2 + r, FCOL[+ch], on * Math.sin(q * Math.PI)); }));
    }
  }
  return g.out;
}
