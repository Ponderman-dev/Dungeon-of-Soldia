import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, uiText, comingSoonWindow, drawButton, buttonTextColor, pageEnter, pageLeave, markBar, pageBackdrop, backBox, titleX, drawBox, hexNum } from '../entities/uiKit.js';
import defs from '../data/settings.json';
import { version } from '../../package.json'; // (the version only: the whole file was packed into the game)
import { loadProgress, saveProgress, deleteProgress } from '../systems/progress.js';
import { readSettings, changeSetting, stepSetting } from '../systems/settings.js';
import * as sfx from '../audio/sfx.js';
import * as music from '../audio/music.js';
import { infoWindow } from '../entities/infoWindow.js';

// The Settings screen (docs/systems/title-base.md section 5, user's pick D): tabs SOUND / GAME / MORE, each setting a
// card (gold name, small hint, big buttons under it; the chosen one FILLED gold). Opened over the camp or the title
// (that scene is paused, `from`); '< CAMP' resumes it. Data: settings.json, logic: systems/settings.js.
const L = defs.layout;
const gold = () => Phaser.Display.Color.HexStringToColor(UI.gold).color; // read when drawn
const RED = Phaser.Display.Color.HexStringToColor(UI.red).color;
const DIM = Number(L.dim);
const DIM_TEXT = '#' + DIM.toString(16).padStart(6, '0');
const DEPTH = { modal: 100 };
let lastTab = 'sound'; // the tab shown last time (for this play session)

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  init(data) {
    this.from = (data && data.from) || 'Base';
    this.modal = null;
  }

  create() {
    this.scene.bringToTop();
    this.progress = loadProgress();
    pageBackdrop(this, Number(L.bg)).setInteractive(); // blocks taps below
    const B = L.back, n0 = this.children.list.length;
    backBox(this, B, L.backLabels[this.from] || L.backLabels.Base, () => { if (!this.modal) this.close(); }); // menu look 2: a flat back box, the plain big title beside it
    markBar(this.children.list.slice(n0)); // the page's top bar (uiKit)
    uiText(this, titleX(B, GAME_WIDTH), L.titleY, 'SETTINGS', 'big').setOrigin(0.5, 0);
    uiText(this, GAME_WIDTH / 2, L.versionY, `v${version}`, 'small', UI.dim).setOrigin(0.5);
    this.page = null;
    this.showTab(lastTab);
    pageEnter(this); // the page slides in from the side (uiKit)
  }

  // A flat box button (menu look 2). `look`: 'plain' / 'solid' = a lit box, cream text; 'gold' / 'filled' = the SELECTED
  // one (gold line, lit, gold text: the open tab, the chosen option); 'dim' = not selected (plain box, dim text);
  // 'red' = a plain box with red text. Added to `into` (a container) when given. Returns the tap zone.
  button(x, y, w, h, label, { look = 'plain', size = 'normal', onTap = null, into = null } = {}) {
    const sel = look === 'gold' || look === 'filled';
    const ink = { plain: UI.text, solid: UI.text, gold: UI.gold, filled: UI.gold, dim: UI.dim, red: UI.red }[look];
    const g = drawBox(this.add.graphics(), x, y, w, h, sel ? { sel: true } : look === 'dim' || look === 'red' ? {} : { pressed: false, fill: UI.goldTheme.pressedFill });
    const t = uiText(this, x + w / 2, y + h / 2, label, size, ink).setOrigin(0.5);
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    if (onTap) zone.onPress(() => { if (!this.modal) onTap(); });
    if (into) into.add([g, t, zone]);
    return zone;
  }

  // Draws one tab's cards (the old page is thrown away: every change simply redraws the tab).
  showTab(id) {
    lastTab = id;
    if (this.page) this.page.destroy();
    const page = (this.page = this.add.container(0, 0));
    const tabs = defs.tabs, T = L.tabs, W = GAME_WIDTH - L.side * 2;
    const tw = (W - T.gap * (tabs.length - 1)) / tabs.length;
    tabs.forEach((tab, i) => {
      this.button(Math.round(L.side + i * (tw + T.gap)), T.y, Math.round(tw), T.h, tab.label, {
        look: tab.id === id ? 'gold' : 'dim', into: page,
        onTap: () => { if (tab.id !== id) { sfx.play('tap'); this.showTab(tab.id); } },
      });
    });
    const set = readSettings(this.progress, defs);
    let y = L.cardsY;
    for (const card of tabs.find((t) => t.id === id).cards) y = this.drawCard(page, card, y, set) + L.cardGap;
  }

  // One card at height y; returns its bottom.
  drawCard(page, c, y, set) {
    const x = L.side, W = GAME_WIDTH - L.side * 2, P = L.pad, inner = W - P * 2;
    if (c.type === 'pair') { // two plain buttons side by side, no card
      const w = (W - L.rowGap) / 2;
      c.buttons.forEach((b, i) => this.button(x + i * (w + L.rowGap), y, w, L.plainH, b.label, { look: 'solid', into: page, onTap: () => (b.id === 'credits' || b.id === 'help' ? this.info(b.id) : this.soon(b.label, b.soon)) }));
      return y + L.plainH;
    }
    if (c.type === 'danger') {
      this.button(x, y, W, L.plainH, c.label, { look: 'red', into: page, onTap: () => this.confirmDelete(c) });
      return y + L.plainH;
    }
    page.add(drawBox(this.add.graphics(), x, y, W, L.cardH, { lit: true }));
    page.add(uiText(this, x + P, y + L.nameY, c.name, 'normal', UI.gold).setOrigin(0, 0));
    page.add(uiText(this, x + P, y + L.hintY, c.hint, 'small', UI.dim).setOrigin(0, 0));
    const ry = y + L.rowY, h = L.rowH;
    if (c.type === 'bar') {
      const v = set[c.id];
      page.add(uiText(this, x + W - P, y + L.nameY, String(v), 'normal').setOrigin(1, 0));
      const step = (dir) => { if (stepSetting(this.progress, defs, c.id, dir)) this.save(); };
      this.button(x + P, ry, h + 8, h, '-', { look: 'solid', into: page, onTap: () => step(-1) });
      this.button(x + W - P - h - 8, ry, h + 8, h, '+', { look: 'solid', into: page, onTap: () => step(1) });
      // The level: max cells between the buttons, the first v filled gold.
      const left = x + P + h + 8 + L.rowGap, room = inner - (h + 8 + L.rowGap) * 2;
      const cw = Math.floor((room - L.barGap * (c.max - 1)) / c.max), x0 = left + Math.floor((room - (cw * c.max + L.barGap * (c.max - 1))) / 2);
      const g = this.add.graphics();
      for (let i = 0; i < c.max; i++) g.fillStyle(i < v ? gold() : UI.goldTheme.slot, 1).fillRect(x0 + i * (cw + L.barGap), ry + (h - L.barCellH) / 2, cw, L.barCellH);
      page.add(g);
    } else if (c.type === 'choice') {
      const n = c.options.length, w = (inner - L.rowGap * (n - 1)) / n;
      c.options.forEach((o, i) => this.button(Math.round(x + P + i * (w + L.rowGap)), ry, Math.round(w), h, o.label, {
        look: set[c.id] === o.value ? 'filled' : 'dim', into: page,
        onTap: () => { if (changeSetting(this.progress, defs, c.id, o.value)) this.save(); },
      }));
    } else if (c.type === 'action') {
      this.button(x + P, ry, inner, h, c.button, { look: c.gold ? 'gold' : c.dim ? 'dim' : 'plain', into: page, onTap: () => this.soon(c.name, c.soon) });
    }
    return y + L.cardH;
  }

  // A setting changed: write the save, let the sounds pick it up, redraw the tab.
  save() {
    saveProgress(this.progress);
    sfx.refresh();
    music.refresh();
    sfx.play('tap');
    this.showTab(lastTab);
  }

  // CREDITS / HELP: the scrolling text window (entities/infoWindow.js, data/info.json).
  info(kind) {
    if (this.modal) return;
    this.modal = infoWindow(this, kind, { depth: DEPTH.modal, onClose: () => this.time.delayedCall(0, () => { this.modal = null; }) });
  }

  soon(title, who) {
    if (this.modal) return;
    this.modal = comingSoonWindow(this, title, who, { depth: DEPTH.modal, onClose: () => this.time.delayedCall(0, () => { this.modal = null; }) });
  }

  // DELETE SAVE: a red window asks first (KEEP / DELETE). DELETE wipes the save and starts over at the title.
  confirmDelete(c) {
    if (this.modal) return;
    sfx.play('cardOpen');
    const w = GAME_WIDTH - L.side * 2, h = 200, x = L.side, y = (GAME_HEIGHT - h) / 2;
    const box = (this.modal = this.add.container(0, 0).setDepth(DEPTH.modal));
    box.add(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7).setOrigin(0).setInteractive());
    box.add(drawBox(this.add.graphics(), x, y, w, h, { lit: true }));
    box.add(uiText(this, GAME_WIDTH / 2, y + 20, c.label, 'normal', UI.red).setOrigin(0.5, 0));
    box.add(uiText(this, GAME_WIDTH / 2, y + 56, c.confirm, 'small', UI.text, { align: 'center', wordWrap: { width: w - L.pad * 2 }, lineSpacing: 8 }).setOrigin(0.5, 0));
    const bw = (w - L.pad * 2 - L.rowGap) / 2, by = y + h - L.pad - L.plainH;
    const keep = () => { sfx.play('cardClose'); box.destroy(); this.modal = null; };
    const wipe = () => {
      deleteProgress();
      sfx.refresh();
      music.refresh();
      this.scene.stop(this.from);
      if (this.from === 'Pause') this.scene.stop('Battle'); // opened from a paused fight: that fight ends too
      this.scene.start('Title');
    };
    for (const [i, label, look, fn] of [[0, c.no, 'plain', keep], [1, c.yes, 'red', wipe]]) {
      const bx = x + L.pad + i * (bw + L.rowGap);
      box.add(drawBox(this.add.graphics(), bx, by, bw, L.plainH));
      box.add(uiText(this, bx + bw / 2, by + L.plainH / 2, label, 'normal', look === 'red' ? UI.red : UI.text).setOrigin(0.5));
      box.add(this.add.zone(bx, by, bw, L.plainH).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(fn));
    }
  }

  // Back to the screen that opened Settings.
  close() {
    if (this.pageLeaving) return;
    sfx.play('tap');
    pageLeave(this, () => { this.scene.resume(this.from); this.scene.stop(); }); // the page slides away first (uiKit)
  }
}
