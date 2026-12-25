// RESURRECTION (docs/systems/resurrection.md; numbers in data/tokenFx.json `resurrect`): the button on the defeat screen, the squad
// standing up again and its way back to the earlier floor. Kept small (user: the first version was too grand). `s` = BattleScene.
import { GAME_WIDTH, GAME_HEIGHT, CHAR_SCALE, UI } from '../../config.js';
import { uiText, drawBox, sceneFadeIn } from '../../entities/uiKit.js';
import { pixelBurst } from '../../entities/pixelBurst.js';
import { FLOOR_PIXEL } from '../../entities/floorTexture.js';
import Character from '../../entities/Character.js';
import defeat from '../../data/defeat.json';
import fx from '../../data/tokenFx.json';
import { SLOT_Y, DEPTH, DOOR_X, charScale } from './shared.js';
import * as sfx from '../../audio/sfx.js';

const F = fx.resurrect, LIGHT = Number(F.light), TOP = 1010; // above the defeat screen's dark

// The RESURRECT button, its top edge at y: the usual flat box with the gold line, two lines of words. Returns its parts.
export function resurrectButton(s, y, offer, onTap) {
  const O = defeat.offer, x = (GAME_WIDTH - O.w) / 2, mid = GAME_WIDTH / 2, g = s.add.graphics();
  const draw = (pressed) => { g.clear(); drawBox(g, x, y, O.w, O.h, { sel: true, pressed }); };
  draw(false);
  const zone = s.add.zone(x, y, O.w, O.h).setOrigin(0).setInteractive({ useHandCursor: true });
  zone.onPress(onTap);
  zone.on('pointerdown', () => draw(true)).on('pointerup', () => draw(false)).on('pointerout', () => draw(false));
  const sub = O.sub.replace('{floor}', offer.floor).replace('{n}', offer.left);
  return [g, uiText(s, mid, y + O.labelY, O.button, 'normal', UI.gold).setOrigin(0.5), uiText(s, mid, y + O.subY, sub, 'small', UI.text).setOrigin(0.5), zone];
}

// 'floors' only: the floors it will pass, drawn ahead one at a time while the defeat text is read (each is a long frame on a phone).
export function prepareFloors(s, from, to) {
  if (F.style !== 'floors') return;
  for (let i = 0; i <= from - to; i++) s.time.delayedCall(400 + i * 260, () => s.floorKey(from - i));
}

// ui = the defeat screen's things (they leave), dim = its dark. done(): the scene starts again on the earlier floor.
export function resurrectShow(s, { from, to, ui, dim }, done) {
  s.tweens.timeScale = s.time.timeScale = 1; // the same at 1X and 2X
  s.tweens.killTweensOf(ui);
  s.tweens.add({ targets: ui, alpha: 0, duration: F.clearMs, onComplete: () => ui.forEach((o) => o.setVisible(false)) });
  s.tweens.add({ targets: dim, alpha: F.dimAlpha[F.style], duration: F.clearMs });
  const views = s.state.heroes.map((h) => s.views.get(h.uid)), up = [];
  // One after another: the grave sinks away in a little dust and the hero stands there, pale at first.
  views.forEach((v, i) => s.time.delayedCall(F.clearMs + i * F.gapMs, () => {
    const g = v.grave, x = g ? g.x : v.slotX, y = g ? g.y : SLOT_Y;
    if (g) s.tweens.add({ targets: g, alpha: 0, duration: F.standMs / 2 });
    pixelBurst(s, { x, y, w: 26, colors: F.dust, count: F.dustCount, speed: [20, 80], angle: [200, 340], gravity: 160, life: [250, 500], size: [2, 4], depth: TOP });
    if (!i) sfx.play('heroBack');
    const ch = new Character(s, x, y + 6, v.unit.def).setScale(charScale(v.unit.def)).setDepth(TOP + 1).setAlpha(0);
    ch.setWash(LIGHT, 0.7);
    up.push({ ch, v });
    s.tweens.add({ targets: ch, y, alpha: 1, duration: F.standMs, ease: 'Quad.easeOut', onUpdate: (t) => ch.setWash(LIGHT, Math.round((1 - t.progress) * 7) / 10) });
  }));
  s.time.delayedCall(F.clearMs + (views.length - 1) * F.gapMs + F.standMs + F.holdMs, () => WAYS[F.style](s, from, to, up, done));
}

// Everything goes black, then `then` runs.
function toBlack(s, then) {
  const black = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000).setOrigin(0).setAlpha(0).setDepth(TOP + 20);
  s.tweens.add({ targets: black, alpha: 1, duration: F.blackMs, onComplete: then });
}

const WAYS = {
  // The screen goes dark and only the floor number runs back.
  count(s, from, to, up, done) {
    toBlack(s, () => {
      const t = uiText(s, GAME_WIDTH / 2, GAME_HEIGHT / 2, `FLOOR ${from}`, 'normal', UI.text).setOrigin(0.5).setDepth(TOP + 21);
      for (let i = 1; i <= from - to; i++) s.time.delayedCall(F.countFirstMs + (i - 1) * F.countMs, () => { t.setText(`FLOOR ${from - i}`); sfx.play('step'); if (from - i === to) t.setColor(UI.gold); });
      s.time.delayedCall(F.countFirstMs + (from - to) * F.countMs + F.countLastMs, done);
    });
  },
  // They walk back out the way they came in.
  walk(s, from, to, up, done) {
    let left = up.length;
    up.forEach(({ ch, v }, i) => {
      ch.setWash(0, 0);
      s.walkPath({ ...v, ch }, [{ x: ch.x, y: ch.y }, { x: DOOR_X, y: SLOT_Y + 70 }, { x: DOOR_X, y: GAME_HEIGHT + 90 }], { delay: i * F.walkGapMs, onDone: () => { if (!--left) toBlack(s, done); } });
    });
  },
  // They stay where they are and the floors pass under them, back to the earlier one.
  floors(s, from, to, up, done) {
    const n = from - to, strip = s.add.container(0, 0).setDepth(TOP - 5).setAlpha(0);
    for (let i = 0; i <= n; i++) strip.add(s.add.image(0, i * GAME_HEIGHT, s.floorKey(from - i)).setOrigin(0).setScale(FLOOR_PIXEL));
    s.tweens.add({ targets: strip, alpha: 1, duration: F.gatherMs });
    up.forEach(({ ch, v }) => { ch.setWash(0, 0); s.tweens.add({ targets: ch, x: v.slotX, y: SLOT_Y, duration: F.gatherMs, ease: 'Sine.easeInOut' }); });
    s.tweens.add({ targets: strip, y: -n * GAME_HEIGHT, delay: F.gatherMs, duration: F.floorsMs + n * F.floorMs, ease: 'Sine.easeInOut', onUpdate: () => { strip.y = Math.round(strip.y); }, onComplete: () => toBlack(s, done) });
  },
};

// In the new scene: out of the black. After 'floors' the squad already stands on its places, else it walks in as on every floor.
export function squadArrives(s, done) {
  sceneFadeIn(s);
  if (F.style !== 'floors') return s.enterHeroes(done);
  for (const v of s.livingHeroViews()) {
    const y = v.slotY ?? SLOT_Y;
    v.ch.setAlpha(1).setVisible(true).setPosition(v.slotX, y).setScale(CHAR_SCALE).setDepth(DEPTH.hero);
    v.ch.homeX = v.slotX;
    v.ch.homeY = y;
    s.setBarsVisible(v, true);
    s.syncBar(v);
  }
  s.time.delayedCall(F.arriveMs, done);
}
