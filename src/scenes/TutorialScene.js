import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawBox, uiText, popIn, popOut } from '../entities/uiKit.js';
import tutorial from '../data/tutorial.json';
import { loadProgress, saveProgress } from '../systems/progress.js';
import { markSeen, skipTutorial, tipNumber, tipsFor, shadeBands, boxSpot } from '../systems/tutorial.js';
import * as sfx from '../audio/sfx.js';

// HOW TO PLAY tips (data/tutorial.json, rules in systems/tutorial.js). Launched over a paused screen by
// showTips() below: one tip window (title, text, 'TIP n / all', GOT IT + SKIP TUTORIAL) over a dark shade. When the
// tip is about something on the screen it is SPOTLIGHTED (user: 'if u show the tutorial about skill u should
// highlight that skill'): the shade has a hole there with a pulsing gold frame, a bobbing arrow points at it, and a
// touch HAND (the white glove, user's pick) SHOWS the move: it taps the spot, or (drag tips) presses the hero, slides along a dotted line onto the
// enemy and lets go, on repeat. The window finds a place that covers no spotlight. The tips of one moment show one
// after another; then the screen under it is resumed (onDone). Each tip is saved as seen when it is closed;
// SKIP TUTORIAL ends the whole tutorial.
const R = tutorial.rules, B = R.box, WD = R.words, HL = R.highlight;
const GOLD = Phaser.Display.Color.HexStringToColor(UI.gold).color;
// A tip's target, as a screen gives it (pointAt): { holes: [rects], arrow: { x, y }, tap: { x, y }, drag: { from, to } };
// a bare { x, y } = just an arrow there.
const asTarget = (p) => (!p ? {} : p.x !== undefined && p.y !== undefined && !p.holes ? { arrow: p } : p);
const DEPTH = { shade: 0, frame: 1, hand: 2, arrow: 3, box: 4 };

export default class TutorialScene extends Phaser.Scene {
  constructor() {
    super('Tutorial');
  }

  init(data) {
    this.tips = data.tips; // [{ step, point: target (see asTarget) | null }]
    this.onDone = data.onDone;
    this.owner = data.owner; // the screen under the tips (it may hold its own copy of the save)
    this.at = 0;
  }

