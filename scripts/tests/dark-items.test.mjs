// Dark items: Eclipse Idol stores the holder's dark damage, then a BLACK HOLE pulls the biggest enemy group in and bursts (session 74).
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const mk = (enemyIds = ['goblin'], rng = () => 0.99) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(enemyIds, 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.defense = 0; e.stats.resist = 0; e.weak = []; e.resists = []; e.flying = false; e.def = { ...e.def, statusDurationScale: 1 }; }
  s.placeLines();
  for (const u of s.heroes) { u.baseStats.attack = 1000; u.baseStats.crit = 0; u.baseStats.evasion = 0; u.baseStats.health = 1e6; }
  s.refreshStats();
  for (const u of s.heroes) u.hp = u.maxHp;
  return { s, es, k: s.heroes[0], h: s.heroes };
};
const give = (s, u, id, n = 1) => { for (let i = 0; i < n; i++) s.giveItem(u.uid, id); };
const dmg = (s, a, t, opts = {}) => s.strike(a, t, [], opts).amount;
const near = (v, t, tol = 0.04) => Math.abs(v / t - 1) < tol;

const fx = Object.fromEntries(itemDefs.eclipse_idol.effects.map((e) => [e.special, e.percent]));
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 50) s.tickBlackHoles(50, ev); return ev; };
// Charging: dark hits fill it, other hits do not; at eclipseCharge% of attack a hole opens on the biggest group
{ const { s, es, k } = mk(['goblin', 'goblin', 'goblin', 'goblin']); give(s, k, 'eclipse_idol');
  s.strike(k, es[0], [], { damageType: 'fire', multiplier: 5 }); ok('Eclipse Idol: a fire hit stores nothing', !k.voidStore);
  // Spread them: 3 enemies in a group on the left, 1 alone far right.
  [[60, 300], [80, 310], [100, 295], [330, 300]].forEach(([x, y], i) => { es[i].x = x; es[i].y = y; });
  const ev = []; for (let i = 0; i < 30 && !s.blackHoles.length; i++) s.strike(k, es[0], ev, { damageType: 'dark', multiplier: fx.eclipseCharge / 100 }); // one hit fills at most eclipseHitCap (session 75)
  ok('...when full a black hole opens (proc) and the store empties', ev.some((e) => e.type === 'proc' && e.itemId === 'eclipse_idol') && k.voidStore === 0 && s.blackHoles.length === 1);
  const b = s.blackHoles[0];
  ok('...on the biggest enemy group', Math.abs(b.x - 80) <= 20, `${b.x}`);
  const hp = es.map((e) => e.hp), far = Math.hypot(es[0].x - b.x, es[0].y - b.y) || 1, alone = es[3].x;
  run(s, fx.eclipsePullMs / 2);
  ok('...it pulls enemies in reach towards it, and nobody is hurt yet', es.every((e, i) => e.hp === hp[i]) && (Math.hypot(es[0].x - b.x, es[0].y - b.y) < far || far < 5));
  ok('...an enemy out of reach is not pulled', es[3].x === alone);
  const ev2 = run(s, fx.eclipsePullMs);
  const hurt = es.filter((e, i) => e.hp < hp[i]);
  ok('...then it bursts: the group is hurt, the far enemy is not', hurt.length === 3 && es[3].hp === hp[3], `${hurt.length}`);
  const loss = hp[1] - es[1].hp;
  ok(`...for ${fx.eclipse}% of attack as dark`, near(loss, k.stats.attack * fx.eclipse / 100, 0.1), `${loss}`);
  ok('...the burst never refills the idol, and the hole is gone', !k.voidStore && s.blackHoles.length === 0 && ev2.some((e) => e.type === 'blackHoleBurst')); }
// One hole per holder: a full gauge waits while a hole is open
{ const { s, es, k } = mk(['goblin', 'goblin']); give(s, k, 'eclipse_idol');
  for (let i = 0; i < 30; i++) s.strike(k, es[0], [], { damageType: 'dark', multiplier: fx.eclipseCharge / 100 }); // enough to fill it twice over
  ok('...one black hole at a time per holder', s.blackHoles.length === 1); }
// Poison is its own type now (not dark, user): its ticks do NOT fill it
{ const { s, es, k } = mk(['goblin']); give(s, k, 'eclipse_idol');
  s.applyStatus(es[0], { status: 'poison', durationMs: 5000, damageMultiplier: 0.5 }, k, 'p', []); s.tickDots(es[0], 1000, []);
  ok('...Poison ticks are not dark: nothing stored', !k.voidStore, `${k.voidStore}`); }
// Without the idol nothing is stored
{ const { s, es, k } = mk(['goblin']); s.strike(k, es[0], [], { damageType: 'dark', multiplier: 50 }); ok('...no idol: nothing happens', !k.voidStore && s.blackHoles.length === 0); }
