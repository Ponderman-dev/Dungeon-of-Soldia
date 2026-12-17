// DARK SPIRIT (session 74 rework, user's design): the item summons a ranged greater minion (minions.json dark_spirit).
// Physical hits barely hurt it, magic hurts it more; each attack also throws orbs at 1-2 more enemies; every few seconds
// it blesses a random number of heroes (at least one) with extra dark damage on their hits; it is back 1 floor after dying.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const D = r('minions.json').dark_spirit;
const itemDefs = loadItems({ spirit: { name: 'Dark Spirit', rarity: 'legendary', type: 'minion', scope: 'self', effects: [{ greaterMinion: 'dark_spirit' }] } });
const mk = (n = 3) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 1e6; u.stats.evasion = 0; }
  s.placeLines();
  return { s, es, k: s.heroes[0] };
};
const spirit = (s) => s.minions.find((m) => m.def.id === 'dark_spirit' || m.id === 'dark_spirit');

{ const { s, k } = mk(); s.giveItem(k.uid, 'spirit'); s.startFloor();
  const m = spirit(s);
  ok('the item summons one Dark Spirit, a ranged (back) greater minion', !!m && m.greater && s.backMinion(m));
  ok('it takes less from physical and more from magic (resists / weak lists)', D.resists.includes('melee') && D.resists.includes('ranged') && ['fire', 'ice', 'electric', 'dark'].every((t) => D.weak.includes(t))); }

{ // Volley: one attack = its target + extraMin..extraMax other enemies, dark damage, after the orb flies.
  const { s, es, k } = mk(4); s.giveItem(k.uid, 'spirit'); s.startFloor();
  const m = spirit(s);
  for (const rv of [0, 0.99]) {
    s.rng = () => rv;
    const before = es.map((e) => e.hp);
    const ev = []; s.spiritVolley(m, es[0], ev);
    const orbs = ev.filter((e) => e.type === 'projectile' && e.kind === 'spiritfire');
    const ev2 = []; s.tickDelays(5000, ev2);
    const hurt = es.filter((e, i) => e !== es[0] && e.hp < before[i]).length;
    const want = rv === 0 ? D.volley.extraMin : D.volley.extraMax;
    ok(`volley (${rv === 0 ? 'low' : 'high'} roll): ${want} extra orbs, each hits a different other enemy`, orbs.length === want && hurt === want && !orbs.some((o) => o.to === es[0]), `${orbs.length} ${hurt}`);
  } }

{ // Blessing: at least one hero, a random number, rider = extra dark on the hit.
  const { s, k } = mk(); s.giveItem(k.uid, 'spirit'); s.startFloor();
  const m = spirit(s);
  s.rng = () => 0.99; // every roll fails -> still one hero
  let ev = []; s.tickBlessing(m, D.blessing.everyMs, ev);
  const blessed = () => s.heroes.filter((h) => h.statuses.some((st) => st.type === 'darkBlessing'));
  ok('blessing: even when every roll fails, one hero is blessed', blessed().length === 1);
  s.heroes.forEach((h) => { h.statuses = []; });
  s.rng = () => 0; ev = []; s.tickBlessing(m, D.blessing.everyMs, ev);
  ok('blessing: when every roll passes, the whole squad is blessed', blessed().length === 3);
  const h = blessed()[0];
  const rd = s.riders(h).find((x) => x.damageType === 'dark');
  ok('a blessed hero\'s hits carry extra dark (a rider)', rd && rd.multiplier === D.blessing.rider);
  m.blessTimer = -1e9; // no new blessing while we wait
  for (let t = 0; t < D.blessing.durationMs + 100; t += 50) s.update(50);
  ok('...and it ends after its duration', !h.statuses.some((st) => st.type === 'darkBlessing') && !s.riders(h).some((x) => x.damageType === 'dark' && x.multiplier === D.blessing.rider)); }

{ // Comes back after revivalFloors (1) cleared floor.
  const { s, k } = mk(); s.giveItem(k.uid, 'spirit'); s.startFloor();
  const m = spirit(s); s.minionDied(m, []);
  s.startFloor();
  ok('a dead spirit is not back at the next fight start before a floor is cleared', !spirit(s));
  s.endFloor(); s.startFloor();
  ok(`it is back after ${D.revivalFloors} cleared floor`, !!spirit(s)); }
