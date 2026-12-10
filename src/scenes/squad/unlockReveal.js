// SQUAD SCREEN: THE 'NEW HERO' REVEAL (user's pick: a full-screen reveal, played on the squad screen). The first time
// the squad screen opens after a hero was unlocked: the screen dims, the hero stands big in the middle as a dark shape
// under a gold '?', trembles, then a white flash turns it into colour with a burst of gold sparks, its name and role;
// a tap goes on (to the next new hero, or back to the screen). Which heroes: progress.js unlockReveals (each hero once,
// saved in `revealed`; never for the test 'unlock every hero' toggle). TEST menu 'hero unlock' plays it for a random hero.
// Mixed into SquadScene.prototype (like squadGrid.js).
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { uiText } from '../../entities/uiKit.js';
import Character from '../../entities/Character.js';
import heroDefs from '../../data/heroes.json';
import * as sfx from '../../audio/sfx.js';
import { saveProgress } from '../../systems/progress.js';
import { SQUAD_VIEW, SQUAD_DEPTH, squadLabel } from './squadGrid.js';

// feetY / scale = where and how big the hero stands; dim = how dark the screen goes; the times (ms): the dim fading in,
// the dark shape waiting, its tremble (px), the flash, the pop (the hero lands from popScale), when a tap starts to
// count; sparks = how many gold squares fly out, how far, how long; rays = the slow gold beams behind the hero.
export const REVEAL = { feetY: 440, scale: 8, dim: 0.86, dimMs: 220, waitMs: 500, shakeMs: 700, shakePx: 3, flashMs: 380, popScale: 1.3, popMs: 320,
  tapAfterMs: 500, outMs: 180, sparks: 18, sparkPx: 150, sparkMs: 650, rays: 8, rayLen: 190, rayTurnMs: 9000, gold: 0xffd35a, startDelayMs: 350 };
const R = REVEAL, D = SQUAD_DEPTH.panel + 20;

export const unlockReveal = {
  // Plays the reveal for each hero id in turn, then `done`. save = remember them as shown (not for the TEST button).
  playUnlockReveals(ids, { save = true, done = null } = {}) {
    const queue = ids.filter((id) => heroDefs.some((h) => h.id === id));
    const next = () => {
      const id = queue.shift();
      if (!id) { if (done) done(); return; }
      if (save) { this.progress.revealed = [...new Set([...(this.progress.revealed || []), id])]; saveProgress(this.progress); }
      this.showUnlockReveal(id, next);
    };
    next();
  },

  showUnlockReveal(id, done) {
    if (this.panel || this.leaving) { done(); return; }
    const def = heroDefs.find((h) => h.id === id), cx = GAME_WIDTH / 2, midY = R.feetY - 92; // midY = the hero's middle
    const objs = [], put = (o, depth = D + 2) => { objs.push(o.setDepth(depth)); return o; };
    this.panel = objs; // every other button on the screen waits (they all check this.panel)
    const dim = put(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0).setOrigin(0).setInteractive(), D);
    this.tweens.add({ targets: dim, fillAlpha: R.dim, duration: R.dimMs });
    const rays = put(this.add.graphics({ x: cx, y: midY }).setAlpha(0), D + 1); // gold beams, shown after the flash
    for (let i = 0; i < R.rays; i++) {
      const a = (i / R.rays) * Math.PI * 2, w = 0.16;
      rays.fillStyle(R.gold, 0.16).fillTriangle(0, 0, Math.cos(a - w) * R.rayLen, Math.sin(a - w) * R.rayLen, Math.cos(a + w) * R.rayLen, Math.sin(a + w) * R.rayLen);
    }
    this.tweens.add({ targets: rays, angle: 360, duration: R.rayTurnMs, repeat: -1 });
    const shadow = put(this.add.ellipse(cx, R.feetY, 130, 28, 0x000000, 0.5).setAlpha(0), D + 1);
    const hero = put(new Character(this, cx, R.feetY, def).setScale(R.scale).setAlpha(0));
    hero.setWash(SQUAD_VIEW.lockedWash, 1);
    const top = put(uiText(this, cx, 150, 'NEW HERO', 'big', '#ffd35a').setOrigin(0.5).setAlpha(0));
    const mark = put(uiText(this, cx, midY, '?', 'huge', '#ffd35a', { stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0), D + 3);
    const name = put(uiText(this, cx, R.feetY + 44, def.name.toUpperCase(), 'huge', UI.text).setOrigin(0.5).setAlpha(0));
    const role = put(squadLabel(this, cx, R.feetY + 84, def.role || '', '#ffd35a').setOrigin(0.5).setAlpha(0));
    const hint = put(this.add.text(cx, GAME_HEIGHT - 120, 'TAP TO CONTINUE', { fontFamily: UI.font, fontSize: '8px', color: '#a8a8b8' }).setOrigin(0.5).setAlpha(0));
    this.tweens.add({ targets: [hero, shadow, top, mark], alpha: 1, duration: R.dimMs });

    let canTap = false, closed = false;
    const close = () => {
      if (!canTap || closed || this.panel !== objs) return;
      closed = true;
      sfx.play('cardClose');
      this.tweens.add({ targets: objs, alpha: 0, duration: R.outMs, onComplete: () => { if (this.panel === objs) this.closePanel(); this.refresh(); done(); } });
    };
    dim.on('pointerdown', close);

    const flash = () => {
      if (this.panel !== objs) return;
      sfx.play('heroPick');
      hero.setWash(SQUAD_VIEW.lockedWash, 0);
      hero.x = cx;
      mark.setVisible(false);
      const white = put(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 0.95).setOrigin(0), D + 5);
      this.tweens.add({ targets: white, fillAlpha: 0, duration: R.flashMs, ease: UI.motion.easeOut });
      hero.setScale(R.scale * R.popScale);
      this.tweens.add({ targets: hero, scaleX: R.scale, scaleY: R.scale, duration: R.popMs, ease: UI.motion.easeDrop });
      this.tweens.add({ targets: [rays, name, role], alpha: 1, duration: R.popMs });
      for (let i = 0; i < R.sparks; i++) { // gold squares fly out from the hero and fade
        const a = (i / R.sparks) * Math.PI * 2 + (i % 2) * 0.2, far = R.sparkPx * (0.6 + 0.4 * ((i * 7) % 5) / 4), size = i % 3 === 0 ? 8 : 4;
        const s = put(this.add.rectangle(cx, midY, size, size, i % 4 === 0 ? 0xffffff : R.gold), D + 4);
        this.tweens.add({ targets: s, x: cx + Math.cos(a) * far, y: midY + Math.sin(a) * far, alpha: 0, duration: R.sparkMs, ease: UI.motion.easeOut });
      }
      if (hero.cheer) hero.cheer();
      this.time.delayedCall(R.tapAfterMs, () => {
        if (this.panel !== objs) return;
        canTap = true;
        hint.setAlpha(1);
        this.tweens.add({ targets: hint, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });
      });
    };
    // The dark shape waits, trembles harder and harder, then the flash.
    this.time.delayedCall(R.waitMs, () => {
      if (this.panel !== objs) return;
      this.tweens.addCounter({ from: 0, to: 1, duration: R.shakeMs, ease: 'Quad.easeIn',
        onUpdate: (tw) => { if (this.panel === objs) hero.x = cx + Math.round(Math.sin(tw.getValue() * 40) * R.shakePx * tw.getValue()); },
        onComplete: flash });
    });
  },
};
