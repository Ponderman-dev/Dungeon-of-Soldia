import { createRequire } from 'node:module';
import fs from 'fs';
const { chromium } = createRequire('/home/user/Dungeon-of-Soldia/package.json')('playwright');
const out = process.argv[2];
const A = JSON.parse(fs.readFileSync(out + '/art.json'));
const DECOR = JSON.parse(fs.readFileSync(out + '/decor.json'));
const part = ([rows, pal], x, y, idle) => {
  const keys = Object.keys(pal).sort((a, b) => parseInt(a, 36) - parseInt(b, 36));
  const palette = keys.map((k) => '0x' + pal[k]);
  const map = Object.fromEntries(keys.map((k, i) => [k, i.toString(36)]));
  const r = rows.map((s) => [...s].map((c) => (c === '.' ? '.' : map[c])).join(''));
  const w = Math.max(...r.map((s) => s.length)), h = r.length;
  return { x, y, w, h, anchor: [w / 2, h - 1], ...(idle ? { idle } : {}), art: { palette, rows: r.map((s) => s.padEnd(w, '.')) } };
};
const defs = {
  merchant: { name: 'Merchant', height: 31, drawScale: 3, parts: { body: part(A.M, 0, -15.5, { dy: -0.4, duration: 800 }), lantern: part(A.L, -10, -5, { angle: 8, duration: 700 }) } },
  altar: { name: 'Altar', height: 40, drawScale: 3, parts: { body: part(A.A, 0, -13), coin: part(A.C, 0, -36, { dy: -2, duration: 700 }) } },
};
const ROOMS = {
  merchant: { items: [['lamppost', 34, 262], ['lamppost', 356, 262], ['cart', 300, 318], ['rug', 112, 380], ['barrel', 40, 330], ['barrel', 66, 340], ['crate', 30, 372], ['crate', 344, 372], ['crate', 344, 342], ['sack', 300, 410], ['sack', 322, 418], ['coins', 150, 392], ['pots', 76, 420], ['coins', 356, 470]],
    glows: [[34, 220, 26, '0xffb347', 0.2], [356, 220, 26, '0xffb347', 0.2], [112, 360, 46, '0xffd75a', 0.1]], fireflies: 8, fireflyColor: '0xffd890', area: [90, 120, 300, 420] },
  altar: { items: [['redBanner', 128, 206], ['redBanner', 262, 206], ['rug', 118, 372], ['brazier', 36, 340], ['brazier', 352, 340], ['candles', 70, 392], ['candles', 166, 392], ['skulls', 310, 420], ['skulls', 40, 452], ['dice', 334, 470], ['coins', 188, 402], ['coins', 290, 380], ['candles', 300, 300]],
    glows: [[36, 300, 30, '0xff5a2a', 0.22], [352, 300, 30, '0xff5a2a', 0.22], [118, 340, 52, '0xc03040', 0.14], [118, 250, 20, '0xffd75a', 0.16]], fireflies: 10, fireflyColor: '0xff9a60', area: [60, 180, 330, 440] },
};
const META = { merchant: ['Merchant', 'Tap the merchant to trade', 112], altar: ['Gamble Altar', 'Tap the altar to place a bet', 118] };

