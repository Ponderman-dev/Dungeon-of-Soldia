// Pure fight maths (no Phaser here), so it can be tested without a screen.

// Adds up one number from every status of one kind on a unit (e.g. all Weaken on it: -20 + -20).
// Different sources add up; the same source refreshes instead (see BattleState.applyStatus).
function statusSum(unit, type, field) {
  return (unit.statuses || []).reduce((sum, s) => (s.type === type ? sum + (s[field] || 0) : sum), 0);
}

// Mark: the unit takes more damage from everything (hits and damage over time).
// Grave Frost: a frozen OR chilled enemy takes more too (`coldTaken` on its freeze / chill, counted once, not per stack).
function markMultiplier(defender) {
  const cold = (defender.statuses || []).reduce((m, s) => ((s.type === 'freeze' || s.type === 'chill') && s.coldTaken > m ? s.coldTaken : m), 0);
  return 1 + (statusSum(defender, 'mark', 'damageTakenPercent') + cold) / 100;
}

// An enemy's `weak` / `resists` lists can name a damage type ("fire") or a whole category
// ("magical", "physical").
export function weakResistMultiplier(defender, type, rules, damageTypes) {
  const category = damageTypes[type].category;
  const has = (list) => list.includes(type) || list.includes(category);
  // A def can set its own multipliers (Frost Warden: ice does only 20%).
  if (has(defender.weak)) return (defender.def && defender.def.weakMultiplier) ?? rules.weakMultiplier;
  if (has(defender.resists)) return (defender.def && defender.def.resistMultiplier) ?? rules.resistMultiplier;
  return 1;
}

// How much % damage a number of Defense (or Resist) points cuts. No hard cap:
// up to `linearUpTo` points it is 1 point = 1% (10 defense = 10% less), after that each extra
// point is worth a bit less and the cut creeps toward 100% without ever reaching it.
export function armorPercent(points, rules) {
  const knee = rules.armorCurve.linearUpTo;
  if (points <= knee) return points;
  const room = 100 - knee;
  return knee + room * (1 - Math.exp(-(points - knee) / room));
}

// Physical hits are cut by Defense, magical hits by Resist (same curve for both).
// Armor Break lowers defense, Curse lowers resist (they can go below 0: then the hit does MORE damage).
// shred: defense taken off by an aura (Assault Breastplate), physical hits only.
// pierce: % of the defense / resist the hit ignores (Piercing page); only cuts armour above 0.
function armourCut(defender, type, rules, damageTypes, shred = 0, pierce = 0) {
  const physical = damageTypes[type].category === 'physical';
  const points = physical
    ? defender.stats.defense * (1 + Math.max(-100, statusSum(defender, 'armorBreak', 'defensePercent')) / 100) + statusSum(defender, 'armorBreak', 'defenseFlat') - shred // defensePercent: Sharpest Blade's Heart Strike
    : defender.stats.resist * (1 - doomResistCut(defender) / 100) + statusSum(defender, 'curse', 'resistFlat');
  return armorPercent(pierce > 0 && points > 0 ? points * (1 - Math.min(100, pierce) / 100) : points, rules);
}

// Eclipse Idol: a Doomed unit loses a % of its resist (the biggest cut counts, cuts do not add up).
function doomResistCut(unit) {
  return (unit.statuses || []).reduce((m, st) => (st.type === 'doom' ? Math.max(m, st.resistCutPercent || 0) : m), 0);
}

