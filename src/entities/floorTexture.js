// Makes (once) the pixel-art texture of a floor (systems/floorArt.js) and returns its key. Draw it with
// scene.add.image(0, 0, key).setOrigin(0).setScale(floorArt.pixel). One texture per tile colour and variant.
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import floorArt from '../data/floorArt.json';
import { floorArtPixels } from '../systems/floorArt.js';
import { themePixels } from '../systems/floorThemes.js';

export const FLOOR_PIXEL = floorArt.pixel;

// CLOSE-UP (session 55, user: the squad screen is a close-up view): the same floor drawn with bigger pixels (`pixel`
// screen px per art px). Pillars and torches are moved so they stay at the same screen spot; no props (user).
export function floorArtAt(pixel) {
  if (pixel === floorArt.pixel) return floorArt;
  const k = floorArt.pixel / pixel, at = (v) => Math.round(v * k);
  const D = floorArt.decor;
  return { ...floorArt, pillars: { ...floorArt.pillars, x: floorArt.pillars.x.map(at) }, torchPillars: floorArt.torchPillars.map(at),
    decor: { ...D, props: null } }; // no barrels / crates on the squad screen (user)
}

// props = false: no random barrels / crates / chest (SPECIAL ROOM floors, session 77, user: the room's own decorations
// overlapped them; the room's props and decorations stand there instead).
export function floorTextureKey(scene, tint, variant, wallH, pixel = floorArt.pixel, { props = true } = {}) {
  const base = floorArtAt(pixel);
  const art = props ? base : { ...base, decor: { ...base.decor, props: null } };
  // (a wall other than the usual 200px, e.g. the squad screen's taller one, gets its own texture)
  const key = `floorArt-${tint}-${variant}${pixel === floorArt.pixel ? '' : `-x${pixel}`}${wallH === 200 ? '' : `-w${wallH}`}${props ? '' : '-np'}`;
  if (scene.textures.exists(key)) return key;
  const width = Math.ceil(GAME_WIDTH / pixel);
  const height = Math.ceil(GAME_HEIGHT / pixel);
  const seed = (Number(tint) ^ Math.imul(variant + 1, 2654435761)) >>> 0;
  return picture(scene, key, floorArtPixels(art, { width, height, wallH: Math.round(wallH / pixel), tint, seed }));
}

// A floor that looks different (systems/floorThemes.js: the way to a boss, the catacombs after 100). look = themeFor(...).
export function themeTextureKey(scene, look, wallH) {
  const key = `floorTheme-${look.key}`, P = floorArt.pixel;
  if (scene.textures.exists(key)) return key;
  return picture(scene, key, themePixels(look, floorArt, { width: Math.ceil(GAME_WIDTH / P), height: Math.ceil(GAME_HEIGHT / P), wallH: Math.round(wallH / P) }));
}

function picture(scene, key, { width, height, pixels }) {
  const tex = scene.textures.createCanvas(key, width, height);
  const img = tex.context.createImageData(width, height);
  pixels.forEach((c, i) => {
    img.data[i * 4] = (c >> 16) & 255;
    img.data[i * 4 + 1] = (c >> 8) & 255;
    img.data[i * 4 + 2] = c & 255;
    img.data[i * 4 + 3] = 255;
  });
  tex.context.putImageData(img, 0, 0);
  tex.refresh();
  return key;
}

// A window-sized piece of the battle floor (below the wall), as an image cropped to (x, y, w, h) on screen.
// wallH must be the battle floors' wall height: the texture is shared by key.
export function floorCrop(scene, tint, wallH, x, y, w, h) {
  const P = floorArt.pixel;
  const img = scene.add.image(0, y - Math.round(GAME_HEIGHT / 2 / P) * P, floorTextureKey(scene, tint, 0, wallH)).setOrigin(0).setScale(P);
  img.setCrop(x / P, (y - img.y) / P, w / P, h / P);
  return img;
}
