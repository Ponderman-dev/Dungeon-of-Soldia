// The empty road after the Kraken and the castle gate at its end, on the screen (pictures: systems/roadFloors.js, data:
// floorThemes.json `road`). The mist sways, flames flicker, jellyfish float; everything sits in the floor's container, so it slides with it.
import Phaser from 'phaser';
import floorArt from '../data/floorArt.json';
import themes from '../data/floorThemes.json';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { roadLayers, gateLayers } from '../systems/roadFloors.js';
import { themeFor } from '../systems/floorThemes.js';
import { layerTexture } from './pixelLayer.js';
import * as sfx from '../audio/sfx.js';

const P = floorArt.pixel, D = themes.road, num = Number;
const palette = Object.fromEntries(Object.entries(D.palette).map(([k, c]) => [k, num(c)]));
const sizeOf = (wallH) => ({ width: Math.ceil(GAME_WIDTH / P), height: Math.ceil(GAME_HEIGHT / P), wallH: Math.round(wallH / P) });
const kept = {}; // where the lamps, jellyfish and lights of each floor are (its pictures are kept as textures)

// Makes a floor's textures. A long frame, so the reward screens before the road make them (prepareRoad).
export function roadTextures(scene, look, wallH) {
  const names = look.gate ? ['floor', 'frame', 'leaf', 'hall'] : ['back', 'front'], keys = Object.fromEntries(names.map((n) => [n, `${look.key}-${n}`]));
  if (!kept[look.key] || names.some((n) => !scene.textures.exists(keys[n]))) {
    const R = (kept[look.key] = look.gate ? gateLayers(D, sizeOf(wallH)) : roadLayers(D, look.layout, sizeOf(wallH)));
    for (const n of names) { layerTexture(scene, keys[n], R[n]); R[n] = { w: R[n].w, h: R[n].h }; }
  }
  return { R: kept[look.key], keys };
}

// No reward screen stands still on the empty floors, so the ones before the road make its pictures: one at a time from
// as many floors away as there are pictures, and all that are missing on the last one. n = the floor that comes next.
export function prepareRoad(scene, dungeon, n, wallH) {
  const T = (dungeon.floorThemes || []).find((t) => themes[t.theme].kind === 'road');
  if (!T || n > T.to || n <= T.from - (T.to - T.from + 1)) return;
  for (let f = T.from; f <= T.to; f++) { const look = themeFor(dungeon, f); if (kept[look.key]) continue; roadTextures(scene, look, wallH); if (n < T.from) return; }
}

const sprite = (rows, flip) => ({ w: rows[0].length, h: rows.length, pixels: rows.flatMap((r) => { const l = [...r].map((c) => (c === '.' ? -1 : palette[c])); return flip ? l.reverse() : l; }) });
// a soft round light in a few flat rings
const light = (r, color, strength) => { const w = r * 2 + 1, pixels = new Int32Array(w * w).fill(-1), alpha = new Float32Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - r, (y - r) * 1.15) / r; if (d < 1) { pixels[y * w + x] = num(color); alpha[y * w + x] = (strength * (Math.floor((1 - d) * 4) + 1)) / 4; } } return { w, h: w, pixels, alpha }; };

