// FROSTFIRE CORE (session 74, user's design): +fire/+ice damage; the holder's Chill also Burns and its Burn also
// Chills; a freeze the holder would cause becomes a fire + ice burst with Armor Break instead.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const statusDefs = r('statuses.json');
const mk = () => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs, skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(['goblin'], 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.defense = 20; e.stats.resist = 0; e.weak = []; e.resists = []; e.def = { ...e.def, statusDurationScale: 1 }; }
  s.placeLines();
  return { s, e: es[0], k: s.heroes[0] };
};
const has = (u, t) => u.statuses.some((x) => x.type === t);
const eff = itemDefs.frostfire_core.effects;
{ const { s, k } = mk(); const f0 = k.damageBonus.fire || 0, i0 = k.damageBonus.ice || 0; s.giveItem(k.uid, 'frostfire_core');
  ok('Frostfire Core: +fire and +ice damage', (k.damageBonus.fire || 0) - f0 === eff[0].percent && (k.damageBonus.ice || 0) - i0 === eff[1].percent, `${k.damageBonus.fire} ${k.damageBonus.ice}`); }
{ const { s, e, k } = mk(); s.giveItem(k.uid, 'frostfire_core');
  s.applyStatus(e, { status: 'chill', durationMs: 3000 }, k, 't', []);
  ok('...its Chill also Burns', has(e, 'chill') && has(e, 'burn'));
  e.statuses = [];
  s.applyStatus(e, { status: 'burn', durationMs: 3000, damageMultiplier: 0.2, damageType: 'fire' }, k, 't', []);
  ok('...its Burn also Chills (one extra status, no loop)', has(e, 'burn') && s.stacks(e, 'chill') === 1 && s.stacks(e, 'burn') === 1); }
{ const { s, e } = mk(); const k2 = s.heroes[1];
  s.applyStatus(e, { status: 'chill', durationMs: 3000 }, k2, 't', []);
  ok('...without the core: Chill does not Burn', has(e, 'chill') && !has(e, 'burn')); }
{ const { s, e, k } = mk(); s.giveItem(k.uid, 'frostfire_core');
  const hp = e.hp, ev = []; s.applyStatus(e, { status: 'freeze', durationMs: 1500 }, k, 't', ev);
  const types = new Set(ev.filter((x) => x.type === 'attack').map((x) => x.damageType));
  ok('...a freeze it causes becomes a burst instead: no freeze, fire + ice damage, Armor Break', !has(e, 'freeze') && e.hp < hp && types.has('fire') && types.has('ice') && has(e, 'armorBreak') && ev.some((x) => x.itemId === 'frostfire_core'));
  const hp2 = e.hp, ev2 = []; s.applyStatus(e, { status: 'freeze', durationMs: 1500 }, k, 't', ev2);
  ok('...a second freeze right away does nothing (one burst per wait)', e.hp === hp2 && !has(e, 'freeze') && !ev2.length);
  s.floorMs += rules.frostfire.waitMs;
  e.statuses = [];
  for (let i = 0; i < statusDefs.chill.freezeAt; i++) s.applyStatus(e, { status: 'chill', durationMs: 3000 }, k, 'c', []);
  ok('...enough Chill stacks set off the burst too (not a freeze)', !has(e, 'freeze') && has(e, 'armorBreak')); }
{ const { s, e } = mk(); s.applyStatus(e, { status: 'freeze', durationMs: 1500 }, s.heroes[1], 't', []);
  ok('...without the core a freeze is a freeze', has(e, 'freeze')); }
