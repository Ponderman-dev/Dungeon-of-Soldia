// Part of BattleScene (mixed into its prototype at the bottom of ../BattleScene.js; `this` is the scene).
// NEREZZA THE ABYSS KRAKEN on screen: her portals (pictures: data/krakenArt.json), water shield, tentacles, whirlpool, lances and
// her order's crown (pixels: systems/krakenFx.js). Rules: systems/kraken.js; notes: docs/systems/bosses.md.
import { CHAR_SCALE, GAME_WIDTH, UI } from '../../config.js';
import krakenArt from '../../data/krakenArt.json';
import * as fx from '../../systems/krakenFx.js';
import * as sfx from '../../audio/sfx.js';
import { DEPTH } from './shared.js';

const P = krakenArt.portal, SEA = 0x5fa3b0;

export const krakenViewMethods = {
  // One texture per picture of the portal, made the first time she is met.
  portalKey(n) {
    const key = `krakenPortal${n}`;
    if (this.textures.exists(key)) return key;
    const tex = this.textures.createCanvas(key, P.w, P.h), img = tex.context.createImageData(P.w, P.h), pal = P.palette.map((c) => parseInt(c, 16));
    P.frames[n].forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const c = pal[parseInt(ch, 36)], i = (y * P.w + x) * 4;
      img.data[i] = (c >> 16) & 255; img.data[i + 1] = (c >> 8) & 255; img.data[i + 2] = c & 255; img.data[i + 3] = 255;
    }));
    tex.context.putImageData(img, 0, 0);
    tex.refresh();
    return key;
  },

  // Returns true when the event was hers.
  showKrakenEvent(e) {
    const v = e.unit && this.views.get(e.unit.uid), S = CHAR_SCALE;
    switch (e.type) {
      case 'portalsUp': {
        this.portals = this.portals && this.portals.length && this.portals[0].img.active ? this.portals : e.unit.def.waves.portals.map((p) => ({ p, img: null }));
        const now = this.time.now;
        for (const o of this.portals) {
          if (o.img && o.img.active) o.img.destroy();
          o.img = this.add.image(o.p.x, o.p.y + (P.h - P.foot) * S, this.portalKey(0)).setOrigin(0.5, 1).setScale(o.p.side * S, S).setDepth(DEPTH.hero + ((v ? v.ch.y : o.p.y - 12) + 1) / 10000).setAlpha(0);
          this.tweens.add({ targets: o.img, alpha: 1, duration: 160 });
          o.from = now; o.down = null;
          this.puff(o.p.x, o.p.y, SEA, 9);
        }
        if (v) v.tideFrom = now;
        this.cameras.main.shake(300, 0.005);
        this.bossBanner(e.wave > 1 ? `WAVE ${e.wave}` : 'THE TIDE RISES!');
        sfx.play('bossMove');
        return true;
      }
      case 'portalsDown':
        for (const o of this.portals || []) if (o.img && o.img.active && !o.down) { o.down = this.time.now; this.puff(o.p.x, o.p.y, SEA, 9); }
        this.cameras.main.shake(220, 0.004);
        if (!e.over) this.bossBanner('THE PORTALS CLOSE!');
        return true;
      case 'tideOpen':
        this.seaMarks = [];
        if (!v) return true;
        if (!e.unit.bossCast) v.ch.castCancel();
        this.addFx(fx.KRAKEN_MS.shieldFall, (q) => fx.shieldFallFx(q, this.fxBody(v)), ['boss', 'shieldFall']);
        this.popText(v, 'Shield down!', UI.fightGold, true);
        this.cameras.main.shake(180, 0.005);
        sfx.play('shieldBreak');
        return true;
      case 'armWarn': {
        const r = this.state.enemyDefs[e.at.id].arm.radius / S;
        (this.seaMarks ||= []).push({ x: e.at.x / S, y: e.at.y / S, r, from: this.time.now, ms: e.ms });
        return true;
      }
      case 'armSlam':
        if (v) v.ch.playClip('slam');
        return true;
      case 'armLand':
        this.addFx(fx.KRAKEN_MS.armSplash, (q) => fx.armSplashFx(q, e.unit.x / S, (e.unit.y + e.unit.def.arm.downPx) / S, e.unit.def.arm.radius / S), ['boss', 'armSplash']);
        this.cameras.main.shake(200, 0.007);
        return true;
      case 'poolWarn':
        e.pool.from = this.time.now;
        return true;
      case 'seaLance': {
        const tv = this.views.get(e.target.uid);
        if (!tv) return true;
        this.addFx(e.ms, (q) => (tv.ch.active ? fx.lanceFx(q, this.fxBody(tv)) : []), ['boss', 'seaLance']);
        this.time.delayedCall(e.ms, () => { if (tv.ch.active) this.addFx(fx.KRAKEN_MS.lanceHit, (q) => fx.lanceHitFx(q, this.fxBody(tv)), ['boss', 'seaLanceHit']); });
        return true;
      }
      default: return false;
    }
  },

  // A creature comes out of a portal's water, or her tentacle comes up through the floor.
  showKrakenSpawn(e) {
    const u = e.unit;
    if (this.views.has(u.uid)) return;
    const v = this.makeView(u, u.x ?? GAME_WIDTH / 2, u.y ?? 500);
    v.ch.setDepth(DEPTH.hero + v.ch.y / 10000);
    for (const part of [v.bg, v.fill, v.shieldFill, v.chipBox]) part.setDepth(DEPTH.heroBar);
    if (e.arm) { v.ch.playClip('rise'); this.cameras.main.shake(140, 0.003); }
    else { v.ch.setAlpha(0); this.tweens.add({ targets: v.ch, alpha: u.def.alpha ?? 1, duration: 260 }); this.puff(v.ch.x, v.ch.y - 10, SEA, 4); }
    this.syncBar(v);
  },

  // Every frame: the portals' water turns, her shield runs, the whirlpool turns, the order's crown bobs.
  drawKraken(now) {
    const u = this.state.enemies.find((e) => e.def.waves);
    if (!u && !this.krakenG) return;
    if (!this.krakenG || !this.krakenG.active) { this.krakenG = this.add.graphics().setDepth(DEPTH.hero - 0.5); this.krakenTopG = this.add.graphics().setDepth(DEPTH.popup - 2); this.krakenShieldG = this.add.graphics(); }
    const g = this.krakenG, top = this.krakenTopG, S = CHAR_SCALE;
    g.clear(); top.clear(); this.krakenShieldG.clear();
    const paint = (to, draws) => { for (const [x, y, w, h, c, a] of draws) to.fillStyle(c, a).fillRect(x * S, y * S, w * S, h * S); };
    for (const o of this.portals || []) {
      if (!o.img || !o.img.active) continue;
      const back = o.down === null ? null : (now - o.down) / P.openMs, up = (now - o.from) / P.openMs;
      if (back !== null && back >= 1) { this.tweens.add({ targets: o.img, alpha: 0, duration: 200, onComplete: ((i) => () => i.destroy())(o.img) }); o.img = null; continue; }
      const n = back !== null ? P.open - 1 - Math.floor(back * P.open) : up < 1 ? Math.floor(up * P.open) : P.open + (Math.floor((now - o.from) / P.frameMs) % P.loop);
      o.img.setTexture(this.portalKey(Math.max(0, n)));
    }
    this.seaMarks = (this.seaMarks || []).filter((m) => now - m.from < m.ms + 250 && u && u.alive);
    for (const m of this.seaMarks) paint(g, fx.bubblesFx(Math.min(1, (now - m.from) / m.ms), m.x, m.y, m.r, now));
    if (!u || !u.alive) return;
    const p = u.pool;
    if (p) {
      const big = Math.min(1, (now - (p.from || now)) / p.spec.warnMs), k = p.warn > 0 ? 0.35 + 0.65 * big : Math.min(1, p.left / 350);
      paint(g, fx.whirlpoolFx(p.x / S, p.y / S, (p.spec.hurtPx * 1.7) / S, k, now, p.warn <= 0));
    }
    const v = this.views.get(u.uid);
    if (v && v.ch.active && !v.ch.parentContainer && u.tideShield && u.tide.begun) { // just over her, under her portals and everyone in front
      this.krakenShieldG.setDepth(DEPTH.hero + (v.ch.y + 0.5) / 10000);
      paint(this.krakenShieldG, fx.shieldFx(this.fxBody(v), now, Math.min(1, (now - (v.tideFrom || now)) / 600)));
    }
    const m = this.state.queenMark, hv = m && this.views.get(m.hero.uid);
    if (hv && hv.ch.active) paint(top, fx.orderFx(this.fxBody(hv), m.left / m.total, now));
  },

  // The right end of her boss bar: which part of the wave it is.
  tideText(u) {
    const T = u.tide, left = (ms) => Math.max(0, Math.ceil((ms - T.at) / 1000));
    return T.part === 'wave' ? `WAVE ${T.wave || 1}: ${left(u.def.waves.ms)}` : T.part === 'clear' ? 'LAST ONES!' : `HIT HER: ${left(u.def.waves.openMs)}`;
  },
};
