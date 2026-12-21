// New enemies batch 3 (session 77): 14 deep-floor enemies + the Abyss Mite. Mechanics checked here; numbers come
// from the data. Rules: scripts/art/add-enemies-batch3.mjs, src/systems/battle/enemyTraits.js.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { RULES } from '../art/add-enemies-batch3.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const defs = r('enemies.json');
const A = r('dungeons.json').A;
const mk = (ids, floor = 90) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: defs, minionDefs: r('minions.json'), itemDefs: {}, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng: () => 0.99 });
  const es = s.spawnEnemies(ids, floor);
  for (const h of s.heroes) h.baseStats.health = 1e6;
  s.refreshStats(); for (const h of s.heroes) h.hp = h.maxHp;
  s.placeLines();
  return { s, es, h: s.heroes };
};
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 50) ev.push(...s.update(50)); return ev; };
const freeze = (s) => { for (const u of [...s.heroes, ...s.enemies, ...s.minions]) u.timer = -1e9; };
const has = (u, type) => u.statuses.some((x) => x.type === type);
const ab = (id) => defs[id].abilities[0];

ok('every new enemy is in the game data and in the roster on its floor (the Mite only comes from a split)',
  Object.entries(RULES).every(([id, R]) => defs[id] && (R.from === null ? !A.roster.some((e) => e.id === id) : A.roster.find((e) => e.id === id).from === R.from)));
ok('the strong ones come at most one per fight', ['fallenPaladin', 'pitFiend', 'frostRevenant'].every((id) => A.roster.find((e) => e.id === id).max === 1));
ok('the wyverns fly', defs.wyvernWhelp.flying && defs.stormWyvern.flying);
{
  const { es } = mk(['fallenPaladin', 'goblin']);
  ok('hitType: the Fallen Paladin walks in like melee but its hits are dark', es[0].damageType === 'melee' && es[0].hitType === 'dark' && !es[1].hitType);
}
{
  const { s, h } = mk(['bogHag']);
  freeze(s);
  h[1].baseStats.attack = 999; s.refreshStats();
  run(s, ab('bogHag').firstMs + 100);
  ok('Bog Hag: hexes the hero with the highest attack (Weaken)', has(h[1], 'weaken') && !has(h[0], 'weaken') && !has(h[2], 'weaken'));
}
{
  const { s, es, h } = mk(['coilCrawler', 'goblin']);
  for (const x of h) { x.x = es[0].x; x.y = es[0].y + 40; }
  const hp = h[0].hp;
  const ev = []; s.killUnit(es[0], ev);
  ok('Coil Crawler: dies in an electric burst that hurts and shocks the heroes near it', ev.some((e) => e.type === 'deathBurst') && h[0].hp < hp && has(h[0], 'shock'));
}
{
  const { s, es } = mk(['abyssSpawn']);
  const ev = []; s.killUnit(es[0], ev);
  const mites = s.enemies.filter((e) => e.alive && e.def.id === defs.abyssSpawn.split.into);
  ok('Abyss Spawn: splits into its mites when it dies', mites.length === defs.abyssSpawn.split.count);
  const ev2 = []; s.killUnit(mites[0], ev2);
  ok('...and the mites do not split again', s.enemies.filter((e) => e.alive).length === defs.abyssSpawn.split.count - 1);
}
{
  const { s, es } = mk(['fallenPaladin', 'goblin', 'bandit']);
  freeze(s);
  run(s, ab('fallenPaladin').firstMs + 100);
  ok('Fallen Paladin: Dark Aegis shields every OTHER enemy, not itself', has(es[1], 'shield') && has(es[2], 'shield') && !has(es[0], 'shield'));
}
{
  const { s, es, h } = mk(['stormCaller']);
  freeze(s);
  const before = h.map((x) => x.hp);
  const A0 = ab('stormCaller');
  const ev = run(s, A0.firstMs + A0.castMs + 200);
  const hitBy = new Set(ev.filter((e) => e.type === 'attack' && e.attacker === es[0]).map((e) => e.target));
  ok('Storm Caller: Chain Lightning jumps through 1 + jumps different heroes and shocks them', hitBy.size === 1 + A0.chain.jumps && h.every((x, i) => x.hp < before[i] && has(x, 'shock')));
}
{
  const { s, es } = mk(['pitFiend', 'goblin', 'goblin', 'goblin', 'goblin', 'goblin', 'goblin', 'goblin']);
  const atk = es[0].stats.attack, F = defs.pitFiend.feed;
  s.killUnit(es[1], []); s.killUnit(es[2], []);
  ok('Pit Fiend: every other enemy that dies feeds it (+attack)', es[0].feedStacks === 2 && Math.abs(es[0].stats.attack - atk * (1 + (2 * F.percent) / 100)) < 0.01);
  for (let i = 3; i < es.length; i++) s.killUnit(es[i], []);
  ok('...up to its max stacks', es[0].feedStacks === F.max && Math.abs(es[0].stats.attack - atk * (1 + (F.max * F.percent) / 100)) < 0.01);
}
{
  const { s, es, h } = mk(['soulLeech', 'goblin']);
  es[1].x = es[0].x + 40; es[1].y = es[0].y;
  es[1].hp = Math.round(es[1].maxHp / 2);
  const was = es[1].hp;
  const ev = []; s.landAttack(es[0], h[0], ev);
  ok('Soul Leech: its hit heals a hurt enemy near it', es[1].hp > was && ev.some((e) => e.type === 'proc' && e.label === 'Leech!'));
}
{
  const { s, es, h } = mk(['doomHerald']);
  freeze(s);
  const A0 = ab('doomHerald'), D = A0.apply[0];
  run(s, A0.firstMs + A0.castMs + 100);
  const doomed = h.find((x) => x.statuses.some((st) => st.fuse));
  ok('Doom Herald: puts a fused Doom on a hero', !!doomed);
  es[0].abilityClock = -1e9; for (const a of es[0].abilities || []) a.timer = 1e9;
  const ev = run(s, D.durationMs + 200);
  ok('...when the Doom runs out it goes off (DOOM!)', ev.some((e) => e.type === 'proc' && e.label === 'DOOM!' && e.target === doomed));
  const t = mk(['doomHerald']);
  freeze(t.s);
  run(t.s, A0.firstMs + A0.castMs + 100);
  t.s.killUnit(t.es[0], []);
  const ev2 = run(t.s, D.durationMs + 200);
  ok('...killing the Herald first lifts its Dooms: nothing goes off', !t.h.some((x) => x.statuses.some((st) => st.fuse)) && !ev2.some((e) => e.label === 'DOOM!'));
}
{
  const { s, es, h } = mk(['stormWyvern']);
  freeze(s);
  const ev = run(s, ab('stormWyvern').firstMs + 100);
  const b = ev.find((e) => e.type === 'blink');
  ok('Storm Wyvern: swoops onto a back-line hero and shocks it', b && Math.hypot(es[0].x - b.target.x, es[0].y - b.target.y) < 60 && has(b.target, 'shock'));
}
{
  const { s, es, h } = mk(['frostRevenant']);
  h[0].x = es[0].x; h[0].y = es[0].y + 50;
  h[2].x = es[0].x + 300; h[2].y = es[0].y + 300;
  s.killUnit(es[0], []);
  ok('Frost Revenant: freezes the heroes near it when it dies (not the far ones)', has(h[0], 'freeze') && !has(h[2], 'freeze'));
}
