// RESURRECTION (docs/systems/resurrection.md; numbers in data/tokenFx.json `resurrect`): the button on the defeat screen, the squad
// standing up again and its way back to the earlier floor. Kept small (user: the first version was too grand). `s` = BattleScene.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { uiText, drawBox } from '../../entities/uiKit.js';
import { pixelBurst } from '../../entities/pixelBurst.js';
import Character from '../../entities/Character.js';
import defeat from '../../data/defeat.json';
import fx from '../../data/tokenFx.json';
import { SLOT_Y, charScale } from './shared.js';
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

// ui = the defeat screen's things (they leave), dim = its dark. done(): the scene starts again on the earlier floor.
export function resurrectShow(s, { from, to, ui, dim }, done) {
  s.tweens.timeScale = s.time.timeScale = 1; // the same at 1X and 2X
  s.tweens.killTweensOf(ui);
  s.tweens.add({ targets: ui, alpha: 0, duration: F.clearMs, onComplete: () => ui.forEach((o) => o.setVisible(false)) });
  s.tweens.add({ targets: dim, alpha: F.dimAlpha, duration: F.clearMs });
  const views = s.state.heroes.map((h) => s.views.get(h.uid));
  // One after another: the grave sinks away in a little dust and the hero stands there, pale at first.
  views.forEach((v, i) => s.time.delayedCall(F.clearMs + i * F.gapMs, () => {
    const g = v.grave, x = g ? g.x : v.slotX, y = g ? g.y : SLOT_Y;
    if (g) s.tweens.add({ targets: g, alpha: 0, duration: F.standMs / 2 });
    pixelBurst(s, { x, y, w: 26, colors: F.dust, count: F.dustCount, speed: [20, 80], angle: [200, 340], gravity: 160, life: [250, 500], size: [2, 4], depth: TOP });
    if (!i) sfx.play('heroBack');
    const ch = new Character(s, x, y + 6, v.unit.def).setScale(charScale(v.unit.def)).setDepth(TOP + 1).setAlpha(0);
    ch.setWash(LIGHT, 0.7);
    s.tweens.add({ targets: ch, y, alpha: 1, duration: F.standMs, ease: 'Quad.easeOut', onUpdate: (t) => ch.setWash(LIGHT, Math.round((1 - t.progress) * 7) / 10) });
  }));
  s.time.delayedCall(F.clearMs + (views.length - 1) * F.gapMs + F.standMs + F.holdMs, () => countBack(s, from, to, done));
}

// The screen goes black and only the floor number runs back; in the new scene the squad walks in as on every floor.
function countBack(s, from, to, done) {
  const black = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000).setOrigin(0).setAlpha(0).setDepth(TOP + 20);
  s.tweens.add({ targets: black, alpha: 1, duration: F.blackMs, onComplete: () => {
    const t = uiText(s, GAME_WIDTH / 2, GAME_HEIGHT / 2, `FLOOR ${from}`, 'normal', UI.text).setOrigin(0.5).setDepth(TOP + 21);
    for (let i = 1; i <= from - to; i++) s.time.delayedCall(F.countFirstMs + (i - 1) * F.countMs, () => { t.setText(`FLOOR ${from - i}`); sfx.play('step'); if (from - i === to) t.setColor(UI.gold); });
    s.time.delayedCall(F.countFirstMs + (from - to) * F.countMs + F.countLastMs, done);
  } });
}
