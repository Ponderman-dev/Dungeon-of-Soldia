// The ocean enemies (floors 120+). Mechanics checked here; numbers come from the data. Rules:
// scripts/art/add-enemies-ocean.mjs, src/systems/battle/enemyTraits.js, per-floor roster weights in dungeon.js.
import fs from 'fs';
import { noPerks } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { rosterFor, directFloor } from '../../src/systems/dungeon.js';
import { RULES } from '../art/add-enemies-ocean.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const defs = r('enemies.json'), A = r('dungeons.json').A, IDS = Object.keys(RULES);
let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = (ids, tweak = {}) => {
  const enemyDefs = { ...defs };
  for (const [id, t] of Object.entries(tweak)) enemyDefs[id] = { ...defs[id], ...t };
  const s = new BattleState({ heroDefs: ['knight', 'archer', 'rogue'].map((id) => noPerks(r('heroes.json')).find((h) => h.id === id)), enemyDefs, minionDefs: r('minions.json'), itemDefs: {}, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(ids, 150);
  for (const h of s.heroes) { h.baseStats.health = 1e6; h.baseStats.evasion = 0; }
  s.refreshStats(); for (const h of s.heroes) h.hp = h.maxHp;
  s.placeLines();
  return { s, es, h: s.heroes };
};
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 50) ev.push(...s.update(50)); return ev; };
const freeze = (s) => { for (const u of s.allUnits()) u.timer = -1e9; };
const has = (u, type) => u.statuses.some((x) => x.type === type);
const ab = (id) => defs[id].abilities[0];

