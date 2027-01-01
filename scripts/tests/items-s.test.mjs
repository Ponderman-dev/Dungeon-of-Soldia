// Item rounds of sessions 18, 24 and 31-33: the old per-batch test files in one file. Each block below is one old file, with its own helpers.
import fs from 'fs';
import { noPerks, frozenItems, plainRules } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
const FREEZE_AT = JSON.parse(fs.readFileSync(new URL('../../src/data/statuses.json', import.meta.url))).chill.freezeAt;

// ================= was items-s.test.mjs =================
{
// Session 18 items. Thunderstruck (legendary, electric): 5% on attack, a circle grows under the strongest enemy, then a giant bolt hits it
// (can't be dodged) and sets off the holder's on-hit items. One circle at a time, never stacks.
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems()), rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const spec = itemDefs.thunderstruck.effects[0].thunderstruck;
const mk = (rng = () => 0.99) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(['goblin', 'orcBrute', 'goblin'], 1);
  for (const e of es) { e.stats.defense = 0; e.stats.resist = 0; e.stats.evasion = 0; e.weak = []; e.resists = []; e.flying = false; }
  s.placeLines();
  for (const u of s.heroes) { u.baseStats.attack = 100; u.baseStats.crit = 0; }
  s.refreshStats();
  return { s, es, k: s.heroes[0] };
};
const force = (s, k, target) => { const ev = []; s.rollProcs(k, 'onAttack', ev, { target, hit: true, force: true }); return ev; };
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 20) ev.push(...s.update(20)); return ev; };

ok('Thunderstruck exists: legendary, electric, offered once per run', itemDefs.thunderstruck.rarity === 'legendary' && itemDefs.thunderstruck.provides.includes('electric') && itemDefs.thunderstruck.oncePerRun);
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'thunderstruck');
  for (const e of es) e.hp = e.maxHp = 1e7;
  es[1].maxHp = 2e7; es[1].hp = 2e7;
  force(s, k, es[0]);
  ok('the circle goes under the STRONGEST enemy (most max health), not the one hit', s.thunders.length === 1 && s.thunders[0].target === es[1]);
  force(s, k, es[0]);
  ok('...only one circle at a time', s.thunders.length === 1);
  const early = run(s, spec.delayMs - 100).filter((e) => e.type === 'thunderstruck');
  ok('...nothing hits before the circle is full', early.length === 0);
  const before = es[1].hp, ev = run(s, 200);
  const bolt = ev.filter((e) => e.type === 'thunderstruck'), hit = ev.find((e) => e.type === 'attack' && e.attacker === k && e.target === es[1] && e.damageType === 'electric');
  ok('...then the bolt hits it', bolt.length === 1 && hit && before - es[1].hp >= hit.result.amount * 0.99, `${hit && hit.result.amount}`);
  const { s: s0, es: e0, k: k0 } = mk(); e0[1].hp = e0[1].maxHp = 2e7; const plain = s0.strike(k0, e0[1], [], { multiplier: spec.damageMultiplier, damageType: 'electric' }).amount;
  ok('...for the data\'s multiplier of attack', hit && Math.abs(hit.result.amount / plain - 1) < 0.06, `${hit && hit.result.amount} vs ${plain}`); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'thunderstruck'); for (const e of es) { e.hp = e.maxHp = 1e7; e.stats.evasion = 100; }
  force(s, k, es[0]); const ev = run(s, spec.delayMs + 100);
  ok('the bolt can\'t be dodged', ev.some((e) => e.type === 'attack' && e.attacker === k && e.damageType === 'electric' && !e.result.dodged)); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'thunderstruck'); s.giveItem(k.uid, 'frost_charm'); for (const e of es) e.hp = e.maxHp = 1e7;
  force(s, k, es[0]); const ev = run(s, spec.delayMs + 100);
  ok('the bolt sets off on-hit items (Frost Charm\'s ice hit)', ev.some((e) => e.type === 'attack' && e.attacker === k && e.damageType === 'ice'));
  ok('...but never a new Thunderstruck from its own bolt', s.thunders.length === 0); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'thunderstruck'); for (const e of es) e.hp = e.maxHp = 1e7; es[1].hp = es[1].maxHp = 2e7;
  force(s, k, es[0]); es[1].hp = 0; es[1].alive = false; const ev = run(s, spec.delayMs + 100);
  ok('if the marked enemy dies first, the bolt hits the next strongest', ev.some((e) => e.type === 'thunderstruck' && e.target !== es[1] && e.target.alive)); }
{ const { s, es, k } = mk(); s.giveItem(k.uid, 'thunderstruck'); s.giveItem(k.uid, 'thunderstruck');
  ok('two copies still roll ONE chance (does not stack)', k.procs.filter((p) => p.itemId === 'thunderstruck').length === 1); }
// Guardian's Banner (epic, squad): every living hero gets its defense and resist while the holder lives
{ const { s, k } = mk(); const eff = itemDefs.guardians_banner.effects, def = eff.find((e) => e.stat === 'defense').flat, res = eff.find((e) => e.stat === 'resist').flat;
  const before = s.heroes.map((h) => [h.stats.defense, h.stats.resist]); s.giveItem(k.uid, 'guardians_banner');
  ok('Guardian\'s Banner: all 3 heroes get its defense and resist', s.heroes.every((h, i) => h.stats.defense === before[i][0] + def && h.stats.resist === before[i][1] + res), JSON.stringify(s.heroes.map((h) => [h.stats.defense, h.stats.resist])));
  const fall = (state) => { state.heroes[0].alive = false; state.heroes[0].hp = 0; state.refreshStats(); return [state.heroes[1].stats.defense, state.heroes[1].stats.resist]; };
  const { s: s0 } = mk(); const plain = fall(s0), got = fall(s);
  ok('...and lose it when the holder falls (same as a squad without it)', got[0] === plain[0] && got[1] === plain[1], JSON.stringify([plain, got])); }
// Assault Breastplate (epic): +defense for the holder, and EVERY enemy has less defense (aura, per copy) while it lives
{ const eff = itemDefs.assault_breastplate.effects, def = eff.find((e) => e.stat === 'defense').flat, shred = eff.find((e) => e.special === 'assaultShred').percent;
  const hitWith = (n, enemyDef = 40, dead = false, early = false) => { const { s, es, k } = mk(); for (let i = 0; i < n; i++) s.giveItem(k.uid, 'assault_breastplate'); es[1].stats.defense = enemyDef; es[1].hp = es[1].maxHp = 1e7; s.floorMs = early ? 0 : 1000; if (dead) { k.alive = false; k.hp = 0; } return { s, k, amount: s.strike(s.heroes[1], es[1], [], { damageType: 'melee' }).amount }; };
  const { s: s0, k: k0 } = mk(); const d0 = k0.stats.defense; const { k: k2 } = hitWith(2);
  ok('Assault Breastplate: +defense per copy for its holder', Math.abs(k2.stats.defense - d0 - 2 * def) < 0.01, `${d0} -> ${k2.stats.defense}`);
  const plain = hitWith(0).amount, one = hitWith(1).amount, two = hitWith(2).amount, same = hitWith(0, 40 - shred).amount, same2 = hitWith(0, 40 - 2 * shred).amount;
  ok('...an ALLY\'s hit on an enemy goes through ' + shred + ' less defense per copy', one === same && two === same2 && two > one && one > plain, `${plain} ${one}=${same} ${two}=${same2}`);
  ok('...gone when the holder is dead', hitWith(1, 40, true).amount === plain);
  ok('...not in the first ' + eff.find((e) => e.special === 'assaultDelayMs').percent + 'ms of a floor', hitWith(1, 40, false, true).amount === plain);
  // The next floor's enemies walk in: the aura (and its icon) must wait again, not carry the last floor's time over.
  { const { s, k } = mk(); s.giveItem(k.uid, 'assault_breastplate'); s.floorMs = 60000;
    s.spawnEnemies(['goblin'], 2);
    ok('...off again while the next floor walks in (no early icon)', s.assaultShred() === 0); } }
}

