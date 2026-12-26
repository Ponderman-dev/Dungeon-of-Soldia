import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { uiText, comingSoonWindow, drawGear, pixelDisc, uiShift, buttonTextColor, squareButton, drawOct, drawBox, hexNum, pressable, prepareScreen, dropScreen, slideToScreen, whenScreenReady } from '../entities/uiKit.js';
import { nextBossFloor } from '../systems/dungeon.js';
import camp from '../data/camp.json';
import { lightTint } from '../systems/campArt.js';
import { campLayers } from '../entities/campLayers.js';
import dungeons from '../data/dungeons.json';
import { layerTexture } from '../entities/pixelLayer.js';
import Character, { headPortrait } from '../entities/Character.js';
import heroes from '../data/heroes.json';
import shop from '../data/shop.json';
import { dressed } from '../systems/looks.js';
import { isSeeker } from '../systems/seeker.js';
import { genesisToken } from '../entities/genesisToken.js';
import unlocks from '../data/unlocks.json';
import questData from '../data/quests.json';
import { SHOP_OPEN } from './shopOpen.js';
import { rollDaily, settleQuests } from '../systems/quests.js';
import { loadProgress, saveProgress, unlockedIds, isUnlocked } from '../systems/progress.js';
import profileData from '../data/profile.json';
import * as sfx from '../audio/sfx.js';
import * as music from '../audio/music.js';
import { showTips } from './TutorialScene.js';

// The Base: a campfire camp on the dungeon's flagstones (docs/systems/title-base.md). Pixel art: systems/campArt.js,
// camp.json. A mobile-game hub: a top bar (profile, settings), 3 heroes idle round the fire in the middle, a box
// at the bottom with the EXPEDITION button (slides up into the squad screen) and 4 plates (drawUi).
const P = camp.pixel;
const U = camp.ui;
const DEPTH = { ui: 2000, modal: 3000 };

export default class BaseScene extends Phaser.Scene {
  constructor() {
    super('Base');
  }

  init(data) {
    this.fromTitle = !!(data && data.fromTitle); // from the title screen: the camp fades in
    this.fromSquad = !!(data && data.fromSquad); // back from the squad screen: the buttons come in after the slide
    this.modal = null;
    this.leaving = false;
    this.heroesGone = false;
  }

  create() {
    music.play('camp');
    // Today's quests start counting here, before a run; what is already done is given (systems/quests.js).
    const now = loadProgress(), rolled = rollDaily(now, questData, shop.looks, unlockedIds(heroes, now, unlocks));
    if (settleQuests(now, questData, shop.looks).length || rolled) saveProgress(now);
    // The same stone floor as the battle rooms, with no wall: the top stays open, the way deeper. (The camp's pixel
    // layers are worked out once and kept: entities/campLayers.js.)
    const C = campLayers();
    this.add.image(0, 0, layerTexture(this, 'camp-floor', C.floor)).setOrigin(0).setScale(P).setDepth(0);
    this.add.image(0, 0, layerTexture(this, 'camp-dark', C.dark)).setOrigin(0).setScale(P).setDepth(0.5);
    this.drawProps();
    this.drawFire();
    this.drawHeroes();
    this.drawUi();
    if (this.fromTitle) this.cameras.main.fadeIn(UI.motion.slow, 0, 0, 0);
    this.nextScreen = null; // the squad screen built early (uiKit prepareScreen)
    if (this.fromSquad) this.leaving = true; // the buttons come in when the slide down has ended (arrive); no taps before that
    else this.campTips();
  }

  // HOW TO PLAY (first run): the camp's tip, its arrow on EXPEDITION.
  campTips() {
    const E = U.expedition;
    showTips(this, 'camp', 'open', { pointAt: () => ({ holes: [{ x: E.x, y: E.y, w: E.w, h: E.h }], arrow: { x: E.x + E.w / 2, y: E.y - 4 }, tap: { x: E.x + E.w / 2, y: E.y + E.h / 2 } }), stillOk: () => !this.leaving && !this.modal });
  }

  // The slide from the squad screen has ended (uiKit slideToScreen): the heroes walk down from the top to their spots
  // and the buttons come in at once, not waiting for them (user, session 55; camp.json toSquad).
  arrive() {
    this.heroesWalk(false, () => {
      for (const ch of this.heroes) ch.wanderTimer = this.time.delayedCall(Phaser.Math.Between(...camp.hero.pauseMs) * 0.5, () => this.wander(ch, ch.home.x, ch.home.y));
    });
    uiShift(this, this.uiParts, true, { onDone: () => { this.leaving = false; this.campTips(); } });
  }

