// GRAVE FROST (session 74, user's pick): ice hits add a dark hit; frozen enemies take more damage from everything;
// an enemy that dies frozen leaves a cold patch that chills nearby enemies once a second.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const mk = (n = 3) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.resist = 0; e.stats.defense = 0; e.weak = []; e.resists = []; e.stats.evasion = 0; e.def = { ...e.def, statusDurationScale: 1 }; }
  for (const u of s.heroes) { u.baseStats.crit = 0; } s.refreshStats();
  s.placeLines();
  return { s, es, k: s.heroes[0] };
};
const taken = rules && frozenItems().grave_frost.effects.find((x) => x.special === 'graveFrostTaken').percent;
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'grave_frost');
  const ev = []; s.strike(k, es[0], ev, { damageType: 'ice' });
  ok('Grave Frost: an ice hit adds a dark hit', ev.some((x) => x.type === 'attack' && x.damageType === 'dark'));
  const ev2 = []; s.strike(k, es[0], ev2, { damageType: 'fire' });
  ok('...a fire hit does not', !ev2.some((x) => x.type === 'attack' && x.damageType === 'dark')); }
{ const { s, es, k } = mk(); const h = s.heroes[1];
  const plain = es[1].hp - (s.strike(h, es[1], [], { damageType: 'melee' }), es[1].hp);
  s.giveItem(k.uid, 'grave_frost');
  s.applyStatus(es[0], { status: 'freeze', durationMs: 1500 }, h, 't', []);
  const before = es[0].hp; s.strike(h, es[0], [], { damageType: 'melee' }); const frozen = before - es[0].hp;
  ok(`...a frozen enemy takes +${taken}% from everything (another hero's hit too)`, Math.abs(frozen / plain - (1 + taken / 100)) < 0.03, `${plain} ${frozen}`);
  es[0].statuses = []; s.applyStatus(es[0], { status: 'chill', durationMs: 5000 }, h, 't', []); s.applyStatus(es[0], { status: 'chill', durationMs: 5000 }, h, 't2', []);
  const b2 = es[0].hp; s.strike(h, es[0], [], { damageType: 'melee' }); const chilled = b2 - es[0].hp;
  ok(`...a CHILLED enemy takes +${taken}% too (once, not per Chill stack)`, Math.abs(chilled / plain - (1 + taken / 100)) < 0.03, `${plain} ${chilled}`); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'grave_frost');
  [[100, 100], [130, 100], [380, 400]].forEach(([x, y], i) => { es[i].x = x; es[i].y = y; });
  s.applyStatus(es[0], { status: 'freeze', durationMs: 1500 }, k, 't', []);
  es[0].hp = 1; const ev = []; s.strike(k, es[0], ev, { damageType: 'melee', multiplier: 5 });
  ok('...an enemy that dies frozen leaves a cold patch', !es[0].alive && s.coldPatches.length === 1 && ev.some((x) => x.itemId === 'grave_frost'));
  const ev2 = []; s.tickColdPatches(1000, ev2);
  ok('...it chills enemies near it, not far ones', es[1].statuses.some((x) => x.type === 'chill') && !es[2].statuses.some((x) => x.type === 'chill'));
  s.tickColdPatches(rules.graveFrost.patchMs, []);
  ok('...and melts after its time', s.coldPatches.length === 0); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'grave_frost'); [[100, 100], [130, 100]].forEach(([x, y], i) => { es[i].x = x; es[i].y = y; });
  s.applyStatus(es[0], { status: 'freeze', durationMs: 1500 }, k, 't', []); es[0].hp = 1; s.strike(k, es[0], [], { damageType: 'melee', multiplier: 5 });
  const ev = []; s.tickColdPatches(1000, ev);
  ok(`...the pool deals ${rules.graveFrost.poolDamage}% dark every second to enemies in it`, ev.some((x) => x.type === 'attack' && x.target === es[1] && x.damageType === 'dark')); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'grave_frost'); es[0].hp = 1; s.strike(k, es[0], [], { damageType: 'melee', multiplier: 5 });
  ok('...a kill that was not frozen or chilled leaves no patch', s.coldPatches.length === 0); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'grave_frost'); s.applyStatus(es[0], { status: 'chill', durationMs: 5000 }, k, 't', []);
  es[0].hp = 1; s.strike(k, es[0], [], { damageType: 'melee', multiplier: 5 });
  ok('...an enemy that dies CHILLED leaves a cold patch too', !es[0].alive && s.coldPatches.length === 1); }
