// The SEEKER PERKS page of the Profile (docs/systems/seeker.md; look = the wallet mock-ups, docs/proposals/wallet-ui). `s` =
// the ProfileScene (its helpers draw). An owner sees what is active, with WEAR and USE; anyone else what a Seeker gives.
// There is no wallet yet, so store builds show the way in only to owners; TEST builds can pretend.
import { GAME_WIDTH, UI } from '../../config.js';
import { drawWindow, drawStrip, uiText, hexNum } from '../../entities/uiKit.js';
import { genesisToken } from '../../entities/genesisToken.js';
import { floorCrop } from '../../entities/floorTexture.js';
import dungeons from '../../data/dungeons.json';
import shop from '../../data/shop.json';
import tokenRules from '../../data/tokens.json';
import S from '../../data/seeker.json';
import D from '../../data/profile.json';
import { isSeeker, wearGenesis, wearsGenesis } from '../../systems/seeker.js';
import { dailyRerolls } from '../../systems/tokens.js';
import * as sfx from '../../audio/sfx.js';

const TEST = import.meta.env.VITE_TESTER !== '1'; // a test build: may pretend to own a Seeker
const X = D.layout.side, W = GAME_WIDTH - X * 2, P = D.layout.pad, CX = GAME_WIDTH / 2, L = S.layout;
const MINT = hexNum(S.colors.mint), RULE = 0x2a3050;
export const SEEKER_LINE = hexNum(S.colors.line);
export const seekerPageOpen = (progress) => TEST || isSeeker(progress);

function icon(g, id, cx, cy, color) {
  const R = S.icons[id], x = Math.round(cx - R[0].length), y = Math.round(cy - R.length);
  g.fillStyle(color, 1);
  R.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'w') g.fillRect(x + i * 2, y + j * 2, 2, 2); }));
}

export function showSeekerPage(s) {
  const page = s.newPage(), on = isSeeker(s.progress), T = on ? S.active : S.found;
  const again = () => showSeekerPage(s);
  s.top(page, '< BACK', S.title, () => s.showMain());
  const mid = (y, str, size, color) => page.add(uiText(s, CX, y, str, size, color, { align: 'center', lineSpacing: 6 }).setOrigin(0.5));

  // The stage: the turning token over a stone stand, or over three heroes in their Genesis skins.
  page.add(drawWindow(s.add.graphics(), X, L.stageY, W, L.stageH, { fill: 0x0b0f20 }));
  page.add(floorCrop(s, dungeons.A.tileColors[0], 200, X + 4, L.stageY + L.stageH - 76, W - 10, 72));
  const g = s.add.graphics();
  page.add(g);
  if (on) {
    for (const [r, a] of [[34, 0.1], [26, 0.14]]) {
      for (let j = -r; j < r; j += 4) { const k = Math.floor(Math.sqrt(r * r - j * j) / 4) * 4; g.fillStyle(MINT, a).fillRect(CX - k, L.ownTokenY + j, k * 2, 4); }
    }
    page.add(genesisToken(s, CX, L.ownTokenY + 3, L.ownTokenR, 2, { float: true }));
    for (const [id, dx] of S.heroes) {
      page.add(s.add.ellipse(CX + dx, L.feetY, 70, 12, 0, 0.45));
      s.hero(page, id, CX + dx, L.feetY, L.heroScale, false, shop.looks.find((l) => l.seeker && l.hero === id));
    }
  } else {
    for (const [dx, y, w, h, c] of [[-34, 262, 68, 8, 0x9aa3c0], [-28, 270, 56, 6, 0x5a658f], [-20, 276, 40, 16, 0x46507a], [-20, 276, 10, 16, 0x5a658f], [-32, 292, 64, 8, 0x5a658f], [-32, 297, 64, 3, RULE]]) g.fillStyle(c, 1).fillRect(CX + dx, y, w, h);
    page.add(genesisToken(s, CX, L.tokenY, L.tokenR, 3, { float: true }));
  }
  mid(L.headY, T.head, 'normal', on ? S.colors.mint : UI.text);
  mid(L.textY, T.text, 'small', S.colors.body);

  // The perks: one box, a thin line between the rows.
  const listH = 34 + S.perks.length * L.rowH;
  page.add(drawWindow(s.add.graphics(), X, L.listY, W, listH));
  page.add(drawStrip(s.add.graphics(), X + 2, L.listY + 2, W - 4, 32));
  s.text(page, X + P, L.listY + 18, T.list, 'small').setOrigin(0, 0.5);
  const rows = s.add.graphics(), max = tokenRules.reroll.seekerPerDay, n = dailyRerolls(s.progress, tokenRules);
  page.add(rows);
  // What a row's button does (owners only): [label, tap].
  const worn = wearsGenesis(s.progress, shop.looks), genesis = D.banners.find((b) => b.seeker), using = s.profile.banner === genesis.id;
  const act = {
    skins: [worn ? 'TAKE OFF' : 'WEAR ALL', () => { wearGenesis(s.progress, shop.looks, !worn); s.save(); }],
    banner: [using ? 'REMOVE' : 'USE', () => { s.profile.banner = using ? D.defaults.banner : genesis.id; s.save(); }],
  };
  S.perks.forEach((p, i) => {
    const y = L.listY + 34 + i * L.rowH, m = y + L.rowH / 2;
    if (i) rows.fillStyle(RULE, 1).fillRect(X + P, y, W - P * 2, 2);
    icon(rows, p.icon, X + 36, m, on ? MINT : hexNum(S.colors.off));
    s.text(page, X + 66, m - 14, p.name, 'small');
    s.text(page, X + 66, m + 4, (on ? p.on : p.off).replace('{n}', n).replace('{max}', max), 'small', UI.dim);
    if (on && act[p.id]) s.button(page, X + W - P - 82, m - 18, 82, 36, act[p.id][0], () => { sfx.play('tap'); act[p.id][1](); again(); }, 'plain', 'small');
  });
  if (!TEST) return;
  s.button(page, X, L.listY + listH + 16, W, 48, on ? 'TEST: STOP PRETENDING' : 'TEST: PRETEND I OWN ONE', () => {
    sfx.play('tap');
    s.progress.seeker = !on;
    s.fixBanner(); // the Genesis banner goes with the perks
    s.save();
    again();
  }, 'plain', 'small');
}
