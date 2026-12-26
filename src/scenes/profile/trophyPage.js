// The TROPHY SHELF: the achievements page of the Profile (docs/systems/achievements.md, user's pick C). `s` = the ProfileScene (its
// helpers draw). List, words and layout: achievements.json; rules: systems/achievements.js.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawWindow, uiText, hexNum, popIn, popOut } from '../../entities/uiKit.js';
import { trophyKey } from '../../entities/trophyTexture.js';
import A from '../../data/achievements.json';
import heroes from '../../data/heroes.json';
import unlocks from '../../data/unlocks.json';
import { achievementList, checkAchievements, goalOf } from '../../systems/achievements.js';
import { unlockedIds, saveProgress } from '../../systems/progress.js';
import * as sfx from '../../audio/sfx.js';

const L = A.layout, T = A.text, X = L.side, W = GAME_WIDTH - X * 2, CX = GAME_WIDTH / 2, LIST = achievementList(A);
const context = (progress) => ({ heroesUnlocked: unlockedIds(heroes, { ...progress, unlockAll: false }, unlocks).length }); // the test toggle does not count
const num = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// Goals the save already meets (new achievements on an old save, skins given in the camp) are earned when the Profile opens.
export function catchUpAchievements(progress) {
  if (checkAchievements(progress, LIST, context(progress)).length) saveProgress(progress);
}

export function showTrophyPage(s, index = 0) {
  const page = s.newPage(), got = new Set(s.progress.achievements), count = (list) => list.filter((a) => got.has(a.id)).length;
  s.top(page, T.back, T.title, () => s.showMain(), 57);
  const real = (list) => list.filter((a) => !a.soon); // a boss that is not in the game yet is not in the totals
  const B = L.bar, n = count(LIST), all = real(LIST).length, bx = X + 96, bw = W - 112;
  page.add(drawWindow(s.add.graphics(), X, B.y, W, B.h));
  s.text(page, X + 14, B.y + B.h / 2, `${n} / ${all}`, 'small', UI.gold).setOrigin(0, 0.5);
  page.add(s.add.graphics().fillStyle(Number(L.barBack), 1).fillRect(bx, B.y + 14, bw, 12).fillStyle(hexNum(UI.gold), 1).fillRect(bx + 2, B.y + 16, Math.round(((bw - 4) * n) / all), 8));
  const wood = s.add.graphics();
  page.add(wood);
  let y = L.listY;
  for (const { name, list } of A.pages[index].map((i) => A.groups[i])) {
    s.text(page, X, y, name.toUpperCase(), 'small', UI.gold);
    s.text(page, X + W, y, `${count(list)} / ${real(list).length}`, 'small', UI.dim).setOrigin(1, 0);
    y += L.headH;
    list.forEach((a, i) => {
      const col = i % L.cols, cw = W / L.cols, cx = Math.round(X + (col + 0.5) * cw), top = y + Math.floor(i / L.cols) * L.rowH, on = got.has(a.id);
      if (!col) wood.fillStyle(Number(L.wood[1]), 1).fillRect(X - L.shelfOut, top + L.picH, W + L.shelfOut * 2, L.shelfH).fillStyle(Number(L.wood[0]), 1).fillRect(X - L.shelfOut, top + L.picH, W + L.shelfOut * 2, L.shelfTop);
      page.add(s.add.image(cx, top, trophyKey(s, a, on)).setOrigin(0.5, 0).setScale(L.scale));
      s.text(page, cx, top + L.picH + 12, a.floor && !on ? T.unknown : (a.short || a.name).toUpperCase(), 'small', on ? UI.text : UI.dim).setOrigin(0.5);
      page.add(s.add.zone(X + col * cw, top, cw, L.picH + L.shelfH).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (!s.modal) info(s, a, on); }));
    });
    y += Math.ceil(list.length / L.cols) * L.rowH + L.groupGap;
  }
  const P = L.pager, go = (d) => { sfx.play('tap'); showTrophyPage(s, index + d); };
  if (index > 0) s.button(page, X, P.y, P.w, P.h, '<', () => go(-1), 'plain', 'small');
  if (index < A.pages.length - 1) s.button(page, X + W - P.w, P.y, P.w, P.h, '>', () => go(1), 'plain', 'small');
  s.text(page, CX, P.y + P.h / 2, `${index + 1} / ${A.pages.length}`, 'small', UI.dim).setOrigin(0.5);
}

// A trophy tapped: big, its name, what it asks, how far it is. A boss that is not beaten only tells its floor (user: no spoilers).
function info(s, a, on) {
  const I = L.info, hidden = a.floor && !on, goal = goalOf(a, s.progress, context(s.progress));
  const amount = (n) => num(a.when.stat === 'playMs' ? n / 3600000 : n); // play time in hours
  const shade = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05060c, 0.72).setOrigin(0).setInteractive();
  const line = (dy, str, size, color) => uiText(s, CX, I.y + dy, str, size, color, { align: 'center', wordWrap: { width: W - 72 } }).setOrigin(0.5);
  const state = on ? T.earned : a.soon ? T.soon : goal ? `${amount(goal.have)} / ${amount(goal.need)}` : '';
  const box = (s.modal = s.add.container(0, 0, [shade, drawWindow(s.add.graphics(), X + 20, I.y, W - 40, I.h),
    s.add.image(CX, I.y + 24, trophyKey(s, a, on)).setOrigin(0.5, 0).setScale(I.scale),
    line(190, hidden ? T.unknown : a.name.toUpperCase(), 'normal', UI.text), line(222, hidden ? T.bossHint.replace('{floor}', a.floor) : a.text, 'small', UI.text),
    line(250, state, 'small', on ? L.earned : UI.gold), line(278, T.close, 'small', UI.dim)]).setDepth(100));
  sfx.play('cardOpen');
  popIn(s, box.list.slice(1), [shade]);
  s.time.delayedCall(150, () => shade.once('pointerup', () => { sfx.play('cardClose'); popOut(s, box.list.slice(1), [shade], () => { box.destroy(); s.modal = null; }); }));
}
