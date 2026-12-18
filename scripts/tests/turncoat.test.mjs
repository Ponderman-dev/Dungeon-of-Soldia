// TURNCOAT CHARM (session 74, user's design): +damage while healthy; below turnBelow% health, +defense instead.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const fx = Object.fromEntries(itemDefs.turncoat_charm.effects.map((e) => [e.special, e.percent]));
const mk = () => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(['goblin'], 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.evasion = 0; e.stats.crit = 0; e.stats.attack = 50; }
  for (const u of s.heroes) { u.baseStats.crit = 0; u.baseStats.evasion = 0; } s.refreshStats();
  s.placeLines();
  return { s, e: es[0], k: s.heroes[0] };
};
const hit = (s, a, t) => { const b = t.hp; s.strike(a, t, [], { damageType: 'melee' }); const d = b - t.hp; t.hp = b; return d; };
{ const { s, e, k } = mk(); const plain = hit(s, k, e); s.giveItem(k.uid, 'turncoat_charm'); k.hp = k.maxHp;
  const up = hit(s, k, e);
  ok(`Turncoat Charm: +${fx.turnDamage}% damage while healthy`, Math.abs(up / plain - (1 + fx.turnDamage / 100)) < 0.03, `${plain} ${up}`);
  k.hp = k.maxHp * (fx.turnBelow - 5) / 100;
  ok('...below ' + fx.turnBelow + '% health the damage bonus is gone', Math.abs(hit(s, k, e) / plain - 1) < 0.03); }
// Each measure in a fresh fight (a goblin's hits change from one to the next).
const taken = (pct, on) => { const { s, e, k } = mk(); s.giveItem(k.uid, 'turncoat_charm'); if (!on) k.specials.turnDefense = 0; k.hp = k.maxHp * pct; const b = k.hp; s.strike(e, k, [], { damageType: 'melee' }); return b - k.hp; };
{ const plain = taken(0.3, false), low = taken(0.3, true), high = taken(1, true), plainHigh = taken(1, false);
  ok('...and below it the holder takes less (more defense)', low < plain, `${plain} ${low}`);
  ok('...while healthy no extra defense', high === plainHigh, `${plainHigh} ${high}`); }
