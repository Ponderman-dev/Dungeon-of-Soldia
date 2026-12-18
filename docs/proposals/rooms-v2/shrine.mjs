import { createRequire } from 'node:module';
import fs from 'fs';
const req = createRequire('/home/user/Dungeon-of-Soldia/package.json');
const { chromium } = req('playwright');
const RP = JSON.parse(fs.readFileSync('/home/user/Dungeon-of-Soldia/src/data/roomProps.json'));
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
// ---- the blend variants, on one art { palette, rows } ----
const FLOOR = [0x2c, 0x2a, 0x32];
const rgb = (h) => { const n = Number(h); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex = ([r, g, b]) => '0x' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mute = (c, k = 0.28, dark = 0.86) => hex(rgb(c).map((v, i) => (v * (1 - k) + FLOOR[i] * k) * dark));
const isLine = (c) => Math.max(...rgb(c)) < 0x30;
function blend(art, v) {
  if (v === 'now') return art;
  const P = art.palette, rows = art.rows.map((r) => [...r]);
  const lines = new Set(P.map((c, i) => (isLine(c) ? i.toString(36) : null)).filter(Boolean));
  const H = rows.length, W = rows[0].length;
  const at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : rows[y][x] || '.');
  const pal = P.map((c) => (v === 'now' ? c : mute(c)));
  const soft = hex(FLOOR.map((x) => x * 0.6)); // a soft line: the floor's own dark
  const extra = pal.length.toString(36);
  pal.push(soft);
  const outRows = rows.map((r, y) => r.map((c, x) => {
    if (!lines.has(c)) return c;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === '.');
    if (v === 'A' || v === 'B') return edge ? '.' : extra; // no outline; inside lines -> soft
    return extra; // C: every line soft
  }).join(''));
  return { palette: v === 'A' ? P.concat([soft]) : pal, rows: outRows };
}
const blendDef = (def, v) => ({ ...def, parts: Object.fromEntries(Object.entries(def.parts).map(([k, p]) => [k, { ...p, art: blend(p.art, v) }])) });
const SPR = { ...RP.decor.sprites, ...JSON.parse(fs.readFileSync(out + '/decor2.json')) };
const MER = { name: 'Merchant', height: 31, drawScale: 3, parts: { body: part(A.M, 0, -15.5), lantern: part(A.L, -10, -5) } };
const ALT = { name: 'Altar', height: 40, drawScale: 3, parts: { body: part(A.A, 0, -13), coin: part(A.C, 0, -36) } };
const warm = '0xffb347';
const LIST = [
 ['treasure', 'Gold vault', RP.chest, 195, { items: [['purpleBanner',128,206],['purpleBanner',262,206],['goldPile',60,300],['goldPile',330,320],['goblet',100,330],['goblet',300,350],['coins',120,410],['coins',280,410],['redCrystals',40,420],['greenCrystals',350,440],['goldPile',60,470]], glows: [[195,350,60,'0xffd75a',0.12],[60,290,24,'0xffd75a',0.14],[330,310,24,'0xffd75a',0.14]] }],
 ['treasure', 'Old crypt', RP.chest, 195, { items: [['blackBanner',128,206],['blackBanner',262,206],['urn',40,290],['urn',350,290],['pillarStump',70,360],['pillarStump',330,380],['bonePile',300,460],['skulls',60,460],['candles',120,410],['candles',270,410]], glows: [[120,398,22,warm,0.18],[270,398,22,warm,0.18],[195,350,50,'0x6a8aff',0.08]] }],
 ['treasure', "Smugglers' stash", RP.chest, 195, { items: [['lamppost',30,262],['lamppost',360,262],['barrel',40,310],['barrel',66,318],['crate',340,320],['crate',340,290],['sack',90,420],['sack',300,420],['rope',60,456],['coins',280,384],['crate',30,370]], glows: [[30,220,26,warm,0.2],[360,220,26,warm,0.2]] }],
 ['fountain', 'Chapel (today)', RP.fountain, 92, RP.decor.rooms.fountain],
 ['fountain', 'Crystal grotto', RP.fountain, 92, { items: [['crystals',30,300],['greenCrystals',300,310],['crystals',350,420],['greenCrystals',40,460],['mushrooms',290,380],['mushrooms',60,420],['mushrooms',340,470],['crystals',270,250]], glows: [[92,345,70,'0x4fa8ff',0.14],[30,290,20,'0x4fa8ff',0.22],[300,300,20,'0x3ad0a0',0.22],[350,410,20,'0x4fa8ff',0.22],[290,372,18,'0x7ae0d0',0.2],[60,412,18,'0x7ae0d0',0.2]], puddles: [[150,388,30,8],[300,450,26,7],[50,480,20,6]] }],
 ['fountain', 'Overgrown garden', RP.fountain, 92, { items: [['greenBanner',128,206],['greenBanner',262,206],['statue',330,320],['flowers',30,300],['flowers',290,350],['flowers',340,460],['flowers',60,440],['fern',300,260],['fern',360,390],['bench',290,430],['fern',30,480]], glows: [[92,345,70,'0x4fa8ff',0.12],[330,300,26,'0xfff2b0',0.1]] }],
 ['dealer', 'Library (today)', RP.dealer, 110, RP.decor.rooms.dealer],
 ['dealer', 'Wizard study', RP.dealer, 110, { items: [['potionShelf',128,206],['potionShelf',262,206],['purpleRug',110,380],['cauldron',300,350],['globe',40,330],['bookstack',330,440],['candles',40,420],['crystals',350,300],['pages',280,450]], glows: [[300,330,30,'0x5fe36a',0.2],[110,360,46,'0xa060ff',0.12],[40,408,22,warm,0.18]] }],
 ['dealer', 'Scroll bazaar', RP.dealer, 110, { items: [['lamppost',30,262],['lamppost',360,262],['rug',110,380],['cushion',40,390],['cushion',300,410],['scrolls',330,340],['scrolls',40,450],['pages',280,460],['bookstack',300,300],['scrolls',290,330]], glows: [[30,220,26,warm,0.2],[360,220,26,warm,0.2],[110,360,46,'0xffd75a',0.1]] }],
 ['puzzle', 'Rune chamber', RP.tablet, 195, { items: [['banner',128,206],['banner',262,206],['runeStone',60,320],['runeStone',330,320],['runeStone',90,440],['runeStone',300,450],['blueBrazier',36,390],['blueBrazier',352,390]], glows: [[195,355,70,'0x4fa8ff',0.12],[36,350,28,'0x4fa8ff',0.22],[352,350,28,'0x4fa8ff',0.22]] }],
 ['puzzle', 'Clockwork room', RP.tablet, 195, { items: [['pipes',128,206],['pipes',262,206],['gear',50,300],['gear',340,310],['gear',70,440],['gear',320,450],['lamppost',360,262],['lamppost',30,262],['crate',340,390],['gear',100,330]], glows: [[195,355,60,'0xffd75a',0.1],[30,220,26,warm,0.2],[360,220,26,warm,0.2]] }],
 ['puzzle', 'Sunken ruin', RP.tablet, 195, { items: [['pillarStump',50,330],['pillarStump',340,330],['statue',330,460],['sand',60,420],['sand',300,400],['fern',40,470],['fern',360,260],['urn',90,300]], glows: [[195,355,60,'0x3ad0a0',0.1]], puddles: [[110,420,30,8],[280,470,24,6],[40,380,20,6]] }],
 ['merchant', 'Caravan', MER, 112, { items: [['lamppost',34,262],['lamppost',356,262],['cart',300,318],['rug',112,380],['barrel',40,330],['barrel',66,340],['crate',30,372],['crate',344,372],['crate',344,342],['sack',300,410],['sack',322,418],['coins',150,392],['pots',76,420],['coins',356,470]], glows: [[34,220,26,warm,0.2],[356,220,26,warm,0.2],[112,360,46,'0xffd75a',0.1]] }],
 ['merchant', 'Market stall', MER, 112, { items: [['stall',300,330],['lamppost',30,262],['rug',112,380],['pots',60,320],['pots',320,420],['sack',40,420],['goldPile',340,470],['flowers',280,450],['crate',360,370]], glows: [[30,220,26,warm,0.2],[300,300,40,warm,0.1]] }],
 ['merchant', 'Black market', MER, 112, { items: [['poster',120,190],['poster',272,190],['redLamp',30,262],['redLamp',360,262],['purpleRug',112,380],['cage',330,330],['cage',50,320],['crate',340,410],['crate',40,420],['skulls',300,460]], glows: [[30,220,28,'0xff4a3a',0.22],[360,220,28,'0xff4a3a',0.22],[112,360,46,'0xa02030',0.12]] }],
 ['altar', 'Blood shrine', ALT, 118, { items: [['redBanner',128,206],['redBanner',262,206],['rug',118,372],['brazier',36,340],['brazier',352,340],['candles',70,392],['candles',166,392],['skulls',310,420],['skulls',40,452],['dice',334,470],['coins',188,402],['coins',290,380],['candles',300,300]], glows: [[36,300,30,'0xff5a2a',0.22],[352,300,30,'0xff5a2a',0.22],[118,340,52,'0xc03040',0.14]] }],
 ['altar', 'Fortune parlour', ALT, 118, { items: [['purpleBanner',128,206],['purpleBanner',262,206],['purpleRug',118,372],['cardTable',310,340],['chips',290,420],['chips',330,440],['dice',40,430],['goldPile',50,330],['candles',70,392],['candles',166,392],['lamppost',360,262]], glows: [[118,340,52,'0xa060ff',0.14],[360,220,26,warm,0.2],[310,320,30,'0xffd75a',0.12]] }],
 ['altar', 'Bone shrine', ALT, 118, { items: [['blackBanner',128,206],['blackBanner',262,206],['greenBrazier',36,340],['greenBrazier',352,340],['bonePile',300,400],['bonePile',50,450],['skulls',330,460],['skulls',90,420],['candles',70,392],['candles',166,392],['greenCrystals',300,300]], glows: [[36,300,30,'0x5fe36a',0.22],[352,300,30,'0x5fe36a',0.22],[118,340,52,'0x3a8a4a',0.12]] }],
];
const EXTRA = [
 [['goldPile',330,460],['goblet',60,380],['coins',300,300],['redCrystals',350,380],['greenCrystals',40,330],['coins',100,460],['goblet',340,250],['goldPile',120,280]],
 [['urn',90,250],['urn',300,250],['candles',40,350],['candles',350,350],['skulls',340,420],['bonePile',80,420],['pillarStump',30,480],['urn',120,470]],
 [['barrel',360,440],['barrel',336,456],['crate',60,470],['sack',120,460],['rope',300,470],['coins',100,380],['crate',300,256],['pots',360,400]],
 [['bench',60,470],['fern',120,250],['candles',120,470],['crystals',300,460],['fern',260,250],['candles',340,330]],
 [['crystals',120,470],['greenCrystals',360,330],['mushrooms',120,260],['mushrooms',360,380],['crystals',290,460],['greenCrystals',30,250]],
 [['flowers',120,470],['flowers',360,300],['fern',30,250],['statue',120,260],['flowers',300,470],['fern',270,250]],
 [['bookstack',60,450],['pages',120,470],['bookstack',340,300],['scrolls',300,460],['candles',70,250],['scrolls',40,400]],
 [['globe',340,420],['crystals',40,460],['candles',300,250],['bookstack',60,400],['pages',120,470],['greenCrystals',360,460],['scrolls',280,400]],
 [['cushion',330,460],['scrolls',60,330],['pots',360,400],['bookstack',40,300],['pages',120,470],['cushion',270,280]],
 [['runeStone',120,260],['runeStone',270,260],['candles',60,470],['candles',330,470],['crystals',40,300],['crystals',350,300]],
 [['gear',120,470],['gear',280,280],['crate',50,380],['barrel',340,440],['gear',360,360],['crate',40,470]],
 [['pillarStump',120,470],['urn',300,280],['sand',340,380],['fern',330,250],['urn',40,420],['mushrooms',290,470]],
 [['barrel',330,470],['crate',60,470],['sack',120,470],['pots',290,460],['crate',300,256],['barrel',90,290]],
 [['cushion',40,330],['pots',120,470],['sack',60,470],['barrel',360,440],['coins',280,400],['crate',270,260]],
 [['cage',300,450],['poster',60,190],['crate',70,470],['barrel',360,460],['skulls',40,370],['sack',280,400]],
 [['candles',40,400],['candles',350,420],['skulls',70,470],['coins',120,470],['redCrystals',300,460],['bonePile',340,380]],
 [['chips',60,470],['goldPile',120,470],['coins',280,460],['dice',350,380],['goblet',40,380],['candles',350,460]],
 [['bonePile',330,470],['skulls',120,470],['candles',300,280],['greenCrystals',40,470],['urn',350,410],['bonePile',80,300]],
];
LIST.push(...LIST.map(([k, t, d, x, R], i) => [k, t + ' (full)', d, x, { ...R, items: [...R.items, ...EXTRA[i]] }]));

