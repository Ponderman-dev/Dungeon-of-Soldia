// LOADING (session 58, user: 'pages drop fps the first time, can we do a loading first?'). Every pixel picture in the
// game (hero / enemy parts, skill / item / status icons, banners, the menu floor) is made the FIRST time a page needs
// it, so the first visit to the Heroes page, the glossary card or 'Who gets it?' stuttered (measured: one 250-370 ms
// frame at 4x slower CPU; the second visit was smooth). BootScene runs these steps behind a loading bar instead:
// each step makes its pictures once (they are shared by key, so the pages just find them later).
import Phaser from 'phaser';
import Character from './Character.js';
import { skillIconKey } from './skillIconTexture.js';
import { itemIconKey, bareIconKey } from './itemIconTexture.js';
import { statusIconKey } from './statusIconTexture.js';
import { popFontKey, popPx, smallFontKey } from './popFont.js';
import combatRules from '../data/combat.json';
import { floorTextureKey } from './floorTexture.js';
import { layerTexture } from './pixelLayer.js';
import { warmCamp } from './campLayers.js';
import { doorArtLayers } from '../systems/doorArt.js';
import { torchLayers } from '../systems/torchArt.js';
import { heroBanner, hasBanner, heroScene, hasScene } from './heroBanner.js';
import { profileBannerKey, profileBannerIds } from './profileBanner.js';
import { uiText } from './uiKit.js';
import { lookDef } from '../systems/looks.js';
import heroes from '../data/heroes.json';
import enemies from '../data/enemies.json';
import minions from '../data/minions.json';
import roomProps from '../data/roomProps.json';
import skills from '../data/skills.json';
import items from '../data/items.json';
import statusIcons from '../data/statusIcons.json';
import shop from '../data/shop.json';
import dungeons from '../data/dungeons.json';
import floorArt from '../data/floorArt.json';

const defsOf = (o) => Object.entries(o).filter(([k, v]) => !k.startsWith('_') && v && typeof v === 'object' && v.parts).map(([, v]) => v);
const MENU_WALL_H = 200; // the menu pages' floor (floorCrop) and the battle floors share this wall height

// Makes a character once (its part pictures stay in the texture cache), then throws the object away.
const makeChar = (scene, def) => { try { new Character(scene, -200, -200, def).destroy(); } catch (e) { /* a bad def must never stop the game */ } };

