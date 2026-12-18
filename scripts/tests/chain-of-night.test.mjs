// CHAIN OF NIGHT (session 74, user's pick): every Nth electric or dark hit sends a black lightning chain through
// several enemies (dark damage + Weaken).
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const fx = Object.fromEntries(itemDefs.chain_of_night.effects.map((e) => [e.special, e.percent]));
const mk = (n = 6) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.resist = 0; e.weak = []; e.resists = []; e.stats.evasion = 0; }
  s.placeLines();
  return { s, es, k: s.heroes[0] };
};
const weak = (e) => e.statuses.some((x) => x.type === 'weaken');
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'chain_of_night');
  let ev = [];
  for (let i = 1; i < fx.chainOfNightEvery; i++) s.strike(k, es[0], ev, { damageType: i % 2 ? 'electric' : 'dark' });
  ok(`Chain of Night: nothing before the ${fx.chainOfNightEvery}th electric/dark hit`, !ev.some((x) => x.itemId === 'chain_of_night'));
  s.strike(k, es[0], [], { damageType: 'melee' });
  ok('...a melee hit does not count', !es.some(weak));
  ev = []; s.strike(k, es[0], ev, { damageType: 'electric' });
  const hit = es.filter(weak);
  ok(`...the ${fx.chainOfNightEvery}th one chains through ${fx.chainOfNightTargets} enemies (dark + Weaken)`, ev.some((x) => x.itemId === 'chain_of_night') && hit.length === fx.chainOfNightTargets && hit.includes(es[0]) && ev.filter((x) => x.type === 'attack' && x.damageType === 'dark').length === fx.chainOfNightTargets, `${hit.length}`);
  ok('...and the count starts over', k.nightCount === 0); }
