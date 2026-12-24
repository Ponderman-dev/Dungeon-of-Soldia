// The game-over page never runs over the run code / buttons (src/systems/gameOverLayout.js).
import fs from 'fs';
import { gameOverLayout } from '../../src/systems/gameOverLayout.js';
const G = JSON.parse(fs.readFileSync(new URL('../../src/data/gameOver.json', import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const bottomY = 844 - G.bottom.margin - G.bottom.h - G.code.gap - G.code.h - G.code.space, width = 390 - G.side * 2;
const lay = (n, bosses) => gameOverLayout(G, { width, bottomY, itemCounts: [n, n, n], bosses });
let bad = [];
for (let n = 0; n <= 50; n++) for (let b = 0; b <= 9; b++) { const L = lay(n, b); if (!L.fits || L.bossY + L.bossH > bottomY) bad.push(`${n} items ${b} bosses`); }
ok('0-50 item kinds per hero and 0-9 bosses: the bosses box ends above the run code', bad.length === 0, bad.slice(0, 5).join(', '));
ok('icons never leave the card', [0, 14, 33, 50].every((n) => { const L = lay(n, 9); return (L.perRow - 1) * L.step + G.hero.icon <= width - G.pad * 2; }));
ok('a short run shows everything: title, damage share, icons side by side', (() => { const L = lay(6, 1); return L.title && L.share && L.step >= G.hero.icon; })());
