import { SHOP_OPEN } from './shopOpen.js';
import Phaser from 'phaser';
import { GAME_WIDTH, UI } from '../config.js';
import { drawWindow, uiText, comingSoonWindow, drawButton, buttonTextColor, pageEnter, pageLeave, menuHead, pageBackdrop, drawBox, hexNum } from '../entities/uiKit.js';
import Character from '../entities/Character.js';
import { floorCrop } from '../entities/floorTexture.js';
import D from '../data/heroPage.json';
import heroes from '../data/heroes.json';
import unlocks from '../data/unlocks.json';
import dungeons from '../data/dungeons.json';
import shop from '../data/shop.json';
import { lookDef, ownsLook, wornLook, wearLook } from '../systems/looks.js';
import { glossaryPage } from './heroes/heroPages.js';
import { scenePage } from './heroes/scenePage.js';
import { perkMods } from '../systems/party.js';
import { loadProgress, saveProgress, isUnlocked, requirementProgress, describeRequirement, tileGoal } from '../systems/progress.js';
import * as sfx from '../audio/sfx.js';

// The Heroes button (docs/systems/title-base.md section 5, user's pick C), opened over the camp (the camp waits,
// paused). LIST: every hero in 2 columns (locked = a shadow, its goal and a progress bar). Tap a hero:
// - from the camp: the HERO PAGE (session 57, user's pick 4): the hero in front of their banner, playtime records,
//   the skins (WEAR), DETAILS (= the glossary card).
// - from the GLOSSARY: the hero CARD (pick F): hero, intro, stats, kit. Both drawn by heroes/heroPages.js.
const L = D.layout;
const gold = () => Phaser.Display.Color.HexStringToColor(UI.gold).color; // read when drawn
const DIM = Number(L.dim);
const SHADOW = 0x1c1c26;
const W = GAME_WIDTH - L.side * 2;
const STAT_SHORT = { attack: 'ATK', health: 'HP', defense: 'DEF', resist: 'RES', evasion: 'DODGE', crit: 'CRIT', attackEfficiency: 'SPD' };
const perkText = (def) => perkMods({ def, level: 1 }).map((m) => `${m.percent !== undefined ? `+${m.percent}%` : `+${m.flat}`} ${STAT_SHORT[m.stat] || ({ skillDamage: 'skill damage', regen: 'health/s', dotDamage: 'damage over time' })[m.special] || m.special}`).join(', ');


export default class HeroesScene extends Phaser.Scene {
  constructor() {
    super('Heroes');
  }

  init(data) {
    this.from = (data && data.from) || 'Base';
    this.modal = null;
  }

  create() {
    this.scene.bringToTop();
    this.progress = loadProgress();
    pageBackdrop(this, Number(L.bg)).setInteractive();
    this.page = null;
    this.showList();
    pageEnter(this); // the page slides in from the side (uiKit)
  }

  // ---- helpers -----------------------------------------------------------------------------------

  newPage() {
    if (this.page) this.page.destroy();
    this.page = this.add.container(0, 0);
    return this.page;
  }

