import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import { drawWindow, drawRarityFrame, uiText, uiButton } from '../entities/uiKit.js';
import * as sfx from '../audio/sfx.js';
import { betOdds } from '../systems/gamble.js';
import rooms from '../data/rooms.json';
import rarities from '../data/rarities.json';

const A = rooms.kinds.altar;
const SHEET_TOP = 44;
const BUTTON_Y = GAME_HEIGHT - 92;
const ROW_H = 152, ROW_GAP = 28; // the 3 bets
const rcss = (r) => '#' + Number(rarities[r].color).toString(16).padStart(6, '0');

// The GAMBLE ALTAR's bet sheet (session 77, the user's design; rules in systems/gamble.js): the 3 bets as rarity-framed
// rows (the real odds, what a win gives, what a loss costs EVERY hero), tap one, Flip! (or Walk away). The room spins the wheel and
// pays out (roomMethods.visitAltar). payload: { onDone({ bet }) } (no bet = walked away).
export default class GambleScene extends Phaser.Scene {
  constructor() {
    super('Gamble');
  }

  init(payload) {
    this.payload = payload;
  }

  create() {
    this.closing = false;
    this.chosen = null;
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.6).setInteractive();
    this.sheet = this.add.container(0, GAME_HEIGHT);
    const add = (o) => (this.sheet.add(o), o);
    const text = (x, y, s, size, color, ox = 0.5) => add(uiText(this, x, y, s, size, color, { align: 'center' }).setOrigin(ox, 0.5));
    add(drawWindow(this.add.graphics(), 4, SHEET_TOP, GAME_WIDTH - 8, GAME_HEIGHT - SHEET_TOP + 40));
    text(GAME_WIDTH / 2, 86, 'PLACE A BET', 'big', UI.gold);
    text(GAME_WIDTH / 2, 118, 'One spin per visit', 'small', UI.soft);
    const rows = A.bets.map((bet, i) => {
      const x = 24, y = 152 + i * (ROW_H + ROW_GAP), w = GAME_WIDTH - 48, h = ROW_H;
      const R = rarities[bet.rarity];
      const odds = betOdds(bet);
      const g = add(this.add.graphics());
      const name = text(x + 18, y + 26, bet.name, 'normal', UI.text, 0);
      text(x + w - 18, y + 28, R.label.toLowerCase(), 'small', rcss(bet.rarity), 1);
      add(this.add.rectangle(x + 18, y + 46, w - 36, 2, Number(R.color), 0.35).setOrigin(0));
      // the prize: a '?' box in the rarity's frame
      add(drawRarityFrame(this.add.graphics(), x + 18, y + 70, 60, 60, R));
      text(x + 48, y + 102, '?', 'big', rcss(bet.rarity));
      // two matching columns: the chance, what happens, to what
      const column = (cx, color, lines) => lines.forEach((str, k) => text(cx, y + [78, 104, 124][k], str, k ? 'small' : 'normal', k ? UI.soft : color, 0));
      column(x + 92, rcss(bet.rarity), [`WIN ${odds.win}%`, 'pick 1 of 3', 'items']);
      column(x + 206, UI.red, [`LOSE ${odds.lose}%`, `-${bet.losePercent}% health`, 'every hero']);
      const paint = () => {
        g.clear();
        drawRarityFrame(g, x, y, w, h, R, { lit: this.chosen === bet });
        name.setColor(this.chosen === bet ? UI.gold : UI.text);
      };
      const zone = add(this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }));
      zone.on('pointerdown', () => {
        if (this.closing) return;
        this.chosen = bet;
        sfx.play('tap');
        rows.forEach((p) => p());
        this.flip.setEnabled(true);
      });
      return paint;
    });
    const away = uiButton(this, 24, BUTTON_Y, 163, 44, 'Walk away', { onTap: () => this.finish() });
    this.flip = uiButton(this, GAME_WIDTH - 24 - 163, BUTTON_Y, 163, 44, 'Spin!', { enabled: false, onTap: () => this.chosen && this.finish({ bet: this.chosen }) });
    add(away.container);
    add(this.flip.container);
    rows.forEach((p) => p());
    this.tweens.add({ targets: this.sheet, y: 0, duration: 420, ease: 'Cubic.easeOut' });
    sfx.play('rewardUp');
  }

  finish(result = {}) {
    if (this.closing) return;
    this.closing = true;
    this.tweens.add({ targets: this.sheet, y: GAME_HEIGHT, duration: 300, ease: 'Cubic.easeIn', onComplete: () => this.payload.onDone(result) });
  }
}
