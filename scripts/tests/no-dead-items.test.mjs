// NO DEAD ITEMS (session 75, user: 'every run is not wasted'): items that needed an element / status / shield / taunt
// now switch themselves on with a small built-in effect. Checked on a plain melee hero (Knight) with no other items.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const eff = (id, pred) => itemDefs[id].effects.find(pred);
const mk = (id, rng = () => 0.99, n = 3) => {
  const heroDefs = noPerks(r('heroes.json'));
  const s = new BattleState({ heroDefs: ['knight', 'rogue', 'archer'].map((h) => heroDefs.find((d) => d.id === h)), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(Array(n).fill('goblin'), 1);
  for (const e of es) { e.hp = e.maxHp = 1e9; e.stats.resist = 0; e.weak = []; e.resists = []; e.stats.evasion = 0; }
  s.placeLines();
  const k = s.heroes[0];
  if (id) { s.giveItem(k.uid, id); s.refreshStats(); }
  return { s, es, k, e: es[0] };
};
const has = (u, t) => u.statuses.some((x) => x.type === t);
const hits = (ev, k, type) => ev.filter((x) => x.type === 'attack' && x.attacker === k && x.damageType === type).length;

// ELEMENT ITEMS
{ const { s, k, e } = mk('eclipse_idol'); const ev = []; let n = 0;
  while (!ev.some((x) => x.label === 'Black hole!') && n++ < 200) s.landAttack(k, e, ev);
  ok('Eclipse Idol: a plain hero\'s attacks carry dark and open a black hole', n < 200, `${n} attacks`); }
for (const id of ['frozen_thunderbolt', 'storm_furnace']) {
  const every = eff(id, (x) => x.every).every;
  const { s, k, e } = mk(id); let ev = [];
  for (let i = 1; i < every; i++) s.landAttack(k, e, ev);
  ok(`${id}: no spark before the ${every}th attack`, hits(ev, k, 'electric') === 0);
  ev = []; s.landAttack(k, e, ev);
  ok(`...the ${every}th attack throws one electric spark (lightning)`, hits(ev, k, 'electric') === 1 && ev.some((x) => x.type === 'projectile' && x.kind === 'lightning'));
  if (id === 'storm_furnace') ok('...which adds fire + Burn', hits(ev, k, 'fire') >= 1 && has(e, 'burn'));
  else ok('...which adds ice + Chill', hits(ev, k, 'ice') >= 1 && has(e, 'chill'));
}
{ const { s, k, e } = mk('frozen_thunderbolt'); const ev = [];
  for (let i = 0; i < 12; i++) s.landAttack(k, e, ev);
  ok('Frozen Thunderbolt: alone, the sparks shatter within 12 attacks', ev.some((x) => x.label === 'Thunderbolt!')); }
{ const every = eff('chain_of_night', (x) => x.special === 'chainOfNightEvery').percent, plain = eff('chain_of_night', (x) => x.special === 'chainOfNightPlain').percent;
  const need = Math.round(every * 100 / plain);
  const { s, k, e } = mk('chain_of_night'); const ev = [];
  for (let i = 1; i < need; i++) s.landAttack(k, e, ev);
  ok(`Chain of Night: plain attacks count as ${plain}%: nothing before attack ${need}`, !ev.some((x) => x.itemId === 'chain_of_night'));
  s.landAttack(k, e, ev);
  ok(`...attack ${need} sends the chain`, ev.some((x) => x.itemId === 'chain_of_night')); }
{ const { s, k, e } = mk('frozen_demon_head'); s.landAttack(k, e, []);
  ok('Frozen Demon Head: a plain attack carries ice and fills the Head', k.iceStore > 0); }
for (const [id, status] of [['grave_frost', 'chill'], ['frostfire_core', 'chill'], ['shatter_hammer', 'chill'], ['ghastly_fire', 'burn'], ['blood_chalice', 'bleed'], ['plague_flask', 'poison']]) {
  const p = eff(id, (x) => x.proc === 'onAttack' && x.apply);
  const a = mk(id, () => 0); a.s.landAttack(a.k, a.e, []);
  const b = mk(id, () => 0.99); b.s.landAttack(b.k, b.e, []);
  ok(`${id}: ${p.chance}% on attack: ${status}`, has(a.e, status) && !has(b.e, status));
}
{ const a = mk('frostfire_core', () => 0); a.s.landAttack(a.k, a.e, []);
  ok('...Frostfire Core\'s chill also Burns', has(a.e, 'burn')); }
{ const seen = new Set();
  for (const v of [0.01, 0.5, 0.95]) { const { s, k, e } = mk('catalyst_vial', () => v); s.rollProcs(k, 'onAttack', [], { target: e, hit: true, force: true }); const got = ['burn', 'poison', 'bleed'].filter((t) => has(e, t)); if (got.length === 1) seen.add(got[0]); }
  ok('Catalyst Vial: the proc gives ONE random Burn / Poison / Bleed', seen.size === 3, [...seen].join()); }

// OTHER ITEMS
{ const { k } = mk('lost_clerics_grimoire');
  ok('Lost Cleric\'s Grimoire: the holder regenerates (fills the grimoire)', k.specials.regen === eff('lost_clerics_grimoire', (x) => x.special === 'regen').percent); }
{ const every = eff('gag_rune', (x) => x.every).every;
  const { s, k, e } = mk('gag_rune'); for (let i = 1; i < every; i++) s.landAttack(k, e, []);
  const before = has(e, 'stun'); s.landAttack(k, e, []);
  ok(`Gag Rune: every ${every}th attack stuns`, !before && has(e, 'stun')); }
{ const { s, k } = mk('spiked_aegis'); s.startFloor([]);
  ok('Spiked Aegis: a shield at the start of every fight', k.statuses.some((x) => x.type === 'shield' && x.amount > 0)); }
{ const { s, k, es } = mk('spite_mail'); const every = eff('spite_mail', (x) => x.special === 'spiteTaunt').percent;
  for (const x of es) { x.x = k.x + 50; x.y = k.y; }
  s.startFloor([]);
  ok('Spite Mail: the fight starts with nearby enemies taunted by the holder', es.every((x) => s.tauntedBy(x) === k));
  for (const x of es) x.statuses = x.statuses.filter((st) => st.type !== 'taunt');
  s.tickSpite(k, every - 100, []);
  ok('...not again before 15s', !es.some((x) => s.tauntedBy(x) === k));
  s.tickSpite(k, 100, []);
  ok('...and again after 15s', es.every((x) => s.tauntedBy(x) === k)); }
{ const { s, k, es } = mk('spite_mail'); for (const x of es) { x.x = k.x + 900; x.y = k.y; }
  s.startFloor([]); const far = !es.some((x) => s.tauntedBy(x) === k);
  es[0].x = k.x + 50; s.tickSpite(k, 16, []);
  ok('...enemies out of reach at the start: it stays ready and taunts as soon as one comes close', far && s.tauntedBy(es[0]) === k); }
{ const cap = eff('eclipse_idol', (x) => x.special === 'eclipseHitCap').percent;
  const { s, k, e } = mk('eclipse_idol'); s.strike(k, e, [], { damageType: 'dark', multiplier: 5 });
  ok(`Eclipse Idol: one big dark hit fills at most ${cap}% of attack (Necromage: 5-7 hits)`, Math.abs(k.voidStore - (k.stats.attack * cap) / 100) < 1e-6, `${k.voidStore}`); }
