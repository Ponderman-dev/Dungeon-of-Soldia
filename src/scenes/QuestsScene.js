import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, drawStrip, uiText, drawButton, buttonTextColor, pageEnter, pageLeave, markBar, pageBackdrop, backBox, hexNum, popIn, popOut } from '../entities/uiKit.js';
import Character from '../entities/Character.js';
import { floorCrop } from '../entities/floorTexture.js';
import { profileBannerKey } from '../entities/profileBanner.js';
import Q from '../data/quests.json';
import heroes from '../data/heroes.json';
import shop from '../data/shop.json';
import profileData from '../data/profile.json';
import dungeons from '../data/dungeons.json';
import tokenRules from '../data/tokens.json';
import unlocks from '../data/unlocks.json';
import { loadProgress, saveProgress, unlockedIds } from '../systems/progress.js';
import { lookDef, dressed, wornLook, wearLook } from '../systems/looks.js';
import { isSeeker } from '../systems/seeker.js';
import { openBanners } from '../systems/achievements.js';
import { tokensLeft } from '../systems/tokens.js';
import { lookGoal, lookEarned, nextLook, repeatGoal, dailyGoals, rollDaily, settleQuests } from '../systems/quests.js';
import * as sfx from '../audio/sfx.js';

// The QUESTS page (docs/systems/quests.md; user's pick C), opened over the camp (the camp waits, paused): the next skin big,
// today's quests, then a tile per kind of reward; a tile opens its own page. Everything with a progress bar.
const L = Q.layout, T = Q.text, X = L.side, W = GAME_WIDTH - X * 2, P = L.pad, CX = GAME_WIDTH / 2;
const TEST = import.meta.env.VITE_TESTER !== '1';
const GOLD = hexNum(UI.gold), MINT = hexNum(Q.colors.mint), DONE = hexNum(Q.colors.done), RULE = hexNum(Q.colors.rule);
const FREE = shop.looks.filter((l) => l.free && Q.skins[l.id]), GENESIS = shop.looks.filter((l) => l.seeker);
const BANNERS = profileData.banners.filter((b) => b.unlock);
const heroDef = (id) => heroes.find((h) => h.id === id);
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : typeof o[k] === 'number' ? num(o[k]) : o[k]));
const midnight = () => { const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((end - now) / 1000)); return [s / 3600, (s % 3600) / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':'); };

export default class QuestsScene extends Phaser.Scene {
  constructor() { super('Quests'); }

  init(data) { this.from = (data && data.from) || 'Base'; }

  create() {
    this.scene.bringToTop();
    this.page = null;
    this.clock = null;
    this.modal = null;
    this.progress = loadProgress();
    this.heroIds = unlockedIds(heroes, this.progress, unlocks);
    rollDaily(this.progress, Q, shop.looks, this.heroIds);
    settleQuests(this.progress, Q, shop.looks);
    const news = this.progress.quests.news;
    this.progress.quests.news = [];
    saveProgress(this.progress);
    pageBackdrop(this, UI.pageBg).setInteractive();
    this.showMain();
    pageEnter(this);
    if (news.length) this.time.delayedCall(UI.motion.normal + 60, () => this.showNews(news));
  }

  // ---- helpers -----------------------------------------------------------------------------------

  newPage(title, back, onBack) {
    if (this.clock) { this.clock.remove(); this.clock = null; }
    if (this.page) this.page.destroy();
    this.page = this.add.container(0, 0);
    const B = { ...L.back, w: back === T.back ? L.back.w : L.backSubW };
    this.page.add(backBox(this, B, back, onBack));
    this.text(B.x + B.w + 16, L.titleY, title, 'big');
    markBar(this.page.list.slice());
    return this.page;
  }

  subPage(title) { return this.newPage(title, T.backSub, () => { sfx.play('tap'); this.showMain(); }); }