// ================= was items-s.test.mjs =================
{
// Session 24 new items: Riposte Cloak (strike back after a dodge), Last Stand (low health: more damage and speed),
// Harvest Scythe (crits heal). (Killing Mask was cut: lifesteal stacking ran away.)
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(frozenItems());
const val = (id, key) => { const e = itemDefs[id].effects.find((x) => x.special === key || x.stat === key); return e; };
const mk = (rng = () => 0.99) => {
  const s = new BattleState({ heroDefs: noPerks(r('heroes.json')).slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules: r('combat.json'), damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(['goblin'], 1);
  for (const e of es) { e.hp = e.maxHp = 1e7; e.stats.defense = 0; e.stats.resist = 0; e.stats.evasion = 0; e.weak = []; e.resists = []; e.flying = false; }
  s.placeLines();
  for (const u of s.heroes) { u.baseStats.attack = 100; u.baseStats.crit = 0; }
  s.refreshStats();
  return { s, e: es[0], k: s.heroes[0] };
};
const give = (s, u, id, n = 1) => { for (let i = 0; i < n; i++) s.giveItem(u.uid, id); };

// Riposte Cloak
{ const ev = val('riposte_cloak', 'evasion').flat, rip = val('riposte_cloak', 'riposte');
  const { s, k } = mk(); const e0 = k.stats.evasion; give(s, k, 'riposte_cloak', 2);
  ok('Riposte Cloak: +' + ev + ' evasion per copy', Math.abs(k.stats.evasion - e0 - 2 * ev) < 0.01, `${e0} -> ${k.stats.evasion}`);
  ok('...strike back ' + rip.percent + '%, +' + rip.perExtra + '% per extra copy', k.specials.riposte === rip.percent + rip.perExtra, `${k.specials.riposte}`); }
{ const dodge = (withCloak, blockInstead = false) => { const { s, e, k } = mk(() => 0); if (withCloak) give(s, k, 'riposte_cloak');
    k.stats.evasion = blockInstead ? 0 : 50; if (blockInstead) k.specials.block = 100;
    const ev = []; const res = s.strike(e, k, ev, {});
    return { res, back: ev.filter((x) => x.type === 'attack' && x.attacker === k && x.target === e), hp: e.hp }; };
  const a = dodge(true), b = dodge(false), c = dodge(true, true);
  ok('...a dodged hit is answered with a hit on the attacker', a.res.dodged && a.back.length === 1 && a.hp < 1e7, `${a.back.length}`);
  ok('...nothing without the cloak', b.res.dodged && b.back.length === 0);
  ok('...a BLOCKED hit is not answered (dodges only)', c.res.blocked && c.back.length === 0); }
// Last Stand
{ const ls = val('last_stand', 'lastStand'), sp = val('last_stand', 'lastStandSpeed');
  const hit = (hpPct, n) => { const { s, e, k } = mk(); give(s, k, 'last_stand', n); k.hp = (k.maxHp * hpPct) / 100; return { dmg: s.strike(k, e, [], { basic: true }).amount, gap: s.interval(k) }; };
  const plain = hit(20, 0), low = hit(20, 1), high = hit(50, 1), two = hit(20, 2);
  ok('Last Stand: below ' + ls.below + '% health +' + ls.percent + '% damage', Math.abs(low.dmg / plain.dmg - (1 + ls.percent / 100)) < 0.03, `${plain.dmg} ${low.dmg}`);
  ok('...and +' + sp.percent + '% attack speed', Math.abs(plain.gap / low.gap - (1 + sp.percent / 100)) < 0.01, `${plain.gap} ${low.gap}`);
  ok('...nothing above ' + ls.below + '%', high.dmg === hit(50, 0).dmg && high.gap === hit(50, 0).gap);
  ok('...2 copies: +' + (ls.percent + ls.perExtra) + '% damage', Math.abs(two.dmg / plain.dmg - (1 + (ls.percent + ls.perExtra) / 100)) < 0.03, `${two.dmg}`); }
// Harvest Scythe
{ const pct = val('harvest_scythe', 'critHeal').percent;
  const swing = (crit, n = 1) => { const { s, e, k } = mk(() => 0); give(s, k, 'harvest_scythe', n); k.stats.crit = crit ? 100 : 0; k.maxHp = 1e6; k.hp = 1; const res = s.strike(k, e, [], {}); return { got: k.hp - 1, amount: res.amount, crit: res.crit }; };
  const c = swing(true), n = swing(false), c2 = swing(true, 2);
  ok('Harvest Scythe: a crit heals ' + pct + '% of its damage', c.crit && Math.abs(c.got - (c.amount * pct) / 100) <= 1, `${c.amount} -> ${c.got}`);
  ok('...a normal hit heals nothing', !n.crit && n.got === 0);
  ok('...2 scythes: ' + 2 * pct + '%', Math.abs(c2.got - (c2.amount * 2 * pct) / 100) <= 1, `${c2.got}`);
  const cap = val('harvest_scythe', 'critHealCap').percent;
  const { s, e, k } = mk(() => 0); give(s, k, 'harvest_scythe', 5); k.baseStats.attack = 1e5; s.refreshStats(); k.stats.crit = 100; k.hp = 1; s.strike(k, e, [], {});
  ok('...one crit heals at most ' + cap + '% of max health', Math.abs(k.hp - 1 - (k.maxHp * cap) / 100) <= 1, `${k.hp - 1} of ${k.maxHp}`); }
}

// ================= was items-s.test.mjs =================
{
// Session 31/32 item decisions (docs/item-decisions.md, the '[planned]' sections built in session 33).
// These use the REAL items.json and read every number from it (the frozen fixture keeps the older shapes).
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const itemDefs = loadItems(r('items.json'));
const eff = (id, key) => itemDefs[id].effects.find((x) => x.special === key || x.damageBonus === key);
const proc = (id) => itemDefs[id].effects.find((x) => x.proc);
const mk = (enemyIds = ['goblin'], rng = () => 0.99, heroIds = ['knight', 'rogue', 'archer']) => {
  const defs = noPerks(r('heroes.json'));
  const s = new BattleState({ heroDefs: heroIds.map((id) => defs.find((h) => h.id === id)), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules: plainRules(r('combat.json')), damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(enemyIds, 1);
  for (const e of es) { e.hp = e.maxHp = 1e7; e.stats.defense = 0; e.stats.resist = 0; e.stats.evasion = 0; e.weak = []; e.resists = []; e.flying = false; }
  s.placeLines();
  for (const u of s.heroes) { u.baseStats.attack = 100; u.baseStats.crit = 0; u.baseStats.evasion = 0; }
  s.refreshStats();
  return { s, es, e: es[0], k: s.heroes[0], h: s.heroes };
};
const give = (s, u, id, n = 1) => { for (let i = 0; i < n; i++) s.giveItem(u.uid, id); s.refreshStats(); };
const near = (v, t, tol = 0.02) => Math.abs(v / t - 1) < tol;

// ---- batch 1: numbers and small rules ----
// Brawler's Streak: +brawlerStep% per hit in a row, up to brawlerMax.
{ const step = eff('brawlers_streak', 'brawlerStep').percent, max = eff('brawlers_streak', 'brawlerMax').percent;
  const { s, e, k } = mk(); give(s, k, 'brawlers_streak'); const got = [];
  for (let i = 0; i < 8; i++) got.push(s.itemDamageBonus(k, e, { basic: true }));
  ok("Brawler's Streak: +" + step + '% per hit, max +' + max + '%', got[1] === step && got[7] === max, got.join()); }
// Giantslayer's Brand (BIG GAME): bosses AND elites.
{ const b = eff('giantslayers_brand', 'bigGame'); const { s, e, k } = mk(); give(s, k, 'giantslayers_brand', 2);
  const v = () => s.itemDamageBonus(k, e, {});
  const plain = v(); e.elite = { unhit: 0 }; const el = v(); e.elite = null; e.def = { ...e.def, boss: true }; const bo = v();
  ok("Giantslayer's Brand: 0 vs normal, +" + (b.percent + b.perExtra) + '% vs elites and bosses (2 brands)', plain === 0 && el === b.percent + b.perExtra && bo === el, `${plain} ${el} ${bo}`);
  ok('...the boss wind-up part is gone', !k.specials.bossWindup); }
// Heart of the Beast: first copy +10% health and 2% regen, extra copies only flat health + 0.5% regen; x2 when low.
{ const { s, k } = mk(); const base = k.maxHp; give(s, k, 'heart_of_the_beast'); const one = k.maxHp, r1 = k.specials.regen; give(s, k, 'heart_of_the_beast'); const two = k.maxHp, r2 = k.specials.regen;
  const flat = itemDefs.heart_of_the_beast.effects.find((x) => x.stat === 'health' && x.flat).flat;
  ok('Heart of the Beast: 1 copy +' + flat + ' and +10% health, 2% regen', Math.abs(one - (base + flat + base * 0.1)) <= 1 && r1 === 2, `${base} -> ${one}, ${r1}`);
  ok('...2nd copy: only +' + flat + ' health and +0.5% regen', Math.abs(two - one - flat) <= 1 && r2 === 2.5, `${two - one}, ${r2}`);
  const tick = (frac) => { k.hp = Math.round(k.maxHp * frac); const h0 = k.hp; s.update(1000); return (k.hp - h0) / k.maxHp; };
  ok('...DESPERATE: regen x2 below 30% health', near(tick(0.2) / tick(0.6), 2, 0.05), `${tick(0.2)} ${tick(0.6)}`); }
// Heart Charm: +winHeal% on the floor-win heal per charm.
{ const w = eff('heart_charm', 'winHeal').percent; const { s, k } = mk(); give(s, k, 'heart_charm', 2); k.hp = 1;
  s.winHeal(25); ok('Heart Charm: +' + w + '% floor-win heal per charm (25 -> ' + (25 + 2 * w) + '%)', Math.abs(k.hp - 1 - Math.round((k.maxHp * (25 + 2 * w)) / 100)) <= 1, `${k.hp}`);
  ok('...regen ' + eff('heart_charm', 'regen').percent + '%/s per charm', k.specials.regen === 2 * eff('heart_charm', 'regen').percent); }
// Second Wind Flask heals its (new) %.
{ const pct = eff('second_wind_flask', 'secondWind').percent; const { s, k } = mk(); give(s, k, 'second_wind_flask'); k.hp = Math.round(k.maxHp * 0.25);
  s.dealDamage(k, Math.round(k.maxHp * 0.1), []); ok('Second Wind Flask heals ' + pct + '%', near(k.hp / k.maxHp, 0.15 + pct / 100, 0.05), `${(k.hp / k.maxHp).toFixed(2)}`); }
// Catalyst Vial: +dotDamage% to the holder's burns/poison/bleed.
{ const d = eff('catalyst_vial', 'dotDamage').percent; const dot = (n) => { const { s, e, k } = mk(); if (n) give(s, k, 'catalyst_vial', n); s.applyStatus(e, { status: 'bleed', durationMs: 4000, damageMultiplier: 1 }, k, 't', []); return e.statuses.find((x) => x.type === 'bleed').damage; };
  ok('Catalyst Vial: bleed +' + d + '% per vial', near(dot(1), dot(0) * (1 + d / 100)) && near(dot(2), dot(0) * (1 + (2 * d) / 100)), `${dot(0)} ${dot(1)} ${dot(2)}`); }
// Serrated Edge: extra copy = more chance AND more bleed damage.
{ const p = proc('serrated_edge'); const { s, e, k } = mk([ 'goblin' ], () => 0); give(s, k, 'serrated_edge', 3);
  const pr = k.procs.find((x) => x.itemId === 'serrated_edge'); s.rollProcs(k, 'onAttack', [], { target: e, hit: true });
  const b = e.statuses.find((x) => x.type === 'bleed'); const { s: s1, e: e1, k: k1 } = mk(['goblin'], () => 0); give(s1, k1, 'serrated_edge'); s1.rollProcs(k1, 'onAttack', [], { target: e1, hit: true });
  const b1 = e1.statuses.find((x) => x.type === 'bleed');
  ok('Serrated Edge: 3 copies = ' + (p.chance + 2 * p.chancePerExtra) + '% chance, bleed +' + 2 * p.apply[0].damagePerExtraPercent + '%', pr.chance === p.chance + 2 * p.chancePerExtra && near(b.damage, b1.damage * (1 + (2 * p.apply[0].damagePerExtraPercent) / 100), 0.05), `${pr.chance} ${b1.damage} -> ${b.damage}`); }
// Thunderstruck: each extra copy +damagePerExtra to the bolt; it can drop more than once now.
{ const t = proc('thunderstruck').thunderstruck; const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'thunderstruck', 2);
  s.rollProcs(k, 'onAttack', [], { target: e, hit: true }); const th = (s.thunders || [])[0];
  ok('Thunderstruck: 2 copies = ' + Math.round((t.damageMultiplier + t.damagePerExtra) * 100) + '% bolt', th && Math.abs(th.spec.damageMultiplier - (t.damageMultiplier + t.damagePerExtra)) < 1e-9, th && th.spec.damageMultiplier);
  ok('...no longer once per run', !itemDefs.thunderstruck.oncePerRun); }
// Metronome: every Nth basic attack +X%, +perExtra per extra copy.
{ const m = eff('metronome', 'metronome'), every = eff('metronome', 'metronomeEvery').percent; const { s, e, k } = mk(); give(s, k, 'metronome', 2); const got = [];
  for (let i = 0; i < every * 2; i++) got.push(s.metronomeBeat(k, e, []));
  ok('Metronome: every ' + every + 'rd attack, 2 copies +' + (m.percent + m.perExtra) + '%', got[every - 1] === m.percent + m.perExtra && got[every * 2 - 1] === got[every - 1] && got.filter((x) => x).length === 2, got.join()); }
// Soul Lantern: health, attack, attack speed % and FLAT defense.
{ const every = r('combat.json').soulLantern.every; const { s, k } = mk(); give(s, k, 'soul_lantern'); const a0 = k.stats.attackEfficiency, d0 = k.stats.defense;
  for (let i = 0; i < every * 3; i++) s.soulLanternKill(); ok('Soul Lantern: ' + every * 3 + ' kills = +3% attack speed and +3 flat defense', k.lanternGain === 3 && near(k.stats.attackEfficiency, a0 + k.baseStats.attackEfficiency * 0.03, 0.01) && Math.abs(k.stats.defense - d0 - 3) < 1e-6, `${a0}->${k.stats.attackEfficiency} ${d0}->${k.stats.defense}`); }
// Minion upkeep: no defense part any more.
ok('Minion upkeep: the defense part is 0', r('combat.json').minions.upkeepDefensePercent === 0);
// Bombs: Fire Bombs burn; Poison Bombs are NO element (plain damage, plain poison, never in the mix penalty).
{ const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'fire_bombs'); const ev = []; s.rollProcs(k, 'onAttack', ev, { target: e, hit: true }); s.tickDelays(5000, ev);
  ok('Fire Bombs: the bomb also Burns', e.statuses.some((x) => x.type === 'burn')); }
{ const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'poison_bombs'); const ev = []; s.rollProcs(k, 'onAttack', ev, { target: e, hit: true }); s.tickDelays(5000, ev);
  const hit = ev.find((x) => x.type === 'attack' && x.target === e); const p = e.statuses.find((x) => x.type === 'poison');
  ok('Poison Bombs: plain (physical) damage and a plain poison', hit && r('damageTypes.json')[hit.damageType].category === 'physical' && p && r('damageTypes.json')[p.damageType].category === 'physical', `${hit && hit.damageType} ${p && p.damageType}`);
  ok('...never counts as an element', !(itemDefs.poison_bombs.provides || []).includes('dark')); }
// Ember Charm (the fire charm; was Kindling): every attack adds a fire hit.
{ const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'ember_charm'); const ev = []; s.rollProcs(k, 'onAttack', ev, { target: e, hit: true });
  ok('Ember Charm: adds a fire hit on attack', ev.some((x) => x.type === 'attack' && x.target === e && x.damageType === 'fire')); }

// ---- batch 2: elements ----
const lost = (e) => 1e7 - e.hp;
const flush = (s, ev = []) => { for (let i = 0; i < 20; i++) s.tickDelays(100, ev); return ev; };
const per = r('combat.json').elementMix.penaltyPerExtraPercent;
// Fused pairs: Ghastly Fire (fire + dark) and Frozen Thunderbolt (electric + ice) count as one element.
{ const cut = (ids) => { const { s, k } = mk(); for (const id of ids) give(s, k, id); return k.elementCut; };
  ok('Fused pairs: Ember Charm + Ghastly Fire = 1 element (no cut)', cut(['ember_charm', 'ghastly_fire']) === 0);
  ok('...+ Frost Charm = 2 elements (-' + per + '%)', cut(['ember_charm', 'ghastly_fire', 'frost_charm']) === per);
  ok('...Storm Charm + Frozen Thunderbolt = 1 element', cut(['storm_charm', 'frozen_thunderbolt']) === 0);
  ok('...minion items never count', cut(['ember_charm', 'wisp_lantern']) === 0 && cut(['ember_charm', 'fire_imp_brazier', 'frost_charm']) === per); }
// Euclid of Elements (session 74): +X% per element the hero HAS (negative cut), +perExtra per element per extra copy.
{ const eu = eff('euclid_of_elements', 'euclid'); const c = (n) => { const { s, k } = mk(); for (const id of ['ember_charm', 'frost_charm', 'storm_charm', 'shadow_charm']) give(s, k, id); give(s, k, 'euclid_of_elements', n); return -k.elementCut; };
  ok('Euclid: 4 elements, 1 copy = +' + 4 * eu.percent + '%, 2 copies = +' + 4 * (eu.percent + eu.perExtra) + '%', c(1) === 4 * eu.percent && c(2) === 4 * (eu.percent + eu.perExtra), `${c(1)} ${c(2)}`); }
// ...element damage fills a gauge; full = ELEMENTAL BARRAGE: one ball per element the hero has, each hits up to 3 enemies + its status.
{ const fill = eff('euclid_of_elements', 'prismFill').percent;
  const { s, es, k } = mk(['goblin', 'goblin'], () => 0.5); give(s, k, 'ember_charm'); give(s, k, 'frost_charm'); give(s, k, 'euclid_of_elements');
  const ev = []; let n = 0; while (!ev.some((x) => x.label === 'Elemental barrage!') && n++ < 200) s.landAttack(k, es[0], ev);
  const proc = ev.find((x) => x.label === 'Elemental barrage!');
  ok('Euclid: element hits fill the gauge (' + fill + '% of attack), then a barrage of fire + ice balls (the hero\'s elements)', n < 200 && proc && proc.elements.join() === 'fire,ice' && k.prismStore === 0, `${n} ${proc && proc.elements}`);
  const before = lost(es[1]); const ev2 = flush(s);
  const types = new Set(ev2.filter((x) => x.type === 'attack' && x.target === es[1]).map((x) => x.damageType));
  const shots = ev2.filter((x) => x.type === 'projectile' && String(x.kind).startsWith('comet_'));
  ok('...each comet ricochets: it flies from the hero to one enemy, then from that enemy to the next', shots.some((x) => x.from === k) && shots.some((x) => x.from !== k && es.includes(x.from)) && shots.every((x) => x.ms > 0), shots.map((x) => x.kind + ':' + (x.from === k ? 'hero' : 'foe')).join());
  ok('...each ball hits several enemies (the other goblin too) with its element and status', lost(es[1]) > before && types.has('fire') && types.has('ice') && es[1].statuses.some((x) => x.type === 'burn') && es[1].statuses.some((x) => x.type === 'chill'), `${[...types]}`);
  const { s: s2, e: e2, k: k2 } = mk(); give(s2, k2, 'euclid_of_elements'); const ev3 = []; for (let i = 0; i < 50; i++) s2.landAttack(k2, e2, ev3);
  const p3 = ev3.find((x) => x.label === 'Elemental barrage!');
  ok('...a hero with no element still fills it with Euclid\'s own fire hit (session 75): a fire barrage', p3 && p3.elements.join() === 'fire', `${p3 && p3.elements}`); }
// Cinder Cloak (BURNING SKIN): + resist, melee attackers burn.
{ const { s, e, k } = mk(); const r0 = k.stats.resist; give(s, k, 'cinder_cloak'); e.damageType = 'melee'; s.strike(e, k, [], {});
  ok('Cinder Cloak: +' + itemDefs.cinder_cloak.effects[0].flat + ' resist, a melee attacker is Burned', k.stats.resist - r0 === itemDefs.cinder_cloak.effects[0].flat && e.statuses.some((x) => x.type === 'burn'));
  ok('...it is rare now', itemDefs.cinder_cloak.rarity === 'rare'); }
// Magma Core (ERUPTION): no fire hit; when a Burn ends the enemy explodes.
{ const { s, es, k } = mk(['goblin', 'goblin']); give(s, k, 'magma_core'); for (const e of es) { e.x = 100; e.y = 100; }
  ok('Magma Core: no fire rider any more', !s.riders(k).length);
  s.applyStatus(es[0], { status: 'burn', durationMs: 1000, damageMultiplier: 0.01, damageType: 'fire' }, k, 't', []);
  const ev = []; for (let t = 0; t < 1200; t += 50) ev.push(...s.update(50));
  ok('...when the Burn ends the enemy ERUPTS and hits its neighbour', ev.some((x) => x.label === 'Eruption!') && lost(es[1]) > 0, `${lost(es[1])}`); }
// Frost Mantle (FROST SKIN): + defense, EVERY melee attacker gets 1 Chill.
{ const { s, e, k } = mk(['goblin'], () => 0.99); const d0 = k.stats.defense; give(s, k, 'frost_mantle'); e.damageType = 'melee';
  for (let i = 0; i < FREEZE_AT - 1; i++) s.strike(e, k, [], {});
  ok('Frost Mantle: +15 defense, every melee hit chills (no roll)', k.stats.defense - d0 === 15 && s.stacks(e, 'chill') === FREEZE_AT - 1, `${s.stacks(e, 'chill')}`); }
// Frozen Demon Head: fire/electric/dark ITEM hits turn to ice at half damage.
{ const pct = eff('frozen_demon_head', 'demonHeadItem').percent;
  const hit = (dh) => { const { s, e, k } = mk(); if (dh) give(s, k, 'frozen_demon_head'); k.damageBonus = {}; e.resists = []; const ev = []; s.strike(k, e, ev, { damageType: 'fire', multiplier: 1, item: true }); return { lost: lost(e), type: (ev.find((x) => x.type === 'attack') || {}).damageType }; };
  const a = hit(false), b = hit(true);
  ok('Frozen Demon Head: a fire ITEM hit lands as ice at ' + pct + '%', b.type === 'ice' && b.lost > 0 && b.lost < a.lost, `${a.lost} -> ${b.lost} ${b.type}`); }
// Chill Band (session 69): a CHANCE to add 1 Chill per attack, and its only bonus is ice damage.
{ const pr = itemDefs.chill_band.effects.find((x) => x.proc), ib = itemDefs.chill_band.effects.find((x) => x.damageBonus === 'ice');
  const roll = (r) => { const { s, e, k } = mk(['goblin'], () => r); give(s, k, 'chill_band', 2); e.hp = e.maxHp = 1e6; s.landAttack(k, e, []); return { st: s.stacks(e, 'chill'), k, s }; };
  const hit = roll(0), miss = roll(0.99);
  ok('Chill Band: no ice rider', !hit.s.riders(hit.k).length);
  ok('...a lucky attack adds 1 Chill (' + pr.chance + '%, 2 bands still 1)', hit.st === 1, String(hit.st));
  ok('...an unlucky attack adds none', pr.chance < 100 && miss.st === 0, String(miss.st));
  ok('...+' + ib.percent + '% ice damage per band', hit.k.damageBonus.ice === ib.percent * 2, JSON.stringify(hit.k.damageBonus));
  ok('...no "deal less damage" part any more', !itemDefs.chill_band.effects.some((x) => x.special === 'numbingCold')); }
// Kinetic Coil v2: dodges only, charges kept, at 3 the next attack is a lightning strike.
{ const kc = eff('kinetic_coil', 'kineticCoil'); const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'kinetic_coil', 2);
  k.stats.evasion = 100; s.strike(e, k, [], {}); s.strike(e, k, [], {});
  k.stats.evasion = 0; s.rng = () => 0.99; s.landAttack(k, e, []);
  ok('Kinetic Coil: charges are NOT spent below ' + kc.count, k.floor.coil === 2 && !s.coilReady(k));
  s.rng = () => 0; k.stats.evasion = 100; s.strike(e, k, [], {}); k.stats.evasion = 0;
  ok('...at ' + kc.count + ' charges the weapon is ready', s.coilReady(k));
  s.rng = () => 0.99; const ev = []; const h0 = lost(e); s.landAttack(k, e, ev); const hit = ev.find((x) => x.type === 'attack' && x.attacker === k);
  const rider = hit.result.riders.find((rd) => rd.damageType === 'electric');
  ok('...the next attack is a LIGHTNING strike (+' + (kc.percent + kc.perExtra) + '% electric) and the charges reset', ev.some((x) => x.label === 'Lightning!') && rider && near(rider.amount, k.stats.attack * (kc.percent + kc.perExtra) / 100, 0.05) && k.floor.coil === 0, `${rider && rider.amount}`);
  const { s: b, e: be, k: bk } = mk(['goblin'], () => 0); give(b, bk, 'kinetic_coil'); bk.stats.evasion = 0; bk.specials.block = 100; b.strike(be, bk, [], {});
  ok('...a BLOCK no longer stores a charge', !bk.floor.coil); }
