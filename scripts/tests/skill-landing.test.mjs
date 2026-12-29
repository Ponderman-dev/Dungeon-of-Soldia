// WHEN skill hits and thrown shots land (BattleState.skillLanding / landLater / throwStrike): the damage counts when the
// hit is SEEN landing, so the enemy lives (and the squad keeps fighting) until then. Times are read from combat.json.
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { frozenItems } from './util.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } }, F = rules.skillFx, heroes = r('heroes.json');
const skills = Object.fromEntries(Object.entries(r('skills.json')).map(([k, v]) => [k, { ...v, castMs: 0, ...(v.rotation ? { rotation: v.rotation.map((x) => ({ ...x, castMs: 0 })) } : {}) }]));
const mk = (ids, n = 3) => {
  const s = new BattleState({ heroDefs: ids.map((id) => ({ ...heroes.find((h) => h.id === id), perk: undefined })), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs: loadItems(frozenItems()), skillDefs: skills, statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 1e6; u.stats.evasion = u.stats.crit = 0; }
  s.placeLines();
  es.forEach((e, i) => { e.x = 180 + i * 25; e.y = 400; });
  return { s, es, h: s.heroes, a: s.heroes[0] };
};
const STEP = 10;
// Only the delayed hits run (no walking, no basic attacks): { t, e } for every skill hit of `a`, t = ms after the cast.
const land = (s, a, first, ms = 1500, each = null) => {
  const out = first.map((e) => ({ t: 0, e }));
  for (let t = STEP; t <= ms; t += STEP) { const ev = []; if (each) each(t, ev); s.tickDelays(STEP, ev); out.push(...ev.map((e) => ({ t, e }))); }
  return out.filter((x) => x.e.type === 'attack' && x.e.attacker === a);
};
const near = (t, ms) => Math.abs(t - ms) < STEP * 1.5;

// ---- every hero's attack skill whose look has a hit time
for (const def of heroes) {
  const id = def.skills.attack, sk = skills[id];
  for (const [i, spell] of (sk.rotation || [sk]).entries()) {
    const L = F.look[sk.rotation ? `${id}:${spell.short}` : id], ms = spell.random ? F.flask.hitMs : L && !spell.channel && !spell.holyNova ? L.hitMs : 0;
    if (!ms || spell.channel) continue;
    const { s, a } = mk([def.id]); a.skills[0].rotation = i;
    const got = land(s, a, s.castSkill(a.uid, 0), ms + 60);
    ok(`${spell.name}: nothing at the cast, the first hit after ${ms}ms`, got.length && near(got[0].t, ms), got.map((x) => x.t).join());
  }
}
{ const { s, a } = mk(['mage'], 4); a.skills[0].rotation = skills.mage_rotation.rotation.findIndex((x) => x.short === 'CL');
  const L = F.look['mage_rotation:CL'], t = land(s, a, s.castSkill(a.uid, 0)).map((x) => x.t);
  ok('Chain Lightning jumps from enemy to enemy, staggerMs apart', t.length === 4 && t.every((x, i) => near(x, L.hitMs + L.staggerMs * i)), t.join()); }
// ---- heals arrive when they are seen to
const healsAt = (s, first, ms = 900) => { const out = first.map((e) => ({ t: 0, e })); for (let t = STEP; t <= ms; t += STEP) { const ev = []; s.tickDelays(STEP, ev); out.push(...ev.map((e) => ({ t, e }))); } return out.filter((x) => x.e.type === 'heal'); };
{ const { s, a, h } = mk(['cleric', 'knight']); h[1].hp = 10; const ev = s.castSkill(a.uid, 0), before = h[1].hp, got = healsAt(s, ev);
  ok('Holy Nova heals when its light lands, not at the cast', before === 10 && got[0].e.unit === h[1] && near(got[0].t, F.look.holy_nova.hitMs) && h[1].hp > 10, got.map((x) => x.t).join()); }
{ const { s, a, h } = mk(['cleric', 'knight']); h[1].hp = 10; s.castSkill(a.uid, 0); const ev = s.endFloor();
  ok('...a heal on its way when the floor is won is given at once, only once', h[1].hp > 10 && ev.some((e) => e.type === 'heal') && healsAt(s, []).length === 0); }
{ const { s, a, h } = mk(['cleric', 'knight']); h[1].hp = 10; s.castSkill(a.uid, 0); h[1].hp = 0; h[1].alive = false;
  ok('...and does nothing for a hero who fell meanwhile', healsAt(s, []).every((x) => x.e.unit !== h[1]) && h[1].hp === 0); }
{ const { s, a, h } = mk(['alchemist', 'knight']); h[1].hp = 10; const slot = a.skills.find((x) => x.kind === 'support'), sk = skills[slot.id], ev = [];
  const heal = { ...sk, random: { ...sk.random, pool: sk.random.pool.filter((f) => f.heal) } }, buff = { ...sk, random: { ...sk.random, pool: sk.random.pool.filter((f) => !f.heal) } };
  s.throwFlask(a, heal, slot.id, new Set(), ev); const before = h[1].hp, got = healsAt(s, ev);
  ok('Healing Flask heals as it shatters', before === 10 && got.length && near(got[0].t, F.flask.hitMs), got.map((x) => x.t).join());
  const ev2 = []; s.throwFlask(a, buff, slot.id, new Set(), ev2); ok('...speed and shield flasks work at once', ev2.some((e) => e.type === 'status')); }
{ const { s, a, es, h } = mk(['cleric', 'knight']); h[1].hp = 10; h[1].x = es[1].x; h[1].y = es[1].y + 20;
  const got = land(s, a, s.castSkill(a.uid, 0)), W = F.wave.holy_nova;
  ok('...its smites come down one by one after it', got.length === 3 && got.every((x, i) => near(x.t, W.hitMs + W.staggerMs * i)), got.map((x) => x.t).join()); }
{ const { s, a } = mk(['archer']), ev = s.castSkill(a.uid, 0); s.tickCasting(a, 1, ev);
  const got = land(s, a, ev, F.wave.arrow_rain.hitMs + 20);
  ok('Arrow Rain: a wave hits when its arrows are down', got.length && got.every((x) => near(x.t, F.wave.arrow_rain.hitMs)), got.map((x) => x.t).join()); }

// ---- the last enemy lives until the hit, and the others fight on meanwhile
{ const { s, a, es } = mk(['necromancer'], 1); es[0].hp = 5; s.castSkill(a.uid, 0);
  ok('Death Coil on the last enemy: it is still alive while the coil flies', es[0].alive && !s.allEnemiesDead());
  land(s, a, [], F.look.death_coil3.hitMs + STEP);
  ok('...and dead when it lands', !es[0].alive && s.allEnemiesDead()); }
{ const { s, a, es, h } = mk(['necromancer', 'knight'], 1); h[1].x = es[0].x; h[1].y = es[0].y + 30; h[1].timer = 1e4;
  s.castSkill(a.uid, 0); const ev = [];
  for (let t = 0; t < F.look.death_coil3.hitMs; t += STEP) ev.push(...s.update(STEP));
  ok('...a hero next to it keeps attacking meanwhile', ev.some((e) => e.type === 'attackStart' && e.attacker === h[1])); }

// ---- its target died on the way
{ const { s, a, es } = mk(['necromancer']); s.focusUid = es[0].uid;
  const got = land(s, a, s.castSkill(a.uid, 0), 600, (t, ev) => { if (t === 100) s.killUnit(es[0], ev, null); });
  ok('a one-enemy skill turns to the nearest other enemy', got.length === 1 && got[0].e.target === es[1]); }
{ const { s, a, es } = mk(['samurai']);
  const got = land(s, a, s.castSkill(a.uid, 0), 900, (t, ev) => { if (t === 100) s.killUnit(es[0], ev, null); });
  ok('an area skill just misses the dead one', got.length === 2 && got.every((x) => x.e.target !== es[0])); }

// ---- the caster fell on the way
{ const { s, a, es } = mk(['necromancer', 'knight']); a.specials.lifesteal = 50;
  const got = land(s, a, s.castSkill(a.uid, 0), 600, (t) => { if (t === 100) { a.hp = 0; a.alive = false; } });
  ok('it still lands, and does not heal the fallen caster', got.length === 1 && a.hp === 0); }

// ---- what the last hit does is not lost when the floor ends right then
{ const { s, a, es } = mk(['samurai']); for (const e of es) e.hp = 5;
  const all = []; s.castSkill(a.uid, 0); const cd = a.skills[0].cooldownLeft;
  while (es.some((e) => e.alive) && all.length < 500) { const ev = []; s.tickDelays(STEP, ev); all.push(...ev, 0); }
  ok('Wind Cutter killing the last enemy still cuts its cooldown', a.skills[0].cooldownLeft < cd); }
{ const { s, a, es } = mk(['samurai']); s.castSkill(a.uid, 0); s.endFloor();
  ok('a hit still in the air is dropped with the floor', land(s, a, []).length === 0); }

// ---- thrown shots
for (const kind of ['knife', 'arrow', 'greenfire', 'crescent']) {
  const ms = rules.attackTiming.shotMs[kind], { s, a, es } = mk(['archer']), ev = [];
  let after = 0; s.throwStrike(a, es[0], kind, ev, { multiplier: 1 }, () => after++);
  const shot = ev.find((e) => e.type === 'projectile'), got = land(s, a, ev);
  ok(`${kind}: drawn at once, hits after ${ms}ms`, shot && shot.ms === ms && got.length === 1 && near(got[0].t, ms) && after === 1);
}
