import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, drawRarityFrame, drawBandCard, drawBox, drawOffCross, hexNum, rarityShine, tintFrame, colorStyle } from '../entities/uiKit.js';
import Character, { headPortrait } from '../entities/Character.js';
import itemTypes from '../data/itemTypes.json';
import rarities from '../data/rarities.json';
import { canReceive, itemOff, itemsOff } from '../systems/items.js';
import { itemIconKey } from '../entities/itemIconTexture.js';
import { bookPageIconKey, skillIconKey } from '../entities/skillIconTexture.js';
import { FRAMED_SIZE } from '../systems/itemIcons.js';
import * as sfx from '../audio/sfx.js';
import bookData from '../data/skillBooks.json';
import { rollBookPages, pageFit, groupMate } from '../systems/books.js';
import { SKILL_COLORS } from '../config.js';
import { showTips } from './TutorialScene.js';
import tokenRules from '../data/tokens.json';
import { loadProgress, saveProgress } from '../systems/progress.js';
import { tutorialOn } from '../systems/tutorial.js';
import { pixelBurst } from '../entities/pixelBurst.js';
import fx from '../data/tokenFx.json';
import { rerollState, spendReroll, rerollsLeft } from '../systems/tokens.js';

// The interface look (config.js UI, entities/uiKit.js; session 70, mock-up docs/proposals/skill-fx/make-ui-reward.py):
// no sheet window, the cards stand alone on a dark scrim; a rarity band on top of each card; gold = chosen.
const COLORS = { gold: hexNum(UI.gold), dim: UI.goldTheme.offEdge, cream: hexNum(UI.text) };
const MUTE = UI.goldTheme.body; // descriptions: a soft blue-white so the cream names stand out
const SOFT = UI.soft; // quiet labels (the item's kind, Lv)
const FONT = UI.font;
// Text sizes stay on the 8 / 16 grid (config.js fontGrid turns them into crisp Ironslab sizes): every old size becomes 8 (small text) or 16 (titles, names, buttons).
const px = (size) => (size >= 16 ? 16 : 8);
const SHEET_TOP = 44; // the highest the sheet ever goes; it is only as tall as each step needs and sits in the MIDDLE of the screen (screen review)
const HEAD = 52; // the sheet's top row (FLOOR N CLEARED, the Back pill); a step's content starts this far down
const SHEET_MAX_BOTTOM = GAME_HEIGHT - 8; // the lowest its bottom edge ever goes
const PAD = 16;
const CARD_W = GAME_WIDTH - PAD * 2;
const ROW_ITEM_LINES = 3; // a hero row on 'Who gets it?' grows for up to this many lines of item icons
const ROW_NAME_H = 14; // hero row: the name's height down to its baseline (the level sits on it)
const ROW_GAP = 8; // hero row: the gap under the name and under the change line
const ICON_PAD = 18; // the icon's gap from the card's left edge (user, session 41: neater gaps)
const ICON_PX = 60; // the framed item icon at 3x
const ICON_X = ICON_PAD + ICON_PX / 2; // the icon column's middle
const TEXT_X = ICON_PAD + ICON_PX + 16;
const BAND_H = 42; // the rarity band across a card's top (name left, rarity word right)
const SCRIM = [0x070914, 0.88]; // the dark cover over the dungeon behind the cards
const CARD_H = new Map(); // item id -> its card's height (measured once by drawCard) // where a card's text starts (the same gap again right of the icon)
const DESC_PX = 8; // description text size
const DESC_LINE_GAP = 7; // room between two lines of small text (user, session 67: 'these texts look too close to each other'; was 4)
const BLOCK_GAP = 12; // room between the name, the description and the 'Per stack' line (was 10 / 8)
const BACK_W = 72; // the '< BACK' box (top left, on the FLOOR N CLEARED row)
const BACK_H = 32;
const TITLE_H = 42; // the step title above the cards
const BTN_H = 72; // the confirm button at the bottom (Give / Enhance): a flat box (user, session 70: bigger; was 52)
const REROLL_W = 92; // the REROLL button, right of the step title: tall and narrow (user: 'bigger vertically, shorter horizontally')
const REROLL_H = 78;
// Two arrows in a circle, 2px a cell.
const REROLL_ICON = ['...wwww..w', '..ww..wwww', '.ww....www', 'ww....wwww', 'ww........', '........ww', 'wwww....ww', 'www....ww.', 'wwww..ww..', 'w..wwww...'];
const CARD_GAP = 24; // room between two reward cards (user, session 70: 'more breathing space'; was 12)
const CARD_PAD = 20; // room inside a reward card, above and below its icon / text (was 14)
// When the cards do not fit the screen at that spacing (4 cards: 3 items + the Shared Potion), the pick step tries
// these tighter ones in turn (user, session 70: 'with shared potion it is too much to the bottom').
const CARD_FITS = [{ gap: CARD_GAP, pad: CARD_PAD }, { gap: 16, pad: 16 }, { gap: 10, pad: 12 }, { gap: 6, pad: 8 }, { gap: 6, pad: 8, small: true }, { gap: 4, pad: 6, small: true, line: 3 }]; // small = a 2x icon without the kind word under it, wider text; line = a closer line gap (4 wordy cards)
const STAT_LABEL = { attack: 'ATK', health: 'HP', defense: 'DEF', resist: 'RES', evasion: 'EVA', crit: 'CRIT', attackEfficiency: 'SPD' };
const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

// The reward screen: a sheet that slides up over the dungeon. Pick 1 of 3 items, then choose which
// hero gets it (or go back). It only shows choices and reports the result through
// payload.onDone(itemId, heroUid), after sliding back down.
export default class RewardScene extends Phaser.Scene {
  constructor() {
    super('Reward');
  }

  init(payload) {
    this.payload = payload; // { state, choices, floor, onDone, reroll: (cards) => new cards, or null = no REROLL button }
  }

  // The living heroes' ids: hero-only skill book pages are only offered for them (books.js rollBookPages).
  squadIds() {
    return this.payload.state.heroes.filter((h) => h.alive).map((h) => h.def.id);
  }