const SH = JSON.parse(fs.readFileSync(out + '/shrines.json'));
const sp = (name, x, y, idle, anchor) => { const p = part([SH.P[name], SH.pal], x, y, idle); if (anchor) p.anchor = anchor; return p; };
const SHRINES = [
  ['Altar (today)', ALT],
  ['Wheel of fortune', { name: 'Shrine', height: 30, drawScale: 3, parts: { body: sp('wheel_base', 0, -15), wheel: sp('wheel', 0, -21.5, { angle: 25, duration: 900 }, [10.5, 10.5]), pin: sp('wheel_pin', 0, -31) } }],
  ['Coin idol', { name: 'Shrine', height: 36, drawScale: 3, parts: { body: sp('idol', 0, -14.5), coin: sp('idolcoin', 0, -32, { dy: -2, duration: 700 }) } }],
  ['Skull of greed', { name: 'Shrine', height: 31, drawScale: 3, parts: { body: sp('skull', 0, -15.5) } }],
  ['Scales of fate', { name: 'Shrine', height: 30, drawScale: 3, parts: { body: sp('scales_base', 0, -13), beam: sp('scales_beam', 0, -19.5, { angle: 4, duration: 1200 }, [15, 1]) } }],
];
const blood = LIST.find((l) => l[1] === 'Blood shrine (full)');
LIST.length = 0;
for (const [t, d] of SHRINES) LIST.push(['altar', t, d, 118, blood[4]]);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await page.goto('http://localhost:5173/?floor=5&room=treasure');
await page.waitForFunction(() => window.__game && window.__game.scene.isActive('Title'), null, { timeout: 30000 });
await page.evaluate(() => { localStorage.clear(); const g = window.__game; g.scene.stop('Title'); g.scene.start('Battle'); });
await page.waitForFunction(() => { const b = window.__game.scene.getScene('Battle'); return b && b.mode === 'room'; }, null, { timeout: 30000 });
await page.waitForTimeout(1500); await page.mouse.click(195, 791); await page.waitForTimeout(500);
await page.evaluate(async () => {
  const b = window.__game.scene.getScene('Battle');
  const FA = (await import('/src/data/floorArt.json')).default;
  const { floorArtPixels } = await import('/src/systems/floorArt.js');
  const box = b.layer.room.props[0].ch.parentContainer;
  const img = box.list.find((o) => o.texture && String(o.texture.key).startsWith('floorArt-'));
  const [, tint, variant] = img.texture.key.split('-');
  const width = Math.ceil(390 / FA.pixel), height = Math.ceil(844 / FA.pixel);
  const seed = (Number(tint) ^ Math.imul(Number(variant) + 1, 2654435761)) >>> 0;
  const { pixels } = floorArtPixels({ ...FA, decor: { ...FA.decor, props: null } }, { width, height, wallH: Math.round(200 / FA.pixel), tint: Number(tint), seed });
  const tex = b.textures.createCanvas('mockFloor', width, height);
  const id = tex.context.createImageData(width, height);
  pixels.forEach((c, i) => { id.data[i * 4] = (c >> 16) & 255; id.data[i * 4 + 1] = (c >> 8) & 255; id.data[i * 4 + 2] = c & 255; id.data[i * 4 + 3] = 255; });
  tex.context.putImageData(id, 0, 0); tex.refresh();
  img.setTexture('mockFloor');
});
for (const [idx, [key, title, def0, X, R0]] of LIST.entries()) { const v = 'A'; const R = { ...R0, x: X, def: def0 };
  const sprites = Object.fromEntries(Object.entries(SPR).map(([k, s]) => [k, blend(s, v)]));
  await page.evaluate(({ def, R, sprites, v }) => {
    const b = window.__game.scene.getScene('Battle');
    const r = b.layer.room, old = r.props[0].ch, Ctor = old.constructor, box = old.parentContainer;
    for (const p of r.props) { p.ch.setVisible(false); if (p.arrow) p.arrow.setVisible(false); }
    if (window.__mock) window.__mock.forEach((o) => o.destroy());
    const px = 3, gfx = b.add.graphics(); box.add(gfx);
    const shadow = v !== 'now'; // floor props cast a 1-pixel shadow on the floor (floorArt stamp)
    for (const [x0, y0, rad, col, al] of R.glows || []) for (let k = 3; k >= 1; k--) gfx.fillStyle(Number(col), al * 0.6).fillEllipse(x0, y0, rad * k / 1.5, rad * k / 2.4);
    for (const [x0, y0, w, h] of R.puddles || []) gfx.fillStyle(0x2f5f98, 0.55).fillEllipse(x0, y0, w, h);
    for (const [nm, x0, y0] of R.items) {
      const art = sprites[nm]; const w = art.rows[0].length, topY = y0 - art.rows.length * px, left = Math.round(x0 - (w * px) / 2);
      art.rows.forEach((row, rr) => [...row].forEach((c, k) => {
        if (c === '.') return;
        gfx.fillStyle(Number(art.palette[parseInt(c, 36)]), 1).fillRect(left + k * px, topY + rr * px, px, px);
        if (shadow && (art.rows[rr + 1] || '.'.repeat(w))[k] === '.') gfx.fillStyle(0x000000, 0.35).fillRect(left + k * px, topY + (rr + 1) * px, px, px);
      }));
    }
    const ch = new Ctor(b, R.x, 360, def).setScale(def.drawScale ?? 3);
    const sh = b.add.graphics();
    if (shadow) { const body = def.parts.body; const sc = def.drawScale ?? 3; sh.fillStyle(0x000000, 0.35).fillRect(R.x - body.w * sc / 2, 360, body.w * sc, 3); }
    box.add(sh); box.add(ch);
    window.__mock = [gfx, ch, sh];
    b.banner.setVisible(false); b.roomHint.setVisible(false);
  }, { def: blendDef(R.def, v), R, sprites, v });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/shrine-${idx}.png`, clip: { x: 0, y: 120, width: 390, height: 400 } });
}
await browser.close();
