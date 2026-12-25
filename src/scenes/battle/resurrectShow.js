// THE RESURRECTION SHOW (docs/systems/resurrection.md; numbers in data/tokenFx.json `resurrect`): the button on the defeat
// screen, the squad rising from its graves and going back down the floors, and its landing in the new scene. `s` = BattleScene.
import { GAME_WIDTH, GAME_HEIGHT, CHAR_SCALE, UI } from '../../config.js';
import { uiText, hexNum } from '../../entities/uiKit.js';
import { pixelBurst } from '../../entities/pixelBurst.js';
import { FLOOR_PIXEL } from '../../entities/floorTexture.js';
import Character from '../../entities/Character.js';
import seeker from '../../data/seeker.json';
import defeat from '../../data/defeat.json';
import fx from '../../data/tokenFx.json';
import { SLOT_Y, DEPTH, charScale } from './shared.js';
import * as sfx from '../../audio/sfx.js';

const F = fx.resurrect, LIGHT = Number(F.light), CORE = Number(F.core), TOP = 1010; // above the defeat screen's dark
const DARK = 0x3a1c12;

// The gold RESURRECT button, its middle at the top edge y: a heart on a dark plate, where it leads, how many are left. Embers rise
// from it and a glint runs over it. Returns its container.
export function resurrectButton(s, y, offer, onTap) {
  const O = defeat.offer, w = O.w, h = O.h, x = (GAME_WIDTH - w) / 2, box = s.add.container(x, y), body = s.add.container(0, 0);
  const glow = s.add.graphics();
  for (const [grow, a] of [[14, 0.08], [9, 0.14], [4, 0.3]]) glow.fillStyle(LIGHT, a).fillRect(-grow, -grow, w + grow * 2, h + grow * 2);
  s.tweens.add({ targets: glow, alpha: 0.35, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  const g = s.add.graphics();
  g.fillStyle(0xa86a24, 1).fillRect(0, 0, w, h).fillStyle(hexNum(UI.gold), 1).fillRect(2, 2, w - 4, h - 8).fillStyle(0xffe9a8, 1).fillRect(2, 2, w - 4, 3);
  g.fillStyle(0xa86a24, 1).fillRect(12, 11, 44, 44).fillStyle(DARK, 1).fillRect(14, 13, 40, 40);
  const heart = s.add.graphics().setPosition(34, 34).fillStyle(0xff7a6a, 1);
  seeker.icons.heart.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'w') heart.fillRect(i * 3 - 15, j * 3 - 15, 3, 3); }));
  s.tweens.add({ targets: heart, scale: 1.14, duration: 260, yoyo: true, repeat: -1, repeatDelay: 380, ease: 'Quad.easeOut' });
  const dark = '#3a1c12', left = O.left.replace('{n}', offer.left);
  const tag = uiText(s, w - 13, 13, left, 'small', '#ffe9a8').setOrigin(1, 0);
  g.fillStyle(DARK, 1).fillRect(w - 19 - tag.width, 8, tag.width + 11, 18);
  const glint = s.add.graphics().fillStyle(0xffffff, 0.45).fillRect(0, 2, 8, h - 8).fillRect(12, 2, 3, h - 8).setAlpha(0);
  s.tweens.add({ targets: glint, x: { from: 60, to: w - 18 }, alpha: { from: 1, to: 0.2 }, duration: 520, repeat: -1, repeatDelay: 1700, onRepeat: () => glint.setAlpha(1), onUpdate: (t) => { if (t.progress >= 1) glint.setAlpha(0); } });
  body.add([g, heart, glint, tag, uiText(s, 68, 32, O.button, 'normal', dark).setOrigin(0, 0.5), uiText(s, 69, 50, O.sub.replace('{floor}', offer.floor), 'small', dark).setOrigin(0, 0.5)]);
  const zone = s.add.zone(0, 0, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
  zone.onPress(onTap);
  zone.on('pointerdown', () => body.setY(3)).on('pointerup', () => body.setY(0)).on('pointerout', () => body.setY(0));
  box.add([glow, body, zone]);
  s.time.addEvent({ delay: 260, loop: true, callback: () => { if (box.active && box.alpha === 1) box.addAt(pixelBurst(s, { x: w / 2, y: 4, w: w - 10, h: 0, colors: [LIGHT, CORE, 0xe8a04a], count: 3, speed: [20, 60], angle: [255, 285], life: [600, 1300], size: [2, 4] }), 0); } });
  return box;
}

