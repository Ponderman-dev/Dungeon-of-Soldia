// Bosses (every 20 floors, systems/bosses.js + enemies.json): each boss's gimmick.
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { enemiesForFloor } from '../../src/systems/dungeon.js';
const FREEZE_AT = JSON.parse(fs.readFileSync(new URL('../../src/data/statuses.json', import.meta.url))).chill.freezeAt;
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const heroes = r('heroes.json');
const enemies = r('enemies.json');
const skills = Object.fromEntries(Object.entries(r('skills.json')).map(([k, v]) => [k, { ...v, castMs: 0 }]));
const itemDefs = loadItems(r('items.json'));
const mk = (enemyIds, floor = 20) => {
  const s = new BattleState({ heroDefs: ['knight', 'rogue', 'archer'].map((id) => ({ ...heroes.find((h) => h.id === id), perk: undefined })), enemyDefs: enemies, minionDefs: r('minions.json'), itemDefs, skillDefs: skills, statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: Math.random });
  const es = s.spawnEnemies(enemyIds, floor);
  for (const u of s.heroes) { u.hp = u.maxHp = 100000; u.stats.evasion = 0; u.stats.crit = 0; u.stats.attack = 0; }
  for (const u of es) { u.stats.evasion = 0; }
  s.startFloor();
  return { s, es, h: s.heroes };
};
const run = (s, ms, step = 50) => { const ev = []; for (let t = 0; t < ms; t += step) ev.push(...s.update(step)); return ev; };
const A = r('dungeons.json').A;

ok('9 boss floors (20, 40 ... 180), every id exists', Object.keys(A.bosses).length === 9 && Object.values(A.bosses).flat().every((id) => enemies[id]));
ok('a boss floor always brings its own line-up', JSON.stringify(enemiesForFloor(A, 40, Math.random)) === JSON.stringify(['brood_mother']));

// ---- Grukk + War Drum
{ const { s, es } = mk(['grukk', 'war_drum']); const [g, drum] = es;
  const fast = s.interval(g); drum.alive = false; const slow = s.interval(g); drum.alive = true;
  ok('War Drum: Grukk attacks faster while the drum stands', fast < slow, `${fast} < ${slow}`);
  const ev = run(s, 3200);
  ok('...the drum beats up a goblin AND a goblin archer', ['goblin', 'goblinArcher'].every((id) => ev.some((e) => e.type === 'enemySpawn' && e.unit.def.id === id)));
  const archer = s.enemies.find((e) => e.def.id === 'goblinArcher');
  ok('...archers attack faster near the drum too', s.auraSpeed(archer) > 0);
  const pct = enemies.war_drum.abilities[0].summon[0].hpPercent, normal = s.makeUnit(enemies.goblin, 'enemy', 20, 1);
  const drumGob = s.enemies.find((e) => e.def.id === 'goblin');
  ok('...its goblins are weaker than normal goblins (hpPercent)', Math.abs(drumGob.maxHp - (normal.maxHp * pct) / 100) <= 1, `${drumGob.maxHp} vs ${normal.maxHp}`);
  run(s, 8000 * 3);
  const max = enemies.war_drum.abilities[0].summon.map((sm) => sm.max);
  ok('...at most the cap of each kind at once', ['goblin', 'goblinArcher'].every((id, i) => s.enemies.filter((e) => e.alive && e.def.id === id).length <= max[i])); }
ok('Goblin Archer: its hits always poison', enemies.goblinArcher.onHit.some((o) => o.status === 'poison' && o.chance === 100));
{ const { s, es, h } = mk(['grukk']); const g = es[0]; g.hp = g.maxHp = 1e6;
  g.abilities.find((ab) => ab.def.id === 'cleaver_charge').timer = 1e9; // only the jump
  const jump = enemies.grukk.abilities.find((a) => a.id === 'quake_jump');
  ok('Rally Shout is gone (no heal)', !enemies.grukk.abilities.some((a) => a.healAllies));
  g.hp = g.maxHp * (jump.hpBelow - 1) / 100;
  const hp0 = h.map((x) => x.hp);
  const ev = run(s, jump.castMs + 200);
  const slam = ev.find((e) => e.type === 'bossAbility' && e.ability.id === 'quake_jump');
  ok('Quake Jump below half health: goes for EVERY hero (a dodge can still miss)', slam && h.every((x) => slam.targets.includes(x)) && h.some((x, i) => x.hp < hp0[i]), h.map((x, i) => hp0[i] - x.hp).join(','));
  ok('...and stuns every hero', h.every((x) => s.isStunned(x)));
  ok('...once only', (run(s, 10000), g.abilities.find((ab) => ab.def.id === 'quake_jump').done) && !g.bossCast); }
{ const { s, es } = mk(['grukk']); const g = es[0]; g.hp = g.maxHp = 1e6;
  const ev = run(s, 5100);
  ok('Grukk winds up Cleaver Charge (a boss cast with a red bar)', ev.some((e) => e.type === 'castStart' && e.boss) && g.bossCast);
  s.applyStatus(g, { status: 'stun', durationMs: 2000 }, s.heroes[0], 'test', []);
  const ev2 = run(s, 200);
  ok('...a stun INTERRUPTS it', ev2.some((e) => e.type === 'castCancel' && e.unit === g && e.reason === 'interrupted') && !g.bossCast); }

// ---- Brood Mother
{ const { s, es } = mk(['brood_mother']); const b = es[0]; b.hp = b.maxHp = 1e6; s.placeLines(); b.stats.attack = 0;
  const ev = run(s, 4700);
  const sacs = s.enemies.filter((e) => e.def.id === 'egg_sac');
  ok('Brood Mother lays egg sacs', sacs.length === 2, sacs.length);
  const px = enemies.brood_mother.abilities.find((a) => a.id === 'lay_eggs').summon.beside;
  ok('...to her SIDES (one left, one right, level with her), not in front', sacs.some((e) => e.x < b.x) && sacs.some((e) => e.x > b.x) && sacs.every((e) => Math.abs(e.x - b.x) >= px * 0.8 && Math.abs(e.y - b.y) <= 25), sacs.map((e) => `${Math.round(e.x - b.x)},${Math.round(e.y - b.y)}`).join(' '));
  const ev2 = run(s, 6200);
  ok('...an egg sac left alone hatches into 3 spiderlings', ev2.some((e) => e.type === 'hatch') && s.enemies.filter((e) => e.alive && e.def.id === 'spiderling').length >= 3); }
{ const { s, es } = mk(['egg_sac']); const sac = es[0];
  run(s, enemies.egg_sac.hatch.afterMs - 200);
  ok('Egg Sac: still an egg just before its hatch time', sac.alive);
  const ev = run(s, 400);
  ok('...hatches right on time', ev.some((e) => e.type === 'hatch' && e.unit === sac)); }
ok('Spiderling: EVERY hit poisons (a weak poison)', enemies.spiderling.onHit.some((o) => o.status === 'poison' && o.chance === 100 && o.damageMultiplier < enemies.brood_mother.onHit[0].damageMultiplier));
{ const { s, es, h } = mk(['brood_mother']); const b = es[0]; b.hp = b.maxHp = 1e6;
  const sw = enemies.brood_mother.abilities.find((a) => a.id === 'sticky_webs');
  for (const ab of b.abilities) if (ab.def.id !== 'sticky_webs') ab.timer = 1e9;
  const before = h.map((x) => s.interval(x));
  const ev = run(s, sw.firstMs + sw.castMs + 100);
  const tangled = h.filter((x) => x.statuses.some((st) => st.type === 'tangled'));
  ok('Sticky Webs: tangles exactly 2 different heroes', tangled.length === sw.count, tangled.length);
  const i = h.indexOf(tangled[0]);
  ok('...their attacks come much slower (-70% attack speed)', s.interval(tangled[0]) > before[i] * 2.5, `${Math.round(before[i])} -> ${Math.round(s.interval(tangled[0]))}`);
  run(s, sw.apply[0].durationMs + 100);
  ok('...and it wears off', !h.some((x) => x.statuses.some((st) => st.type === 'tangled'))); }

