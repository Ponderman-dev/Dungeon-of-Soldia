// Heal items of 2026-12-17 (user): Campfire Kit, Field Rations, Soothing Bonfire, and the Emergency Buckler rework
// (more block while its holder is low). Numbers are read from the frozen item copy.
import fs from 'fs';
import { noPerks, frozenItems, noChillHit } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { computeDamage } from '../../src/systems/combat.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems());
const val = (id, key) => itemDefs[id].effects.find((x) => x.special === key);
const rules = r('combat.json');
const mk = (ids = ['goblin']) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: noChillHit(r('statuses.json')), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(ids, 1);
  for (const e of es) { e.hp = e.maxHp = 1e7; e.stats.defense = 0; e.stats.resist = 0; e.stats.evasion = 0; e.stats.attack = 0; e.weak = []; e.resists = []; e.flying = false; e.def = { ...e.def, xp: 0 }; } // no XP: a level-up would change max health
  s.placeLines();
  for (const u of s.heroes) { u.baseStats.attack = 100; u.baseStats.crit = 0; }
  s.refreshStats();
  return { s, es, e: es[0], k: s.heroes[0], h: s.heroes };
};
const give = (s, u, id, n = 1) => { for (let i = 0; i < n; i++) s.giveItem(u.uid, id); s.refreshStats(); };
const hurt = (s, share = 0.5) => { for (const h of s.heroes) h.hp = Math.round(h.maxHp * share); };
const kill = (s, k, e) => { e.hp = 1; const ev = []; s.strike(k, e, ev, {}); return ev; };

// Campfire Kit: the WHOLE squad's floor heal grows, first copy then perExtra; a dead holder gives nothing.
{ const c = val('campfire_kit', 'campfire'), base = rules.winHealPercent;
  const gain = (n, dead = false) => { const { s, k, h } = mk(); if (n) give(s, k, 'campfire_kit', n); hurt(s, 0.2); if (dead) k.alive = false; const a = h[1], a0 = a.hp; s.winHeal(base); return (a.hp - a0) / a.maxHp * 100; };
  ok('Campfire Kit: an ALLY heals ' + c.percent + '% more after a won floor', Math.abs(gain(1) - gain(0) - c.percent) < 1.1, `${gain(0).toFixed(1)} -> ${gain(1).toFixed(1)}`);
  ok('...+' + c.perExtra + '% for an extra kit', Math.abs(gain(2) - gain(1) - c.perExtra) < 1.1);
  ok('...nothing when the holder is dead', Math.abs(gain(1, true) - gain(0)) < 0.01); }

// Field Rations: every Nth enemy death (any killer) heals the holder only; the count carries on.
{ const ra = val('field_rations', 'rations'), every = val('field_rations', 'rationsEvery').percent;
  const { s, es, k, h } = mk(Array(every * 2).fill('goblin')); give(s, k, 'field_rations'); hurt(s, 0.3);
  const k0 = k.hp, a0 = h[1].hp; let procs = 0;
  for (let i = 0; i < every - 1; i++) procs += kill(s, h[1], es[i]).filter((e) => e.label === 'Rations!').length;
  ok('Field Rations: nothing for the first ' + (every - 1) + ' deaths', procs === 0 && k.hp === k0);
  const ev = kill(s, h[1], es[every - 1]);
  ok('...the ' + every + 'th death (an ally killed it) heals the holder ' + ra.percent + '%', ev.some((e) => e.label === 'Rations!') && Math.abs(k.hp - k0 - (k.maxHp * ra.percent) / 100) < 1.5, `${k.hp - k0}`);
  ok('...only the holder', h[1].hp === a0);
  const k1 = k.hp; for (let i = every; i < every * 2; i++) kill(s, h[1], es[i]);
  ok('...and again after ' + every + ' more', k.hp > k1);
  const t = mk(Array(every).fill('goblin')); give(t.s, t.k, 'field_rations', 2); hurt(t.s, 0.3); const t0 = t.k.hp; for (const e of t.es) kill(t.s, t.k, e);
  ok('...2 copies heal ' + (ra.percent + ra.perExtra) + '%', Math.abs(t.k.hp - t0 - (t.k.maxHp * (ra.percent + ra.perExtra)) / 100) < 1.5); }