// The warm-up as small steps (each a function), so the loading bar can move between them.
export function warmUpSteps(scene) {
  const steps = [];
  for (const def of heroes) steps.push(() => makeChar(scene, def));
  for (const look of shop.looks || []) {
    const def = heroes.find((h) => h.id === look.hero);
    if (def) steps.push(() => makeChar(scene, lookDef(def, look)));
  }
  for (const def of [...defsOf(enemies), ...defsOf(minions), ...defsOf(roomProps)]) steps.push(() => makeChar(scene, def));
  steps.push(() => {
    for (const id of Object.keys(skills)) skillIconKey(scene, id);
    for (const h of heroes) skillIconKey(scene, 'passive_' + h.id);
  });
  steps.push(() => { for (const [id, it] of Object.entries(items)) { itemIconKey(scene, id, it.rarity); bareIconKey(scene, id); } });
  steps.push(() => { for (const id of Object.keys(statusIcons)) if (!id.startsWith('_')) statusIconKey(scene, id); });
  // The fight's floating numbers: one bitmap font per size (popText's sizes: 14, 20 and the skill number size).
  steps.push(() => { for (const px of new Set([14, 20, combatRules.skillFx.numberSizePx])) popFontKey(scene, popPx(px)); smallFontKey(scene); });
  // The floors: every battle floor of the dungeon (each colour x each variant: 24, then they repeat; the first is
  // also the menu pages' floor). Made on the walk to a new floor before, a small stutter at the door.
  for (let v = 0; v < floorArt.variants; v++) for (const tint of dungeons.A.tileColors) steps.push(() => floorTextureKey(scene, tint, v, MENU_WALL_H));
  // The camp: its floor, darkness, props, fire and tab icons (made as the title slid away before, a long frame).
  steps.push(() => warmCamp(scene));
  // The squad screen's room (first visit: its close-up floor, the doors and the wall torches were made as the page
  // slid in, a long frame): the same pictures by the same keys (SquadScene.drawRoom, Door.js, wallTorches.js).
  steps.push(() => floorTextureKey(scene, dungeons.A.tileColors[0], 0, MENU_WALL_H, floorArt.closeUpPixel));
  steps.push(() => {
    for (const big of [true, false]) {
      const L = doorArtLayers(floorArt.door, big), kind = big ? 'big' : 'small';
      for (const name of ['frame', 'hole', 'leaf', ...(big ? ['extras'] : [])]) layerTexture(scene, `door-${kind}-${name}`, L[name]);
    }
    const T = torchLayers(floorArt.torch);
    layerTexture(scene, 'torch-glow', T.glow);
    layerTexture(scene, 'torch-holder', T.holder);
    T.flames.forEach((f, i) => layerTexture(scene, `torch-flame-${i}`, f));
  });
  // The Profile banners (crops of the title forest: working the forest out is slow, ~80 ms).
  for (const id of profileBannerIds()) steps.push(() => profileBannerKey(scene, id));
  // Banners are PNGs decoded by the browser: wait for each one.
  const picture = (key, img) => new Promise((done) => {
    const check = (n) => { if (scene.textures.exists(key) || n > 200) { img.destroy(); done(); } else setTimeout(() => check(n + 1), 10); };
    check(0);
  });
  steps.push(() => Promise.all(heroes.map((h) => (hasScene(h.id) ? picture('scene_' + h.id, heroScene(scene, h.id, -900, -900, 1)) : hasBanner(h.id) ? picture('banner_' + h.id, heroBanner(scene, h.id, -400, -400, 1, 1, 1)) : null))));
  // Text: the font's letters in every text size, drawn once.
  steps.push(() => { for (const size of ['small', 'normal', 'big']) uiText(scene, -400, -400, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 +-%/>.,:!?()', size).destroy(); });
  // The graphics card's drawing programs (shaders), one per texture count (below).
  const r = scene.game.renderer;
  for (let n = 1; n <= ((r && r.maxTextures) || 0); n++) steps.push(() => warmShader(scene.game, n));
  return steps;
}

// SHADERS (session 75, user: 'STUPIDLY FPS DROPS after the reward screen'): Phaser draws up to maxTextures (16 on
// most phones) different pictures in one go, and it builds a separate shader for each NUMBER of pictures (1 to 16)
// the first time that number comes up. On the walk through the door two floors are on screen at once, so new high
// numbers (13, 14, 15) came up there, and the game stopped to build a shader (very slow on a phone). Building all of
// them now, behind the loading bar, means none is built in play. (Phaser 4.2 internals: BatchHandlerQuad; skipped
// safely if they change.)
export function warmShader(game, n) {
  try {
    const node = game.renderer && game.renderer.renderNodes && game.renderer.renderNodes.getNode('BatchHandlerQuad');
    if (!node || !node.programManager || typeof node.finalizeTextureCount !== 'function') return;
    node.finalizeTextureCount(n);
    node.programManager.getCurrentProgramSuite();
  } catch (e) { /* a warm-up must never stop the game */ }
}

// Every picture made so far, drawn ONE time under the loading cover: the graphics card gets each picture now, not on
// the page that first shows it. Returns the images (destroy them after one frame has been drawn).
// One of each KIND of thing the pages draw is added too (window graphics, ovals, rectangles, a tiled backdrop, text,
// a cropped picture, a shadow-tinted one, things in a container): the first draw of each kind sets the graphics card
// up for it, which also cost a stutter on the first page that used it.
export function drawAllOnce(scene) {
  const skip = new Set(['__DEFAULT', '__MISSING', '__WHITE', '__NORMAL']);
  const keys = scene.textures.getTextureKeys().filter((k) => !skip.has(k));
  const out = keys.map((k) => scene.add.image(0, 0, k).setOrigin(0).setScale(0.05));
  const box = scene.add.container(0, 0);
  box.add([
    scene.add.graphics().fillStyle(0xffffff, 1).fillRect(0, 0, 8, 8).lineStyle(2, 0xffffff, 1).strokeRect(0, 0, 8, 8),
    scene.add.ellipse(4, 4, 8, 4, 0x000000, 0.35),
    scene.add.rectangle(0, 0, 8, 8, 0xffffff).setOrigin(0),
    scene.add.tileSprite(0, 0, 8, 8, keys[0]).setOrigin(0),
    uiText(scene, 0, 0, 'Ag', 'small'),
    scene.add.image(0, 0, keys[0]).setOrigin(0).setCrop(0, 0, 2, 2),
    scene.add.image(0, 0, keys[0]).setOrigin(0).setTint(0x1c1c26).setTintMode(Phaser.TintModes.FILL),
  ]);
  return [...out, box, ...drawEachCount(scene, keys)];
}

// The shaders warmShader built, each USED once: a graphics card finishes a shader only at its first draw, so the first
// page that happened to draw 9, 12 or 13 pictures in one go still paused (~0.1 s, Glossary / Shop, 2026-12-26). One box per
// count: that many different pictures, then a window shape (another kind of drawing, which ends the batch).
function drawEachCount(scene, keys) {
  const max = Math.min((scene.game.renderer && scene.game.renderer.maxTextures) || 0, keys.length), boxes = [];
  for (let n = 1; n <= max; n++) {
    const pics = keys.slice(0, n).map((k) => scene.add.image(0, 0, k).setOrigin(0).setScale(0.05));
    boxes.push(scene.add.container(0, 0, [...pics, scene.add.graphics().fillStyle(0xffffff, 1).fillRect(0, 0, 8, 8)]));
  }
  return boxes;
}