  // The camp's heroes walk straight up off the top of the screen (out = true; one after another), or come back down
  // from there to their spots (out = false). done runs when the last one has arrived.
  heroesWalk(out, done) {
    const C = camp.toSquad, top = -C.offTopPx;
    if (!this.heroes.length) { done(); return; }
    let left = this.heroes.length;
    this.heroes.forEach((ch, i) => {
      this.stopWander(ch);
      const from = { x: ch.x, y: out ? ch.y : top }, to = { x: out ? ch.x : ch.home.x, y: out ? top : ch.home.y };
      ch.setPosition(from.x, from.y).setVisible(true).setWalking(true);
      ch.wanderTween = this.tweens.addCounter({ from: 0, to: 1, delay: i * C.staggerMs, // (stopWander stops it: EXPEDITION mid-walk)
        duration: (Math.abs(to.y - from.y) / C.upSpeed) * 1000,
        onUpdate: (tw) => { const t = tw.getValue(); ch.setPosition(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t).setDepth(ch.y); },
        onComplete: () => {
          ch.setWalking(false);
          if (out) ch.setVisible(false); else ch.face(ch.x <= camp.fire.x ? 1 : -1);
          if (--left === 0) done();
        } });
    });
  }

  stopWander(ch) {
    if (ch.wanderTween) { ch.wanderTween.stop(); ch.wanderTween = null; }
    if (ch.wanderTimer) { ch.wanderTimer.remove(false); ch.wanderTimer = null; }
  }

  // Up to 3 random unlocked heroes round the fire, each idly wandering near its spot (camp.json hero).
  drawHeroes() {
    const H = camp.hero, progress = loadProgress(), open = Phaser.Utils.Array.Shuffle(unlockedIds(heroes, progress, unlocks).slice());
    const defs = open.map((id) => heroes.find((h) => h.id === id)).filter(Boolean).slice(0, H.spots.length);
    this.heroes = defs.map((def, i) => {
      const [x, y] = H.spots[i];
      const ch = this.add.existing(new Character(this, x, y, dressed(def, progress, shop.looks)).setDepth(y));
      ch.home = { x, y };
      ch.face(x <= camp.fire.x ? 1 : -1);
      if (this.fromSquad) ch.setVisible(false); // they walk down from the top after the slide (arrive)
      else ch.wanderTimer = this.time.delayedCall(Phaser.Math.Between(...H.pauseMs) * (0.3 + 0.4 * i), () => this.wander(ch, x, y));
      return ch;
    });
  }

  // Back from the Shop / Heroes page: a hero whose look changed there puts it on.
  redress() {
    const progress = loadProgress();
    for (const ch of this.heroes) {
      const def = dressed(heroes.find((h) => h.id === ch.def.id), progress, shop.looks);
      if (JSON.stringify(def.parts) !== JSON.stringify(ch.def.parts)) ch.relook(def);
    }
  }

  // One idle stroll: a few steps to a random spot near home, a look at the fire, a pause, then again.
  wander(ch, homeX, homeY) {
    if (!ch.active || this.heroesGone) return; // walking off to the squad screen
    const H = camp.hero, a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    const to = { x: homeX + Math.cos(a) * r * H.radiusPx[0], y: homeY + Math.sin(a) * r * H.radiusPx[1] };
    const dist = Math.hypot(to.x - ch.x, to.y - ch.y);
    const next = () => { ch.wanderTween = null; ch.wanderTimer = this.time.delayedCall(Phaser.Math.Between(...H.pauseMs), () => this.wander(ch, homeX, homeY)); };
    if (dist < 4) return next();
    ch.face(to.x < ch.x ? -1 : 1);
    ch.setWalking(true);
    const from = { x: ch.x, y: ch.y };
    ch.wanderTween = this.tweens.addCounter({ from: 0, to: 1, duration: (dist / H.speed) * 1000, onUpdate: (tw) => {
      const t = tw.getValue();
      ch.setPosition(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t).setDepth(ch.y);
    }, onComplete: () => {
      ch.setWalking(false);
      ch.face(ch.x <= camp.fire.x ? 1 : -1); // back to watching the fire
      next();
    } });
  }

