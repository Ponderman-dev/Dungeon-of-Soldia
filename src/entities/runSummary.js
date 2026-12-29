// The summary of ONE run: run card, damage-share bar, a card per hero, bosses beaten (layout C 'HERO ROWS', user's pick
// 2026-12-04). Drawn by the game-over page and by Profile > RUNS (a run tapped). `s` = the scene (needs its
// `text(page, x, y, ...)`), `S` = a run summary (runStats.js finishRun, or runShare.js savedSummary for an old run:
// that one has `day` = the line shown in place of the best floor). Numbers: gameOver.json.
import Phaser from 'phaser';
import { GAME_WIDTH, UI } from '../config.js';
import { drawWindow } from './uiKit.js';
import { headPortrait } from './Character.js';
import { floorCrop } from './floorTexture.js';
import { enemyIcon, hasEnemyIcon } from './enemyIcon.js';
import { itemIconKey } from './itemIconTexture.js';
import G from '../data/gameOver.json';
import heroes from '../data/heroes.json';
import shop from '../data/shop.json';
import items from '../data/items.json';
import dungeons from '../data/dungeons.json';
import { loadProgress } from '../systems/progress.js';
import { dressed } from '../systems/looks.js';
import { gameOverLayout } from '../systems/gameOverLayout.js';
import { clockText, millions } from '../systems/runStats.js';

