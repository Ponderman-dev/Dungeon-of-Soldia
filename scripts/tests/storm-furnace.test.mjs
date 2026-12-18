// STORM FURNACE (session 74, user's pick 'plasma jump'): electric hits add a fire hit + Burn; when a burning enemy
// dies, the holder's burn jumps to the nearest enemies (stormFurnaceJumps).
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const mk = (n = 4) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.resist = 0; e.weak = []; e.resists = []; e.stats.evasion = 0; }
  s.placeLines();
  return { s, es, k: s.heroes[0] };
};
const burning = (e) => e.statuses.some((x) => x.type === 'burn');
const jumps = itemDefs.storm_furnace.effects.find((x) => x.special === 'stormFurnaceJumps').percent;
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'storm_furnace');
  const ev = []; s.strike(k, es[0], ev, { damageType: 'electric' });
  const types = ev.filter((x) => x.type === 'attack' && x.target === es[0]).map((x) => x.damageType);
  ok('Storm Furnace: an electric hit adds a fire hit and a Burn', types.includes('fire') && burning(es[0]), types.join());
  const ev2 = []; s.strike(k, es[1], ev2, { damageType: 'melee' });
  ok('...a non-electric hit adds nothing', !burning(es[1]) && !ev2.some((x) => x.type === 'attack' && x.damageType === 'fire')); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'storm_furnace');
  [[100, 100], [120, 100], [140, 100], [380, 400]].forEach(([x, y], i) => { es[i].x = x; es[i].y = y; });
  s.strike(k, es[0], [], { damageType: 'electric' });
  es[0].hp = 1; const ev = []; s.strike(k, es[0], ev, { damageType: 'melee', multiplier: 5 });
  ok(`...a burning enemy dies: the burn jumps to the ${jumps} nearest enemies`, !es[0].alive && burning(es[1]) && burning(es[2]) && !burning(es[3]) && ev.some((x) => x.itemId === 'storm_furnace')); }
{ const { s, es, k } = mk(); const h2 = s.heroes[1];
  s.applyStatus(es[0], { status: 'burn', durationMs: 3000, damageMultiplier: 0.2, damageType: 'fire' }, h2, 't', []);
  es[0].hp = 1; s.strike(h2, es[0], [], { damageType: 'melee', multiplier: 5 });
  ok('...without the furnace a burn does not jump', !es[0].alive && !es.slice(1).some(burning)); }
