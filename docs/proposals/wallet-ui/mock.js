// WALLET UI, round 1: mock-ups of the login, profile, Seeker and help screens, drawn with the game's OWN code (uiKit, heroes,
// banners), so the picked one can be built the same way. Nothing here is in the game: make-wallet-review.mjs opens the dev server,
// runs show(<screen>) and takes pictures for the review page. Names, addresses and numbers are samples.
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '/src/config.js';
import { drawWindow, uiText, drawButton, buttonTextColor, drawStrip, pageBackdrop, backBox } from '/src/entities/uiKit.js';
import Character from '/src/entities/Character.js';
import { floorCrop } from '/src/entities/floorTexture.js';
import { profileBannerKey } from '/src/entities/profileBanner.js';
import heroes from '/src/data/heroes.json';
import shop from '/src/data/shop.json';
import dungeons from '/src/data/dungeons.json';
import { lookDef } from '/src/systems/looks.js';

const CX = GAME_WIDTH / 2, X = 24, W = GAME_WIDTH - 48, P = 16, ADDR = '7xKp...9fQ2';
const GOLD = 0xe8b84e, MINT = 0x6ff0d0, MINT_CSS = '#6ff0d0', TEAL = 0x397789, DIM = 0x55556a, GREEN = 0x5fe36a, BODY = '#cfd3e6';
const METAL = [0x163443, 0x1a4153, 0x245a6c, 0x397789, 0x7cc3c9, 0xf2fdfb]; // the Genesis skins' metal
const ICONS = {
  wallet: ['..........www.', '.wwwwwwwwwwww.', 'wwwwwwwwwwwwww', 'w............w', 'w............w', 'w.........wwww', 'w........ww..w', 'w.........wwww', 'w............w', 'w............w', 'wwwwwwwwwwwwww'],
  phone: ['..wwwwwwww..', '..w......w..', '..w.wwww.w..', '..w......w..', '..w......w..', '..w......w..', '..w......w..', '..w......w..', '..w......w..', '..wwwwwwww..', '..www..www..', '..wwwwwwww..'],
  shirt: ['..www..www..', '.wwwwwwwwww.', 'wwwwwwwwwwww', 'wwwwwwwwwwww', 'ww.wwwwww.ww', '...wwwwww...', '...wwwwww...', '...wwwwww...', '...wwwwww...', '...wwwwww...'],
  flag: ['wwwwwwwwww', 'wwwwwwwwww', 'wwwwwwwwww', 'wwww..wwww', 'www....www', 'wwww..wwww', 'wwwwwwwwww', 'wwww..wwww', 'www....www', 'w........w'],
  revive: ['...ww.....', '..w..w....', '.w....w...', '..w..w....', '...ww.....', 'wwwwwwwww.', '...ww.....', '...ww.....', '...ww.....', '...ww.....', '...ww.....'],
  reroll: ['...wwww..w', '..ww..wwww', '.ww....www', 'ww....wwww', 'ww........', '........ww', 'wwww....ww', 'www....ww.', 'wwww..ww..', 'w..wwww...'],
  shield: ['wwwwwwwwww', 'w........w', 'w.......ww', 'w......www', 'w.w...ww.w', 'w.ww.ww..w', '.w.www..w.', '.w..w...w.', '..w....w..', '...wwww...'],
  tick: ['........w', '.......ww', 'w.....ww.', 'ww...ww..', '.ww.ww...', '..www....', '...w.....'],
  lock: ['..wwww..', '.w....w.', '.w....w.', 'wwwwwwww', 'wwwwwwww', 'www..www', 'wwwwwwww', 'wwwwwwww'],
  book: ['wwwww.wwwww', 'w....w....w', 'w.ww.w.ww.w', 'w....w....w', 'w.ww.w.ww.w', 'w....w....w', 'wwwww.wwwww', '.....w.....'],
  swords: ['w........w', 'ww......ww', '.ww....ww.', '..ww..ww..', '...wwww...', '....ww....', 'w..wwww..w', '.www..www.', '.ww....ww.', 'w.w....w.w'],
  medal: ['ww....ww', '.ww..ww.', '..wwww..', '.wwwwww.', 'wwwwwwww', 'www..www', 'wwwwwwww', '.wwwwww.', '..wwww..'],
};

