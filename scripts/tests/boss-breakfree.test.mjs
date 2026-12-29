// Boss BREAK-FREE (user, session 59): after a stun / freeze a boss cannot be stunned or frozen again for a while.
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { noPerks, frozenItems } from './util.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = r('combat.json'), BF = rules.bossBreakFree;
const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs: loadItems(frozenItems()), statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.5 });
const [b, g] = s.spawnEnemies(['brood_mother', 'goblin'], 40);
const k = s.heroes[0];
for (const u of [b, g]) { u.hp = u.maxHp = 1e9; u.abilities = []; }
const has = (u, t) => u.statuses.some((x) => x.type === t);
const stun = (u, ms = 2000) => { const ev = []; s.applyStatus(u, { status: 'stun', durationMs: ms }, k, 'test' + Math.random(), ev); return ev; };
const step = (ms) => { for (let t = 0; t < ms; t += 50) s.update(50); };
stun(b); ok('a boss can be stunned', has(b, 'stun'));
const scaled = 2000 * (b.def.statusDurationScale ?? 1);
step(scaled + 100); ok('...the stun ends (halved on a boss)', !has(b, 'stun'));
let ev = stun(b); ok('right after: RESIST, no new stun', !has(b, 'stun') && ev.some((e) => e.type === 'immuneStatus' && e.resist));
ev = s.applyStatus(b, { status: 'freeze', durationMs: 2000 }, k, 'fz', []) || []; ok('...freeze is resisted too', !has(b, 'freeze'));
ev = stun(b); ok('"Resist" pops only once per window', !ev.some((e) => e.type === 'immuneStatus'));
step(BF.ms); stun(b); ok('after ' + BF.ms / 1000 + ' s it can be stunned again', has(b, 'stun'));
stun(g); step(1100); stun(g); ok('normal enemies are not protected', has(g, 'stun'));
const ev2 = []; s.applyStatus(b, { status: 'stun', durationMs: 500 }, b, 'grounded', ev2); ok("the boss's own stun on itself still works", has(b, 'stun'));
// A longer window after a FREEZE (`msAfter.freeze`), the normal one after a stun (on Ignatius, whose debuffs are also shorter).
{
  const T = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs: loadItems(frozenItems()), statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.5 });
  const [x] = T.spawnEnemies(['ignatius'], 120), hero = T.heroes[0], F = BF.msAfter.freeze, R = 1 - x.def.debuffResistPercent / 100;
  T.floorMs = 0; T.applyStatus(x, { status: 'freeze', durationMs: 1000 }, hero, 'a', []);
  ok('a boss: the window after a freeze is longer', F > BF.ms && x.breakFreeUntil === 1000 * x.def.statusDurationScale * R + F);
  x.statuses = []; T.floorMs = x.breakFreeUntil + 1; const at = T.floorMs; T.applyStatus(x, { status: 'stun', durationMs: 1000 }, hero, 'b', []);
  ok('...after a stun it is the normal one', x.breakFreeUntil === at + 1000 * x.def.statusDurationScale * R + BF.ms);
  x.statuses = []; const left = (t) => x.statuses.find((z) => z.type === t).total;
  T.applyStatus(x, { status: 'armorBreak', durationMs: 4000 }, hero, 'c', []); T.applyStatus(x, { status: 'poison', durationMs: 4000, damageMultiplier: 0.1 }, hero, 'd', []); T.applyStatus(x, { status: 'mark', durationMs: 4000 }, x, 'e', []);
  ok('Ignatius resists debuffs: they last shorter', left('armorBreak') === 4000 * R);
  ok('...but not damage over time, nor what he puts on himself', left('poison') === 4000 && left('mark') === 4000);
  // WHAT KILLED A HERO: a burn's death names the burn and who lit it; a plain hit names who hit.
  const ev = []; hero.hp = 1; T.applyStatus(hero, { status: 'burn', durationMs: 3000, damageMultiplier: 5, damageType: 'fire' }, x, 'forge_aura', ev);
  T.tickDots(hero, 1000, ev); const d = ev.find((e) => e.type === 'death' && e.unit === hero);
  ok('a hero that burns to death: the cause says so, and who', d && d.cause.word === r('statuses.json').burn.fell && d.cause.by === x);
  const h2 = T.heroes[1]; h2.hp = 1; h2.saved = true; const e2 = []; for (let i = 0; i < 40 && h2.alive; i++) T.strike(x, h2, e2, { multiplier: 50, moveName: 'Slag Hammer' });
  const d2 = e2.find((e) => e.type === 'death'); ok('...killed by a move: its name', d2 && d2.cause.word === 'Slag Hammer' && d2.cause.by === x);
}