// ---- Frost Warden
{ const { s, es, h } = mk(['frost_warden']); const w = es[0]; w.hp = w.maxHp = 1e6;
  const ev = []; s.applyStatus(w, { status: 'chill', durationMs: 3000, stacks: 1 }, h[0], 'test', ev);
  ok('Frost Warden cannot be chilled', !w.statuses.some((x) => x.type === 'chill') && ev.some((e) => e.type === 'immuneStatus'));
  h[0].stats.attack = 50; const hp0 = w.hp; s.strike(h[0], w, [], { multiplier: 1, damageType: 'melee' }); const plated = hp0 - w.hp;
  w.plates = 0; const hp1 = w.hp; s.strike(h[0], w, [], { multiplier: 1, damageType: 'melee' }); const bare = hp1 - w.hp;
  ok('...her armor plates cut the damage a lot', plated < bare * 0.5, `${plated} vs ${bare}`);
  w.plates = 3; w.plateHp = 10; const ev3 = []; s.strike(h[0], w, ev3, { multiplier: 1, damageType: 'fire' });
  ok('...fire breaks a plate', w.plates === 2 && ev3.some((e) => e.type === 'plateBreak'));
  w.plates = 0; h[0].stats.attack = 100; const hp2 = w.hp; s.strike(h[0], w, [], { multiplier: 1, damageType: 'melee' }); const melee = hp2 - w.hp;
  const hp3 = w.hp; s.strike(h[0], w, [], { multiplier: 1, damageType: 'ice' }); const ice = hp3 - w.hp;
  ok('...ice does very little to him (his own resist multiplier)', ice < melee * w.def.resistMultiplier * 1.5, `${ice} vs ${melee}`); }

// Frost Warden: Hailstorm, Ice Spikes (50%), Frozen Rest + Ice Knights (25%)
{ const { s, es, h } = mk(['frost_warden'], 60); const w = es[0]; w.hp = w.maxHp = 1e6; w.stats.attack = 0;
  const ab = (id) => w.def.abilities.find((a) => a.id === id);
  const hs = ab('hailstorm');
  for (const x of h) x.statuses = [];
  s.placeLines(); w.abilities.forEach((x) => { x.timer = 1e9; x.done = true; });
  const ev = []; s.releaseAbility(w, hs, ev);
  const evs = run(s, hs.sweep.ms + 100);
  const order = evs.filter((e) => e.type === 'windHit').map((e) => e.unit);
  ok('Hailstorm: the wind crosses left to right, hitting each hero as it passes', ev.some((e) => e.type === 'windSweep') && order.length === h.length && order.every((x, i) => i === 0 || order[i - 1].x <= x.x));
  ok('Hailstorm: every hero loses its % of max health and gets 1 Chill', h.every((x) => Math.abs(x.maxHp - x.hp - x.maxHp * hs.percentMaxHp / 100) <= x.maxHp * 0.002 && s.stacks(x, 'chill') === 1), h.map((x) => x.maxHp - x.hp).join(','));
  ok('...that Chill lasts a long time', h[0].statuses.find((x) => x.type === 'chill').remaining > hs.apply[0].durationMs - hs.sweep.ms - 200);
  for (let i = 1; i < FREEZE_AT; i++) { s.releaseAbility(w, hs, []); run(s, hs.sweep.ms + 100); }
  ok(`...${FREEZE_AT} Hailstorms freeze a hero`, h.every((x) => x.statuses.some((st) => st.type === 'freeze') && s.stacks(x, 'chill') === 0));
  // Ice Spikes: once below 50%
  const { s: s2, es: es2, h: h2 } = mk(['frost_warden'], 60); const w2 = es2[0]; w2.stats.attack = 0; s2.placeLines();
  const sp = w2.def.abilities.find((a) => a.id === 'ice_spikes').spikes;
  w2.hp = Math.floor(w2.maxHp * 0.49);
  for (const x of h2) x.statuses = [];
  const ev2 = run(s2, sp.warnMs + sp.count * sp.gapMs + 1500);
  const warns = ev2.filter((e) => e.type === 'spikeWarn'), lands = ev2.filter((e) => e.type === 'spikeLand');
  ok('Ice Spikes: below 50% a barrage of spikes is warned, then lands', warns.length === sp.count && lands.length === sp.count, `${warns.length}/${lands.length}`);
  const struck = lands.flatMap((e) => e.targets);
  ok('...a hero under a spike freezes and loses health', struck.length > 0 && ev2.some((e) => e.type === 'status' && e.status.type === 'freeze' && e.status.key === 'freeze:ice_spike'));
  const near = warns.filter((a, i) => warns.some((b, j) => j < i && a.spike.at - b.spike.at < sp.spacing.ms && Math.hypot(a.spike.x - b.spike.x, a.spike.y - b.spike.y) < sp.spacing.px)).length;
  ok('...spread out: hardly any spike lands near a recent one', near <= 5, near); // out of 40 (after 8 tries it takes the spot anyway)
  const ev3 = run(s2, 10000);
  ok('...only once', !ev3.some((e) => e.type === 'spikeWarn'));
  // Frozen Rest: below 25% he summons his Ice Knight(s) and heals while frozen (can still be hit)
  const { s: s3, es: es3 } = mk(['frost_warden'], 60); const w3 = es3[0]; w3.stats.attack = 0;
  const rest = w3.def.abilities.find((a) => a.id === 'ice_knights');
  w3.abilities.forEach((x) => { if (x.def.id !== 'ice_knights') x.done = true, x.timer = 1e9; });
  w3.hp = Math.floor(w3.maxHp * 0.24); const before = w3.hp;
  run(s3, rest.castMs + rest.channel.ticks * rest.channel.intervalMs + 300);
  const knights = s3.enemies.filter((e) => e.alive && e.def.id === 'ice_knight');
  ok('Frozen Rest: ' + rest.summon.count + ' Ice Knight(s) join the fight', knights.length === rest.summon.count, knights.length);
  const healed = (w3.hp - before) / w3.maxHp * 100;
  ok('...and he heals about 20% of his health', Math.abs(healed - rest.channel.ticks * rest.channel.healSelfPercent) < 1.5, healed.toFixed(1));
  ok('...he can still be hit meanwhile', !s3.untargetable(w3));
  // Desperate Hailstorm: under 25% it comes at random, faster
  const des = hs.desperate, hab = w3.abilities.find((x) => x.def.id === 'hailstorm');
  w3.hp = Math.floor(w3.maxHp * 0.2); hab.timer = 0; hab.done = false; w3.bossCast = null; w3.statuses = [];
  const gaps = []; let last = null;
  for (let t = 0; t < 30000; t += 50) for (const e of s3.update(50)) if (e.type === 'castStart' && e.ability && e.ability.id === 'hailstorm') { if (last !== null) gaps.push(t - last); last = t; }
  ok('Desperate Hailstorm: under 25% it comes every 2-4s at random', gaps.length >= 5 && gaps.every((g) => g >= des.minMs - 100 && g <= des.maxMs + hs.castMs + 200) && new Set(gaps).size > 1, gaps.join(',')); }

