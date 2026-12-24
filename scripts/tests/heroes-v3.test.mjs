// Hero kits v3 (real heroes.json, docs/hero-kits-v3.md): each hero's new gimmick. Numbers are read from the data.
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { frozenItems, bardV3 } from './util.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rules = { ...r('combat.json'), skillWindUp: { defaultCastMs: 0 } };
const heroes = r('heroes.json');
const skills = Object.fromEntries(Object.entries(r('skills.json')).map(([k, v]) => [k, { ...v, castMs: 0 }]));
const hero = (id) => bardV3(heroes.find((h) => h.id === id)); // the Bard tests use his frozen v3 kit (he is the Warden now)
const itemDefs = loadItems(frozenItems());
// A squad (first = the hero under test) against `enemyIds`, standing in lines; nobody dodges or crits.
const mk = (ids, enemyIds = ['goblin', 'goblin', 'goblin'], rng = Math.random) => {
  const s = new BattleState({ heroDefs: ids.map((id) => ({ ...hero(id), perk: undefined })), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, skillDefs: skills, statusDefs: r('statuses.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
  const es = s.spawnEnemies(enemyIds, 1);
  for (const u of [...s.heroes, ...es]) { u.hp = u.maxHp = 100000; u.stats.evasion = 0; u.stats.crit = 0; }
  for (const e of es) { e.stats.defense = 0; e.stats.resist = 0; e.weak = []; e.resists = []; e.flying = false; }
  s.placeLines();
  return { s, es, h: s.heroes, a: s.heroes[0] };
};
const cast = (s, u, kind) => s.castSkill(u.uid, u.skills.findIndex((x) => x.kind === kind));
const hits = (ev, attacker) => ev.filter((e) => e.type === 'attack' && e.attacker === attacker && !e.result.dodged);

// ================= ALCHEMIST: MAD BOMBER
{ const L = hero('alchemist').passive.lobbed;
  const { s, es, a } = mk(['alchemist']); const [g, near, far] = es;
  near.x = g.x + L.splashRadius - 10; near.y = g.y; far.x = g.x + L.splashRadius + 60; far.y = g.y;
  const ev = []; s.landAttack(a, g, ev);
  const main = hits(ev, a).find((e) => e.target === g), splash = hits(ev, a).find((e) => e.target === near);
  ok('Lobbed Shots: a basic attack splashes an enemy next to the target', !!splash && !hits(ev, a).some((e) => e.target === far));
  ok('...for the splash share of the damage', main && splash && Math.abs(splash.result.amount / main.result.amount - L.splashMultiplier) < 0.08, main && splash && `${main.result.amount} / ${splash.result.amount}`);
  ok('...and poisons the target and the splashed enemy (not the far one)', g.statuses.some((x) => x.type === 'poison') && near.statuses.some((x) => x.type === 'poison') && !far.statuses.some((x) => x.type === 'poison'));
  ok('...poison only (no other debuffs)', [g, near].every((e) => e.statuses.every((x) => x.type === 'poison')));
  const base = hero('alchemist').stats.attackEfficiency;
  ok('...in exchange he attacks slower', Math.abs(a.stats.attackEfficiency - base * (1 + L.attackSpeedPercent / 100)) < 1, `${a.stats.attackEfficiency} vs ${base}`); }
{ const L = hero('alchemist').passive.lobbed; // splash sets off on-hit items, poison grows with level
  const { s, es, a } = mk(['alchemist']); const [g, near] = es; near.x = g.x + 10; near.y = g.y;
  const rolled = []; const roll = s.rollProcs.bind(s); s.rollProcs = (u, kind, ev, o) => { if (kind === 'onAttack' && o && o.target) rolled.push(o.target); return roll(u, kind, ev, o); };
  s.landAttack(a, g, []);
  ok('Lobbed Shots: on-hit items also roll on the splashed enemy', rolled.includes(near));
  const dmg = (lvl) => { const t = mk(['alchemist']); t.a.level = lvl; t.s.applyStatus(t.es[0], L.apply[0], t.a, 'x', []); return t.es[0].statuses.find((x) => x.type === 'poison').damage / t.a.stats.attack; };
  const d1 = dmg(1), d11 = dmg(11);
  ok('...and his poison is stronger per level', Math.abs(d11 / d1 - (1 + L.poisonPerLevelPercent * 10 / 100)) < 0.15, `${d1.toFixed(3)} -> ${d11.toFixed(3)}`); }
{ const { s, es, a } = mk(['alchemist']); const n = skills[hero('alchemist').skills.attack].random.count;
  const gap = skills[hero('alchemist').skills.attack].random.intervalMs;
  const first = cast(s, a, 'attack').filter((e) => e.type === 'flask');
  const later = []; let busy = true; for (let t = 0; t < gap * n + 100; t += 10) { later.push(...s.update(10).filter((e) => e.type === 'flask' && e.unit === a).map(() => t)); if (busy === true && !a.casting) busy = t; }
  const fl = [...first, ...later];
  ok('...one at a time: the first flies at once, the next every ' + gap + 'ms', first.length === 1 && later.length === n - 1 && later.every((t, i) => i === 0 || t - later[i - 1] >= gap - 20), later.join());
  ok(`Big Barrage: Flask Barrage throws ${n} flasks at enemies`, n === 5 && fl.length === n);
  ok('...he is busy throwing until the last flask is out', typeof busy === 'number' && busy >= gap * (n - 1) - 20 && busy <= gap * (n - 1) + 30, busy);
  ok('...poison flasks only: enemies end up poisoned, no other debuff', es.some((e) => e.statuses.some((x) => x.type === 'poison')) && es.every((e) => e.statuses.every((x) => x.type === 'poison'))); }
{ const sk = skills[hero('alchemist').skills.support]; const { s, a, h } = mk(['alchemist', 'knight', 'rogue'], ['goblin'], () => 0); // rng 0: heal flasks
  h.forEach((x) => (x.hp = x.maxHp / 2)); const ev = cast(s, a, 'support'); for (let t = 0; t < 2000; t += 10) ev.push(...s.update(10)); const fl = ev.filter((e) => e.type === 'flask');
  ok(`Better Brew: Mystery Brew throws ${sk.random.count} flasks, cooldown ${sk.cooldownMs / 1000}s`, sk.random.count === 4 && sk.cooldownMs === 9000 && fl.length === 4 && fl.every((f) => h.includes(f.target)));
  const heals = ev.filter((e) => e.type === 'heal').slice(0, 3).map((e) => e.amount / e.unit.maxHp);
  ok(`...healing flasks heal ${sk.random.pool[0].heal.percentMaxHp}%`, heals.length === 3 && heals.every((x) => Math.abs(x - sk.random.pool[0].heal.percentMaxHp / 100) < 0.01), heals.map((x) => x.toFixed(2)).join()); }

// ================= BARD: BATTLE HYMN
const P = hero('bard').passive;
const run = (s, ms) => { const ev = []; for (let t = 0; t < ms; t += 20) ev.push(...s.update(20)); return ev; };
{ const { s, h } = mk(['bard', 'knight']); const [b, k] = h; const base = mk(['knight']).a.stats.attackEfficiency;
  ok('Bard: no song plays at the start', !b.song && Math.round(k.stats.attackEfficiency) === Math.round(base));
  cast(s, b, 'support');
  ok(`Change Song: first plays MARCH, squad +${P.songs.march.attackSpeedPercent}% attack speed (plus its burst)`, b.song === 'march' && k.stats.attackEfficiency >= base * (1 + P.songs.march.attackSpeedPercent / 100) - 0.5, `${base} -> ${k.stats.attackEfficiency}`);
  ok(`...March: item procs ${P.songs.march.procChancePercent}% likelier`, Math.abs(s.marchProcs() - (1 + P.songs.march.procChancePercent / 100)) < 1e-9);
  for (const u of [b, k]) u.statuses = u.statuses.filter((x) => x.type !== 'buff'); // clear the burst
  run(s, P.songs.durationMs + 100);
  ok(`...the song stops after ${P.songs.durationMs / 1000}s`, !b.song && s.marchProcs() === 1);
  b.skills[1].cooldownLeft = 0; k.hp = k.maxHp * 0.5; cast(s, b, 'support');
  ok('...the next cast plays BALLAD, its burst heals the squad', b.song === 'ballad' && k.hp > k.maxHp * 0.5);
  ok(`...Ballad: item heals ${P.songs.ballad.healPercent}% stronger`, Math.abs(s.regenAura().factor - (1 + P.songs.ballad.healPercent / 100)) < 1e-9);
  const hp = k.hp; s.update(1000); ok('...and the squad regenerates', k.hp > hp);
  run(s, P.songs.durationMs); b.skills[1].cooldownLeft = 0; cast(s, b, 'support'); ok('...then MARCH again', b.song === 'march'); }
{ const { s, h } = mk(['bard', 'knight']); const [b, k] = h; // March really makes item procs go off more often
  const rate = () => { let n = 0; k.procs = [{ proc: 'onAttack', chance: 40, label: 'x', itemId: 'war_banner', targets: 'self', apply: [{ status: 'shield', amount: 1, durationMs: 1 }] }]; // (a buff would refresh the stats and drop this test proc)
    const ev = []; for (let i = 0; i < 3000; i++) { const before = ev.length; s.rollProcs(k, 'onAttack', ev, {}); if (ev.length > before) n++; } return n / 3000; };
  const off = rate(); cast(s, b, 'support'); const on = rate();
  ok('...(a 40% item proc goes off about 50% of the time in March)', Math.abs(off - 0.4) < 0.04 && Math.abs(on - 0.4 * (1 + P.songs.march.procChancePercent / 100)) < 0.04, `${off.toFixed(2)} -> ${on.toFixed(2)}`); }
{ const M = P.hymn.squadItemMultiplier;
  const withBard = mk(['bard', 'knight']), alone = mk(['rogue', 'knight']);
  for (const x of [withBard, alone]) { x.base = x.h[1].stats.attackEfficiency; x.s.giveItem(x.h[1].uid, 'war_banner'); x.s.giveItem(x.h[1].uid, 'spotters_lens'); x.s.giveItem(x.h[1].uid, 'heart_charm'); }
  const wb = (x) => x.h[1].stats.attackEfficiency - x.base; // War Banner: the squad attack speed aura (session 32)
  ok(`Battle Hymn: squad items x${M} (War Banner attack speed)`, Math.abs(wb(withBard) / wb(alone) - M) < 1e-6, `${wb(alone)} -> ${wb(withBard)}`);
  ok("...(Spotter's Lens bonus)", Math.abs(withBard.h[0].specials.spotter / alone.h[0].specials.spotter - M) < 1e-6);
  ok('...but NOT other items (Heart Charm)', withBard.h[1].stats.health === alone.h[1].stats.health || withBard.h[1].maxHp - alone.h[1].maxHp < 1, `${alone.h[1].stats.health} / ${withBard.h[1].stats.health}`);
  withBard.h[0].alive = false; withBard.s.refreshStats();
  ok('...only while the Bard lives', Math.abs(withBard.h[1].specials.spotter - alone.h[1].specials.spotter) < 1e-6); }
{ const { s, h } = mk(['bard', 'knight', 'rogue']); const L = P.lute;
  const ev = run(s, L.everyMs + 100); const lute = ev.filter((e) => e.type === 'lute');
  ok(`Lute: every ${L.everyMs / 1000}s of a fight a random boost for the squad`, lute.length === 1 && h.every((x) => x.statuses.some((st) => st.key === 'buff:lute' || st.key === 'regenBoost:lute')), lute.map((e) => e.boost).join());
  const seen = new Set(); for (let i = 0; i < 40; i++) { h[0].floor.lute = L.everyMs; const e2 = []; s.tickLute(h[0], 0, e2); e2.filter((e) => e.type === 'lute').forEach((e) => seen.add(e.boost)); }
  ok(`...all ${L.boosts.length} boosts happen (attack / speed / defense / regen)`, seen.size === L.boosts.length, [...seen].join());
  s.spawnEnemies(['goblin'], 2); ok('...the clock starts over every floor', !h[0].floor.lute); }
{ const { s, es, h } = mk(['bard']); const b = h[0]; es.forEach((e, n) => { e.x = 165 + n * 30; e.y = es[0].y; }); s.castSkill(b.uid, b.skills.findIndex((x) => x.kind === 'attack'));
  ok(`Discord: ${skills.discord.cooldownMs / 1000}s cooldown, enemies are Charmed`, skills.discord.cooldownMs === 8000 && es.every((e) => e.statuses.some((x) => x.type === 'charm')));
  ok('...a charmed enemy attacks another ENEMY', s.pickTarget(es[0]).side === 'enemy'); }

// ================= ARCHER: VOLLEY GUNNER
const V = hero('archer').passive.volley;
{ const { s, es, a } = mk(['archer'], ['goblin', 'goblin', 'goblin', 'goblin']);
  const shots = []; for (let i = 0; i < V.every; i++) { const ev = []; s.landAttack(a, es[0], ev); shots.push(new Set(hits(ev, a).map((e) => e.target)).size); }
  ok(`Volley: shots 1-${V.every - 1} hit one enemy, shot ${V.every} hits ${V.arrows}`, shots.slice(0, -1).every((n) => n === 1) && shots[V.every - 1] === V.arrows, shots.join());
  const ev = []; s.landAttack(a, es[0], ev); ok('...then the count starts over', new Set(hits(ev, a).map((e) => e.target)).size === 1); }
{ const { s, es, a } = mk(['archer'], ['goblin', 'goblin', 'goblin', 'goblin', 'goblin']); s.giveItem(a.uid, 'quiver_of_plenty'); s.giveItem(a.uid, 'quiver_of_plenty');
  a.specials.extraArrow = 0; a.volleyCount = V.every - 1; const ev = []; s.landAttack(a, es[0], ev);
  ok(`...each Quiver of Plenty adds ${V.perQuiver} arrow to the volley`, new Set(hits(ev, a).map((e) => e.target)).size === V.arrows + 2 * V.perQuiver); }
{ const { s, es, a } = mk(['archer'], ['goblin', 'goblin', 'goblin'], () => 0); s.giveItem(a.uid, 'fire_bombs');
  a.volleyCount = V.every - 1; const ev = []; s.landAttack(a, es[0], ev);
  ok('...every volley arrow rolls her on-hit items', ev.filter((e) => e.type === 'proc' && e.itemId === 'fire_bombs').length === V.arrows); }
{ const R = skills[hero('archer').skills.attack]; const { s, es, a } = mk(['archer']); es.forEach((e, n) => { e.x = 165 + n * 30; e.y = es[0].y; });
  const ev = [...cast(s, a, 'attack')]; for (let t = 0; t < 2500; t += 20) ev.push(...s.update(20));
  const waves = ev.filter((e) => e.type === 'wave' && e.unit === a);
  const per = es.map((e) => ev.filter((x) => x.type === 'attack' && x.attacker === a && x.skill && x.target === e).length);
  ok(`Arrow Rain: ${R.channel.waves.length} waves of ${R.channel.waves[0] * 100}% on every enemy in the area`, waves.length === R.channel.waves.length && per.every((n) => n === R.channel.waves.length), per.join()); }
{ const { s, es, a } = mk(['archer'], ['goblin', 'goblin'], () => 0); es.forEach((e, n) => { e.x = 165 + n * 30; e.y = es[0].y; }); s.giveItem(a.uid, 'fire_bombs');
  const ev = [...cast(s, a, 'attack')]; for (let t = 0; t < 2500; t += 20) ev.push(...s.update(20));
  const procs = ev.filter((e) => e.type === 'proc' && e.itemId === 'fire_bombs' && e.unit === a).length;
  ok('...every wave rolls her on-hit items on each enemy hit', procs >= skills.arrow_rain.channel.waves.length * 2, procs); }

// ================= MAGE: ARCANE POWER (v4, replaced Element Cycle + Reactions)
const AP = hero('mage').passive.arcanePower;
{ const { s, a } = mk(['mage']); s.refreshStats(); const atk0 = a.stats.attack;
  cast(s, a, 'support');
  ok(`Arcane Power: a skill gives +${AP.attackPercent}% attack`, Math.abs(a.stats.attack / atk0 - (1 + AP.attackPercent / 100)) < 0.02, `${atk0} -> ${a.stats.attack}`);
  for (let i = 0; i < AP.maxStacks + 3; i++) { a.skills.forEach((k) => { k.cooldownLeft = 0; }); cast(s, a, 'support'); }
  ok(`...stacking up to ${AP.maxStacks} (+${AP.attackPercent * AP.maxStacks}%)`, a.floor.arcane === AP.maxStacks && Math.abs(a.stats.attack / atk0 - (1 + AP.attackPercent * AP.maxStacks / 100)) < 0.02, `${a.floor.arcane}: ${a.stats.attack}`);
  s.spawnEnemies(['goblin'], 2);
  ok('...and the stacks end with the floor', !a.floor.arcane && Math.abs(a.stats.attack - atk0) < 0.5, a.stats.attack); }
const ROT = skills[hero('mage').skills.attack].rotation;
const spellAt = (s, a, i) => { a.skills[0].rotation = i; return s.currentSpell(a, 0); };
{ const { s, a } = mk(['mage']); const plain = [0, 1, 2].map((i) => spellAt(s, a, i));
  s.giveItem(a.uid, 'ember_charm'); s.giveItem(a.uid, 'frost_charm'); s.giveItem(a.uid, 'storm_charm'); s.giveItem(a.uid, 'storm_charm');
  const [fb, nova, chain] = [0, 1, 2].map((i) => spellAt(s, a, i));
  ok(`Charms: Kindling = Fireball +${ROT[0].charm.damagePercent}% (and its splash)`, Math.abs(fb.damageMultiplier / plain[0].damageMultiplier - (1 + ROT[0].charm.damagePercent / 100)) < 1e-9 && fb.splash.damageMultiplier > plain[0].splash.damageMultiplier);
  ok(`...Frost Charm = Nova +${ROT[1].charm.damagePercent}% damage, +${ROT[1].charm.radiusPercent}% size`, nova.damageMultiplier > plain[1].damageMultiplier && Math.abs(nova.area.radius / plain[1].area.radius - (1 + ROT[1].charm.radiusPercent / 100)) < 1e-9);
  ok(`...Storm Charm = +${ROT[2].charm.jumps} Chain jumps each`, chain.chainJumps === plain[2].chainJumps + 2 * ROT[2].charm.jumps, `${plain[2].chainJumps} -> ${chain.chainJumps}`);
  ok('...charms held by OTHER heroes do not grow her spells', (() => { const x = mk(['mage', 'knight']); x.s.giveItem(x.h[1].uid, 'ember_charm'); return spellAt(x.s, x.a, 0).damageMultiplier === plain[0].damageMultiplier; })()); }
{ const { s, es, a } = mk(['mage'], Array(8).fill('goblin')); es.forEach((e, n) => { e.x = 60 + n * 35; e.y = es[0].y; }); a.skills[0].rotation = 2;
  const chainHits = () => { const ev = [...cast(s, a, 'attack')]; for (let t = 0; t < 1500; t += 20) ev.push(...s.update(20)); return ev.filter((e) => e.type === 'attack' && e.attacker === a && e.skill).length; };
  a.timer = -1e12; const n0 = chainHits();
  s.giveItem(a.uid, 'storm_charm'); a.skills[0].rotation = 2; a.skills[0].cooldownLeft = 0;
  const n1 = chainHits();
  ok(`...Chain Lightning really hits 1 + ${ROT[2].chainJumps} enemies, +${ROT[2].charm.jumps} with a Storm Charm`, n0 === 1 + ROT[2].chainJumps && n1 === n0 + ROT[2].charm.jumps, `${n0} -> ${n1}`); }
{ const { s, h } = mk(['mage', 'knight']); const [m] = h; cast(s, m, 'support');
  ok('Arcane Ward: shield + resist on the squad', h.every((x) => x.statuses.some((st) => st.type === 'shield')));
  ok('...no random elements any more', !skills[hero('mage').skills.support].teamElements && !s.teamElementsMs); }

// ================= KNIGHT: IRON WALL
const G = hero('knight').passive.grudge, DB = skills[hero('knight').skills.attack];
{ const { s, es, a } = mk(['knight'], ['goblin']); a.stats.attack = 20; a.stats.defense = 30; s.focusUid = es[0].uid;
  const dmg = hits(cast(s, a, 'attack'), a).find((e) => e.skill).result.amount;
  ok(`Defense Bash: ${DB.damageMultiplier * 100}% attack + ${DB.defenseMultiplier * 100}% defense`, Math.abs(dmg - (20 * DB.damageMultiplier + 30 * DB.defenseMultiplier)) <= 2, `${dmg} vs ${20 + 90}`);
  ok('...and stuns', es[0].statuses.some((x) => x.type === 'stun')); }
{ const { s, es, a } = mk(['knight'], ['goblin']); a.stats.attack = 20; a.stats.defense = 0; s.focusUid = es[0].uid;
  for (let i = 0; i < 3; i++) s.strike(es[0], a, [], {});
  ok('Grudge: every hit he takes adds a charge (no items needed)', a.grudge === 3, a.grudge);
  const dmg = hits(cast(s, a, 'attack'), a).find((e) => e.skill).result.amount;
  ok(`...his next Bash is +${G.perStackPercent}% per charge`, Math.abs(dmg - 20 * (1 + 3 * G.perStackPercent / 100)) <= 2, dmg);
  ok('...and the charge is used up', a.grudge === 0);
  for (let i = 0; i < G.maxStacks + 5; i++) s.strike(es[0], a, [], {});
  ok(`...up to ${G.maxStacks} charges`, a.grudge === G.maxStacks); }
{ const { s, es, a } = mk(['knight'], ['goblin']); a.specials.thorns = 50; s.strike(es[0], a, [], {}); ok('...a reflected hit still counts once', a.grudge === 1, a.grudge); }
{ const { s, es, h } = mk(['knight', 'rogue', 'archer']); const k = h[0];
  for (const e of es) { e.x = k.x + 40; e.y = k.y - 60; } es[2].x = k.x + 330; es[2].y = 200;
  const d0 = k.stats.defense; cast(s, k, 'support');
  ok('Challenge (unchanged): the enemies AROUND him are taunted', s.tauntedBy(es[0]) === k && s.tauntedBy(es[1]) === k && !s.tauntedBy(es[2]));
  ok('...and he gets +30 defense', k.stats.defense === d0 + 30); }

// ================= BERSERKER: BRAWLER
const BT = hero('berserker').passive.bloodthirst;
{ const { s, a } = mk(['berserker']); s.refreshStats(); a.hp = a.maxHp; const atk0 = a.stats.attack; // his real health (refreshStats undoes the test's 100000)
  a.hp = a.maxHp * (BT.belowPercent / 100) - 10; const ev = run(s, 100);
  ok(`Bloodthirst: below ${BT.belowPercent}% health, +${BT.attackPercent}% attack`, a.thirst && Math.abs(a.stats.attack / atk0 - (1 + BT.attackPercent / 100)) < 0.02 && ev.some((e) => e.type === 'proc' && e.label === 'Bloodthirst!'), `${atk0} -> ${a.stats.attack}`);
  a.specials.lifesteal = 10; a.hp = a.maxHp * 0.3; const hp0 = a.hp; s.afterHit(a, s.enemies[0], 100, []);
  ok(`...and x${BT.lifestealMultiplier} lifesteal`, Math.round(a.hp - hp0) === Math.round(100 * 0.1 * BT.lifestealMultiplier), a.hp - hp0);
  a.hp = a.maxHp; run(s, BT.lingerMs - 300); ok(`...it LINGERS ${BT.lingerMs / 1000}s after he heals above half`, a.thirst);
  run(s, 600); ok('...then it ends', !a.thirst && Math.abs(a.stats.attack - atk0) < 0.01); }
{ const L = skills[hero('berserker').skills.attack]; const { s, es, a } = mk(['berserker'], ['goblin', 'goblin', 'goblin']);
  es[0].x = 150; es[1].x = 150 + L.landSplash.radius - 20; es[2].x = 150 + L.landSplash.radius + 150; for (const e of es) e.y = 340; s.focusUid = es[0].uid;
  a.stats.crit = 0; const ev = cast(s, a, 'attack'); const dm = (e) => (hits(ev, a).find((x) => x.target === e) || { result: { amount: 0 } }).result.amount;
  ok(`Savage Leap: ${L.damageMultiplier * 100}% to its target AND the enemies where he lands`, Math.abs(dm(es[0]) - a.stats.attack * L.damageMultiplier) <= 2 && Math.abs(dm(es[1]) - dm(es[0])) <= 2 && dm(es[2]) === 0, `${dm(es[0])} ${dm(es[1])} ${dm(es[2])}`); }
{ const L = skills[hero('berserker').skills.attack]; const { s, es, a } = mk(['berserker'], ['goblin', 'goblin']); es[0].x = 150; es[1].x = 170; for (const e of es) e.y = 340; s.focusUid = es[0].uid;
  let n = 0; const tries = 1500; for (let i = 0; i < tries; i++) { a.procs = [{ proc: 'onAttack', chance: 20, label: 'x', itemId: 'war_banner', targets: 'self', apply: [{ status: 'shield', amount: 1, durationMs: 1 }] }]; a.skills[0].cooldownLeft = 0; for (const e of es) { e.hp = e.maxHp; e.alive = true; } es[0].x = 150; es[1].x = 170; for (const e of es) e.y = 340; /* the leap pushes them apart (session 54): put them back */ n += cast(s, a, 'attack').filter((e) => e.type === 'proc' && e.itemId === 'war_banner').length; }
  ok(`...every enemy hit rolls his on-hit items at x${L.procBoost} chance (20% -> about 40%, on 2 enemies)`, Math.abs(n / tries / 2 - 0.2 * L.procBoost) < 0.04, (n / tries / 2).toFixed(2)); }
{ const F = skills[hero('berserker').skills.support]; const { s, a } = mk(['berserker', 'rogue']); const ls0 = a.specials.lifesteal || 0; cast(s, a, 'support');
  ok(`Blood Feast: +${F.apply[0].mods[0].percent}% lifesteal for himself (not the squad)`, a.specials.lifesteal === ls0 + F.apply[0].mods[0].percent && !(s.heroes[1].specials.lifesteal > 0));
  run(s, F.apply[0].durationMs + 100); ok(`...for ${F.apply[0].durationMs / 1000}s`, (a.specials.lifesteal || 0) === ls0); }

// ================= ROGUE: COMBO STRIKER
const DF = hero('rogue').passive, MS = skills[hero('rogue').skills.attack];
{ const bleedRate = (() => { let n = 0; const N = 2000; const { s, es, a } = mk(['rogue'], ['goblin']); for (let i = 0; i < N; i++) { es[0].statuses = []; s.landAttack(a, es[0], []); if (es[0].statuses.some((x) => x.type === 'bleed')) n++; } return n / N; })();
  ok(`Dirty Fighting: ${DF.procs[0].chance}% of his hits make the enemy Bleed`, Math.abs(bleedRate - DF.procs[0].chance / 100) < 0.03, bleedRate.toFixed(3)); }
{ const missRate = (debuffed) => { const { s, es, h } = mk(['rogue', 'knight'], ['goblin']); const [ro, k] = h; const g = es[0];
    if (debuffed) s.applyStatus(g, { status: 'weaken', durationMs: 1 }, ro, 'test', []);
    let m = 0, mk2 = 0; const N = 3000; for (let i = 0; i < N; i++) { if (s.strike(g, ro, [], {}).missed) m++; if (s.strike(g, k, [], {}).missed) mk2++; } return [m / N, mk2 / N]; };
  const [plain] = missRate(false), [onHim, onOther] = missRate(true);
  ok(`...an enemy he has debuffed misses ${DF.dirtyFighting.missPercent}% of its attacks on HIM`, plain === 0 && Math.abs(onHim - DF.dirtyFighting.missPercent / 100) < 0.03, onHim.toFixed(3));
  ok('...but not on other heroes', onOther === 0); }
{ const { s, es, a } = mk(['rogue'], ['goblin', 'goblin']); a.procs = []; s.focusUid = es[1].uid;
  const ev = [...cast(s, a, 'attack')]; for (let t = 0; t < 1200; t += 20) ev.push(...s.update(20));
  const sk = ev.filter((e) => e.type === 'attack' && e.attacker === a && e.skill);
  ok(`Multistrike: ${MS.channel.waves.length} quick hits of ${MS.channel.waves[0] * 100}% on ONE enemy`, sk.length === MS.channel.waves.length && sk.every((e) => e.target === es[1]) && Math.abs(sk[0].result.amount - a.stats.attack * MS.channel.waves[0]) <= 1, sk.map((e) => e.result.amount).join());
  ok('...every hit makes it Bleed (a stack each)', s.stacks(es[1], 'bleed') >= MS.channel.waves.length, s.stacks(es[1], 'bleed'));
  ok(`...cooldown ${MS.cooldownMs / 1000}s`, MS.cooldownMs === 7000); }
{ const { s, es, a } = mk(['rogue'], ['goblin'], () => 0); s.giveItem(a.uid, 'fire_bombs');
  const ev = [...cast(s, a, 'attack')]; for (let t = 0; t < 700; t += 20) ev.push(...s.update(20));
  ok('...and rolls his on-hit items every hit', ev.filter((e) => e.type === 'proc' && e.itemId === 'fire_bombs').length >= MS.channel.waves.length); }

// ================= SAMURAI: ONE-STRIKE MASTER (user kept the wide Wind Cutter slash)
const IA = hero('samurai').passive.iaido, WC = skills[hero('samurai').skills.attack];
{ const { s, es, a } = mk(['samurai'], ['goblin'], () => 0.5); es[0].x = a.x; es[0].y = a.y - 30; a.stats.crit = 0;
  for (let i = 0; i < IA.every - 1; i++) s.strike(es[0], a, [], { basic: true });
  const ev = []; s.strike(es[0], a, ev, { basic: true }); const cut = hits(ev, a).find((e) => e.target === es[0]);
  ok(`Iaido: the ${IA.every}rd hit is parried and countered with a SURE crit (even with 0 crit)`, cut && cut.result.crit, cut && cut.result.amount); }
{ const { s, a } = mk(['samurai']); s.refreshStats(); const base = hero('samurai').stats.evasion;
  ok(`...+${IA.evasionFlat} evasion built in`, a.stats.evasion === base + IA.evasionFlat, a.stats.evasion); }
{ const { s, es, a } = mk(['samurai'], ['goblin', 'goblin', 'goblin']); es.forEach((e, n) => { e.x = 120 + n * 60; e.y = es[0].y; }); es[2].y += 200; a.stats.crit = 0; s.focusUid = es[0].uid;
  const ev = cast(s, a, 'attack'); const sk = hits(ev, a).filter((e) => e.skill);
  ok(`Wind Cutter: ${WC.damageMultiplier * 100}% to every enemy in the row (not the far one)`, sk.length === 2 && !sk.some((e) => e.target === es[2]), sk.length);
  ok('...and it ALWAYS crits', sk.every((e) => e.result.crit)); }
{ const { s, es, a } = mk(['samurai'], ['goblin', 'goblin']); es.forEach((e, n) => { e.x = 120 + n * 60; e.y = es[0].y; }); s.focusUid = es[0].uid;
  cast(s, a, 'attack'); const plain = a.skills[0].cooldownLeft;
  const k = mk(['samurai'], ['goblin', 'goblin']); k.es.forEach((e, n) => { e.x = 120 + n * 60; e.y = k.es[0].y; e.hp = 1; }); k.s.focusUid = k.es[0].uid;
  const ev = cast(k.s, k.a, 'attack');
  ok(`...a kill cuts its cooldown by ${WC.killCooldownCutPercent}%`, Math.abs(k.a.skills[0].cooldownLeft - plain * (1 - WC.killCooldownCutPercent / 100)) < 1 && ev.some((e) => e.label === 'Perfect Cut!'), `${plain} -> ${k.a.skills[0].cooldownLeft}`); }
{ const { s, es, a } = mk(['samurai'], ['skeletonArcher']); const e = es[0]; e.x = a.x; e.y = a.y - 400; a.stats.crit = 0; cast(s, a, 'support');
  const ev = []; const res = s.strike(e, a, ev, { basic: true }); const back = hits(ev, a).find((x) => x.target === e);
  ok('Counter Stance: hits on him are parried and THROWN BACK, even from far away, as a sure crit', res.parried && back && back.result.crit); }

// ================= CLERIC: HOLY BATTLE-HEALER
const calm = (s, es) => es.forEach((e) => s.applyStatus(e, { status: 'stun', durationMs: 1e9 }, s.heroes[0], 'test', [])); // enemies stand still
const GR = hero('cleric').passive.grace, HN = skills[hero('cleric').skills.attack].holyNova, SA = skills[hero('cleric').skills.support];
{ const { s, es, h } = mk(['cleric', 'knight']); calm(s, es); const [c, k] = h; s.refreshStats(); k.hp = k.maxHp * 0.5; c.hp = c.maxHp; const atk0 = c.stats.attack, spd0 = c.stats.attackEfficiency; const hp0 = k.hp;
  const ev = run(s, GR.everyMs + 50);
  ok(`Grace: every ${GR.everyMs / 1000}s she heals the most hurt hero`, k.hp > hp0 && ev.filter((e) => e.type === 'heal' && e.unit === k).length >= 1);
  ok('...and no self-buff any more (v4)', !GR.selfBuff && c.stats.attack === atk0 && c.stats.attackEfficiency === spd0, `${atk0} -> ${c.stats.attack}`); }
{ const { s, es, h } = mk(['cleric', 'knight']); calm(s, es); const [c, k] = h; s.refreshStats(); k.hp = k.maxHp; c.hp = c.maxHp * 0.5; const atk0 = c.stats.attack;
  run(s, GR.everyMs + 50); ok('...healing HERSELF gives no buff', c.hp > c.maxHp * 0.5 && c.stats.attack === atk0); }
{ const { s, es, h } = mk(['cleric', 'knight']); calm(s, es); s.refreshStats(); for (const x of h) x.hp = x.maxHp; const ev = run(s, GR.everyMs + 50);
  ok('...nobody hurt: no heal (it waits)', !ev.some((e) => e.type === 'heal')); }
{ const { s, es, h } = mk(['cleric', 'knight'], ['goblin', 'goblin', 'goblin']); const [c, k] = h; s.refreshStats(); c.hp = c.maxHp; k.hp = k.maxHp * 0.4;
  es[0].x = k.x; es[0].y = k.y - 40; es[1].x = k.x + 40; es[1].y = k.y - 50; es[2].x = k.x; es[2].y = k.y - 400; s.giveItem(c.uid, 'fire_bombs');
  const hp0 = k.hp, atk0 = c.stats.attack; const ev = cast(s, c, 'attack'); const sk = hits(ev, c).filter((e) => e.skill);
  const healed = k.hp - hp0, expect = k.maxHp * HN.heal.percentMaxHp / 100 + atk0 * HN.heal.attackMultiplier; 
  ok('Holy Nova: heals the most hurt hero', Math.abs(healed - expect * s.regenAura().factor) <= 2, `${Math.round(healed)} vs ${Math.round(expect * s.regenAura().factor)}`);
  ok('...and hits every enemy around THAT hero (not the far one)', sk.length === 2 && !sk.some((e) => e.target === es[2]), sk.length);
  const per = c.stats.attack * HN.damageMultiplier + (HN.healSharePercent / 100) * expect * s.regenAura().factor;
  ok(`...for ${HN.damageMultiplier * 100}% + ${HN.healSharePercent}% of the heal`, sk.every((e) => Math.abs(e.result.amount - per) <= 2 || e.result.crit), `${sk.map((e) => e.result.amount).join()} vs ${Math.round(per)}`);
  ok('...no on-hit items', !ev.some((e) => e.type === 'proc' && e.itemId === 'fire_bombs')); }
{ const { s, es, h } = mk(['cleric', 'knight']); calm(s, es); const [c, k] = h; s.refreshStats(); c.hp = c.maxHp; k.hp = k.maxHp * 0.3; cast(s, c, 'support');
  const sh = k.statuses.find((x) => x.type === 'shield'), rg = k.statuses.find((x) => x.type === 'regenBoost');
  ok(`Sanctuary: the most hurt hero gets a shield (${SA.apply[0].percentMaxHp}%) and regen (${SA.apply[1].percentMaxHpPerSec}%/s) for ${SA.apply[0].durationMs / 1000}s`, sh && Math.abs(sh.amount - k.maxHp * SA.apply[0].percentMaxHp / 100) <= 1 && rg && !c.statuses.some((x) => x.type === 'shield'));
  const hp0 = k.hp; run(s, 1000); ok('...and the regen heals', k.hp > hp0); }

// ================= NECROMANCER: LEGION MASTER
const LG = hero('necromancer').passive.legion, DC = skills[hero('necromancer').skills.attack], BS = skills[hero('necromancer').skills.support].boneSacrifice;
const raise = (s, n, k = 1) => { for (let i = 0; i < k; i++) s.spawnMinion(n, { kind: 'weak', key: 'hero', capGroup: 'hero', spec: { minion: 'skeleton', cap: 5 } }, []); return s.minions.filter((m) => m.holderUid === n.uid); };
{ const { s, a } = mk(['necromancer']); s.minions = []; const [m] = raise(s, a); const hp1 = m.maxHp;
  a.level = 11; s.refreshStats(); s.refreshMinionStats(m);
  const PL = r('minions.json').skeleton.holderLevelPercent;
  ok(`Skeletons get +${PL}% per Necromancer level (skeleton's own rule)`, Math.abs(m.maxHp / hp1 - (1 + PL * 10 / 100)) < 0.05, `${hp1} -> ${m.maxHp}`); }
{ const withN = mk(['necromancer', 'knight']), withK = mk(['rogue', 'knight']);
  withN.s.giveItem(withN.h[0].uid, 'bone_charm'); withK.s.giveItem(withK.h[0].uid, 'bone_charm');
  const X = hero('necromancer').passive.legion.minionItemMultiplier;
  ok('Legion: minion items are stronger on him (Bone Charm x minionItemMultiplier)', Math.abs(withN.s.minionBoost().bone - withK.s.minionBoost().bone * X) < 0.01, `${withK.s.minionBoost().bone} -> ${withN.s.minionBoost().bone}`); }
{ const N = hero('necromancer').passive, ups = N.spawner.upgrades; // session 75: 2 skeletons that upgrade with his level, he hits harder per minion
  const at = (lvl) => { const t = mk(['necromancer']); t.a.level = lvl; t.s.startFloor([]); return t; };
  const lo = at(1), hi = at(ups[ups.length - 1].level);
  const own = (t) => t.s.minions.filter((m) => m.holderUid === t.a.uid);
  ok('Legion: he starts a floor with his skeletons, never more than the cap', own(lo).length === Math.min(N.spawner.cap, N.spawner.atFloorStart) && own(lo).every((m) => m.def.id === N.spawner.minion), `${own(lo).length}`);
  ok('...at the upgrade level they are the stronger kind', own(hi).length > 0 && own(hi).every((m) => m.def.id === ups[ups.length - 1].minion), own(hi).map((m) => m.def.id).join());
  const coil = hi.s.spawnMinion(hi.a, { kind: 'weak', key: 'hero', spec: { minion: 'skeleton', cap: 4 } }, []);
  ok('...a skeleton raised by a skill stays a normal skeleton', coil.def.id === 'skeleton');
  const n = own(lo).length, solo = mk(['necromancer']).a.stats.attack;
  ok('...and he hits harder for every minion alive', Math.abs(lo.a.stats.attack / solo - (1 + N.legion.attackPerMinionPercent * n / 100)) < 0.06, `${solo} -> ${lo.a.stats.attack}`);
  const sk = skills[hero('necromancer').skills.support]; const before = own(hi).length; cast(hi.s, hi.a, 'support');
  ok('...Bone Sacrifice takes the upgraded skeletons too', before > 0 && own(hi).filter((m) => m.alive && m.def.family === sk.boneSacrifice.minion).length === 0); }
{ const { s, a } = mk(['necromancer']); s.minions = []; const bones = raise(s, a, 3);
  for (const m of bones) { m.hp = 0; s.killUnit(m, []); }
  ok('...every minion that dies gives a Soul', a.souls === 3, a.souls);
  for (let i = 0; i < LG.maxSouls + 5; i++) s.gainSoul([]); ok(`...up to ${LG.maxSouls}`, a.souls === LG.maxSouls); }
{ const plain = mk(['necromancer'], ['goblin']); plain.a.stats.crit = 0; plain.s.focusUid = plain.es[0].uid;
  const d0 = hits(cast(plain.s, plain.a, 'attack'), plain.a).find((e) => e.skill).result.amount;
  ok(`Death Coil: ${DC.damageMultiplier * 100}%`, Math.abs(d0 - plain.a.stats.attack * DC.damageMultiplier) <= 2, d0);
  const { s, es, a } = mk(['necromancer'], ['goblin']); a.stats.crit = 0; s.focusUid = es[0].uid; a.souls = 5;
  const d1 = hits(cast(s, a, 'attack'), a).find((e) => e.skill).result.amount;
  ok(`...+${DC.soulBonusPercent}% per Soul, and spends them`, Math.abs(d1 / d0 - (1 + 5 * DC.soulBonusPercent / 100)) < 0.05 && a.souls === 0, `${d0} -> ${d1}`); }
{ const { s, es, a } = mk(['necromancer'], ['goblin']); s.minions = []; s.focusUid = es[0].uid; es[0].hp = 1; const n0 = s.minions.length; cast(s, a, 'attack');
  ok('...a kill raises a skeleton', s.minions.length === n0 + 1);
  const sk = s.minions[s.minions.length - 1]; ok('...where the enemy died, not next to him', !DC.onKill.atVictim || (Math.abs(sk.x - es[0].x) < 2 && Math.abs(sk.y - es[0].y) < 2), `${sk.x},${sk.y} vs ${es[0].x},${es[0].y}`); }
{ const { s, es, a } = mk(['necromancer'], ['goblin']); s.minions = []; s.focusUid = es[0].uid; es[0].hp = es[0].maxHp = 1e6; cast(s, a, 'attack'); const n0 = s.minions.filter((m) => m.holderUid === a.uid).length;
  ok('...a survivor is marked', !!es[0].raiseMark && es[0].raiseMark.remaining === DC.onKill.withinMs);
  es[0].hp = 0; s.killUnit(es[0], []);
  ok(`...dying within ${DC.onKill.withinMs / 1000}s of the hit raises a skeleton too, once`, s.minions.filter((m) => m.holderUid === a.uid).length === n0 + 1); }
{ const { s, es, a } = mk(['necromancer'], ['goblin']); s.minions = []; s.focusUid = es[0].uid; es[0].hp = es[0].maxHp = 1e6; cast(s, a, 'attack');
  for (const u of [...s.heroes, ...es]) u.timer = -1e12; a.def = { ...a.def, spawner: null, passive: { ...a.def.passive, spawner: null } };
  for (let t = 0; t < DC.onKill.withinMs + 100; t += 50) s.update(50);
  const n0 = s.minions.length; es[0].hp = 0; s.killUnit(es[0], []);
  ok('...not after the time has passed', !es[0].raiseMark && s.minions.length === n0, `${n0} -> ${s.minions.length}`); }
{ const { s, h, a } = mk(['necromancer', 'knight']); s.refreshStats(); s.minions = []; raise(s, a, 3);
  cast(s, a, 'support'); const sh = h[1].statuses.find((x) => x.type === 'shield');
  ok(`Bone Sacrifice: all his skeletons die, every hero gets ${BS.basePercent}% + ${BS.perMinionPercent}% per skeleton as a shield`, s.minions.filter((m) => m.holderUid === a.uid).length === 0 && sh && Math.abs(sh.amount - h[1].maxHp * (BS.basePercent + 3 * BS.perMinionPercent) / 100) <= 1, sh && sh.amount);
  ok('...and each sacrificed skeleton is a Soul', a.souls === 3); }
{ const { s, es, a } = mk(['necromancer']); s.minions = []; s.giveItem(a.uid, 'grave_dust'); const bones = raise(s, a, 2); for (const m of bones) { m.x = es[0].x; m.y = es[0].y + 20; }
  const ev = cast(s, a, 'support'); ok('...with Grave Dust they explode on the way', ev.filter((e) => e.type === 'minionExplode').length === 2); }

// ================= CLERIC (session 75): heals grow with level, unneeded healing blesses, the nova is damage from the heal
{ const G = hero('cleric').passive.grace, N = skills[hero('cleric').skills.attack].holyNova;
  const blessed = (u) => u.statuses.some((x) => x.type === 'buff' && x.mods && x.mods.some((m) => m.stat === G.overhealBuff.mods[0].stat));
  const { s, h, a } = mk(['cleric', 'knight']); const k = h[1];
  s.clericHeal(a, k, 50, []);
  ok('Cleric: healing a hero at full health blesses them', blessed(k));
  const t = mk(['cleric', 'knight']); t.h[1].hp = 10;
  t.s.clericHeal(t.a, t.h[1], 50, []);
  ok('...a heal that was needed does not', !blessed(t.h[1]) && t.h[1].hp === 60);
  const g = mk(['cleric', 'knight']); g.a.floor.grace = G.everyMs; g.s.tickGrace(g.a, 1, []);
  ok('...Grace with nobody hurt blesses the strongest attacker', blessed(g.h.slice().sort((x, y) => y.stats.attack - x.stats.attack)[0]));
  const lv = mk(['cleric']); const s1 = lv.s.clericHealScale(lv.a); lv.a.level = 11;
  ok('...her heals grow with her level', s1 === 1 && Math.abs(lv.s.clericHealScale(lv.a) - (1 + G.healPerLevelPercent * 10 / 100)) < 0.001);
  const nv = mk(['cleric', 'knight'], ['goblin'], () => 0.99); // fixed dice: a lucky crit doubled the hit and failed this now and then
  const e = nv.es[0], ally = nv.h[1]; ally.hp = ally.maxHp - 1; e.x = ally.x; e.y = ally.y - 20;
  const raw = nv.s.healAmount(nv.a, ally, N.heal) * nv.s.regenAura().factor; const ev = []; nv.s.holyNova(nv.a, { ...skills[hero('cleric').skills.attack] }, 'x', ally, ev);
  const hit = ev.find((x) => x.type === 'attack' && x.target === e);
  ok('...Holy Nova hits for its share of the heal', hit && Math.abs(hit.result.amount / (N.damageMultiplier * nv.a.stats.attack + raw * N.healSharePercent / 100) - 1) < 0.1, hit && `${hit.result.amount} vs heal ${raw}`); }

// ================= SKILLS THAT GROW WITH LEVEL (session 75: `perLevel` on Wind Cutter and Arrow Rain)
for (const [id, kind] of [['samurai', 'attack'], ['archer', 'attack']]) {
  const sk = skills[hero(id).skills[kind]], P = sk.perLevel;
  const dmg = (lvl) => { const { s, es, a } = mk([id], ['goblin']); a.level = lvl; const ev = []; s.skillHit(a, { ...sk, channel: undefined, damageMultiplier: sk.damageMultiplier || 1, sureCrit: false }, 'x', es[0], ev); return ev.find((e) => e.type === 'attack').result.amount; };
  const d1 = dmg(1), d6 = dmg(6), far = dmg(200);
  ok(`${sk.name}: grows with the hero's level`, !!P && Math.abs(d6 / d1 - (1 + P.percent * 5 / 100)) < 0.05, `${d1} -> ${d6}`);
  ok('...up to its limit (if it has one)', P.max === undefined ? far > d6 : Math.abs(far / d1 - (1 + P.max / 100)) < 0.05, `${far}`);
}