// Reaper's Bell (HAUNTING SPIRITS): no element, a spirit haunts another enemy (weaken, silence, armor break), max 3.
{ const rb = eff('reapers_bell', 'reaperBell'); ok("Reaper's Bell: no element", !(itemDefs.reapers_bell.provides || []).some((t) => ['fire', 'ice', 'electric', 'dark'].includes(t)));
  const { s, es, k } = mk(['goblin', 'goblin', 'goblin', 'goblin', 'goblin', 'goblin'], () => 0); give(s, k, 'reapers_bell');
  const ev = []; s.onKill(k, es[0], ev, []);
  const t = es.find((e) => e !== es[0] && e.statuses.some((x) => x.type === 'weaken'));
  ok('...a kill sends a spirit: the haunted enemy is weakened, silenced and armor-broken', t && ['silence', 'armorBreak'].every((x) => t.statuses.some((st) => st.type === x)) && ev.some((x) => x.label === 'Haunt!'));
  for (let i = 0; i < 5; i++) s.onKill(k, es[0], [], []);
  ok('...max ' + eff('reapers_bell', 'hauntMax').percent + ' spirits at once', s.spirits.length === eff('reapers_bell', 'hauntMax').percent && new Set(s.spirits.map((x) => x.target)).size === s.spirits.length);
  const { s: s2, es: es2, k: k2 } = mk(['goblin', 'goblin']); give(s2, k2, 'reapers_bell'); es2[1].def = { ...es2[1].def, boss: true }; s2.rng = () => 0; s2.onKill(k2, es2[0], [], []);
  ok('...a boss is not silenced (the rest still applies)', !es2[1].statuses.some((x) => x.type === 'silence') && es2[1].statuses.some((x) => x.type === 'weaken'));
  const { s: s3, es: es3, k: k3 } = mk(['goblin', 'goblin'], () => 0.99); give(s3, k3, 'reapers_bell'); s3.onKill(k3, es3[0], [], []);
  ok('...' + rb.percent + '% chance (a high roll: nothing)', !s3.spirits.length); }

