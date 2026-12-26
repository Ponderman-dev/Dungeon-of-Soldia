// A trophy's picture as a texture (made once per achievement and state); returns its key.
import trophies from '../data/trophies.json';
import { trophyGrid, SIZE } from '../systems/trophies.js';

export function trophyKey(scene, a, earned) {
  const key = `trophy-${!earned && a.floor ? 'boss-' + a.rank : a.id}-${earned ? 1 : 0}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, SIZE.w, SIZE.h);
    trophyGrid(trophies, a, earned).forEach((row, y) => row.forEach((c, x) => {
      if (c === null) return;
      tex.context.fillStyle = '#' + c.toString(16).padStart(6, '0');
      tex.context.fillRect(x, y, 1, 1);
    }));
    tex.refresh();
  }
  return key;
}
