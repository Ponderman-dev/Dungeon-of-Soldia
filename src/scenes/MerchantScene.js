import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, drawRarityFrame, drawBandCard, uiText, uiButton } from '../entities/uiKit.js';
import { itemIconKey } from '../entities/itemIconTexture.js';
import { FRAMED_SIZE } from '../systems/itemIcons.js';
import * as sfx from '../audio/sfx.js';
import rooms from '../data/rooms.json';
import rarities from '../data/rarities.json';
import { tradeFor, canTrade, merchantItem, canSwap } from '../systems/merchant.js';

const M = rooms.kinds.merchant;
const SHEET_TOP = 44;
const BUTTON_Y = GAME_HEIGHT - 92;
const ROW_X = 24, ROW_W = GAME_WIDTH - 48; // a hero's row of items
const RED = 0xf25a4a;
const rcss = (r) => '#' + Number(rarities[r].color).toString(16).padStart(6, '0');

// The MERCHANT sheet (session 77, the user's design; rules in systems/merchant.js). One visit = ONE trade + ONE swap:
// - menu: the trade cards (epic for 3 items, legendary for 5: a random item of that rarity), the swap box, Leave;
// - trade: tap the items to give up (any heroes, fallen ones too), then Trade. The scene takes them (BattleState.takeItems)
//   and rolls the item; the room then shows it on the reward sheet (pick who gets it) and opens the Merchant again;
// - swap: tap up to swapMax items of ONE hero, pick the living hero who gets them, Swap (BattleState.moveItems).
// payload: { state, itemDefs, rewardRules, traded, swapped, onChange(), onDone({ item }) }.
export default class MerchantScene extends Phaser.Scene {
  constructor() {
    super('Merchant');
  }

  init(payload) {
    this.payload = payload;
  }

