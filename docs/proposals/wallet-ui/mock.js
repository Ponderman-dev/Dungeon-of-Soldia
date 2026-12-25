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
  bolt: ['.....www', '....www.', '...www..', '..www...', '.wwwwww.', '...www..', '..www...', '.www....', '.ww.....', 'w.......'],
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
  chip(x, y, s, col = MINT, css = MINT_CSS) { const t = this.t(x + 8, y + 10, s, 'small', css).setOrigin(0, 0.5), w = t.width + 16; const g = this.g().fillStyle(0x0b0f20, 1).fillRect(x, y, w, 20).lineStyle(2, col, 1).strokeRect(x + 1, y + 1, w - 2, 18); this.root.moveBelow(g, t); return w; }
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
    [['shirt', 'Your skins, on any phone', GOLD], ['token', 'Seeker owners get free perks', MINT], ['lock', 'We never ask for your secret words', GREEN]].forEach(([i, s, c], k) => { this.slot(34, 560 + k * 42, 34, i === 'token' ? 'phone' : i, c); this.t(80, 577 + k * 42, s, 'small').setOrigin(0, 0.5); });
    this.btn(34, 696, GAME_WIDTH - 68, 54, 'CONNECT WALLET', { primary: true });
    this.btn(34, 762, GAME_WIDTH - 68, 46, 'PLAY AS GUEST');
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
    this.root.add(this.add.image(CX, y + 2 + bannerH / 2, key).setScale((W - 4) / f.width, bannerH / f.height));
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
    this.page('< CAMP', 'PROFILE'); this.card(124, { seeker: true });
    this.win(X, 332, W, 52); this.slot(X + 8, 340, 36, 'wallet', GOLD); this.t(X + 56, 346, ADDR, 'small'); this.t(X + 56, 362, 'WALLET CONNECTED', 'small', UI.green); this.btn(X + W - 88, 342, 78, 32, 'MANAGE', { size: 'small' });
    this.win(X, 394, W, 72, { line: MINT }); this.token(X + 38, 430, 13, 2); this.t(X + 78, 404, 'SEEKER PERKS', 'normal', MINT_CSS); this.t(X + 78, 434, 'Active on this wallet', 'small', BODY); this.t(X + 78, 448, 'Daily boost ready', 'small', UI.gold); this.btn(X + W - 74, 422, 64, 32, 'OPEN', { size: 'small' });
    this.tabs(482, ['STATS', 'RUNS', 'ACHIEVE.'], 'STATS'); this.stats(536, 62);
  }
  profileB() {
    this.page('< CAMP', 'PROFILE'); this.card(124, { seeker: true });
    this.tabs(340, ['STATS', 'RUNS', 'ACHIEVE.', 'WALLET'], 'WALLET');
    this.win(X, 398, W, 104); this.slot(X + 14, 412, 40, 'wallet', GOLD); this.t(X + 68, 412, ADDR); this.t(X + 68, 438, 'CONNECTED', 'small', UI.green);
    this.btn(X + 14, 460, 150, 30, 'COPY ADDRESS', { size: 'small' }); this.btn(X + W - 164, 460, 150, 30, 'DISCONNECT', { size: 'small' });
    this.win(X, 514, W, 236, { line: MINT }); this.token(X + 38, 552, 14, 2); this.t(X + 80, 530, 'SEEKER GENESIS', 'normal', MINT_CSS); this.t(X + 80, 556, 'Perks active on this wallet', 'small', BODY);
    this.perks(588, 48, true);
    this.btn(X, 762, W, 46, '? HELP');
  }
  perks(y, step, active, x = X + 14, w = W - 28) {
    [['shirt', 'GENESIS SKINS', 'One for every hero', 'WEAR'], ['flag', 'BANNER + BADGE', 'Shown on your profile', 'USE'], ['bolt', 'DAILY BOOST', 'One run a day', 'READY']].forEach(([i, a, b, k], n) => {
      const yy = y + n * step; this.slot(x, yy, 40, i, active ? MINT : 0x46507a, active ? TEAL : DIM);
      this.t(x + 52, yy + 7, a, 'small', active ? UI.text : UI.dim); this.t(x + 52, yy + 23, b, 'small', UI.dim);
      if (active) this.btn(x + w - 66, yy + 5, 66, 30, k, { size: 'small', col: k === 'READY' ? UI.gold : undefined }); else this.icon('lock', x + w - 20, yy + 20, 0x46507a);
    });
  }
  profileC() {
    this.page('< CAMP'); 
    // One tall adventurer's pass: the hero big on their banner, name, wallet and Seeker sign together.
    const y = 68, H = 330; this.win(X, y, W, H, { line: MINT });
    const key = profileBannerKey(this, 'night'), f = this.textures.getFrame(key), bh = 214, sc = Math.ceil((W - 4) / f.width * 2) / 2 + 1.5;
    this.root.add(this.add.image(CX, y + 2 + bh / 2, key).setScale(Math.max((W - 4) / f.width, bh / f.height)).setCrop(Math.max(0, (f.width - (W - 4) / Math.max((W - 4) / f.width, bh / f.height)) / 2), 0, (W - 4) / Math.max((W - 4) / f.width, bh / f.height), f.height));
    this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 2, y + 160, W - 4, 56));
    this.root.add(this.add.ellipse(CX, y + 200, 90, 14, 0, 0.4)); this.hero('knight', 'genesis_knight', CX, y + 200, 6);
    this.btn(X + W - 74, y + 10, 64, 30, 'EDIT', { size: 'small' }); this.token(X + 36, y + 36, 12, 2);
    this.c(CX, y + 238, 'ADVENTURER', 'big'); this.c(CX, y + 264, 'Knight main', 'small', UI.gold);
    const g = this.g().fillStyle(0x0b0f20, 1).fillRect(X + 2, y + 282, W - 4, 46); void g;
    this.icon('wallet', X + 26, y + 305, GOLD); this.t(X + 48, y + 305, ADDR, 'small').setOrigin(0, 0.5); this.chip(X + W - 122, y + 295, 'SEEKER ACTIVE');
    const R = [['swords', 'STATS', 'Best floor 38', GOLD], ['book', 'RUNS', '20 saved', GOLD], ['medal', 'ACHIEVEMENTS', '12 / 20', GOLD], ['bolt', 'SEEKER PERKS', 'Ready', MINT], ['wallet', 'WALLET', 'Connected', GREEN], ['shield', 'HELP', 'Wallet and Seeker', 0x9aa3c0]];
    R.forEach(([i, a, b, c], n) => { const yy = 412 + n * 67; this.win(X, yy, W, 58, i === 'bolt' ? { line: MINT } : {}); this.icon(i, X + 32, yy + 29, c); this.t(X + 62, yy + 29, a).setOrigin(0, 0.5); this.t(X + W - 34, yy + 29, b, 'small', i === 'bolt' ? UI.gold : UI.dim).setOrigin(1, 0.5); this.t(X + W - 14, yy + 29, '>', 'small', UI.dim).setOrigin(1, 0.5); });
  }
  guest() {
    this.page('< CAMP', 'PROFILE'); this.card(124);
    this.win(X, 332, W, 134); this.slot(X + 14, 346, 40, 'wallet', 0x9aa3c0); this.t(X + 68, 348, 'PLAYING AS GUEST', 'small', UI.gold); this.t(X + 68, 364, 'Connect a wallet for Seeker perks\nand skins on any phone.', 'small', BODY, { lineSpacing: 6 });
    this.btn(X + 14, 406, W - 28, 46, 'CONNECT WALLET', { primary: true });
    this.tabs(482, ['STATS', 'RUNS', 'ACHIEVE.'], 'STATS'); this.stats(536, 62);
  }
  // ---- SEEKER ----
  stage(y, h, lit) {
    this.win(X, y, W, h, { line: lit ? MINT : DIM, fill: 0x0b0f20 });
    this.root.add(floorCrop(this, dungeons.A.tileColors[0], 200, X + 2, y + h - 82, W - 4, 80));
    const g = this.g();
    if (lit) for (const [r, a] of [[92, 0.08], [72, 0.1], [54, 0.14]]) for (let j = -r; j < r; j += 4) { const k = Math.floor(Math.sqrt(r * r - j * j) / 4) * 4; g.fillStyle(MINT, a).fillRect(CX - k, y + 92 + j, k * 2, 4); }
  }
  seekerFound() {
    this.page('< BACK', 'SEEKER PERKS'); this.stage(124, 260, true); this.token(CX, 222, 22, 4);
    // the stone stand under the token
    const g = this.g(); [[-46, 326, 92, 10, 0x9aa3c0], [-40, 336, 80, 8, 0x5a658f], [-30, 344, 60, 20, 0x46507a], [-30, 344, 14, 20, 0x5a658f], [-44, 364, 88, 10, 0x5a658f], [-44, 370, 88, 4, 0x2a3050]].forEach(([dx, yy, w, h, c]) => g.fillStyle(c, 1).fillRect(CX + dx, yy, w, h));
    this.c(CX, 412, 'GENESIS TOKEN FOUND', 'normal', MINT_CSS); this.c(CX, 436, 'It stays in your wallet. Nothing is paid.', 'small', BODY);
    this.btn(X, 458, W, 60, 'ACTIVATE PERKS', { primary: true });
    this.win(X, 536, W, 180); this.root.add(drawStrip(this.add.graphics(), X + 2, 538, W - 4, 26)); this.t(X + P, 552, 'WHAT YOU GET', 'small').setOrigin(0, 0.5); this.perks(574, 46, false);
    this.btn(X, 732, W, 46, '? WHAT IS THE GENESIS TOKEN', { size: 'small' });
  }
  seekerActive() {
    this.page('< BACK', 'SEEKER PERKS'); this.stage(124, 260, true);
    this.token(CX, 204, 18, 4);
    [['mage', 'genesis_mage', -104], ['archer', 'genesis_archer', 104], ['knight', 'genesis_knight', 0]].forEach(([h, l, dx]) => { this.root.add(this.add.ellipse(CX + dx, 366, 70, 12, 0, 0.45)); this.hero(h, l, CX + dx, 366, 4); });
    this.c(CX, 412, 'PERKS ACTIVE', 'normal', MINT_CSS); this.c(CX, 436, `Genesis token found in ${ADDR}`, 'small', BODY);
    this.win(X, 458, W, 196, { line: MINT }); this.root.add(drawStrip(this.add.graphics(), X + 2, 460, W - 4, 26)); this.t(X + P, 474, 'YOUR PERKS', 'small').setOrigin(0, 0.5); this.perks(500, 50, true);
    this.win(X, 670, W, 62); this.icon('bolt', X + 32, 701, GOLD); this.t(X + 62, 684, 'BOOST READY FOR 1 RUN', 'small', UI.gold); this.t(X + 62, 702, 'Comes back every day', 'small', UI.dim);
    this.btn(X, 748, W, 46, '? HELP', { size: 'normal' });
  }
  seekerNone() {
    this.page('< BACK', 'SEEKER PERKS'); this.stage(124, 260, false); this.token(CX, 216, 22, 4, false);
    this.c(CX, 412, 'NO GENESIS TOKEN HERE', 'normal', UI.text); this.c(CX, 446, 'This wallet has no Seeker Genesis Token.\nUse the wallet that is on your Seeker phone.', 'small', BODY, { lineSpacing: 6 });
    this.btn(X, 474, W, 50, 'CHECK AGAIN'); this.btn(X, 534, W, 46, 'USE ANOTHER WALLET', { size: 'small' });
    this.win(X, 598, W, 180); this.root.add(drawStrip(this.add.graphics(), X + 2, 600, W - 4, 26)); this.t(X + P, 614, 'FOR SEEKER PHONE OWNERS', 'small').setOrigin(0, 0.5); this.perks(636, 46, false);
  }
  // ---- HELP ----
  help() {
    this.page('< BACK', 'HELP');
    const S = [['WALLET', ['What is a wallet', 'How do I connect', 'Can I play without one']], ['SEEKER', ['What is the Genesis Token', 'How do I get my perks', 'It says no token found']], ['SAFETY', ['We never ask for secret words', 'What does signing do', 'I have a new phone']]];
    let y = 124; for (const [h, L] of S) { this.win(X, y, W, 34 + L.length * 56 + 2); this.root.add(drawStrip(this.add.graphics(), X + 2, y + 2, W - 4, 30)); this.t(X + P, y + 18, h, 'small', h === 'SEEKER' ? MINT_CSS : UI.gold).setOrigin(0, 0.5);
      L.forEach((s, i) => { const yy = y + 34 + i * 56; if (i) this.g().fillStyle(0x2a3050, 1).fillRect(X + 12, yy, W - 24, 2); this.t(X + P, yy + 28, s, 'small').setOrigin(0, 0.5); this.t(X + W - 16, yy + 28, '>', 'small', UI.dim).setOrigin(1, 0.5); }); y += 34 + L.length * 56 + 14; }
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
