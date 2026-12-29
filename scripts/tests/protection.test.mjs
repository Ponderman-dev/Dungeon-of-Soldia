// The 2026-12-29 rework against sudden hero deaths: hit limit, guard, hero growth for everyone, enemy defense growth,
// softer deep attack growth, more enemies later, boss floors unchanged. Numbers come from the data.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { floorBudget } from '../../src/systems/dungeon.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const base = r('combat.json'), defs = r('enemies.json'), D = r('dungeons.json').A.director;
const mk = (ids, floor = 50, rules = { ...base, deathSave: null }) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: defs, minionDefs: r('minions.json'), itemDefs: {}, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(ids, floor);
  return { s, es, h: s.heroes };
};
const L = base.heroHitLimit, G = base.heroGuard, S = base.floorScaling;
const big = (u) => { u.stats.attack = 1e6; return u; }; // a hit far bigger than any health bar

// HIT LIMIT
{ const { s, es, h } = mk(['goblin']); const cap = Math.ceil((h[0].maxHp * L.percent) / 100);
  s.strike(big(es[0]), h[0], []);
  ok('hit limit: a normal enemy takes at most the limit in one hit', h[0].alive && h[0].maxHp - h[0].hp === cap, `${h[0].maxHp - h[0].hp} of ${h[0].maxHp}`);
  const ev = []; h[1].hp = h[1].maxHp; s.strike(es[0], h[1], ev);
  ok('...and the number shown is what landed', ev.find((e) => e.type === 'attack').result.amount === Math.ceil((h[1].maxHp * L.percent) / 100) && h[1].maxHp - h[1].hp === Math.ceil((h[1].maxHp * L.percent) / 100)); }
{ const { s, es, h } = mk(['goblin']); s.makeElite(es[0]); s.strike(big(es[0]), h[0], []);
  ok('hit limit: an elite still hits in full', es[0].elite && !h[0].alive); }
{ const { s, es, h } = mk(['grukk'], 20); s.strike(big(es[0]), h[0], []);
  ok('hit limit: a boss still hits in full', !h[0].alive); }
{ const { s, es, h } = mk(['grukk', 'goblin'], 20); s.strike(big(es[1]), h[0], []);
  ok('hit limit: not on a boss floor (its helpers hit in full too)', s.bossFloor && !h[0].alive); }
{ const { s, es } = mk(['goblin']); const m = s.heroes[0]; const before = es[0].hp; s.heroes[0].stats.attack = 1e6; s.strike(m, es[0], []);
  ok('hit limit: heroes hit enemies in full', es[0].hp === 0 && before > 0); }
{ const { s, es, h } = mk(['goblin'], 50, { ...base, deathSave: null, heroHitLimit: null }); s.strike(big(es[0]), h[0], []);
  ok('no rule, no limit', !h[0].alive); }

// GUARD
{ const { s, es, h } = mk(['goblin']); const hero = h[0], ev = [];
  const lose = Math.ceil((hero.maxHp * G.losePercent) / 100);
  s.dealDamage(hero, lose - 1, ev);
  ok('guard: not below the loss', !s.onGuard(hero) && !ev.some((e) => e.type === 'guard'));
  s.dealDamage(hero, 1, ev);
  ok('guard: losing enough at once puts the hero on guard', s.onGuard(hero) && ev.filter((e) => e.type === 'guard').length === 1);
  const hp = hero.hp, d = s.dealDamage(hero, 20, ev), cut = 20 - Math.ceil(20 * (1 - G.cutPercent / 100));
  ok('...damage is cut while it lasts', hp - hero.hp === 20 - cut && d.guarded === cut, `${hp - hero.hp}`);
  hero.hp = hero.maxHp; const ev2 = []; es[0].stats.attack = 40; s.strike(es[0], hero, ev2); const res = ev2.find((e) => e.type === 'attack').result;
  ok('...and a hit shows what landed', hero.maxHp - hero.hp === res.amount && res.amount > 0, `${res.amount}`);
  s.floorMs += G.durationMs + 1;
  ok('...it ends', !s.onGuard(hero));
  hero.hp = hero.maxHp; const ev3 = []; s.dealDamage(hero, lose, ev3);
  ok('...and cannot come back during the rest', !s.onGuard(hero) && !ev3.length);
  s.floorMs += G.restMs + G.windowMs + 1; hero.hp = hero.maxHp; s.dealDamage(hero, lose, ev3);
  ok('...but does after it', s.onGuard(hero)); }
{ const { s, h } = mk(['goblin']); const hero = h[0], part = Math.ceil((hero.maxHp * G.losePercent) / 200);
  s.dealDamage(hero, part, []); s.floorMs += G.windowMs + 1; s.dealDamage(hero, part, []);
  ok('guard: slow losses do not count', !s.onGuard(hero)); }
{ const { s, h } = mk(['grukk'], 20); s.dealDamage(h[0], h[0].maxHp - 1, []);
  ok('guard: not on a boss floor', !s.onGuard(h[0])); }
{ const { s, h } = mk(['goblin']); s.dealDamage(h[0], h[0].maxHp - 1, []); s.spawnEnemies(['goblin'], 51);
  ok('guard: a new floor starts fresh', !s.onGuard(h[0])); }