  create() {
    const P = this.payload;
    this.state = P.state;
    this.traded = !!P.traded;
    this.swapped = !!P.swapped;
    this.closing = false;
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.6).setInteractive();
    this.sheet = this.add.container(0, GAME_HEIGHT);
    this.sheet.add(drawWindow(this.add.graphics(), 4, SHEET_TOP, GAME_WIDTH - 8, GAME_HEIGHT - SHEET_TOP + 40));
    this.view = this.add.container(0, 0);
    this.sheet.add(this.view);
    this.showMenu();
    this.tweens.add({ targets: this.sheet, y: 0, duration: 420, ease: 'Cubic.easeOut' });
    sfx.play('rewardUp');
  }

  // ---- helpers ------------------------------------------------------------------------------------------------
  add2(o) {
    this.view.add(o);
    return o;
  }

  text(x, y, str, size = 'normal', color = UI.text, ox = 0.5) {
    return this.add2(uiText(this, x, y, str, size, color, { align: 'center' }).setOrigin(ox, 0.5));
  }

  button(x, y, w, h, label, onTap, opts = {}) {
    const b = uiButton(this, x, y, w, h, label, { onTap: () => !this.closing && onTap(), ...opts });
    this.add2(b.container);
    return b;
  }

  clear() {
    this.view.removeAll(true);
  }

  // A 'mystery item' box: the rarity's frame with a big '?' in its colour.
  mystery(x, y, rarity, s) {
    this.add2(drawRarityFrame(this.add.graphics(), x, y, 20 * s, 20 * s, rarities[rarity]));
    this.text(x + 10 * s, y + 10 * s + 2, '?', s >= 3 ? 'big' : 'normal', rcss(rarity));
  }

  finish(result = {}) {
    if (this.closing) return;
    this.closing = true;
    this.tweens.add({ targets: this.sheet, y: GAME_HEIGHT, duration: 300, ease: 'Cubic.easeIn', onComplete: () => this.payload.onDone(result) });
  }

  // Every hero's items in rows from y0 (fallen heroes dimmed). Icons are 2x, or 1x when the rows would not fit in
  // `room` px. Tapping an item calls onTap(hero, index). Returns { bottom, spots } (spots[uid][i] = icon's x, y, size).
  heroRows(y0, room, onTap) {
    const heroes = this.state.heroes;
    const layout = (scale) => {
      const size = FRAMED_SIZE * scale, step = size + 6, per = Math.floor((ROW_W - 20 + 6) / step);
      const rowH = heroes.map((h) => 30 + Math.max(1, Math.ceil(h.items.length / per)) * step + 4);
      return { scale, size, step, per, rowH, total: rowH.reduce((a, b) => a + b, 0) + 8 * (heroes.length - 1) };
    };
    let L = layout(2);
    if (L.total > room) L = layout(1);
    const spots = {};
    let y = y0;
    heroes.forEach((h, k) => {
      const box = this.add2(drawWindow(this.add.graphics(), ROW_X, y, ROW_W, L.rowH[k], { quiet: true }));
      const name = this.text(ROW_X + 14, y + 16, h.name.toUpperCase() + (h.alive ? '' : '  (fallen)'), 'small', h.alive ? UI.text : UI.dim, 0);
      if (!h.alive) { box.setAlpha(0.7); name.setAlpha(0.8); }
      if (!h.items.length) this.text(ROW_X + 14, y + 30 + L.size / 2, 'no items', 'small', UI.dim, 0);
      spots[h.uid] = h.items.map((id, i) => {
        const x = ROW_X + 12 + (i % L.per) * L.step, iy = y + 28 + Math.floor(i / L.per) * L.step;
        const rar = (this.payload.itemDefs[id] || {}).rarity || 'common';
        const icon = this.add2(this.add.image(x, iy, itemIconKey(this, id, rar)).setOrigin(0).setScale(L.scale));
        if (!h.alive) icon.setAlpha(0.75);
        const zone = this.add2(this.add.zone(x - 2, iy - 2, L.size + 4, L.size + 4).setOrigin(0).setInteractive({ useHandCursor: true }));
        zone.on('pointerdown', () => !this.closing && onTap(h, i));
        return { x, y: iy, size: L.size };
      });
      y += L.rowH[k] + 8;
    });
    return { bottom: y - 8, spots };
  }

  // The name of the last tapped item (its rarity's colour), so the player knows what the little icons are.
  showInfo(id) {
    const def = this.payload.itemDefs[id];
    if (def && this.info) this.info.setText(def.name).setColor(rcss(def.rarity));
  }

  // ---- the menu -----------------------------------------------------------------------------------------------
  showMenu() {
    this.clear();
    const heroes = this.state.heroes;
    this.text(GAME_WIDTH / 2, 86, 'MERCHANT', 'big', UI.gold);
    this.text(GAME_WIDTH / 2, 116, 'One trade and one swap', 'small', UI.soft);
    this.text(30, 150, 'TRADE', 'normal', UI.text, 0);
    this.text(GAME_WIDTH - 30, 150, 'give up items', 'small', UI.soft, 1);
    M.trades.forEach((t, i) => {
      const w = 160, h = 236, x = 27 + i * (w + 16), y = 168;
      const R = rarities[t.rarity];
      const ok = !this.traded && canTrade(M, heroes, t.rarity);
      const card = this.add2(drawBandCard(this.add.graphics(), x, y, w, h, R, 26));
      this.text(x + w / 2, y + 14, R.label, 'small', '#ffffff');
      this.mystery(x + w / 2 - 30, y + 40, t.rarity, 3);
      this.text(x + w / 2, y + 124, 'A random\n' + t.rarity + ' item', 'small', UI.text);
      this.text(x + w / 2, y + 160, 'COST', 'small', UI.soft);
      const g = this.add2(this.add.graphics());
      for (let k = 0; k < t.cost; k++) {
        const bx = x + w / 2 - (t.cost * 22) / 2 + k * 22 + 2;
        g.lineStyle(2, RED, 1).strokeRect(bx, y + 172, 18, 18);
        g.lineStyle(2, RED, 1).lineBetween(bx + 5, y + 177, bx + 13, y + 185).lineBetween(bx + 13, y + 177, bx + 5, y + 185);
      }
      const label = this.traded ? 'Traded' : ok ? 'Trade' : `Need ${t.cost}`;
      this.button(x + 14, y + h - 42, w - 28, 32, label, () => this.showTrade(t), { enabled: ok, size: 'small' });
      if (!ok) [card, g].forEach((o) => o.setAlpha(0.55));
    });
    this.text(30, 440, 'SWAP', 'normal', UI.text, 0);
    this.add2(drawWindow(this.add.graphics(), 27, 458, GAME_WIDTH - 54, 112, { quiet: true }));
    this.text(GAME_WIDTH / 2, 488, `Move up to ${M.swapMax} items\nfrom one hero to another`, 'small', UI.text);
    const canAnySwap = heroes.some((a) => heroes.some((b) => canSwap(M, a, b, 1)));
    this.button(GAME_WIDTH / 2 - 85, 520, 170, 36, this.swapped ? 'Swapped' : 'Swap', () => this.showSwap(), { enabled: !this.swapped && canAnySwap, size: 'small' });
    this.button(GAME_WIDTH / 2 - 80, BUTTON_Y, 160, 44, 'Leave', () => this.finish());
  }

  // ---- trade: pick the items to give up -----------------------------------------------------------------------
  showTrade(t) {
    this.clear();
    const picks = []; // { uid, index }
    const key = (uid, i) => picks.findIndex((p) => p.uid === uid && p.index === i);
    this.text(GAME_WIDTH / 2, 84, `GIVE UP ${t.cost} ITEMS`, 'big', UI.gold);
    this.text(GAME_WIDTH / 2 - 26, 122, 'for a random', 'small', UI.soft);
    this.mystery(GAME_WIDTH / 2 + 50, 104, t.rarity, 2);
    const count = this.text(GAME_WIDTH / 2, 166, '', 'small', UI.text);
    const marks = this.add.graphics();
    const { spots } = this.heroRows(184, BUTTON_Y - 40 - 184, (h, i) => {
      const k = key(h.uid, i);
      if (k >= 0) picks.splice(k, 1);
      else if (picks.length < t.cost) picks.push({ uid: h.uid, index: i });
      sfx.play('tap');
      this.showInfo(h.items[i]);
      redraw();
    });
    this.add2(marks);
    this.info = this.text(GAME_WIDTH / 2, BUTTON_Y - 22, 'Tap the items to give up', 'small', UI.soft);
    this.button(24, BUTTON_Y, 140, 44, '< Back', () => this.showMenu());
    const go = this.button(GAME_WIDTH - 24 - 180, BUTTON_Y, 180, 44, 'Trade', () => this.doTrade(t, picks), { enabled: false });
    const redraw = () => {
      marks.clear();
      for (const { uid, index } of picks) {
        const s = spots[uid][index];
        marks.fillStyle(RED, 0.35).fillRect(s.x, s.y, s.size, s.size);
        marks.lineStyle(3, RED, 1).strokeRect(s.x - 2, s.y - 2, s.size + 4, s.size + 4);
        const c = s.size / 2, d = s.size / 4;
        marks.lineStyle(3, 0xffffff, 1).lineBetween(s.x + c - d, s.y + c - d, s.x + c + d, s.y + c + d).lineBetween(s.x + c + d, s.y + c - d, s.x + c - d, s.y + c + d);
      }
      count.setText(`${picks.length} / ${t.cost} chosen`).setColor(picks.length === t.cost ? UI.red : UI.text);
      go.setEnabled(picks.length === t.cost);
    };
    redraw();
  }

  doTrade(t, picks) {
    if (this.traded || picks.length !== tradeFor(M, t.rarity).cost) return;
    const owners = picks.map((p) => this.state.heroes.find((h) => h.uid === p.uid));
    const given = this.state.takeItems(picks);
    const item = merchantItem({ itemDefs: this.payload.itemDefs, heroes: this.state.heroes, rewardRules: this.payload.rewardRules, rarity: t.rarity, offered: this.state.offeredOnce });
    if (!item) { // nothing of that rarity could be given: the items go back (very rare)
      given.forEach((id, k) => owners[k].items.push(id));
      this.state.refreshStats();
      return this.showMenu();
    }
    this.traded = true;
    sfx.play('chestOpen');
    if (this.payload.onChange) this.payload.onChange();
    this.finish({ item });
  }

  // ---- swap: some items of one hero go to another -------------------------------------------------------------
  showSwap() {
    this.clear();
    const heroes = this.state.heroes;
    let from = null, to = null;
    let picks = []; // indexes in from.items
    this.text(GAME_WIDTH / 2, 84, 'SWAP ITEMS', 'big', UI.gold);
    this.text(GAME_WIDTH / 2, 114, `Tap up to ${M.swapMax} items of one hero`, 'small', UI.soft);
    const marks = this.add.graphics();
    const { bottom, spots } = this.heroRows(134, BUTTON_Y - 160 - 134, (h, i) => {
      if (from !== h) { from = h; picks = []; if (to === h) to = null; }
      const k = picks.indexOf(i);
      if (k >= 0) picks.splice(k, 1);
      else if (picks.length < M.swapMax) picks.push(i);
      if (!picks.length) from = null;
      sfx.play('tap');
      this.showInfo(h.items[i]);
      redraw();
    });
    this.add2(marks);
    const ty = Math.max(bottom + 26, BUTTON_Y - 140);
    this.text(GAME_WIDTH / 2, ty, 'Give them to:', 'normal', UI.text);
    const living = heroes.filter((h) => h.alive);
    const bw = Math.floor((GAME_WIDTH - 48 - 10 * (living.length - 1)) / living.length);
    const takers = living.map((h, k) => ({ h, b: this.button(24 + k * (bw + 10), ty + 20, bw, 40, h.name.toUpperCase(), () => { to = h; sfx.play('tap'); redraw(); }, { size: 'small' }) }));
    const count = this.text(GAME_WIDTH / 2, ty + 80, '', 'small', UI.text);
    this.info = this.text(GAME_WIDTH / 2, BUTTON_Y - 22, '', 'small', UI.soft);
    this.button(24, BUTTON_Y, 140, 44, '< Back', () => this.showMenu());
    const go = this.button(GAME_WIDTH - 24 - 180, BUTTON_Y, 180, 44, 'Swap', () => this.doSwap(from, picks, to), { enabled: false });
    const redraw = () => {
      marks.clear();
      if (from) for (const i of picks) {
        const s = spots[from.uid][i];
        marks.lineStyle(3, Number(UI.gold.replace('#', '0x')), 1).strokeRect(s.x - 2, s.y - 2, s.size + 4, s.size + 4);
      }
      for (const { h, b } of takers) {
        b.setEnabled(h !== from);
        b.setSelected(h === to);
        if (h === to) marks.lineStyle(3, Number(UI.gold.replace('#', '0x')), 1).strokeRect(b.container.x - 3, b.container.y - 3, bw + 6, 46); // the chosen hero
      }
      count.setText(from ? `${picks.length} / ${M.swapMax} chosen` : '').setColor(UI.gold);
      go.setEnabled(canSwap(M, from, to, picks.length));
    };
    redraw();
  }

  doSwap(from, picks, to) {
    if (this.swapped || !canSwap(M, from, to, picks.length)) return;
    this.state.moveItems(from.uid, picks, to.uid);
    this.swapped = true;
    sfx.play('chestOpen');
    if (this.payload.onChange) this.payload.onChange();
    if (this.traded) return this.finish();
    this.showMenu();
  }
}
