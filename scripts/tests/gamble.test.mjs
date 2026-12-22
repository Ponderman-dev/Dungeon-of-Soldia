// GAMBLE ALTAR (session 77): one bet, a flip shown as 50/50 (really a bit better); a loss costs EVERY living hero a share of max health (never kills);
// the wheel stops on gold for a win and red for a loss. Rules: src/systems/gamble.js + BattleState.betLoss.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { betFor, flipWins, wheelStop, colourAtPin } from '../../src/systems/gamble.js';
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
  let wins = 0; const n = 20000;
  for (let i = 0; i < n; i++) if (flipWins(A)) wins++;
  ok('the flip wins about winChance of the time', Math.abs(wins / n - A.winChance) < 0.02, (wins / n).toFixed(3));
  ok('the hidden chance is never worse than the one shown', A.shownChance > 0 && A.winChance >= A.shownChance && A.winChance < 1, `${A.shownChance} shown, ${A.winChance} real`);
  let good = true;
  for (let i = 0; i < 2000; i++) { if (colourAtPin(wheelStop(true, A)) !== 'gold') good = false; if (colourAtPin(wheelStop(false, A)) !== 'red') good = false; }
  ok('the wheel stops on gold for a win, red for a loss', good);
}
{
  const missing = (RP.decor.rooms.altar.items || []).filter(([name]) => !RP.decor.sprites[name]).map(([n]) => n);
  ok('the wheel prop (spinning part) and the altar room decorations exist', !!RP.wheel && !!RP.wheel.parts.wheel && missing.length === 0, missing.join(','));
}
