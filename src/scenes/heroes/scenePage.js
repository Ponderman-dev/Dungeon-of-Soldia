// THE HERO PAGE, line-up (user, 2026-12-26: 'a different layout that highlights the skins better'): a full-width scene from the
// hero's story (scripts/art/hero-rooms, made from the game's own dungeon), the hero big in the middle wearing one skin, the skins before and after it waiting in
// the shade at both sides. Swipe the scene, tap a side or a small tile = that skin steps forward (only a look: nothing changes
// until WEAR). Under it: the skin's name, what it asks, the tiles, WEAR, RECORDS and DETAILS. Data: heroPage.json `lineup`.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawBox, drawButton, buttonTextColor, hexNum, popIn, uiText } from '../../entities/uiKit.js';
import { heroScene } from '../../entities/heroBanner.js';
import { lookGoal } from '../../systems/quests.js';
import { recordCells, section } from './heroPages.js';
import * as sfx from '../../audio/sfx.js';
import D from '../../data/heroPage.json';
import Q from '../../data/quests.json';

const T = D.lineup, L = D.layout, X = L.side, W = GAME_WIDTH - X * 2, CX = GAME_WIDTH / 2, R = UI.goldTheme;
const num = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// `at` = the skin in front (default: the one worn); `dir` = it steps in from the right (1) or the left (-1).
export function scenePage(s, def, at = null, dir = 0) {
  const looks = s.looksOf(def), n = looks.length;
  if (at === null) at = Math.max(0, looks.findIndex((l) => l.worn));
  const cur = looks[at], page = s.newPage(), step = (d) => { if (n > 1) go((at + d + n) % n, d); };
  const go = (to, d) => { if (s.modal || s.pageLeaving || to === at) return; sfx.play('tap'); scenePage(s, def, to, d); };
  const tap = (x, y, w, h, fn) => page.add(s.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (!s.modal && !page.swiped) fn(); }));

  page.add(heroScene(s, def.id, T.sceneX, T.sceneY, T.scenePx));
  // The skins before and after this one (two skins: only the other one, on its own side).
  const side = (d) => (n > 2 ? looks[(at + d + n) % n] : looks[at + d]);
  const stand = (l, x, y, scale, tint) => {
    page.add(s.add.ellipse(x, y, 15 * scale, 2.6 * scale, 0x000000, 0.42));
    const ch = s.hero(page, def, x, y, scale, false, l.look);
    if (tint) for (const p of Object.values(ch.parts)) p.image.setTint(tint);
    return ch;
  };
  for (const d of [-1, 1]) {
    const l = side(d);
    if (!l) continue;
    const x = CX + d * T.sideX, ch = stand(l, x, T.sideFeetY, T.sideScale, Number(T.sideTint));
    if (dir) { ch.x = x + dir * 40; s.tweens.add({ targets: ch, x, duration: T.slideMs, ease: 'Sine.easeOut' }); }
  }
  const ch = stand(cur, CX, T.feetY, T.scale);
  if (dir) { ch.x = CX + dir * 70; s.tweens.add({ targets: ch, x: CX, duration: T.slideMs, ease: 'Sine.easeOut' }); }

  // The scene is the swipe area; a tap on its left / right third = that side.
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

  // The top row on its own strip: no words over the picture.
  page.add(s.add.graphics().fillStyle(R.fill, 1).fillRect(0, 0, GAME_WIDTH, T.headH).fillStyle(R.frame, 1).fillRect(0, T.headH - 2, GAME_WIDTH, 2));
  s.top(page, '< BACK', def.name.toUpperCase(), () => s.showList());
  const title = page.list[page.list.length - 1].setY(32);
  s.text(page, title.x, T.roleY, (def.role || '').toUpperCase(), 'small', UI.gold).setOrigin(0.5);

  // The panel.
  page.add(s.add.graphics().fillStyle(R.fill, 1).fillRect(0, T.panelY, GAME_WIDTH, GAME_HEIGHT - T.panelY).fillStyle(R.frame, 1).fillRect(0, T.panelY, GAME_WIDTH, 2));
  s.text(page, CX, T.nameY, cur.name.toUpperCase(), 'normal', UI.gold).setOrigin(0.5);
  for (const d of n > 1 ? [-1, 1] : []) { // arrows beside the name
    const ax = d < 0 ? X + 14 : X + W - 14, on = !!side(d), g = s.add.graphics().fillStyle(hexNum(on ? UI.text : UI.dim), 1); page.add(g);
    for (let k = 0; k < 5; k++) g.fillRect(d < 0 ? ax - 8 + k * 3 : ax + 5 - k * 3, T.arrowY - k * 3 - 1, 3, k * 6 + 2);
    if (on) tap(ax - 26, T.arrowY - 28, 52, 52, () => step(d));
  }
  const goal = cur.look && !cur.owned ? lookGoal(s.progress, Q, cur.look) : null, QT = Q.text;
  const note = cur.owned ? T.yours : goal ? (goal.gift ? QT.gift : `${QT[goal.kind].replace('{hero}', def.name)}: ${num(goal.have)} / ${num(goal.need)}`) : cur.tag;
  s.text(page, CX, T.noteY, note, 'small', cur.owned ? UI.green : UI.dim).setOrigin(0.5);
  const tw = Math.min(T.thumbMax, Math.floor((W - T.thumbGap * (n - 1)) / n)), x0 = Math.round(CX - (tw * n + T.thumbGap * (n - 1)) / 2);
  looks.forEach((l, i) => {
    const x = x0 + i * (tw + T.thumbGap), on = i === at;
    page.add(drawBox(s.add.graphics(), x, T.thumbY, tw, T.thumbH, { lit: true, sel: on }));
    const t = s.hero(page, def, x + tw / 2, T.thumbY + T.thumbH - 8, 2, false, l.look);
    if (!l.owned) for (const p of Object.values(t.parts)) p.image.setTint(0x6a7090);
    if (l.worn) page.add(s.add.graphics().fillStyle(hexNum(UI.green), 1).fillRect(x + tw - 12, T.thumbY + 6, 6, 6)); // the one worn now
    tap(x, T.thumbY, tw, T.thumbH, () => go(i, i > at ? 1 : -1));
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
  const half = (W - 12) / 2;
  s.button(page, X, T.rowY, half, T.rowH, T.records, () => { sfx.play('tap'); records(s, def); }, 'solid');
  s.button(page, X + half + 12, T.rowY, half, T.rowH, T.details, () => { sfx.play('tap'); s.showEntry(def, () => scenePage(s, def, at)); }, 'solid');
}

// RECORDS: this hero's lifetime numbers in a window. Tap anywhere to close.
function records(s, def) {
  const h = 176, y = Math.round((GAME_HEIGHT - h) / 2), shade = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6).setOrigin(0).setInteractive();
  const box = (s.modal = s.add.container(0, 0, [shade]).setDepth(100));
  const top = section(s, box, X, y, W, h, D.recordsTitle);
  recordCells(s, box, def, X + 4, top + 4, W - 8, 48);
  box.add(uiText(s, CX, y + h - 16, 'Tap to close', 'small', UI.dim).setOrigin(0.5));
  sfx.play('cardOpen');
  popIn(s, box.list.slice(1), [shade]);
  s.time.delayedCall(200, () => shade.once('pointerup', () => { sfx.play('cardClose'); box.destroy(); s.time.delayedCall(0, () => { s.modal = null; }); }));
}