// Frost Warden: Hailstorm is UNSTOPPABLE (comes every 5s even while he is stunned or busy); minions take their own %
{ const { s, es, h } = mk(['frost_warden'], 60); const w = es[0]; w.hp = w.maxHp = 1e7; w.stats.attack = 0; s.placeLines();
  const hs = w.def.abilities.find((a) => a.id === 'hailstorm');
  w.abilities.forEach((x) => { if (x.def.id !== 'hailstorm') { x.timer = 1e9; x.done = true; } });
  let lands = 0;
  for (let t = 0; t < 20000; t += 50) {
    if (t % 1000 === 0) s.applyStatus(w, { status: 'stun', durationMs: 900 }, h[0], 'test' + t, []); // stunned most of the time
    for (const e of s.update(50)) if (e.type === 'windSweep') lands++;
  }
  ok('Hailstorm: comes every 5s even while he is kept stunned', lands >= Math.floor(20000 / hs.everyMs) - 1, lands);
  const weak = s.spawnMinion(h[0], { kind: 'weak', spec: { minion: 'skeleton', cap: 9 }, capGroup: 'hero', key: 't1' }, []);
  const great = s.spawnMinion(h[0], { kind: 'greater', minion: 'spirit_knight', key: 't2' }, []);
  for (const m of [weak, great]) { m.hp = m.maxHp = 1000; m.statuses = []; }
  s.percentHit(w, weak, hs.percentMaxHp, [], 'percentHit', hs.minionPercent);
  s.percentHit(w, great, hs.percentMaxHp, [], 'percentHit', hs.minionPercent);
  ok('...a weak minion loses 45%, a greater one 35%', weak.hp === 1000 - hs.minionPercent.weak * 10 && great.hp === 1000 - hs.minionPercent.greater * 10, `${weak.hp} ${great.hp}`);
  const sp = w.def.abilities.find((a) => a.id === 'ice_spikes').spikes;
  s.percentHit(w, weak, sp.percentMaxHp, [], 'percentHit', sp.minionPercent);
  great.hp = great.maxHp;
  s.percentHit(w, great, sp.percentMaxHp, [], 'percentHit', sp.minionPercent);
  ok('Ice Spikes: destroy a weak minion at once, a greater one loses 50%', !weak.alive && great.hp === great.maxHp - Math.round(great.maxHp * sp.minionPercent.greater / 100), `${weak.alive} ${great.hp}/${great.maxHp}`); }

// ---- Rask & Vesh
{ const { s, es, h } = mk(['rask', 'vesh']); const [rask, vesh] = es;
  const ev = []; rask.hp = 0; s.killUnit(rask, ev, h[0]);
  ok('Twins: when Rask falls Vesh ENRAGES', ev.some((e) => e.type === 'enrage' && e.unit === vesh) && vesh.statuses.some((x) => x.type === 'buff'));
  vesh.hp = vesh.maxHp = 1e6;
  const ev2 = run(s, 8200);
  ok('...and raises him again after 8s at 30% health', rask.alive && ev2.some((e) => e.type === 'revive') && Math.abs(rask.hp / rask.maxHp - 0.3) < 0.05); }

// Rask & Vesh v2 (session 43): Gang Charge lane, Shadow Kunai row, Powder Bandit, No Heal, debuff hits.
{ const ra = enemies.rask, ve = enemies.vesh;
  ok('Rask hits HARDER and slower than Vesh, Vesh hits FASTER', ra.stats.attack > ve.stats.attack && ve.stats.attackEfficiency > ra.stats.attackEfficiency);
  ok('...Rask\'s hits break armor, Vesh\'s hits bleed', ra.onHit.some((x) => x.status === 'armorBreak') && ve.onHit.some((x) => x.status === 'bleed'));
  ok('...Switch! and Shoulder Bash are gone', ![...ra.abilities, ...ve.abilities].some((a) => a.swap || a.id === 'shoulder_bash'));
  ok('...Smoke & Daggers blocks healing', ve.abilities.find((a) => a.id === 'smoke_daggers').daggers.apply.some((x) => x.status === 'noHeal')); }
{ const { s, h } = mk(['rask', 'vesh']); const k = h[0]; k.hp = 50;
  s.applyStatus(k, { status: 'invulnerable', durationMs: 60000 }, k, 'alive', []); // the bosses must not kill him meanwhile
  s.applyStatus(k, { status: 'noHeal', durationMs: 4000 }, k, 'test', []);
  const got = s.healUnit(k, 30, []);
  ok('No Heal: a heal does nothing', got === 0 && k.hp === 50);
  k.specials = { ...(k.specials || {}), regen: 50 }; run(s, 1000);
  ok('...regen does nothing either', k.hp <= 50, k.hp);
  run(s, 3200); k.hp = 50;
  ok('...and when it wears off healing works again', s.healUnit(k, 30, []) === 30); }
// Gang Charge: the floor = 3 big lanes; he jumps to the top of the lane with the most heroes and dashes down it.
{ const { s, es, h } = mk(['rask'], 80); s.placeLines(); const [rask] = es;
  const a = rask.def.abilities.find((x) => x.charge), W = rules.movement.layout.width, w = W / a.charge.lanes;
  const [t, other, far] = h; t.x = w * 0.3; t.y = 720; other.x = w * 0.7; other.y = 600; far.x = W - w * 0.5; far.y = 720; // 2 left, 1 right
  for (const x of h) s.applyStatus(x, { status: 'stun', durationMs: 5000 }, x, 'hold', []); // they stay where they are
  s.startAbility(rask, a, []);
  const lane = rask.bossCast.lane;
  ok('Gang Charge: he picks the lane with the MOST heroes and jumps to its top', lane && lane.lane === 0 && Math.abs(rask.x - w / 2) < 1 && rask.y === lane.y1 && lane.y2 > t.y);
  const hp = h.map((x) => x.hp); const evEarly = run(s, a.castMs + 50);
  ok('...the hit lands when he reaches a hero, not at once', evEarly.some((e) => e.type === 'charge') && t.hp === hp[0]);
  const ev = run(s, a.charge.ms + 100);
  ok('...he dashes straight down it (off the screen), hitting everyone IN the lane', t.hp < hp[0] && other.hp < hp[1] && lane.y2 > 844);
  ok('...a hero in another lane is not hit', far.hp === hp[2]);
  const stun = a.apply.find((x) => x.status === 'stun');
  ok('...the heroes it hits are STUNNED (3.5s), the one in another lane is not', !!stun && [t, other].every((x) => x.statuses.some((st) => st.type === 'stun' && st.key.endsWith('boss_gang_charge') && st.remaining > stun.durationMs - 1000)) && !far.statuses.some((x) => x.type === 'stun' && x.key.endsWith('boss_gang_charge')));
  const box = a.charge.returnBox;
  ok('...off screen he cannot be hit; he comes back to a random spot in the middle', s.untargetable(rask) && rask.x >= box.x0 && rask.x <= box.x1 && rask.y >= box.y0 && rask.y <= box.y1);
  run(s, a.charge.returnMs + 100);
  ok('...and once he lands he can be hit again', !s.untargetable(rask) && s.targetableEnemies().includes(rask)); }
{ const { s, es, h } = mk(['rask'], 80); s.placeLines(); const [rask] = es; const a = rask.def.abilities.find((x) => x.charge);
  s.startAbility(rask, a, []); s.applyStatus(rask, { status: 'stun', durationMs: 2000 }, h[0], 'test', []);
  const ev = run(s, a.castMs + 100);
  ok('...a stun during the wind-up interrupts it', !ev.some((e) => e.type === 'charge') && ev.some((e) => e.type === 'castCancel')); }
