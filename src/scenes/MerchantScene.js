import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, drawRarityFrame, drawBandCard, uiText, uiButton, hexNum, rarityShine, drawButton, buttonTextColor, colorStyle } from '../entities/uiKit.js';
import { itemIconKey } from '../entities/itemIconTexture.js';
import { itemsOff } from '../systems/items.js';
import { FRAMED_SIZE } from '../systems/itemIcons.js';
import * as sfx from '../audio/sfx.js';
import rooms from '../data/rooms.json';
import rarities from '../data/rarities.json';
import { tradeFor, canTrade, merchantItem, canSwap, itemPoints, pointsOf, canAddPayment } from '../systems/merchant.js';

const M = rooms.kinds.merchant;
const SHEET_TOP = 44;
const BUTTON_Y = GAME_HEIGHT - 92;
const ROW_X = 24, ROW_W = GAME_WIDTH - 48; // a hero's row of items
const RED = 0xf25a4a;
const rcss = (r) => '#' + Number(rarities[r].color).toString(16).padStart(6, '0');

// The MERCHANT sheet (session 77, the user's design; rules in systems/merchant.js). One visit = ONE trade + ONE swap:
// - menu: two big choices, TRADE (with the 2 items on sale shown small) and SWAP (user), then
// - offers: the trade cards (pay items worth `cost` points, itemPoints by rarity: ONE item of that rarity, rolled as the sheet opens and shown with its icon + text), the swap box, Leave;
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
    // The items on sale, picked once as the squad walks in (user: show what you get, not a '?').
    this.offers = M.trades.map((t) => merchantItem({ itemDefs: P.itemDefs, heroes: this.state.heroes, rewardRules: P.rewardRules, rarity: t.rarity, offered: this.state.offeredOnce }));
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

  // Everything drawn so far in this view (its content from `top` to `bottom`) moves down so it sits in the middle of
  // the sheet above the bottom buttons (user: centre it, not stuck at the top). Call before adding the bottom buttons.
  centerBlock(top, bottom) {
    const dy = Math.max(0, Math.round((SHEET_TOP + 16 + BUTTON_Y - 16) / 2 - (top + bottom) / 2));
    for (const o of this.view.list) o.y += dy;
    return dy;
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

  // What items are worth, one small line at y: 'Worth: common 1  rare 2  epic 4  legendary 8', each in its colour.
  pointsLegend(y) {
    const parts = [['Worth:', UI.soft], ...Object.entries(M.itemPoints).map(([r, n]) => [`${rarities[r].label.toLowerCase()} ${n}`, rcss(r)])];
    const texts = parts.map(([str, col]) => this.text(0, y, str, 'small', col, 0));
    let x = Math.round(GAME_WIDTH / 2 - (texts.reduce((w, t) => w + t.width, 0) + 8 * (texts.length - 1)) / 2);
    for (const t of texts) { t.x = x; x += t.width + 8; }
  }

  // ---- the menu: TWO big choices first, TRADE or SWAP (user: highlight them first) --------------------------------
  showMenu() {
    this.clear();
    const heroes = this.state.heroes;
    this.text(GAME_WIDTH / 2, 86, 'MERCHANT', 'big', UI.gold);
    this.text(GAME_WIDTH / 2, 116, 'One trade and one swap', 'small', UI.soft);
    const canAnySwap = heroes.some((a) => heroes.some((b) => canSwap(M, a, b, 1)));
    const canAnyTrade = M.trades.some((t, i) => this.offers[i] && canTrade(M, this.payload.itemDefs, heroes, t.rarity));
    // A big RAISED choice (user: make it look like a button that begs to be pressed): a dark gold lip under it, a
    // light top edge, and a solid gold button inside; pressing pushes the whole tile down onto its lip.
    const LIP = 6;
    const tile = (y, h, title, line, status, enabled, onTap, extra, action) => {
      const x = 24, w = GAME_WIDTH - 48;
      const lip = this.add2(this.add.graphics());
      lip.fillStyle(0x05030a, 1).fillRect(x, y + LIP, w, h); // the edge it sits on
      lip.fillStyle(enabled ? 0x8a6418 : UI.goldTheme.offEdge, 1).fillRect(x + 2, y + LIP, w - 4, h - 2);
      const start = this.view.list.length;
      const g = this.add2(this.add.graphics());
      const bw = 230, bx = GAME_WIDTH / 2 - bw / 2, bh = 36, by = y + h - bh - 12;
      const bg = this.add2(this.add.graphics());
      let label = null;
      const paint = (pressed) => {
        g.clear();
        g.fillStyle(enabled ? hexNum(UI.gold) : UI.goldTheme.offEdge, 1).fillRect(x, y, w, h);
        g.fillStyle(enabled ? 0xfff2b0 : UI.goldTheme.offEdge, 1).fillRect(x + 4, y + 4, w - 8, 2); // the lit top edge
        g.fillStyle(pressed ? UI.goldTheme.pressedFill : enabled ? UI.goldTheme.fill : UI.goldTheme.offFill, 1).fillRect(x + 4, y + 6, w - 8, h - 10);
        bg.clear();
        if (enabled) drawButton(bg, bx, by, bw, bh, { primary: true, pressed });
        if (label) label.setColor(buttonTextColor(true, pressed, true));
      };
      this.text(GAME_WIDTH / 2, y + 32, title, 'huge', enabled ? UI.gold : UI.dim);
      this.text(GAME_WIDTH / 2, y + 66, line, 'small', enabled ? UI.text : UI.dim);
      if (extra) extra(x, y, w, h, enabled);
      if (enabled) label = this.text(GAME_WIDTH / 2, by + bh / 2, action, 'normal', buttonTextColor(true, false, true));
      else this.text(GAME_WIDTH / 2, by + bh / 2, status, 'small', UI.dim);
      paint(false);
      if (!enabled) return;
      const parts = this.view.list.slice(start);
      const zone = this.add2(this.add.zone(x, y, w, h + LIP).setOrigin(0).setInteractive({ useHandCursor: true }));
      zone.on('pointerdown', () => {
        if (this.closing || this.tilePressed) return;
        this.tilePressed = true;
        paint(true);
        for (const o of parts) o.y += LIP - 2; // pushed down onto its lip
        sfx.play('tap');
        this.time.delayedCall(140, () => { this.tilePressed = false; onTap(); });
      });
    };
    // TRADE: the two items on sale shown small inside it
    tile(150, 216, 'TRADE', 'Pay with items for an epic\nor a legendary item', this.traded ? 'Traded' : canAnyTrade ? 'Tap to see the offers' : 'Not enough items', !this.traded && canAnyTrade, () => this.showOffers(), (x, y, w, h, on) => {
      this.offers.forEach((item, i) => {
        if (!item) return;
        const ix = GAME_WIDTH / 2 - 70 + i * 90;
        const icon = this.add2(this.add.image(ix, y + 92, itemIconKey(this, item.id, item.rarity)).setOrigin(0).setScale(2));
        const lab = this.text(ix + 20, y + 146, rarities[item.rarity].label.toLowerCase(), 'small', rcss(item.rarity));
        if (!on) [icon, lab].forEach((o) => o.setAlpha(0.5));
      });
    }, 'See the offers');
    tile(390, 140, 'SWAP', `Move up to ${M.swapMax} items\nfrom one hero to another`, this.swapped ? 'Swapped' : canAnySwap ? 'Tap to swap' : 'Nothing to swap', !this.swapped && canAnySwap, () => this.showSwap(), null, 'Swap items');
    this.centerBlock(74, 536); // tiles fitted to their content (user: the gaps looked awkward)
    this.button(GAME_WIDTH / 2 - 80, BUTTON_Y, 160, 44, 'Leave', () => this.finish());
  }

  // ---- the trade offers -----------------------------------------------------------------------------------------
  showOffers() {
    this.clear();
    const heroes = this.state.heroes;
    this.text(GAME_WIDTH / 2, 86, 'TRADE', 'big', UI.gold);
    this.text(GAME_WIDTH / 2, 116, 'Pay with items: pick one offer', 'small', UI.soft);
    this.pointsLegend(146);
    // The trades: full-width rows (the item's band, icon, text; the cost and the Trade button at the bottom).
    let y = 168;
    this.flaunt = [];
    M.trades.forEach((t, i) => {
      const item = this.offers[i];
      const x = 24, w = GAME_WIDTH - 48;
      const R = rarities[t.rarity];
      const ok = !this.traded && !!item && canTrade(M, this.payload.itemDefs, heroes, t.rarity);
      // FLAUNTED (user): a tall band with the name big, the icon 4x on a pulsing glow of its rarity colour, a gentle
      // bob, the legendary shine round the card
      const about = item ? item.description + (item.warning ? `\n${item.warning}` : '') : 'Nothing left to sell.';
      const desc = uiText(this, x + 116, y + 48, about, 'small', UI.goldTheme.body, colorStyle(about, { wordWrap: { width: w - 130, useAdvancedWrap: true }, lineSpacing: 5 }));
      const h = 48 + Math.max(116, desc.height) + 12 + 48;
      const card = this.add2(drawBandCard(this.add.graphics(), x, y, w, h, R, 36));
      if (t.rarity === 'legendary' && ok) rarityShine(this, this.add2(this.add.container(x, y)), w, h, R);
      this.add2(desc);
      this.text(x + 14, y + 19, item ? item.name : R.label, 'normal', '#ffffff', 0);
      this.text(x + 14 + 44, y + 48 + 106, R.label.toUpperCase(), 'small', rcss(t.rarity)); // under the icon (a long name would hit it on the band)
      const glow = this.add2(this.add.rectangle(x + 14 + 44, y + 48 + 44, 96, 96, Number(R.color), 0.22));
      if (item) {
        const icon = this.add2(this.add.image(x + 18, y + 52, itemIconKey(this, item.id, item.rarity)).setOrigin(0).setScale(4));
        if (ok) this.flaunt.push(icon, glow);
      } else this.mystery(x + 18, y + 52, t.rarity, 4);
      const by = y + h - 44;
      this.text(x + 14, by + 18, 'COST', 'small', UI.soft, 0);
      const g = this.text(x + 56, by + 18, `${t.cost} points`, 'normal', UI.red, 0);
      const label = this.traded ? 'Traded' : !item ? 'Sold out' : ok ? 'Trade' : 'Not enough';
      this.button(x + w - 14 - 130, by, 130, 36, label, () => this.showTrade(t, item), { enabled: ok });
      if (!ok) [card, g, desc, glow].forEach((o) => o.setAlpha(0.55));
      y += h + 14;
    });
    this.centerBlock(74, y - 14);
    for (let k = 0; k < this.flaunt.length; k += 2) {
      const [icon, glow] = this.flaunt.slice(k, k + 2);
      this.tweens.add({ targets: icon, y: icon.y - 3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: glow, alpha: 0.45, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.button(24, BUTTON_Y, 140, 44, '< Back', () => this.showMenu());
  }

  // ---- trade: pick the items to give up -----------------------------------------------------------------------
  showTrade(t, item) {
    this.clear();
    const picks = []; // { uid, index }
    const key = (uid, i) => picks.findIndex((p) => p.uid === uid && p.index === i);
    this.text(GAME_WIDTH / 2, 84, `PAY ${t.cost} POINTS`, 'big', UI.gold);
    // what you get: 'for' + its icon + its name in the rarity's colour, centred together
    const forT = this.text(0, 126, 'for', 'small', UI.soft, 0);
    const nameT = this.text(0, 126, item.name, 'small', rcss(item.rarity), 0);
    const left = Math.round(GAME_WIDTH / 2 - (forT.width + 8 + 40 + 8 + nameT.width) / 2);
    forT.x = left;
    this.add2(this.add.image(left + forT.width + 8, 106, itemIconKey(this, item.id, item.rarity)).setOrigin(0).setScale(2));
    nameT.x = left + forT.width + 56;
    this.pointsLegend(152);
    const count = this.text(GAME_WIDTH / 2, 172, '', 'small', UI.text);
    const chosenPoints = () => pointsOf(M, this.payload.itemDefs, picks.map((p) => this.state.heroes.find((h) => h.uid === p.uid).items[p.index]));
    const marks = this.add.graphics();
    const { spots, bottom } = this.heroRows(188, BUTTON_Y - 40 - 188, (h, i) => {
      const k = key(h.uid, i);
      if (k >= 0) picks.splice(k, 1);
      else if (canAddPayment(M, chosenPoints(), t.rarity)) picks.push({ uid: h.uid, index: i });
      sfx.play('tap');
      this.showInfo(h.items[i]);
      redraw();
    });
    this.add2(marks);
    // every item's worth, small in its icon's corner
    for (const h of this.state.heroes) h.items.forEach((id, i) => {
      const sp = spots[h.uid][i];
      this.add2(uiText(this, sp.x + sp.size, sp.y + sp.size + 2, String(itemPoints(M, this.payload.itemDefs, id)), 'small', '#ffffff', { stroke: '#000000', strokeThickness: 3 }).setOrigin(1, 1));
    });
    this.centerBlock(72, bottom); // (the marks move with it: they are drawn in the same view)
    this.info = this.text(GAME_WIDTH / 2, BUTTON_Y - 22, 'Tap the items to give up', 'small', UI.soft);
    this.button(24, BUTTON_Y, 140, 44, '< Back', () => this.showOffers());
    const go = this.button(GAME_WIDTH - 24 - 180, BUTTON_Y, 180, 44, 'Trade', () => this.doTrade(t, item, picks), { enabled: false });
    const redraw = () => {
      marks.clear();
      for (const { uid, index } of picks) {
        const s = spots[uid][index];
        marks.fillStyle(RED, 0.35).fillRect(s.x, s.y, s.size, s.size);
        marks.lineStyle(3, RED, 1).strokeRect(s.x - 2, s.y - 2, s.size + 4, s.size + 4);
        const c = s.size / 2, d = s.size / 4;
        marks.lineStyle(3, 0xffffff, 1).lineBetween(s.x + c - d, s.y + c - d, s.x + c + d, s.y + c + d).lineBetween(s.x + c + d, s.y + c - d, s.x + c - d, s.y + c + d);
      }
      const pts = chosenPoints();
      count.setText(`${pts} / ${t.cost} points`).setColor(pts >= t.cost ? UI.red : UI.text);
      go.setEnabled(pts >= t.cost);
    };
    redraw();
  }

  doTrade(t, offer, picks) {
    const ids = picks.map((p) => this.state.heroes.find((h) => h.uid === p.uid).items[p.index]);
    if (this.traded || pointsOf(M, this.payload.itemDefs, ids) < tradeFor(M, t.rarity).cost) return;
    const owners = picks.map((p) => this.state.heroes.find((h) => h.uid === p.uid));
    const given = this.state.takeItems(picks);
    const item = offer;
    if (!item || !this.state.heroes.some((h) => h.alive)) { // nobody left to take it (cannot happen in a room): the items go back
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
      // Sharpest Blade: say it when the move leaves the taker with items that do nothing.
      const defs = this.payload.itemDefs;
      const lost = from && to && picks.length ? itemsOff({ items: [...to.items, ...picks.map((i) => from.items[i])] }, defs).length - itemsOff(to, defs).length : 0;
      if (lost > 0) this.info.setText(`WARNING: Sharpest Blade turns off ${lost} item${lost > 1 ? 's' : ''}`).setColor(UI.red);
      else if (this.info.text.startsWith('WARNING')) this.info.setText('');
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