  put(o) { this.page.add(o); return o; }
  text(x, y, s, size = 'small', color = UI.text, extra = {}) { return this.put(uiText(this, x, y, s, size, color, extra)); }
  right(x, y, s, color = UI.dim) { return this.text(x, y, s, 'small', color).setOrigin(1, 0); }
  box(x, y, w, h, line) { // the theme knows only its own line colours: another one is drawn on top
    this.put(drawWindow(this.add.graphics(), x, y, w, h));
    if (line) this.put(this.add.graphics()).lineStyle(2, line, 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  rule(y) { this.put(this.add.graphics()).fillStyle(RULE, 1).fillRect(X + P, y, W - P * 2, 2); }
  head(y, a, b, colB = UI.dim) {
    this.put(drawStrip(this.add.graphics(), X + 2, y + 2, W - 4, 32));
    this.text(X + P, y + 18, a).setOrigin(0, 0.5);
    return this.text(X + W - P, y + 18, b, 'small', colB).setOrigin(1, 0.5);
  }

  bar(x, y, w, g, color = GOLD, h = 10) {
    const G = this.put(this.add.graphics()), f = Math.min(1, g.have / g.need);
    G.fillStyle(hexNum(Q.colors.bar), 1).fillRect(x, y, w, h).lineStyle(2, hexNum(Q.colors.barEdge), 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (f > 0) G.fillStyle(f === 1 ? DONE : color, 1).fillRect(x + 2, y + 2, Math.max(2, Math.round((w - 4) * f)), h - 4);
  }

  icon(id, cx, cy, color = GOLD, s = 2) {
    const R = Q.icons[id], g = this.put(this.add.graphics()).fillStyle(color, 1), x = Math.round(cx - (R[0].length * s) / 2), y = Math.round(cy - (R.length * s) / 2);
    R.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'w') g.fillRect(x + i * s, y + j * s, s, s); }));
  }

  button(x, y, w, h, label, onTap, primary = true) {
    this.put(drawButton(this.add.graphics(), x, y, w, h, { primary }));
    this.text(x + w / 2, y + h / 2, label, 'small', buttonTextColor(true, false, primary)).setOrigin(0.5);
    this.tap(x, y, w, h, onTap);
  }

  tap(x, y, w, h, fn) {
    this.put(this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (this.modal || this.pageLeaving) return; sfx.play('tap'); fn(); }));
  }

  hero(def, x, feet, scale) {
    this.put(this.add.ellipse(x, feet, 20 * scale, 4 * scale, 0x000000, 0.45));
    return this.put(new Character(this, x, feet, def).setScale(scale));
  }
  look(look, x, feet, scale) { return this.hero(lookDef(heroDef(look.hero), look), x, feet, scale); }

  banner(id, x, y, w, h) { // the middle of a profile banner, filling w x h
    const key = profileBannerKey(this, id), f = this.textures.getFrame(key), s = Math.max(w / f.width, h / f.height), cx = (f.width - w / s) / 2, cy = (f.height - h / s) / 2;
    this.put(this.add.image(x - cx * s, y - cy * s, key).setOrigin(0).setScale(s).setCrop(cx, cy, w / s, h / s));
  }

  goalText(look, card = false) {
    const g = lookGoal(this.progress, Q, look), kills = g.kind === 'kills';
    return fill(T[card ? (kills ? 'cardKills' : 'cardFloors') : g.kind], { n: g.need, hero: heroDef(look.hero).name });
  }
  dailyText(d) { return fill(d.def.text, { n: d.need, hero: d.hero ? heroDef(d.hero).name : '' }); }

  // ---- the main page -------------------------------------------------------------------------------

  showMain() {
    const p = this.progress, S = L.stage;
    this.newPage(T.title, T.back, () => this.close());
    // The next skin, big.
    const next = nextLook(p, Q, shop.looks, this.heroIds), seekerNext = next && next.seeker;
    this.box(X, S.y, W, S.h, seekerNext ? MINT : GOLD);
    this.put(floorCrop(this, dungeons.A.tileColors[0], 200, X + 4, S.y + 4, W - 10, S.floorH));
    if (next) {
      const g = lookGoal(p, Q, next), y = S.y + S.floorH + 14;
      this.look(next, CX, S.y + S.feetDy, S.scale);
      this.text(X + P, y, fill(T.next, { name: next.name.toUpperCase() }), 'small', seekerNext ? Q.colors.mint : UI.gold);
      this.text(X + P, y + 20, this.goalText(next), 'small', UI.dim);
      this.right(X + W - P, y + 20, `${num(g.have)} / ${num(g.need)}`);
      this.bar(X + P, y + 44, W - P * 2, g, seekerNext ? MINT : GOLD, 14);
      this.tap(X, S.y, W, S.h, () => this.showLooks(seekerNext ? GENESIS : FREE, (seekerNext ? GENESIS : FREE).indexOf(next)));
    } else {
      this.hero(dressed(heroDef((p.profile && p.profile.hero) || profileData.defaults.hero) || heroes[0], p, shop.looks), CX, S.y + S.feetDy, S.scale);
      this.text(CX, S.y + S.floorH + 34, T.allDone, 'small', UI.gold).setOrigin(0.5);
      this.text(CX, S.y + S.floorH + 56, T.allDoneSub, 'small', UI.dim).setOrigin(0.5);
    }
    // Today's quests.
    const D = L.today, list = dailyGoals(p, Q), n = list.filter((d) => d.done).length;
    this.box(X, D.y, W, 36 + D.rowH * list.length);
    this.head(D.y, T.today, p.quests.paid ? T.paid : fill(T.done, { n, max: list.length }), p.quests.paid ? UI.green : UI.dim);
    list.forEach((d, i) => {
      const y = D.y + 36 + i * D.rowH, m = y + D.rowH / 2;
      if (i) this.rule(y);
      this.icon(d.done ? 'tick' : d.def.icon, X + 36, m, d.done ? DONE : GOLD);
      this.text(X + 66, m, this.dailyText(d), 'small', d.done ? UI.green : UI.text).setOrigin(0, 0.5);
      this.right(X + W - P, m - 15, `${num(d.have)} / ${num(d.need)}`);
      this.bar(X + W - P - 70, m + 5, 70, d);
    });
    this.tap(X, D.y, W, 36 + D.rowH * list.length, () => this.showTokens());
    // One tile per kind of reward.
    const count = (looks) => ({ have: looks.filter((l) => lookEarned(p, Q, l)).length, need: looks.length });
    const open = openBanners(p, profileData.banners), res = repeatGoal(p, Q.repeat[0]), of = (g) => `${g.have} / ${g.need}`;
    const sk = count(FREE), ge = count(GENESIS), ba = { have: BANNERS.filter((b) => open.includes(b.id)).length, need: BANNERS.length };
    const tiles = [
      { a: T.skins, g: sk, pic: (x, y) => this.look(FREE.find((l) => l.id === 'free_archer_c') || FREE[0], x, y + 36, 3), go: () => this.showLooks(FREE) },
      // like the Seeker perks page: a store build shows it only to owners, until there is a real wallet to connect
      ...(TEST || isSeeker(p) ? [{ a: T.seeker, g: ge, color: MINT, pic: (x, y) => this.look(GENESIS.find((l) => l.hero === 'rogue') || GENESIS[0], x, y + 36, 3), go: () => this.showLooks(GENESIS) }] : []),
      { a: T.banners, g: ba, pic: (x, y, w) => this.banner(BANNERS[1].id, x - w / 2 + 16, y - 32, w - 32, 66), go: () => this.showBanners() },
      { a: T.tokens, g: res, pic: (x, y) => { this.icon('reroll', x - 34, y, GOLD, 4); this.icon('heart', x + 34, y, GOLD, 4); }, go: () => this.showTokens() },
    ];
    const G = L.tiles, half = (W - G.gap) / 2;
    tiles.forEach((t, i) => {
      const w = tiles.length % 2 && i === tiles.length - 1 ? W : half, x = X + (i % 2) * (half + G.gap), y = G.y + Math.floor(i / 2) * (G.h + G.gap);
      this.box(x, y, w, G.h);
      t.pic(x + w / 2, y + 46, w);
      this.text(x + 12, y + 90, t.a, 'small', t.color ? Q.colors.mint : UI.text);
      this.right(x + w - 12, y + 90, of(t.g));
      this.bar(x + 12, y + 110, w - 24, t.g, t.color || GOLD);
      this.tap(x, y, w, G.h, t.go);
    });
  }

  // ---- skins (free ones, or the Seeker's) -------------------------------------------------------------

  // `at` = the look whose page of cards opens.
  showLooks(list, at = 0) {
    const C = L.cards, p = this.progress, seek = list === GENESIS, color = seek ? MINT : GOLD, pages = Math.ceil(list.length / C.perPage), pg = Math.floor(Math.max(0, at) / C.perPage);
    this.subPage(seek ? T.seekerTitle : T.skins);
    const w = (W - C.gap) / 2;
    list.slice(pg * C.perPage, (pg + 1) * C.perPage).forEach((l, i) => {
      const x = X + (i % 2) * (w + C.gap), y = C.y + Math.floor(i / 2) * (C.h + C.gap), mid = x + w / 2;
      const g = lookGoal(p, Q, l), mine = lookEarned(p, Q, l), worn = wornLook(l.hero, p, shop.looks) === l, by = y + C.floorH;
      this.box(x, y, w, C.h, mine ? color : null);
      this.put(floorCrop(this, dungeons.A.tileColors[0], 200, x + 4, y + 4, w - 10, C.floorH - 4));
      this.look(l, mid, y + C.floorH - 14, C.scale);
      this.text(mid, by + 18, l.name.toUpperCase(), 'small', seek ? Q.colors.mint : UI.gold).setOrigin(0.5);
      this.text(mid, by + 38, g.gift ? T.gift : this.goalText(l, true), 'small', UI.dim).setOrigin(0.5);
      if (mine) {
        this.button(x + 12, by + 54, w - 24, 34, worn ? T.takeOff : T.wear, () => { wearLook(p, l.hero, worn ? null : l.id, shop.looks); saveProgress(p); this.showLooks(list, pg * C.perPage); }, !worn);
      } else if (g.gift) this.text(mid, by + 72, T.seekerShort, 'small', UI.dim).setOrigin(0.5);
      else {
        this.bar(x + 12, by + 56, w - 24, g, color);
        this.text(mid, by + 82, `${num(g.have)} / ${num(g.need)}`, 'small', UI.dim).setOrigin(0.5);
      }
    });
    if (seek && !isSeeker(p)) this.text(CX, L.pagerY + 62, T.seekerOnly, 'small', Q.colors.mint).setOrigin(0.5);
    if (pages > 1) {
      const go = (d) => () => this.showLooks(list, (pg + d) * C.perPage);
      if (pg > 0) this.button(X, L.pagerY, 64, 40, '<', go(-1), false);
      if (pg < pages - 1) this.button(X + W - 64, L.pagerY, 64, 40, '>', go(1), false);
      this.text(CX, L.pagerY + 20, `${pg + 1} / ${pages}`, 'small', UI.dim).setOrigin(0.5);
    }
  }

  // ---- banners ---------------------------------------------------------------------------------------

  showBanners() {
    const B = L.banners, p = this.progress, open = openBanners(p, profileData.banners);
    this.subPage(T.banners);
    BANNERS.forEach((b, i) => {
      const y = B.y + i * (B.h + B.gap), a = profileData.achievements.find((v) => v.id === b.unlock), mine = open.includes(b.id), using = p.profile.banner === b.id;
      this.box(X, y, W, B.h, mine ? GOLD : null);
      this.banner(b.id, X + 4, y + 4, W - 10, B.picH);
      this.text(X + P, y + 122, b.name.toUpperCase(), 'small', UI.gold);
      this.text(X + P, y + 140, a.text, 'small', UI.dim);
      if (mine) return this.button(X + W - P - 96, y + 128, 96, 38, using ? T.inUse : T.use, () => { p.profile = { ...p.profile, banner: using ? profileData.defaults.banner : b.id }; saveProgress(p); this.showBanners(); }, !using);
      const g = { have: Math.min(p.stats[a.when.stat] || 0, a.when.value), need: a.when.value };
      this.right(X + W - P, y + 140, `${g.have} / ${g.need}`);
      this.bar(X + P, y + 164, W - P * 2, g);
    });
  }

  // ---- tokens ------------------------------------------------------------------------------------------

  // A row: icon, title, goal and count, the bar.
  row(y, h, icon, a, b, g, on = false) {
    const x = X + 66, top = y + Math.round(h / 2) - (b ? 24 : 16);
    this.icon(icon, X + 36, y + h / 2, on ? DONE : GOLD);
    this.text(x, top, a);
    if (b) this.text(x, top + 17, b, 'small', UI.dim);
    this.right(X + W - P, top + (b ? 17 : 0), `${num(g.have)} / ${num(g.need)}`, on ? UI.green : UI.dim);
    this.bar(x, top + (b ? 38 : 21), X + W - P - x, g);
  }

  showTokens() {
    const p = this.progress, list = dailyGoals(p, Q);
    this.subPage(T.tokens);
    let y = 72;
    this.box(X, y, W, 36 + 52);
    this.head(y, T.have, '');
    [['reroll', T.rerolls, 'reroll'], ['heart', T.resurrections, 'resurrect']].forEach(([ic, label, kind], i) => {
      const x = X + P + i * 146;
      this.icon(ic, x + 12, y + 62);
      this.text(x + 32, y + 62, `${tokensLeft(p, tokenRules, kind)}  ${label}`).setOrigin(0, 0.5);
    });
    y += 100;
    const rows = list.length;
    this.box(X, y, W, 36 + 60 * rows + 60);
    const left = this.head(y, T.todayHead, fill(T.newIn, { time: midnight() }));
    this.clock = this.time.addEvent({ delay: 1000, loop: true, callback: () => left.setText(fill(T.newIn, { time: midnight() })) });
    list.forEach((d, i) => { const yy = y + 36 + i * 60; if (i) this.rule(yy); this.row(yy, 60, d.done ? 'tick' : d.def.icon, this.dailyText(d), null, d, d.done); });
    const all = { have: list.filter((d) => d.done).length, need: rows }, yy = y + 36 + 60 * rows;
    this.rule(yy);
    this.icon('reroll', X + 36, yy + 30, p.quests.paid ? DONE : GOLD);
    this.text(X + 66, yy + 14, fill(T.allThree, { n: rows }), 'small', UI.gold);
    this.text(X + 66, yy + 32, T.rerollTitle, 'small', UI.dim);
    this.right(X + W - P, yy + 23, p.quests.paid ? T.paid : `${all.have} / ${all.need}`, p.quests.paid ? UI.green : UI.dim);
    y = yy + 60 + 12;
    this.box(X, y, W, 36 + 80 * (1 + Q.repeat.length));
    this.head(y, T.earn, T.always);
    const per = tokenRules.reroll.floorsPerToken;
    this.row(y + 36, 80, 'reroll', T.rerollTitle, fill(T.rerollText, { n: per }), { have: Math.min(per, p.tokens.floors), need: per });
    Q.repeat.forEach((r, i) => { const ry = y + 36 + 80 * (i + 1); this.rule(ry); this.row(ry, 80, r.icon, r.title, fill(r.text, { n: r.value }), repeatGoal(p, r)); });
    this.text(CX, y + 36 + 80 * (1 + Q.repeat.length) + 24, T.note, 'small', UI.dim).setOrigin(0.5);
  }

  // ---- what was earned since the last visit -------------------------------------------------------------

  showNews(news) {
    if (this.pageLeaving || this.modal) return;
    const sum = (kind) => news.filter((n) => n.kind === kind).reduce((a, n) => a + (n.n || 1), 0), name = (list, id) => (list.find((v) => v.id === id) || { name: '' }).name;
    const lines = [...news.filter((n) => n.kind === 'look').map((n) => fill(T.newsLook, { name: name(shop.looks, n.id) })), ...news.filter((n) => n.kind === 'banner').map((n) => fill(T.newsBanner, { name: name(profileData.banners, n.id) })),
      ...(sum('reroll') ? [fill(T.newsReroll, { n: sum('reroll') })] : []), ...(sum('resurrect') ? [fill(T.newsResurrect, { n: sum('resurrect') })] : [])];
    const shown = lines.slice(0, 10), pic = news.find((n) => n.kind === 'look'), ph = pic ? 124 : 0, w = 290, h = 96 + ph + shown.length * 22, x = (GAME_WIDTH - w) / 2, y = (GAME_HEIGHT - h) / 2;
    const shade = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6).setOrigin(0).setInteractive(), page = this.page;
    this.modal = this.page = this.add.container(0, 0, [shade]); // the helpers draw into the window
    this.box(x, y, w, h, GOLD);
    this.text(CX, y + 28, T.news, 'normal', UI.gold).setOrigin(0.5);
    if (pic) this.look(shop.looks.find((l) => l.id === pic.id), CX, y + 48 + ph - 14, 4);
    shown.forEach((s, i) => this.text(CX, y + ph + 62 + i * 22, s).setOrigin(0.5));
    this.text(CX, y + h - 18, T.newsClose, 'small', UI.dim).setOrigin(0.5);
    const box = this.modal;
    this.page = page;
    sfx.play('cardOpen');
    popIn(this, box.list.slice(1), [shade]);
    this.time.delayedCall(250, () => shade.once('pointerup', () => {
      sfx.play('cardClose');
      popOut(this, box.list.slice(1), [shade], () => { box.destroy(); this.modal = null; });
    }));
  }

  close() {
    if (this.pageLeaving || this.modal) return;
    sfx.play('tap');
    if (this.clock) this.clock.remove();
    pageLeave(this, () => { this.scene.resume(this.from); this.scene.stop(); });
  }
}
