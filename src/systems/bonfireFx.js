// SOOTHING BONFIRE look (no Phaser): the fire's pixels in CHARACTER pixels (x CHAR_SCALE on screen), origin = the
// middle of the fire's base. The user's pick (review round 2026-12-17, 'plus' + 'glow' floor): orange flames on crossed
// logs, small green + signs rising (it heals); its reach = a warm light pool on the floor that slowly breathes.
export const BONFIRE_FRAME_MS = 110;

// Flame frames, 11 wide x up to 15 tall, made from a height per column (FLAME_H + a small wobble per frame):
// 1 = the edge, 2, 3, 4 = the hottest core (low in the middle). A loose flick above the tallest column now and then.
const FLAME_H = [3, 6, 9, 12, 14, 15, 14, 12, 9, 6, 3];
const WOBBLE = [[0, 1, 0, -1, 0, 0, 1, 0, -1, 1, 0], [1, 0, -1, 0, 1, 0, -1, 1, 0, 0, 1], [0, -1, 1, 1, -1, 1, 0, -1, 1, 0, -1], [-1, 0, 0, 1, 0, -1, 1, 0, 0, -1, 0]];
const FLICK = [[6, -17], [4, -15], null, [7, -16]];
function flameFrame(f) {
  const rows = [], w = WOBBLE[f % WOBBLE.length];
  for (let x = 0; x < 11; x++) {
    const H = FLAME_H[x] + w[x], mid = 1 - Math.abs(x - 5) / 5.5;
    for (let h = 0; h < H; h++) {
      const up = h / H;
      const v = up > 0.82 || x === 0 || x === 10 ? 1 : up > 0.55 ? 2 : mid > 0.55 && up < 0.32 ? 4 : mid > 0.25 ? 3 : 2;
      rows.push({ x: x - 5, y: -2 - h, v });
    }
  }
  const k = FLICK[f % FLICK.length];
  if (k) rows.push({ x: k[0] - 5, y: k[1], v: 1 });
  return rows;
}
const FIRE = { 1: 0xe0453a, 2: 0xff9a2e, 3: 0xffe94d, 4: 0xfff7c0 };
// Crossed logs (g light, u dark), 15 wide; the bottom row sits on the floor.
const LOGS = ['..gu.......ug..', '.gguuuuuuuuugg.', 'gg...........gg'];
const WOOD = { g: 0x8b5a2b, u: 0x5e3a1a };
const OUTLINE = 0x1a1020;

function grid(rows, colours, x0, y0, out) {
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') out.push({ x: x0 + x, y: y0 + y, c: colours[ch] }); }));
}
// A one-pixel dark outline around solid pixels (4 neighbours), like the characters have.
function outlined(px) {
  const has = new Set(px.map((p) => p.x + ',' + p.y)), out = [];
  for (const p of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const k = p.x + dx + ',' + (p.y + dy);
    if (!has.has(k)) { has.add(k); out.push({ x: p.x + dx, y: p.y + dy, c: OUTLINE }); }
  }
  return [...out, ...px];
}

// The fire itself for animation frame `f`: wood (outlined), then the flame on top of it.
export function bonfireFrame(f) {
  const wood = [];
  grid(LOGS, WOOD, -7, -3, wood);
  return [...outlined(wood), ...flameFrame(f).map((p) => ({ x: p.x, y: p.y, c: FIRE[p.v] }))];
}

// Small green + signs rising from the fire at time `t` (ms), fading as they go.
export function bonfireRisers(t) {
  const out = [], n = 2, life = 1400;
  for (let i = 0; i < n; i++) {
    const q = ((t + (i * life) / n) % life) / life; // 0..1 through this riser's life
    const x = Math.round([-3, 3][i] + Math.sin((t / 300) + i * 2) * 1.5), y = Math.round(-17 - q * 14);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) out.push({ x: x + dx, y: y + dy, c: 0x5ddf6a, a: 1 - q * q });
  }
  return out;
}

// The floor under the fire (screen px, origin = the fire): 3 warm pixel-stepped discs out to its reach, breathing.
export function bonfireFloor(radius) {
  return { discs: [{ r: radius, colour: 0xff9a2e, alpha: 0.05 }, { r: radius * 0.66, colour: 0xff9a2e, alpha: 0.05 }, { r: radius * 0.33, colour: 0xffb347, alpha: 0.07 }], breathe: true };
}
