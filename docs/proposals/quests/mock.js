// QUESTS PAGE (replaces the sample leaderboard), round 1: mock-ups drawn with the game's OWN code (helpers from wallet-ui/mock.js).
// Nothing here is in the game. All goals and numbers are samples. Pictures: shoot.cjs, page: make-quests-review.mjs.
import { GAME_WIDTH, UI } from '/src/config.js';
import { Mock } from '/docs/proposals/wallet-ui/mock.js';
import Character from '/src/entities/Character.js';
import { floorCrop } from '/src/entities/floorTexture.js';
import { profileBannerKey } from '/src/entities/profileBanner.js';
import camp from '/src/data/camp.json';
import dungeons from '/src/data/dungeons.json';
import shop from '/src/data/shop.json';

const CX = GAME_WIDTH / 2, X = 24, W = GAME_WIDTH - 48, P = 16, GOLD = 0xe8b84e, MINT = 0x6ff0d0, GREEN = 0x5fe36a, LINE = 0x2a3050;
const DAILY = [['swords', 'Beat 5 elites', 5, 5], ['flag', 'Clear 20 floors', 14, 20], ['shield', 'Beat a boss with a Mage', 0, 1]];
const SKINS = [['free_knight_a', '500 kills', 500, 500], ['free_rogue_a', '500 kills', 312, 500], ['free_archer_c', '500 kills', 208, 500], ['free_mage_a', '500 kills', 96, 500], ['free_cleric_c', '300 kills', 40, 300], ['free_samurai_b', '500 kills', 0, 500]];
const SEEKER = [['genesis_knight', '100 floors', 100, 100], ['genesis_mage', '100 floors', 62, 100], ['genesis_archer', '100 floors', 35, 100], ['genesis_rogue', '100 floors', 20, 100], ['genesis_cleric', '100 floors', 8, 100], ['genesis_samurai', '100 floors', 0, 100]];
const BANNERS = [['moon', 'FULL MOON', 'Reach floor 10', 10, 10], ['stars', 'MOONRISE', 'Reach floor 25', 18, 25], ['forest', 'DEEP FOREST', 'Beat any boss', 0, 1]];