// Shadow Kunai: shadow clones at random spots each throw a fan of knives at a hero; each path is warned first.
{ const { s, es, h } = mk(['vesh'], 80); s.placeLines(); const [vesh] = es; const a = vesh.def.abilities.find((x) => x.fan), f = a.fan;
  for (const x of h) s.applyStatus(x, { status: 'stun', durationMs: 5000 }, x, 'hold', []); // they stay where they are
  const ev0 = []; s.releaseAbility(vesh, a, ev0);
  const fan = vesh.fans[0], box = f.spawnBox;
  ok('Shadow Kunai: clones appear at random spots in the floor box, each with a fan of knives', fan.clones.length === f.clones && fan.clones.every((c) => c.x >= box.x0 && c.x <= box.x1 && c.y >= box.y0 && c.y <= box.y1 && c.knives.length === f.knives));
  const c0 = fan.clones[0], mid = c0.knives[(f.knives - 1) / 2];
  // POINTS AT = its direction goes through the hero. (It was 'the knife REACHES the hero', which failed at random: a clone
  // can spawn further from its hero than the knife's range, by design.)
  ok('...the middle knife of each fan points at a hero', fan.clones.every((c) => {
    const m = c.knives[(f.knives - 1) / 2], dx = m.x2 - m.x1, dy = m.y2 - m.y1, hx = c.aim.x - c.x, hy = c.aim.y - c.y;
    return Math.abs(dx * hy - dy * hx) / Math.hypot(dx, dy) < 2 && dx * hx + dy * hy > 0; // on the knife's line, and ahead of it
  }));
  ok('...nothing is hit during the warning', ev0.some((e) => e.type === 'fanWarn') && h.every((x) => !x.statuses.some((st) => st.type === 'bleed')));
  // a fixed fan: one knife straight across y 500; hero 0 on it, hero 1 between knives (safe)
  fan.clones = [{ x: 30, y: 500, aim: h[0], knives: [{ x1: 30, y1: 500, x2: 400, y2: 500 }, { x1: 30, y1: 500, x2: 400, y2: 620 }] }];
  h[0].x = 200; h[0].y = 500; h[1].x = 100; h[1].y = 580; h[2].x = 380; h[2].y = 300; // far apart (no pushing)
  const hp0 = h[0].hp; const ev = run(s, f.warnMs + 50);
  const bleeds = (x) => x.statuses.filter((st) => st.type === 'bleed' && st.key.endsWith(`boss_${a.id}`)).length;
  ok('...the knives fly: a hero far along the path is not hit yet', ev.some((e) => e.type === 'fanLand') && !h[0].statuses.some((st) => st.key.endsWith(`boss_${a.id}`)));
  run(s, f.flyMs + 100);
  ok('...then a hero ON a knife\'s path takes the hit + bleed stacks', h[0].hp < hp0 && bleeds(h[0]) === f.stacks, bleeds(h[0]));
  ok('...a hero in the gap between knives is safe, so is one out of range', bleeds(h[1]) === 0 && bleeds(h[2]) === 0); }
// Powder Bandit: runs at ONE hero, blows up (damage + stun), never swings; an enraged twin calls 2.
{ const { s, es, h } = mk(['rask', 'vesh'], 80); s.placeLines(); const [rask, vesh] = es;
  rask.hp = rask.maxHp = vesh.hp = vesh.maxHp = 1e7;
  const call = rask.def.abilities.find((x) => x.summon && x.summon.id === 'powder_bandit');
  const ev = []; s.releaseAbility(rask, call, ev);
  const pb = s.enemies.find((e) => e.def.id === 'powder_bandit');
  ok('Powder Bandit: a twin calls one', pb && pb.alive);
  run(s, 50); const t = h.find((x) => x.uid === pb.foe);
  ok('...it picks one hero to run at', !!t);
  const hp0 = t.hp; let blast = null;
  for (let i = 0; i < 200 && !blast; i++) blast = s.update(50).find((e) => e.type === 'bomberBlast');
  ok('...reaching it, it blows up: that hero is hurt and stunned, the bandit is gone', blast && blast.target === t && t.hp < hp0 && s.isStunned(t) && !pb.alive);
  const ev2 = []; for (const e of s.enemies.filter((x) => x.def.id === 'powder_bandit')) { e.hp = 0; s.killUnit(e, ev2, h[0]); }
  vesh.hp = 0; s.killUnit(vesh, ev2, h[0]);
  s.releaseAbility(rask, call, ev2);
  ok('...an enraged twin calls 2 at once', s.enemies.filter((e) => e.alive && e.def.id === 'powder_bandit').length === 2); }

// ---- Morthul
{ const { s, es, h } = mk(['morthul']); const m = es[0];
  const ev = []; m.hp = 0; s.killUnit(m, ev, h[0]);
  const crystal = s.enemies.find((e) => e.def.id === 'phylactery');
  ok('Morthul falls to DUST (still in the fight, cannot be hit) and his crystal appears', m.alive && m.dust && s.untargetable(m) && crystal && crystal.alive && ev.some((e) => e.type === 'dust'));
  const guards = () => s.enemies.filter((e) => e.alive && e.def.id === m.def.phylactery.summon.id).length;
  ok('...he raises skeletons to guard it, and only they and the crystal can be hit', guards() === m.def.phylactery.summon.max && s.targetableEnemies().length === guards() + 1 && s.targetableEnemies().includes(crystal), guards());
  { const B = m.def.boneGuard, own = s.enemyDefs.phylactery.stats.defense || 0, g = s.enemies.filter((e) => e.alive && e.def.id === m.def.phylactery.summon.id);
    s.tickBoneGuard(crystal); const full = crystal.stats.defense; for (const e of g.slice(0, 4)) e.alive = false; s.tickBoneGuard(crystal);
    ok('...the skeletons guard the crystal like they guard him (his dust does not count)', full === own + Math.min(B.maxCount, g.length) * B.defense && crystal.stats.defense === own + (g.length - 4) * B.defense, `${full} > ${crystal.stats.defense}`); }
  const ev2 = []; crystal.hp = 0; s.killUnit(crystal, ev2, h[0]);
  ok('...breaking the crystal ends him for good', !m.alive && !crystal.alive); }
{ const { s, es, h } = mk(['morthul']); const m = es[0];
  m.hp = 0; s.killUnit(m, [], h[0]);
  const crystal = s.enemies.find((e) => e.def.id === 'phylactery'); crystal.hp = crystal.maxHp = 1e6;
  const ev = run(s, 10200);
  ok('...a crystal left alone: he REFORMS at 50% health', m.alive && !m.dust && ev.some((e) => e.type === 'reform') && Math.abs(m.hp / m.maxHp - 0.5) < 0.1, (m.hp / m.maxHp).toFixed(2)); }