// ---- batch 3: minions, defense, banners, cleave, fear ----
const M = r('combat.json').minions;
// Overseer's Whistle: see whistle.test.mjs (reworked in session 59).
// Necro Crown: +38% minions, kill skeletons in their own group, with their own max; extra crowns make them stronger, not more.
{ const t = mk(['goblin', 'goblin']); give(t.s, t.k, 'necro_crown'); t.s.placeLines(); const L = t.s.rules.movement.layout, v = t.es[0]; v.x = 200; v.y = L.heroY - 180;
  v.hp = 0; t.s.killUnit(v, [], t.k); const sk = t.s.minions.find((m) => m.capGroup === 'crown');
  ok('Necro Crown: the skeleton rises where the enemy died', !!sk && Math.abs(sk.x - 200) < 1 && Math.abs(sk.y - (L.heroY - 180)) < 1, sk && `${sk.x},${sk.y}`); }
{ const c = eff('necro_crown', 'necroCrownSkeletons'); const { s, es, k } = mk(['goblin', 'goblin']); give(s, k, 'necro_crown');
  ok('Necro Crown: +' + eff('necro_crown', 'boneCharm').percent + '% minion health and attack', s.minionBoost().bone === eff('necro_crown', 'boneCharm').percent);
  for (let i = 0; i < 10; i++) s.onKill(s.heroes[1], es[0], [], []);
  const sk = s.minions.filter((m) => m.capGroup === 'crown');
  ok('...every squad kill raises a skeleton, max ' + c.percent, sk.length === c.percent, `${sk.length}`);
  give(s, k, 'necro_crown'); for (let i = 0; i < 10; i++) s.onKill(s.heroes[1], es[0], [], []);
  const crown = () => s.minions.filter((m) => m.capGroup === 'crown');
  ok('...an extra crown adds no skeletons', crown().length === c.percent, `${crown().length}`);
  const bone = eff('necro_crown', 'boneCharm').percent, pow = eff('necro_crown', 'necroCrownPower').percent, u = crown()[0], lvl = 1 + ((u.def.holderLevelPercent || 0) * ((k.level || 1) - 1)) / 100;
  const want = (n) => Math.round(u.rawStats.health * (1 + (bone * n) / 100) * lvl * (1 + (pow * (n - 1)) / 100));
  ok('...it makes them ' + pow + '% stronger', u.maxHp === want(2), `${u.maxHp} vs ${want(2)}`);
  give(s, s.heroes[1], 'necro_crown'); ok("...a crown on another hero counts too", crown()[0].maxHp === want(3), `${crown()[0].maxHp} vs ${want(3)}`); }
