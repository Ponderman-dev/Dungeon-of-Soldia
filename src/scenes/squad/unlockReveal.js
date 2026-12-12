// SQUAD SCREEN: THE 'NEW HERO' REVEAL (user's pick: a full-screen reveal, played on the squad screen; second round = the
// user's own order of events). The first time the squad screen opens after a hero was unlocked: the screen dims, 'NEW
// HERO UNLOCKED!' pops up big in the middle, then moves up and shrinks; the hero's dark shape walks in from the side
// under a gold '?', trembles, then a white flash turns it into colour: confetti flies up and rains down, a huge
// sunburst (wider than the screen) turns slowly behind it, its name and role show; a tap goes on (to the next new hero,
// or back to the screen). Which heroes: progress.js unlockReveals (each hero once, saved in `revealed`; never for the
// test 'unlock every hero' toggle). TEST menu 'hero unlock' plays it for a random hero.
// Mixed into SquadScene.prototype (like squadGrid.js).
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { uiText } from '../../entities/uiKit.js';
import Character from '../../entities/Character.js';
import heroDefs from '../../data/heroes.json';
import * as sfx from '../../audio/sfx.js';
import { saveProgress } from '../../systems/progress.js';
import { SQUAD_VIEW, SQUAD_DEPTH, squadLabel } from './squadGrid.js';