  // The hub in the navy look (session 70; camp.json ui): a tall top bar (portrait, name, best floor, gear)
  // and a framed box at the bottom with the flat crimson EXPEDITION button and four plates (HEROES, GLOSSARY, QUESTS,
  // SHOP). Each panel is drawn before what sits on it; buttons are flat (uiKit squareButton / drawOct).
  drawUi() {
    const n0 = this.children.list.length; // what drawUi adds: the bottom part first, then the top (for uiShift)
    const W = GAME_WIDTH, T = UI.goldTheme;
    const progress = loadProgress();
    const badge = (g, x, y, w, h, pressed = false) => drawOct(g, x, y, w, h, pressed ? T.frame : T.stud, pressed ? T.fill : T.tileFill);

    // The bottom box, then EXPEDITION (the camp's main action) and the four plates on it.
    const F = U.frame;
    drawBox(this.add.graphics(), F.x, F.y, F.w, F.h);
    const E = U.expedition, ex = E.x + E.w / 2, ey = E.y + E.h / 2;
    const eg = this.add.graphics();
    const color = buttonTextColor(true, false, true), boss = nextBossFloor(dungeons.A, progress.stats.bestFloor);
    const et = uiText(this, ex, ey + E.textY, E.text, E.size, color).setOrigin(0.5);
    const es = uiText(this, ex, ey + E.subY, boss ? E.sub.replace('{n}', boss) : E.subDone, 'small', color).setOrigin(0.5);
    const drawE = (pressed) => squareButton(eg.clear(), E.x, E.y, E.w, E.h, { primary: true, oct: true, pressed });
    drawE(false);
    pressable(this, this.add.zone(ex, ey, E.w, E.h).setInteractive(), { redraw: drawE, sink: [et, es], sound: 'tap', onTap: () => this.toExpedition(),
      // the squad screen is built while the finger holds (no hitch in the slide)
      onDown: () => { if (!this.leaving && !this.modal) prepareScreen(this, 'Squad', { fromCamp: true }, GAME_HEIGHT); },
      onCancel: () => dropScreen(this), enabled: () => !this.leaving && !this.modal });
    const B = SHOP_OPEN ? U.tabs : { ...U.tabs, ...U.tabs.noShop, buttons: U.tabs.buttons.filter((b) => b.scene !== 'Shop') }; // no shop yet: three wider plates
    B.buttons.forEach((b, i) => {
      const x = B.xs[i], pg = this.add.graphics();
      const icon = this.add.image(x + B.w / 2, B.y + B.iconY, layerTexture(this, `camp-icon-${b.id}`, campLayers().icons[b.id])).setScale(B.iconPx);
      const label = uiText(this, x + B.w / 2, B.y + B.labelY, b.label, B.labelSize).setOrigin(0.5);
      const draw = (pressed) => badge(pg.clear(), x, B.y, B.w, B.h, pressed);
      draw(false);
      pressable(this, this.add.zone(x + B.w / 2, B.y + B.h / 2, B.w, B.h).setInteractive(), { redraw: draw, sink: [icon, label],
        onTap: () => (b.scene ? this.openOver(b.scene) : this.comingSoon(b.label, b.who)), enabled: () => !this.leaving && !this.modal });
    });

    // The gold dot on QUESTS: a quest was done since the page was last open.
    const qi = B.buttons.findIndex((b) => b.scene === 'Quests');
    const dot = this.add.graphics();
    const drawDot = () => { dot.clear(); if (loadProgress().quests.news.length) dot.fillStyle(0x0b0f20, 1).fillRect(B.xs[qi] + B.w - 22, B.y + 8, 14, 14).fillStyle(hexNum(UI.gold), 1).fillRect(B.xs[qi] + B.w - 20, B.y + 10, 10, 10); };
    drawDot();
    this.events.on(Phaser.Scenes.Events.RESUME, drawDot);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, drawDot));

    const n1 = this.children.list.length;
    // The top bar: the profile hero's head + name + best floor (tap = Profile) | the gear (tap = Settings).
    const H = U.header, g = this.add.graphics();
    g.fillStyle(T.fill, 1).fillRect(0, 0, W, H.h).fillStyle(T.frame, 1).fillRect(0, H.h, W, 2);
    const P = H.portrait, px = P.x + P.s / 2, py = P.y + P.s / 2;
    badge(g, P.x, P.y, P.s, P.s);
    const playerName = () => (loadProgress().profile.name || profileData.defaults.name);
    const nameText = uiText(this, H.textX, H.nameY, playerName(), 'normal');
    const best = uiText(this, H.textX + 1, H.bestY, H.best.replace('{n}', progress.stats.bestFloor), 'small', UI.gold);
    // The portrait = the PROFILE HERO's head in the skin it wears (user), and a Seeker owner's turning Genesis token beside
    // it. In a box of its own, made anew after every page (hero, skin or owner may have changed there).
    const face = this.add.container(0, 0);
    const drawFace = () => {
      const now = loadProgress(), pick = now.profile.hero, id = heroes.some((h) => h.id === pick) && isUnlocked(pick, now, unlocks) ? pick : profileData.defaults.hero;
      const def = dressed(heroes.find((h) => h.id === id), now, shop.looks), art = def.parts.head, seeker = isSeeker(now);
      const head = headPortrait(this, def, px, py, Math.max(1, Math.min(P.headScale, Math.floor((P.s - 6) / Math.max(art.w, art.h)))));
      head.freeze();
      face.removeAll(true);
      face.add(head);
      if (seeker) face.add(genesisToken(this, H.token.x, py, H.token.r, H.token.px));
      nameText.setText(playerName()).setX(H.textX + (seeker ? H.token.room : 0));
      best.setX(nameText.x + 1);
    };
    drawFace();
    this.events.on(Phaser.Scenes.Events.RESUME, drawFace);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, drawFace)); // scene events outlive a restart: no pile-up
    const R = H.gear, gg = this.add.graphics(), gear = this.add.graphics();
    drawGear(gear, 0, 0, hexNum(UI.gold)).setPosition(R.x + R.s / 2, R.y + R.s / 2);
    const drawG = (pressed) => badge(gg.clear(), R.x, R.y, R.s, R.s, pressed);
    drawG(false);
    this.add.zone((R.x - 8) / 2, H.h / 2, R.x - 8, H.h).setInteractive().onPress(() => this.openOver('Profile'));
    pressable(this, this.add.zone(R.x + R.s / 2, R.y + R.s / 2, R.s + 8, R.s + 8).setInteractive(), { redraw: drawG, sink: [gear], onTap: () => this.openOver('Settings'), enabled: () => !this.leaving && !this.modal });

    const shown = (list) => list.filter((o) => !(o instanceof Phaser.GameObjects.Zone));
    this.uiParts = { down: shown(this.children.list.slice(n0, n1)), up: shown(this.children.list.slice(n1)) };
    for (const o of [...this.uiParts.down, ...this.uiParts.up]) o.setDepth(DEPTH.ui);
    gear.setDepth(DEPTH.ui + 1);
    if (this.fromSquad) uiShift(this, this.uiParts, false, { instant: true });
  }

  // A 'Coming soon' window (uiKit). Tap anywhere to close.
  comingSoon(title, who) {
    if (this.modal || this.leaving) return;
    this.modal = comingSoonWindow(this, title, who, { w: U.soon.w, h: U.soon.h, depth: DEPTH.modal, onClose: () => { this.modal = null; } });
  }

  // The gear (Settings) and the profile box (Profile) open their screen over the camp (the camp waits, paused). The
  // tap that closes it must not reach the camp's buttons, so taps stay off for a moment after it comes back.
  openOver(key) {
    if (this.modal || this.leaving) return;
    sfx.play('tap');
    this.leaving = true;
    // Like TO EXPEDITION (user, session 41): the camp's buttons leave first, then the page comes in; when it has gone
    // again the buttons come back in (taps stay off until they are home).
    this.events.once(Phaser.Scenes.Events.RESUME, () => { this.redress(); uiShift(this, this.uiParts, true, { onDone: () => { this.leaving = false; } }); });
    uiShift(this, this.uiParts, false, { onDone: () => { this.scene.launch(key, { from: 'Base' }); this.scene.pause(); } });
  }

  // TO EXPEDITION (user, session 55): the buttons leave while the heroes walk up off the top, then the screen slides up
  // into the squad screen (where the squad walks in from the sides, SquadScene.arrive).
  toExpedition() {
    if (this.leaving || this.modal) return;
    this.leaving = true;
    sfx.play('tap');
    whenScreenReady(this, 'Squad', { fromCamp: true }, GAME_HEIGHT, () => { // the squad screen is built, then the camp empties
      let left = 2; // the slide starts while the heroes are still walking up (camp.json toSquad.slideAfterMs)
      const both = () => { if (--left === 0) this.slideToSquad(); };
      this.heroesGone = true;
      uiShift(this, this.uiParts, false, { onDone: both });
      this.heroesWalk(true, () => {});
      this.time.delayedCall(camp.toSquad.slideAfterMs, both);
    });
  }

  slideToSquad() { // the squad screen comes down from above (built early: uiKit slideToScreen)
    slideToScreen(this, 'Squad', { fromCamp: true }, GAME_HEIGHT);
  }

  // A pixel layer as an image at screen (x, y), placed by its anchor.
  layer(key, lay, x, y) {
    return this.add.image(x, y, layerTexture(this, key, lay)).setOrigin(lay.ax / lay.w, lay.ay / lay.h).setScale(P);
  }

  // Tents, banner, weapon rack, cooking pot, dog...: each stands on a soft shadow, under the floor's darkness (camp.json
  // propLook), its colours leaning toward the floor stone; a `lit` prop (the brazier) keeps its colours and glows.
  drawProps() {
    const L = camp.propLook; // props sit UNDER the floor's darkness (same light as the floor) and lean toward its colour
    for (const { x, y, flip, def, key, lay } of campLayers().props) {
      const under = L.underDark && !def.lit;
      const depth = under ? 0.1 + (y / GAME_HEIGHT) * 0.3 : y; // under the dark layer (0.5), still lower = in front
      this.add.ellipse(x, y - 1, lay.w * P * 0.9, 8, 0x000000, 0.3).setDepth(depth - 0.001);
      const img = this.layer(key, lay, x, y).setDepth(depth);
      if (!def.lit && !under) img.setTint(lightTint(camp, x, y));
      if (def.glow) { // its own soft light (the brazier), flickering a little
        const G = def.glow, gx = x + ((flip ? lay.w - 1 - G.x : G.x) - lay.ax) * P, gy = y + (G.y - lay.ay) * P;
        const glow = this.add.graphics().setDepth(1).setAlpha(G.alpha);
        for (let i = G.steps; i >= 1; i--) pixelDisc(glow, gx, gy, Math.round((G.r * P * i) / G.steps / 2) * 2, Number(G.color));
        this.tweens.add({ targets: glow, alpha: G.alpha * 1.6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }
  }

  // The campfire: ring of stones and logs, flickering flames (frames), a pulsing glow and rising sparks.
  drawFire() {
    const F = camp.fire, L = campLayers().fire, { x, y } = F;
    const glow = this.layer('camp-glow', L.glow, x, y - 6).setDepth(1);
    this.tweens.add({ targets: glow, alpha: 0.7, duration: F.glow.pulseMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.layer('camp-pit-back', L.back, x, y).setDepth(y - 2);
    const keys = L.flames.map((f, i) => layerTexture(this, `camp-flame-${i}`, f));
    const flame = this.layer('camp-flame-0', L.flames[0], x, y - P).setDepth(y - 1);
    let f = 0;
    this.time.addEvent({ delay: F.flame.frameMs, loop: true, callback: () => {
      f = (f + 1 + Math.floor(Math.random() * (keys.length - 1))) % keys.length;
      flame.setTexture(keys[f]);
    } });
    this.layer('camp-pit-front', L.front, x, y).setDepth(y);
    const S = F.sparks;
    const rand = ([a, b]) => a + Math.random() * (b - a);
    this.time.addEvent({ delay: S.everyMs, loop: true, callback: () => {
      const sx = Math.round((x + (Math.random() * 2 - 1) * 12) / P) * P;
      const spark = this.add.rectangle(sx, y - 30, P, P, Number(S.colors[Math.floor(Math.random() * S.colors.length)])).setDepth(GAME_HEIGHT);
      this.tweens.add({ targets: spark, y: spark.y - rand(S.rise), x: sx + (Math.random() * 2 - 1) * S.drift, alpha: 0,
        duration: rand(S.ms), ease: 'Sine.easeOut', onComplete: () => spark.destroy() });
    } });
  }
}
