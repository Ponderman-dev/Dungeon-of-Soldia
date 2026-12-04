import Phaser from 'phaser';
import { GAME_WIDTH, UI } from '../config.js';
import { drawWindow } from '../entities/uiKit.js';
import Character from '../entities/Character.js';
import { floorCrop } from '../entities/floorTexture.js';
import { itemIconKey } from '../entities/itemIconTexture.js';
import G from '../data/gameOver.json';
import heroes from '../data/heroes.json';
import enemies from '../data/enemies.json';
import items from '../data/items.json';
import dungeons from '../data/dungeons.json';
import { clockText } from '../systems/runStats.js';

// MOCKUP layouts A / B / C of the game-over summary (user, 2026-12-04: 'hard to compare heroes, info hidden on
// pages, big empty gap'). Mixed into GameOverScene; picked with `layout` ('A' | 'B' | 'C'). The chosen one stays.
const W = GAME_WIDTH - G.side * 2, X = G.side;
const heroDef = (id) => heroes.find((h) => h.id === id);
const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const short = (n) => (n >= 10000 ? `${(n / 1000).toFixed(1)}K` : num(n)); // 48.9K
const hex = (c) => Phaser.Display.Color.HexStringToColor(c).color;
const SLOT_COLORS = ['#e08a72', '#7fb0ff', '#6ee07a']; // the 3 heroes, left to right (layout C)
const STATS = [['DAMAGE', 'damage'], ['HEALING', 'healing'], ['KILLS', 'kills'], ['TAKEN', 'taken']];
const bossName = (n) => n.replace(/^The /, '').split(' the ')[0].toUpperCase();

