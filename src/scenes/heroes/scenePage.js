// THE HERO PAGE, line-up (user, 2026-12-26: 'a different layout that highlights the skins better'): a full-width, MINIMALIST
// picture (scripts/art/hero-backs), the hero big in the middle wearing one skin, the skins before and after it waiting in the shade
// at both sides. Swipe the scene, tap a side or a small tile = that skin steps forward (only a look: nothing changes
// until WEAR). Under it TWO TABS (user, 2026-12-29: 'two tab, stats and skins'): STATS = the hero's numbers, the records, DETAILS (the picture
// shows only the skin worn); SKINS = the skin's name, what it asks, all tiles in a grid, WEAR. Data: heroPage.json `lineup`.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawBox, drawButton, buttonTextColor, hexNum, menuTabs } from '../../entities/uiKit.js';
import { heroScene } from '../../entities/heroScene.js';
import { lookGoal } from '../../systems/quests.js';
import { recordCells, section, statCells } from './heroPages.js';
import * as sfx from '../../audio/sfx.js';
import D from '../../data/heroPage.json';
import Q from '../../data/quests.json';

const T = D.lineup, L = D.layout, X = L.side, W = GAME_WIDTH - X * 2, CX = GAME_WIDTH / 2, R = UI.goldTheme;
const num = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

let tab = 'stats'; // the open tab stays open from hero to hero

// The middle of a skin's whole picture, weapon and all (in its own pixels): it is stood by this, so a big weapon does not lean out on one side.
const midOf = (parts) => { const p = Object.values(parts); return (Math.min(...p.map((q) => q.x - q.w / 2)) + Math.max(...p.map((q) => q.x + q.w / 2))) / 2; };