// His army: the kinds in turn, every everyMs; the Dragon once, only under its health %.
{ const { s, es } = mk(['morthul'], 100); const m = es[0]; const rd = m.def.abilities.find((a) => a.army), army = rd.army;
  const turns = army.filter((w) => w.hpBelow === undefined), dragon = army.find((w) => w.hpBelow !== undefined);
  m.abilities = m.abilities.filter((a) => a.def.army); m.maxHp = 1e7;
  const calls = (ms, hp) => { const out = []; for (let t = 0; t < ms; t += 50) { m.hp = m.maxHp * hp; const ev = s.update(50); const c = ev.find((e) => e.type === 'bossAbility' && e.ability.army);
    if (c) { out.push({ t, name: c.ability.name, n: ev.filter((e) => e.type === 'enemySpawn').map((e) => e.unit.def.id) }); for (const e of s.enemies) if (e !== m) e.alive = false; } } return out; };
  m.hp = m.maxHp; const open = m.def.opening.summon, first = s.update(50).filter((e) => e.type === 'enemySpawn').map((e) => e.unit.def.id);
  ok('Morthul starts the fight with his skeletons already up, once', first.length === open.count && first.every((id) => id === open.id) && !s.update(50).some((e) => e.type === 'enemySpawn'), first.length);
  for (const e of s.enemies) if (e !== m) e.alive = false;
  const full = calls(60000, 1);
  ok('...then calls his kinds in turn (the skeletons at the start were the first), the right number of each', full.length > 5 && full.every((c, i) => { const w = turns[(i + 1) % turns.length]; return c.name === w.name && c.n.length === w.summon[0].count && c.n.every((id) => id === w.summon[0].id); }), full.map((c) => c.n.length).join());
  const gaps = full.slice(1).map((c, i) => c.t - full[i].t);
  ok('...one call every everyMs', gaps.every((g) => Math.abs(g - rd.everyMs) <= 100), gaps.join());
  const low = calls(60000, (dragon.hpBelow - 1) / 100).map((c) => c.name);
  ok('...the Dragon comes once, only under its health %', !full.some((c) => c.name === dragon.name) && low.slice(0, 2).includes(dragon.name) && low.filter((n) => n === dragon.name).length === 1 && low.length > 4, low.slice(0, 4).join(' > '));
  let came = 0, cut = 0; for (let t = 0; t < 40000; t += 50) { m.hp = m.maxHp; m.statuses = m.statuses.filter((x) => x.type !== 'stun'); m.statuses.push({ type: 'stun', key: 'stun:test', remaining: 5000, total: 5000 });
    for (const e of s.update(50)) { if (e.type === 'bossAbility' && e.ability.army) came++; if (e.type === 'castCancel' && e.unit === m) cut++; } for (const e of s.enemies) if (e !== m) e.alive = false; }
  ok('...and nothing stops a call: stunned all the time, they still come', came >= 4 && cut === 0, `${came} calls, ${cut} cancelled`); }
// hpCalls: Abominations come at once each time his health falls to a mark, also stunned, also when his army is full.
{ const { s, es } = mk(['morthul'], 100); const m = es[0], C = m.def.hpCalls; m.abilities = []; s.update(50);
  for (let i = 0; i < 12; i++) s.spawnEnemyUnit('risen_skeleton', m, []);
  const at = (p) => { m.hp = (m.maxHp * p) / 100; m.statuses.push({ type: 'stun', key: 'stun:test', remaining: 5000, total: 5000 }); return s.update(50).filter((e) => e.type === 'enemySpawn').map((e) => e.unit.def.id); };
  const n = C.summon[0].count, got = [90, C.at[0], C.at[0] - 1, C.at[1], C.at[0] + 5, C.at[1] - 1, C.at[2]].map((p) => at(p));
  ok('Abominations come each time he loses 25% health, once per mark', got.map((x) => x.length).join() === [0, n, 0, n, 0, 0, n].join() && got.flat().every((id) => id === C.summon[0].id), got.map((x) => x.length).join());
  m.reforms = 1; ok('...a new life brings back the marks below his new health', at(C.at[1]).length === 0 && at(C.at[2]).length === n); }
// Bone Abomination = BODYGUARD: takes a share of the hits on the boss, taunts the heroes, very high defense, slow attacks.
{ const { s, es, h } = mk(['morthul'], 100); const m = es[0]; h[0].stats.attack = 1000;
  const hit = () => { s.tickBoneGuard(m); m.hp = m.maxHp = 1e6; s.strike(h[0], m, [], { sure: true, fixedAmount: 1000 }); return m.maxHp - m.hp; };
  const alone = hit(), ab = s.spawnEnemyUnit('bone_abomination', m, []), sk = s.enemyDefs.risen_skeleton.stats; ab.hp = ab.maxHp = 1e6;
  const share = ab.def.bodyguard.sharePercent, kept = hit(), took = ab.maxHp - ab.hp;
  ok('Bodyguard: the Abomination takes its share of a hit on Morthul', alone === 1000 && took === 10 * share && kept === 1000 - took, `${kept} + ${took}`);
  const b2 = s.spawnEnemyUnit('bone_abomination', m, []); b2.hp = b2.maxHp = 1e6; ok('...two of them do not add up', hit() === kept);
  ab.alive = b2.alive = false; ok('...dead: Morthul takes it all again', hit() === 1000);
  ab.alive = true; s.releaseAbility(ab, ab.abilities.find((a) => a.def.id === 'grave_taunt').def, []);
  ok('...its taunt pulls every hero onto it', s.heroes.every((x) => s.pickTarget(x) === ab));
  ok('...much more defense and slower than a skeleton', ab.def.stats.defense > 10 * sk.defense && ab.def.stats.attackEfficiency < sk.attackEfficiency / 2); }
// Skeleton Dragon = MINI BOSS: Tail Sweep (everyone close, chance to stun), Bone Breath (all heroes, a pile of poison).
{ const { s, es, h } = mk(['skeleton_dragon'], 100); const d = es[0], move = (id) => d.abilities.find((a) => a.def.id === id).def;
  const sweep = move('tail_sweep'), breath = move('bone_breath'), stun = sweep.apply.find((x) => x.status === 'stun'), psn = breath.apply.find((x) => x.status === 'poison');
  const fresh = () => { for (const x of h) { x.hp = x.maxHp = 1e6; x.statuses = []; x.stats.evasion = 0; } };
  s.placeLines(); h[0].x = d.x + 20; h[0].y = d.y; h[1].x = d.x - 20; h[1].y = d.y; h[2].x = d.x; h[2].y = d.y + sweep.radius + 60;
  fresh(); s.releaseAbility(d, sweep, []);
  ok('Tail Sweep hits everyone close to the dragon, not the far one', h[0].hp < h[0].maxHp && h[1].hp < h[1].maxHp && h[2].hp === h[2].maxHp, h.map((x) => [x.name, x.maxHp - x.hp, Math.round(s.distance(d, x))]).join(' | '));
  let n = 0; for (let i = 0; i < 2000; i++) { h[0].statuses = []; s.releaseAbility(d, sweep, []); if (s.isStunned(h[0])) n++; }
  ok(`...and stuns about ${stun.chance}% of the time`, Math.abs(n / 20 - stun.chance) < 6, n / 20);
  fresh(); s.releaseAbility(d, breath, []);
  ok('Bone Breath leaves a pile of poison on every hero', psn.stacks >= 4 && h.every((x) => s.stacks(x, 'poison') === psn.stacks), h.map((x) => s.stacks(x, 'poison')).join()); }
{ const { s, es, h } = mk(['skeleton_dragon'], 100); const d = es[0]; s.placeLines(); d.abilities.forEach((a) => (a.timer = 1e9)); const hurt = new Set(); d.stats.attackEfficiency = 300; const y0 = d.y; for (let t = 0; t < 12000; t += 50) { for (const x of h) x.hp = x.maxHp; for (const e of s.update(50)) if (e.type === 'attack' && e.attacker === d) hurt.add(e.target.uid); d.hp = d.maxHp; }
  ok('Skeleton Dragon attacks from range: it stays back and hits any hero', d.damageType === 'ranged' && Math.abs(d.y - y0) < 30 && hurt.size === h.length, `${hurt.size} heroes, moved ${Math.round(d.y - y0)}`); }