// The floors it will pass, drawn ahead one at a time while the defeat text is read (each is a long frame on a phone).
export function prepareFloors(s, from, to) {
  for (let i = 0; i <= from - to; i++) s.time.delayedCall(400 + i * 260, () => s.floorKey(from - i));
}

// A column of light standing on (x, y), k = 0..1 how wide it is open.
function drawBeam(g, x, y, k) {
  for (const [share, a, c] of [[1, 0.14, LIGHT], [0.66, 0.24, LIGHT], [0.38, 0.45, LIGHT], [0.2, 0.85, CORE]]) {
    const w = Math.round((F.beamW * share * k) / 4) * 4;
    if (w) g.fillStyle(c, a).fillRect(x - w / 2, 0, w, y).fillRect(x - w / 2 - 6, y, w + 12, 4).fillRect(x - w / 2, y + 4, w, 4);
  }
}

// ui = the defeat screen's things (they leave), dim = its dark. done() when all is white: the scene can start again.
export function resurrectShow(s, { from, to, ui, dim }, done) {
  s.tweens.timeScale = s.time.timeScale = 1; // the same show at 1X and 2X
  const later = (ms, fn) => s.time.delayedCall(ms, fn), views = s.state.heroes.map((h) => s.views.get(h.uid));
  for (const o of ui) s.tweens.killTweensOf(o);
  s.tweens.add({ targets: ui, alpha: 0, duration: F.clearMs, onComplete: () => ui.forEach((o) => o.setVisible(false)) });
  s.tweens.add({ targets: dim, alpha: 0.8, duration: F.clearMs });
  // 1. Light falls on each grave, it bursts, the hero rises out of it, white hot at first.
  const beams = s.add.graphics().setDepth(TOP), open = views.map(() => 0);
  const spots = views.map((v) => (v.grave ? { x: v.grave.x, y: v.grave.y } : { x: v.slotX, y: SLOT_Y }));
  const redraw = () => { beams.clear(); open.forEach((k, i) => { if (k > 0) drawBeam(beams, spots[i].x, spots[i].y, k); }); };
  const risen = [];
  views.forEach((v, i) => later(F.clearMs + i * F.gapMs, () => {
    const { x, y } = spots[i], grave = v.grave;
    if (grave) grave.setDepth(TOP + 1).setVisible(true);
    s.tweens.addCounter({ from: 0, to: 1, duration: F.beamMs, ease: 'Back.easeOut', onUpdate: (t) => { open[i] = t.getValue(); redraw(); } });
    sfx.play('grace', F.pitches[i % 3]);
    pixelBurst(s, { x, y: y - 40, w: F.beamW, h: 80, colors: [LIGHT, CORE], count: 26, speed: [40, 130], angle: [262, 278], life: [500, 1300], size: [2, 4], depth: TOP + 3 });
    s.tweens.addCounter({ from: 0, to: 1, duration: F.crackMs, onUpdate: (t) => { if (grave) grave.x = x + Math.round((Math.random() * 2 - 1) * 4 * t.getValue()); }, onComplete: () => {
      if (grave) grave.setVisible(false);
      sfx.play('levelUp', F.pitches[i % 3]);
      s.cameras.main.shake(110, 0.004);
      pixelBurst(s, { x, y: y - 16, w: 26, h: 30, colors: [...F.stone, LIGHT], count: 34, speed: [70, 250], angle: [200, 340], gravity: 640, life: [350, 800], size: [3, 7], depth: TOP + 3 });
      const ch = new Character(s, x, y, v.unit.def).setScale(charScale(v.unit.def)).setDepth(TOP + 2);
      risen.push({ ch, v });
      ch.setWash(CORE, 1);
      s.tweens.add({ targets: ch, y: y - F.risePx, duration: F.riseMs, ease: 'Cubic.easeOut', onUpdate: (t) => ch.setWash(CORE, Math.max(0, Math.round((1 - t.progress * 1.3) * 10) / 10)) });
    } });
  }));
  const up = F.clearMs + (views.length - 1) * F.gapMs + F.crackMs + F.riseMs + F.holdMs;
  later(up, () => {
    s.tweens.addCounter({ from: 1, to: 0, duration: 260, onUpdate: (t) => { open.fill(t.getValue()); redraw(); } });
    risen.forEach(({ ch, v }) => { ch.setWash(0, 0); s.tweens.add({ targets: ch, x: v.slotX, y: F.hoverY, duration: F.gatherMs, ease: 'Sine.easeInOut' }); });
    fallBack(s, from, to, risen, done);
  });
}