// HERO GROWTH for everyone
{ const { s, h } = mk(['goblin']); const plain = mk(['goblin'], 50, { ...base, heroGrowth: null });
  const up = 1 + base.heroDefense.percent / 100, lv = 11;
  for (const x of [...h, ...plain.h]) x.level = lv;
  s.refreshStats(); plain.s.refreshStats();
  const d = (k) => h[1].stats[k] - plain.h[1].stats[k];
  ok('hero growth: defense, resist and attack speed per level for every hero', Math.abs(d('defense') - base.heroGrowth.defense * (lv - 1) * up) < 1e-6 && Math.abs(d('resist') - base.heroGrowth.resist * (lv - 1) * up) < 1e-6 && Math.abs(d('attackEfficiency') - base.heroGrowth.attackEfficiency * (lv - 1)) < 1e-6, `${d('defense')} ${d('attackEfficiency')}`);
  ok('...nothing at level 1', (() => { const a = mk(['goblin']), b = mk(['goblin'], 50, { ...base, heroGrowth: null }); return a.h[0].stats.defense === b.h[0].stats.defense; })()); }

// ENEMIES
{ const at = (id, f) => mk([id], f).es[0], steps = (f) => Math.floor((f - 1) / S.defenseStepFloors);
  const g = defs.goblin.stats.defense || 0;
  ok('enemy defense: grows per step', at('goblin', 31).stats.defense === Math.min(S.defenseCap, g + Math.min(S.defenseMax, steps(31) * S.defensePerStep)) && at('goblin', 1).stats.defense === g, `${at('goblin', 31).stats.defense}`);
  ok('...resist too', at('goblin', 31).stats.resist === (defs.goblin.stats.resist || 0) + Math.min(S.defenseMax, steps(31) * S.defensePerStep));
  ok('...never above the cap in total', at('goblin', 400).stats.defense <= S.defenseCap && at('goblin', 400).stats.defense <= g + S.defenseMax);
  const armoured = Object.entries(defs).find(([, d]) => d && d.stats && !d.boss && !d.object && d.stats.defense > S.defenseCap);
  ok('...an enemy already above the cap gains nothing', !armoured || at(armoured[0], 100).stats.defense === armoured[1].stats.defense, armoured && armoured[0]);
  const deep = S.snowballFromFloor + 30, a = at('goblin', deep), b = mk(['goblin'], deep, { ...base, floorScaling: { ...S, snowballFromFloor: 0 } }).es[0];
  ok('deep floors: attack grows slower than health', a.stats.attack / b.stats.attack < a.maxHp / b.maxHp && S.snowballAttackPercentPerFloor < S.snowballPercentPerFloor); }
{ const B = S.boss, old = { ...S, ...B, boss: undefined };
  const now = mk(['morthul'], 100).es[0], was = mk(['morthul'], 100, { ...base, floorScaling: old }).es[0];
  ok('boss floors: the boss keeps the old growth', now.maxHp === was.maxHp && now.stats.attack === was.stats.attack && now.stats.defense === was.stats.defense && now.stats.attackEfficiency === was.stats.attackEfficiency, `${now.maxHp} ${was.maxHp}`);
  const { s } = mk(['morthul'], 100), help = s.makeUnit(s.enemyDefs.risen_skeleton, 'enemy', 100), plain = mk(['goblin'], 100).s.makeUnit(defs.risen_skeleton, 'enemy', 100);
  ok('...and so does what it calls', help.stats.defense === (defs.risen_skeleton.stats.defense || 0) && plain.stats.defense > help.stats.defense); }
{ const B = D.budget;
  ok('more enemies later: the budget grows faster from lateFrom', floorBudget(D, B.lateFrom) === B.base + B.perFloor * (B.lateFrom - B.startFloor) && Math.abs(floorBudget(D, B.lateFrom + 10) - floorBudget(D, B.lateFrom) - 10 * B.latePerFloor) < 1e-9 && B.latePerFloor > B.perFloor); }