// Soothing Bonfire: an ELITE dying (any killer) lights ONE fire where it fell; heroes near it heal every second;
// a fire still burning when the floor ends pays out the rest at once.
{ const bf = val('soothing_bonfire', 'bonfire'), ms = val('soothing_bonfire', 'bonfireMs').percent, radius = val('soothing_bonfire', 'bonfireRadius').percent;
  const elite = (e) => { e.elite = { element: 'burning', trait: 'vampiric', hits: 0, unhit: 0 }; return e; };
  const { s, es, k, h } = mk(['goblin', 'goblin', 'goblin']); give(s, k, 'soothing_bonfire'); hurt(s, 0.2);
  for (const e of es) e.stats.attackEfficiency = 0.001; // nobody hits back
  const plain = kill(s, k, es[0]);
  ok('Soothing Bonfire: a normal enemy dying lights nothing', s.bonfires.length === 0 && !plain.some((e) => e.type === 'bonfire'));
  const ev = kill(s, h[1], elite(es[1]));
  const b = s.bonfires[0];
  ok('...an elite dying (an ally killed it) lights a fire where it fell', s.bonfires.length === 1 && ev.some((e) => e.type === 'bonfire' && e.bonfire === b) && b.x === es[1].x && b.y === es[1].y && b.holder === k);
  // one hero next to the fire, one far away
  s.place(h[1], b.x + 10, b.y + 10); s.place(h[2], b.x + radius + 80, b.y); k.x = b.x; k.y = b.y + 20;
  const near0 = h[1].hp, far0 = h[2].hp;
  for (let t = 0; t < 1000; t += 50) s.tickBonfires(50, []);
  ok('...a hero near it heals ' + bf.percent + '% of max health each second', Math.abs(h[1].hp - near0 - (h[1].maxHp * bf.percent) / 100) < 1.5, `${h[1].hp - near0}`);
  ok('...a hero far away does not', h[2].hp === far0);
  kill(s, k, elite(es[2]));
  ok('...one fire at a time', s.bonfires.length === 1 && s.bonfires[0] === b);
  for (let t = 1000; t < ms + 100; t += 50) s.tickBonfires(50, []);
  ok('...it goes out after ' + ms / 1000 + 's', s.bonfires.length === 0);
  const total = (h[1].hp - near0) / h[1].maxHp * 100;
  ok('...having healed about ' + (bf.percent * ms) / 1000 + '% in all', Math.abs(total - (bf.percent * ms) / 1000) < bf.percent + 1, total.toFixed(1));
  // the elite was the last enemy: the floor ends with the fire still burning
  const t = mk(['goblin']); give(t.s, t.k, 'soothing_bonfire'); hurt(t.s, 0.2); kill(t.s, t.k, elite(t.es[0]));
  const fire = t.s.bonfires[0]; for (const u of t.h) t.s.place(u, fire.x, fire.y + 10);
  const before = t.h[1].hp; t.s.endFloor();
  const paid = (t.h[1].hp - before) / t.h[1].maxHp * 100;
  ok('...a fire still burning when the floor ends pays out the rest at once (' + (bf.percent * ms) / 1000 + '%) and goes out', t.s.bonfires.length === 0 && Math.abs(paid - (bf.percent * ms) / 1000) < 1.5, paid.toFixed(1)); }

// Emergency Buckler rework: block, and more block while the holder is low (same cap as all block).
{ const id = 'emergency_buckler_v2', blk = val(id, 'block'), low = val(id, 'lowBlock'), below = val(id, 'lowBlockBelow').percent;
  const { s, e, k } = mk(); give(s, k, id);
  ok('Buckler rework: ' + blk.percent + '% block, +' + low.percent + '% more while low', k.specials.block === blk.percent && k.specials.lowBlock === low.percent && k.specials.lowBlockBelow === below);
  const blocked = (roll) => { let i = 0; const rng = () => (i++ === 1 ? roll / 100 : 0.99); k.stats.evasion = 0; return !!computeDamage(e, k, rules, r('damageTypes.json'), rng).blocked; };
  const mid = blk.percent + low.percent / 2; // a roll that only the low-health bonus catches
  k.hp = k.maxHp;
  ok('...at full health a roll of ' + mid + ' is NOT blocked', !blocked(mid) && blocked(blk.percent - 1));
  k.hp = Math.round((k.maxHp * (below - 5)) / 100);
  ok('...below ' + below + '% health it IS blocked', blocked(mid) && !blocked(blk.percent + low.percent + 1));
  give(s, k, id, 30);
  ok('...the block cap still holds when low', k.specials.block <= blk.cap && blocked(blk.cap - 1) && !blocked(blk.cap + 1)); }