// 6 minions per hero at most (crown skeletons not counted).
{ const { s, k } = mk(); give(s, k, 'rat_cage', 9); give(s, k, 'overseers_whistle', 9); const src = k.minionSources.find((x) => x.key === 'rat_cage');
  for (let i = 0; i < 12; i++) s.spawnMinion(k, src, []);
  ok('At most ' + M.maxPerHero + ' minions per hero', s.minions.filter((m) => m.holderUid === k.uid).length === M.maxPerHero, `${s.minions.length}`); }
// Every minion gets half its holder's matching damage bonus (Rats: +melee).
{ const { s, k } = mk(); give(s, k, 'rat_cage'); give(s, k, 'sharp_edge'); const rat = s.spawnMinion(k, k.minionSources.find((x) => x.key === 'rat_cage'), []);
  ok("Minions get " + M.holderBonusShare * 100 + "% of the holder's +damage for their type (rat: +melee)", near(rat.damageBonus.melee, k.damageBonus.melee * M.holderBonusShare, 0.001), `${rat.damageBonus.melee}`); }
ok('Fire Imp Brazier is rare now', itemDefs.fire_imp_brazier.rarity === 'rare');
// Mimic Chest: only below 50% health.
{ const { s, e, k } = mk(['goblin'], () => 0); give(s, k, 'mimic_chest'); s.onHeroHit(k, []);
  ok('Mimic Chest: nothing above ' + eff('mimic_chest', 'mimic').below + '% health', !s.minions.length);
  k.hp = k.maxHp * 0.3; s.onHeroHit(k, []); ok('...a Mimic below it', s.minions.length === 1); }