  create() {
    this.scene.bringToTop();
    this.busy = false;
    this.add.zone(0, 0, GAME_WIDTH, GAME_HEIGHT).setOrigin(0).setInteractive(); // blocks taps on the screen under it
    this.shadeG = this.add.graphics().setDepth(DEPTH.shade);
    this.frameG = this.add.graphics().setDepth(DEPTH.frame);
    this.handG = this.add.graphics().setDepth(DEPTH.hand);
    // The touch HAND (tutorial.json highlight.hand, the user's pick: the white glove), made into a texture once.
    if (!this.textures.exists('tutHand')) {
      const rows = R.hand.rows, tex = this.textures.createCanvas('tutHand', rows[0].length, rows.length), ctx = tex.getContext();
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') { ctx.fillStyle = R.hand.colors[c]; ctx.fillRect(x, y, 1, 1); } }));
      tex.refresh();
    }
    const [tx, ty] = R.hand.tip;
    this.hand = this.add.image(0, 0, 'tutHand').setScale(2).setOrigin(tx / R.hand.rows[0].length, ty / R.hand.rows.length).setDepth(DEPTH.hand).setVisible(false);
    this.tweens.add({ targets: this.frameG, alpha: 0.35, duration: HL.pulseMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.showTip();
  }

  showTip() {
    if (this.box) this.box.destroy();
    if (this.arrow) { this.arrow.destroy(); this.arrow = null; }
    const { step, point } = this.tips[this.at];
    const T = (this.target = asTarget(point));
    const holes = (T.holes || []).map((r) => ({ x: r.x - HL.pad, y: r.y - HL.pad, w: r.w + 2 * HL.pad, h: r.h + 2 * HL.pad }));
    this.drawSpotlight(holes, !!point);
    this.animFrom = this.time.now;
    const cx = GAME_WIDTH / 2, w = B.w, x = (GAME_WIDTH - w) / 2, inner = w - 2 * B.pad;
    const box = (this.box = this.add.container(0, 0).setDepth(DEPTH.box));
    const num = tipNumber(tutorial, step.id);
    const small = uiText(this, cx, 0, WD.step.replace('{n}', num.n).replace('{all}', num.all), 'small', UI.gold).setOrigin(0.5, 0);
    const title = uiText(this, cx, 0, step.title, 'normal', UI.text, { align: 'center', wordWrap: { width: inner, useAdvancedWrap: true } }).setOrigin(0.5, 0);
    const text = uiText(this, cx, 0, step.text, 'small', UI.text, { align: 'center', lineSpacing: 8, wordWrap: { width: inner, useAdvancedWrap: true } }).setOrigin(0.5, 0);
    const h = B.pad + small.height + B.titleGap + title.height + B.titleGap + text.height + B.pad + (step.low ? B.btnH : 2 * B.btnH + B.btnGap) + B.pad; // low = a lower window: its buttons side by side
    // The window sits away from what the tip is about: a step's `at` (top / bottom) wins (the rooms tip stays off the
    // chests); else the free spot nearest the top (target low on the screen) or the bottom (target high), never on a spotlight.
    const low = Math.min(B.bottomY, GAME_HEIGHT - h - 16);
    const keep = (T.keep || []).flatMap((r) => [r, r, r]); // spots to cover last of all (the reward cards' names)
    const marks = [...holes, ...keep, ...[T.arrow, T.tap, T.drag && T.drag.from, T.drag && T.drag.to].filter(Boolean).map((p) => ({ x: p.x - 20, y: p.y - 50, w: 40, h: 70 }))];
    const mid = marks.length ? marks.reduce((a, r) => a + r.y + r.h / 2, 0) / marks.length : null;
    const y = step.at === 'top' ? B.topY : step.at === 'bottom' ? low : mid === null ? Math.round((GAME_HEIGHT - h) / 2) : boxSpot(GAME_HEIGHT, h, marks, mid > GAME_HEIGHT / 2 ? B.topY : low, { margin: step.low ? 8 : 16 });
    box.add(drawBox(this.add.graphics(), x, y, w, h, { lit: true }));
    let ty = y + B.pad;
    for (const t of [small, title, text]) { t.setY(ty); box.add(t); ty += t.height + B.titleGap; }
    ty += B.pad - B.titleGap;
    const button = (label, main, by, onTap) => {
      const bw = step.low ? (inner - B.btnGap) / 2 : inner, bx = x + B.pad + (step.low && !main ? bw + B.btnGap : 0);
      box.add(drawBox(this.add.graphics(), bx, by, bw, B.btnH, { sel: main }));
      box.add(uiText(this, bx + bw / 2, by + B.btnH / 2, label, main ? 'normal' : 'small', main ? UI.gold : UI.text).setOrigin(0.5));
      const zone = this.add.zone(bx, by, bw, B.btnH).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.onPress(() => { if (!this.busy) onTap(); });
      box.add(zone);
    };
    button(WD.ok, true, ty, () => this.next());
    button(WD.skip, false, step.low ? ty : ty + B.btnH + B.btnGap, () => this.skip());
    if (T.arrow) this.drawArrow(T.arrow);
    if (this.at === 0) { sfx.play('cardOpen'); popIn(this, box.list.filter((o) => !(o instanceof Phaser.GameObjects.Zone))); }
  }

  // A pixel arrow pointing at `point`: down onto it from above (or up at it when it is near the top of the screen).
  // Drawn pointing down with its tip at (0, 0): a stepped triangle (2 px steps) on a stem, outlined in black.
  drawArrow({ x, y }) {
    const s = B.arrowPx, stemW = Math.round(s / 2 / 2) * 2, stemH = s, g = this.add.graphics();
    const paint = (color, ox, oy) => {
      g.fillStyle(color, 1);
      for (let k = 1; k * 2 <= s; k++) g.fillRect(ox - 2 * k, oy - 2 * k, 4 * k, 2);
      g.fillRect(ox - stemW / 2, oy - s - stemH, stemW, stemH);
    };
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) paint(0x000000, ox, oy);
    paint(Phaser.Display.Color.HexStringToColor(UI.gold).color, 0, 0);
    const down = y > s * 2 + stemH + B.arrowGap + 40, dir = down ? 1 : -1;
    g.setDepth(DEPTH.arrow).setAngle(down ? 0 : 180).setPosition(Math.round(Phaser.Math.Clamp(x, s + 6, GAME_WIDTH - s - 6)), Math.round(y - dir * B.arrowGap));
    this.arrow = g;
    this.tweens.add({ targets: g, y: g.y - dir * B.bobPx, duration: B.bobMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // The dark shade with a hole at each spotlighted rect, and a pulsing gold frame (black edge) round each hole.
  drawSpotlight(holes, any) {
    this.shadeG.clear().fillStyle(0x000000, any ? HL.shade : B.shade);
    for (const r of shadeBands(GAME_WIDTH, GAME_HEIGHT, holes)) this.shadeG.fillRect(r.x, r.y, r.w, r.h);
    this.frameG.clear();
    for (const r of holes) {
      const x = Math.round(r.x), y = Math.round(r.y), w = Math.round(r.w), h = Math.round(r.h);
      this.frameG.lineStyle(2, 0x000000, 1).strokeRect(x - 3, y - 3, w + 6, h + 6);
      this.frameG.lineStyle(2, GOLD, 1).strokeRect(x - 1, y - 1, w + 2, h + 2);
    }
  }

  // Every frame: the touch HAND shows the move (tap: comes in, presses, a ring ripples out, fades; drag: presses the
  // hero, slides along the dotted line, lets go on the enemy). Loops while the tip is open. Its fingertip is the spot.
  update() {
    const g = this.handG.clear(), T = this.target;
    this.hand.setVisible(false);
    if (!T || this.busy || !(T.tap || T.drag)) return;
    const t = this.time.now - this.animFrom, r0 = HL.dotR, [cx, cy] = HL.comePx;
    // press 0..1 = pushed down 2 px; a = alpha.
    const hand = (x, y, press, a) => { if (a > 0) this.hand.setVisible(true).setAlpha(a).setPosition(Math.round(x), Math.round(y + press * 2)); };
    const ring = (x, y, r, a) => { g.fillStyle(HL.dotColor, a); for (let k = 0; k < 40; k++) { const ang = (k / 40) * Math.PI * 2; g.fillRect(Math.round((x + Math.cos(ang) * r) / 2) * 2 - 1, Math.round((y + Math.sin(ang) * r) / 2) * 2 - 1, 2, 2); } };
    const ease = (v) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, v))) / 2;
    if (T.drag) {
      const { from, to } = T.drag, P = t % HL.dragMs;
      // The dotted path (gold dashes), always shown.
      const len = Math.hypot(to.x - from.x, to.y - from.y), ux = (to.x - from.x) / len, uy = (to.y - from.y) / len;
      g.fillStyle(GOLD, 0.9);
      for (let d = 0; d < len; d += HL.dash + HL.gap) for (let q = 0; q < HL.dash && d + q < len; q += 2) g.fillRect(Math.round(from.x + ux * (d + q)) - 1, Math.round(from.y + uy * (d + q)) - 1, 3, 3);
      if (P < 300) hand(from.x + cx * (1 - P / 300), from.y + cy * (1 - P / 300), 0, P / 300); // comes in onto the hero
      else if (P < 450) hand(from.x, from.y, (P - 300) / 150, 1); // presses
      else if (P < 1500) { const v = ease((P - 450) / 1050); hand(from.x + (to.x - from.x) * v, from.y + (to.y - from.y) * v, 1, 1); } // drags
      else if (P < 1900) { const v = (P - 1500) / 400; ring(to.x, to.y, r0 + (HL.rippleR - r0) * v, 1 - v); hand(to.x, to.y, 1 - v, 1 - v); } // lets go: ripple
      return;
    }
    const { x, y } = T.tap, P = t % HL.tapMs;
    if (P < 250) hand(x + cx * (1 - P / 250), y + cy * (1 - P / 250), 0, P / 250);
    else if (P < 400) hand(x, y, (P - 250) / 150, 1);
    else if (P < 900) { const v = (P - 400) / 500; ring(x, y, r0 + (HL.rippleR - r0) * v, 1 - v); hand(x, y, 1 - v, 1); }
    else if (P < 1100) hand(x, y, 0, 1 - (P - 900) / 200);
  }

  save(fn) {
    const progress = loadProgress();
    fn(progress);
    saveProgress(progress);
    // A screen that keeps its own copy of the save (SquadScene this.progress) and saves it later must not undo this.
    if (this.owner && this.owner.progress) this.owner.progress.tutorial = progress.tutorial;
  }

  next() {
    sfx.play('tap');
    this.save((p) => markSeen(p, tutorial, this.tips[this.at].step.id));
    this.at += 1;
    if (this.at < this.tips.length) this.showTip();
    else this.close();
  }

  skip() {
    sfx.play('tap');
    this.save((p) => skipTutorial(p));
    this.close();
  }

  close() {
    this.busy = true;
    if (this.arrow) this.arrow.setVisible(false);
    this.handG.clear();
    this.hand.setVisible(false);
    this.tweens.killTweensOf(this.frameG);
    this.tweens.add({ targets: [this.shadeG, this.frameG], alpha: 0, duration: 200 });
    popOut(this, this.box.list.filter((o) => !(o instanceof Phaser.GameObjects.Zone)), [], () => {
      const done = this.onDone;
      this.scene.stop();
      if (done) done();
    });
  }
}

// Shows the tips for this screen + moment (if the tutorial is on and any are left), after the moment's short wait:
// pauses `scene`, opens the tip window over it, resumes it after the last tip, then runs `then` (also run when the
// tips could not show after all). `pointAt(kind)` gives the screen spot of a tip's `point` ({ x, y } or null).
// `stillOk()` is asked again after the wait (e.g. the fight is still going). Returns true if tips are coming
// (false: nothing to show, `then` is NOT run: the caller goes on by itself).
export function showTips(scene, where, when, { floor = 1, pointAt = () => null, stillOk = () => true, then = null } = {}) {
  if (import.meta.env.VITE_DEMO) return false; // never on the demo pages
  if (!tipsFor(loadProgress(), tutorial, where, when, floor).length) return false;
  const after = () => { if (then) then(); };
  scene.time.delayedCall(R.delayMs[when] ?? 500, () => {
    const mgr = scene.scene;
    const steps = tipsFor(loadProgress(), tutorial, where, when, floor); // read again: the save may have changed
    if (!mgr.isActive() || mgr.isActive('Tutorial') || !stillOk() || !steps.length) { after(); return; }
    mgr.pause();
    mgr.launch('Tutorial', {
      owner: scene,
      tips: steps.map((step) => ({ step, point: step.point && step.point !== 'none' ? pointAt(step.point) : null })),
      onDone: () => { if (mgr.isPaused()) mgr.resume(); after(); },
    });
  });
  return true;
}