export class Mock extends Phaser.Scene {
  constructor() { super('Mock'); }
  create({ screen }) { this.scene.bringToTop(); this.root = this.add.container(0, 0); this[screen](); }
  // ---- helpers ----
  t(x, y, s, size = 'normal', col = UI.text, extra = {}) { const o = uiText(this, x, y, s, size, col, extra); this.root.add(o); return o; }
  c(x, y, s, size, col, extra) { return this.t(x, y, s, size, col, { align: 'center', ...extra }).setOrigin(0.5); }
  win(x, y, w, h, o = {}) { // the theme only knows grey and gold lines: the Seeker (mint / teal) and safety (green) ones are drawn on top
    const own = [MINT, TEAL, GREEN].includes(o.line);
    this.root.add(drawWindow(this.add.graphics(), x, y, w, h, own ? { ...o, line: UI.line } : o));
    if (own) this.g().lineStyle(2, o.line, 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  g() { const g = this.add.graphics(); this.root.add(g); return g; }
  btn(x, y, w, h, s, { primary = false, size = 'normal', col } = {}) {
    this.root.add(drawButton(this.add.graphics(), x, y, w, h, { primary }));
    return this.t(x + w / 2, y + h / 2, s, size, col || buttonTextColor(true, false, primary)).setOrigin(0.5);
  }
  icon(id, cx, cy, col = GOLD, s = 2) {
    const R = ICONS[id], g = this.g().fillStyle(col, 1), x = Math.round(cx - (R[0].length * s) / 2), y = Math.round(cy - (R.length * s) / 2);
    R.forEach((r, j) => [...r].forEach((k, i) => { if (k === 'w') g.fillRect(x + i * s, y + j * s, s, s); }));
  }
  slot(x, y, d, id, col, line = UI.line) { this.win(x, y, d, d, { line, fill: UI.goldTheme.slot }); if (id === 'token') this.token(x + d / 2, y + d / 2, 11, 2); else this.icon(id, x + d / 2, y + d / 2, col); }
  // The Genesis token: a ball of dark polished metal in thick twisting bands, bright edges, black gaps. r = radius in cells.
  token(cx, cy, r, s, lit = true) {
    const g = this.g();
    for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) {
      const u = (i + 0.5) / r, v = (j + 0.5) / r, d = Math.hypot(u, v);
      if (d > 1) continue;
      const k = Math.asin(Math.min(1, d)) / 1.57, f = ((Math.atan2(v + 0.12, u + 0.1) / (Math.PI * 2)) * 3 + k * 2.1 + 9) % 1, light = -u * 0.6 - v * 0.8;
      let n = f < 0.24 ? 0 : f < 0.36 ? 4 : f < 0.66 ? 3 : f < 0.86 ? 2 : 1;
      if (n && light > 0.45) n += 1; else if (n && light < -0.25) n -= 1;
      if (d > 1 - 1.2 / r) n = light > 0.3 ? 3 : 1;
      let col = METAL[Math.max(0, Math.min(5, n))];
      if (!lit) col = [0x141a2e, 0x1b2240, 0x24305a, 0x2a3050, 0x46507a, 0x46507a][Math.max(0, Math.min(5, n))];
      g.fillStyle(col, 1).fillRect(cx + i * s, cy + j * s, s, s);
    }
  }
  hero(id, look, x, feet, scale) { const d = heroes.find((h) => h.id === id), ch = new Character(this, x, feet, look ? lookDef(d, shop.looks.find((l) => l.id === look)) : d).setScale(scale); this.root.add(ch); return ch; }
  page(back, title) { pageBackdrop(this, UI.pageBg); this.children.bringToTop(this.root); // the backdrop is two objects: both stay under everything
    this.root.add(backBox(this, { x: X, y: 20, w: 76, h: 34 }, back, () => {})); if (title) this.c(CX, 92, title, 'big'); }
  wash(a = 0.45) { this.root.add(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05060c, a).setOrigin(0)); }
  // NEAT RULES (user: 'we can try make it neater'): one box per topic, rows inside it with a thin line between (no box in a box);
  // icons share one column, words one, buttons one (same width); 12px between boxes; a fact is said once; help = the '?' top right.
  row(y, h, icon, a, b, { btn, col = GOLD, aCol = UI.text, bCol = UI.dim, line = false, off = false } = {}) {
    if (line) this.g().fillStyle(0x2a3050, 1).fillRect(X + P, y, W - P * 2, 2);
    const m = y + Math.round(h / 2);
    if (icon === 'token') this.token(X + 36, m, 8, 2); else this.icon(icon, X + 36, m, off ? 0x7c86a8 : col);
    this.t(X + 66, m - 14, a, 'small', aCol); this.t(X + 66, m + 4, b, 'small', bCol);
    if (btn) this.btn(X + W - P - 76, m - 16, 76, 32, btn, { size: 'small' });
  }
  perkRows(y, h, on) {
    [['shirt', 'GENESIS SKINS', 'One for every hero', 'WEAR'], ['flag', 'BANNER AND BADGE', 'Shown on your profile', 'USE'], ['reroll', 'REROLL TOKENS', on ? '5 left today' : '5 free every day', null], ['revive', 'SECOND CHANCE', on ? 'Ready for today' : 'After a defeat, go back 5 floors', null]]
      .forEach(([i, a, b, k], n) => this.row(y + n * h, h, i, a, b, { btn: on ? k : null, col: MINT, line: n > 0, off: !on }));
  }
  helpBtn() { this.btn(X + W - 34, 20, 34, 34, '?', { size: 'normal' }); }
  head(y, s) { this.root.add(drawStrip(this.add.graphics(), X + 2, y + 2, W - 4, 32)); this.t(X + P, y + 18, s, 'small').setOrigin(0, 0.5); }
  // ---- LOGIN (over the real title) ----
  loginA() {
    this.btn(CX - 140, 612, 280, 58, 'CONNECT WALLET', { primary: true });
    this.btn(CX - 140, 682, 280, 50, 'PLAY AS GUEST');
    this.c(CX, 760, '? What is a wallet', 'small', '#ffffff', { stroke: '#000000', strokeThickness: 4 });
  }
  loginB() {
    this.wash(0.3);
    this.win(16, 500, GAME_WIDTH - 32, 328);
    this.root.add(drawStrip(this.add.graphics(), 18, 502, GAME_WIDTH - 36, 44)); this.c(CX, 525, 'WELCOME TO SOLDIA', 'normal', UI.gold);
    [['shirt', 'Your skins, on any phone', GOLD], ['token', 'Seeker owners get free perks', MINT], ['lock', 'We never ask for your secret words', GREEN]].forEach(([i, s, c], k) => { this.icon(i === 'token' ? 'phone' : i, 52, 577 + k * 38, c); this.t(80, 577 + k * 38, s, 'small').setOrigin(0, 0.5); });
    this.btn(34, 690, GAME_WIDTH - 68, 58, 'CONNECT WALLET', { primary: true });
    this.btn(34, 760, GAME_WIDTH - 68, 50, 'PLAY AS GUEST');
  }
  loginC() {
    this.c(CX, 700, 'TAP TO START', 'normal', '#ffffff', { stroke: '#000000', strokeThickness: 6 });
    this.win(GAME_WIDTH - 136, 16, 120, 38); this.icon('wallet', GAME_WIDTH - 116, 35, GOLD); this.t(GAME_WIDTH - 96, 35, 'CONNECT', 'small').setOrigin(0, 0.5);
  }
  waiting() {
    this.wash(0.62);
    this.win(X, 300, W, 262); this.root.add(drawStrip(this.add.graphics(), X + 2, 302, W - 4, 44)); this.c(CX, 325, 'CHECK YOUR WALLET', 'normal', UI.gold);
    this.icon('wallet', CX, 384, GOLD, 3);
    this.c(CX, 436, 'Your wallet asks you to sign a message.\nIt proves the wallet is yours.', 'small', UI.text, { lineSpacing: 7 });
    this.c(CX, 474, 'It is free. Nothing is sent or paid.', 'small', UI.green);
    this.btn(X + P, 498, W - P * 2, 46, 'CANCEL');
  }
  // ---- PROFILE ----
  card(y, { seeker = false, h = 180, bannerH = 120, name = 'ADVENTURER' } = {}) {
    this.win(X, y, W, h, seeker ? { line: TEAL } : {});
    const key = profileBannerKey(this, 'night'), f = this.textures.getFrame(key);
    this.root.add(this.add.image(CX - 1, y + 3 + bannerH / 2, key).setScale((W - 8) / f.width, bannerH / f.height));
    this.hero('knight', seeker ? 'genesis_knight' : null, X + 72, y + h - 18, 4);
    this.btn(X + W - 74, y + 10, 64, 30, 'EDIT', { size: 'small' }); this.btn(X + 26, y + h - 14, 92, 28, 'CHANGE', { size: 'small' });
    this.t(X + 136, y + bannerH + 12, name); this.t(X + 136, y + bannerH + 36, 'Knight main', 'small', UI.gold);
  }
  tabs(y, list, on) { const n = list.length, tw = (W - 8 * (n - 1)) / n; list.forEach((s, i) => { this.win(X + i * (tw + 8), y, tw, 42, { line: s === on ? GOLD : DIM }); this.c(X + i * (tw + 8) + tw / 2, y + 21, s, 'small', s === on ? UI.gold : UI.dim); }); }
  stats(y, h, rows = 4, gap = 10) {
    const w = (W - gap) / 2, B = [['RUNS', '42'], ['BEST FLOOR', '38'], ['BOSSES', '17'], ['KILLS', '6 204'], ['PLAY TIME', '11H 20M'], ['ITEMS FOUND', '512'], ['TOP HERO', 'KNIGHT'], ['DEATHS', '118']];
    B.slice(0, rows * 2).forEach(([a, b], i) => { const bx = X + (i % 2) * (w + gap), by = y + Math.floor(i / 2) * (h + gap); this.win(bx, by, w, h); this.t(bx + 14, by + h / 2 - 20, a, 'small', UI.dim); this.t(bx + 14, by + h / 2 - 2, b); });
  }
  profileA() {
    this.page('< CAMP', 'PROFILE'); this.helpBtn(); this.card(124, { seeker: true });
    this.win(X, 332, W, 124);
    this.row(332, 62, 'wallet', ADDR, 'Wallet connected', { btn: 'MANAGE' });
    this.row(394, 62, 'token', 'SEEKER PERKS', '5 rerolls left today', { btn: 'OPEN', aCol: MINT_CSS, line: true });
    this.tabs(468, ['STATS', 'RUNS', 'ACHIEVE.'], 'STATS'); this.stats(522, 64);
  }
  profileB() {
    this.page('< CAMP', 'PROFILE'); this.helpBtn(); this.card(124, { seeker: true });
    this.tabs(332, ['STATS', 'RUNS', 'ACHIEVE.', 'WALLET'], 'WALLET');
    this.win(X, 386, W, 62); this.row(386, 62, 'wallet', ADDR, 'Wallet connected', { btn: 'COPY' });
    this.win(X, 460, W, 310); this.row(460, 62, 'token', 'SEEKER PERKS', 'Active on this wallet', { aCol: MINT_CSS });
    this.g().fillStyle(0x2a3050, 1).fillRect(X + P, 522, W - P * 2, 2); this.perkRows(522, 62, true);
    this.btn(X, 782, W, 44, 'DISCONNECT', { size: 'small' });
  }