// Works out one hit. Returns { dodged, crit, amount, mult }.
//   mult: 1 normal, >1 the target is weak to this damage type, <1 it resists it.
//   opts.multiplier: skill damage (x the attacker's attack). opts.damageType: overrides the attacker's type.
export function computeDamage(attacker, defender, rules, damageTypes, rng, opts = {}) {
  const type = opts.damageType || attacker.damageType;
  const aim = opts.basic && attacker.def ? attacker.def.punchAimPercent || 0 : 0; // Ignatius: his punches see through that share of the dodging
  const evasion = Math.min(defender.stats.evasion, rules.caps.evasion) * (1 - aim / 100);
  if (!opts.sure && rng() * 100 < evasion) return { dodged: true, crit: false, amount: 0, mult: 1 }; // opts.sure: can't be dodged (Thunderstruck)

  // Parry (Samurai's Focus Stance): every hit is stopped completely.
  if (defender.statuses && defender.statuses.some((st) => st.type === 'parry')) return { dodged: true, blocked: true, parried: true, crit: false, amount: 0, mult: 1 };

  // Block (Shield Totem): a hit is stopped completely.
  // While the totems recharge (a 'blockCooldown' status) nothing is blocked.
  let block = (defender.specials && defender.specials.block) || 0;
  // Emergency Buckler: `lowBlock`% more block while its holder is below `lowBlockBelow`% health (same cap as all block).
  const lowBlock = (defender.specials && defender.specials.lowBlock) || 0;
  if (lowBlock > 0 && defender.hp < (defender.maxHp * (defender.specials.lowBlockBelow || 50)) / 100) block = Math.min(rules.blockCapPercent || 60, block + lowBlock);
  const recharging = defender.statuses && defender.statuses.some((st) => st.type === 'blockCooldown');
  if (block > 0 && !recharging && rng() * 100 < block) return { dodged: true, blocked: true, crit: false, amount: 0, mult: 1 };

  // Blind: the attacker misses some of its attacks.
  const blind = statusSum(attacker, 'blind', 'missPercent') + (opts.extraMissPercent || 0); // + Rogue's Dirty Fighting
  if (blind > 0 && rng() * 100 < blind) return { dodged: true, missed: true, crit: false, amount: 0, mult: 1 };

  // Melee swings often miss flying enemies.
  if (type === 'melee' && defender.flying && rng() * 100 < rules.meleeVsFlyingMissPercent) {
    return { dodged: true, crit: false, amount: 0, mult: 1 };
  }

  const crit = rng() * 100 < Math.min(attacker.stats.crit + (opts.critBonus || 0), rules.caps.crit);
  const critMultiplier = rules.critMultiplier + ((attacker.specials && attacker.specials.critDamage) || 0) / 100;
  // Weaken: the attacker hits softer.
  const attack = attacker.stats.attack * Math.max(0, 1 + statusSum(attacker, 'weaken', 'attackPercent') / 100);
  let amount = attack * (opts.multiplier || 1) * (crit ? critMultiplier : 1);

  const mult = weakResistMultiplier(defender, type, rules, damageTypes);
  amount *= mult;
  amount *= 1 + ((attacker.damageBonus && attacker.damageBonus[type]) || 0) / 100;
  // Turncoat Charm (session 74): +`turnDamage`% damage while the holder is at or above `turnBelow`% health; below it,
  // +`turnDefense`% defense instead.
  const low = (u) => u.hp < (u.maxHp * ((u.specials && u.specials.turnBelow) || 50)) / 100;
  if (attacker.specials && attacker.specials.turnDamage && !low(attacker)) amount *= 1 + attacker.specials.turnDamage / 100;
  const tdef = defender.specials && defender.specials.turnDefense && low(defender) ? { ...defender, stats: { ...defender.stats, defense: defender.stats.defense * (1 + defender.specials.turnDefense / 100) } } : defender;
  if (!opts.ignoreArmor) amount *= 1 - armourCut(tdef, type, rules, damageTypes, opts.defenseShred || 0, opts.armorPierce || 0) / 100; // Headshot ignores defense
  amount *= markMultiplier(defender);
  amount *= 1 + (opts.damagePercent || 0) / 100; // e.g. the Rogue's Opportunist vs debuffed enemies
  // Mixing elements (combat.json elementMix): a hero with items of several elements deals less element damage.
  const mixed = (t) => (attacker.elementCut && rules.elementMix && rules.elementMix.elements.includes(t) ? 1 - attacker.elementCut / 100 : 1);
  amount *= mixed(type);

  // Riders (element charms, Chill Band, Magma Core): extra element damage ADDED INTO this same hit (user: one number,
  // not a second small hit). Each is `multiplier` x attack in its own element: same crit roll, its own weak/resist and
  // resist cut. NOT boosted by +element damage % (user: 10 charms = 3x a hit was too much; now it grows evenly).
  const riders = [];
  for (const r of opts.riders || []) {
    let part = attack * r.multiplier * (crit ? critMultiplier : 1);
    part *= weakResistMultiplier(defender, r.damageType, rules, damageTypes);
    if (!opts.ignoreArmor) part *= 1 - armourCut(defender, r.damageType, rules, damageTypes, opts.defenseShred || 0, opts.armorPierce || 0) / 100;
    part *= markMultiplier(defender) * (1 + (opts.damagePercent || 0) / 100) * mixed(r.damageType);
    riders.push({ damageType: r.damageType, amount: part });
    amount += part;
  }

  return { dodged: false, crit, amount: Math.max(1, Math.round(amount)), mult, ...(riders.length ? { riders } : {}) };
}

// Damage over time (poison...): can't be dodged or crit, but weakness, resist and armour still apply.
// (The caster's damage bonus for this type is already inside `amount`, see BattleState.applyStatus.)
// opts.ignoresArmor: Bleed goes straight through defense.
export function computeDotDamage(defender, amount, type, rules, damageTypes, opts = {}) {
  const mult = weakResistMultiplier(defender, type, rules, damageTypes);
  const cut = opts.ignoresArmor ? 0 : armourCut(defender, type, rules, damageTypes);
  const exact = amount * mult * (1 - cut / 100) * markMultiplier(defender);
  return opts.exact ? exact : Math.max(1, Math.round(exact)); // exact: fast-ticking DoTs add up the fractions themselves
}