const DIM = 0x55556a;
const W = GAME_WIDTH - G.side * 2;
const heroDef = (id) => heroes.find((h) => h.id === id);
// A white copies number in the icon's bottom-right corner (like the reward screen), only when 2+.
const copiesText = (scene, rx, by, n, px) => scene.add.text(rx, by, String(n), { fontFamily: UI.font, fontSize: `${px}px`, color: '#ffffff', stroke: '#000000', strokeThickness: Math.max(3, px / 3) }).setOrigin(1, 1);
const num = (n) => String(Math.round(n)); // 1200, no gap (user: '1 200' read as two numbers)
// 999 / 1.8K / 48.9K / 149K: at most 5 characters, so 4 stats fit side by side on a hero card.
const short = (n) => millions(n) || (n < 1000 ? num(n) : n < 100000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n / 1000)}K`);
const hex = (c) => Phaser.Display.Color.HexStringToColor(c).color;

// The whole summary between `runY` (the run card's top) and `bottomY`; `title` = SQUAD DEFEATED above it, when it fits.
export function drawRunSummary(s, page, S, { runY, bottomY, title = false }) {
  const fit = { ...G, run: { ...G.run, y: runY }, title: title ? G.title : { ...G.title, y: runY } };
  const L = gameOverLayout(fit, { width: W, bottomY, itemCounts: S.heroes.map((h) => h.items.filter((id) => items[id]).length), bosses: S.bosses.length });
  if (title && L.title) s.text(page, GAME_WIDTH / 2, G.title.y, G.title.text, 'big', UI.red).setOrigin(0.5, 0);
  drawRunCard(s, page, L.runY, S);
  if (L.share) drawShare(s, page, L.shareY, S);
  S.heroes.forEach((h, i) => drawHeroRow(s, page, h, i, L.heroY[i], L.heroH[i], L));
  drawBosses(s, page, L.bossY, L.bossH, S);
}

// FLOOR / TIME / KILLS, then NEW BEST! (old N) or the best floor.
export function drawRunCard(s, page, y, S) {
  const R = G.run, x = G.side, cx = GAME_WIDTH / 2;
  page.add(drawWindow(s.add.graphics(), x, y, W, R.h));
  const vals = [['FLOOR', S.floor], ['TIME', clockText(S.ms)], ['KILLS', num(S.kills)]].map(([label, v], i) => {
    const mx = x + (W * (i * 2 + 1)) / 6;
    s.text(page, mx, y + R.labelY, label, 'small', UI.dim).setOrigin(0.5, 0);
    return s.text(page, mx, y + R.valueY, String(v), 'big').setOrigin(0.5, 0);
  });
  // One too wide for its third (1:33:30, 12500): all three get smaller together.
  if (vals.some((t) => t.width > W / 3 - 8)) vals.forEach((t) => { page.add(s.text(page, t.x, t.y + 4, t.text, 'normal').setOrigin(0.5, 0)); t.destroy(); });
  if (S.day !== undefined) { s.text(page, cx, y + R.bestY, S.day, 'small', UI.dim).setOrigin(0.5, 0); return; } // an old run: when it was played
  const line = S.newBest ? `NEW BEST!${S.oldBest ? `   Old best: ${S.oldBest}` : ''}` : `Best: ${S.oldBest}`;
  s.text(page, cx, y + R.bestY, line, 'small', S.newBest ? UI.gold : UI.dim).setOrigin(0.5, 0);
}

// DAMAGE SHARE: one bar split in the heroes' colours, each part's % under it (when there is room).
function drawShare(s, page, y, S) {
  const H = S.heroes, C = G.share, x = G.side, total = H.reduce((n, h) => n + h.damage, 0);
  page.add(drawWindow(s.add.graphics(), x, y, W, C.h));
  s.text(page, x + G.pad, y + C.labelY, 'DAMAGE SHARE', 'small', UI.dim);
  const bw = W - G.pad * 2, bar = s.add.graphics();
  page.add(bar);
  if (!total) { bar.fillStyle(DIM, 1).fillRect(x + G.pad, y + C.barY, bw, C.barH); return; }
  let bx = x + G.pad;
  H.forEach((h, i) => {
    const w = i === H.length - 1 ? x + G.pad + bw - bx : Math.round((bw * h.damage) / total);
    const col = G.heroColors[i % G.heroColors.length];
    bar.fillStyle(hex(col), 1).fillRect(bx, y + C.barY, Math.max(0, w - 2), C.barH);
    if (w >= C.minPctW) s.text(page, bx, y + C.pctY, `${Math.round((h.damage / total) * 100)}%`, 'small', col);
    bx += w;
  });
}

// One hero: head portrait on the floor (their colour under it), name, fell on N to <killer's picture>, 4 stats, items.
function drawHeroRow(s, page, h, i, y, hh, L) {
  const P = G.hero, x = G.side, pad = G.pad, col = G.heroColors[i % G.heroColors.length], def = dressed(heroDef(h.id), loadProgress(), shop.looks);
  page.add(drawWindow(s.add.graphics(), x, y, W, hh));
  const px = x + pad, py = y + pad, ps = P.portrait;
  page.add(floorCrop(s, dungeons.A.tileColors[0], 200, px, py, ps, ps));
  const head = headPortrait(s, def, px + ps / 2, py + ps / 2, P.headScale);
  head.freeze(); // a still head (user, session 70: 'not moving')
  page.add(head);
  page.add(s.add.graphics().fillStyle(hex(col), 1).fillRect(px, py + ps, ps, P.colorBarH));
  const tx = x + P.textX;
  s.text(page, tx, y + P.nameY, h.name.toUpperCase(), 'normal', UI.gold);
  const fell = s.text(page, tx, y + P.fellY, `Fell on floor ${h.fellFloor}`, 'small', UI.dim);
  if (h.killer) { // a picture instead of the name (user, 2026-12-29: CURSED THORNY BANDIT ran off the card)
    const by = s.text(page, fell.x + fell.width, y + P.fellY, ' to ', 'small', UI.dim), ix = Math.round(by.x + by.width) + 2; // (in line with the words)
    if (hasEnemyIcon(h.killer.id)) page.add(enemyIcon(s, h.killer.id, ix, Math.round(fell.y + fell.height / 2 - P.killer / 2), P.killer, hex(UI.red), h.killer.element));
    else s.text(page, ix, y + P.fellY, '???', 'small', UI.red); // an old run's enemy that is no longer in the game
  }
  // DAMAGE / HEALING / KILLS / TAKEN in 4 columns across the card (DAMAGE and HEALING get the wider ones).
  [['DAMAGE', h.damage], ['HEALING', h.healing], ['KILLS', h.kills], ['TAKEN', h.taken]].forEach(([label, v], k) => {
    const sx = x + pad + P.statX[k];
    s.text(page, sx, y + P.statsY, label, 'small', UI.dim);
    s.text(page, sx, y + P.statsY + P.valueDy, short(v), 'normal');
  });
  // Items (copies number on 2+).
  const held = h.items.filter((id) => items[id]), iy = y + P.itemsY, counts = [];
  if (!held.length) s.text(page, x + pad, iy + 6, 'No items.', 'small', UI.dim);
  held.forEach((id, k) => {
    const ix = x + pad + (k % L.perRow) * L.step, jy = iy + Math.floor(k / L.perRow) * P.extraRowH;
    page.add(s.add.image(ix, jy, itemIconKey(s, id, items[id].rarity)).setOrigin(0));
    const n = (h.copies && h.copies[id]) || 1;
    if (n > 1) counts.push(copiesText(s, ix + 22, jy + 22, n, 8));
  });
  page.add(counts); // over the icons (they can overlap on a deep run)
}

// BOSSES BEATEN (picture, floor, time) in columns, NEXT: FLOOR N on the right.
function drawBosses(s, page, y, h, S) {
  const C = G.bosses, x = G.side, list = S.bosses;
  page.add(drawWindow(s.add.graphics(), x, y, W, h));
  s.text(page, x + G.pad, y + C.labelY, 'BOSSES BEATEN', 'small', UI.dim);
  if (S.nextBoss) s.text(page, x + W - G.pad, y + C.labelY, `NEXT: FLOOR ${S.nextBoss}`, 'small', UI.dim).setOrigin(1, 0);
  if (!list.length) { s.text(page, x + G.pad, y + C.rowY, S.day === undefined ? 'None yet.' : 'None.', 'small', UI.text); return; }
  const cw = (W - G.pad * 2) / C.cols;
  list.forEach((b, k) => { // its picture, the floor and the fight's time beside it (user, 2026-12-29: no names)
    const bx = Math.round(x + G.pad + (k % C.cols) * cw), ry = y + C.rowY + Math.floor(k / C.cols) * C.rowH, tx = bx + C.icon + 3;
    if (hasEnemyIcon(b.id)) page.add(enemyIcon(s, b.id, bx, ry, C.icon, hex(UI.gold)));
    s.text(page, tx, ry + C.floorDy, `F${b.floor}`, 'small', UI.gold);
    s.text(page, tx, ry + C.timeDy, clockText(b.ms), 'small', UI.dim);
  });
}