ok('all six are in the game data and join the roster on their floor, never before 120', IDS.length === 6 && IDS.every((id) => defs[id] && A.roster.find((e) => e.id === id).from === RULES[id].from && RULES[id].from >= 120));
ok('every move has its wind-up and release clip', IDS.every((id) => (defs[id].abilities || []).every((a) => defs[id].anims[`windup_${a.id}`] && defs[id].anims[`release_${a.id}`])));
ok('no holy attacks, resists or weaknesses', IDS.every((id) => !JSON.stringify([defs[id].damageType, defs[id].hitType, defs[id].weak, defs[id].resists]).includes('holy')));
{
  const w = (n) => rosterFor(A, n).filter((e) => IDS.includes(e.id)).map((e) => e.weight);
  ok('roster weight per floor: more of them in the waters before the Kraken, then back', w(119).length === 0 && w(130).every((x) => x === 300) && w(170).length === 6 && w(170).every((x) => x === 1000) && w(181).every((x) => x === 300));
  const share = (n) => { let sea = 0, all = 0; const mem = {}; for (let i = 0; i < 1500; i++) for (const id of directFloor(A, n, rng, mem, defs)) { all++; if (IDS.includes(id)) sea++; } return sea / all; };
  const a = share(170), b = share(190);
  ok('...so they are most of the enemies there and a part of them after', a > 0.5 && b < 0.45 && b > 0.15, `${a.toFixed(2)} / ${b.toFixed(2)}`);
}
{
  const { s, es, h } = mk(['lanternJelly'], { lanternJelly: { sting: { ...defs.lanternJelly.sting, chance: 100 }, stats: { ...defs.lanternJelly.stats, health: 1e7, evasion: 0 } } });
  const melee = h.find((x) => x.damageType === 'melee'), far = h.find((x) => x.damageType !== 'melee');
  for (let i = 0; i < 20; i++) { s.strike(far, es[0], [], { basic: true }); s.strike(melee, es[0], [], { basic: true, item: true }); }
  const none = !has(far, 'shock') && !has(melee, 'shock');
  for (let i = 0; i < 20 && !has(melee, 'shock'); i++) s.strike(melee, es[0], [], { basic: true });
  ok('Lantern Jelly: shocks a melee hero who hits it, not a shooter and not for item hits', none && has(melee, 'shock'));
}
{
  const { s, es, h } = mk(['harpooner']);
  freeze(s);
  const X = ab('harpooner');
  const ev = []; let far = null;
  while (!ev.some((e) => e.type === 'harpoon') && (s.floorMs || 0) < 9000) { far = h.reduce((a, b) => (s.distance(b, es[0]) > s.distance(a, es[0]) ? b : a)); ev.push(...s.update(50)); }
  const back = far, d0 = s.distance(back, es[0]), hp = back.hp;
  run(s, X.harpoon.hitMs + X.harpoon.pullMs + 100);
  ok('Drowned Harpooner: the harpoon hits the back hero and drags it to the front', ev.some((e) => e.type === 'harpoon' && e.target === back) && back.hp < hp && d0 > 250 && s.distance(back, es[0]) < X.harpoon.gapPx + 45, `${Math.round(d0)} -> ${Math.round(s.distance(back, es[0]))}`);
}
{
  const { s, es } = mk(['harpooner']);
  freeze(s);
  const X = ab('harpooner');
  run(s, X.firstMs + 200);
  s.applyStatus(es[0], { status: 'stun', durationMs: 500 }, s.heroes[0], 't', []);
  const ev = run(s, X.castMs + 500);
  ok('...a stun during the wind-up stops it', ev.some((e) => e.type === 'castCancel') && !ev.some((e) => e.type === 'harpoon'));
}
{
  const { s, es, h } = mk(['reefShark']);
  const full = s.interval(es[0]);
  h[0].hp = h[0].maxHp * 0.4; const one = s.interval(es[0]);
  h[1].hp = h[1].maxHp * 0.4; const two = s.interval(es[0]);
  h[1].alive = false; const dead = s.interval(es[0]);
  ok('Reef Shark: faster for every living hero under half health', one < full && two < one && Math.abs(dead - one) < 1e-6);
}
{
  const { s, es, h } = mk(['deepAngler']);
  freeze(s);
  const X = ab('deepAngler');
  h[1].hp = h[1].maxHp * 0.3;
  run(s, X.firstMs + X.castMs + 100);
  ok('Deep Angler: its light blinds every hero, then it goes for the weakest', h.every((x) => has(x, 'blind')) && es[0].foe === h[1].uid && es[0].hunt.uid === h[1].uid);
  const seen = []; const strike = s.strike; s.strike = function (a, t, e, o) { if (a === es[0]) seen.push(o.multiplier || 1); return strike.call(this, a, t, e, o); };
  s.landAttack(es[0], h[1], []); s.landAttack(es[0], h[1], []);
  ok('...and its next bite on that hero is harder, only that one', seen[0] === X.hunt.biteMultiplier && seen[1] === 1, seen.join());
}
{
  const { s, es, h } = mk(['siren', 'goblin']);
  freeze(s);
  const X = ab('siren');
  run(s, X.firstMs + X.castMs + 100);
  const c = h.find((x) => has(x, 'charm')), friends = h.filter((x) => x !== c);
  ok('Siren: her song charms ONE hero', !!c && friends.every((x) => !has(x, 'charm')));
  ok('...he cannot use skills, does not take move orders, and goes for another hero', !s.canCast(c, 0) && !s.setMove(c.uid, 100, 500) && friends.includes(s.pickTarget(c)));
  const f = s.pickTarget(c), before = f.hp, ev = [];
  s.landAttack(c, f, ev);
  ok("...his hit costs a friend a small share of the friend's health", f.hp < before && before - f.hp <= Math.ceil((f.maxHp * rules.charmedHero.percentPerSec * rules.charmedHero.maxIntervalMs) / 100000) + 1 && ev.some((e) => e.type === 'attack' && e.target === f));
  f.hp = 1; s.landAttack(c, f, []);
  ok('...but never the last blow', f.alive && f.hp === 1);
  c.pending = { target: f, remaining: 1e6 };
  run(s, X.apply[0].durationMs + 100);
  ok('...and when the song ends he drops his swing and fights the enemies again', !has(c, 'charm') && !c.pending && s.enemies.includes(s.pickTarget(c)));
  for (const x of friends) { x.alive = false; }
  es[0].abilities[0].timer = 0;
  const ev2 = run(s, 3000);
  ok('...with one hero left she does not sing', !ev2.some((e) => e.type === 'castStart' && e.unit === es[0]));
}
{
  const { s, es, h } = mk(['siren']);
  freeze(s);
  const X = ab('siren');
  run(s, X.firstMs + 500);
  s.applyStatus(es[0], { status: 'stun', durationMs: 300 }, h[0], 't', []);
  run(s, X.castMs + 500);
  ok('...a stun during the wind-up stops the song', !h.some((x) => has(x, 'charm')));
}
{
  const { s, es, h } = mk(['coralTitan'], { coralTitan: { stats: { ...defs.coralTitan.stats, health: 1e7 } } });
  freeze(s);
  const X = ab('coralTitan');
  for (const x of h) x.stats.crit = 0;
  const hit = () => { const hp = es[0].hp; s.strike(h[0], es[0], [], { multiplier: 100, sure: true }); return hp - es[0].hp; };
  const plain = hit();
  run(s, X.firstMs + X.castMs + 100);
  const y = es[0].y, hidden = hit();
  es[0].timer = 1e6;
  const ev = run(s, 1000);
  ok('Coral Titan: hidden in its shell it takes far less damage, does not move and does not attack', es[0].shelled && hidden < plain * (1 - X.shell.cutPercent / 100) * 1.1 && es[0].y === y && !ev.some((e) => e.type === 'attackStart' && e.attacker === es[0]), `${plain} -> ${hidden}`);
  const ev2 = run(s, X.shell.ms - 1000);
  const open = hit();
  ok('...then it comes out and takes extra', !es[0].shelled && ev2.some((e) => e.type === 'shellOpen') && open > plain * 1.2, String(open));
}
