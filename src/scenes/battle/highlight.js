// Part of BattleScene (mixed into its prototype at the bottom of ../BattleScene.js; `this` is the scene).
// HERO HIGHLIGHT: in a crowded fight every living hero gets a bright line round its body in its own colour, drawn over
// EVERYTHING on the field (effects, numbers, item icons), so the squad is never lost (docs/systems/effects.md).
import Phaser from 'phaser';
import combatRules from '../../data/combat.json';
import { DEPTH } from './shared.js';
import { crowded, brightColor } from '../../systems/readable.js';

const H = combatRules.heroHighlight;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const highlightMethods = {
  // Called in create(), after the heroes: it must run after each body was put on its pose (Character.syncParts, same event).
  startHighlight() {
    this.lineTex = new Map(); // hero uid -> its own small picture of the line
    this.lineOn = false;
    this.lineAlpha = 0;
    const draw = () => this.drawHighlight();
    this.events.on('prerender', draw);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off('prerender', draw);
      this.lineTex.clear(); // (the pictures themselves go with the scene)
    });
  },

  drawHighlight() {
    if (!this.game.renderer.gl) return;
    const S = this.state;
    const others = S.enemies.filter((u) => u.alive).length + S.minions.filter((u) => u.alive).length;
    this.lineOn = this.mode === 'fighting' && crowded(others, this.lineOn, H);
    const step = this.game.loop.delta / H.fadeMs;
    this.lineAlpha = Phaser.Math.Clamp(this.lineAlpha + (this.lineOn ? step : -step), 0, 1);
    for (const h of S.heroes) {
      const v = this.views.get(h.uid);
      let rt = this.lineTex.get(h.uid);
      if (!(this.lineAlpha > 0) || !h.alive || !v || !v.ch.active || !v.ch.visible) { if (rt) rt.setVisible(false); continue; }
      if (!rt) {
        rt = this.add.renderTexture(0, 0, H.boxPx, H.boxPx).setOrigin(0).setDepth(DEPTH.highlight);
        rt.setTintMode(Phaser.TintModes.FILL).setTint(H.colors[h.def.id] ? Number(H.colors[h.def.id]) : brightColor(Number(h.def.color), H.towardsWhite));
        this.lineTex.set(h.uid, rt);
      }
      const x = Math.round(v.ch.x - H.boxPx / 2), y = Math.round(v.ch.y - H.boxPx / 2);
      rt.setPosition(x, y).setVisible(true).setAlpha(this.lineAlpha * H.alpha);
      // The body one pixel to each side, then the body itself cut out: only the line round it is left (the picture is
      // shown filled with the hero's one colour).
      rt.clear();
      for (const [dx, dy] of SIDES) this.stampBody(rt, v.ch, dx * H.widthPx - x, dy * H.widthPx - y, false);
      this.stampBody(rt, v.ch, -x, -y, true);
      rt.render();
    }
  },

  // Every part of a body onto `rt`, moved by (dx, dy); cut = take it out of the picture instead.
  stampBody(rt, ch, dx, dy, cut) {
    for (const part of Object.values(ch.parts)) {
      const img = part.image;
      if (!img.visible) continue;
      const d = img.getWorldTransformMatrix().decomposeMatrix();
      rt.stamp(img.texture.key, null, Math.round(d.translateX) + dx, Math.round(d.translateY) + dy, {
        rotation: d.rotation, scaleX: d.scaleX, scaleY: d.scaleY, originX: img.originX, originY: img.originY,
        blendMode: cut ? Phaser.BlendModes.ERASE : Phaser.BlendModes.NORMAL,
      });
    }
  },
};