// Phoenix: revives once per floor at 50%.
{ const { s, k } = mk(); give(s, k, 'phoenix_hatchling'); const src = k.minionSources.find((x) => x.key === 'phoenix_hatchling'); const ph = s.spawnMinion(k, src, []);
  ph.hp = 0; s.killUnit(ph, []); ok('Phoenix: comes back once per floor at ' + r('minions.json').phoenix.reviveOncePerFloor + '%', ph.alive && near(ph.hp, ph.maxHp * 0.5, 0.05));
  ph.hp = 0; s.killUnit(ph, []); ok('...the second death is for real', !ph.alive); }
// Minion upkeep: per summon item, no defense part; the Shield Totem is free.
{ const { s, k } = mk(); const d0 = k.stats.defense, a0 = k.stats.attackEfficiency; give(s, k, 'gargoyle_idol'); s.spawnMinion(k, k.minionSources.find((x) => x.key === 'gargoyle_idol'), []);
  ok('Upkeep: attack speed only (no defense part)', k.stats.defense === d0 && k.stats.attackEfficiency < a0, `${d0}->${k.stats.defense} ${a0}->${k.stats.attackEfficiency}`); }
// Shield Totem: a greater minion that never attacks, in front of the heroes (in the gap left of the middle hero, session 50); every hero blocks while it stands; no upkeep.
{ const tb = eff('shield_totem', 'totemBlock'); const { s, es, k, h } = mk(); const a0 = k.stats.attackEfficiency; give(s, k, 'shield_totem', 2);
  const t = s.spawnMinion(k, k.minionSources.find((x) => x.key === 'shield_totem'), []);
  const L = r('combat.json').movement.layout;
  ok('Shield Totem: a totem stands in front of the heroes, beside the centre', t && t.def.object && Math.abs(t.x - (L.width / 2 + r('combat.json').minions.totemSidePx)) < 1 && t.y < L.heroY);
  ok('...EVERY hero blocks ' + 2 * tb.percent + '% (2 copies)', h.every((x) => x.specials.block === 2 * tb.percent), h.map((x) => x.specials.block).join());
  ok('...no upkeep', k.stats.attackEfficiency === a0);
  const ev = []; for (let i = 0; i < 40; i++) ev.push(...s.update(50)); ok('...it never attacks', !ev.some((x) => x.type === 'attackStart' && x.attacker === t));
  t.hp = 0; s.killUnit(t, []); ok('...when it falls the block is gone', h.every((x) => !x.specials.block)); }
// Buckler: holder-only block 5% per copy.
{ const b = eff('emergency_buckler', 'block'); const { s, k, h } = mk(); give(s, k, 'emergency_buckler', 3);
  ok('Buckler: ' + 3 * b.percent + '% block with 3 (holder only), no kill shield', k.specials.block === 3 * b.percent && !h[1].specials.block && !k.specials.killShield && itemDefs.emergency_buckler.name === 'Buckler'); }
// Spite Mail: no reflect; while taunting +defense +resist and heals per hit taken.
{ const { s, es, k } = mk(); give(s, k, 'spite_mail'); const r0 = k.stats.resist; s.applyStatus(es[0], { status: 'taunt', durationMs: 5000 }, k, 't', []); s.tickTaunting(k);
  ok('Spite Mail: taunting = +' + eff('spite_mail', 'spiteResist').percent + ' resist too', k.taunting && k.stats.resist - r0 === eff('spite_mail', 'spiteResist').percent);
  k.hp = Math.round(k.maxHp / 2); es[0].stats.attack = 1; const ev = []; s.strike(es[0], k, ev, {});
  ok('...a hit taken heals ' + eff('spite_mail', 'spiteHeal').percent + '% max health', ev.some((x) => x.type === 'heal' && x.unit === k), ev.map((x) => x.type).join());
  ok('...no reflect', !k.specials.spiteReflect); }
// War Banner: steady squad attack speed aura.
{ const w = itemDefs.war_banner.effects[0].percent; const { s, k, h } = mk(); const a = h.map((x) => x.stats.attackEfficiency); give(s, k, 'war_banner', 2);
  ok('War Banner: the whole squad +' + 2 * w + '% attack speed (2 copies)', h.every((x, i) => near(x.stats.attackEfficiency, a[i] + x.baseStats.attackEfficiency * 0.02 * w * (s.squadItemMult ? s.squadItemMult() : 1), 0.02)), h.map((x, i) => `${a[i]}->${x.stats.attackEfficiency}`).join()); }
