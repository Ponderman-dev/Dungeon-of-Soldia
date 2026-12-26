// The Seeker Genesis Token on screen, turning (systems/seeker.js draws it; speeds in data/seeker.json `spin`).
import { layerTexture } from './pixelLayer.js';
import { tokenLayer } from '../systems/seeker.js';
import S from '../data/seeker.json';

// Its middle at (x, y): a ball of r cells, `px` screen pixels each. lit = false: dull and still (not owned). float = it also
// hangs in the air, slowly going up and down. The pictures are made once per size and shared.
export function genesisToken(scene, x, y, r, px, { lit = true, float = false } = {}) {
  const N = lit ? S.spin.frames : 1, keys = [];
  for (let i = 0; i < N; i++) {
    const key = `genesis-token-${r}-${lit ? i : 'off'}`;
    keys.push(scene.textures.exists(key) ? key : layerTexture(scene, key, tokenLayer(r, lit, i / N)));
  }
  let at = 0;
  const img = scene.add.image(x, y, keys[0]).setScale(px);
  if (!lit) return img;
  const turn = scene.time.addEvent({ delay: S.spin.frameMs, loop: true, callback: () => { at = (at + 1) % N; img.setTexture(keys[at]); } });
  const hang = float && scene.tweens.add({ targets: img, y: y - S.spin.floatPx, duration: S.spin.floatMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onUpdate: () => { img.y = Math.round(img.y); } });
  img.once('destroy', () => { turn.remove(); if (hang) hang.stop(); });
  return img;
}
