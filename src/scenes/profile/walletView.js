// The wallet on the Profile (docs/systems/seeker.md): CONNECT WALLET under the card, the connected wallet's row, and the
// connect window. `s` = the ProfileScene. There is no real wallet yet: only TEST builds show it, with a pretend one.
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawWindow, drawButton, buttonTextColor, uiText, hexNum } from '../../entities/uiKit.js';
import S from '../../data/seeker.json';
import D from '../../data/profile.json';
import { walletOf, shortAddress, connectWallet, disconnectWallet } from '../../systems/wallet.js';
import * as sfx from '../../audio/sfx.js';

const TEST = import.meta.env.VITE_TESTER !== '1';
const X = D.layout.side, W = GAME_WIDTH - X * 2, P = D.layout.pad, CX = GAME_WIDTH / 2, T = S.wallet;
export const walletShown = (progress) => TEST || !!walletOf(progress);

// One of seeker.json's pixel pictures, 2px a cell, its middle at (cx, cy).
export function pixelIcon(g, id, cx, cy, color) {
  const R = S.icons[id], x = Math.round(cx - R[0].length), y = Math.round(cy - R.length);
  g.fillStyle(color, 1);
  R.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'w') g.fillRect(x + i * 2, y + j * 2, 2, 2); }));
  return g;
}

// The bar at `y`: CONNECT WALLET, or the connected wallet with DISCONNECT. `again` redraws the page after a change.
export function walletBar(s, page, y, h, again) {
  const address = walletOf(s.progress);
  if (!address) return s.button(page, X, y, W, h, T.connect, () => walletWindow(s, again), 'primary');
  page.add(drawWindow(s.add.graphics(), X, y, W, h));
  page.add(pixelIcon(s.add.graphics(), 'wallet', X + 30, y + h / 2, hexNum(UI.gold)));
  s.text(page, X + 58, y + h / 2 - 14, shortAddress(address), 'small');
  s.text(page, X + 58, y + h / 2 + 3, T.connected, 'small', UI.dim);
  return s.button(page, X + W - 106, y + 7, 98, h - 14, T.disconnect, () => {
    sfx.play('tap');
    disconnectWallet(s.progress);
    s.fixBanner(); // the Seeker perks go with the wallet
    s.save();
    again();
  }, 'plain', 'small');
}

// What a wallet is asked, then the choices. Tapping outside = CANCEL.
export function walletWindow(s, again) {
  if (s.modal) return;
  sfx.play('cardOpen');
  const box = (s.modal = s.add.container(0, 0).setDepth(100)), h = 340, y = Math.round((GAME_HEIGHT - h) / 2);
  const close = () => { box.destroy(); s.time.delayedCall(0, () => { s.modal = null; }); };
  box.add(s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7).setOrigin(0));
  box.add(s.add.zone(0, 0, GAME_WIDTH, GAME_HEIGHT).setOrigin(0).setInteractive().onPress(() => { sfx.play('cardClose'); close(); }));
  box.add(drawWindow(s.add.graphics(), X, y, W, h));
  box.add(s.add.zone(X, y, W, h).setOrigin(0).setInteractive()); // a tap on the window itself does nothing
  const mid = (dy, str, color, size = 'small') => box.add(uiText(s, CX, y + dy, str, size, color, { align: 'center', lineSpacing: 7 }).setOrigin(0.5));
  mid(28, T.connect, UI.gold, 'normal');
  mid(70, T.text, UI.text);
  mid(108, T.safe, UI.green);
  T.choices.forEach((c, i) => {
    const by = y + 140 + i * 62, cancel = c.id === 'cancel', primary = i === 0;
    box.add(drawButton(s.add.graphics(), X + P, by, W - P * 2, 50, { primary }));
    box.add(uiText(s, CX, by + 25, c.label, 'small', buttonTextColor(true, false, primary)).setOrigin(0.5));
    box.add(s.add.zone(X + P, by, W - P * 2, 50).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => {
      sfx.play(cancel ? 'cardClose' : 'tap');
      if (!cancel && connectWallet(s.progress, T.testAddress, c.id === 'seeker')) s.save();
      close();
      if (!cancel) again();
    }));
  });
}