  button(page, x, y, w, h, label, onTap, look = 'plain', size = 'normal') {
    const line = { plain: UI.line, gold: gold(), dim: DIM, solid: UI.line }[look];
    page.add(look === 'solid' ? drawButton(this.add.graphics(), x, y, w, h) : drawWindow(this.add.graphics(), x, y, w, h, { line }));
    page.add(uiText(this, x + w / 2, y + h / 2, label, size, { plain: UI.text, gold: UI.gold, dim: UI.dim, solid: buttonTextColor() }[look]).setOrigin(0.5));
    page.add(this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (!this.modal) onTap(); }));
  }

  text(page, x, y, str, size = 'normal', color = UI.text, extra = {}) {
    const t = uiText(this, x, y, str, size, color, extra);
    page.add(t);
    return t;
  }

  // The top row (menu look 2): the flat back box, the plain big title beside it.
  top(page, back, title, onBack) {
    page.add(menuHead(this, L.back, back, title, () => { if (this.modal) return; sfx.play('tap'); onBack(); }));
  }

  hero(page, def, x, feet, scale, shadow = false, look = null) {
    const ch = new Character(this, x, feet, look ? lookDef(def, look) : def).setScale(scale);
    if (shadow) for (const p of Object.values(ch.parts)) p.image.setTint(SHADOW).setTintMode(Phaser.TintModes.FILL);
    page.add(ch);
    return ch;
  }

  isOpen(id) {
    return isUnlocked(id, this.progress, unlocks);
  }

  // ---- LIST --------------------------------------------------------------------------------------

  showList() {
    const page = this.newPage(), Li = L.list, x = L.side, w = (W - Li.gap) / 2;
    this.top(page, this.from === 'Base' ? '< CAMP' : '< BACK', 'HEROES', () => this.close());
    heroes.forEach((def, i) => {
      const cx = x + (i % 2) * (w + Li.gap), cy = Li.y + Math.floor(i / 2) * (Li.h + Li.gap), open = this.isOpen(def.id);
      page.add(drawBox(this.add.graphics(), cx, cy, w, Li.h, open ? { lit: true } : { off: true }));
      if (open) {
        this.hero(page, def, cx + w / 2, cy + Li.h - 34, Li.heroScale, false, wornLook(def.id, this.progress, shop.looks));
        this.text(page, cx + w / 2, cy + Li.h - 18, D.shortNames[def.id] || def.name.toUpperCase(), 'normal').setOrigin(0.5);
      } else {
        // Locked (look 2: quiet, no gold): the name dim on top, the goal, a thin progress bar, how far along.
        const req = unlocks.requirements[def.id], p = requirementProgress(req, this.progress), T = UI.goldTheme;
        const mx = cx + w / 2, my = cy + Li.h / 2, bw = Li.barW, bx = Math.round(mx - bw / 2);
        this.text(page, mx, my - 34, D.shortNames[def.id] || def.name.toUpperCase(), 'normal', UI.dim).setOrigin(0.5);
        this.text(page, mx, my - 2, tileGoal(req), 'small').setOrigin(0.5);
        page.add(this.add.graphics().fillStyle(T.slot, 1).fillRect(bx, my + 16, bw, Li.barH).fillStyle(hexNum(UI.dim), 1).fillRect(bx, my + 16, Math.round((bw * Math.min(p.have, p.need)) / p.need), Li.barH));
        this.text(page, mx, my + 36, `${Math.min(p.have, p.need)}/${p.need}`, 'small', UI.dim).setOrigin(0.5);
      }
      page.add(this.add.zone(cx, cy, w, Li.h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => {
        if (this.modal) return;
        if (open) { sfx.play('tap'); if (this.from === 'Glossary') this.showEntry(def); else this.showHero(def); return; }
        this.modal = comingSoonWindow(this, def.name, describeRequirement(unlocks.requirements[def.id]), { onClose: () => this.time.delayedCall(0, () => { this.modal = null; }) });
        const t = this.modal.list.find((o) => o.text === 'Coming soon');
        if (t) t.setText('LOCKED').setColor(UI.dim);
      }));
    });
  }

  // ---- HERO PAGE (pick C) --------------------------------------------------------------------------

  // The hero page (heroes/scenePage.js): the line-up of skins, WEAR, records, DETAILS.
  showHero(def) { scenePage(this, def); }

  // The look `def` wears (CLASSIC by default).
  wearing(def) {
    const looks = this.looksOf(def);
    return looks.find((l) => l.worn) || looks[0];
  }

  // WEAR on the line-up page: this owned look, everywhere from now on.
  wear(def, l) { if (wearLook(this.progress, def.id, l.look ? l.id : null, shop.looks)) saveProgress(this.progress); }

  perkText(def) { return perkText(def); }

  // ---- ARMOURY (looks) ---------------------------------------------------------------------------

  // This hero's looks: CLASSIC (the hero as is) + every shop look for it. owned = can wear it (CLASSIC always).
  // While the shop is not open (shopOpen.js) the looks it would sell are left out, unless owned.
  looksOf(def) {
    const worn = wornLook(def.id, this.progress, shop.looks);
    return [{ id: 'classic', name: D.lookName, look: null, owned: true, worn: !worn },
      ...shop.looks.filter((l) => l.hero === def.id && (SHOP_OPEN || l.free || l.earned || l.seeker || ownsLook(l, this.progress))).map((l) => ({ id: l.id, name: l.name, look: l, owned: ownsLook(l, this.progress), worn: l === worn, seeker: !!l.seeker, tag: l.seeker ? D.armoury.seeker : l.free || l.earned ? D.armoury.free : `${l.price} ${D.armoury.currency}` }))];
  }

  // ---- GLOSSARY HERO (the card: opened from the Glossary, or HERO DETAILS on the hero page) ----------------

  showEntry(def, onBack) {
    glossaryPage(this, def, onBack);
  }

  close() {
    if (this.pageLeaving) return;
    pageLeave(this, () => { this.scene.resume(this.from); this.scene.stop(); }); // the page slides away first (uiKit)
  }
}