// Bone Abomination `boneThrow`: it hits from the second row, a skeleton does not; still short range.
{ const { s, es, h } = mk(['bone_abomination', 'risen_skeleton'], 100); const [ab, sk] = es, R = ab.def.boneThrow.reach; s.placeLines(); const hero = h[0];
  const at = (u, k) => { hero.x = 195; hero.y = 500; u.x = 195; let y = hero.y; while (s.inReach({ x: 195, y, size: u.size, def: {} }, hero)) y -= 1; u.y = hero.y - (hero.y - y) * k; return s.inReach(u, hero); };
  ok('Abomination: throws from a little further than a melee hit, not from afar', at(ab, 0.9) && at(ab, (1 + R) / 2) && !at(ab, R * 1.1) && !at(sk, (1 + R) / 2) && R < 1.7);
  at(ab, (1 + R) / 2); ab.foe = hero.uid; ab.abilities.forEach((a) => (a.timer = 1e9)); sk.hp = 0; sk.alive = false; for (const x of h.slice(1)) x.alive = false; hero.stats.attack = 0; hero.skills = []; ab.hp = ab.maxHp = 1e6;
  let start = null, hit = false; hero.x = 195; for (let t = 0; t < 6000 && !hit; t += 50) { hero.hp = hero.maxHp; ab.x = 195; ab.y = Math.min(ab.y, 500); for (const e of s.update(50)) { if (e.type === 'attackStart' && e.attacker === ab) start = e.hitInMs; if (e.type === 'attack' && e.attacker === ab) hit = true; } }
  ok('...and its throw lands as a melee hit', hit && start === ab.def.boneThrow.hitMs && ab.damageType === 'melee', start); }
// armyScale.squeeze: his army stands closer together, so more skeletons reach one hero and fewer wait behind the others.
{ const reach = (squeeze) => { const { s, es, h } = mk(['morthul'], 100), m = es[0]; m.abilities = []; m.def = { ...m.def, opening: null, hpCalls: null, armyScale: { ...m.def.armyScale, squeeze } }; s.placeLines();
    for (const x of h.slice(1)) x.alive = false; const hero = h[0]; hero.x = 195; hero.y = 520; hero.stats.attack = 0; hero.skills = []; hero.passive = null;
    const sk = Array.from({ length: 10 }, () => s.spawnEnemyUnit('risen_skeleton', m, [])); let n = 0;
    for (let t = 0; t < 9000; t += 50) { hero.hp = hero.maxHp; for (const u of sk) u.hp = u.maxHp; hero.x = 195; hero.y = 520; s.update(50); if (t >= 6000) n += sk.filter((u) => s.inReach(u, hero)).length / 60; } return n; };
  const mean = (q) => { let n = 0; for (let i = 0; i < 8; i++) n += reach(q) / 8; return n; }, wide = mean(1), tight = mean(mk(['morthul'], 100).es[0].def.armyScale.squeeze); // one fight alone varies a lot
  ok('his army squeezes together: more skeletons reach the same hero', tight > wide + 1, `${wide.toFixed(1)} > ${tight.toFixed(1)} of 10`); }
// Dust is dust: poison (or a late hit) on the pile never makes a second crystal.
{ const { s, es, h } = mk(['morthul'], 100), m = es[0]; s.killUnit(m, [], h[0]); const n = () => s.enemies.filter((e) => e.def.reformFor).length, one = n();
  s.applyStatus(m, { status: 'poison', durationMs: 5000, damageMultiplier: 5, damageType: 'poison', stacks: 5 }, h[0], 'x', []); for (let t = 0; t < 4000; t += 50) s.update(50); s.killUnit(m, [], h[0]);
  ok('Morthul: only one crystal at a time, also when he is poisoned as dust', one === 1 && n() === 1 && m.dust && m.hp === 1, n()); }
// DRAGON BARRIER: while the dragon lives the crystal takes less; it breaks as the dragon falls; the 10 seconds keep running.
{ const { s, es, h } = mk(['morthul'], 100), m = es[0], d = s.spawnEnemyUnit('skeleton_dragon', m, []), cut = d.def.barrier.cutPercent; s.killUnit(m, [], h[0]);
  const c = s.enemies.find((e) => e.def.reformFor); c.hp = c.maxHp = 1e6; h[0].specials = {}; const hit = () => { const b = c.hp; s.strike(h[0], c, [], { fixedAmount: 1000 }); return b - c.hp; };
  const with_ = hit(), up = s.update(50).find((e) => e.type === 'dragonBarrier'), timer = c.reformTimer; s.update(50);
  ok('Dragon Barrier: the crystal takes that much less while the dragon lives', with_ === 10 * (100 - cut) && up && up.on, with_);
  ok('...and his 10 seconds keep running', c.reformTimer === timer - 50);
  s.killUnit(d, [], h[0]); const down = s.update(50).find((e) => e.type === 'dragonBarrier'); ok('...it breaks when the dragon falls', hit() === 1000 && down && !down.on); }
// His army hits softly, so a fight that drags on makes it angry (armyScale.enrage): no fight lasts for ever.
{ const { s, es } = mk(['morthul'], 100); const m = es[0], E = m.def.armyScale.enrage; m.abilities = []; s.update(50);
  const sk = s.enemies.find((e) => e.def.id === 'risen_skeleton'), steps = () => sk.statuses.filter((x) => x.type === 'buff').length, a0 = sk.stats.attack;
  s.floorMs = E.afterMs - 1000; s.update(50); const before = steps(); s.floorMs = E.afterMs + E.everyMs * 3; s.update(50); s.update(50);
  ok('Morthul: his army gets angrier when the fight drags on', before === 0 && steps() === 4 && sk.stats.attack > a0 * 1.5, `${steps()} steps, ${a0} > ${Math.round(sk.stats.attack)}`); }
// Curse Wave: every hero loses defense for a while, so his army's (physical) hits hurt more; then it wears off.
{ const { s, es } = mk(['morthul'], 100); const m = es[0], cw = m.abilities.find((a) => a.def.id === 'curse_wave').def, spec = cw.apply[0];
  const cut = (h) => h.statuses.filter((x) => x.type === spec.status).reduce((n, x) => n + (x.defenseFlat || 0), 0);
  s.releaseAbility(m, cw, []);
  ok('Curse Wave lowers the defense of every hero', spec.defenseFlat < 0 && s.heroes.every((h) => cut(h) === spec.defenseFlat), s.heroes.map(cut).join());
  s.releaseAbility(m, cw, []);
  ok('...a second one does not add up', s.heroes.every((h) => cut(h) === spec.defenseFlat));
  const gaps = Array.from({ length: 50 }, () => s.nextGap(m, cw) + cw.castMs);
  ok('...and it comes every 25-30 s', Math.min(...gaps) >= 25000 && Math.max(...gaps) <= 30000); }
// armyScale: what Morthul calls is tougher and hits softer than the same enemy elsewhere, also after an Abomination splits.
{ const { s, es } = mk(['morthul'], 100); const m = es[0], A = m.def.armyScale;
  const near = (a, b) => Math.abs(a / b - 1) < 0.03, plain = (id) => s.makeUnit(s.enemyDefs[id], 'enemy', s.floorNo || 1, 1);
  const same = (u) => near(u.maxHp, (plain(u.def.id).maxHp * A.healthPercent) / 100) && near(u.stats.attack, (plain(u.def.id).stats.attack * A.attackPercent) / 100);
  const ab = s.spawnEnemyUnit('bone_abomination', m, []), before = s.enemies.length;
  ok('armyScale: his army has more health and a softer hit', same(ab), `${ab.maxHp} hp, ${ab.stats.attack} attack`);
  s.killUnit(ab, [], s.heroes[0]); const bits = s.enemies.slice(before);
  ok('...and so do the skeletons an Abomination falls apart into', bits.length > 0 && bits.every(same), bits.length);
  const free = s.spawnEnemyUnit('risen_skeleton', null, []);
  ok('...the same skeleton elsewhere stays normal', near(free.maxHp, plain('risen_skeleton').maxHp)); }