// feetY / scale = where and how big the hero stands; dim = how dark the screen goes. title: the opening words (two
// lines) pop in at the screen's middle (popMs), wait (holdMs), then move up to topY and shrink to smallScale (moveMs).
// enterMs = the dark shape's walk in from the side; then it waits, trembles (px), the flash, the pop (the hero lands
// from popScale); tapAfterMs = when a tap starts to count. confetti: how many pieces, their colours, how fast they fly
// (px/s, up and sideways), gravity (px/s2), how long they live. burst = the gold sunburst behind the hero, drawn in big
// square pixels (px) on a small canvas and redrawn every stepMs (so it turns in chunky steps, never a smooth diagonal):
// rays = how many beams, thin = how much of each slice is beam, alpha = brightness next to the hero, fading in `bands`
// steps to nothing at fadePx (reaches past the screen edges but stays dim behind the words), hole = dark middle (px);
// behindText = the beams are dimmer in the rows behind the words (user): `rows` [top, bottom] screen y, times `dim` there and
// `edgeDim` within `edgePx` above / below (a stepped edge).
export const REVEAL = { feetY: 440, scale: 8, dim: 0.86, dimMs: 220,
  title: { text: 'NEW HERO\nUNLOCKED!', popMs: 260, holdMs: 900, moveMs: 380, topY: 130, smallScale: 0.5 },
  enterMs: 650, waitMs: 250, shakeMs: 700, shakePx: 3, flashMs: 380, popScale: 1.3, popMs: 320,
  tapAfterMs: 700, outMs: 180,
  confetti: { count: 70, colors: [0xffd35a, 0xff5a6e, 0x5ad1ff, 0x7be36a, 0xffffff, 0xc98bff], up: [380, 760], side: 300, gravity: 900, ms: 2600 },
  burst: { px: 4, rays: 24, thin: 0.36, alpha: 0.5, bands: 6, fadePx: 520, hole: 0, turnMs: 24000, stepMs: 70, color: [255, 211, 90],
    behindText: { rows: [[92, 168], [456, 544]], dim: 0.3, edgeDim: 0.65, edgePx: 12 } }, startDelayMs: 350 };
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
    // The sunburst: a small canvas (1 canvas pixel = B.px screen pixels), repainted every B.stepMs at a new angle.
    const B = R.burst, bw = Math.ceil(GAME_WIDTH / B.px), bh = Math.ceil(GAME_HEIGHT / B.px), bcx = cx / B.px, bcy = midY / B.px;
    if (this.textures.exists('unlockBurst')) this.textures.remove('unlockBurst');
    const btex = this.textures.createCanvas('unlockBurst', bw, bh), bimg = btex.context.createImageData(bw, bh);
    const slice = (Math.PI * 2) / B.rays;
    const BT = B.behindText, rowDim = []; // per canvas row: how much dimmer (behind the words)
    for (let y = 0; y < bh; y++) {
      const sy = (y + 0.5) * B.px, near = Math.min(...BT.rows.map(([a, b]) => (sy < a ? a - sy : sy > b ? sy - b : 0)));
      rowDim.push(near === 0 ? BT.dim : near <= BT.edgePx ? BT.edgeDim : 1);
    }
    const paintBurst = (turn) => {
      const d = bimg.data;
      for (let y = 0, i = 0; y < bh; y++) for (let x = 0; x < bw; x++, i += 4) {
        const dx = x + 0.5 - bcx, dy = y + 0.5 - bcy, dist = Math.hypot(dx, dy) * B.px;
        const inRay = ((((Math.atan2(dy, dx) + turn) / slice) % 1) + 1) % 1 < B.thin;
        const band = Math.ceil(Math.max(0, 1 - dist / B.fadePx) * B.bands) / B.bands; // steps, not a smooth fade
        d[i] = B.color[0]; d[i + 1] = B.color[1]; d[i + 2] = B.color[2];
        d[i + 3] = inRay && dist >= B.hole ? Math.round(255 * B.alpha * band * rowDim[y]) : 0;
      }
      btex.context.putImageData(bimg, 0, 0);
      btex.refresh();
    };
    paintBurst(0);
    const rays = put(this.add.image(0, 0, 'unlockBurst').setOrigin(0).setScale(B.px).setAlpha(0), D + 1); // shown after the flash
    let lastStep = -1;
    this.tweens.addCounter({ from: 0, to: 1, duration: B.turnMs, repeat: -1, onUpdate: (tw) => {
      if (this.panel !== objs) { tw.remove(); return; }
      const step = Math.floor((tw.getValue() * B.turnMs) / B.stepMs);
      if (step !== lastStep && rays.alpha > 0) { lastStep = step; paintBurst(tw.getValue() * Math.PI * 2); }
    } });
    const T = R.title, side = Math.random() < 0.5 ? -1 : 1, offX = cx + side * (GAME_WIDTH / 2 + 80);
    const shadow = put(this.add.ellipse(offX, R.feetY, 130, 28, 0x000000, 0.5), D + 1);
    const hero = put(new Character(this, offX, R.feetY, def).setScale(R.scale));
    hero.setWash(SQUAD_VIEW.lockedWash, 1);
    hero.face(-side); // looks where it walks
    const top = put(uiText(this, cx, GAME_HEIGHT / 2 - 40, T.text, 'huge', '#ffd35a', { align: 'center', stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0).setScale(0.4), D + 6);
    const mark = put(uiText(this, cx, midY, '?', 'huge', '#ffd35a', { stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0), D + 3);
    const name = put(uiText(this, cx, R.feetY + 44, def.name.toUpperCase(), 'huge', UI.text).setOrigin(0.5).setAlpha(0));
    const role = put(squadLabel(this, cx, R.feetY + 84, def.role || '', '#ffd35a').setOrigin(0.5).setAlpha(0));
    const hint = put(this.add.text(cx, GAME_HEIGHT - 120, 'TAP TO CONTINUE', { fontFamily: UI.font, fontSize: '8px', color: '#a8a8b8' }).setOrigin(0.5).setAlpha(0));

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
      hero.face(1);
      mark.setVisible(false);
      const white = put(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 0.95).setOrigin(0), D + 5);
      this.tweens.add({ targets: white, fillAlpha: 0, duration: R.flashMs, ease: UI.motion.easeOut });
      hero.setScale(R.scale * R.popScale);
      this.tweens.add({ targets: hero, scaleX: R.scale, scaleY: R.scale, duration: R.popMs, ease: UI.motion.easeDrop });
      this.tweens.add({ targets: [rays, name, role], alpha: 1, duration: R.popMs });
      // Confetti: coloured paper bits fly up from behind the hero, flutter and rain down (one counter moves them all).
      const C = R.confetti, bits = [];
      for (let i = 0; i < C.count; i++) {
        const o = put(this.add.rectangle(cx, midY, i % 3 ? 6 : 8, i % 3 ? 4 : 8, C.colors[i % C.colors.length]), D + 4);
        bits.push({ o, vx: (Math.random() * 2 - 1) * C.side, vy: -(C.up[0] + Math.random() * (C.up[1] - C.up[0])), spin: 4 + Math.random() * 8, at: Math.random() * 6 });
      }
      this.tweens.addCounter({ from: 0, to: C.ms / 1000, duration: C.ms, onUpdate: (tw) => {
        if (this.panel !== objs) return;
        const t = tw.getValue();
        for (const c of bits) {
          const drag = 1 - Math.exp(-2 * t); // they slow down sideways and float
          c.o.setPosition(Math.round(cx + c.vx * drag / 2 * 1.6), Math.round(midY + c.vy * drag / 2 + C.gravity * 0.18 * t * t));
          c.o.scaleX = Math.cos(c.at + t * c.spin); // flutter
          c.o.alpha = Math.min(1, (C.ms / 1000 - t) * 3);
        }
      } });
      if (hero.cheer) hero.cheer();
      this.time.delayedCall(R.tapAfterMs, () => {
        if (this.panel !== objs) return;
        canTap = true;
        hint.setAlpha(1);
        this.tweens.add({ targets: hint, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });
      });
    };
    // 1) the words pop in at the middle; 2) they move up and shrink; 3) the dark shape walks in from the side;
    // 4) it waits, trembles harder and harder, then the flash.
    const later = (ms, fn) => this.time.delayedCall(ms, () => { if (this.panel === objs) fn(); });
    this.tweens.add({ targets: top, alpha: 1, scale: 1, duration: T.popMs, ease: UI.motion.easeDrop });
    later(T.popMs + T.holdMs, () => this.tweens.add({ targets: top, y: T.topY, scale: T.smallScale, duration: T.moveMs, ease: UI.motion.easeMove }));
    later(T.popMs + T.holdMs + T.moveMs, () => {
      hero.setWalking(true);
      this.tweens.add({ targets: [hero, shadow], x: cx, duration: R.enterMs, ease: UI.motion.easeOut, onComplete: () => {
        if (this.panel !== objs) return;
        hero.setWalking(false);
        this.tweens.add({ targets: mark, alpha: 1, duration: R.waitMs });
        later(R.waitMs, () => this.tweens.addCounter({ from: 0, to: 1, duration: R.shakeMs, ease: 'Quad.easeIn',
          onUpdate: (tw) => { if (this.panel === objs) hero.x = cx + Math.round(Math.sin(tw.getValue() * 40) * R.shakePx * tw.getValue()); },
          onComplete: flash }));
      } });
    });
  },
};
