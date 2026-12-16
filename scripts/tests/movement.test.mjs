// Real movement (BattleState.move, combat.json `movement`): melee fighters walk to their target at a
// steady speed and only attack once in reach; both sides walk towards each other and meet; ranged
// fighters stay put; fighters push apart instead of standing on top of each other; nobody teleports.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = r('combat.json'), M = rules.movement;
const all = noPerks(r('heroes.json'));
const mk = (heroIds = ['knight', 'rogue', 'archer'], enemyIds = ['goblin', 'goblin', 'goblin']) => {
  const s = new BattleState({ heroDefs: heroIds.map((id) => all.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
  const es = s.spawnEnemies(enemyIds, 1);
  for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 1e9; u.stats.evasion = 0; }
  s.placeLines();
  return { s, es, h: s.heroes };
};
const run = (s, ms, each) => { const ev = []; for (let t = 0; t < ms; t += 20) { ev.push(...s.update(20)); if (each) each(); } return ev; };
const starts = (ev, u) => ev.filter((e) => e.type === 'attackStart' && e.attacker === u);

{ const { s, es, h } = mk(['knight'], ['goblin']); const [knight] = h, [g] = es;
  const gap = s.distance(knight, g);
  const ev = run(s, 200);
  ok('a melee hero far away does not hit at once', starts(ev, knight).length === 0);
  ok('...it walks towards the enemy', s.distance(knight, g) < gap);
  const ev2 = run(s, 4000);
  const first = starts(ev2, knight)[0];
  ok('it attacks once it gets there', first && first.hitInMs === rules.attackTiming.hero.swingMs);
  ok('...standing next to the enemy, not on it', s.inReach(knight, g) && s.distance(knight, g) > M.separateX * 0.8, s.distance(knight, g).toFixed(0));
  ok('hero ends below the enemy (face to face)', knight.y > g.y); }

{ const { s, es, h } = mk(['knight'], ['goblin']); const [knight] = h, [g] = es;
  const k0 = { x: knight.x, y: knight.y }, g0 = { x: g.x, y: g.y };
  run(s, 4000);
  const kMoved = Math.hypot(knight.x - k0.x, knight.y - k0.y), gMoved = Math.hypot(g.x - g0.x, g.y - g0.y);
  ok('both melee fighters walk and meet in the middle', kMoved > 60 && gMoved > 60 && Math.abs(kMoved - gMoved) < 60, `${kMoved.toFixed(0)} / ${gMoved.toFixed(0)}`); }

{ const { s, es, h } = mk(['knight'], ['goblin']); const [knight] = h;
  const y0 = knight.y; run(s, 500);
  const speed = ((y0 - knight.y) / 500) * 1000;
  ok('walk speed is walkSpeedPxPerSec', Math.abs(speed - M.walkSpeedPxPerSec) < 5, speed.toFixed(0)); }

{ const { s, h } = mk(); const archer = h[2]; const x0 = archer.x, y0 = archer.y;
  run(s, 3000);
  ok('a ranged hero stays in its spot', Math.hypot(archer.x - x0, archer.y - y0) < 1); }

// No teleporting: nobody ever moves faster than walking + pushing apart, also when targets die.
{ const { s, es, h } = mk(); let worst = 0; const last = new Map();
  const limit = ((M.walkSpeedPxPerSec + M.separatePushPerSec) * 20) / 1000 + 0.5;
  run(s, 6000, () => {
    for (const u of [...h, ...es]) { const p = last.get(u); if (p && u.alive && !u.knock) worst = Math.max(worst, Math.hypot(u.x - p.x, u.y - p.y)); last.set(u, { x: u.x, y: u.y }); }
    if (es[0].alive && s.heroes[0].foe === es[0].uid && Math.random() < 0.05) { const ev = []; s.killUnit(es[0], ev); }
  });
  ok('nobody moves faster than it can walk (no teleport)', worst <= limit, `${worst.toFixed(2)} <= ${limit.toFixed(2)}`); }

// A crowd spreads out: after a while nobody stands on top of anyone.
{ const { s, es, h } = mk(['knight', 'rogue', 'archer'], ['goblin', 'goblin', 'goblin']);
  run(s, 5000);
  const units = [...h, ...es]; let closest = Infinity;
  for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) closest = Math.min(closest, Math.hypot((units[i].x - units[j].x) / M.separateX, (units[i].y - units[j].y) / M.separateY));
  ok('fighters do not stand on top of each other', closest > 0.8, closest.toFixed(2)); }

// When its enemy dies a melee hero walks to the next one (it does not hit from afar).
{ const { s, es, h } = mk(['knight'], ['goblin', 'goblin']); const [knight] = h;
  run(s, 4000); const foe = es.find((e) => e.uid === knight.foe); const other = es.find((e) => e !== foe);
  const ev = []; s.killUnit(foe, ev);
  let hitFromAfar = false;
  run(s, 3000, () => {}); // walks over
  const ev2 = run(s, 2000);
  for (const e of ev2) if (e.type === 'attackStart' && e.attacker === knight && !s.inReach(knight, e.target)) hitFromAfar = true;
  ok('after its enemy dies it walks to the next and hits it there', !hitFromAfar && starts(ev2, knight).some((e) => e.target === other) && s.inReach(knight, other)); }

// Fear: back to its own spot. Knockback: pushed towards its own side.
{ const { s, es } = mk(['knight'], ['goblin']); const [g] = es;
  run(s, 1500); const y = g.y;
  s.applyStatus(g, { status: 'fear', durationMs: 3000 }, s.heroes[0], 'x', []);
  run(s, 400);
  ok('a feared enemy walks back towards its spot', g.y < y); }
{ const { s, es } = mk(['knight'], ['goblin']); const [g] = es;
  run(s, 1500); const y = g.y;
  s.applyStatus(g, { status: 'knockback', durationMs: 0 }, s.heroes[0], 'x', []);
  s.update(M.knockbackMs);
  ok('a knocked-back enemy is pushed up (towards its side)', g.y < y - M.knockbackPx * 0.5, `${(y - g.y).toFixed(0)}`); }

// Targets: enemies go for the NEAREST hero (melee or ranged), melee keep their opponent.
{ const { s, es, h } = mk();
  ok('left enemy takes the left hero, middle the middle, right the right', s.pickTarget(es[0]) === h[0] && s.pickTarget(es[1]) === h[1] && s.pickTarget(es[2]) === h[2]); }
{ const { s, es, h } = mk(['knight', 'rogue', 'archer'], ['goblin', 'goblin']);
  ok('with 2 enemies they take the nearest heroes: left and right', s.pickTarget(es[0]) === h[0] && s.pickTarget(es[1]) === h[2]); }
{ const { s, es } = mk(); const t = s.pickTarget(es[0]);
  let same = true; for (let i = 0; i < 50; i++) if (s.pickTarget(es[0]) !== t) same = false;
  ok('an enemy keeps its opponent', same); }
{ const { s, es, h } = mk(); h[0].alive = false; h[1].alive = false;
  ok('no melee heroes left: enemies go for the back line', s.pickTarget(es[0]) === h[2]); }
{ const { s, es, h } = mk(); s.setFocus(es[2].uid);
  ok('tap focus: the melee hero goes for the tapped enemy', s.pickTarget(h[0]) === es[2]); }

// Once standing at its enemy, attack speed alone sets how often it hits.
{ const { s, es, h } = mk(['knight'], ['goblin']); const [knight] = h, [g] = es;
  g.stats.attack = 0; run(s, 4000);
  const n = run(s, 10000).filter((e) => e.type === 'attack' && e.attacker === knight).length;
  const expected = 10000 / s.interval(knight);
  ok('attack speed sets how often a melee hero hits once there', Math.abs(n - expected) <= 1, `${n} vs ${expected.toFixed(1)}`); }

// `speed` = its OWN walking pace (the scene hops only then): a fighter that is only shoved has speed 0
// (bug: Grukk, jostled by his goblins, hung mid-hop and looked like he floated).
{ const { s, es, h } = mk(['knight'], ['goblin']); const [knight] = h, [g] = es;
  run(s, 200);
  ok('a walking fighter has its walking speed', Math.abs(knight.speed - M.walkSpeedPxPerSec) < 1, String(knight.speed));
  g.stats.attack = 0; run(s, 4000);
  knight.x = g.x + 1; knight.y = g.y; knight.pending = { target: g }; // busy swinging, standing on the goblin: only pushed
  s.move(20);
  ok('a fighter that is only shoved has speed 0', knight.moving && knight.speed === 0, `${knight.moving} ${knight.speed}`); }

// A BIG attacker swings from its own edge (reach grows with both sizes): a boss walking at a hero stops outside
// the push-apart oval instead of walking into him and being shoved out again (overlapping, jittering).
for (const bossId of ['grukk', 'frost_warden', 'ignatius']) {
  const { s, es, h } = mk(['knight'], [bossId]); const [knight] = h, [boss] = es;
  knight.stats.attack = 0; boss.stats.attack = 0; knight.x = 60; // the knight stands near the left wall
  let moves = 0;
  const pin = () => { knight.x = 60; knight.y = M.layout.heroY; knight.knock = null; }; // he stays put (Cleaver Charge knocks him back)
  run(s, 6000, pin); run(s, 2000, () => { pin(); if (boss.speed > 0) moves++; }); // its own steps
  const k = ((boss.size || 1) + 1) / 2;
  const d = Math.hypot((boss.x - knight.x) / (M.separateX * k), (boss.y - knight.y) / (M.separateY * s.tallY(boss, knight)));
  ok(`${bossId} stops at the hero's edge, not inside him`, s.inReach(boss, knight) && d >= 0.95, d.toFixed(2));
  ok(`...and stands still there (no walk-in / push-out jitter)`, moves < 5, String(moves)); }

// Minions make way (user, floor 40 Brood Mother: a crowd of skeletons/imps kept the Berserker away and shoved the boss
// around): a melee hero gets through its own minion crowd to the boss, and small fighters never push a boss.
{ const heroes = r('heroes.json');
  const s = new BattleState({ heroDefs: ['berserker', 'necromancer'].map((id) => heroes.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), minionDefs: r('minions.json'), statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: (() => { let x = 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })() });
  const [boss] = s.spawnEnemies(['brood_mother'], 40);
  s.placeLines(); s.startFloor();
  const [ber, nec] = s.heroes;
  for (let i = 0; i < 10; i++) s.spawnMinion(nec, { kind: 'greater', minion: ['skeleton', 'imp', 'rat'][i % 3], key: 'm' + i }, []);
  const tough = () => { for (const u of [...s.heroes, boss, ...s.minions]) u.hp = u.maxHp = 1e9; };
  const pin = () => { tough(); for (const e of s.enemies) if (e.alive && e !== boss) s.killUnit(e, []); s.setFocus(boss.uid); };
  run(s, 3000, pin);
  let inReach = 0, steps = 0;
  run(s, 6000, () => { pin(); steps++; if (s.inReach(ber, boss)) inReach++; });
  ok('a melee hero gets through its own minion crowd to the boss', inReach / steps > 0.95, `${((100 * inReach) / steps).toFixed(0)}% of the time in reach`);
  boss.casting = true; // busy: it stands still, so any move is a shove
  const b0 = { x: boss.x, y: boss.y };
  run(s, 2000, pin);
  const shoved = Math.hypot(boss.x - b0.x, boss.y - b0.y);
  ok('small fighters never push the boss', shoved < 1, shoved.toFixed(1) + 'px'); }

// NO SHOVING (movement.walkersYield): a fighter that stands still is a wall for one that walks. The walker stops at
// it and goes around; before, it leaned on it and pushed it further and further across the floor.
{ const shove = (yieldOn) => {
    const s = new BattleState({ heroDefs: ['knight', 'berserker'].map((id) => all.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules: { ...rules, movement: { ...M, walkersYield: yieldOn } }, damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
    const [g] = s.spawnEnemies(['goblin'], 1);
    const [knight, zerk] = s.heroes;
    for (const u of [knight, zerk, g]) { u.hp = u.maxHp = 1e9; u.stats.evasion = 0; }
    s.place(g, 195, 400); s.place(knight, 195, 400 + M.reachY - 6); s.place(zerk, 197, 700); // the knight fights; the Berserker comes up right behind him
    const k0 = { x: knight.x, y: knight.y }, g0 = { x: g.x, y: g.y };
    let overlap = 0;
    const ev = run(s, 6000, () => { overlap = Math.max(overlap, 1 - Math.hypot((zerk.x - knight.x) / M.separateX, (zerk.y - knight.y) / M.separateY)); });
    return { knight: Math.hypot(knight.x - k0.x, knight.y - k0.y), goblin: Math.hypot(g.x - g0.x, g.y - g0.y), hits: starts(ev, zerk).length, reach: s.inReach(zerk, g), overlap };
  };
  const now = shove(true), old = shove(false);
  ok('a walking fighter does not shove one that stands and fights', now.knight < 3 && now.goblin < 3, `knight ${now.knight.toFixed(1)}px, goblin ${now.goblin.toFixed(1)}px (old way ${old.knight.toFixed(0)}px)`);
  ok('...the old way did shove him (the rule is what stops it)', old.knight > now.knight + 5);
  ok('...it goes AROUND him and fights too', now.reach && now.hits > 0, `${now.hits} swings`);
  ok('...and never wades into his body', now.overlap < 0.25, now.overlap.toFixed(2)); }

// A crowd with no room left: the ones at the back wait for a gap instead of leaning on the front row.
{ const crowd = (yieldOn, seed) => {
    let x = seed >>> 0; // mulberry32: a fixed seed = the same fight every time, and different seeds really differ
    const rng = () => { x = (x + 0x6d2b79f5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    Math.random = rng; // some rolls use Math.random directly: seed those too
    const s = new BattleState({ heroDefs: [all.find((h) => h.id === 'knight')], enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules: { ...rules, movement: yieldOn ? M : { ...M, walkersYield: false, walkBodyShare: 1, spotRing: 0, seniorMs: 0 } }, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
    const es = s.spawnEnemies(Array(10).fill('goblin'), 1);
    for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 1e9; u.stats.evasion = 0; }
    s.placeLines();
    run(s, 4000); // the first ones have arrived
    let waited = false, shoved = 0;
    const last = new Map();
    run(s, 8000, () => { for (const u of [...s.heroes, ...es]) { // shoved = moved while not walking itself
      if (u.wait > 0) waited = true;
      const p = last.get(u);
      if (p && !u.speed) shoved += Math.hypot(u.x - p.x, u.y - p.y);
      last.set(u, { x: u.x, y: u.y }); } });
    return { waited, shoved: shoved / (es.length + 1), inReach: es.filter((e) => s.inReach(e, s.heroes[0])).length, n: es.length };
  };
  const avg = (yieldOn) => { const runs = (process.env.SEEDS ? process.env.SEEDS.split(",").map(Number) : [1, 8, 12, 23, 31]) /* 8 and 23: two of the rarer, busier crowd fights (about 1 in 10) */.map((seed) => crowd(yieldOn, seed)); if (process.env.SPREAD) console.log(yieldOn, runs.map((c) => c.shoved.toFixed(1)).join(" ")); return { ...runs[0], waited: runs.some((c) => c.waited), shoved: runs.reduce((a, c) => a + c.shoved, 0) / runs.length, worst: Math.max(...runs.map((c) => c.shoved)) }; };
  const realRandom = Math.random;
  const now = avg(true), old = avg(false);
  Math.random = realRandom;
  ok('enemies with no way through stop and wait for a gap', now.waited && now.inReach < now.n, `${now.inReach} of ${now.n} in reach`);
  ok('...so the crowd is hardly pushed around', now.shoved < M.separateX / 4 && now.shoved < old.shoved / 3, `${now.shoved.toFixed(1)}px each vs old ${old.shoved.toFixed(1)}px`);
  ok('...even in the busiest of these fights', now.worst < M.separateX / 3 && now.worst < old.shoved / 4, `${now.worst.toFixed(1)}px each`); }

// NOBODY BEHIND A BOSS: a hero that ends up above a boss's feet line is walked back down to it (bosses face down).
{ const s = new BattleState({ heroDefs: [all.find((h) => h.id === 'knight')], enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
  const [boss] = s.spawnEnemies(['brood_mother'], 1);
  for (const u of [...s.heroes, boss]) { u.hp = u.maxHp = 1e9; }
  s.placeLines();
  const hero = s.heroes[0];
  hero.x = boss.x - 90; hero.y = boss.y - 90; // put behind her
  run(s, 2500);
  ok('a hero behind a boss is walked back to her front line', hero.y >= boss.y - M.bossFrontPx - 1, `hero ${Math.round(hero.y)} boss ${Math.round(boss.y)}`); }


// SESSION 72 (user: 'enemies or heroes could not reach their target; the no-push fix misfired'): standing fighters were
// solid walls two bodies wide. Now a walker squeezes through the gap between them (walkBodyShare), walks to a FREE SPOT
// around its target (spotRing), and a newcomer never shoves the ones who already fight (seniorMs).
{ const lineup = ['goblin', 'goblin', 'orcBrute', 'bandit', 'skeletonArcher', 'skeletonArcher'];
  const fight = (movement, seed) => {
    const rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const s = new BattleState({ heroDefs: ['knight', 'berserker'].map((id) => all.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs: {}, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules: { ...rules, movement }, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
    const es = s.spawnEnemies(lineup, 5);
    for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 1e9; u.stats.evasion = 0; }
    s.placeLines();
    run(s, 6000); // everyone is fighting: the front row stands between the heroes and the archers
    const far = [...es].sort((a, b) => s.distance(b, s.heroes[1]) - s.distance(a, s.heroes[1]))[0];
    s.setFocus(far.uid);
    const got = new Set(), last = new Map();
    let shoved = 0;
    run(s, 6000, () => {
      for (const h of s.heroes) if (s.inReach(h, far)) got.add(h);
      for (const e of es) { const p = last.get(e); if (p && !e.speed && !e.knock) shoved += Math.hypot(e.x - p.x, e.y - p.y); last.set(e, { x: e.x, y: e.y }); } });
    return { reached: got.size, shoved: shoved / es.length };
  };
  const sum = (movement) => [100, 101, 102, 103, 104, 105].map((seed) => fight(movement, seed)).reduce((a, c) => ({ reached: a.reached + c.reached, shoved: a.shoved + c.shoved / 6 }), { reached: 0, shoved: 0 });
  const now = sum(M), walls = sum({ ...M, walkBodyShare: 1, spotRing: 0, seniorMs: 0 });
  ok('melee heroes sent at an enemy behind the front row always get there', now.reached === 12, `${now.reached} of 12 (solid walls: ${walls.reached} of 12)`);
  ok('...solid walls kept some of them out (the new rules are what lets them through)', walls.reached < 12);
  ok('...and the enemies are hardly shoved for it', now.shoved < M.separateX / 4, `${now.shoved.toFixed(1)}px each`); }

{ // Heroes with their backs to the bottom wall: only a few enemies fit around one. The others go for the hero that has room.
  const { s, es, h } = mk(['knight', 'berserker'], Array(8).fill('goblin'));
  const [knight, zerk] = h;
  knight.damageType = zerk.damageType = 'ranged'; // both stay where they are
  s.place(knight, 100, M.layout.heroY); s.place(zerk, 300, M.layout.heroY);
  es.forEach((e, i) => s.place(e, 40 + i * 12, 420)); // all of them start above the knight
  run(s, 10000);
  const on = (hero) => es.filter((e) => e.foe === hero.uid && s.inReach(e, hero)).length;
  let overlap = 0;
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) overlap = Math.max(overlap, 1 - Math.hypot((es[i].x - es[j].x) / M.separateX, (es[i].y - es[j].y) / M.separateY));
  ok('enemies with no room around their hero go for one that has room', on(knight) >= 2 && on(zerk) >= 2, `${on(knight)} on the knight, ${on(zerk)} on the other hero`);
  // 0.4 (was 0.25): since holdInReach a fighter is not nudged out of its opponent's reach, so two that hit the same
  // hero at the wall may stay a third inside each other's room (standing still), instead of stuttering in and out.
  ok('...and once settled nobody stands on top of someone else', overlap < 0.4, `overlap ${overlap.toFixed(2)}`); }
