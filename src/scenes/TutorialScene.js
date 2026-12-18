import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawBox, uiText, popIn, popOut } from '../entities/uiKit.js';
import tutorial from '../data/tutorial.json';
import { loadProgress, saveProgress } from '../systems/progress.js';
import { markSeen, skipTutorial, tipNumber, tipsFor } from '../systems/tutorial.js';
import * as sfx from '../audio/sfx.js';

// HOW TO PLAY tips (data/tutorial.json, rules in systems/tutorial.js). Launched over a paused screen by
// showTips() below: a shade, one tip window (title, text, 'TIP n / all', GOT IT + SKIP TUTORIAL) and, when the tip
// points at something, a bobbing arrow at it. The tips of one moment show one after another; then the screen under
// it is resumed (onDone). Each tip is saved as seen when it is closed; SKIP TUTORIAL ends the whole tutorial.
const R = tutorial.rules, B = R.box, WD = R.words;

export default class TutorialScene extends Phaser.Scene {
  constructor() {
    super('Tutorial');
  }

  init(data) {
    this.tips = data.tips; // [{ step, point: { x, y } | null }]
    this.onDone = data.onDone;
    this.owner = data.owner; // the screen under the tips (it may hold its own copy of the save)
    this.at = 0;
  }

  create() {
    this.scene.bringToTop();
    this.busy = false;
    this.shade = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, B.shade).setOrigin(0).setInteractive(); // blocks taps on the screen under it
    this.showTip();
  }

  showTip() {
    if (this.box) this.box.destroy();
    if (this.arrow) { this.arrow.destroy(); this.arrow = null; }
    const { step, point } = this.tips[this.at];
    const cx = GAME_WIDTH / 2, w = B.w, x = (GAME_WIDTH - w) / 2, inner = w - 2 * B.pad;
    const box = (this.box = this.add.container(0, 0));
    const num = tipNumber(tutorial, step.id);
    const small = uiText(this, cx, 0, WD.step.replace('{n}', num.n).replace('{all}', num.all), 'small', UI.gold).setOrigin(0.5, 0);
    const title = uiText(this, cx, 0, step.title, 'normal', UI.text, { align: 'center', wordWrap: { width: inner, useAdvancedWrap: true } }).setOrigin(0.5, 0);
    const text = uiText(this, cx, 0, step.text, 'small', UI.text, { align: 'center', lineSpacing: 8, wordWrap: { width: inner, useAdvancedWrap: true } }).setOrigin(0.5, 0);
    const h = B.pad + small.height + B.titleGap + title.height + B.titleGap + text.height + B.pad + 2 * B.btnH + B.btnGap + B.pad;
    // The window sits away from what the arrow points at (a point low on the screen = the window up top).
    const low = Math.min(B.bottomY, GAME_HEIGHT - h - 16); // a step's `at` (top / bottom) wins: e.g. the rooms tip stays off the chests
    const y = step.at === 'top' ? B.topY : step.at === 'bottom' ? low : !point ? Math.round((GAME_HEIGHT - h) / 2) : point.y > GAME_HEIGHT / 2 ? B.topY : low;
    box.add(drawBox(this.add.graphics(), x, y, w, h, { lit: true }));
    let ty = y + B.pad;
    for (const t of [small, title, text]) { t.setY(ty); box.add(t); ty += t.height + B.titleGap; }
    ty += B.pad - B.titleGap;
    const button = (label, main, by, onTap) => {
      const bx = x + B.pad, bw = w - 2 * B.pad;
      box.add(drawBox(this.add.graphics(), bx, by, bw, B.btnH, { sel: main }));
      box.add(uiText(this, cx, by + B.btnH / 2, label, main ? 'normal' : 'small', main ? UI.gold : UI.text).setOrigin(0.5));
      const zone = this.add.zone(bx, by, bw, B.btnH).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.onPress(() => { if (!this.busy) onTap(); });
      box.add(zone);
    };
    button(WD.ok, true, ty, () => this.next());
    button(WD.skip, false, ty + B.btnH + B.btnGap, () => this.skip());
    if (point) this.drawArrow(point);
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
    g.setAngle(down ? 0 : 180).setPosition(Math.round(Phaser.Math.Clamp(x, s + 6, GAME_WIDTH - s - 6)), Math.round(y - dir * B.arrowGap));
    this.arrow = g;
    this.tweens.add({ targets: g, y: g.y - dir * B.bobPx, duration: B.bobMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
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
