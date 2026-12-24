// GAMBLE ALTAR (session 77): one bet, each bet has its own win chance and the sheet shows it; a loss costs EVERY living hero a share of max health (never kills);
// the wheel stops on a star for a win and a skull for a loss. Rules: src/systems/gamble.js + BattleState.betLoss.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { betFor, betOdds, flipWins, wheelStop, sliceAtPin } from '../../src/systems/gamble.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const A = r('rooms.json').kinds.altar, RAR = r('rarities.json'), RP = r('roomProps.json');
const heroDefs = noPerks(r('heroes.json'));
const mk = () => new BattleState({ heroDefs: ['knight', 'rogue', 'archer'].map((id) => heroDefs.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs: loadItems(frozenItems()), statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules: r('combat.json'), damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });

ok('3 bets, each with a real rarity and a loss share', A.bets.length === 3 && A.bets.every((b) => RAR[b.rarity] && b.losePercent > 0 && b.losePercent < 100) && !!betFor(A, A.bets[0].id));
{
  const s = mk(); const [k, ro, ar] = s.heroes;
  ar.alive = false; const arHp = ar.hp;
  const bet = A.bets[1];
  const hit = s.betLoss(bet.losePercent);
  ok('a lost bet hits every LIVING hero by its share of max health', hit.length === 2 && hit.every(({ unit, amount }) => amount === Math.round((unit.maxHp * bet.losePercent) / 100)) && ar.hp === arHp);
  k.hp = 3; s.betLoss(99);
  ok('...and never kills (1 HP left at worst)', k.hp === 1 && k.alive);
}
{
  for (const bet of A.bets) {
    let wins = 0; const n = 20000;
    for (let i = 0; i < n; i++) if (flipWins(bet)) wins++;
    ok(`the ${bet.rarity} bet wins about its own winChance of the time`, bet.winChance > 0 && bet.winChance < 1 && Math.abs(wins / n - bet.winChance) < 0.02, (wins / n).toFixed(3));
  }
  ok('the sheet shows the real odds of every bet', A.bets.every((b) => Math.abs(betOdds(b).win - b.winChance * 100) <= 0.5 && betOdds(b).win + betOdds(b).lose === 100));
  ok('a better prize is harder to win', A.bets.every((b, i) => i === 0 || b.winChance < A.bets[i - 1].winChance));
  let good = true;
  for (let i = 0; i < 2000; i++) { if (sliceAtPin(wheelStop(true, A)) !== 'star') good = false; if (sliceAtPin(wheelStop(false, A)) !== 'skull') good = false; }
  ok('the wheel stops on a star for a win, a skull for a loss', good);
  ok('...and never close to a line between two slices', A.wheelWobble <= 25, String(A.wheelWobble));
}
{
  const missing = (RP.decor.rooms.altar.items || []).filter(([name]) => !RP.decor.sprites[name]).map(([n]) => n);
  ok('the wheel prop (spinning part) and the altar room decorations exist', !!RP.wheel && !!RP.wheel.parts.wheel && missing.length === 0, missing.join(','));
}