const browser = await chromium.launch();
for (const key of ['merchant', 'altar']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300)));
  await page.goto('http://localhost:5173/?floor=5&room=treasure');
  await page.waitForFunction(() => window.__game && window.__game.scene.isActive('Title'), null, { timeout: 30000 });
  await page.evaluate(() => { localStorage.clear(); const g = window.__game; g.scene.stop('Title'); g.scene.start('Battle'); });
  await page.waitForFunction(() => { const b = window.__game.scene.getScene('Battle'); return b && b.mode === 'room'; }, null, { timeout: 30000 });
  await page.waitForTimeout(1500); await page.mouse.click(195, 791); await page.waitForTimeout(500);
  await page.evaluate(async ({ def, meta, room, decor, key }) => {
    const b = window.__game.scene.getScene('Battle');
    const RP = (await import('/src/data/roomProps.json')).default;
    Object.assign(RP.decor.sprites, decor);
    RP.decor.rooms[key] = room;
    const [name, hint, x] = meta;
    const r = b.layer.room, old = r.props[0].ch, Ctor = old.constructor, box = old.parentContainer;
    for (const p of r.props) { p.ch.setVisible(false); if (p.arrow) p.arrow.setVisible(false); }
    const D = RP.decor, px = 3, gfx = b.add.graphics(); box.add(gfx);
    for (const [x0, y0, rad, col, al] of room.glows) for (let k = 3; k >= 1; k--) gfx.fillStyle(Number(col), al * 0.6).fillEllipse(x0, y0, rad * k / 1.5, rad * k / 2.4);
    for (const [nm, x0, y0] of room.items) {
      const art = D.sprites[nm] || decor[nm]; const w = art.rows[0].length, topY = y0 - art.rows.length * px;
      art.rows.forEach((row, r) => [...row].forEach((c, k) => { if (c === '.') return; gfx.fillStyle(Number(art.palette[parseInt(c, 36)]), 1).fillRect(Math.round(x0 - (w * px) / 2 + k * px), topY + r * px, px, px); }));
    }
    const ch = new Ctor(b, x, 360, def).setScale(3);
    box.add(ch);
    const top = 360 - def.height * 3 - 22;
    const arrow = b.add.triangle(x, top, 0, 0, 20, 0, 10, 14, 0xf2b632).setStrokeStyle(2, 0x000000).setDepth(20);
    b.tweens.add({ targets: arrow, y: top - 10, duration: 420, yoyo: true, repeat: -1 });
    window.__arrow = arrow;
    b.banner.setText(name);
    const t = b.roomHint.list[1]; t.setText(hint);
    const g = b.roomHint.list[0]; g.clear().fillStyle(0, 0.45).fillRect(195 - t.width / 2 - 10, 556 - t.height / 2 - 6, t.width + 20, t.height + 12);
  }, { def: defs[key], meta: META[key], room: ROOMS[key], decor: DECOR, key });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/room-${key}.png` });
  const screens = key === 'merchant' ? ['menu', 'trade', 'swap'] : ['bets', 'win'];
  for (const sc of screens) {
    await page.evaluate(async ({ sc }) => {
      const b = window.__game.scene.getScene('Battle');
      const K = await import('/src/entities/uiKit.js');
      const { itemIconKey } = await import('/src/entities/itemIconTexture.js');
      const RAR = (await import('/src/data/rarities.json')).default;
      const { UI } = await import('/src/config.js');
      if (window.__ov) window.__ov.destroy();
      b.banner.setVisible(false); b.roomHint.setVisible(false); window.__arrow.setVisible(false);
      const ov = b.add.container(0, 0).setDepth(5000); window.__ov = ov;
      const add = (o) => (ov.add(o), o);
      add(b.add.rectangle(0, 0, 390, 844, 0x000000, 0.62).setOrigin(0));
      const T = (x, y, s, size = 'normal', col = UI.text, o = 0.5) => add(K.uiText(b, x, y, s, size, col).setOrigin(o, 0.5));
      const win = (x, y, w, h, opts) => add(K.drawWindow(b.add.graphics(), x, y, w, h, opts));
      const btn = (x, y, w, h, label, primary = false, enabled = true) => { add(K.drawButton(b.add.graphics(), x, y, w, h, { primary, enabled }) || b.add.graphics()); T(x + w / 2, y + h / 2, label, 'normal', K.buttonTextColor(enabled, false, primary)); };
      const icon = (id, rar, x, y, s = 2) => add(b.add.image(x, y, itemIconKey(b, id, rar)).setScale(s).setOrigin(0));
      const card = (x, y, w, h, rar, bandH = 26) => add(K.drawBandCard(b.add.graphics(), x, y, w, h, RAR[rar], bandH));
      const mystery = (x, y, rar, s = 3) => { const g = add(K.drawRarityFrame(b.add.graphics(), x, y, 20 * s, 20 * s, RAR[rar])); T(x + 10 * s, y + 10 * s + 2, '?', 'big', '#' + Number(RAR[rar].color).toString(16).padStart(6, '0')); };
      const rcol = (r) => '#' + Number(RAR[r].color).toString(16).padStart(6, '0');
      const SQUAD = [
        ['KNIGHT', [['whetstone', 'common'], ['padded_vest', 'common'], ['war_banner', 'rare'], ['shield_totem', 'rare'], ['bulwark_plate', 'epic']]],
        ['ROGUE', [['sharp_edge', 'common'], ['lucky_coin', 'common'], ['serrated_edge', 'rare'], ['sucker_punch_glove', 'common']]],
        ['ARCHER', [['eagle_eye', 'common'], ['feather_boots', 'rare'], ['fire_bombs', 'rare'], ['aid_kit', 'common'], ['quick_gloves', 'epic'], ['bandage_roll', 'common']]],
      ];
      const heroRows = (y0, mark) => {
        SQUAD.forEach(([hn, items], h) => {
          const y = y0 + h * 112;
          win(28, y, 334, 102, { quiet: true });
          T(44, y + 18, hn, 'normal', UI.text, 0);
          items.forEach(([id, r], i) => {
            const ix = 44 + i * 50, iy = y + 34;
            icon(id, r, ix, iy, 2);
            const m = mark(h, i);
            if (m === 'give') { add(b.add.rectangle(ix, iy, 40, 40, 0xf25a4a, 0.35).setOrigin(0)); add(b.add.rectangle(ix - 2, iy - 2, 44, 44).setOrigin(0).setStrokeStyle(3, 0xf25a4a)); T(ix + 20, iy + 21, 'X', 'normal', '#ffffff'); }
            if (m === 'move') add(b.add.rectangle(ix - 2, iy - 2, 44, 44).setOrigin(0).setStrokeStyle(3, 0xe8b84e));
          });
        });
      };
      if (sc === 'menu') {
        win(14, 96, 362, 600);
        T(195, 124, 'MERCHANT', 'big', UI.gold);
        T(195, 152, 'One trade and one swap', 'small', UI.soft);
        T(34, 186, 'TRADE', 'normal', UI.text, 0);
        T(356, 186, 'give up items', 'small', UI.soft, 1);
        for (const [i, rar, cost] of [[0, 'epic', 3], [1, 'legendary', 5]]) {
          const x = 30 + i * 170, y = 204, w = 160, h = 230;
          card(x, y, w, h, rar);
          T(x + w / 2, y + 14, RAR[rar].label, 'small', '#ffffff');
          mystery(x + w / 2 - 30, y + 40, rar, 3);
          T(x + w / 2, y + 120, 'A random\n' + rar + ' item', 'small', UI.text);
          T(x + w / 2, y + 156, 'COST', 'small', UI.soft);
          for (let k = 0; k < cost; k++) add(b.add.rectangle(x + w / 2 - (cost * 22) / 2 + k * 22 + 2, y + 166, 18, 18, 0x0b0f20).setOrigin(0).setStrokeStyle(2, 0xf25a4a));
          btn(x + 14, y + h - 40, w - 28, 30, 'Trade');
        }
        T(34, 466, 'SWAP', 'normal', UI.text, 0);
        win(30, 484, 330, 104, { quiet: true });
        T(195, 512, 'Move up to 3 items\nfrom one hero to another', 'small', UI.text);
        btn(110, 540, 170, 36, 'Swap');
        btn(110, 620, 170, 44, 'Leave');
      }
      if (sc === 'trade') {
        win(14, 70, 362, 640);
        T(195, 98, 'GIVE UP 3 ITEMS', 'big', UI.gold);
        T(195, 126, 'for a random', 'small', UI.soft);
        mystery(171, 140, 'epic', 2);
        T(195, 196, '3 / 3 chosen', 'small', UI.red);
        const pick = { '0,0': 1, '1,1': 1, '2,3': 1 };
        heroRows(214, (h, i) => (pick[h + ',' + i] ? 'give' : null));
        btn(30, 560 + 90, 140, 44, '< Back');
        btn(190, 560 + 90, 170, 44, 'Trade', true);
      }
      if (sc === 'swap') {
        win(14, 70, 362, 640);
        T(195, 98, 'SWAP ITEMS', 'big', UI.gold);
        T(195, 126, 'Tap up to 3 items of one hero', 'small', UI.soft);
        const pick = { '2,1': 1, '2,4': 1 };
        heroRows(150, (h, i) => (pick[h + ',' + i] ? 'move' : null));
        T(195, 504, 'Give them to:', 'normal', UI.text);
        btn(40, 528, 145, 44, 'KNIGHT'); btn(205, 528, 145, 44, 'ROGUE');
        T(195, 596, '2 / 3 chosen', 'small', UI.gold);
        btn(30, 650, 140, 44, '< Back');
        btn(190, 650, 170, 44, 'Swap', true);
      }
      if (sc === 'bets') {
        win(14, 90, 362, 610);
        T(195, 118, 'PLACE A BET', 'big', UI.gold);
        T(195, 148, 'A coin flip: 50 / 50', 'small', UI.soft);
        T(195, 166, 'Lose = EVERY hero loses health', 'small', UI.soft);
        const BETS = [['SMALL BET', 'rare', 20], ['BIG BET', 'epic', 40], ['ALL-IN', 'legendary', 60]];
        BETS.forEach(([nm, rar, hp], i) => {
          const y = 190 + i * 140;
          add(K.drawRarityFrame(b.add.graphics(), 28, y, 334, 128, RAR[rar], { lit: i === 1 }));
          T(44, y + 20, nm, 'normal', i === 1 ? UI.gold : UI.text, 0);
          mystery(44, y + 42, rar, 3);
          T(120, y + 56, 'WIN', 'small', UI.soft, 0);
          T(120, y + 78, (rar === 'epic' ? 'an ' : 'a ') + RAR[rar].label.toLowerCase() + ' item', 'small', rcol(rar), 0);
          T(250, y + 56, 'LOSE', 'small', UI.soft, 0);
          T(250, y + 78, '-' + hp + '% HP', 'normal', UI.red, 0);
          T(250, y + 100, 'each hero', 'small', UI.soft, 0);
        });
        btn(30, 630, 140, 44, 'Walk away');
        btn(190, 630, 170, 44, 'Flip!', true);
      }
      if (sc === 'win') {
        win(44, 250, 302, 280);
        const g = add(b.add.graphics());
        const coin = (cx, cy, r) => { g.fillStyle(0x1a1020).fillCircle(cx, cy, r + 3); g.fillStyle(0xa87a20).fillCircle(cx, cy, r); g.fillStyle(0xffd75a).fillCircle(cx - 2, cy - 2, r - 4); g.fillStyle(0xe0b048).fillCircle(cx - 2, cy - 2, r - 12); };
        coin(195, 330, 44);
        g.fillStyle(0xa87a20).fillRect(179, 318, 28, 20); g.fillStyle(0xffd75a).fillRect(183, 322, 20, 12); g.fillStyle(0xa87a20).fillRect(189, 326, 8, 4);
        T(195, 410, 'YOU WIN!', 'big', UI.gold);
        T(195, 444, 'Pick 1 of 3 epic items', 'small', UI.text);
        btn(110, 470, 170, 40, 'Choose', true);
      }
    }, { sc });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/ui-${key}-${sc}.png` });
  }
  await page.close();
}
await browser.close();