// Conqueror's Flag: the holder's kills heal the OTHER heroes.
{ const c = eff('conquerors_flag', 'conqueror'); const { s, es, k, h } = mk(); give(s, k, 'conquerors_flag'); for (const x of h) x.hp = Math.round(x.maxHp / 2);
  const k0 = k.hp, o0 = h[1].hp; s.onKill(k, es[0], [], []);
  ok("Conqueror's Flag: a kill heals the others " + c.percent + '%, not the holder', k.hp === k0 && Math.abs(h[1].hp - o0 - (h[1].maxHp * c.percent) / 100) <= 1, `${h[1].hp - o0}`);
  const o1 = h[1].hp; s.onKill(h[2], es[0], [], []); ok("...another hero's kill: nothing", h[1].hp === o1); }
// Sweeping Strap (CLEAVE): every 3rd melee attack hits all enemies in front.
{ const sw = eff('sweeping_strap', 'sweep'), every = eff('sweeping_strap', 'sweepEvery').percent;
  const { s, es, k } = mk(['goblin', 'goblin', 'goblin'], () => 0.99); give(s, k, 'sweeping_strap', 2); k.damageType = 'melee';
  for (const e of es) { e.x = k.x; e.y = k.y - 40; }
  const hits = []; for (let i = 0; i < every; i++) { const ev = []; s.landAttack(k, es[0], ev); hits.push(ev.some((x) => x.type === 'sweep')); }
  ok('Cleave: only every ' + every + 'rd melee attack', hits.join() === [...Array(every - 1).fill(false), true].join(), hits.join());
  ok('...it hits every enemy in front for ' + (sw.percent + sw.perExtra) + '%', lost(es[1]) > 0 && lost(es[2]) > 0 && near(lost(es[1]), lost(es[0]) / every * (sw.percent + sw.perExtra) / 100, 0.1), `${lost(es[0])} ${lost(es[1])}`);
  es[2].y = k.y + 80; s.landAttack(k, es[0], []); s.landAttack(k, es[0], []); const b2 = lost(es[2]); s.landAttack(k, es[0], []);
  ok('...not one behind the hero', lost(es[2]) === b2); }
// Dread Bell (FEAR RING): target + neighbours feared, 3s cooldown, bosses immune.
{ const fr = eff('dread_bell', 'fearRing'); const { s, es, k } = mk(['goblin', 'goblin', 'goblin'], () => 0); give(s, k, 'dread_bell', 2);
  es[0].x = es[1].x = 100; es[0].y = es[1].y = 100; es[2].x = 300; es[2].y = 100; s.floorMs = 0;
  s.landAttack(k, es[0], []); const f = (e) => e.statuses.find((x) => x.type === 'fear');
  ok('Fear Ring: the target and its neighbour are Feared, a far one is not', f(es[0]) && f(es[1]) && !f(es[2]));
  ok('...2 copies: ' + (fr.spec.durationMs + fr.spec.durationPerCopyMs) + 'ms', f(es[0]).total === fr.spec.durationMs + fr.spec.durationPerCopyMs);
  for (const e of es) e.statuses = []; s.landAttack(k, es[0], []); ok('...then a ' + fr.cooldownMs / 1000 + 's cooldown', !f(es[0]));
  s.floorMs = fr.cooldownMs + 1; s.landAttack(k, es[0], []); ok('...ready again after it', !!f(es[0]));
  const bosses = Object.values(r('enemies.json')).filter((e) => e.boss); ok('...every boss is immune to fear', bosses.length && bosses.every((b) => (b.statusImmune || []).includes('fear'))); }

// ---- after the item ranking (session 33) ----
// Bloodlust Mask: extra copies weaker, no squad share.
{ const sp = itemDefs.bloodlust_mask.effects; const spd = sp.find((e) => e.stat === 'attackEfficiency'), ls = sp.find((e) => e.special === 'lifesteal');
  const { s, k } = mk(); const a0 = k.stats.attackEfficiency, base = k.baseStats.attackEfficiency; give(s, k, 'bloodlust_mask', 3);
  ok('Bloodlust Mask: 3 copies = +' + (spd.percent + 2 * spd.perExtra) + '% speed, ' + (ls.percent + 2 * ls.perExtra) + '% lifesteal', Math.abs(k.stats.attackEfficiency - a0 - (base * (spd.percent + 2 * spd.perExtra)) / 100) < 1 && Math.abs(k.specials.lifesteal - ls.percent - 2 * ls.perExtra) < 1e-9, `${a0}->${k.stats.attackEfficiency} ${k.specials.lifesteal}`);
  ok('...no squad share any more', !k.specials.lifestealShare); }
// Weak-item buffs (session 33): thresholds now live in the data.
{ const ex = eff('executioners_axe', 'executioner'); const { s, e, k } = mk(); give(s, k, 'executioners_axe');
  e.hp = e.maxHp * (ex.below - 1) / 100; const on = s.itemDamageBonus(k, e, {}); e.hp = e.maxHp * (ex.below + 1) / 100; const off = s.itemDamageBonus(k, e, {});
  ok("Executioner's Axe: works under " + ex.below + '% health', on === ex.percent && off === 0, `${on} ${off}`); }
{ const fill = eff('lost_clerics_grimoire', 'soulFill').percent; const { s, k } = mk(); give(s, k, 'lost_clerics_grimoire');
  const ev = []; s.onHealed(k, (k.maxHp * (fill - 1)) / 100, ev); const before = ev.some((x) => x.label === 'Grimoire!');
  s.onHealed(k, (k.maxHp * 2) / 100, ev);
  ok("Lost Cleric's Grimoire: bursts at " + fill + '% of max health healed', !before && ev.some((x) => x.label === 'Grimoire!')); }
{ const pw = eff('echo_rune', 'echoPower').percent; const { s, k } = mk(['goblin'], () => 0); give(s, k, 'echo_rune');
  ok('Echo Rune: echo power ' + pw + '%', k.specials.echoPower === pw); }
// Ice Curse (session 69): the holder's kill freezes and ice-hits the closest enemies near the death.
{ const ic = eff('ice_curse', 'iceCurse');
  const run = (copies = 1, n = 9) => { const t = mk(Array(n).fill('goblin'), () => 0.5); give(t.s, t.k, 'ice_curse', copies); const ev = []; t.es[1].hp = 0; t.s.killUnit(t.es[1], ev, t.k); return { ...t, ev, hits: ev.filter((x) => x.type === 'attack' && x.damageType === 'ice'), frozen: t.es.filter((x) => t.s.has(x, 'freeze')) }; };
  const one = run(1), two = run(2), none = run(0);
  ok('Ice Curse: a kill ice-hits ' + ic.count + ' other enemies', one.hits.length === ic.count, String(one.hits.length));
  ok('...for ' + ic.percent + '% of attack', near(one.hits[0].result.amount, one.k.stats.attack * ic.percent / 100, 0.1), String(one.hits[0].result.amount));
  ok('...and they are Frozen for ' + ic.spec.durationMs + 'ms', one.frozen.length === ic.count && one.frozen.every((x) => near(x.statuses.find((q) => q.type === 'freeze').remaining, ic.spec.durationMs, 0.01)));
  ok('...the dead enemy is never a target', one.hits.every((x) => x.target !== one.es[1]));
  ok('...2 copies: +' + ic.countPerCopy + ' enemies, +' + ic.perExtra + '% damage, SAME freeze', two.hits.length === ic.count + ic.countPerCopy && near(two.hits[0].result.amount, two.k.stats.attack * (ic.percent + ic.perExtra) / 100, 0.1) && near(two.frozen[0].statuses.find((q) => q.type === 'freeze').remaining, ic.spec.durationMs, 0.01), String(two.hits.length));
  { const t = mk(Array(9).fill('goblin'), () => 0.5); give(t.s, t.k, 'ice_curse'); give(t.s, t.k, 'frostfire_core'); const ev = []; t.es[1].hp = 0; t.s.killUnit(t.es[1], ev, t.k);
    ok('...with Frostfire Core too: still a freeze, never a burst', t.es.filter((x) => t.s.has(x, 'freeze')).length === ic.count && !ev.some((x) => x.itemId === 'frostfire_core')); }
  ok('...no item, no curse', !none.hits.length && !none.frozen.length); }
