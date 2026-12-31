// Nerezza the Abyss Kraken, phase 1 (floor 180): waves out of her portals, her water shield, her four moves. Numbers come from the data.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => { console.log(cond ? 'PASS' : 'FAIL', name, extra); if (!cond) process.exitCode = 1; };
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } }, defs = r('enemies.json'), K = defs.kraken, W = K.waves, ARM = defs.kraken_tentacle.arm;
const mk = (tweak = {}) => {
  let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const s = new BattleState({ heroDefs: ['knight', 'archer', 'rogue'].map((id) => noPerks(r('heroes.json')).find((h) => h.id === id)), enemyDefs: { ...defs, kraken: { ...K, ...tweak } }, minionDefs: r('minions.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const [b] = s.spawnEnemies(['kraken'], 180);
  for (const h of s.heroes) { h.baseStats.health = 1e6; h.baseStats.attack = 1e-6; h.baseStats.evasion = 0; }
  s.refreshStats(); for (const h of s.heroes) h.hp = h.maxHp;
  s.placeLines();
  return { s, b, h: s.heroes };
};
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 50) ev.push(...s.update(50)); return ev; };
const only = (id, extra = {}) => ({ abilities: K.abilities.filter((a) => a.id === id).map((a) => ({ ...a, ...extra })), waves: { ...W, list: ['pearlCrab'] } });
const wipe = (s, b) => { const ev = []; for (const e of s.tideCreatures(b)) s.killUnit(e, ev); return ev; };

ok('floor 180 is hers; every creature of her waves exists', r('dungeons.json').A.bosses['180'][0] === 'kraken' && W.list.every((id) => defs[id]));
ok('every move has its wind-up and release clip', K.abilities.every((a) => K.anims[`windup_${a.id}`] && K.anims[`release_${a.id}`]));
ok('nothing holy about her or her creatures', ['kraken', 'pearlCrab', 'spitSeahorse', 'kraken_tentacle'].every((id) => !JSON.stringify([defs[id].damageType, defs[id].weak, defs[id].resists]).includes('holy')));
{
  const { s, b, h } = mk({ abilities: [], waves: { ...W, maxAlive: 999 } }), hp = b.hp;
  ok('she starts behind her water: nobody can aim at her', b.tideShield && s.untargetable(b) && !s.targetableEnemies().includes(b) && !s.setFocus(b.uid));
  const ev = run(s, W.ms - 100), came = ev.filter((e) => e.type === 'enemySpawn' && e.portal), pairs = Math.floor((W.ms - 100 - W.firstMs) / W.everyMs) + 1;
  ok('creatures come all through the wave, a pair at a time', Math.abs(came.length - pairs * 2) <= 2, `${came.length} came`);
  ok('...one left, one right, in the order of the list', came.every((e, i) => e.portal === W.portals[i % 2] && e.unit.def.name === defs[W.list[i % W.list.length]].name));
  ok('...and the portals are still up', !ev.some((e) => e.type === 'portalsDown'));
  const ev2 = run(s, 5000);
  ok('after the wave the portals go down and nobody new comes', ev2.filter((e) => e.type === 'portalsDown').length === 1 && !ev2.some((e) => e.portal));
  s.strike(h[1], b, [], { multiplier: 1e12 }); s.dealDamage(b, 1e6); s.applyStatus(b, { status: 'stun', durationMs: 5000 }, h[0], 'x', []); s.addDotStack(b, { type: 'poison', remaining: 5000, total: 5000, stats: {}, sourceUid: h[0].uid });
  ok('the shield stays while one creature lives: no hit, no status', b.tideShield && b.hp === hp && !b.statuses.length);
  wipe(s, b);
  const ev3 = run(s, 100);
  ok('the last one falls: the shield is down', ev3.some((e) => e.type === 'tideOpen') && !b.tideShield && s.targetableEnemies().includes(b));
  s.strike(h[1], b, [], { fixedAmount: 100 });
  ok('...and she can be hurt', b.hp === hp - 100);
  s.applyStatus(b, { status: 'burn', durationMs: 60000, damageMultiplier: 0.1 }, h[0], 'x', []); s.setFocus(b.uid);
  const ev4 = run(s, W.openMs);
  ok('then the next wave: shield up, washed clean, nobody aims at her any more', ev4.some((e) => e.type === 'portalsUp' && e.wave === 2) && b.tideShield && !b.statuses.some((x) => x.type === 'burn') && s.focusUid !== b.uid);
}
{
  const { s, b } = mk({ abilities: [] }); let most = 0;
  for (let t = 0; t < W.ms; t += 50) { s.update(50); most = Math.max(most, s.tideCreatures(b).length); }
  ok('never more than maxAlive (+ the other half of a pair) at once', most <= W.maxAlive + 1 && most >= W.maxAlive, most);
}
{
  const { s, b, h } = mk(only('tentacle_slam')); for (const u of h) u.timer = -1e9;
  const a = K.abilities.find((x) => x.id === 'tentacle_slam'); let ev = run(s, a.firstMs + a.castMs + a.arms.warnMs + 150);
  const warn = ev.find((e) => e.type === 'armWarn'), arm = s.enemies.find((e) => e.def.arm);
  ok('Tentacle Slam: bubbles beside a hero, then the arm comes up there', warn && arm && Math.hypot(arm.x - warn.target.x, arm.y - warn.target.y) < ARM.radius);
  const t = warn.target, hp = t.hp; t.x = arm.x + 20; t.y = arm.y + 20;
  ev = run(s, ARM.riseMs + ARM.holdMs + ARM.hitMs + 100);
  const hit = ev.find((e) => e.type === 'attack' && e.target === t && e.attacker === b);
  ok('...it slams: a capped hit and a stun', hit && hit.result.amount <= (t.maxHp * ARM.capPercent) / 100 && s.has(t, 'stun') && t.hp < hp);
  run(s, ARM.slamMs);
  ok('...and sinks away', !arm.alive);
}
{
  const { s } = mk(only('tentacle_slam')), a = K.abilities.find((x) => x.id === 'tentacle_slam'); run(s, a.firstMs + a.castMs + a.arms.warnMs + 200);
  s.killUnit(s.enemies.find((e) => e.def.arm), []);
  ok('broken in time: no slam', !run(s, 3500).some((e) => e.type === 'armLand'));
}
{
  const { s, b, h } = mk(only('queens_order', { firstMs: 9000 })), O = K.abilities.find((x) => x.id === 'queens_order');
  run(s, 9000 + O.castMs + 150);
  const m = s.queenMark, list = s.tideCreatures(b);
  ok("Queen's Order: every creature goes for that hero", m && list.length > 3 && list.every((e) => s.pickTarget(e) === m.hero));
  const other = h.find((x) => x !== m.hero); s.applyStatus(list[0], { status: 'taunt', durationMs: 3000 }, other, 'x', []);
  ok('...a taunt still pulls one off', s.pickTarget(list[0]) === other);
  run(s, O.order.ms); ok('...and it ends', !s.queenMark);
}
{
  const { s, b, h } = mk({ ...only('whirlpool'), waves: { ...W, firstMs: 1e9 } }), P = K.abilities.find((x) => x.id === 'whirlpool');
  run(s, P.firstMs + P.castMs + 100);
  const p = b.pool, far = () => Math.max(...h.map((x) => Math.hypot(x.x - p.x, x.y - p.y))), was = far(), hp = h.map((x) => x.hp);
  const ev = run(s, P.pool.warnMs + P.pool.ms + 100);
  ok('Whirlpool: drags the squad together, hurts who is in it, then closes', was - far() > 40 && h.some((x, i) => x.hp < hp[i]) && ev.some((e) => e.type === 'percentHit') && !b.pool);
  ok('...one a wave', P.everyMs >= W.ms && P.firstMs < W.ms);
}
{
  const { s, b, h } = mk({ ...only('sea_lances'), waves: { ...W, firstMs: 1e9, ms: 1000 } }), L = K.abilities.find((x) => x.id === 'sea_lances');
  const ev = run(s, 1100 + L.firstMs + L.castMs + L.lances.flyMs + 200), hits = ev.filter((e) => e.type === 'attack' && e.attacker === b && !e.basic);
  ok('Sea Lances: only while the shield is down, on two heroes, capped, chilled', !b.tideShield && hits.length === L.count && hits.every((e) => e.result.amount <= (e.target.maxHp * L.lances.capPercent) / 100 && s.has(e.target, 'chill')));
  ok('her normal hits are capped too', run(s, 6000).filter((e) => e.type === 'attack' && e.attacker === b && e.basic).every((e) => e.result.amount <= (e.target.maxHp * K.hitCapPercent) / 100));
}
{
  const { s, b } = mk(); run(s, 12000); b.tideShield = false; b.hp = 0; const ev = []; s.killUnit(b, ev);
  ok('she falls: all her creatures go with her', s.allEnemiesDead() && ev.some((e) => e.type === 'portalsDown' && e.over) && !s.queenMark);
}
