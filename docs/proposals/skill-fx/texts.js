// FIGHT TEXT REVIEW (user: 'Let's tackle the texts', 'put all in review page', 'show me some designs for hero skill texts').
// Nothing here is in the game yet. Drawn at the fight's own size: characters x3, text in the game's font at the game's pixel sizes.
//   drawName(ctx, key, t): a skill name design in a small fight (three heroes cast in turn).
//   drawWord(ctx, id, t): one fight word, left half = now, right half = the idea (a `keep` word fills the whole picture).
import fontUrl from '../../../src/assets/fonts/ironslab.ttf?inline';
import smallUrl from '../../../src/assets/fonts/soldia-small.woff2?inline';
import narrowUrl from './fonts/ironslab-narrow.ttf?inline'; // make-narrow-font.py
import slabUrl from './fonts/ironslab-slab.ttf?inline';
import slashUrl from './fonts/ironslab-slash.ttf?inline';
import fangUrl from './fonts/ironslab-fang.ttf?inline';
import heroes from '../../../src/data/heroes.json';
import enemies from '../../../src/data/enemies.json';
import statusIcons from '../../../src/data/statusIcons.json';
import skillIcons from '../../../src/data/skillIcons.json';
import itemIcons from '../../../src/data/itemIcons.json';
import combat from '../../../src/data/combat.json';
import { artPixels } from '../../../src/systems/pixelArt.js';
import { pen, rnd, statusLook, iceColor, iceBreak, FX_COLORS as C } from '../../../src/systems/statusFx.js';
import { impactFx, critFx, blockFx, dodgeFx, IMPACT_MS } from '../../../src/systems/hitFx.js';
import { thornsFx } from '../../../src/systems/itemFx.js';
import { actor, drawActor, body, paint, mix, hex, clamp, ph, easeOut } from './shields.js';

export const Z = 3, W = 130, NAME_H = 118, WORD_H = 64, STILL = 700;
export const ready = Promise.all(Object.entries({ Ironslab: fontUrl, SoldiaSmall: smallUrl, Narrow: narrowUrl, Slab: slabUrl, Slash: slashUrl, Fang: fangUrl }).map(async ([n, u]) => { const f = new FontFace(n, `url(${u})`); await f.load(); document.fonts.add(f); }));
const N = combat.skillFx.name, HC = N.heroColors;
const num = (css) => parseInt(css.slice(1), 16);
const H1 = (id) => heroes.find((h) => h.id === id);

// ---- text -----------------------------------------------------------------------------------------------------------
// One line of game text as a ready picture: crisp pixels, an outline `edge` px thick. `fill(x, y, h)` colours each pixel.
const made = new Map();
function pic(str, px, fillKey, fill, edgeColor, edge, family = 'Ironslab') {
  const key = [family, str, px, fillKey, edgeColor, edge].join('|'); if (made.has(key)) return made.get(key);
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), pad = edge + 1;
  const font = `${px}px ${family}`; x.font = font; const w = Math.ceil(x.measureText(str).width), h = Math.ceil(px * 1.15);
  c.width = w + pad * 2; c.height = h + pad * 2; x.font = font; x.textBaseline = 'alphabetic'; x.fillText(str, pad, pad + Math.round(px * (family === 'SoldiaSmall' ? 1 : 0.8)));
  const img = x.getImageData(0, 0, c.width, c.height), d = img.data, on = [];
  for (let i = 0; i < d.length / 4; i++) on[i] = d[i * 4 + 3] >= 110;
  let y0 = h, y1 = 0; on.forEach((v, i) => { if (v) { const y = Math.floor(i / c.width); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) {
    const i = yy * c.width + xx; let col = null;
    if (on[i]) col = fill(xx - pad, (yy - y0) / Math.max(1, y1 - y0));
    else for (let a = -edge; a <= edge && col === null; a++) for (let b = -edge; b <= edge; b++) if (a * a + b * b <= edge * edge + 1 && xx + b >= 0 && xx + b < c.width && on[(yy + a) * c.width + xx + b]) { col = edgeColor; break; }
    d[i * 4] = (col >> 16) & 255; d[i * 4 + 1] = (col >> 8) & 255; d[i * 4 + 2] = col & 255; d[i * 4 + 3] = col === null ? 0 : 255;
  }
  x.putImageData(img, 0, 0); made.set(key, c); return c;
}
const flat = (str, px, color, edge = 1, edgeColor = 0, family = 'Ironslab') => pic(str, px, color, () => color, edgeColor, edge, family);
const put = (ctx, c, cx, cy, a = 1) => { ctx.globalAlpha = a; ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2)); ctx.globalAlpha = 1; };
// A fight pop-up, like BattleScene.popText: rises 30px and fades in 650ms.
const BIG = 26, SMALL = 17, LESS = 0.85; let room = W * Z; // room = how wide the picture is (words stay inside it)
function pop(ctx, str, x, y, age, color, size = SMALL, ms = 650) { if (age < 0 || age >= ms) return; const q = age / ms, c = flat(str, size, color); put(ctx, c, clamp(x, c.width / 2 + 2, room - c.width / 2 - 2), Math.max(y, 42) - 30 * (1 - (1 - q) * (1 - q)), 1 - q * q); }