  create() {
    this.step = 'pick';
    this.bookPages = null;
    this.chosen = null;
    this.selected = null;
    this.stepObjects = [];
    this.busy = false;
    this.closing = false;
    this.rerolled = false; // one reroll per reward screen
    // No REROLL on a new player's first run: the HOW TO PLAY tips need the screen simple.
    this.canReroll = !!this.payload.reroll && !tutorialOn(loadProgress());
    // The animations wait until the sheet has drawn twice (session 50: building the cards takes one long frame on a
    // phone, and the slide then jumped to catch up = a stutter). timeScale 0 holds every tween at its start.
    this.holdTweens(() => sfx.play('rewardUp'));

    // The dungeon behind gets darker; the sheet slides up from the bottom.
    this.dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, SCRIM[0], 0).setInteractive();
    this.tweens.add({ targets: this.dim, fillAlpha: SCRIM[1], duration: 300 });
    this.sheet = this.add.container(0, GAME_HEIGHT);
    this.sheetBg = this.add.graphics();
    this.sheet.add(this.sheetBg);
    this.banner = this.add.text(GAME_WIDTH / 2, 0, this.payload.banner || `FLOOR ${this.payload.floor} CLEARED`, { fontFamily: FONT, fontSize: '8px', color: UI.gold }).setOrigin(0.5, 0);
    // A long banner ('BOSS DEFEATED: A GOLDEN BOOK') ran under the Back pill: it wraps to two lines between the pills.
    const room = 2 * (GAME_WIDTH - PAD - BACK_W - 8 - GAME_WIDTH / 2);
    this.bannerDy = 20;
    if (this.banner.width > room) {
      if (this.banner.text.includes(': ')) this.banner.setText(this.banner.text.replace(': ', ':\n')); // break after the colon
      this.banner.setWordWrapWidth(room).setAlign('center').setLineSpacing(4);
      this.bannerDy = 14;
    }
    this.sheet.add(this.banner);
    this.top = null; // the sheet's top edge now (each step sets it with fitSheet)
    this.tweens.add({ targets: this.sheet, y: 0, duration: 420, ease: 'Cubic.easeOut' });