export function drawRoad(scene, container, look, wallH) {
  const { R, keys } = roadTextures(scene, look, wallH), F = D.flame, G = D.glow;
  const add = (key, x, y, origin = 0) => { const o = scene.add.image(x * P, y * P, key).setOrigin(origin).setScale(P); container.add(o); return o; };
  const glow = (name, r, color, strength, x, y) => add(layerTexture(scene, `road-glow-${name}`, light(r, color, strength)), x + 0.5, y + 0.5, 0.5);
  if (look.gate) add(keys.floor, 0, 0);
  else {
    // the mist sways by the scene's clock, so two floors sway as one while they slide
    const back = add(keys.back, 0, 0), M = D.mist;
    const sway = () => { back.x = Math.round(-M.sway + M.sway * Math.sin(scene.time.now / M.swayMs)) * P; };
    sway(); scene.events.on('update', sway); back.once('destroy', () => scene.events.off('update', sway));
    add(keys.front, 0, 0);
  }
  const gate = look.gate ? new GreatGate(scene, container, add, keys, R) : null;
  for (const [kind, x, y] of R.lamps || R.braziers) {
    const rows = D.live[`${kind}Flame`], frames = [false, true].map((f) => layerTexture(scene, `road-${kind}-${f ? 1 : 0}`, sprite(rows, f)));
    const g = glow(kind, F[`${kind}Radius`], F.color, F.alpha, x + (rows[0].length >> 1), y - rows.length + 1);
    scene.tweens.add({ targets: g, alpha: 0.75, duration: 300 + Math.random() * 120, yoyo: true, repeat: -1 });
    const flame = add(frames[0], x, y - rows.length);
    const tick = scene.time.addEvent({ delay: F.frameMs, loop: true, startAt: Math.random() * F.frameMs, callback: () => { if (flame.active) flame.setTexture(frames[Math.random() < 0.4 ? 1 : 0]); } });
    flame.once('destroy', () => tick.remove());
  }
  // floating things move by whole art pixels
  const float = (parts, dx, dy, ms) => { const from = parts.map((o) => [o.x, o.y]), k = { t: Math.random() * 6 }; const tw = scene.tweens.add({ targets: k, t: k.t + Math.PI * 2, duration: ms, repeat: -1, onUpdate: () => parts.forEach((o, i) => { o.x = from[i][0] + Math.round(Math.sin(k.t) * dx) * P; o.y = from[i][1] + Math.round(Math.cos(k.t) * dy) * P; }) }); parts[0].once('destroy', () => tw.remove()); };
  for (const [x, y] of R.jellies || []) float([glow('jelly', G.jellyRadius, G.color, G.jellyAlpha, x + 2, y + 2), add(layerTexture(scene, 'road-jelly', sprite(D.live.jelly)), x, y)], 0, 2, 4800);
  for (const [x, y] of R.motes || []) float([glow('mote', G.moteRadius, G.color, G.moteAlpha, x, y), add(layerTexture(scene, 'road-mote', { w: 1, h: 1, pixels: [num(G.mote)] }), x, y).setAlpha(0.8)], 4, 4, 11000 + Math.random() * 4000);
  return gate;
}

// The great gate: open() / close() like entities/Door.js. Two leaves turn on their outer hinges behind the arch.
class GreatGate {
  constructor(scene, container, add, keys, R) {
    const mid = Math.ceil(GAME_WIDTH / P) / 2, half = D.gate.half;
    this.scene = scene; this.container = container; this.isOpen = false;
    add(keys.hall, mid - half, 0);
    this.leaves = [-1, 1].map((side) => {
      const leaf = scene.add.container((side < 0 ? mid - half : mid + half + 1) * P, 0), img = () => scene.add.image(0, 0, keys.leaf).setOrigin(1, 0).setScale(P);
      const shadow = img().setTint(0x000000).setTintMode(Phaser.TintModes.FILL).setAlpha(0);
      leaf.add([img(), shadow]); leaf.shadow = shadow; leaf.side = side; leaf.setScale(side, 1); // the left leaf is the right one mirrored
      container.add(leaf); return leaf;
    });
    add(keys.frame, mid - (R.frame.w - 1) / 2, 0);
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    const A = floorArt.door.anim, ms = D.gate.swingMs;
    for (const leaf of this.leaves) {
      this.scene.tweens.add({ targets: leaf, x: leaf.x + A.rattlePx * leaf.side, duration: A.rattleMs / (A.rattles * 2), yoyo: true, repeat: A.rattles - 1 });
      this.scene.tweens.add({ targets: leaf, scaleX: leaf.side * D.gate.openScale, delay: A.rattleMs, duration: ms, ease: 'Cubic.easeIn' });
      this.scene.tweens.add({ targets: leaf.shadow, alpha: A.shadeAlpha, delay: A.rattleMs, duration: ms, ease: 'Cubic.easeIn' });
    }
    this.scene.time.delayedCall(A.soundDelayMs, () => this.isOpen && sfx.play('doorOpen'));
    this.scene.time.delayedCall(A.rattleMs + ms, () => { if (!this.isOpen || !this.container.active) return; this.scene.cameras.main.shake(A.shakeMs * 2, A.shakeIntensity); sfx.play('gateSlam'); });
  }

  close() {
    this.isOpen = false;
    for (const leaf of this.leaves) { this.scene.tweens.killTweensOf([leaf, leaf.shadow]); leaf.setScale(leaf.side, 1); leaf.shadow.setAlpha(0); }
  }
}
