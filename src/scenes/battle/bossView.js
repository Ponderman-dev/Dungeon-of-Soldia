// Part of BattleScene (mixed into its prototype at the bottom of ../BattleScene.js; `this` is the scene).
// Bosses and spawns on screen: boss events, roar, banners, Monster House banner (docs/systems/bosses.md).
import { CLIMB_MS, HOP_MS } from '../../systems/cueFx.js';
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, CHAR_SCALE, UI } from '../../config.js';
import damageTypes from '../../data/damageTypes.json';
import * as sfx from '../../audio/sfx.js';
import * as itemFx from '../../systems/itemFx.js';
import * as bossFx from '../../systems/bossFx.js';
import { IMPACT_MS } from '../../systems/hitFx.js';
import { ENEMY_Y, T, FX, DEPTH, KNIFE_MAX_Y } from './shared.js';

export const bossViewMethods = {
  // The boss's roar before a boss fight: a hard shake, a white flash, manga action lines bursting from the
  // boss over the whole screen and a huge ROAR!! that slams in (numbers: combat.json transition.bossIntro).
  bossRoar(view) {
    const B = T.bossIntro;
    const L = B.lines;
    sfx.play('bossRoar');
    this.cameras.main.shake(B.shakeMs, B.shakeIntensity);
    this.cameras.main.flash(B.flashMs, 255, 255, 255);
    const c = this.center(view);
    const fp = view.ch.parentContainer; // before the fight the boss still stands in its floor container
    if (fp) { c.x += fp.x; c.y += fp.y; }
    const far = Math.hypot(GAME_WIDTH, GAME_HEIGHT); // every line runs off the screen
    const g = this.add.graphics().setDepth(DEPTH.popup + 1);
    // Thin wedges from a ring round the boss out to the screen edge, a new random set each flicker.
    const drawLines = () => {
      g.clear().fillStyle(Number(L.color), 1);
      for (let i = 0; i < L.count; i++) {
        const a = ((i + Math.random() * 0.8) / L.count) * Math.PI * 2;
        const half = (L.widthPx * (0.35 + Math.random() * 0.65)) / 2 / far; // the angle half the wide end covers
        const r0 = L.innerPx * (1 + Math.random() * 0.6);
        g.fillTriangle(
          c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0,
          c.x + Math.cos(a - half) * far, c.y + Math.sin(a - half) * far,
          c.x + Math.cos(a + half) * far, c.y + Math.sin(a + half) * far,
        );
      }
    };
    drawLines();
    g.setAlpha(L.alpha);
    const flicker = this.time.addEvent({ delay: L.flickerMs, loop: true, callback: drawLines });
    this.tweens.add({ targets: g, alpha: 0, delay: B.roarMs * 0.7, duration: B.roarMs * 0.3, onComplete: () => { flicker.remove(); g.destroy(); } });
    // ROAR!! slams in huge over the boss (kept on screen), shakes, then fades.
    const t = this.add.text(GAME_WIDTH / 2, Phaser.Math.Clamp(c.y, 140, GAME_HEIGHT / 2), 'ROAR!!', {
      fontFamily: UI.font, fontSize: `${B.textPx}px`, color: '#ff3a2a', stroke: '#000000', strokeThickness: 10, align: 'center',
    }).setOrigin(0.5).setDepth(DEPTH.popup + 2);
    if (t.width > GAME_WIDTH - 12) t.setScale((GAME_WIDTH - 12) / t.width);
    const end = t.scale;
    t.setScale(end * 3).setAlpha(0);
    this.tweens.add({ targets: t, scale: end, alpha: 1, duration: 180, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, angle: { from: -4, to: 4 }, delay: 180, duration: 70, yoyo: true, repeat: Math.max(0, Math.floor((B.roarMs - 400) / 140)) });
    this.tweens.add({ targets: t, alpha: 0, scale: end * 1.3, delay: B.roarMs, duration: 300, onComplete: () => t.destroy() });
  },

  // ---- bosses (systems/bosses.js) -------------------------------------------------------------
  // Draws the boss moves. Returns false for events that are not boss events.
  showBossEvent(e) {
    const v = e.unit && this.views.get(e.unit.uid);
    switch (e.type) {
      case 'enemySpawn': {
        this.showEnemySpawn(e.unit, undefined, e.how, e.from);
        const bv = this.views.get(e.unit.uid), from = e.thrownBy && this.views.get(e.thrownBy.uid);
        if (!bv || !from) return true;
        // Slag bomb: it flies in an arc out of his chimney to its spot
        const dx = from.ch.x - e.unit.x, dy = from.ch.y - e.unit.y, fly = { p: 0 };
        const at = (p) => { bv.leapX = dx * (1 - p); bv.leapY = dy * (1 - p); bv.leapLift = 110 * (1 - p) + Math.sin(p * Math.PI) * 60; };
        at(0);
        this.tweens.add({ targets: fly, p: 1, duration: 420, ease: 'Sine.easeIn', onUpdate: () => at(fly.p), onComplete: () => { at(1); if (bv.ch.active) this.puff(bv.ch.x, bv.ch.y, 0xf07850, 6); } });
        return true;
      }
      // ---- Ignatius (ignatius.js) ----
      case 'forgeStage': // hotter for good: a hard shake (the banner with its name comes with the eruption)
        if (!v) return true;
        this.cameras.main.shake(320, 0.007);
        if (v.icicle) v.ch.encase(false); // he bursts out of the ice
        if (e.def.tint) this.screenGlow(Number('0x' + e.def.tint.slice(1)), e.unit.def.change.ms);
        return true;
      case 'forgeUpgrade':
        if (!v) return true;
        this.popText(v, 'Upgrade!', this.state.stageOf(e.unit).flame === 'blue' ? '#8fd4ff' : '#ffc84a', true);
        return true;
      case 'armorFall': { // that piece of iron drops off him and tumbles to the floor
        const name = v && e.unit.def.armor.parts[e.unit.def.armor.at.length - e.left - 1], part = name && v.ch.parts[name];
        if (!part) return true;
        const img = part.image, k = v.ch.scaleX, s = Math.abs(v.ch.scaleY), side = name === 'plateL' ? -1 : name === 'plateR' ? 1 : 0.4;
        const drop = this.add.image(v.ch.x + img.x * k, v.ch.y + img.y * s, img.texture.key).setOrigin(img.originX, img.originY).setScale(k, s).setDepth(v.ch.depth + 0.002);
        this.tweens.add({ targets: drop, x: drop.x + side * Math.sign(k) * 46, duration: 520, ease: 'Linear' });
        this.tweens.add({ targets: drop, y: v.ch.y + 8, angle: side * 70, duration: 520, ease: 'Quad.easeIn', onComplete: () => { this.puff(drop.x, drop.y, 0x8a7680, 6); this.cameras.main.shake(140, 0.004); } });
        this.tweens.add({ targets: drop, alpha: 0, delay: 1300, duration: 400, onComplete: () => drop.destroy() });
        sfx.play('shieldBreak');
        return true;
      }
      case 'forgeCrust':
        if (!v) return true;
        v.ch.steady = e.phase === 'change'; // no flinch, no flash while he changes
        if (e.phase === 'open') { this.popText(v, 'Cracked open!', UI.fightGold, true); this.puff(v.ch.x, v.ch.y, 0x8a7a6a, 9); this.cameras.main.shake(180, 0.005); }
        return true;
      case 'slagBoom': {
        const S = CHAR_SCALE, b = e.unit;
        this.addFx(bossFx.SLAG_BOOM_MS, (q) => bossFx.slagBoomFx(q, b.x / S, b.y / S, e.radius / S), ['boss', 'slagBoom']);
        this.cameras.main.shake(180, 0.006);
        return true;
      }
      // ---- the new enemies, batch 2 ----
      case 'burrow': // Cave Worm digs in: a dirt puff, it sinks into the floor (its bars fade with it)
        if (!v) return true;
        this.puff(v.ch.x, v.ch.y, 0x8a6a4a, 9);
        // its own sink clip: it sinks into the ground first (held on the last picture), then the mound fades
        if (v.ch.playClip('windup_worm_burrow', undefined, true)) v.burrowFade = this.tweens.add({ targets: v.ch, alpha: 0, delay: v.ch.anims.windup_worm_burrow.length, duration: 140 });
        else this.tweens.add({ targets: v.ch, alpha: 0, duration: 260 });
        return true;
      case 'surface': // ...and bursts out next to a hero
        if (!v) return true;
        this.time.delayedCall(20, () => { // after followPositions has moved it to its new spot
          this.puff(v.ch.x, v.ch.y, 0x8a6a4a, 12);
          if (v.ch.playClip('release_worm_burrow')) { if (v.burrowFade) v.burrowFade.stop(); v.ch.setAlpha(e.unit.def.alpha ?? 1); } // it shoots out of the ground
          else this.tweens.add({ targets: v.ch, alpha: e.unit.def.alpha ?? 1, duration: 120 });
          this.cameras.main.shake(90, 0.003);
        });
        return true;
      case 'harpoon': { // Drowned Harpooner: the anchor flies on its rope and hauls the hero in
        const tv = this.views.get(e.target.uid);
        if (!v || !tv) return true;
        const ms = e.hitMs + e.pullMs + 60, b = this.fxBody(v), from = { x: b.wx ?? b.x, y: b.wy ?? b.mid };
        // (a dodged throw: the rope drops as the anchor lands, there is nobody on it)
        this.addFx(ms, (q, now) => (tv.ch.active && e.unit.alive && (q * ms < e.hitMs + 80 || e.target.knock) ? bossFx.harpoonFx(q, from, this.fxBody(tv), e.hitMs / ms, now) : []), ['boss', 'harpoon']);
        return true;
      }
      case 'shellUp': return true; // Coral Titan: the hidden pose of its wind-up is held
      case 'shellOpen': // ...it bursts out again, wide open
        if (!v) return true;
        v.ch.moveRelease(e.id);
        this.puff(v.ch.x, v.ch.y, 0xffb49a, 8);
        this.popText(v, 'Exposed!', '#ff9a7a', true);
        return true;
      case 'blink': { // Blink Imp: a purple flash where it was and where it lands
        const c1 = this.add.circle(e.from.x, e.from.y - 20, 14, 0xd04a8a, 0.7).setDepth(DEPTH.popup - 1);
        this.tweens.add({ targets: c1, scale: 0.1, alpha: 0, duration: 260, onComplete: () => c1.destroy() });
        this.puff(e.from.x, e.from.y, 0xd04a8a, 6);
        this.time.delayedCall(20, () => { if (v) { this.ring(v, 0xd04a8a); this.puff(v.ch.x, v.ch.y, 0xd04a8a, 6); } });
        return true;
      }
      case 'raiseDead': // Bone Acolyte: green wisps crawl from it to the fallen one, which digs itself out (enemySpawn 'climb')
        if (v && e.risen) this.playCue('rise', v, this.views.get(e.risen.uid));
        return true;
      case 'dragonBarrier': // Morthul's crystal: the dragon's barrier closes / breaks
        if (!v) return true;
        if (e.on) this.popText(v, 'Dragon Barrier!', '#c3a4ff', true);
        else if (e.unit.alive) {
          const h = e.unit.def.height, x = v.ch.x / CHAR_SCALE, y = v.ch.y / CHAR_SCALE;
          this.addFx(600, (q) => bossFx.barrierBreakFx(h, q).map(([a, b, ...r]) => [a + x, b + y, ...r]));
          sfx.play('shieldBreak');
        }
        return true;
      case 'adapt': // Crystal Sentinel: says what it resists now (its glow in that colour is drawn in drawElites)
        if (v && e.damageType) this.popText(v, `Resists ${e.damageType}!`, damageTypes[e.damageType].color);
        return true;
      case 'revive':
        this.removeView(e.unit.uid); // its old figure may still be fading
        this.showEnemySpawn(e.unit, 0xffb040, 'climb');
        this.playCue('revived', this.views.get(e.unit.uid));
        return true;
      case 'minionRevive': if (v) { v.ch.climb(CLIMB_MS); this.playCue('revived', v); } return true; // Phoenix rises again
      case 'hatch': if (v) { this.playCue('hatched', v); v.burst = true; } return true;
      case 'dust':
        if (!v) return true;
        this.setBar(v);
        this.drawChips(v);
        this.puff(v.ch.x, v.ch.y, 0x8a8a9a, 9);
        v.heap = v.ch.collapse(); // his robe sinks to an empty heap (death clip); without one he just turns see-through
        v.heapFade = this.tweens.add({ targets: v.ch, alpha: v.heap ? 0.7 : 0.2, duration: 400, delay: v.heap ? v.ch.anims.death.length : 0 });
        this.popText(v, 'Break the crystal!', '#c8a0ff', true);
        return true;
      case 'reform':
        if (!v) return true;
        this.setBar(v);
        if (v.heapFade) v.heapFade.stop();
        if (v.heap) v.ch.rise(900); // the heap gathers itself up again
        v.heap = false;
        this.tweens.add({ targets: v.ch, alpha: e.unit.def.alpha ?? 1, duration: 400 });
        this.playCue('revived', v, null, { colors: [0x5a2c9c, 0x8a4dff, 0xd8b8ff] });
        this.cameras.main.shake(160, 0.004);
        return true;
      case 'bossSwing': // the blow of a boss move starts: it lands (`bossAbility`, the damage) `landMs` later
        if (!v) return true;
        v.ch.moveRelease(e.ability.id);
        if (e.ability.slam) v.dropTween = this.tweens.add({ targets: v, leapLift: 0, duration: Math.max(1, e.landMs), ease: 'Quad.easeIn' });
        return true;
      case 'bossAbility': {
        if (e.minor) {
          // A normal enemy's small move (Shaman's Mend, Shieldbearer's Guard, Golem's Enrage, Hound's Howl): its name pops
          // up over it and a ring in the move's colour bursts on each target. No banner, no shake.
          const a = e.ability;
          const color = a.color ? Number('0x' + a.color.slice(1)) : a.healAllies ? 0x6dff8f : a.shield ? 0x6fd0ff : 0xff8a3a;
          if (v) { this.popText(v, a.name, `#${color.toString(16).padStart(6, '0')}`);
            const clips = v.ch.def.anims || {};
            if (clips[`release_${a.id}`] || clips[`windup_${a.id}`]) { if (!a.shell) v.ch.moveRelease(a.id); } // its own clip (a shell stays shut: 'shellOpen')
            else v.ch.flash(color, 140);
          }
          if (v && a.hunt) { // Deep Angler: the lamp flares
            const L = v.ch.def.parts.lure, k = v.ch.scaleX / CHAR_SCALE, from = { x: v.ch.x / CHAR_SCALE + L.x * k, y: v.ch.y / CHAR_SCALE + L.y * Math.abs(k) };
            const hit = e.targets.map((t) => this.views.get(t.uid)).filter(Boolean).map((tv) => this.fxBody(tv));
            this.addFx(bossFx.LAMP_FLARE_MS, (q) => bossFx.lampFlareFx(q, from, hit), ['boss', 'lampFlare']);
          }
          for (const t of e.targets) this.ring(this.views.get(t.uid), color, 0.8);
          return true;
        }
        if (e.quiet) {
          for (const t of e.targets) { const tv = this.views.get(t.uid); if (tv && v) this.showProjectile(v, tv, 'lightning'); }
          if (v) v.ch.playClip(`release_${e.ability.id}`); // (Vharox calls a bolt down from the sky)
          return true;
        }
        if (v && !(v.ch.def.anims && v.ch.def.anims[`release_${e.ability.id}`])) v.ch.flash(0xff4a3a, 160); // (a move with its own clip is not flashed)
        if (v && !e.swung) v.ch.moveRelease(e.ability.id); // its release clip (if it has one; `swung` = already on its way, 'bossSwing')
        const slam = e.ability.slam;
        if (v && slam) {
          // Quake Jump: it crashes down from the air, the ground shakes hard and dust bursts out round its feet.
          const crash = () => {
            this.cameras.main.shake(slam.shakeMs, slam.shakeIntensity);
            if (e.ability.look === 'iceSlam') { // Ice Slam: a frost crack runs to each target and ice shards burst up round it
              for (const t of e.targets) {
                const tv = this.views.get(t.uid);
                if (!tv) continue;
                const from = this.fxBody(v), to = this.fxBody(tv);
                this.addFx(bossFx.ICE_SLAM_MS, (q) => bossFx.iceSlamFx(q, from, to), ['boss', 'iceSlam']);
              }
            } else this.puff(v.ch.x, v.ch.y, 0x8a7a6a, 14);
          };
          if (e.swung) { if (v.dropTween) v.dropTween.stop(); v.leapLift = 0; crash(); }
          else this.tweens.add({ targets: v, leapLift: 0, duration: slam.dropMs, ease: 'Quad.easeIn', onComplete: crash });
        }
        sfx.play('bossMove');
        this.bossBanner(e.ability.name);
        if (v && e.ability.look === 'slagHammer') { // Ignatius: a molten smash on each hero it lands on (blue in Blue Flame), instead of the ring
          const blue = ((v.unit.def.stages || [])[v.unit.stage] || {}).flame === 'blue';
          for (const t of e.targets) { const tv = this.views.get(t.uid); if (!tv) continue; const at = this.fxBody(tv); tv.ch.flash(blue ? 0x9fe8ff : 0xffb040, 120); this.addFx(bossFx.SLAG_HAMMER_MS, (q) => bossFx.slagHammerFx(q, at, blue), ['boss', 'slagHammer']); }
        } else for (const t of e.targets) this.ring(this.views.get(t.uid), 0xff4a3a);
        const sp = e.ability.spikes; // Ice Spikes: the ground shakes for the whole barrage
        if (sp) this.cameras.main.shake(sp.warnMs + sp.count * (sp.gapMs || 0), 0.003);
        else if (e.ability.look === 'slagHammer') this.cameras.main.shake(180, 0.006);
        else if (!slam) this.cameras.main.shake(120, 0.003);
        return true;
      }
      case 'bossChannel':
        for (const t of e.targets) if (t !== e.unit) this.ring(this.views.get(t.uid), 0xc070ff, 0.6); // not on itself (Frozen Rest)
        return true;
      case 'drain': {
        const tv = this.views.get(e.unit.uid), fv = this.views.get(e.from.uid);
        if (tv) { this.setBar(tv); if (e.amount > 0) this.popText(tv, `-${e.amount}`, '#c070ff'); }
        if (fv) this.setBar(fv);
        return true;
      }
      case 'percentHit': { // Hailstorm, Ice Spikes: a share of the hero's own health
        const tv = this.views.get(e.unit.uid);
        if (tv) { this.setBar(tv); if (e.amount > 0) this.popText(tv, `-${e.amount}`, '#9fe8ff'); }
        return true;
      }
      case 'windSweep': { // Hailstorm: the icy wind crosses the fight left to right (the hits land as it passes, 'windHit')
        const S = CHAR_SCALE;
        const area = { x0: 0, x1: GAME_WIDTH / S, y0: 0, y1: GAME_HEIGHT / S }; // the whole screen (user)
        const ms = (e.ms || 900) / 0.8; // the front takes 80% of the effect to cross (bossFx HAIL_SWEEP_END)
        this.addFx(ms, (q) => bossFx.hailstormFx(q, area), ['boss', 'hailstorm']);
        return true;
      }
      case 'windHit': {
        if (!v) return true;
        (this.impacts = this.impacts || []).push({ type: 'ice', start: this.time.now, ms: IMPACT_MS.ice, view: v, attacker: null, side: -1, seed: (this.impactSeed = (this.impactSeed || 0) + 1) });
        v.ch.flash(0xbfefff, 140);
        return true;
      }
      case 'spikeWarn': { // Ice Spikes: a frost circle grows on the floor where a spike will burst up
        const S = CHAR_SCALE, sp = e.spike;
        this.addFx(sp.total, (q, now) => bossFx.spikeWarnFx(q, sp.x / S, sp.y / S, sp.spec.radius / S, now), ['boss', 'spikeWarn']);
        return true;
      }
      case 'spikeLand': { // the icicle bursts up: round each hero it caught (they stay inside while frozen), else on its own
        const S = CHAR_SCALE, sp = e.spike;
        const caught = e.targets.filter((t) => t.alive).map((t) => this.views.get(t.uid)).filter(Boolean);
        for (const tv of caught) this.encaseIcicle(tv);
        if (!caught.length) {
          const start = this.time.now, body = { x: sp.x / S, y: sp.y / S, top: sp.y / S - 11, hw: 4 };
          const standMs = bossFx.FREE_SPIKE_MS;
          this.addFx(standMs + itemFx.ICE_SPIKE.shatterMs, (q, now) => itemFx.iceSpikeFx(now - start, body, now, now - start > standMs ? standMs : null), ['item', 'iceSpike']);
        }
        return true;
      }
      case 'plateBreak':
        if (!v) return true;
        { const at = bossFx.plateSpots(this.fxBody(v))[e.left]; // the plate that just broke bursts into shards
          if (at) this.addFx(bossFx.PLATE_BREAK_MS, (q) => bossFx.plateBreakFx(q, at), ['boss', 'plateBreak']); }
        this.cameras.main.shake(140, 0.004);
        return true;
      case 'immuneStatus': if (v) this.popText(v, e.resist ? 'Resist!' : 'Immune!', '#aaaaaa'); return true; // resist = a boss's break-free time
      case 'enrage':
        if (!v) return true;
        v.ch.flash(0xff2a2a, 300);
        this.popText(v, 'Enraged!', '#ff4a3a', true);
        for (const [name, n] of Object.entries(v.ch.def.enragedPictures || {})) v.ch.setPicture(name, n); // its furious face stays
        this.drawChips(v);
        return true;
      case 'charge': { // Gang Charge: he DASHES down the lane and off the screen (red afterimages + a bright streak),
        // then LEAPS back in from below to his new spot in the middle (the rules already put him there).
        if (!v) return true;
        if (v.laneFx) { this.dropFx(v.laneFx); v.laneFx = null; }
        const S = CHAR_SCALE, l = e.lane, sp = e.spot;
        if (l.x1 === undefined || !sp) return true;
        const lane = { x1: l.x1 / S, y1: l.y1 / S, x2: l.x2 / S, y2: l.y2 / S, w: l.widthPx / S };
        this.addFx(bossFx.CHARGE_TRAIL_MS, (q) => bossFx.chargeTrailFx(q, lane, e.ms / bossFx.CHARGE_TRAIL_MS), ['boss', 'chargeTrail']);
        this.cameras.main.shake(e.ms, 0.006);
        const dash = { p: 0 };
        let ghostAt = 0;
        let at = (x, y) => { v.leapX = x - sp.x; v.leapY = y - sp.y; };
        at(l.x1, l.y1);
        this.tweens.add({ targets: dash, p: 1, duration: e.ms, ease: 'Quad.easeIn',
          onUpdate: () => {
            at(l.x1, l.y1 + (l.y2 - l.y1) * dash.p);
            if (this.time.now - ghostAt > 35) { ghostAt = this.time.now; this.followPositions(); this.afterimage(v, 0xff3a2a); }
          },
          onComplete: () => { // off the bottom of the screen; now he leaps back in to his spot
            v.laneNudge = false;
            const back = { p: 0 };
            this.tweens.add({ targets: back, p: 1, duration: e.returnMs || 1, ease: 'Sine.easeOut',
              onUpdate: () => { at(sp.x, l.y2 + (sp.y - l.y2) * back.p); v.leapLift = Math.sin(back.p * Math.PI) * 90; },
              onComplete: () => { v.leapX = v.leapY = v.leapLift = 0; this.puff(v.ch.x, v.ch.y, 0x8a7a6a, 12); this.cameras.main.shake(120, 0.005); } });
          } });
        return true;
      }
      case 'fanWarn': { // Shadow Kunai: shadow Vesh clones appear at random spots; a thin red line shows each knife's path
        const S = CHAR_SCALE, fan = e.fan;
        if (!v) return true;
        fan.views = fan.clones.filter((c) => c.knives.length).map((c, i) => {
          const delay = i * 90;
          const sh = this.shadowClone(v, c.x, c.y, c.aim.x < c.x ? -1 : 1, delay);
          const knives = c.knives.map((k) => ({ x1: k.x1 / S, y1: (k.y1 - 30) / S, x2: k.x2 / S, y2: (k.y2 - 30) / S })); // at body height
          this.time.delayedCall(delay + 120, () => this.addFx(Math.max(1, fan.total - delay - 120), (q, now) => bossFx.knifeLinesFx(q, knives, now, KNIFE_MAX_Y), ['boss', 'knifeLines']));
          return { sh, knives };
        });
        this.time.delayedCall(fan.total + (fan.a.fan.flyMs || 0) + 1500, () => { for (const c of fan.views) if (c.sh.active) c.sh.destroy(); }); // never left behind
        return true;
      }
      case 'fanLand': { // ...each clone throws its fan of knives, then vanishes in smoke
        const fan = e.fan;
        const ms = Math.max(bossFx.KUNAI_MS, (e.flyMs || 0) / 0.6);
        for (const c of fan.views || []) {
          this.addFx(ms, (q) => bossFx.kunaiFanFx(q, c.knives, Math.min(0.8, (e.flyMs || 300) / ms), KNIFE_MAX_Y), ['boss', 'kunaiFan']);
          if (!c.sh.active) continue;
          const k = c.knives[(c.knives.length - 1) >> 1], dx = Math.sign(k.x2 - k.x1);
          this.tweens.add({ targets: c.sh, x: c.sh.x + dx * 6, duration: 90, yoyo: true }); // a throwing jerk
          this.time.delayedCall(e.flyMs || 300, () => { if (!c.sh.active) return; this.puff(c.sh.x, c.sh.y, 0x2a1040, 6); this.tweens.add({ targets: c.sh, alpha: 0, duration: 220, onComplete: () => c.sh.destroy() }); });
        }
        return true;
      }
      case 'kunaiHit': { // a hero caught by the kunai: a flash and a short shake
        if (!v) return true;
        v.ch.flash(0xff6a5a, 100);
        const k = { p: 0 };
        this.tweens.add({ targets: k, p: 1, duration: 200, onUpdate: () => { v.shakeX = (Math.random() * 2 - 1) * 3 * (1 - k.p); }, onComplete: () => { v.shakeX = 0; } });
        return true;
      }
      case 'chargeHit': { // Gang Charge hit: the hero shakes violently for a moment
        if (!v) return true;
        const k = { p: 0 };
        this.tweens.add({ targets: k, p: 1, duration: 420,
          onUpdate: () => { const a = 7 * (1 - k.p); v.shakeX = (Math.random() * 2 - 1) * a; v.shakeY = (Math.random() * 2 - 1) * a * 0.6; },
          onComplete: () => { v.shakeX = v.shakeY = 0; } });
        return true;
      }
      case 'bomberBlast': { // Powder Bandit: it blows itself up on its hero (fire and smoke, a short hard shake)
        const at = v || this.views.get(e.target.uid);
        if (!at) return true;
        this.puff(at.ch.x, at.ch.y - 14, 0xffb040, 12);
        this.puff(at.ch.x, at.ch.y - 14, 0xe04a2a, 9);
        this.time.delayedCall(90, () => this.puff(at.ch.x, at.ch.y - 20, 0x3a3038, 10));
        this.cameras.main.shake(180, 0.008);
        return true;
      }
      case 'swap': {
        const w = this.views.get(e.with.uid);
        for (const x of [v, w]) if (x) this.puff(x.ch.x, x.ch.y, 0x4a3a6a, 6);
        if (v) this.popText(v, 'Swap!', '#c8a0ff');
        return true;
      }
      case 'skyPhase':
        if (!v) return true;
        this.bossBanner('TAKES TO THE SKY!');
        v.ch.playClip('release_sky');
        this.tweens.add({ targets: v, leapLift: 90, duration: 600, ease: 'Quad.easeOut' });
        return true;
      case 'grounded':
        if (!v) return true;
        this.tweens.add({ targets: v, leapLift: 0, duration: 220, ease: 'Quad.easeIn', onComplete: () => this.puff(v.ch.x, v.ch.y, 0x8a7a6a, 8) });
        this.popText(v, 'Grounded!', UI.fightGold, true);
        this.cameras.main.shake(200, 0.006);
        return true;
      case 'reflect': return true; // the shot flying back shows it
      default: return false;
    }
  },

  // A new enemy joins the fight (summon, hatchling, clone, a revived twin): it grows out of a dark puff.
  // how: 'hop' = jumps out of `from` (a split body, an egg), 'climb' = comes up out of the floor, else it grows up in a puff.
  showEnemySpawn(unit, color = 0x4a3a6a, how = null, from = null) {
    if (this.views.has(unit.uid)) return;
    const v = this.makeView(unit, unit.x ?? GAME_WIDTH / 2, unit.y ?? ENEMY_Y);
    v.ch.setDepth(DEPTH.hero + v.ch.y / 10000); // sorted with everyone else (followPositions keeps it up to date)
    for (const part of [v.bg, v.fill, v.shieldFill, v.chipBox]) part.setDepth(DEPTH.heroBar);
    this.syncBar(v);
    if (how === 'hop' && from && from.x !== undefined) {
      const dx = from.x - v.ch.x, dy = from.y - v.ch.y, at = (p) => { const e = 1 - (1 - p) * (1 - p); v.leapX = dx * (1 - e); v.leapY = dy * (1 - e); v.leapLift = Math.sin(p * Math.PI) * 11 * CHAR_SCALE; };
      at(0);
      this.tweens.addCounter({ from: 0, to: 1, duration: HOP_MS, onUpdate: (tw) => at(tw.getValue()), onComplete: () => at(1) });
      return;
    }
    if (how === 'climb') { v.ch.climb(CLIMB_MS); return; }
    const target = v.ch.scaleY;
    v.ch.scaleY = 0.05;
    this.puff(v.ch.x, v.ch.y, color, 6);
    this.tweens.add({ targets: v.ch, scaleY: target, duration: 360, ease: 'Back.easeOut' });
    this.syncBar(v);
  },

  // A thin ring that bursts on a fighter (boss moves mark who they hit).
  ring(v, color, alpha = 0.9) {
    if (!v || !v.ch.active) return;
    const c = this.center(v);
    const r = this.add.circle(c.x, c.y, 10).setStrokeStyle(3, color, alpha).setDepth(DEPTH.popup - 1);
    this.tweens.add({ targets: r, scale: 3, alpha: 0, duration: 420, ease: 'Quad.easeOut', onComplete: () => r.destroy() });
  },

  // "IT'S A MONSTER HOUSE!": huge, it slams in with a shake and a red flash, wobbles, then fades. Then the elites' names.
  monsterHouseBanner() {
    sfx.play('bossIntro');
    this.cameras.main.flash(180, 120, 20, 20);
    this.cameras.main.shake(320, 0.008);
    const y = 300;
    const style = { fontFamily: UI.font, stroke: '#000000', strokeThickness: 7, align: 'center' };
    const top = this.add.text(GAME_WIDTH / 2, y - 30, "IT'S A", { ...style, fontSize: '24px', color: UI.fightGold }).setOrigin(0.5).setDepth(DEPTH.popup + 2);
    const big = this.add.text(GAME_WIDTH / 2, y + 8, 'MONSTER HOUSE!', { ...style, fontSize: '24px', color: '#ff4a3a' }).setOrigin(0.5).setDepth(DEPTH.popup + 2);
    if (big.width > GAME_WIDTH - 12) big.setFontSize(Math.floor((34 * (GAME_WIDTH - 12)) / big.width));
    for (const [t, d] of [[top, 0], [big, 90]]) {
      t.setScale(2.6).setAlpha(0);
      this.tweens.add({ targets: t, scale: 1, alpha: 1, delay: d, duration: 260, ease: 'Back.easeOut' });
      this.tweens.add({ targets: t, angle: { from: -3, to: 3 }, delay: d + 260, duration: 140, yoyo: true, repeat: 4 });
      this.tweens.add({ targets: t, alpha: 0, y: t.y - 24, delay: 1900 + d, duration: 450, onComplete: () => t.destroy() });
    }
    this.time.delayedCall(2300, () => { for (const v of this.views.values()) if (v.unit.elite && v.unit.alive) this.eliteName(v); });
  },

  // A boss move's name, big and red, in the middle of the screen.
  // The whole room glows in one colour while a boss changes (user: 'the screen go a bit red or blue, a clear sign he's changing'):
  // a light wash with heavier edges that swells in, beats twice and fades. Under the HUD, over the fight.
  screenGlow(color, ms) {
    if (this.glowG) this.glowG.destroy();
    const g = (this.glowG = this.add.graphics().setDepth(DEPTH.popup - 1).setAlpha(0)), W = GAME_WIDTH, H = GAME_HEIGHT;
    g.fillStyle(color, 0.1).fillRect(0, 0, W, H);
    const edge = (x, y, w, h, a, b, c, d) => g.fillGradientStyle(color, color, color, color, a, b, c, d).fillRect(x, y, w, h);
    edge(0, 0, W, H * 0.3, 0.3, 0.3, 0, 0); edge(0, H * 0.7, W, H * 0.3, 0, 0, 0.3, 0.3);
    edge(0, 0, W * 0.28, H, 0.26, 0, 0.26, 0); edge(W * 0.72, 0, W * 0.28, H, 0, 0.26, 0, 0.26);
    this.tweens.chain({ targets: g, tweens: [
      { alpha: 1, duration: 260, ease: 'Quad.easeOut' },
      { alpha: 0.6, duration: (ms - 260) / 4, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' },
      { alpha: 0, duration: 500, ease: 'Quad.easeIn' }], onComplete: () => g.destroy() });
  },

  bossBanner(text) {
    const b = this.add
      .text(GAME_WIDTH / 2, FX.bannerY - 40, text, { fontFamily: UI.font, fontSize: '16px', color: '#ff6a5a', stroke: '#000000', strokeThickness: 5 })
      .setOrigin(0.5)
      .setDepth(DEPTH.popup + 1)
      .setScale(1.4);
    b.x = Phaser.Math.Clamp(b.x, b.width / 2 + 4, GAME_WIDTH - b.width / 2 - 4);
    this.tweens.add({ targets: b, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.tweens.add({ targets: b, alpha: 0, y: b.y - 16, delay: 900, duration: 400, onComplete: () => b.destroy() });
  },
};