    // A lone golden book (boss prize) opens straight on its pages.
    if (this.payload.choices.length === 1 && this.payload.choices[0].kind === 'book') {
      this.chosen = this.payload.choices[0];
      this.bookPages = rollBookPages(bookData, this.chosen.book, Math.random, this.squadIds(), { bossNo: this.chosen.bossNo });
      this.showPages();
    } else this.showPick(true);
    showTips(this, 'reward', 'pick', { floor: this.payload.floor, pointAt: () => (this.tutCards ? { holes: this.tutCards, keep: this.tutCards.map((c) => ({ ...c, h: BAND_H + 8 })) } : null) }); // HOW TO PLAY (first run): the cards spotlighted
  }

  // ---- helpers -----------------------------------------------------------------------

  // Every tween waits (timeScale 0) until the sheet has been drawn twice, then `then` runs. Used when the sheet comes
  // up AND at every step change ('Who gets it?', book pages, Back: session 75): building a step's texts is one long
  // frame on a phone, and the sheet's resize + the fade-in started in that same frame, so they jumped.
  holdTweens(then = null) {
    this.tweens.timeScale = 0;
    const token = (this.holdToken = {});
    this.events.once(Phaser.Scenes.Events.RENDER, () => this.events.once(Phaser.Scenes.Events.RENDER, () => {
      if (this.holdToken !== token) return; // a newer hold took over
      this.tweens.timeScale = 1;
      if (then) then();
    }));
  }

  // The sheet is only as tall as a step needs (`contentH` = the step's content under the top row) and sits in the
  // middle of the screen (user). Returns the sheet's new top edge (the step draws from there); this.btnY = where a
  // step's big bottom button goes. The window grows or shrinks to it in a short slide.
  fitSheet(contentH) {
    const h = Math.min(SHEET_MAX_BOTTOM - SHEET_TOP, HEAD + contentH);
    const top = Math.round(Math.max(SHEET_TOP, (GAME_HEIGHT - h) / 2));
    const bottom = top + h;
    this.btnY = bottom - 14 - BTN_H;
    const draw = (t) => { this.banner.setY(t + this.bannerDy); }; // no sheet window (session 70): the cards stand alone on the scrim
    if (this.sheetTween) this.sheetTween.stop();
    if (this.top === null) draw(top, bottom);
    else {
      // The new step's content (made right after this call) waits hidden until the sheet has its new size, then
      // fades in (it used to show at once on top of the still-moving sheet: title over the banner).
      this.events.once('prerender', () => {
        for (const o of this.stepObjects) {
          if (o.alpha === undefined) continue;
          const a = o.alpha;
          o.setAlpha(0);
          this.tweens.add({ targets: o, alpha: a, delay: 160, duration: 120 });
        }
      });
      this.holdTweens();
      const from = { t: this.top, b: this.bottom };
      this.sheetTween = this.tweens.add({ targets: from, t: top, b: bottom, duration: 160, ease: 'Quad.easeOut', onUpdate: () => draw(Math.round(from.t), Math.round(from.b)) });
    }
    this.top = top;
    this.bottom = bottom;
    return top;
  }

  // How tall a text would be (nothing is drawn).
  measure(str, size, wrap = 0) {
    const style = { fontFamily: FONT, fontSize: `${px(size)}px`, lineSpacing: px(size) / 2 };
    if (wrap) style.wordWrap = { width: wrap, useAdvancedWrap: true };
    const t = this.add.text(0, 0, str, style);
    const h = t.height;
    t.destroy();
    return h;
  }

  track(obj) {
    this.sheet.add(obj);
    this.stepObjects.push(obj);
    return obj;
  }

  clearStep() {
    for (const o of this.stepObjects) o.destroy();
    this.stepObjects = [];
    if (this.banner) this.banner.setOrigin(0.5, 0).setX(GAME_WIDTH / 2); // showPick may move it left
  }

  text(x, y, str, size, color, bold = false, wrap = 0) {
    const style = { fontFamily: FONT, fontSize: `${px(size)}px`, color, lineSpacing: px(size) / 2 };
    if (wrap) style.wordWrap = { width: wrap, useAdvancedWrap: true };
    return this.track(this.add.text(x, y, str, style));
  }

  // Text that must fit a box: wraps to `w` and shrinks a size at a time until it is at most `maxH` tall.
  fitText(x, y, str, size, color, w, maxH, bold = false) {
    const t = this.text(x, y, str, size, color, bold, w);
    if (t.height > maxH) t.setFontSize(8).setLineSpacing(4); // too tall: drop to the small size (sizes stay on the pixel grid)
    return t;
  }

  // The small "Per stack: ..." line under an item's text (items.json `perStack`: what one more copy adds).
  perStackStyle() {
    return { fontFamily: FONT, fontSize: '8px', color: UI.gold, lineSpacing: DESC_LINE_GAP, wordWrap: { width: CARD_W - TEXT_X - 16, useAdvancedWrap: true } };
  }

  // One reward card (session 70): a rarity band across the top with the name (left) and the rarity word (right); under
  // it the icon with the item's kind, the description and the gold 'Per stack' line. `h` = null: the card is as tall as
  // its text needs (its texts are made ONCE and measured, session 50: making them twice stuttered the sheet).
  // compact = the small card on 'Who gets it?': a smaller icon and only the description.
  drawCard(item, x, y, h = null, highlighted = false, compact = false) {
    const CARD_PAD = this.cardPad ?? CARD_FITS[0].pad, small = !compact && this.cardSmall; // small: the last fits (CARD_FITS)
    const card = this.add.container(x, y);
    this.track(card);
    const g = this.add.graphics();
    card.add(g);
    const R = rarities[item.rarity];
    const rare = this.add.text(CARD_W - 14, BAND_H / 2 + 2, R.label.toUpperCase(), { fontFamily: FONT, fontSize: '8px', color: UI.text }).setOrigin(1, 0.5);
    // The name: 16px, or two 16px lines when it is long (never an in-between size: they blur); the band grows with it.
    const name = this.add.text(16, 9, item.name, { fontFamily: FONT, fontSize: '16px', color: UI.text, lineSpacing: 6, wordWrap: { width: CARD_W - 16 - 14 - rare.width - 10, useAdvancedWrap: true } });
    const band = Math.max(BAND_H, Math.ceil(name.height) + 16);
    const scale = compact || small ? 2 : 3, icon = FRAMED_SIZE * scale, tx = compact ? 16 + icon + 14 : small ? ICON_PAD + icon + 12 : TEXT_X, top = band + (compact ? 12 : CARD_PAD);
    const wrap = { width: CARD_W - tx - 14, useAdvancedWrap: true };
    // Coloured words (Chill blue, Burn orange, heals green...: uiKit colorStyle, data/textColors.json); one short effect per line in the data.
    const desc = this.add.text(tx, top, item.description, colorStyle(item.description, { fontFamily: FONT, fontSize: `${DESC_PX}px`, color: MUTE, lineSpacing: this.cardLine ?? DESC_LINE_GAP, wordWrap: wrap }));
    const perStr = `Per stack: ${item.perStack}`;
    const per = item.perStack && !compact ? this.add.text(tx, desc.y + desc.height + BLOCK_GAP, perStr, colorStyle(perStr, { ...this.perStackStyle(), wordWrap: wrap })) : null;
    // A drawback the player must not miss (items.json `warning`, Sharpest Blade): red, on the small card too.
    const warn = item.warning ? this.add.text(tx, (per || desc).y + (per || desc).height + BLOCK_GAP, item.warning, { ...this.perStackStyle(), color: UI.red, wordWrap: wrap }) : null;
    const textH = (warn || per || desc).y + (warn || per || desc).height - top;
    const need = band + Math.max(compact ? icon + 24 : small ? icon + 2 * CARD_PAD : icon + CARD_PAD + 32, (compact ? 12 : CARD_PAD) + textH + (compact ? 12 : CARD_PAD));
    if (h == null) h = need;
    const paint = (lit) => drawBandCard(g.clear(), 0, 0, CARD_W, h, R, band, { lit }); // the card's line + band = its rarity (the tapped card lights up)
    paint(highlighted);
    if (item.rarity === 'legendary') rarityShine(this, card, CARD_W, h, R);
    const ix = (compact ? 16 : ICON_PAD) + icon / 2;
    card.add(this.add.image(ix, compact ? band + (h - band) / 2 : band + CARD_PAD + icon / 2, itemIconKey(this, item.id, item.rarity)).setScale(scale));
    if (!compact && !small) card.add(this.add.text(ix, band + CARD_PAD + icon + 14, itemTypes[item.type].label.toUpperCase(), { fontFamily: FONT, fontSize: '8px', color: SOFT }).setOrigin(0.5));
    card.add([name, rare, desc]);
    if (per) card.add(per);
    if (warn) card.add(warn);
    card.paint = paint;
    card.h = h;
    return card;
  }

  // ---- step 1: pick a reward ---------------------------------------------------------

  showPick(first = false) {
    this.step = 'pick';
    this.clearStep();
    // The sheet fits the title and the cards (screen review: smaller, the dungeon shows above it).
    // The cards are made at the roomy spacing; only when they would run off the screen are they remade tighter.
    const room = SHEET_MAX_BOTTOM - SHEET_TOP - HEAD - 16;
    let cards, heights, total, CARD_GAP;
    for (const fit of CARD_FITS) {
      if (cards) for (const c of cards) { this.stepObjects.splice(this.stepObjects.indexOf(c), 1); c.destroy(); }
      this.cardPad = fit.pad;
      this.cardSmall = !!fit.small;
      this.cardLine = fit.line ?? null;
      CARD_GAP = fit.gap;
      cards = this.payload.choices.map((item) => this.drawCard(item, PAD, 0)); // each as tall as it needs
      heights = cards.map((c) => c.h);
      total = TITLE_H + 8 + heights.reduce((a, b) => a + b, 0) + CARD_GAP * (heights.length - 1);
      if (total <= room) break;
    }
    this.cardPad = null;
    this.cardSmall = false;
    this.cardLine = null;
    const top = this.fitSheet(total + 16) + HEAD - 8;
    // With the REROLL button: the banner and the title stand left, the button right of them.
    const left = this.canReroll && rerollsLeft(loadProgress(), tokenRules) > 0; // no token = no button (user)
    if (left) this.banner.setOrigin(0, 0).setX(PAD);
    this.text(left ? PAD : GAME_WIDTH / 2, top, 'CHOOSE A REWARD', 28, UI.text, true).setOrigin(left ? 0 : 0.5, 0);
    if (left) this.drawReroll(GAME_WIDTH - PAD - REROLL_W, this.top + 4, REROLL_W, REROLL_H);

    let y = top + TITLE_H + 8;
    this.itemCards = cards;
    this.tutCards = []; // where the cards end up (HOW TO PLAY spotlight)
    this.payload.choices.forEach((item, i) => {
      const h = heights[i];
      this.tutCards.push({ x: PAD, y, w: CARD_W, h });
      const card = cards[i].setY(y);
      const hit = this.track(this.add.zone(PAD + CARD_W / 2, y + h / 2, CARD_W, h).setInteractive());
      hit.on('pointerdown', () => {
        if (this.busy || this.closing) return;
        card.paint(true);
        this.busy = true;
        this.time.delayedCall(140, () => { this.busy = false; this.chooseCard(item); });
      });
      // The cards rise in one after another (only the first time the sheet comes up).
      if (first) {
        card.setAlpha(0).setY(y + 40);
        this.tweens.add({ targets: card, alpha: 1, y, duration: 320, delay: 260 + i * 110, ease: 'Back.easeOut', onStart: () => sfx.play('rewardCard') });
      }
      y += h + CARD_GAP;
    });
  }

  // REROLL beside the title (systems/tokens.js): one token = new item cards, once per screen. The small line = how many
  // are left, or (dim) why it can't be used.
  drawReroll(x, y, w, h) {
    const saved = loadProgress();
    const s = rerollState(saved, tokenRules, { usedHere: this.rerolled, usedThisRun: this.payload.state.rerollsUsed || 0 });
    const under = s.can ? `${s.left} LEFT` : { used: 'USED', run: 'RUN LIMIT' }[s.why];
    drawBox(this.track(this.add.graphics()), x, y, w, h, { off: !s.can });
    const mid = x + w / 2, F = fx.reroll;
    this.rerollIcon = this.track(this.rerollArrows(s.can ? COLORS.gold : hexNum(UI.dim), 3).setPosition(mid, y + 25));
    // Ready to use: the arrows give a half turn now and then (they look the same after it).
    if (s.can) this.idleSpin = this.tweens.add({ targets: this.rerollIcon, angle: 180, duration: F.idleSpinMs, delay: F.idleEveryMs / 2, repeat: -1, repeatDelay: F.idleEveryMs, ease: 'Back.easeInOut' });
    this.text(mid, y + 46, 'REROLL', 8, s.can ? UI.text : UI.dim).setOrigin(0.5, 0);
    this.text(mid, y + 60, under, 8, s.can ? UI.gold : UI.dim).setOrigin(0.5, 0);
    if (s.can) this.track(this.add.zone(x + w / 2, y + h / 2, w + 8, h + 12).setInteractive()).onPress(() => this.reroll());
  }

  // The two arrows, their middle at the graphics' own spot, `px` screen pixels a cell.
  rerollArrows(color, px) {
    const g = this.add.graphics().fillStyle(color, 1), half = (REROLL_ICON.length * px) / 2;
    REROLL_ICON.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'w') g.fillRect(i * px - half, j * px - half, px, px); }));
    return g;
  }

  reroll() {
    if (this.busy || this.closing || this.step !== 'pick') return;
    const saved = loadProgress(), st = this.payload.state;
    if (!rerollState(saved, tokenRules, { usedHere: this.rerolled, usedThisRun: st.rerollsUsed || 0 }).can || !spendReroll(saved, tokenRules)) return;
    saveProgress(saved); // paid first: the token is gone even if the game is closed now
    st.rerollsUsed = (st.rerollsUsed || 0) + 1;
    this.rerolled = true;
    if (this.idleSpin) this.idleSpin.stop();
    // The arrows spin with a few gold sparks; the cards leave and come in with the reward screen's own moves (finish(), showPick(true)).
    const icon = this.rerollIcon, F = fx.reroll;
    this.busy = true;
    pixelBurst(this, { x: icon.x, y: icon.y, colors: [COLORS.gold, 0xffffff], count: F.sparks, speed: [60, 240], depth: 50, parent: this.sheet });
    this.tweens.add({ targets: icon, scale: 1.5, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
    for (const c of this.itemCards) this.tweens.add({ targets: c, y: c.y + GAME_HEIGHT, delay: Math.max(0, F.spinMs - 300), duration: 300, ease: 'Cubic.easeIn' });
    this.tweens.add({ targets: icon, angle: 720, duration: F.spinMs, ease: 'Cubic.easeOut', onComplete: () => {
      this.payload.choices = this.payload.reroll(this.payload.choices);
      sfx.play('rewardUp');
      this.busy = false;
      this.top = null; // the title and the button stay put (fitSheet would fade them)
      this.holdTweens();
      this.showPick(true);
    } });
  }

  chooseCard(item) {
    sfx.play('tap');
    this.chosen = item;
    if (item.kind === 'potion') return this.finish(item.id, null); // the potion heals the whole party: no hero to choose
    if (item.kind === 'book') {
      this.bookPages = this.bookPages || rollBookPages(bookData, item.book, Math.random, this.squadIds(), { bossNo: item.bossNo }); // the same 3 pages if you go back and forth
      return this.showPages();
    }
    this.showAssign();
    showTips(this, 'reward', 'assign', { floor: this.payload.floor, stillOk: () => this.step === 'assign', pointAt: () => ({ holes: (this.heroGraphics || []).filter((r) => canReceive(r.hero, this.chosen)).map(({ x, y, w, h }) => ({ x, y, w, h })) }) });
  }

  // ---- skill book: pick a page, then the hero's skill (then, on a full skill, which modifier it replaces) -------

  // The '< BACK' box at the top left, on the FLOOR N CLEARED row (call it after fitSheet). Plain: no gold.
  backButton(onTap) {
    const bw = BACK_W, bx = PAD, by = this.top + 8;
    drawBox(this.track(this.add.graphics()), bx, by, bw, BACK_H);
    this.text(bx + bw / 2, by + BACK_H / 2, '< BACK', 8, UI.text).setOrigin(0.5);
    this.track(this.add.zone(bx + bw / 2, by + BACK_H / 2, bw + 10, BACK_H + 10).setInteractive()).onPress(() => { sfx.play('tap'); onTap(); });
  }

  // A step's confirm button at the bottom (GIVE TO ..., ENHANCE ...): a plain flat box, lit with a cream line once
  // there is something to confirm; dim before that. No red, no cursor.
  drawConfirm(label, on) {
    drawBox(this.buttonGraphics.clear(), PAD, this.btnY, CARD_W, BTN_H, on ? { sel: true, line: COLORS.cream } : { off: true });
    this.buttonText.setText(label.toUpperCase()).setColor(on ? UI.text : UI.dim);
  }

  // Page card sizes: normal, or COMPACT when a book shows more than 3 pages (the Skill Dealer's 5) so all fit.
  pageLook() {
    return this.compactPages
      ? { iconX: ICON_PAD + 30, textX: ICON_PAD + 60 + 14, desc: 8, name: 16, label: 8, nameY: 24, descY: 48, minH: 84, iconScale: 3, gap: 10 }
      : { iconX: ICON_X, textX: TEXT_X, desc: DESC_PX, name: 16, label: 8, nameY: 32, descY: 60, minH: 112, iconScale: 3, gap: 12 }; // big icons (user): each page gets its own icon later
  }

  pageHeight(page) {
    const L = this.pageLook();
    const probe = this.add.text(0, 0, page.text, { fontFamily: FONT, fontSize: `${L.desc}px`, lineSpacing: DESC_LINE_GAP, wordWrap: { width: CARD_W - L.textX - 16, useAdvancedWrap: true } });
    const h = probe.height;
    probe.destroy();
    return Math.max(L.minH, L.descY + h + (this.compactPages ? 10 : 16));
  }

  // One page card: the book icon, STAT PAGE / its tag (Debuff, Heal...), its name and what it does.
  drawPageCard(page, x, y, h, lit = false) {
    const card = this.track(this.add.container(x, y));
    const L = this.pageLook();
    const g = this.add.graphics();
    // A page card wears its own TIER's frame (session 45): stat pages common, hero-only pages the crimson hero frame.
    const tier = page.kind === 'stat' ? 'common' : page.tier || 'common';
    const R = tier === 'hero' ? bookData.heroFrame : rarities[tier];
    const rc = Number(R.color);
    const heroName = page.hero && (this.payload.state.heroes.find((h) => h.def.id === page.hero) || {}).def;
    const label = page.kind === 'stat' ? 'STAT PAGE' : tier === 'hero' ? `HERO PAGE - ${((heroName && heroName.name) || page.hero).toUpperCase()} ONLY` : `${R.label} - ${(page.tag || '').toUpperCase()}`;
    const paint = (on) => {
      g.clear();
      drawRarityFrame(g, 0, 0, CARD_W, h, R, { lit: on });
    };
    paint(lit);
    card.add(g);
    if (tier === 'legendary' || tier === 'hero') rarityShine(this, card, CARD_W, h, R);
    card.add(this.add.image(L.iconX, h / 2 - (this.compactPages ? 0 : 8), bookPageIconKey(this, page, R)).setScale(L.iconScale)); // the page's own tome, its tier's frame
    card.add(this.add.text(L.textX, this.compactPages ? 9 : 14, label, { fontFamily: FONT, fontSize: `${L.label}px`, color: hex(rc) }));
    card.add(this.add.text(L.textX, L.nameY, page.name, { fontFamily: FONT, fontSize: `${L.name}px`, color: UI.text }));
    card.add(this.add.text(L.textX, L.descY, page.text, { fontFamily: FONT, fontSize: `${L.desc}px`, color: MUTE, lineSpacing: DESC_LINE_GAP, wordWrap: { width: CARD_W - L.textX - 16, useAdvancedWrap: true } }));
    card.paint = paint;
    return card;
  }

  showPages() {
    this.step = 'pages';
    this.clearStep();
    const pages = this.bookPages;
    this.compactPages = pages.length > 3;
    const gap = this.pageLook().gap;
    const heights = pages.map((p) => this.pageHeight(p));
    const total = TITLE_H + 26 + heights.reduce((a, b) => a + b, 0) + gap * (heights.length - 1);
    const top = this.fitSheet(total + 16) + HEAD - 8;
    if (this.payload.choices.length > 1) this.backButton(() => this.showPick());
    this.text(GAME_WIDTH / 2, top, 'CHOOSE A PAGE', 28, UI.text, true).setOrigin(0.5, 0);
    this.text(GAME_WIDTH / 2, top + 36, 'It stays on one skill for the rest of the run.', 13, MUTE).setOrigin(0.5, 0);
    let y = top + TITLE_H + 26;
    pages.forEach((page, i) => {
      const card = this.drawPageCard(page, PAD, y, heights[i]);
      this.track(this.add.zone(PAD + CARD_W / 2, y + heights[i] / 2, CARD_W, heights[i]).setInteractive()).on('pointerdown', () => {
        if (this.busy || this.closing) return;
        card.paint(true);
        sfx.play('tap');
        this.busy = true;
        this.time.delayedCall(140, () => { this.busy = false; this.showSkillPick(page); });
      });
      y += heights[i] + gap;
    });
  }

  // Which hero's skill gets the page: every hero is a row with its two skill buttons (attack red, support green).
  showSkillPick(page) {
    this.step = 'skill';
    this.clearStep();
    this.pickedPage = page;
    this.target = null;
    const heroes = this.payload.state.heroes;
    const sumText = `${page.name}: ${page.text}`;
    // One hero row: the hero + name on top, then its two skills as FULL-WIDTH boxes one under the other (user
    // 2026-12-04: the boxes were too small; full width = the skill name fits in the big size).
    const TOP = 50, BOX_H = 62, BOX_GAP = 4, rowH = TOP + 2 * BOX_H + BOX_GAP + 8 + 10;
    const T = this.fitSheet(42 + this.measure(sumText, 13, CARD_W) + 12 + rowH * heroes.length + 4 + BTN_H + 14) + HEAD - 6;
    this.backButton(() => this.showPages());
    this.text(GAME_WIDTH / 2, T, 'WHICH SKILL?', 26, UI.text, true).setOrigin(0.5, 0);
    const sum = this.text(PAD, T + 32, sumText, 13, MUTE, false, CARD_W);
    const limits = this.payload.state.rules.books || {};
    const skillDefs = this.payload.state.skillDefs;
    let y = T + 42 + sum.height;
    const bh = BOX_H;
    this.skillButtons = [];
    for (const hero of heroes) {
      const g = this.track(this.add.graphics());
      const HC = tintFrame(hero.def.color || '0x8a8a9a'); // each hero's row + skill boxes wear the hero's own colour (user)
      drawRarityFrame(g, PAD, y, CARD_W, rowH - 10, HC);
      const ch = headPortrait(this, hero.def, PAD + 32, y + TOP / 2 + 2, 3); // the hero's head only (user)
      ch.setAlpha(hero.alive ? 1 : 0.35);
      this.track(ch);
      this.text(PAD + 60, y + 16, hero.name, 17, UI.text, true).setAlpha(hero.alive ? 1 : 0.5);
      const bw = CARD_W - 24;
      hero.skills.forEach((slot, idx) => {
        const bx = PAD + 12;
        const by = y + TOP + idx * (BOX_H + BOX_GAP);
        const fit = pageFit(hero, idx, page, limits);
        const usable = fit === 'ok' || fit === 'replace' || fit === 'swap';
        const pages = slot.pages || [];
        const stats = pages.filter((p) => p.kind === 'stat').length;
        const mods = pages.filter((p) => p.kind === 'modifier').length;
        const col = SKILL_COLORS[slot.kind] || SKILL_COLORS.attack;
        const bg = this.track(this.add.graphics());
        const btn = { bg, bx, by, bw, bh, hero, idx, fit, col };
        btn.paint = (on) => {
          bg.clear();
          if (usable) drawRarityFrame(bg, bx, by, bw, bh, HC, { lit: on });
          else drawWindow(bg, bx, by, bw, bh, { line: COLORS.dim });
          if (on) { // PICKED (user 2026-12-06: bolder): a light glow inside + a thick gold border just outside the box
            const T = 4;
            bg.fillStyle(0xffffff, 0.14).fillRect(bx + 2, by + 2, bw - 4, bh - 4);
            bg.fillStyle(COLORS.gold, 1).fillRect(bx - T - 1, by - T - 1, bw + 2 * T + 2, T).fillRect(bx - T - 1, by + bh + 1, bw + 2 * T + 2, T)
              .fillRect(bx - T - 1, by - 1, T, bh + 2).fillRect(bx + bw + 1, by - 1, T, bh + 2);
          }
        };
        btn.paint(false);
        const IN = 12; // the text's gap from the box's frame (user: neater)
        btn.nameText = this.fitText(bx + IN, by + 10, skillDefs[slot.id].name, 17, usable ? UI.text : MUTE, bw - 2 * IN - 40, 28, true); // big name, one line
        const note = fit === 'dead' ? 'Fallen' : fit === 'full' ? 'Stat pages full' : fit === 'duplicate' ? 'Already has it' : fit === 'wrongSkill' ? 'Not this skill' : fit === 'replace' ? 'Full: replaces one' : fit === 'swap' ? `Swaps ${groupMate(slot.pages, page).name}` : `${stats}${limits.maxStatPages != null ? '/' + limits.maxStatPages : ''} stats\n${mods}${limits.modifierSlots != null ? '/' + limits.modifierSlots : ''} mods`;
        // The skill's own pixel icon (skillIcons.json, at the battle HUD's 2x) in the bottom-right corner (user, session 54)
        const iconKey = skillIconKey(this, slot.id), ICON = 32;
        if (iconKey) this.track(this.add.image(bx + bw - IN - ICON / 2 + 2, by + bh / 2, iconKey).setScale(2).setAlpha(usable ? 1 : 0.4));
        this.fitText(bx + IN, by + 42, note.replace('\n', '   '), 11, fit === 'replace' || fit === 'swap' ? '#ffd9a0' : MUTE, bw - 2 * IN - (iconKey ? ICON + 2 : 0), 26); // shrinks to stay inside the box
        if (usable) this.track(this.add.zone(bx + bw / 2, by + bh / 2, bw, bh).setInteractive()).onPress(() => this.selectSkill(btn));
        this.skillButtons.push(btn);
      });
      y += rowH;
    }
    this.buttonGraphics = this.track(this.add.graphics());
    this.buttonText = this.text(GAME_WIDTH / 2, this.btnY + BTN_H / 2, '', 18, UI.text, true).setOrigin(0.5);
    this.drawBookButton();
    this.track(this.add.zone(GAME_WIDTH / 2, this.btnY + BTN_H / 2, CARD_W, BTN_H).setInteractive()).onPress(() => this.confirmPage());
  }

  selectSkill(btn) {
    sfx.play('tap');
    this.target = btn;
    for (const b of this.skillButtons) {
      b.paint(b === btn);
      if (b.nameText) b.nameText.setColor(b === btn ? UI.gold : UI.text); // the picked skill's name turns gold
    }
    this.drawBookButton();
  }

  drawBookButton() {
    const t = this.target;
    const name = t && this.payload.state.skillDefs[t.hero.skills[t.idx].id].name;
    // A long label wraps onto 2 lines at the big size (user 2026-12-04: the small size was too small to read).
    this.buttonText.setFontSize(16).setLineSpacing(4).setAlign('center').setWordWrapWidth(CARD_W - 32, true);
    this.drawConfirm(t ? (t.fit === 'replace' ? 'Choose what it replaces' : `Enhance ${name}`) : 'Pick a skill', !!t);
  }

  confirmPage() {
    const t = this.target;
    if (!t || this.closing) return;
    if (t.fit === 'replace') return this.showReplace(t);
    this.finish(this.chosen.id, t.hero.uid, { page: this.pickedPage, index: t.idx, replace: null });
  }

  // The skill already has its 2 modifiers: the new page replaces the one you tap.
  showReplace(t) {
    this.step = 'replace';
    this.clearStep();
    const skill = this.payload.state.skillDefs[t.hero.skills[t.idx].id];
    const subText = `${skill.name} can hold 2 modifiers. ${this.pickedPage.name} takes the place of the one you tap.`;
    const mods = (t.hero.skills[t.idx].pages || []).filter((p) => p.kind === 'modifier');
    const cardsH = mods.reduce((a, p) => a + this.pageHeight(p) + 14, 0);
    const T = this.fitSheet(42 + this.measure(subText, 13, CARD_W) + 12 + cardsH + 2) + HEAD - 6;
    this.backButton(() => this.showSkillPick(this.pickedPage));
    this.text(GAME_WIDTH / 2, T, 'REPLACE WHICH PAGE?', 26, UI.text, true).setOrigin(0.5, 0);
    const sub = this.text(PAD, T + 32, subText, 13, MUTE, false, CARD_W);
    let y = T + 44 + sub.height;
    mods.forEach((p, i) => {
      const h = this.pageHeight(p);
      const card = this.drawPageCard(p, PAD, y, h);
      this.track(this.add.zone(PAD + CARD_W / 2, y + h / 2, CARD_W, h).setInteractive()).on('pointerdown', () => {
        if (this.closing) return;
        card.paint(true);
        this.finish(this.chosen.id, t.hero.uid, { page: this.pickedPage, index: t.idx, replace: i });
      });
      y += h + 14;
    });
  }

  // ---- step 2: choose who gets it ----------------------------------------------------

  // The line on a hero's row: what a STAT item changes for this hero, with real numbers ("DEF 12 → 24", up to
  // two stats). Other items show nothing there (user: no copies line).
  changeLine(hero, item) {
    const stats = [...new Set(item.effects.filter((e) => e.stat).map((e) => e.stat))].slice(0, 2);
    if (!stats.length) return '';
    const after = this.payload.state.previewStats(hero.uid, item.id);
    return stats.map((st) => `${STAT_LABEL[st]} ${Math.round(hero.stats[st])}>${Math.round(after.stats[st])}`).join('  ');
  }

  // Sharpest Blade (item `blocks`): what giving `item` to this hero would waste, or null. Either the item itself would
  // not work (the hero holds a Blade), or the item (a Blade) switches off items the hero already has.
  offWarning(hero, item) {
    const defs = this.payload.state.itemDefs;
    if (itemOff({ items: [...hero.items, item.id] }, item, defs)) return { text: "WON'T WORK: Sharpest Blade" };
    const lost = itemsOff(hero, defs, item).length - itemsOff(hero, defs).length;
    if (lost > 0) return { text: `TURNS OFF ${lost} ITEM${lost > 1 ? 'S' : ''} (X)` };
    return null;
  }

  // "Who gets it?" (session 70): the item's small card on top, then ONE ROW PER HERO: a plain face, name + level, one
  // green line of what changes, and (only when some hero has items) the items it already holds. The picked row is lit
  // and ticked. Tap a row, then GIVE (a plain flat box).
  showAssign() {
    this.step = 'assign';
    this.clearStep();
    this.selected = null;
    const item = this.chosen;
    const heroes = this.payload.state.heroes;
    const card = this.drawCard(item, PAD, 0, null, false, true);
    const itemH = card.h;
    // Each hero row grows for its item icons (0 to ROW_ITEM_LINES lines; then they shrink to fit).
    let rowGap = 16, cardGap = 22; // airier rows (user, session 70)
    const TX = 86, btnGap = 12;
    const iconW = CARD_W - TX - 44;
    const perLine = Math.max(1, Math.floor((iconW + 3) / (FRAMED_SIZE + 3)));
    const lines = Math.max(0, ...heroes.map((h) => Math.min(ROW_ITEM_LINES, Math.ceil(new Set(h.items).size / perLine))));
    let rowH = 92 + (lines ? lines * (FRAMED_SIZE + 3) + 3 : 0);
    const need = () => TITLE_H + itemH + cardGap + (rowH + rowGap) * heroes.length + btnGap + BTN_H + 14;
    // Too tall for the screen (many item kinds late in a run): closer rows first, then lower ones (the icons shrink).
    const room = SHEET_MAX_BOTTOM - SHEET_TOP - HEAD;
    if (need() > room) { rowGap = 8; cardGap = 12; }
    if (need() > room) rowH -= Math.ceil((need() - room) / heroes.length);
    const T = this.fitSheet(need()) + HEAD - 8;
    this.text(GAME_WIDTH / 2, T, 'WHO GETS IT?', 26, UI.text, true).setOrigin(0.5, 0);
    this.backButton(() => this.showPick()); // back to the 3 rewards (changed your mind)
    card.setY(T + TITLE_H);

    this.heroGraphics = [];
    let y = T + TITLE_H + itemH + cardGap;
    for (const [i, hero] of heroes.entries()) {
      const ok = canReceive(hero, item);
      const g = this.track(this.add.graphics());
      this.heroGraphics.push({ g, x: PAD, y, w: CARD_W, h: rowH, hero });
      this.drawHeroCard(i, false);
      const alpha = ok ? 1 : 0.45;
      this.track(new Character(this, PAD + 44, y + 80, hero.def).setScale(3).setAlpha(alpha)); // the whole hero, as in battle (user, session 70: back from the face only)

      // Name with the level on its baseline, the change line under it, then the items.
      const line = ok ? this.changeLine(hero, item) : hero.alive ? 'Can\'t take more' : 'Fallen';
      const name = this.text(PAD + TX, y + 20, hero.name.toUpperCase(), 17, UI.text, true).setAlpha(alpha);
      this.text(PAD + TX + name.width + 10, y + 20 + ROW_NAME_H - 4, `Lv ${hero.level}`, 8, SOFT).setAlpha(alpha);
      const off = ok ? this.offWarning(hero, item) : null; // Sharpest Blade: in red instead of the change line
      if (off) this.text(PAD + TX, y + 54, off.text, 8, UI.red);
      else if (line) this.text(PAD + TX, y + 54, line, 8, ok ? UI.green : SOFT).setAlpha(alpha);
      if (lines && hero.items.length) this.drawIconGrid(hero, PAD + TX, y + 78, iconW, y + rowH - 8 - (y + 78), alpha, item);

      if (ok) this.track(this.add.zone(PAD + CARD_W / 2, y + rowH / 2, CARD_W, rowH).setInteractive()).onPress(() => this.selectHero(i));
      y += rowH + rowGap;
    }

    // The Give button at the bottom.
    this.buttonGraphics = this.track(this.add.graphics());
    this.buttonText = this.text(GAME_WIDTH / 2, this.btnY + BTN_H / 2, '', 18, UI.text, true).setOrigin(0.5);
    this.drawButton();
    this.track(this.add.zone(GAME_WIDTH / 2, this.btnY + BTN_H / 2, CARD_W, BTN_H).setInteractive()).onPress(() => this.confirm());
  }

  // All the hero's items (framed icons, a white number = copies) in a box from (x, top), w wide and h tall: up to
  // 3 lines at full size; when even 3 lines are too few the icons shrink until every one fits (user: no "+N").
  // Items that do nothing (Sharpest Blade), or would once the hero takes `extra`, are dim with a red X.
  drawIconGrid(hero, x, top, w, h, alpha, extra = null) {
    const off = new Set(itemsOff(hero, this.payload.state.itemDefs, extra));
    const counts = new Map();
    for (const id of hero.items) counts.set(id, (counts.get(id) || 0) + 1);
    const kinds = [...counts.entries()];
    if (!kinds.length) return null;
    const perLine = (sc) => Math.floor((w + 3 * sc) / ((FRAMED_SIZE + 3) * sc));
    const lines = Math.max(1, Math.min(ROW_ITEM_LINES, Math.ceil(kinds.length / perLine(1)))); // only as many lines as it needs
    let scale = Math.min(1, h / lines / (FRAMED_SIZE + 3));
    while (perLine(scale) * lines < kinds.length) scale *= 0.9;
    const step = (FRAMED_SIZE + 3) * scale;
    const n = perLine(scale);
    const style = { fontFamily: FONT, fontSize: '8px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 };
    kinds.forEach(([id, count], i) => {
      const def = this.payload.state.itemDefs[id];
      const ix = Math.round(x + (i % n) * step);
      const iy = Math.round(top + Math.floor(i / n) * step);
      this.track(this.add.image(ix, iy, itemIconKey(this, id, def.rarity)).setOrigin(0).setScale(scale).setAlpha(off.has(id) ? alpha * 0.4 : alpha));
      if (off.has(id)) this.track(drawOffCross(this.add.graphics(), ix, iy, FRAMED_SIZE * scale).setAlpha(alpha));
      if (count > 1) this.track(this.add.text(ix + FRAMED_SIZE * scale + 1, iy + FRAMED_SIZE * scale + 1, String(count), style).setOrigin(1, 1).setAlpha(alpha));
    });
  }

  // A hero's row: a plain box; the picked one is lit, with a cream line and a tick on the right.
  drawHeroCard(i, selected) {
    const { g, x, y, w, h, hero } = this.heroGraphics[i];
    drawBox(g.clear(), x, y, w, h, selected ? { sel: true, line: COLORS.cream } : hero.alive ? {} : { off: true });
    if (!selected) return;
    const tx = x + w - 38, ty = y + 46; // a pixel tick (3px squares)
    g.fillStyle(COLORS.cream, 1);
    [[0, 0], [3, 3], [6, 6], [9, 3], [12, 0], [15, -3], [18, -6]].forEach(([dx, dy]) => g.fillRect(tx + dx, ty + dy, 3, 6));
  }

  drawButton() {
    const bad = this.selected && this.offWarning(this.selected, this.chosen);
    this.drawConfirm(this.selected ? `${bad ? 'Give anyway:' : 'Give to'} ${this.selected.name}` : 'Pick a hero', !!this.selected);
  }

  selectHero(i) {
    sfx.play('tap');
    this.heroGraphics.forEach((_, idx) => this.drawHeroCard(idx, idx === i));
    this.selected = this.heroGraphics[i].hero;
    this.drawButton();
  }

  confirm() {
    if (!this.selected) return;
    this.finish(this.chosen.id, this.selected.uid);
  }

  // The sheet slides back down, then the battle gets the result.
  // `book` = { page, index, replace } when a skill book page was written into a skill.
  finish(itemId, heroUid, book = null) {
    if (this.closing) return;
    this.closing = true;
    sfx.play(heroUid ? 'itemGiven' : 'potion');
    this.tweens.add({ targets: this.dim, fillAlpha: 0, duration: 260 });
    this.tweens.add({ targets: this.sheet, y: GAME_HEIGHT, duration: 300, ease: 'Cubic.easeIn', onComplete: () => this.payload.onDone(itemId, heroUid, book) });
  }
}