// Bone Guard: every living skeleton gives him flat defense and resist, up to maxCount of them.
{ const { s, es, h } = mk(['morthul'], 100); const m = es[0], B = m.def.boneGuard, d0 = m.stats.defense, r0 = m.stats.resist;
  h[0].stats.attack = 1000;
  const hit = (n) => { for (const e of s.enemies) if (e !== m) e.alive = false; for (let i = 0; i < n; i++) s.spawnEnemyUnit('risen_skeleton', m, []); s.tickBoneGuard(m); m.hp = m.maxHp = 1e6; s.strike(h[0], m, []); return m.maxHp - m.hp; };
  const at = [0, 1, 5, B.maxCount, B.maxCount + 5].map((n) => [hit(n), m.stats.defense, m.stats.resist]);
  ok('Bone Guard: flat defense and resist per skeleton', at[1][1] === d0 + B.defense && at[2][1] === d0 + 5 * B.defense && at[2][2] === r0 + 5 * B.resist);
  ok('...one skeleton matters little, more matter more, he can always be hurt', at[1][0] > at[0][0] * 0.9 && at[2][0] < at[1][0] && at[3][0] < at[2][0] && at[3][0] > at[0][0] * 0.2, at.map((x) => x[0]).join(' > '));
  ok('...it stops growing at maxCount', at[4][1] === at[3][1] && at[3][1] === d0 + B.maxCount * B.defense);
  hit(0); ok('...army gone: his own defense again', m.stats.defense === d0 && m.stats.resist === r0); }
{ const { s, es } = mk(['morthul'], 100); const a = es[0].def.abilities.find((x) => x.army);
  let most = 0; for (let t = 0; t < 60000; t += 50) { s.update(50); most = Math.max(most, s.enemies.filter((e) => e.alive).length - 1); }
  ok('...the army stops growing at armyMax', most > 3 && most <= a.armyMax, most); }
{ const { s } = mk(['bone_abomination'], 100); const a = s.enemies[0]; a.hp = 0; s.killUnit(a, [], s.heroes[0]);
  ok('Bone Abomination falls apart into skeletons', s.enemies.filter((e) => e.alive && e.def.id === a.def.split.into).length === a.def.split.count); }
// He comes back only maxReforms times: the crystal after that ends him (a fight could never end before).
{ const { s, es, h } = mk(['morthul']); const m = es[0]; const max = m.def.phylactery.maxReforms;
  let reforms = 0;
  for (let i = 0; i <= max; i++) {
    m.hp = 0; s.killUnit(m, [], h[0]);
    const crystal = s.enemies.find((e) => e.def.id === 'phylactery' && e.alive); crystal.hp = crystal.maxHp = 1e9;
    reforms += run(s, m.def.phylactery.reformMs + 200).filter((e) => e.type === 'reform').length;
  }
  ok(`Morthul comes back ${max} times, then his crystal running out ends him for good`, reforms === max && !m.alive, `${reforms} reforms, alive ${m.alive}`); }

// ---- Ignatius (ignatius.js): a fighter who forges himself upgrades
{ const { s, es, h } = mk(['ignatius']); const ig = es[0], D = enemies.ignatius; ig.hp = ig.maxHp = 1e6;
  for (const ab of ig.abilities) ab.timer = 1e9; // only the rules below
  run(s, 1000);
  ok('Ignatius heats up over time', ig.heat > 3, ig.heat);
  const h0 = ig.heat; s.heatFromHit(ig, 'fire', []); const hot = ig.heat - h0;
  const h1 = ig.heat; s.heatFromHit(ig, 'ice', []); const cold = ig.heat - h1;
  ok('...fire hits heat him, ice cools him', hot > 0 && cold < 0);
  const at0 = { atk: ig.stats.attack, def: ig.stats.defense }, evU = [];
  for (let i = 0; i < D.upgrades.length; i++) { ig.heat = D.heat.max - 0.1; s.addHeat(ig, 1, evU); }
  ok('...full heat = an UPGRADE for good: attack, speed and defense in turn', ig.forged === D.upgrades.length && ig.stats.attack > at0.atk && ig.stats.defense > at0.def && ig.forgeSpeed > 0 && evU.filter((e) => e.type === 'forgeUpgrade').length === D.upgrades.length);
  ok('...and it hurts nobody', !evU.some((e) => e.type === 'attack'));
  // stages and armour
  const def1 = ig.stats.defense, ms1 = s.interval(ig);
  ig.hp = ig.maxHp * 0.74; let ev = run(s, 50);
  ok('...under 75%: stage 2, faster, the first iron plate falls but his defense stays', ig.stage === 1 && s.interval(ig) < ms1 && ig.armorLeft === D.armor.at.length - 1 && ig.stats.defense === def1 && ev.some((e) => e.type === 'armorFall'));
  ok('...he ERUPTS into it: helpless, nobody is hurt by it', s.changing(ig) && s.isStunned(ig) && ev.some((e) => e.type === 'bossAbility' && e.ability.id === 'eruption' && !e.targets.length));
  { const { s: z, es: [x], h: hz } = mk(['ignatius']), ctl = ['stun', 'freeze', 'fear', 'knockback', 'taunt'], held = () => x.statuses.some((q) => ['stun', 'freeze', 'fear', 'taunt'].includes(q.type)) || !!x.knock;
    z.applyStatus(x, { status: 'freeze', durationMs: 60000 }, hz[0], 'ice', []); const was = held(); x.hp = x.maxHp * 0.49; x.stage = 1; run(z, 50);
    ok('...a change shakes off a freeze', was && z.changing(x) && !held());
    const evR = []; for (const status of ctl) z.applyStatus(x, { status, durationMs: 2000 }, hz[0], 'c' + status, evR);
    ok('...and nothing interrupts it: every control is resisted, one Resist', !held() && evR.filter((e) => e.type === 'immuneStatus' && e.resist).length === 1);
    run(z, D.change.ms); z.applyStatus(x, { status: 'stun', durationMs: 2000 }, hz[0], 'after', []); x.breakFreeUntil = -1; z.applyStatus(x, { status: 'stun', durationMs: 2000 }, hz[0], 'after', []); ok('...after it he can be held again', held()); }
  const cut = 1 - D.change.damageCutPercent / 100, hpA = ig.hp; s.strike(h[0], ig, [], { fixedAmount: 1000 }); ok('...and takes that much less damage meanwhile', Math.abs(hpA - ig.hp - 1000 * cut) <= 1, hpA - ig.hp);
  ig.hp = ig.maxHp * 0.2; run(s, 50); ok('...a huge hit skips no stage: one change at a time', ig.stage === 1); ig.hp = ig.maxHp;
  run(s, D.change.ms + 50); const hpB = ig.hp; s.strike(h[0], ig, [], { fixedAmount: 1000 }); ok('...then he fights on, full damage again', !ig.crust && Math.abs(hpB - ig.hp - 1000) <= 1);
  ig.hp = ig.maxHp; run(s, 50); ok('...healing never takes a stage back', ig.stage === 1);
  ig.hp = ig.maxHp * 0.49; ev = run(s, 50);
  ok('...under 50%: WILDFIRE, he ERUPTS on the whole squad once', ig.stage === 2 && ig.armorLeft === 0 && ev.filter((e) => e.type === 'bossAbility' && e.ability.id === 'eruption').length === 1);
  ok('...he is changing again', s.changing(ig));
  ev = run(s, D.change.ms + 50);
  ok('...then CRACKED OPEN: takes more damage, still helpless', ig.crust && ig.crust.phase === 'open' && ig.statuses.some((x) => x.type === 'mark'));
  run(s, D.crust.openMs + 50); ok('...then he fights on', !ig.crust && !s.isStunned(ig));
  ig.hp = ig.maxHp * 0.2; ev = run(s, 50);
  ok('...under 25%: BLUE FLAME', ig.stage === 3 && ev.some((e) => e.type === 'forgeStage' && e.def.flame === 'blue')); }
{ const { s, es, h } = mk(['ignatius']); const ig = es[0], S = enemies.ignatius.stages, ev = [];
  for (let i = 0; i < 12; i++) s.hotHit(ig, h[0], ev);
  ok('Ignatius: punches burn, but never touch the armor', h[0].statuses.some((x) => x.type === 'burn') && !h[0].statuses.some((x) => x.type === 'armorBreak'));
  ig.stats.attack = 1e6; ig.timer = 0; let worst = 0; const strike = s.strike.bind(s); // one punch never takes more than the stage's share
  for (let g = 0; g < S.length; g++) { ig.stage = g; h[0].hp = h[0].maxHp; const r = strike(ig, h[0], [], { basic: true, multiplier: 1 }); if (!r.dodged) worst = Math.max(worst, r.amount / h[0].maxHp - S[g].punchCapPercent / 100); }
  ok('...one punch never takes more than the limit of his stage', worst <= 0.001, worst);
  ig.stage = S.length - 1; ig.forgeSpeed = 900; ok('...in Blue Flame exactly 2 punches a second at most', s.interval(ig) === 500);
  ok('...a punch lands sooner than the next one starts', S.every((x) => x.swingMs < x.punchEveryMs)); }
{ const { s, es, h } = mk(['ignatius']); const ig = es[0], P = enemies.ignatius.onFire, ev = []; ig.hp = ig.maxHp = 1e6; h[0].hp = h[0].maxHp = 1e6; s.placeLines(); h[0].x = rules.movement.layout.marginX; /* at the wall */
  for (const ab of ig.abilities) ab.timer = 1e9;
  s.rng = () => 0; s.setOnFire(ig, h[0], ev);
  ok('ON FIRE: never before half health', !s.has(h[0], 'onFire'));
  ig.stage = P.fromStage; s.setOnFire(ig, h[0], ev); s.setOnFire(ig, h[1], ev);
  ok('...from there a hit may set a hero alight, one at a time', s.has(h[0], 'onFire') && !s.has(h[1], 'onFire') && s.isStunned(h[0]) && !s.heldStill(h[0]));
  s.rng = () => 0.99; const hp0 = h[0].hp, y0 = h[0].y, xs = []; const e3 = [];
  for (let t = 0; t < P.apply.durationMs - 50; t += 50) { e3.push(...s.update(50)); xs.push(h[0].x); }
  ok('...it burns and can neither attack nor cast', e3.some((e) => e.type === 'dot' && e.status === 'onFire' && e.unit === h[0]) && h[0].hp < hp0 && !e3.some((e) => e.type === 'attack' && e.attacker === h[0] && !e.item) && !s.castSkill(h[0].uid, 0).length);
  const ML = rules.movement.layout;
  ok('...it runs left AND right, inside the room', xs.every((x) => x >= ML.marginX && x <= ML.width - ML.marginX) && Math.abs(h[0].y - y0) < 40 && xs.some((x, i) => i && x > xs[i - 1] + 1) && xs.some((x, i) => i && x < xs[i - 1] - 1), Math.min(...xs) + ' ' + Math.max(...xs));
  run(s, 200); ok('...then it is out and it fights on', !s.has(h[0], 'onFire') && !s.isStunned(h[0]) && !h[0].panic); }

