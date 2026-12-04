import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, uiText, sceneFade, sceneFadeIn, pageBackdrop } from '../entities/uiKit.js';
import Character from '../entities/Character.js';
import { floorCrop } from '../entities/floorTexture.js';
import { itemIconKey } from '../entities/itemIconTexture.js';
import G from '../data/gameOver.json';
import heroes from '../data/heroes.json';
import items from '../data/items.json';
import dungeons from '../data/dungeons.json';
import { clockText } from '../systems/runStats.js';
import * as sfx from '../audio/sfx.js';
import { copyText } from '../systems/clipboard.js';

// The game-over summary (docs/systems/title-base.md), after the defeat screen's CONTINUE. ONE page, layout C 'HERO
// ROWS' (user's pick 2026-12-04): run card, damage-share bar, a card per hero (head portrait, fell to, 4 stats, items
// with copies), bosses beaten, run code, CAMP / TRY AGAIN. Data: `summary` from systems/runStats.js finishRun.
const gold = () => Phaser.Display.Color.HexStringToColor(UI.gold).color; // read when drawn
const DIM = 0x55556a;
const W = GAME_WIDTH - G.side * 2;
const heroDef = (id) => heroes.find((h) => h.id === id);
const shortName = (name) => name.replace(/^The /, '').split(' the ')[0]; // 'Grukk the War Drum' -> 'Grukk'
// A white copies number in the icon's bottom-right corner (like the reward screen), only when 2+.
const copiesText = (scene, rx, by, n, px) => scene.add.text(rx, by, String(n), { fontFamily: UI.font, fontSize: `${px}px`, color: '#ffffff', stroke: '#000000', strokeThickness: Math.max(3, px / 3) }).setOrigin(1, 1);
const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); // 48 210
// 999 / 1.8K / 48.9K / 149K: at most 5 characters, so 4 stats fit side by side on a hero card.
const short = (n) => (n < 1000 ? num(n) : n < 100000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n / 1000)}K`);
const hex = (c) => Phaser.Display.Color.HexStringToColor(c).color;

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
    const S = this.summary, page = this.newPage(), x = G.side, cx = GAME_WIDTH / 2, heroesRun = S.heroes;
    this.text(page, cx, G.title.y, G.title.text, 'big', UI.red).setOrigin(0.5, 0);
    // Fixed bottom: CAMP / TRY AGAIN, the run code just above them.
    const B = G.bottom, by = GAME_HEIGHT - B.margin - B.h, bw = (W - B.gap) / 2;
    this.button(page, x, by, bw, B.h, 'CAMP', () => this.leave('Base', { fromTitle: true }));
    this.button(page, x + bw + B.gap, by, bw, B.h, 'TRY AGAIN', () => this.leave('Squad', { lastRun: this.lastRun }), 'filled');
    const codeY = by - G.code.gap - G.code.h;
    if (S.code) this.drawCode(page, codeY);
    // Hero card heights: one more icon row per row of items past the first (smaller steps first if it would not fit).
    const top = G.run.y + G.run.h, room = codeY - 8 - top;
    const layoutFor = (step) => {
      const perRow = Math.floor((W - G.pad * 2 + step - 20) / step);
      const hs = heroesRun.map((h) => G.hero.h + (Math.max(1, Math.ceil(h.items.filter((id) => items[id]).length / perRow)) - 1) * G.hero.extraRowH);
      return { step, perRow, hs, used: G.share.h + hs.reduce((a, b) => a + b, 0) + G.bosses.h };
    };
    let L = layoutFor(G.hero.iconStep);
    if (L.used + 5 * G.gap > room) L = layoutFor(22);
    const share = L.used + 5 * 4 <= room; // a very long item list: the damage-share bar makes room
    if (!share) L.used -= G.share.h;
    const gaps = share ? 5 : 4, gap = Math.max(4, Math.min(G.gap * 2, (room - L.used) / gaps)); // spread spare room
    this.drawRunCard(page);
    let y = top + gap;
    if (share) {
      this.drawShare(page, y);
      y += G.share.h + gap;
    }
    heroesRun.forEach((h, i) => {
      this.drawHeroRow(page, h, i, y, L.hs[i], L);
      y += L.hs[i] + gap;
    });
    this.drawBosses(page, y);
  }

  // RUN <code> with a COPY button beside it (centred together); the button says COPIED! for a moment.
  drawCode(page, y) {
    const C = G.code, cx = GAME_WIDTH / 2, code = this.summary.code;
    const label = this.text(page, 0, y + C.h / 2, `RUN ${code}`, 'small', UI.text).setOrigin(0, 0.5);
    const left = Math.round(cx - (label.width + C.space + C.btnW) / 2), bx = left + label.width + C.space;
    label.setX(left);
    const g = this.add.graphics();
    const btn = this.text(page, bx + C.btnW / 2, y + C.h / 2, 'COPY', 'small', UI.text).setOrigin(0.5);
    page.addAt(g, page.list.indexOf(btn));
    const draw = (line) => g.clear() && drawWindow(g, bx, y, C.btnW, C.h, { line });
    draw(UI.line);
    // A finger-sized tap area round the small button.
    const zone = this.add.zone(bx - 8, y - 10, C.btnW + 16, C.h + 20).setOrigin(0).setInteractive({ useHandCursor: true });
    page.add(zone);
    zone.onPress(async () => {
      if (this.leaving) return; // (onPress already plays the tap)
      const ok = await copyText(code);
      if (!btn.active) return; // left the screen meanwhile
      btn.setText(ok ? 'COPIED!' : 'FAILED').setColor(ok ? UI.green : UI.red);
      draw(gold());
      this.time.delayedCall(C.doneMs, () => { if (btn.active) { btn.setText('COPY').setColor(UI.text); draw(UI.line); } });
    });
  }

  // FLOOR / TIME / KILLS, then NEW BEST! (old N) or the best floor.
  drawRunCard(page) {
    const S = this.summary, R = G.run, x = G.side, cx = GAME_WIDTH / 2;
    page.add(drawWindow(this.add.graphics(), x, R.y, W, R.h));
    [['FLOOR', S.floor], ['TIME', clockText(S.ms)], ['KILLS', num(S.kills)]].forEach(([label, v], i) => {
      const mx = x + (W * (i * 2 + 1)) / 6;
      this.text(page, mx, R.y + R.labelY, label, 'small', UI.dim).setOrigin(0.5, 0);
      this.text(page, mx, R.y + R.valueY, String(v), 'big').setOrigin(0.5, 0);
    });
    const line = S.newBest ? `NEW BEST!${S.oldBest ? `   Old best: ${S.oldBest}` : ''}` : `Best: ${S.oldBest}`;
    this.text(page, cx, R.y + R.bestY, line, 'small', S.newBest ? UI.gold : UI.dim).setOrigin(0.5, 0);
  }

  // DAMAGE SHARE: one bar split in the heroes' colours, each part's % under it (when there is room).
  drawShare(page, y) {
    const H = this.summary.heroes, C = G.share, x = G.side, total = H.reduce((s, h) => s + h.damage, 0);
    page.add(drawWindow(this.add.graphics(), x, y, W, C.h));
    this.text(page, x + G.pad, y + C.labelY, 'DAMAGE SHARE', 'small', UI.dim);
    const bw = W - G.pad * 2, bar = this.add.graphics();
    page.add(bar);
    if (!total) { bar.fillStyle(DIM, 1).fillRect(x + G.pad, y + C.barY, bw, C.barH); return; }
    let bx = x + G.pad;
    H.forEach((h, i) => {
      const w = i === H.length - 1 ? x + G.pad + bw - bx : Math.round((bw * h.damage) / total);
      const col = G.heroColors[i % G.heroColors.length];
      bar.fillStyle(hex(col), 1).fillRect(bx, y + C.barY, Math.max(0, w - 2), C.barH);
      if (w >= C.minPctW) this.text(page, bx, y + C.pctY, `${Math.round((h.damage / total) * 100)}%`, 'small', col);
      bx += w;
    });
  }

  // One hero: head portrait on the floor (their colour under it), name, fell on N to <killer>, 4 stats, items.
  drawHeroRow(page, h, i, y, hh, L) {
    const P = G.hero, x = G.side, pad = G.pad, col = G.heroColors[i % G.heroColors.length], def = heroDef(h.id);
    page.add(drawWindow(this.add.graphics(), x, y, W, hh));
    const px = x + pad, py = y + pad, ps = P.portrait;
    page.add(floorCrop(this, dungeons.A.tileColors[0], 200, px, py, ps, ps));
    page.add(this.headPortrait(def, px + ps / 2, py + ps / 2, P.headScale));
    page.add(this.add.graphics().fillStyle(hex(col), 1).fillRect(px, py + ps, ps, P.colorBarH));
    const tx = x + P.textX;
    this.text(page, tx, y + P.nameY, h.name.toUpperCase(), 'normal', UI.gold);
    const fell = this.text(page, tx, y + P.fellY, `Fell on floor ${h.fellFloor}`, 'small', UI.dim);
    if (h.killer) {
      const by = this.text(page, fell.x + fell.width, y + P.fellY, ' to ', 'small', UI.dim);
      this.text(page, by.x + by.width, y + P.fellY, h.killer.name.replace(/^The /, '').toUpperCase(), 'small', UI.red);
    }
    // DAMAGE / HEALING / KILLS / TAKEN in 4 columns across the card (DAMAGE and HEALING get the wider ones).
    [['DAMAGE', h.damage], ['HEALING', h.healing], ['KILLS', h.kills], ['TAKEN', h.taken]].forEach(([label, v], k) => {
      const sx = x + pad + P.statX[k];
      this.text(page, sx, y + P.statsY, label, 'small', UI.dim);
      this.text(page, sx, y + P.statsY + P.valueDy, short(v), 'normal');
    });
    // Items (copies number on 2+).
    const held = h.items.filter((id) => items[id]), iy = y + P.itemsY;
    if (!held.length) this.text(page, x + pad, iy + 6, 'No items.', 'small', UI.dim);
    held.forEach((id, k) => {
      const ix = x + pad + (k % L.perRow) * L.step, jy = iy + Math.floor(k / L.perRow) * P.extraRowH;
      page.add(this.add.image(ix, jy, itemIconKey(this, id, items[id].rarity)).setOrigin(0));
      const n = (h.copies && h.copies[id]) || 1;
      if (n > 1) page.add(copiesText(this, ix + 22, jy + 22, n, 8));
    });
  }

  // Only the hero's head (the other parts hidden), centred on (cx, cy).
  headPortrait(def, cx, cy, scale) {
    const head = def.parts.head || Object.values(def.parts)[0];
    const ch = new Character(this, cx - head.x * scale, cy - head.y * scale, def).setScale(scale);
    const keep = ch.parts.head || Object.values(ch.parts)[0];
    for (const part of Object.values(ch.parts)) if (part !== keep) part.image.setVisible(false);
    return ch;
  }

  // BOSSES BEATEN (name, floor, time) in columns, NEXT: FLOOR N on the right.
  drawBosses(page, y) {
    const C = G.bosses, x = G.side, list = this.summary.bosses;
    page.add(drawWindow(this.add.graphics(), x, y, W, C.h));
    this.text(page, x + G.pad, y + C.labelY, 'BOSSES BEATEN', 'small', UI.dim);
    if (this.summary.nextBoss) this.text(page, x + W - G.pad, y + C.labelY, `NEXT: FLOOR ${this.summary.nextBoss}`, 'small', UI.dim).setOrigin(1, 0);
    if (!list.length) { this.text(page, x + G.pad, y + C.rowY, 'None yet.', 'small', UI.text); return; }
    const cols = list.length > C.cols * 2 ? C.cols + 1 : C.cols, cw = (W - G.pad * 2) / cols;
    list.forEach((b, k) => {
      const bx = x + G.pad + (k % cols) * cw, ry = y + C.rowY + Math.floor(k / cols) * C.rowH;
      const name = this.text(page, bx, ry, shortName(b.name).toUpperCase(), 'small', UI.gold);
      this.text(page, name.x + name.width + 8, ry, `F${b.floor}  ${clockText(b.ms)}`, 'small', UI.dim);
    });
  }

  // CAMP / TRY AGAIN: fade out, then the next screen.
  leave(key, data) {
    if (this.leaving) return;
    this.leaving = true;
    sfx.play('tap');
    sceneFade(this, key, data);
  }
}