// `at` = the skin in front (default: the one worn); `dir` = it steps in from the right (1) or the left (-1).
export function scenePage(s, def, at = null, dir = 0) {
  const looks = s.looksOf(def), n = looks.length;
  if (at === null || tab === 'stats') at = Math.max(0, looks.findIndex((l) => l.worn));
  const cur = looks[at], page = s.newPage(), step = (d) => { if (n > 1) go((at + d + n) % n, d); };
  const go = (to, d) => { if (s.modal || s.pageLeaving || to === at) return; sfx.play('tap'); scenePage(s, def, to, d); };
  const tap = (x, y, w, h, fn) => page.add(s.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (!s.modal && !page.swiped) fn(); }));

  // The scene is the swipe area; a tap on its left / right third = that side.
  function swipeArea() {
    const area = s.add.zone(0, T.headH, GAME_WIDTH, T.panelY - T.headH).setOrigin(0).setInteractive({ useHandCursor: true });
    let from = null;
    area.on('pointerdown', (p) => { from = p.x; });
    const up = (p) => {
      if (from === null) return;
      const moved = p.x - from, x0 = from; from = null;
      if (Math.abs(moved) > 30) step(moved < 0 ? 1 : -1);
      else if (x0 < CX - 70 && side(-1)) step(-1);
      else if (x0 > CX + 70 && side(1)) step(1);
    };
    s.input.on('pointerup', up);
    area.once('destroy', () => s.input.off('pointerup', up));
    page.add(area);
  }

  page.add(heroScene(s, def.id, T.sceneX, T.sceneY, T.scenePx));
  // The skins before and after this one (two skins: only the other one, on its own side).
  const side = (d) => (n > 2 ? looks[(at + d + n) % n] : looks[at + d]);
  const stand = (l, x, y, scale, tint) => {
    page.add(s.add.ellipse(x, y, 15 * scale, 2.6 * scale, 0x000000, 0.42));
    const ch = s.hero(page, def, x, y, scale, false, l.look);
    if (tint) for (const p of Object.values(ch.parts)) p.image.setTint(tint);
    return ch;
  };
  for (const d of tab === 'skins' ? [-1, 1] : []) {
    const l = side(d);
    if (!l) continue;
    const x = CX + d * T.sideX - Math.round(midOf((l.look || def).parts) * T.sideScale), ch = stand(l, x, T.sideFeetY, T.sideScale, Number(T.sideTint));
    if (dir) { ch.x = x + dir * 40; s.tweens.add({ targets: ch, x, duration: T.slideMs, ease: 'Sine.easeOut' }); }
  }
  const mx = CX - Math.round(midOf((cur.look || def).parts) * T.scale), ch = stand(cur, mx, T.feetY, T.scale);
  if (dir) { ch.x = mx + dir * 70; s.tweens.add({ targets: ch, x: mx, duration: T.slideMs, ease: 'Sine.easeOut' }); }

  if (tab === 'skins') swipeArea();

  // The top row on its own strip: no words over the picture.
  page.add(s.add.graphics().fillStyle(R.fill, 1).fillRect(0, 0, GAME_WIDTH, T.headH).fillStyle(R.frame, 1).fillRect(0, T.headH - 2, GAME_WIDTH, 2));
  s.top(page, '< BACK', def.name.toUpperCase(), () => s.showList());
  const title = page.list[page.list.length - 1].setY(32);
  s.text(page, title.x, T.roleY, (def.role || '').toUpperCase(), 'small', UI.gold).setOrigin(0.5);

  // The panel.
  page.add(s.add.graphics().fillStyle(R.fill, 1).fillRect(0, T.panelY, GAME_WIDTH, GAME_HEIGHT - T.panelY).fillStyle(R.frame, 1).fillRect(0, T.panelY, GAME_WIDTH, 2));
  page.add(menuTabs(s, X, W, T.tabs, [['stats', T.stats], ['skins', T.skins]], tab, (id) => { if (s.modal || s.pageLeaving) return; sfx.play('tap'); tab = id; scenePage(s, def); }));
  if (tab === 'stats') return statsTab(s, page, def);

  s.text(page, CX, T.nameY, cur.name.toUpperCase(), 'normal', UI.gold).setOrigin(0.5);
  for (const d of n > 1 ? [-1, 1] : []) { // arrows beside the name
    const ax = d < 0 ? X + 14 : X + W - 14, on = !!side(d), g = s.add.graphics().fillStyle(hexNum(on ? UI.text : UI.dim), 1); page.add(g);
    for (let k = 0; k < 5; k++) g.fillRect(d < 0 ? ax - 8 + k * 3 : ax + 5 - k * 3, T.arrowY - k * 3 - 1, 3, k * 6 + 2);
    if (on) tap(ax - 26, T.arrowY - 28, 52, 52, () => step(d));
  }
  const goal = cur.look && !cur.owned ? lookGoal(s.progress, Q, cur.look) : null, QT = Q.text;
  const note = cur.owned ? T.yours : goal ? (goal.gift ? QT.gift : `${QT[goal.kind].replace('{hero}', def.name)}: ${num(goal.have)} / ${num(goal.need)}`) : cur.tag;
  s.text(page, CX, T.noteY, note, 'small', cur.owned ? UI.green : UI.dim).setOrigin(0.5);
  // The tiles, all in one grid (user: 'this is packed'); more than fit = the page of tiles with the skin in front.
  const tw = Math.floor((W - T.thumbGap * (T.thumbCols - 1)) / T.thumbCols), full = T.thumbCols * T.thumbRows, first = Math.floor(at / full) * full;
  looks.slice(first, first + full).forEach((l, k) => {
    const i = first + k, x = X + (k % T.thumbCols) * (tw + T.thumbGap), y = T.thumbY + Math.floor(k / T.thumbCols) * (T.thumbH + T.thumbGap), on = i === at;
    page.add(drawBox(s.add.graphics(), x, y, tw, T.thumbH, { lit: true, sel: on }));
    const t = s.hero(page, def, x + tw / 2 - Math.round(midOf((l.look || def).parts) * 2), y + T.thumbFeet, 2, false, l.look);
    if (!l.owned) for (const p of Object.values(t.parts)) p.image.setTint(0x6a7090);
    if (l.worn) page.add(s.add.graphics().fillStyle(hexNum(UI.green), 1).fillRect(x + tw - 14, y + 8, 6, 6)); // the one worn now
    tap(x, y, tw, T.thumbH, () => go(i, i > at ? 1 : -1));
  });
  const can = cur.owned && !cur.worn;
  if (can) {
    page.add(drawButton(s.add.graphics(), X, T.buttonY, W, T.buttonH, { primary: true }));
    s.text(page, CX, T.buttonY + T.buttonH / 2, T.wear, 'normal', buttonTextColor(true, false, true)).setOrigin(0.5);
    tap(X, T.buttonY, W, T.buttonH, () => { sfx.play('tap'); s.wear(def, cur); scenePage(s, def, at); });
  } else {
    page.add(drawBox(s.add.graphics(), X, T.buttonY, W, T.buttonH, { off: true }));
    s.text(page, CX, T.buttonY + T.buttonH / 2, cur.worn ? T.worn : T.locked, 'normal', cur.worn ? UI.green : UI.dim).setOrigin(0.5);
  }
}

// STATS: the hero's fighting numbers, the lifetime records, and the way to the story and skills.
function statsTab(s, page, def) {
  statCells(s, page, def, X + L.pad, section(s, page, X, T.statsY, W, T.statsH, T.statsHead), W - L.pad * 2, 4, T.statRowH);
  recordCells(s, page, def, X + 4, section(s, page, X, T.recordsY, W, T.recordsH, D.recordsTitle) + 4, W - 8, T.recordRowH);
  s.button(page, X, T.buttonY, W, T.buttonH, T.details, () => { sfx.play('tap'); s.showEntry(def, () => scenePage(s, def)); }, 'solid');
}
