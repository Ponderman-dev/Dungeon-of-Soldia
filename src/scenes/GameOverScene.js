import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, uiText, sceneFade, sceneFadeIn, pageBackdrop } from '../entities/uiKit.js';
import { drawRunSummary } from '../entities/runSummary.js';
import G from '../data/gameOver.json';
import * as sfx from '../audio/sfx.js';

// The game-over summary (docs/systems/title-base.md), after the defeat screen's CONTINUE. ONE page, layout C 'HERO
// ROWS' (user's pick 2026-12-04): run card, damage-share bar, a card per hero (head portrait, fell to, 4 stats, items
// with copies), bosses beaten, CAMP / TRY AGAIN. Data: `summary` from systems/runStats.js finishRun.
const gold = () => Phaser.Display.Color.HexStringToColor(UI.gold).color; // read when drawn
const DIM = 0x55556a;
const W = GAME_WIDTH - G.side * 2;

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  init(data) {
    this.summary = data.summary;
    this.lastRun = data.lastRun;
    this.leaving = false;
  }

  create() {
    // (no music.play: the defeat screen keeps the floor's song, user: a boss floor's song plays on, a normal floor stays silent)
    pageBackdrop(this, Number(G.bg));
    this.page = null;
    this.showSummary();
    sceneFadeIn(this);
  }

  // A new page: the old one (and its characters) is thrown away.
  newPage() {
    if (this.page) this.page.destroy();
    this.page = this.add.container(0, 0);
    return this.page;
  }

  // A window button. look: 'plain', 'filled' (gold, black text), 'dim'. Returns the tap zone.
  button(page, x, y, w, h, label, onTap, look = 'plain') {
    page.add(drawWindow(this.add.graphics(), x, y, w, h, { line: look === 'dim' ? DIM : look === 'filled' ? gold() : UI.line, fill: look === 'filled' ? gold() : UI.window }));
    page.add(uiText(this, x + w / 2, y + h / 2, label, 'normal', look === 'filled' ? '#000000' : look === 'dim' ? UI.dim : UI.text).setOrigin(0.5));
    const z = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (!this.leaving) onTap(); });
    page.add(z);
    return z;
  }

  text(page, x, y, str, size = 'normal', color = UI.text, extra = {}) {
    const t = uiText(this, x, y, str, size, color, extra);
    page.add(t);
    return t;
  }

  // ---- the one page (layout C 'HERO ROWS', user's pick) --------------------------------------------

  showSummary() {
    const S = this.summary, page = this.newPage(), x = G.side;
    // Fixed bottom: CAMP / TRY AGAIN. Everything above it: entities/runSummary.js (also Profile > RUNS).
    const B = G.bottom, by = GAME_HEIGHT - B.margin - B.h, bw = (W - B.gap) / 2;
    this.button(page, x, by, bw, B.h, 'CAMP', () => this.leave('Base', { fromTitle: true }));
    this.button(page, x + bw + B.gap, by, bw, B.h, 'TRY AGAIN', () => this.leave('Squad', { lastRun: this.lastRun }), 'filled');
    drawRunSummary(this, page, S, { runY: G.run.y, bottomY: by - G.bottom.space, title: true });
  }

  // CAMP / TRY AGAIN: fade out, then the next screen.
  leave(key, data) {
    if (this.leaving) return;
    this.leaving = true;
    sfx.play('tap');
    sceneFade(this, key, data);
  }
}