// Twin Soul Locket (session 69): a heal on the holder is shared with the most hurt other hero.
{ const ts = eff('twin_soul_locket', 'twinSoul');
  const run = (copies, both = false) => { const t = mk(); give(t.s, t.k, 'twin_soul_locket', copies); if (both) give(t.s, t.h[1], 'twin_soul_locket');
    for (const u of t.h) u.hp = u.maxHp * 0.5; t.h[2].hp = t.h[2].maxHp * 0.2; const b = t.h.map((u) => u.hp); const ev = [];
    const got = t.s.healUnit(t.k, 30, ev, { aura: false }); return { ...t, got, ev, gain: t.h.map((u, i) => u.hp - b[i]) }; };
  const one = run(1), two = run(2), both = run(1, true), none = run(0);
  ok('Twin Soul Locket: the most hurt other hero gets ' + ts.percent + '% of the heal', one.got === 30 && one.gain[2] === Math.round(30 * ts.percent / 100) && one.gain[1] === 0, JSON.stringify(one.gain));
  ok('...2 copies share ' + (ts.percent + ts.perExtra) + '%', two.gain[2] === Math.round(30 * (ts.percent + ts.perExtra) / 100), JSON.stringify(two.gain));
  ok('...a shared heal never bounces between two lockets', both.ev.filter((x) => x.type === 'heal').length === 2, String(both.ev.filter((x) => x.type === 'heal').length));
  ok('...no locket, nothing shared', none.gain[1] === 0 && none.gain[2] === 0); }
// Mourning Bell (session 69): a timed heal for every hero, paid for with the holder's max health.
{ const mb = eff('mourning_bell', 'mourningBell'), every = eff('mourning_bell', 'mourningBellEveryMs').percent, cost = itemDefs.mourning_bell.effects.find((x) => x.stat === 'health').percent;
  const t = mk(); const before = t.k.maxHp, other = t.h[1].maxHp; give(t.s, t.k, 'mourning_bell');
  ok('Mourning Bell: the holder has ' + -cost + '% less max health, the others do not', near(t.k.maxHp, before * (1 + cost / 100), 0.02) && t.h[1].maxHp === other, `${before} -> ${t.k.maxHp}`);
  for (const u of t.h) u.hp = Math.round(u.maxHp * 0.5); const b = t.h.map((u) => u.hp);
  const ev = []; t.s.tickMourningBell(t.k, every - 100, ev);
  ok('...nothing before ' + every / 1000 + 's', t.h.every((u, i) => u.hp === b[i]));
  t.s.tickMourningBell(t.k, 100, ev);
  ok('...then every hero heals ' + mb.percent + '% max health', t.h.every((u, i) => Math.abs(u.hp - b[i] - u.maxHp * mb.percent / 100) <= 1), JSON.stringify(t.h.map((u, i) => u.hp - b[i])));
  const t2 = mk(); give(t2.s, t2.k, 'mourning_bell', 2);
  ok('...2 bells: ' + (mb.percent + mb.perExtra) + '% heal, the health cost only once', t2.k.specials.mourningBell === mb.percent + mb.perExtra && near(t2.k.maxHp, t.k.maxHp, 0.01), `${t2.k.specials.mourningBell} ${t2.k.maxHp}`); }
// Gravedigger's Spade (2026-12-23): its attacks rarely GRAVE MARK an enemy; a marked enemy that dies, whoever kills it,
// rises as a shadow minion for a while.
{ const gs = eff('gravediggers_spade', 'graveSpade'), G = gs.spec, P = itemDefs.gravediggers_spade.effects.find((x) => x.proc);
  const mark = (t, i) => t.s.applyStatus(t.es[i], P.apply[0], t.k, 'gravediggers_spade', []);
  const kill = (t, i, killer = t.k) => { const ev = []; t.es[i].hp = 0; t.s.killUnit(t.es[i], ev, killer); return ev; };
  const t = mk(Array(6).fill('goblin'), () => 0); give(t.s, t.k, 'gravediggers_spade');
  const maxHp = t.es[0].maxHp, atk = t.es[0].stats.attack; const mate = t.s.heroes.find((h) => h !== t.k);
  t.s.rollProcs(t.k, 'onAttack', [], { target: t.es[0], hit: true });
  ok("Gravedigger's Spade: a lucky attack puts a Grave Mark on the enemy", t.es[0].statuses.some((st) => st.type === 'graveMark'));
  const ev = kill(t, 0, mate); const g = t.s.minions.find((m) => m.ghost);
  ok('...ANOTHER hero kills it: it rises as a shadow for the holder', !!g && g.side === 'hero' && g.minion && g.holderUid === t.k.uid && ev.some((x) => x.type === 'minionSpawn' && x.unit === g));
  ok('...with ' + G.healthPercent + '% of its health and ' + G.attackPercent + '% of its attack', near(g.maxHp, maxHp * G.healthPercent / 100, 0.03) && near(g.stats.attack, atk * G.attackPercent / 100, 0.1), `${g.maxHp} ${g.stats.attack}`);
  ok('...it keeps the body, not the tricks', g.def.parts === t.es[0].def.parts && !g.def.onHit && !g.def.abilities);
  kill(t, 1); ok('...an enemy without the mark does not rise', t.s.minions.filter((m) => m.ghost).length === 1);
  mark(t, 2); kill(t, 2, null); ok('...no killer at all (poison) works too', t.s.minions.filter((m) => m.ghost).length === 2);
  for (let i = 3; i < 5; i++) { mark(t, i); kill(t, i); }
  ok('...at most ' + G.max + ' shadows (the oldest fades)', t.s.minions.filter((m) => m.ghost).length === G.max && !t.s.minions.includes(g));
  const left = t.s.minions.filter((m) => m.ghost); t.s.tickGhosts(t.k, G.durationMs - 100, []);
  const still = t.s.minions.filter((m) => m.ghost).length; t.s.tickGhosts(t.k, 200, []);
  ok('...a shadow lasts ' + G.durationMs / 1000 + 's', still === left.length && !t.s.minions.some((m) => m.ghost));
  const miss = mk(['goblin', 'goblin'], () => 0.99); give(miss.s, miss.k, 'gravediggers_spade'); miss.s.rollProcs(miss.k, 'onAttack', [], { target: miss.es[0], hit: true });
  ok('...no mark when the chance (' + P.chance + '%) misses', !miss.es[0].statuses.some((st) => st.type === 'graveMark'));
  const boss = mk(['goblin', 'goblin'], () => 0); give(boss.s, boss.k, 'gravediggers_spade'); boss.es[0].def = { ...boss.es[0].def, boss: true }; const bev = [];
  boss.s.rollProcs(boss.k, 'onAttack', bev, { target: boss.es[0], hit: true });
  ok('...never marks a boss (and no popup)', !boss.es[0].statuses.some((st) => st.type === 'graveMark') && !bev.some((x) => x.type === 'proc')); }
}