{ const { s, es, h } = mk(['ignatius']); const ig = es[0], A2 = enemies.ignatius.abilities.find((a) => a.bombs), B = enemies[A2.bombs.id]; ig.hp = ig.maxHp = 1e6;
  for (const ab of ig.abilities) ab.timer = 1e9;
  run(s, enemies.ignatius.heatAura.everyMs + 100); ok('Ignatius: his heat keeps every hero burning', h.every((x) => x.statuses.some((q) => q.type === 'burn')));
  const boom = (hits) => { const ev = []; for (const x of h) x.timer = -1e9; /* (nobody hits it by chance) */ s.throwBombs(ig, A2.bombs, ev); const b = ev.find((e) => e.type === 'enemySpawn').unit; for (let i = 0; i < hits; i++) s.strike(h[2], b, ev, {}); ev.push(...run(s, B.fuse.ms + 100)); return { b, ev }; };
  const lit = boom(0), out = boom(B.hitsToKill);
  ok('...a slag bomb left alone blows up', !lit.b.alive && lit.ev.some((e) => e.type === 'slagBoom'));
  ok('...enough hits put it out in time', !out.b.alive && !out.ev.some((e) => e.type === 'slagBoom'));
  s.throwBombs(ig, A2.bombs, []); s.killUnit(ig, []); ok('...his bombs go cold with him', s.allEnemiesDead()); }

// ---- Sela
{ const { s, es, h } = mk(['sela']); const se = es[0]; se.hp = se.maxHp = 1e6;
  run(s, 100);
  const clones = s.enemies.filter((e) => e.alive && e.def.glass);
  ok('Sela makes a glass clone of every hero at the start', clones.length === 3, clones.length);
  const evS = run(s, 14500);
  ok('...Shatter: the clones burst on the heroes', evS.some((e) => e.type === 'bossAbility' && e.ability.id === 'shatter') && !s.enemies.some((e) => e.alive && e.def.glass)); }
{ const { s, es, h } = mk(['sela']); const se = es[0]; se.hp = se.maxHp = 1e6; const k = h[0]; k.stats.attack = 30;
  s.applyStatus(se, { status: 'reflect', durationMs: 3000 }, se, 'test', []);
  const kHp = k.hp; const ev = []; s.skillHit(k, { damageMultiplier: 2 }, 'x', se, ev);
  ok('...Mirror Ward bounces a skill back on its caster', k.hp < kHp && ev.some((e) => e.type === 'reflect') && !se.statuses.some((x) => x.type === 'reflect')); }

// ---- Vharox
{ const { s, es, h } = mk(['vharox']); const v = es[0]; v.hp = v.maxHp * 0.74;
  const ev = run(s, 100);
  const sprites = s.enemies.filter((e) => e.alive && e.def.id === 'stormSprite');
  ok('Vharox under 75% flies into the sky (cannot be hit) with 3 storm sprites', s.untargetable(v) && sprites.length === 3 && ev.some((e) => e.type === 'skyPhase'));
  const ev1 = run(s, 1100);
  ok('...lightning strikes the squad from above', ev1.some((e) => e.type === 'bossAbility' && e.ability.id === 'lightning'));
  const ev2 = []; for (const sp of sprites) { sp.hp = 0; s.killUnit(sp, ev2, h[0]); }
  run(s, 50).forEach((e) => ev2.push(e));
  ok('...all sprites down: he is GROUNDED, stunned and takes more damage', !s.untargetable(v) && ev2.some((e) => e.type === 'grounded') && s.isStunned(v) && v.statuses.some((x) => x.type === 'mark')); }

// ---- every boss survives a real fight without errors
for (const n of Object.keys(A.bosses)) {
  const { s } = mk(A.bosses[n], Number(n));
  for (const u of s.heroes) { u.stats.attack = 60; }
  let crash = null; try { run(s, 60000, 100); } catch (err) { crash = err; }
  ok(`floor ${n} boss fight runs 60s without errors`, !crash, crash && crash.stack.split('\n').slice(0, 3).join(' | '));
}