// ---- pictures --------------------------------------------------------------------------------------------------------
// New 7x7 status icons (edges in a darker shade of their own colour).
const NEW_ICONS = {
  souls: { palette: ['0x5a34a8', '0xa064ff', '0xe6c8ff', '0x3a1c78'], rows: ['..00...', '.0110..', '.01210.', '0122210', '0131310', '0122210', '0101010'] },
  grudge: { palette: ['0xa8481a', '0xff9a3c', '0xfff0c0'], rows: ['0000000', '0112110', '0121110', '0112210', '0111210', '.01210.', '..000..'] },
  feed: { palette: ['0x8a2430', '0xd84a4a', '0xff9a8a', '0xf2e2c8'], rows: ['...000.', '..01210', '.012110', '.011110', '.30110.', '3330...', '.33....'] },
  echo: { palette: ['0x8a6ad8', '0xd8c4ff'], rows: ['11..00.', '.11..00', '..11..0', '..11..0', '..11..0', '.11..00', '11..00.'] },
};
function art(ctx, a, x, y, k, alpha = 1) { // centred
  const g = artPixels(a), w = g[0].length * k, h = g.length * k, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2); ctx.globalAlpha = alpha;
  g.forEach((r, j) => r.forEach((c, i) => { if (c !== null) { ctx.fillStyle = hex(c); ctx.fillRect(x0 + i * k, y0 + j * k, k, k); } })); ctx.globalAlpha = 1;
}
function ground(ctx, w, h) {
  ctx.fillStyle = '#1b1624'; ctx.fillRect(0, 0, w * Z, h * Z); ctx.fillStyle = '#231d2e';
  for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < w; x += 12) ctx.fillRect(x * Z, y * Z, 11 * Z, 7 * Z);
}
function bar(ctx, a, color, hp = 1, under = null) {
  const u = body(a), w = 44, x = Math.round(u.x * Z - w / 2), y = Math.round(u.top * Z - 15);
  ctx.fillStyle = '#101018'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = color; ctx.fillRect(x, y, Math.round(w * hp), 5);
  if (under) { ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y + 5, w + 2, 4); ctx.fillStyle = under[0]; ctx.fillRect(x, y + 6, Math.round(w * under[1]), 2); }
}
const iconAt = (a) => { const u = body(a); return [Math.round(u.x * Z), Math.round(u.top * Z - 32)]; };
function chip(ctx, a, icon, n = 1, age = 1e9) {
  const [x, y0] = iconAt(a), y = y0 - (age < 150 ? 3 : 0); art(ctx, icon, x - (n > 1 ? 6 : 0), y, Z);
  if (n > 1) { const t = flat(String(n), SMALL, 0xffffff); put(ctx, t, x + 6 + t.width / 2, y + 1); }
}