export const gameOverLayouts = {
  // Shared: title + a compact run card (FLOOR / TIME / KILLS + NEW BEST!) from y 56, `h` tall. Returns its bottom.
  goRunCard(page, y = 56, h = 84) {
    const S = this.summary, cx = GAME_WIDTH / 2;
    this.text(page, cx, 16, 'SQUAD DEFEATED', 'big', UI.red).setOrigin(0.5, 0);
    page.add(drawWindow(this.add.graphics(), X, y, W, h));
    [['FLOOR', S.floor], ['TIME', clockText(S.ms)], ['KILLS', num(S.kills)]].forEach(([label, v], i) => {
      const mx = X + (W * (i * 2 + 1)) / 6;
      this.text(page, mx, y + 10, label, 'small', UI.dim).setOrigin(0.5, 0);
      this.text(page, mx, y + 24, String(v), 'big').setOrigin(0.5, 0);
    });
    const line = S.newBest ? `NEW BEST!${S.oldBest ? `  (old ${S.oldBest})` : ''}` : `Best: ${S.oldBest}`;
    this.text(page, cx, y + h - 18, line, 'small', S.newBest ? UI.gold : UI.dim).setOrigin(0.5, 0);
    return y + h;
  },

  // Shared: the 3 heroes standing on the floor in a window (no picking). Returns the hero x positions.
  goStrip(page, y, h, scale = 3, n = this.summary.heroes.length) {
    page.add(drawWindow(this.add.graphics(), X, y, W, h));
    page.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 2, y + 2, W - 4, h - 4));
    return this.summary.heroes.map((hr, i) => {
      const hx = Math.round(X + (W * (i * 2 + 1)) / (n * 2));
      page.add(new Character(this, hx, y + h - 12, heroDef(hr.id)).setScale(scale));
      return hx;
    });
  },

  // Shared: item icons from (x, y), `perRow` a row, copies number on 2+. Returns the bottom.
  goIcons(page, hr, x, y, perRow, step = 24) {
    const held = hr.items.filter((id) => items[id]);
    if (!held.length) { this.text(page, x, y + 4, 'No items', 'small', UI.dim); return y + 20; }
    held.forEach((id, i) => {
      const ix = x + (i % perRow) * step, iy = y + Math.floor(i / perRow) * step;
      page.add(this.add.image(ix, iy, itemIconKey(this, id, items[id].rarity)).setOrigin(0));
      const c = hr.copies && hr.copies[id];
      if (c > 1) page.add(this.add.text(ix + 22, iy + 22, String(c), { fontFamily: UI.font, fontSize: '8px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 }).setOrigin(1, 1));
    });
    return y + Math.ceil(held.length / perRow) * step;
  },

  // Shared: bosses beaten in a window from y, h tall (sprite, name, floor, time), else the next boss floor.
  goBosses(page, y, h) {
    const list = this.summary.bosses;
    page.add(drawWindow(this.add.graphics(), X, y, W, h));
    this.text(page, X + 12, y + 10, 'BOSSES BEATEN', 'small', UI.dim);
    if (!list.length) { this.text(page, X + 12, y + 30, 'None yet.', 'small', UI.text); }
    const cw = Math.min(W / 2, (W - 12) / Math.max(1, list.length));
    list.forEach((b, i) => {
      const bx = X + 12 + i * cw, def = enemies[b.id] ? { id: b.id, ...enemies[b.id] } : null;
      if (def) page.add(new Character(this, bx + 20, y + h - 10, def).setScale(Math.min(2, (h - 34) / (def.height || 32))));
      this.text(page, bx + 46, y + 28, bossName(b.name), 'small', UI.text);
      this.text(page, bx + 46, y + 42, `Floor ${b.floor}  ${clockText(b.ms)}`, 'small', UI.dim);
    });
    if (this.summary.nextBoss) this.text(page, X + W - 12, y + 10, `NEXT: FLOOR ${this.summary.nextBoss}`, 'small', UI.dim).setOrigin(1, 0);
  },

  // Shared: run code + CAMP / TRY AGAIN at the bottom.
  goBottom(page) {
    if (this.summary.code) this.text(page, GAME_WIDTH / 2, 754, `RUN ${this.summary.code}`, 'small', UI.dim).setOrigin(0.5, 0);
    const B = G.bottom, bw = (W - B.gap) / 2;
    this.button(page, X, B.y, bw, B.h, 'CAMP', () => this.leave('Base', { fromTitle: true }));
    this.button(page, X + bw + B.gap, B.y, bw, B.h, 'TRY AGAIN', () => this.leave('Squad', { lastRun: this.lastRun }), 'filled');
  },

  // A: COLUMNS. Every hero stands over their own column: name, stat bars (longest = best of the 3, gold), who felled
  // them, their items. Bosses in a strip below.
  layoutA(page) {
    const H = this.summary.heroes, cw = W / 3;
    let y = this.goRunCard(page) + 10;
    const xs = this.goStrip(page, y, 96);
    y += 96 + 8;
    const top = y, h = 410;
    page.add(drawWindow(this.add.graphics(), X, top, W, h));
    const g = this.add.graphics().fillStyle(hex(UI.dim), 0.5);
    g.fillRect(Math.round(X + cw), top + 10, 1, h - 20).fillRect(Math.round(X + cw * 2), top + 10, 1, h - 20);
    page.add(g);
    H.forEach((hr, i) => {
      const cx = xs[i], left = Math.round(X + i * cw + 8), bw = cw - 16;
      const name = hr.name.toUpperCase();
      this.text(page, cx, top + 10, name, name.length > 6 ? 'small' : 'normal', UI.gold).setOrigin(0.5, 0);
      let ry = top + 36;
      for (const [label, key] of STATS) {
        const max = Math.max(1, ...H.map((o) => o[key])), best = hr[key] === max && hr[key] > 0;
        this.text(page, left, ry, label, 'small', UI.dim);
        this.text(page, left, ry + 11, short(hr[key]), 'normal', best ? UI.gold : UI.text);
        const bar = this.add.graphics().fillStyle(0x2a2846, 1).fillRect(left, ry + 33, bw, 4);
        bar.fillStyle(best ? hex(UI.gold) : hex(UI.text), 1).fillRect(left, ry + 33, Math.max(2, Math.round((bw * hr[key]) / max)), 4);
        page.add(bar);
        ry += 47;
      }
      this.text(page, left, ry, 'FELL TO', 'small', UI.dim);
      this.text(page, left, ry + 12, hr.killer ? hr.killer.name.replace(/^The /, '').toUpperCase() : '-', 'small', UI.red, { wordWrap: { width: bw } });
      this.text(page, left, ry + 48, 'ITEMS', 'small', UI.dim);
      this.goIcons(page, hr, left, ry + 62, 4, 24);
    });
    y = top + h + 8;
    this.goBosses(page, y, Math.min(70, 744 - y));
    this.goBottom(page);
  },

  // B: SCOREBOARD. Heroes stand over a table (DAMAGE / HEALING / KILLS / TAKEN / FELL ON), the best in each row gold
  // with a star, an MVP line, then the squad's items by hero and the bosses.
  layoutB(page) {
    const H = this.summary.heroes.map((o) => ({ ...o, itemCount: o.items.reduce((n, id) => n + ((o.copies && o.copies[id]) || 1), 0) }));
    let y = this.goRunCard(page) + 10;
    const xs = this.goStrip(page, y, 90);
    y += 90 + 8;
    const rows = [...STATS, ['ITEMS', 'itemCount']], rh = 36, th = rows.length * rh + 52;
    page.add(drawWindow(this.add.graphics(), X, y, W, th));
    H.forEach((hr, i) => {
      const name = hr.name.toUpperCase();
      this.text(page, xs[i], y + 10, name, name.length > 6 ? 'small' : 'normal', UI.gold).setOrigin(0.5, 0);
    });
    rows.forEach(([label, key], r) => {
      const ry = y + 34 + r * rh, max = Math.max(...H.map((o) => o[key]));
      const g = this.add.graphics().fillStyle(r % 2 ? 0x000000 : 0x24223e, r % 2 ? 0 : 1).fillRect(X + 4, ry, W - 8, rh);
      page.add(g);
      this.text(page, X + 10, ry + 3, label, 'small', UI.dim);
      H.forEach((hr, i) => {
        const best = key !== 'taken' && hr[key] === max && max > 0;
        this.text(page, xs[i], ry + 16, `${best ? '*' : ''}${short(hr[key])}`, 'normal', best ? UI.gold : UI.text).setOrigin(0.5, 0);
      });
    });
    // MVP = most damage + healing.
    const total = H.reduce((s, o) => s + o.damage, 0) || 1;
    const mvp = H.reduce((a, b) => (b.damage + b.healing > a.damage + a.healing ? b : a));
    this.text(page, GAME_WIDTH / 2, y + th - 16, `MVP ${mvp.name.toUpperCase()}: ${Math.round((mvp.damage / total) * 100)}% OF THE DAMAGE`, 'small', UI.gold).setOrigin(0.5, 0);
    y += th + 8;
    // Items by hero: a line each.
    const ih = 3 * 54 + 20;
    page.add(drawWindow(this.add.graphics(), X, y, W, ih));
    this.text(page, X + 12, y + 10, 'ITEMS', 'small', UI.dim);
    H.forEach((hr, i) => {
      const ly = y + 26 + i * 54;
      this.text(page, X + 12, ly + 4, hr.name.toUpperCase(), 'small', UI.text);
      this.goIcons(page, hr, X + 96, ly, 9, 26);
    });
    y += ih + 8;
    this.goBosses(page, y, Math.min(70, 744 - y));
    this.goBottom(page);
  },

  // C: HERO ROWS. One damage-share bar for the squad, then a row per hero (sprite, name, fell to, 4 stats, items).
  layoutC(page) {
    const H = this.summary.heroes;
    let y = this.goRunCard(page) + 10;
    // Damage share bar.
    const total = H.reduce((s, o) => s + o.damage, 0) || 1, bh = 58;
    page.add(drawWindow(this.add.graphics(), X, y, W, bh));
    this.text(page, X + 12, y + 10, 'DAMAGE SHARE', 'small', UI.dim);
    let bx = X + 12;
    const bw = W - 24, bar = this.add.graphics();
    H.forEach((hr, i) => {
      const w = i === H.length - 1 ? X + 12 + bw - bx : Math.round((bw * hr.damage) / total);
      bar.fillStyle(hex(SLOT_COLORS[i]), 1).fillRect(bx, y + 26, Math.max(0, w - 2), 12);
      const pct = `${Math.round((hr.damage / total) * 100)}%`;
      if (w > 30) this.text(page, bx + 2, y + 42, pct, 'small', SLOT_COLORS[i]);
      bx += w;
    });
    page.add(bar);
    y += bh + 8;
    const rh = 144;
    H.forEach((hr, i) => {
      const ry = y + i * (rh + 8), def = heroDef(hr.id);
      page.add(drawWindow(this.add.graphics(), X, ry, W, rh));
      // Sprite on a little floor tile, with the hero's colour under it.
      page.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 8, ry + 8, 72, 84));
      page.add(new Character(this, X + 44, ry + 86, def).setScale(3));
      page.add(this.add.graphics().fillStyle(hex(SLOT_COLORS[i]), 1).fillRect(X + 8, ry + 92, 72, 4));
      const tx = X + 92;
      this.text(page, tx, ry + 10, hr.name.toUpperCase(), 'normal', UI.gold);
      const fell = this.text(page, tx, ry + 32, `Fell on ${hr.fellFloor} to`, 'small', UI.dim);
      if (hr.killer) this.text(page, tx + fell.width + 8, ry + 32, hr.killer.name.replace(/^The /, '').toUpperCase(), 'small', UI.red);
      STATS.forEach(([label, key], s) => {
        const sx = tx + (s % 2) * 132, sy = ry + 46 + Math.floor(s / 2) * 32;
        this.text(page, sx, sy, label, 'small', UI.dim);
        this.text(page, sx, sy + 10, short(hr[key]), 'normal');
      });
      this.goIcons(page, hr, X + 8, ry + 114, 13, 25);
    });
    y += 3 * (rh + 8);
    this.goBosses(page, y, Math.min(62, 744 - y));
    this.goBottom(page);
  },
};
