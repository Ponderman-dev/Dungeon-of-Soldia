// THE REROLL SHOW on the reward screen (docs/systems/tokens.md, numbers in data/tokenFx.json `reroll`). `s` = RewardScene.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawBox, hexNum } from '../../entities/uiKit.js';
import { pixelBurst, pixelRays } from '../../entities/pixelBurst.js';
import rarities from '../../data/rarities.json';
import fx from '../../data/tokenFx.json';
import settingsDefs from '../../data/settings.json';
import { readSettings } from '../../systems/settings.js';
import { loadProgress } from '../../systems/progress.js';
import * as sfx from '../../audio/sfx.js';

const F = fx.reroll, ORDER = ['common', 'rare', 'epic', 'legendary'], TOP = 50;
const isItem = (c) => c.kind !== 'potion' && c.kind !== 'book';
const look = (item) => F.rarity[item.rarity] || F.rarity.common;
const tones = (item) => { const R = rarities[item.rarity]; return [R.frame.edge, R.frame.hi, 0xffffff]; };

// swap() puts the new cards in the payload; the show then draws the screen again itself (s.showPick).
export function rerollShow(s, swap) {
  s.busy = true; // no taps on cards until it is over
  const hurry = () => { s.tweens.timeScale = s.time.timeScale = F.hurryX; };
  const later = (ms, fn) => s.time.delayedCall(ms, fn);
  // The token goes in: the arrows spin, gold sparks.
  const icon = s.rerollIcon;
  sfx.play('descend');
  s.tweens.add({ targets: icon, angle: 900, duration: F.spinMs, ease: 'Cubic.easeOut' });
  s.tweens.add({ targets: icon, scale: 1.5, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
  pixelBurst(s, { x: icon.x, y: icon.y, colors: [hexNum(UI.gold), 0xffffff], count: 30, speed: [60, 240], depth: TOP, parent: s.sheet });

  // The old item cards shake and break into their own colour.
  const old = s.pickCards.filter((p) => isItem(p.item));
  old.forEach((p, i) => later(120 + i * F.breakGapMs, () => {
    const x0 = p.card.x;
    s.tweens.addCounter({ from: 0, to: 1, duration: F.shakeMs, onUpdate: () => { if (p.card.active) p.card.x = x0 + (Math.random() < 0.5 ? -1 : 1) * F.shakePx; }, onComplete: () => {
      sfx.play('shieldBreak', 1.1 + i * 0.15);
      p.card.setVisible(false);
      const c = { x: x0 + p.w / 2, y: p.y + p.h / 2, w: p.w, h: p.h };
      const white = s.add.rectangle(c.x, c.y, c.w, c.h, 0xffffff, 0.9);
      s.sheet.add(white);
      s.tweens.add({ targets: white, alpha: 0, scaleY: 0.05, duration: 150, onComplete: () => white.destroy() });
      pixelBurst(s, { ...c, colors: tones(p.item), count: F.breakSparks, speed: [30, 170], gravity: 420, life: [300, 620], size: [2, 7], depth: TOP, parent: s.sheet });
    } });
  }));

  later(120 + old.length * F.breakGapMs + F.shakeMs + F.dealMs, () => {
    s.input.on('pointerdown', hurry);
    swap();
    s.showPick();
    s.busy = true;
    const fresh = s.pickCards.map((p, i) => ({ ...p, i })).filter((p) => isItem(p.item));
    for (const p of fresh) { p.card.setAlpha(0); p.back = cardBack(s, p); }
    // The rarest last: it gets better and better.
    const line = [...fresh].sort((a, b) => ORDER.indexOf(a.item.rarity) - ORDER.indexOf(b.item.rarity) || a.i - b.i);
    const turn = (n) => {
      const p = line[n];
      if (!p) {
        s.input.off('pointerdown', hurry);
        s.tweens.timeScale = s.time.timeScale = 1;
        s.busy = false;
        return;
      }
      reveal(s, p, n, () => later(F.gapMs, () => turn(n + 1)));
    };
    later(F.settleMs, () => turn(0));
  });
}

// A face-down card: the reroll arrows on a dark plate with a stud in each corner.
function cardBack(s, p) {
  const back = s.track(s.add.container(p.x + p.w / 2, p.y + p.h / 2)), g = s.add.graphics(), w = p.w, h = p.h;
  back.add(g);
  drawBox(g, -w / 2, -h / 2, w, h);
  g.lineStyle(2, UI.goldTheme.offEdge ?? 0x46507a, 1).strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillStyle(hexNum(UI.gold), 1).fillRect(i * (w / 2 - 16) - 3, j * (h / 2 - 16) - 3, 6, 6);
  back.glow = s.add.graphics();
  back.arrows = s.rerollArrows(hexNum(UI.dim), 3);
  back.add([back.glow, back.arrows]);
  return back;
}

// It charges up in its rarity's colour, turns over, and the sparks fly.
function reveal(s, p, n, done) {
  const L = look(p.item), [edge, hi] = tones(p.item).map(Number), cx = p.x + p.w / 2, cy = p.y + p.h / 2, back = p.back;
  if (L.chargeMs > 200) pixelBurst(s, { x: cx, y: cy, colors: [edge, hi], count: Math.round(L.sparks * 0.7), speed: [120, 420], life: [L.chargeMs * 0.5, L.chargeMs], inward: true, depth: TOP, parent: s.sheet });
  back.arrows.destroy();
  back.add(back.arrows = s.rerollArrows(hi, 3));
  s.tweens.add({ targets: back.arrows, angle: 180 + L.chargeMs * 0.6, duration: L.chargeMs, ease: 'Quad.easeIn' });
  s.tweens.addCounter({ from: 0, to: 1, duration: L.chargeMs, onUpdate: (tw) => {
    if (!back.active) return;
    const k = tw.getValue(), g = back.glow.clear();
    for (const [grow, a] of [[10, 0.15], [6, 0.3], [2, 0.9]]) g.lineStyle(4, edge, a * k).strokeRect(-p.w / 2 - grow * k, -p.h / 2 - grow * k, p.w + grow * 2 * k, p.h + grow * 2 * k);
    g.fillStyle(edge, 0.3 * k).fillRect(-p.w / 2 + 2, -p.h / 2 + 2, p.w - 4, p.h - 4);
    back.setPosition(cx + Math.round((Math.random() * 2 - 1) * L.shakePx * k), cy + Math.round((Math.random() * 2 - 1) * L.shakePx * k));
  }, onComplete: () => s.tweens.add({ targets: back, scaleY: 0, duration: F.turnMs, ease: 'Quad.easeIn', onComplete: () => {
    back.setVisible(false);
    sfx.play(L.cue, (L.pitch ?? 1) + n * 0.08);
    p.card.setAlpha(1).setScale(1, 0).setY(cy);
    s.tweens.add({ targets: p.card, scaleY: 1, y: p.y, duration: F.openMs, ease: 'Back.easeOut', onComplete: () => { p.card.setScale(1).setY(p.y); done(); } });
    if (L.rays) { const r = pixelRays(s, { x: cx, y: cy, r: 300, color: edge, count: L.rays, ms: 900 }); s.sheet.addAt(r, 0); } // behind the cards
    pixelBurst(s, { x: cx, y: cy, w: p.w, h: p.h * 0.6, colors: [edge, hi, 0xffffff], count: L.sparks, speed: [80, 330], gravity: 260, life: [350, 900], size: [2, 7], depth: TOP, parent: s.sheet });
    if (L.rain) pixelBurst(s, { x: GAME_WIDTH / 2, y: -60, w: GAME_WIDTH, h: 120, colors: [edge, hi, 0xffffff], count: L.rain, speed: [20, 90], angle: [60, 120], gravity: 420, life: [1100, 1900], size: [3, 7], depth: TOP, parent: s.sheet });
    if (L.shake && readSettings(loadProgress(), settingsDefs).shake) s.cameras.main.shake(...L.shake);
    if (L.flash) {
      const white = s.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xffffff, L.flash).setDepth(TOP + 1);
      s.tweens.add({ targets: white, alpha: 0, duration: 380, onComplete: () => white.destroy() });
    }
  } }) });
}