// ---- SKILL NAMES -----------------------------------------------------------------------------------------------------
// Round 1 (2027-01-01): now / A ribbon / B blade stroke / C skill icon + name / D hero call. User: 'How about C but only skill icons'.
export const NAMES = {
  C1: { name: 'Icon', desc: 'Only the skill\'s icon, the same size as in C.' },
  C2: { name: 'Big icon', desc: 'The icon one and a half times as big, so it stands out in a busy fight.' },
  C3: { name: 'Big icon with a stroke', desc: 'The big icon, with a sword stroke in the hero\'s colour that flashes under it.' },
};
const CASTS = [
  { at: 300, i: 0, id: 'knight', skill: 'defense_bash', name: 'DEFENSE BASH', hit: [0], dmg: 148 },
  { at: 1700, i: 1, id: 'mage', skill: 'mage_rotation', name: 'ELEMENTAL ROTATION', hit: [0, 1, 2], dmg: 96 },
  { at: 3100, i: 2, id: 'cleric', skill: 'holy_nova', name: 'HOLY NOVA', hit: [1, 2], dmg: 73 },
];
const NAME_LOOP = 4500;
let cast = null;
const fight = () => (cast ||= {
  squad: [actor(H1('knight'), 50, 58, false), actor(H1('mage'), 27, 84, false), actor(H1('cleric'), 50, 112, false)],
  foes: [actor(enemies.goblin, 80, 58, true), actor(enemies.skeletonArcher, 106, 84, true), actor(enemies.goblin, 80, 112, true)],
});
// The name's in / hold / out (the game's own timing): [alpha, dy]
function beat(s) {
  const end = N.inMs + N.holdMs;
  if (s < 0 || s > end + N.outMs) return null;
  return s < N.inMs ? [s / N.inMs, N.risePx * (1 - s / N.inMs)] : s < end ? [1, 0] : [1 - (s - end) / N.outMs, -N.risePx * ((s - end) / N.outMs)];
}
function stroke(ctx, cx, y, w, col, s, a) { // a sword stroke: thin, thick, thin; drawn left to right, then it stays
  const p = easeOut(ph(s, 20, 150)); ctx.globalAlpha = a;
  for (let i = 0; i < w * p; i += 2) { const q = i / w, th = Math.max(1, Math.round(Math.sin(Math.pow(q, 0.6) * Math.PI) * 5)), x = cx - w / 2 + i, yy = y + 4 - q * 8; ctx.fillStyle = hex(mix(col, 0x200a20, 0.35)); ctx.fillRect(Math.round(x), Math.round(yy), 2, th + 1); ctx.fillStyle = hex(mix(col, 0xffffff, s < 220 ? 0.85 : 0.45)); ctx.fillRect(Math.round(x), Math.round(yy), 2, Math.max(1, th - 1)); }
  ctx.globalAlpha = 1;
}
function nameOf(ctx, key, c, s, a) {
  const b = beat(s); if (!b) return;
  const [al, dy] = b, css = HC[c.id], col = num(css), u = body(a);
  let cx = u.x * Z; const low = u.top * Z - N.abovePx; // the lowest row
  const keep = (w) => { cx = clamp(cx, w / 2 + 6, W * Z - w / 2 - 6); };
  const k = key === 'C1' ? 2 : 3, size = 16 * k, grow = s < 60 ? 1 : 0, cy = low + 10 - size / 2 + dy; keep(size); // it pops in a step bigger, then settles
  if (key === 'C3') stroke(ctx, cx, cy + size / 2 + 2, size + 26, col, s, al);
  art(ctx, skillIcons[c.skill], cx, cy, k + grow, al);
}
export function drawName(ctx, key, t0) {
  const t = t0 % NAME_LOOP, { squad, foes } = fight(), fx = []; ctx.imageSmoothingEnabled = false; ground(ctx, W, NAME_H);
  const now = CASTS.find((c) => t >= c.at && t < c.at + 900), lit = now ? 0.45 * (1 - ph(t - now.at, 60, 320)) : 0;
  foes.forEach((a, i) => drawActor(ctx, a, null, Math.round(-3 * Math.max(0, Math.sin((t / 1125 + i * 0.3) * Math.PI * 2) * 4 - 3))));
  squad.forEach((a, i) => { const go = i !== 1 ? 3 * Math.max(0, Math.sin((t / 900 + i * 0.37) * Math.PI * 2) * 4 - 3) : 0; drawActor(ctx, a, now && now.i === i && lit > 0.02 ? [num(HC[now.id]), lit] : null, Math.round(go)); });
  if (now) for (const f of now.hit) { const s = t - now.at - 120, u = { ...body(foes[f]), side: -1 }; if (s > 0 && s < 300) fx.push(...(impactFx(now.i === 0 ? 'melee' : now.i === 1 ? 'fire' : 'holy', s / 300, u, t, 1, null, true).draws || [])); }
  paint(ctx, fx);
  squad.forEach((a) => bar(ctx, a, '#4caf50', 0.85)); foes.forEach((a) => bar(ctx, a, '#d0473c', 0.7));
  for (let k = 0; k < 10; k++) { const a = [...foes, ...squad][(k * 7) % 6], u = body(a); pop(ctx, String(9 + ((k * 13) % 23)), u.x * Z + (k % 3) * 8 - 8, u.top * Z - 20, t - k * 430, 0xffffff); } // the small hits of a busy fight
  if (now) for (const f of now.hit) { const u = body(foes[f]); pop(ctx, String(now.dmg + f * 7), u.x * Z, u.top * Z - 22, t - now.at - 120, num(HC[now.id]), BIG, 800); }
  for (const c of CASTS) nameOf(ctx, key, c, t - c.at, squad[c.i]);
}

