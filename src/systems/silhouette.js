// SILHOUETTE (no Phaser): which pixels of a hero are hidden behind other fighters. Only those are drawn again, as a soft
// flat shape on top (BattleScene.drawSilhouettes), so you see where the hero stands and what is in front.
// A fighter here = { on, x, y, gx, gy, dir, sx, sy }: `on` = its filled cells (shieldFx.js shapeOf), x / y = its feet on the
// screen, gx / gy = where its pixel grid starts, dir = -1 when it faces left, sx / sy = screen px per pixel.
import { KEY } from './shieldFx.js';

// -> [[x, y, edge]] in the hero's own (mirrored) cells; edge = the outer rim of its figure. `clear` = the heroes standing in
// front: nothing is drawn over them, or one hero's shape would paint over another one you CAN see.
export function hiddenCells(me, others, clear = []) {
  const out = [];
  if (!others.length) return out;
  for (const k of me.on) {
    const cx = Math.floor(k / 4096) - 2048, cy = (k % 4096) - 2048;
    const wx = me.x + me.dir * (cx + 0.5 + me.gx) * me.sx, wy = me.y + (cy + 0.5 + me.gy) * me.sy;
    const over = (o) => o.on.has(KEY(Math.floor((o.dir * (wx - o.x)) / o.sx - o.gx), Math.floor((wy - o.y) / o.sy - o.gy)));
    if (!others.some(over) || clear.some(over)) continue;
    const edge = !me.on.has(KEY(cx - 1, cy)) || !me.on.has(KEY(cx + 1, cy)) || !me.on.has(KEY(cx, cy - 1)) || !me.on.has(KEY(cx, cy + 1));
    out.push([me.dir < 0 ? -cx - 1 : cx, cy, edge]);
  }
  return out;
}