const heroName = (id) => { const h = shop.looks.find((l) => l.id === id).hero; return h[0].toUpperCase() + h.slice(1); };
class Quests extends Mock {
  bar(x, y, w, n, max, col = GOLD, h = 10) {
    const g = this.g(), f = Math.min(1, n / max); g.fillStyle(0x0b0f20, 1).fillRect(x, y, w, h); g.lineStyle(2, 0x46507a, 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (f > 0) g.fillStyle(f === 1 ? GREEN : col, 1).fillRect(x + 2, y + 2, Math.max(2, Math.round((w - 4) * f)), h - 4);
  }
  r(x, y, s, col = UI.dim) { return this.t(x, y, s, 'small', col).setOrigin(1, 0); }
  look(id, x, feet, scale) { return this.hero(shop.looks.find((l) => l.id === id).hero, id, x, feet, scale); }
  banner(id, x, y, w, h) { const key = profileBannerKey(this, id), f = this.textures.getFrame(key), s = Math.max(w / f.width, h / f.height); const cw = w / s, ch = h / s, cx = (f.width - cw) / 2, cy = (f.height - ch) / 2; this.root.add(this.add.image(x - cx * s, y - cy * s, key).setOrigin(0).setScale(s).setCrop(cx, cy, cw, ch)); }
  rule(y) { this.g().fillStyle(LINE, 1).fillRect(X + P, y, W - P * 2, 2); }
  headline(y, a, b) { this.head(y, a); if (b) this.t(X + W - P, y + 18, b, 'small', UI.dim).setOrigin(1, 0.5); }
  // One quest: picture or icon, words, the count on the right, the bar under both.
  quest(y, h, { icon, pic, a, b, n, max, col = GOLD, right = 0 }) {
    if (pic) pic(X + 36, y + h / 2); else this.icon(icon, X + 36, y + h / 2, n >= max ? GREEN : col);
    const x = X + 70, e = X + W - P - right, top = y + Math.round(h / 2) - (b ? 24 : 16);
    this.t(x, top, a, 'small'); if (b) this.t(x, top + 16, b, 'small', UI.dim);
    if (!right) this.r(e, top + (b ? 16 : 0), n >= max ? 'DONE' : `${n} / ${max}`, n >= max ? UI.green : UI.dim); this.bar(x, top + (b ? 36 : 20), e - x, n, max, col);
  }
  qtabs(on) { this.page('< CAMP', 'QUESTS'); this.tabs(124, ['QUESTS', 'SKINS', 'BANNERS', 'SEEKER'], on); }
  // ---- A: tabs, one page per kind of reward ----
  lookA() {
    this.qtabs('QUESTS');
    this.win(X, 180, W, 36 + 66 * 3 + 66); this.headline(180, 'TODAY', 'New in 09:41:20');
    DAILY.forEach(([icon, a, n, max], i) => { const y = 216 + i * 66; if (i) this.rule(y); this.quest(y, 66, { icon, a, n, max }); });
    this.rule(414); this.icon('reroll', X + 36, 447, GOLD); this.t(X + 70, 433, 'ALL 3 DONE', 'small', UI.gold); this.t(X + 70, 451, '1 reroll token', 'small', UI.dim); this.r(X + W - P, 440, '1 / 3');
    this.win(X, 494, W, 36 + 82 * 3); this.headline(494, 'ALWAYS OPEN', 'Start again when done');
    this.quest(530, 82, { icon: 'reroll', a: '1 REROLL TOKEN', b: 'Clear 50 floors', n: 36, max: 50 }); this.rule(612);
    this.quest(612, 82, { icon: 'revive', a: '1 RESURRECTION TOKEN', b: 'Beat 10 bosses', n: 7, max: 10 }); this.rule(694);
    this.quest(694, 82, { icon: 'reroll', a: '2 REROLL TOKENS', b: 'Beat 1 000 enemies', n: 640, max: 1000 });
  }
  cards(list, seek) {
    const w = (W - 12) / 2, h = 196;
    list.forEach(([id, goal, n, max], i) => {
      const x = X + (i % 2) * (w + 12), y = 180 + Math.floor(i / 2) * (h + 12), done = n >= max, hero = heroName(id);
      this.win(x, y, w, h, done ? { line: seek ? MINT : GOLD } : {});
      this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, x + 4, y + 4, w - 10, 100));
      this.root.add(this.add.ellipse(x + w / 2, y + 94, 64, 12, 0, 0.45)); this.look(id, x + w / 2, y + 94, 3);
      this.c(x + w / 2, y + 122, shop.looks.find((l) => l.id === id).name.toUpperCase(), 'small', seek ? '#6ff0d0' : UI.gold); this.c(x + w / 2, y + 142, `${goal} as ${hero}`, 'small', UI.dim);
      if (done) this.btn(x + 12, y + 156, w - 24, 30, 'WEAR', { size: 'small', primary: true });
      else { this.bar(x + 12, y + 158, w - 24, n, max, seek ? MINT : GOLD); this.c(x + w / 2, y + 180, `${n} / ${max}`, 'small', UI.dim); }
    });
  }
  skins() { this.qtabs('SKINS'); this.cards(SKINS); }
  seeker() { this.qtabs('SEEKER'); this.cards(SEEKER, true); }
  banners() {
    this.qtabs('BANNERS');
    BANNERS.forEach(([id, name, goal, n, max], i) => {
      const y = 180 + i * 200, done = n >= max; this.win(X, y, W, 188, done ? { line: GOLD } : {}); this.banner(id, X + 4, y + 4, W - 10, 108);
      this.t(X + P, y + 122, name, 'small', UI.gold); this.t(X + P, y + 140, goal, 'small', UI.dim);
      if (done) this.btn(X + W - P - 90, y + 130, 90, 36, 'USE', { size: 'small', primary: true }); else { this.r(X + W - P, y + 140, `${n} / ${max}`); this.bar(X + P, y + 164, W - P * 2, n, max); }
    });
  }
  // ---- B: the Herald's list, everything on one page, nearest to done first ----
  lookB() {
    this.page('< CAMP'); this.t(X + 92, 26, 'QUESTS', 'big');
    this.win(X, 72, W, 112, { fill: 0x0b0f20 }); this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 4, 126, W - 10, 54));
    this.root.add(this.add.ellipse(X + 60, 168, 60, 12, 0, 0.45)); this.root.add(new Character(this, X + 60, 168, camp.npcs.find((n) => n.id === 'leaderboard').def).setScale(3));
    this.win(X + 112, 88, W - 128, 58); this.t(X + 126, 99, 'One is ready to collect!', 'small'); this.t(X + 126, 119, 'New daily quests in 9 hours', 'small', UI.dim);
    const pic = (id) => (x, y) => this.look(id, x - 5, y + 26, 2);
    const ban = (id) => (x, y) => { this.banner(id, x - 22, y - 16, 44, 32); this.g().lineStyle(2, 0x46507a, 1).strokeRect(x - 22, y - 16, 44, 32); };
    const L = [{ pic: pic('free_knight_a'), a: 'PLATE KNIGHT SKIN', b: '500 kills with Knight', n: 500, max: 500 }, { icon: 'reroll', a: '1 REROLL TOKEN', b: 'Daily: clear 20 floors', n: 14, max: 20 }, { pic: ban('stars'), a: 'MOONRISE BANNER', b: 'Reach floor 25', n: 18, max: 25 }, { icon: 'revive', a: '1 RESURRECTION TOKEN', b: 'Beat 10 bosses', n: 7, max: 10 }, { pic: pic('free_rogue_a'), a: 'NIGHT BLADE SKIN', b: '500 kills with Rogue', n: 312, max: 500 }, { pic: pic('genesis_mage'), a: 'GENESIS MAGE SKIN', b: '100 floors with Mage', n: 62, max: 100, col: MINT }, { pic: pic('free_archer_c'), a: 'SKYTALON SKIN', b: '500 kills with Archer', n: 208, max: 500 }];
    this.win(X, 196, W, 88 * 7 + 4); L.forEach((q, i) => { const y = 198 + i * 88; if (i) this.rule(y); this.quest(y, 88, { ...q, right: i ? 0 : 96 }); if (!i) this.btn(X + W - P - 84, y + 25, 84, 38, 'COLLECT', { size: 'small', primary: true }); });
  }
  // ---- C: the next reward big, then one tile per kind of reward ----
  lookC() {
    this.page('< CAMP'); this.t(X + 92, 26, 'QUESTS', 'big');
    this.win(X, 72, W, 262, { line: GOLD }); this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 4, 76, W - 10, 170));
    this.root.add(this.add.ellipse(CX, 228, 100, 16, 0, 0.45)); this.look('free_rogue_a', CX, 228, 5);
    this.t(X + P, 256, 'NEXT SKIN: NIGHT BLADE', 'small', UI.gold); this.t(X + P, 276, '500 kills with Rogue', 'small', UI.dim); this.r(X + W - P, 276, '312 / 500'); this.bar(X + P, 300, W - P * 2, 312, 500, GOLD, 14);
    this.win(X, 346, W, 36 + 48 * 3); this.headline(346, 'TODAY: 1 REROLL TOKEN', '1 / 3 done');
    DAILY.forEach(([icon, a, n, max], i) => { const y = 382 + i * 48; if (i) this.rule(y); this.icon(n >= max ? 'tick' : icon, X + 36, y + 24, n >= max ? GREEN : GOLD); this.t(X + 70, y + 24, a, 'small', n >= max ? UI.green : UI.text).setOrigin(0, 0.5); this.bar(X + W - P - 70, y + 19, 70, n, max); });
    const w = (W - 12) / 2, T = [['SKINS', '1 / 13', 1, 13, (x, y) => this.look('free_archer_c', x, y + 32, 3)], ['SEEKER SKINS', '1 / 10', 1, 10, (x, y) => this.look('genesis_rogue', x, y + 36, 3), MINT], ['BANNERS', '1 / 3', 1, 3, (x, y) => this.banner('stars', x - 62, y - 30, 124, 62)], ['TOKENS', '7 / 10', 7, 10, (x, y) => { this.icon('reroll', x - 34, y, GOLD, 4); this.icon('revive', x + 34, y, GOLD, 4); }]];
    T.forEach(([a, b, n, max, pic, col], i) => { const x = X + (i % 2) * (w + 12), y = 538 + Math.floor(i / 2) * 146; this.win(x, y, w, 134); pic(x + w / 2, y + 46); this.t(x + 12, y + 90, a, 'small', col ? '#6ff0d0' : UI.text); this.r(x + w - 12, y + 90, b); this.bar(x + 12, y + 110, w - 24, n, max, col || GOLD); });
  }
}
export function show(game, screen) { if (!game.scene.getScene('Mock')) game.scene.add('Mock', Quests, false); game.scene.stop('Mock'); game.scene.start('Mock', { screen }); }