// ---- WORDS -----------------------------------------------------------------------------------------------------------
// Round 1 answers: 'Use new' for every word marked done, 'Keep' for the keep words, then 'keep as word can make 15% smaller'.
export const GROUPS = {
  gone: { name: 'Still need your answer', desc: 'You did not tap these three. My idea is to take the word away, because the picture already shows it.' },
};
const E = 600, LOOP = 2400; // when the thing happens, and the loop
const GOLD = 0xffd24d, GREEN = 0x6dff8f;
// hero / foe: who stands there; play(k, isNew, s) paints over them (s = ms since it happened).
export const WORDS = {
  blocked: { group: 'done', word: 'Blocked!', desc: 'A shield flashes and there is a sound.', hero: 'knight', foe: 'goblin', who: 'hero' },
  miss: { group: 'done', word: 'Miss!', desc: 'The hero steps aside and there is a sound.', hero: 'rogue', foe: 'goblin', who: 'hero' },
  shatter: { group: 'gone', word: 'Shatter!', desc: 'The ice breaks off the enemy.', hero: 'mage', foe: 'frostRevenant', who: 'foe' },
  reflected: { group: 'gone', word: 'Reflected!', desc: 'The Mirror Buckler icon pops up.', hero: 'knight', foe: 'skeletonArcher', who: 'hero' },
  orders: { group: 'done', word: 'On it! / Moving!', desc: 'You gave this order yourself, and the hero walks off.', hero: 'berserker', foe: 'goblin', who: 'hero' },
  counter: { group: 'gone', word: 'Counter!', desc: 'The Samurai cuts back and a big number shows.', hero: 'samurai', foe: 'goblin', who: 'hero' },
  volley: { group: 'done', word: 'Volley!', desc: 'The extra arrows and their numbers show it.', hero: 'archer', foe: 'goblin', who: 'hero' },
  buffs: { group: 'done', word: 'BUFF! / REGEN! / STANCE! / DARK!', desc: 'The status icon above the health bar shows it.', hero: 'berserker', foe: 'goblin', who: 'hero' },
  thorns: { group: 'done', word: '12 thorns', desc: 'Only a small purple number.', hero: 'knight', foe: 'goblin', who: 'foe' },
  souls: { group: 'done', word: 'Souls x5!', desc: 'A soul that counts up. It would replace the thin purple bar too.', hero: 'necromancer', foe: 'goblin', who: 'hero' },
  grudge: { group: 'done', word: 'Grudge x5!', desc: 'A cracked shield that counts up. It would replace the thin orange bar too.', hero: 'knight', foe: 'goblin', who: 'hero' },
  feed: { group: 'done', word: 'Feed x3', desc: 'Meat on a bone, above the Pit Fiend that grows stronger.', hero: 'mage', foe: 'pitFiend', who: 'foe' },
  echo: { group: 'done', word: 'Echo!', desc: 'A small double wave pops up when a skill goes off twice.', hero: 'mage', foe: 'goblin', who: 'hero' },
  status: { group: 'keep', word: 'FREEZE! STUN! FEAR! CHARM! SILENCE! ROOTED! WEBBED! NO HEAL! ON FIRE! INVULNERABLE!', desc: 'They tell you who cannot act, or what is going wrong.' },
  moments: { group: 'keep', word: 'Interrupted! Immune! DOOM!', desc: 'LEVEL UP is already much smaller than these, so it stays as it is.' },
  boss: { group: 'keep', word: 'Enraged! Exposed! Break the crystal!', desc: 'Boss words tell you what to do next.' },
  rare: { group: 'keep', word: 'Bloodthirst! Perfect Cut! Convergence! Split! Leech!', desc: 'They show up now and then.' },
};
const KEEP = {
  status: [['FREEZE!', 0x9fe0ff], ['STUN!', 0xffd84d], ['FEAR!', 0xb08aff], ['CHARM!', 0xff9fd8], ['SILENCE!', 0xc8b8e8], ['ROOTED!', 0xc8a070], ['WEBBED!', 0xe8e8f0], ['NO HEAL!', 0xff7a7a], ['ON FIRE!', 0xffa040], ['INVULNERABLE!', 0xffe08a]],
  moments: [['Immune!', 0xffe08a], ['DOOM!', 0xc070ff]],
  boss: [['Enraged!', 0xff4a3a], ['Exposed!', 0xff9a7a]],
  rare: [['Split!', GOLD], ['Leech!', GOLD]],
};
const pairs = {};
const foeDef = (id) => enemies[id] || Object.values(enemies).find((e) => e && e.parts && (e.id === id || (e.name || '').replace(/\W/g, '').toLowerCase() === id.toLowerCase()));
const pair = (d, id) => (pairs[id] ||= { h: actor(H1(d.hero), 17, 58, false), f: actor(foeDef(d.foe), 47, 58, true) });
function half(ctx, id, isNew, t) {
  const d = WORDS[id], { h, f } = pair(d, id), s = t - E, uh = { ...body(h), side: 1 }, uf = { ...body(f), side: -1 }, fx = []; let hx = 0, fdx = 0, hTint = null, fTint = null, ice = 0;
  ground(ctx, 65, WORD_H);
  const jab = (at, w = 1) => -5 * w * Math.max(0, 1 - Math.abs(t - at) / 150), who = d.who === 'hero' ? uh : uf;
  const say = (str, c, size = SMALL, age = s) => pop(ctx, str, clamp(who.x * Z, 50, 145), who.top * Z - 22, age, c, size);
  const after = []; // text and icons go over the bars
  let hpH = 0.9, hpF = 0.9, under = null;
  if (id === 'blocked') { fdx = jab(E); if (s > 0 && s < 320) fx.push(...blockFx(s / 320, uh)); after.push(() => !isNew && say('Blocked!', 0x9fc4ff, BIG)); }
  if (id === 'miss') { fdx = jab(E); if (s > 0 && s < 600) { const o = dodgeFx(s / 600, uh); fx.push(...o.draws); hx = o.dx; } after.push(() => !isNew && say('Miss!', 0xaaaaaa)); }
  if (id === 'shatter') { ice = s < 0; if (s >= 0 && s < 400) fx.push(...iceBreak({ ...f.box, mid: f.box.mid }, s / 400).map(([x, y, w, hh, c, a]) => [x + uf.x, y + uf.y, w, hh, c, a])); after.push(() => !isNew && say('Shatter!', 0xbfe0ff, BIG)); }
  if (id === 'reflected') {
    const p = ph(t, E - 350, E), b = ph(t, E, E + 300); if (p > 0 && p < 1) fx.push([uf.x - 6 - (uf.x - uh.x - 12) * p, uh.mid, 5, 1, 0xe8d8b0, 1]); if (b > 0 && b < 1) fx.push([uh.x + 6 + (uf.x - uh.x - 12) * b, uh.mid, 5, 1, 0xbfe0ff, 1]);
    after.push(() => { if (s > 0 && s < 700) art(ctx, itemIcons.mirror_buckler, uh.x * Z, uh.top * Z - 26 - 8 * easeOut(ph(s, 0, 150)), 1.5, 1 - ph(s, 500, 700)); if (!isNew) pop(ctx, 'Reflected!', clamp(who.x * Z, 56, 145), who.top * Z - 44, s, 0xbfe0ff, SMALL); });
  }
  if (id === 'orders') { hx = Math.round(8 * ph(t, E, E + 700) * (1 - ph(t, 2000, 2350))); after.push(() => !isNew && say('On it!', 0xffa040)); }
  if (id === 'counter') { fdx = jab(E); hx = Math.round(5 * Math.max(0, 1 - Math.abs(t - E - 180) / 150)); const c = s - 200; if (c > 0 && c < 300) fx.push(...critFx(c / 300, { ...uf, side: 1 }, t)); after.push(() => { pop(ctx, '64!', uf.x * Z, uf.top * Z - 22, c, GOLD, BIG); if (!isNew) say('Counter!', GOLD, BIG, s - 40); }); }
  if (id === 'volley') { [0, 1, 2].forEach((i) => { const p = ph(t, E - 250 + i * 60, E + 30 + i * 60); if (p > 0 && p < 1) fx.push([uh.x + 6 + (uf.x - uh.x - 10) * p, uh.mid - 4 + i * 4, 5, 1, 0xe8d8b0, 1]); }); after.push(() => { pop(ctx, '21', uf.x * Z - 18, uf.top * Z - 22, s - 40, 0xffffff); pop(ctx, '18', uf.x * Z + 16, uf.top * Z - 36, s - 110, 0xffffff); if (!isNew) say('Volley!', GOLD, BIG, s + 100); }); }
  if (id === 'buffs') {
    const KINDS = [['buff', 'BUFF!', 0xf2b632], ['regenBoost', 'REGEN!', GREEN], ['parry', 'STANCE!', 0xffd27a], ['darkBlessing', 'DARK!', 0xa070e8]], [k, w, c] = KINDS[Math.floor(turn(id) % 4)];
    if (s > 0) { const o = statusLook({ [k]: { stacks: 1, age: s } }, h.box, t); fx.push(...o.draws.map(([x, y, a, b, cc, al]) => [x + uh.x, y + uh.y, a, b, cc, al])); hTint = o.tint; }
    after.push(() => { if (s > 0) chip(ctx, h, statusIcons[k], 1, s); if (!isNew) pop(ctx, w, clamp(uh.x * Z, 50, 145), uh.top * Z - 34, s, c, SMALL); });
  }
  if (id === 'thorns') { fdx = jab(E); if (s > 0 && s < 350) fx.push(...thornsFx(s / 350, uh)); if (s > 0) hpF = 0.75; after.push(() => { pop(ctx, '9', uh.x * Z, uh.top * Z - 22, s, 0xffffff); pop(ctx, isNew ? '12' : '12 thorns', clamp(uf.x * Z, 30, 195 - (isNew ? 20 : 48)), uf.top * Z - 22, s - 60, 0xe8a0ff, SMALL); }); }
  if (id === 'souls' || id === 'grudge') {
    const n = t > 1500 ? 0 : Math.min(5, Math.floor(t / 260) + 1), last = t % 260, c = t - 1500; if (!isNew && n) under = [id === 'souls' ? '#a064ff' : '#ff9a3c', n / 5];
    hx = Math.round(4 * Math.max(0, 1 - Math.abs(c) / 150)); if (c > 0 && c < 300) fx.push(...(impactFx(id === 'souls' ? 'dark' : 'melee', c / 300, { ...uf, side: 1 }, t, 1, null, true).draws || []));
    after.push(() => { if (isNew && n) chip(ctx, h, NEW_ICONS[id], n, t < 1300 ? last : 1e9); if (c > 0) pop(ctx, '132', uf.x * Z, uf.top * Z - 22, c - 60, id === 'souls' ? 0xa8f08a : 0xffc870, BIG, 800); if (!isNew) pop(ctx, d.word, clamp(uh.x * Z, 62, 145), uh.top * Z - 22, c, GOLD, BIG); });
  }
  if (id === 'feed') { const n = Math.min(3, Math.floor(t / 750) + 1), last = t % 750; after.push(() => { if (isNew) chip(ctx, f, NEW_ICONS.feed, n, last); else { chip(ctx, f, statusIcons.buff, 1, 1e9); pop(ctx, `Feed x${n}`, clamp(uf.x * Z, 50, 145), uf.top * Z - 50, last, GOLD, BIG); } }); }
  if (id === 'echo') {
    for (const [k, at] of [[0, 300], [1, 750]]) { const c = t - at; if (c > 0 && c < 300) fx.push(...(impactFx('fire', c / 300, uf, t, 1, null, true).draws || [])); after.push(() => pop(ctx, k ? '58' : '96', uf.x * Z, uf.top * Z - 22, c, 0xc8a8ff, BIG, 800)); }
    after.push(() => { const c = t - 750; if (!isNew) pop(ctx, 'Echo!', clamp(uh.x * Z, 44, 145), uh.top * Z - 22, c, GOLD, BIG); else if (c > 0 && c < 650) art(ctx, NEW_ICONS.echo, uh.x * Z, uh.top * Z - 28 - 10 * easeOut(c / 650), Z, 1 - ph(c, 450, 650)); });
  }
  const iced = ice ? { ...f, parts: f.iced ||= f.parts.map((p) => ({ ...p, px: p.px.map((r) => r.map((c) => (c === null ? null : iceColor(c)))) })) } : f;
  if (!isNaN(hx)) drawActor(ctx, h, hTint, Math.round(hx)); drawActor(ctx, iced, fTint, Math.round(fdx)); paint(ctx, fx);
  bar(ctx, id === 'orders' ? { ...h, fx: h.fx + hx } : h, '#4caf50', hpH, under); bar(ctx, f, '#d0473c', hpF); after.forEach((fn) => fn());
}
let clock = 0; const turn = () => Math.floor(clock / LOOP);
export function drawWord(ctx, id, t0) {
  clock = t0; const d = WORDS[id]; ctx.imageSmoothingEnabled = false;
  if (d.group === 'keep') {
    const list = KEEP[id], a = (pairs[id] ||= id === 'boss' ? actor(enemies.grukk, 32, 74, true) : id === 'status' ? actor(enemies.goblin, 32, 58, true) : actor(H1(id === 'rare' ? 'samurai' : 'knight'), 32, 58, false)), i = Math.floor(t0 / 900) % list.length, u = body(a), size = id === 'status' ? SMALL : BIG;
    sides(ctx, (isNew) => { ground(ctx, 65, WORD_H); drawActor(ctx, a, null, 0); bar(ctx, a, a.faceLeft ? '#d0473c' : '#4caf50', 0.8); pop(ctx, list[i][0], u.x * Z, u.top * Z - 18, t0 % 900, list[i][1], isNew ? Math.round(size * LESS) : size, 850); }); return;
  }
  sides(ctx, (isNew) => half(ctx, id, isNew, t0 % LOOP));
}
function sides(ctx, fn) {
  const w = W * Z / 2;
  for (const k of [0, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(k * w, 0, w - (k ? 0 : 2), WORD_H * Z); ctx.clip(); ctx.translate(k * w, 0); room = w - 2; fn(!!k); room = W * Z; ctx.restore(); }
}

// ---- FONTS (user: 'our font is very wide, maybe it's time for a new better font') ----------------------------------------
// [family, px] per use: num = the big numbers, word = fight words (the 15% smaller size), stat = FREEZE! and small hits, menu = titles and buttons.
export const FONT_H = 184;
export const FONTS = {
  N: { name: 'Narrow as you saw it', desc: 'The version you picked, so you can compare.', num: ['Narrow', 30], word: ['Narrow', 20], stat: ['Narrow', 15], menu: ['Narrow', 20] },
  N1: { name: 'Slab', desc: 'Closest to your old font. The feet and little hooks are back on the letters.', num: ['Slab', 30], word: ['Slab', 20], stat: ['Slab', 15], menu: ['Slab', 20] },
  N2: { name: 'Slash', desc: 'Round letters have two corners cut off, as if by one sword swing. The other two corners stay square.', num: ['Slash', 30], word: ['Slash', 20], stat: ['Slash', 15], menu: ['Slash', 20] },
  N3: { name: 'Fang', desc: 'Legs end in points and round letters turn sharp, like runes cut in stone.', num: ['Fang', 30], word: ['Fang', 20], stat: ['Fang', 15], menu: ['Fang', 20] },
};
let crew = null;
export function drawFont(ctx, key, t) {
  const F = FONTS[key], fh = 74; crew ||= [actor(H1('knight'), 24, 64, false), actor(enemies.goblin, 52, 64, true), actor(H1('mage'), 82, 64, false), actor(enemies.skeletonArcher, 110, 64, true)];
  const txt = ([f, px], str, color, edge = 1) => flat(str, px, color, edge, 0, f);
  const rise = (at, c, x, y) => { const q = ((t - at + 9600) % 2400) / 1100; if (q < 1) put(ctx, c, clamp(x, c.width / 2 + 2, W * Z - c.width / 2 - 2), y - 30 * (1 - (1 - q) * (1 - q)), 1 - q * q * q); };
  ctx.imageSmoothingEnabled = false; ground(ctx, W, fh); crew.forEach((a) => { drawActor(ctx, a, null, 0); bar(ctx, a, a.faceLeft ? '#d0473c' : '#4caf50', 0.8); });
  const n = Math.floor(t / 2400), pick = (l) => l[n % l.length], X = crew.map((a) => body(a).x * Z), T = crew.map((a) => body(a).top * Z - 24);
  rise(0, txt(F.num, pick(['148', '1275', '96!']), 0xffc870), X[1], T[1]); rise(250, txt(F.word, pick(['Denied!', 'Flawless!', 'Frenzy!']), 0xffd24d), X[0], T[0] - 24);
  rise(1100, txt(F.stat, pick(['FREEZE!', 'SILENCE!', 'ROOTED!']), 0x9fe0ff), X[3], T[3]); rise(1300, txt(F.num, pick(['203', '87', '364']), 0xc8a8ff), X[1] + 6, T[1]); rise(900, txt(F.stat, '+24', GREEN), X[2], T[2]);
  // a piece of menu: the title, an item, a button (its small text stays as it is)
  const y0 = fh * Z, left = (c, x, y) => ctx.drawImage(c, x, Math.round(y - c.height / 2)); ctx.fillStyle = '#0c0a12'; ctx.fillRect(0, y0, W * Z, FONT_H * Z - y0);
  left(txt(F.menu, 'CHOOSE A REWARD', 0xffffff, 0), 14, y0 + 26); const fl = txt(F.menu, 'FLOOR 12', GOLD, 0); left(fl, W * Z - 14 - fl.width, y0 + 26);
  ctx.fillStyle = '#2a2138'; ctx.fillRect(14, y0 + 50, W * Z - 28, 62); art(ctx, itemIcons.fire_heart, 46, y0 + 81, 2); left(txt(F.menu, 'Fire Heart', 0xffb060, 0), 78, y0 + 70);
  left(flat('20% health shield that burns attackers', 8, 0xd8d0e0, 0, 0, 'SoldiaSmall'), 78, y0 + 95);
  ctx.fillStyle = '#c8685a'; ctx.fillRect(14, y0 + 126, W * Z - 28, 42); put(ctx, txt(F.menu, 'TAKE IT TO THE DUNGEON', 0xffffff, 0), W * Z / 2, y0 + 148);
  ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789 !?+%'].forEach((l, i) => left(txt(F.menu, l, 0xd8d0e0, 0), 14, y0 + 200 + i * 38));
}

// ---- SHORTER WORDS (user: 'is there any other word for words like interrupted? And perfect cut?') ------------------------
export const SWAP_H = 30;
export const SWAPS = {
  interrupted: { word: 'Interrupted!', desc: 'A skill was stopped before it went off.', to: ['Denied!', 'Stopped!', 'Broken!'] },
  perfectCut: { word: 'Perfect Cut!', desc: 'The Samurai\'s skill killed an enemy, so it comes back sooner.', to: ['Flawless!', 'Slain!', 'Clean!'] },
  bloodthirst: { word: 'Bloodthirst!', desc: 'The Berserker is hurt and hits much harder.', to: ['Frenzy!', 'Blood!', 'Rage!'] },
  convergence: { word: 'Convergence!', desc: 'The Mage fires all her elements at once.', to: ['Fusion!', 'All in!', 'Unite!'] },
  invulnerable: { word: 'INVULNERABLE!', desc: 'Nothing can hurt this fighter for a moment.', to: ['SAFE!', 'IMMORTAL!', 'GUARDED!'] },
};
export function drawSwap(ctx, id) {
  const S = SWAPS[id]; ctx.imageSmoothingEnabled = false; ground(ctx, W, SWAP_H);
  put(ctx, flat(S.word, 22, 0x9a90a8), W * Z / 2, 24); S.to.forEach((w, i) => put(ctx, flat(w, 20, GOLD, 1, 0, 'Fang'), W * Z * (i * 2 + 1) / 6, 64));
}