  profileC() {
    this.page('< CAMP'); this.helpBtn();
    // One adventurer's pass: the hero big on their banner, the name, then the wallet and the Seeker sign on one line.
    const y = 68, H = 312, bh = 192, key = profileBannerKey(this, 'night'), f = this.textures.getFrame(key), sc = Math.max((W - 10) / f.width, bh / f.height);
    this.win(X, y, W, H);
    this.root.add(this.add.image(CX - 1, y + 4 + bh / 2, key).setScale(sc).setCrop(Math.max(0, (f.width - (W - 10) / sc) / 2), 0, (W - 10) / sc, bh / sc));
    this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 4, y + 142, W - 10, 52));
    this.root.add(this.add.ellipse(CX, y + 180, 90, 14, 0, 0.4)); this.hero('knight', 'genesis_knight', CX, y + 180, 5);
    this.btn(X + W - 74, y + 10, 64, 30, 'EDIT', { size: 'small' });
    this.c(CX, y + 222, 'ADVENTURER', 'big'); this.c(CX, y + 248, 'Knight main', 'small', UI.gold);
    this.g().fillStyle(0x2a3050, 1).fillRect(X + P, y + 266, W - P * 2, 2);
    this.icon('wallet', X + 36, y + 289, GOLD); this.t(X + 66, y + 289, ADDR, 'small').setOrigin(0, 0.5);
    const q = this.t(X + W - P, y + 289, 'SEEKER', 'small', MINT_CSS).setOrigin(1, 0.5); this.token(X + W - P - q.width - 20, y + 289, 6, 2);
    [['swords', 'STATS', 'Best floor 38'], ['book', 'RUNS', '20 saved'], ['medal', 'ACHIEVEMENTS', '12 / 20'], ['reroll', 'SEEKER PERKS', 'Active'], ['wallet', 'WALLET', 'Connected']].forEach(([i, a, b], n) => {
      const yy = 392 + n * 80, seek = i === 'reroll'; this.win(X, yy, W, 68); this.icon(i, X + 36, yy + 34, seek ? MINT : GOLD); this.t(X + 66, yy + 34, a).setOrigin(0, 0.5);
      this.t(X + W - 34, yy + 34, b, 'small', UI.dim).setOrigin(1, 0.5); this.t(X + W - P, yy + 34, '>', 'small', UI.dim).setOrigin(1, 0.5);
    });
  }
  guest() {
    this.page('< CAMP', 'PROFILE'); this.helpBtn(); this.card(124);
    this.win(X, 332, W, 124); this.row(332, 62, 'wallet', 'PLAYING AS GUEST', 'Connect to get your skins and perks', { off: true });
    this.btn(X + P, 392, W - P * 2, 48, 'CONNECT WALLET', { primary: true });
    this.tabs(468, ['STATS', 'RUNS', 'ACHIEVE.'], 'STATS'); this.stats(522, 64);
  }
  // ---- SEEKER ----
  stage(lit) {
    const y = 124, h = 210;
    this.win(X, y, W, h, { fill: 0x0b0f20 });
    this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 4, y + h - 76, W - 10, 72));
    const g = this.g();
    if (lit) for (const [r, a] of [[60, 0.08], [48, 0.1], [36, 0.14]]) for (let j = -r; j < r; j += 4) { const k = Math.floor(Math.sqrt(r * r - j * j) / 4) * 4; g.fillStyle(MINT, a).fillRect(CX - k, 212 + j, k * 2, 4); }
  }
  // The stone stand and the token over it. SMALL (user: 'that seeker genesis logo is too big').
  stand(lit) {
    const g = this.g(); [[-34, 262, 68, 8, 0x9aa3c0], [-28, 270, 56, 6, 0x5a658f], [-20, 276, 40, 16, 0x46507a], [-20, 276, 10, 16, 0x5a658f], [-32, 292, 64, 8, 0x5a658f], [-32, 297, 64, 3, 0x2a3050]].forEach(([dx, y, w, h, c]) => g.fillStyle(c, 1).fillRect(CX + dx, y, w, h));
    this.token(CX, 212, 11, 3, lit);
  }
  seekerFound() {
    this.page('< BACK', 'SEEKER PERKS'); this.helpBtn(); this.stage(true); this.stand(true);
    this.c(CX, 366, 'TOKEN FOUND', 'normal', MINT_CSS); this.c(CX, 392, 'It stays in your wallet. Nothing is paid.', 'small', BODY);
    this.btn(X, 418, W, 58, 'ACTIVATE PERKS', { primary: true });
    this.win(X, 488, W, 34 + 62 * 4); this.head(488, 'WHAT YOU GET'); this.perkRows(522, 62, false);
  }
  seekerActive() {
    this.page('< BACK', 'SEEKER PERKS'); this.helpBtn(); this.stage(true);
    [['mage', 'genesis_mage', -100], ['archer', 'genesis_archer', 100], ['knight', 'genesis_knight', 0]].forEach(([h, l, dx]) => { this.root.add(this.add.ellipse(CX + dx, 306, 70, 12, 0, 0.45)); this.hero(h, l, CX + dx, 306, 4); });
    this.c(CX, 366, 'PERKS ACTIVE', 'normal', MINT_CSS); this.c(CX, 392, `Token found in ${ADDR}`, 'small', BODY);
    this.win(X, 418, W, 34 + 62 * 4); this.head(418, 'YOUR PERKS'); this.perkRows(452, 62, true);
  }
  seekerNone() {
    this.page('< BACK', 'SEEKER PERKS'); this.helpBtn(); this.stage(false); this.stand(false);
    this.c(CX, 366, 'NO TOKEN FOUND', 'normal', UI.text); this.c(CX, 400, 'Use the wallet that is on your\nSeeker phone, then check again.', 'small', BODY, { lineSpacing: 6 });
    this.btn(X, 434, W, 58, 'CHECK AGAIN'); this.btn(X, 504, W, 46, 'USE ANOTHER WALLET', { size: 'small' });
  }
  // ---- HELP ----
  help() {
    this.page('< BACK', 'HELP');
    const S = [['WALLET', ['What is a wallet', 'How do I connect', 'Can I play without one']], ['SEEKER', ['What is the Genesis Token', 'How do I get my perks', 'It says no token found']], ['SAFETY', ['We never ask for secret words', 'What does signing do', 'I have a new phone']]];
    let y = 124; for (const [h, L] of S) { this.win(X, y, W, 34 + L.length * 56 + 2); this.root.add(drawStrip(this.add.graphics(), X + 2, y + 2, W - 4, 30)); this.t(X + P, y + 18, h, 'small', h === 'SEEKER' ? MINT_CSS : UI.gold).setOrigin(0, 0.5);
      L.forEach((s, i) => { const yy = y + 34 + i * 56; if (i) this.g().fillStyle(0x2a3050, 1).fillRect(X + P, yy, W - P * 2, 2); this.t(X + P, yy + 28, s, 'small').setOrigin(0, 0.5); this.t(X + W - P, yy + 28, '>', 'small', UI.dim).setOrigin(1, 0.5); }); y += 34 + L.length * 56 + 12; }
  }
  article() {
    this.page('< HELP'); this.c(CX, 92, 'WHAT IS A WALLET', 'normal', UI.gold);
    const box = this.g(); this.slot(CX - 32, 142, 64, 'wallet', GOLD);
    const L = [['What is it', 'An app that holds your Solana coins and items. Only you can open it.'], ['Why does the game use it', 'It shows which skins are yours and if you own a Seeker, on any phone.'], ['Do I need one', 'No. You can play the whole game as a guest and connect later.']];
    let y = 226; for (const [h, b] of L) { const a = this.t(X + P, y, h.toUpperCase(), 'small', UI.gold), d = this.t(X + P, y + 18, b, 'small', BODY, { wordWrap: { width: W - P * 2 }, lineSpacing: 7 }); void a; y += 18 + d.height + 24; }
    drawWindow(box, X, 124, W, y - 130); y += 10;
    this.win(X, y, W, 88, { line: GREEN }); this.icon('shield', X + 32, y + 44, GREEN); this.t(X + 62, y + 16, 'STAY SAFE', 'small', UI.green); this.t(X + 62, y + 34, 'We never ask for your secret words. If someone asks for them, it is a scam.', 'small', BODY, { wordWrap: { width: W - 78 }, lineSpacing: 6 });
    this.btn(X, y + 104, W, 54, 'CONNECT WALLET', { primary: true });
  }
}
// Shows one screen. The login ones stand over the real title (its own TAP TO START hidden).
export function show(game, screen) {
  if (!game.scene.getScene('Mock')) game.scene.add('Mock', Mock, false);
  const title = game.scene.getScene('Title'), over = /^login|waiting/.test(screen);
  if (over && title.tap) { title.tweens.killTweensOf(title.tap); title.tap.setVisible(false); }
  game.scene.stop('Mock'); game.scene.start('Mock', { screen });
}
