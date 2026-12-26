// A trophy's picture (no Phaser): the thing on its stone foot, as a grid of colours. data = trophies.json, `a` = an achievement.
import { artPixels } from './pixelArt.js';

export const SIZE = { w: 38, h: 46, top: 37 }; // art pixels; top = the row where the foot begins
const BLUES = [0x1b2140, 0x232a4e, 0x2d3660, 0x3b4675, 0x55629a, 0x6f7db4];
// Four dark blues by how light the colour was; `up` = that many steps lighter.
function dark(c, up = 0) {
  const v = (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;
  return BLUES[(v < 60 ? 0 : v < 115 ? 1 : v < 180 ? 2 : 3) + up];
}

// Not earned: a dark shape. A boss (`floor`) that is not beaten: the question mark, the same for all of them, so nothing gives it away (user).
export function trophyGrid(data, a, earned) {
  const grid = Array.from({ length: SIZE.h }, () => Array(SIZE.w).fill(null)), hidden = !!a.floor && !earned;
  const put = (art, bottom, up) => {
    const src = artPixels(art), x0 = Math.round((SIZE.w - src[0].length) / 2), y0 = bottom - src.length;
    src.forEach((row, y) => row.forEach((c, x) => { if (c !== null) grid[y0 + y][x0 + x] = earned ? c : dark(c, up); }));
  };
  put(hidden ? data.question : data.art[a.id], SIZE.top + 1, hidden ? 2 : 0);
  put(data.feet[a.rank], SIZE.h, 0);
  return grid;
}