// 2. Back down the dungeon: every floor passed lies under the one after it, so they rush upwards, the counter runs back.
function fallBack(s, from, to, risen, done) {
  const n = from - to, strip = s.add.container(0, 0).setDepth(TOP - 5).setAlpha(0);
  for (let i = 0; i <= n; i++) strip.add(s.add.image(0, i * GAME_HEIGHT, s.floorKey(from - i)).setOrigin(0).setScale(FLOOR_PIXEL));
  s.tweens.add({ targets: strip, alpha: 1, duration: F.gatherMs });
  const count = uiText(s, GAME_WIDTH / 2, F.counterY, `FLOOR ${from}`, 'big', UI.gold, { stroke: '#2a1a10', strokeThickness: 6 }).setOrigin(0.5).setDepth(TOP + 6).setAlpha(0);
  s.tweens.add({ targets: count, alpha: 1, duration: F.gatherMs });
  const streaks = s.add.graphics().setDepth(TOP - 4), lines = Array.from({ length: F.streaks }, () => ({ x: Math.floor(Math.random() * (GAME_WIDTH / 4)) * 4, y: Math.random() * GAME_HEIGHT, k: 0.6 + Math.random() }));
  let shown = from, last = 0;
  const land = () => {
    streaks.clear();
    // 3. Down onto the floor, and everything goes white.
    s.tweens.add({ targets: risen.map((r) => r.ch), y: SLOT_Y, duration: F.dropMs, ease: 'Quad.easeIn' });
    const white = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff).setOrigin(0).setAlpha(0).setDepth(TOP + 20);
    s.tweens.add({ targets: white, alpha: 1, delay: F.dropMs - 60, duration: F.whiteMs, onComplete: () => s.time.delayedCall(30, done) });
  };
  s.time.delayedCall(F.gatherMs, () => {
    if (!n) return land();
    sfx.play('descend');
    s.tweens.addCounter({ from: 0, to: n * GAME_HEIGHT, duration: Math.max(F.minFloorsMs, n * F.floorMs), ease: 'Cubic.easeInOut', onUpdate: (t) => {
      const at = t.getValue(), speed = at - last;
      last = at;
      strip.y = -Math.round(at);
      streaks.clear();
      if (speed > 8) for (const l of lines) {
        l.y -= speed * l.k;
        if (l.y < -speed * 3) l.y = GAME_HEIGHT + Math.random() * 200;
        streaks.fillStyle(CORE, 0.28).fillRect(l.x, Math.round(l.y), 2, Math.min(260, speed * 2.4 * l.k));
      }
      risen.forEach(({ ch }, i) => { ch.y = F.hoverY - Math.min(22, speed * 0.25) + Math.round(Math.sin(at / 170 + i * 2) * 4); });
      const f = from - Math.round(at / GAME_HEIGHT);
      if (f !== shown) {
        shown = f;
        sfx.play('rewardCard', 0.9 + (from - f) * 0.12);
        count.setText(`FLOOR ${f}`).setScale(1.35);
        s.tweens.add({ targets: count, scale: 1, duration: 160, ease: 'Quad.easeOut' });
      }
    }, onComplete: land });
  });
}

// In the new scene, instead of walking in: out of the white the squad lands on its places.
export function landSquad(s, done) {
  s.cameras.main.flash(F.landFlashMs, 255, 255, 255);
  s.cameras.main.shake(...F.landShake);
  sfx.play('gateSlam');
  for (const v of s.livingHeroViews()) {
    const y = v.slotY ?? SLOT_Y;
    v.ch.setAlpha(1).setVisible(true).setPosition(v.slotX, y).setScale(CHAR_SCALE).setDepth(DEPTH.hero);
    v.ch.homeX = v.slotX;
    v.ch.homeY = y;
    s.setBarsVisible(v, true);
    s.syncBar(v);
    pixelBurst(s, { x: v.slotX, y, w: 40, colors: [LIGHT, CORE, 0x8a8a96], count: F.landSparks, speed: [60, 230], angle: [195, 345], gravity: 520, life: [300, 800], size: [2, 6], depth: DEPTH.popup });
  }
  const O = defeat.offer, b = s.banner;
  b.setText(O.banner).setColor(UI.gold).setScale(1.8).setAlpha(0);
  s.tweens.add({ targets: b, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
  s.time.delayedCall(O.bannerMs, () => { b.setColor('#ffffff'); if (b.text === O.banner) b.setText(''); });
  s.time.delayedCall(F.landWaitMs, done);
}
