// Item maths (no Phaser here).
import { perkMods, moraleTier } from './party.js';

// Turns items.json (keyed by id) into a map where every item also knows its own id.
export function loadItems(raw) {
  return Object.fromEntries(Object.entries(raw).map(([id, def]) => [id, { id, ...def }]));
}

export function countOf(unit, itemId) {
  return unit.items.filter((id) => id === itemId).length;
}

// Can this hero take another copy of this item? (Dead heroes can't. Some items have a stack limit.)
export function canReceive(unit, item) {
  return unit.alive && countOf(unit, item.id) < (item.maxStacks ?? Infinity);
}

// The elements a hero's items switch off (see itemOff). Almost always none: then nothing new is made.
const NOTHING = [];
function blockedBy(hero, itemDefs) {
  let out = NOTHING;
  for (const id of hero.items) if (itemDefs[id] && itemDefs[id].blocks) out = out.concat(itemDefs[id].blocks);
  return out;
}

// Sharpest Blade (item field `blocks`: a list of elements): while a hero holds it, every item of those elements on that
// hero is OFF, all of it. An item counts by its `provides` tags, or by `elemental: true` (Shatter Hammer, Frost Mantle:
// they chill without an ice tag). Minion items still work: the minion is its own fighter.
// (`blocked`: a caller that asks about many items works out blockedBy() once and hands it in.)
export function itemOff(hero, item, itemDefs, blocked = blockedBy(hero, itemDefs)) {
  if (!item || item.type === 'minion') return false;
  return blocked.length > 0 && (!!item.elemental || (item.provides || []).some((t) => blocked.includes(t)));
}

// The items (one id per kind) that do nothing on this hero, or that WOULD do nothing once it also holds `extra`.
export function itemsOff(hero, itemDefs, extra = null) {
  const h = { items: extra ? [...hero.items, extra.id] : hero.items };
  const blocked = blockedBy(h, itemDefs);
  return [...new Set(h.items)].filter((id) => itemOff(h, itemDefs[id], itemDefs, blocked));
}

// Mixing elements (combat.json `elementMix`): the different elements among the hero's items (`provides` tags) and
// the % cut on that hero's element damage (`penaltyPerExtraPercent` per element past the first; 0 for a hero in
// `exemptHeroes`). Minion items never count (session 31). FUSED PAIRS: an item with `fuses` (Ghastly Fire: fire + dark,
// Frozen Thunderbolt: electric + ice) makes its two elements count as ONE while the hero holds both.
// Euclid of Elements (special `euclid`, session 31; session 74: per element HELD): instead of a cut, +`euclid`% element
// damage per element, +`perExtra` more per element for every extra copy (a NEGATIVE cut = a bonus; the Mage gets it too).
export function elementMix(hero, itemDefs, mixRules) {
  const list = (mixRules && mixRules.elements) || [];
  const isMinion = (def) => (def.effects || []).some((e) => e.minionSpawner || e.greaterMinion || e.minionOnHit);
  const blocked = blockedBy(hero, itemDefs);
  const held = hero.items.map((id) => itemDefs[id]).filter((def) => def && !isMinion(def) && !itemOff(hero, def, itemDefs, blocked));
  const elements = [...new Set(held.flatMap((def) => (def.provides || []).filter((t) => list.includes(t))))];
  let count = elements.length;
  const fused = new Set();
  for (const def of held) {
    const pair = def.fuses;
    if (!pair || fused.has(pair.join()) || !pair.every((t) => elements.includes(t))) continue;
    fused.add(pair.join());
    count -= 1; // the pair counts as one element
  }
  count = Math.max(elements.length ? 1 : 0, count);
  const euclidIds = hero.items.filter((id) => itemDefs[id] && !itemOff(hero, itemDefs[id], itemDefs, blocked) && (itemDefs[id].effects || []).some((e) => e.special === 'euclid'));
  if (euclidIds.length) {
    const e = itemDefs[euclidIds[0]].effects.find((x) => x.special === 'euclid');
    const per = e.percent + (e.perExtra || 0) * (euclidIds.length - 1);
    return { elements, count, cut: -count * per }; // session 74 (user): +X% per element the hero HAS (not past the first)
  }
  const exempt = ((mixRules && mixRules.exemptHeroes) || []).includes(hero.def && hero.def.id);
  const cut = exempt ? 0 : Math.min(100, Math.max(0, count - 1) * ((mixRules && mixRules.penaltyPerExtraPercent) || 0));
  return { elements, count, cut };
}

// A hero's stats = their level stats + every item that currently works for them.
//   - the hero's own items (while the hero is alive)
//   - squad items held by any LIVING hero
// Items on a dead hero stop working. `percent` is a % of the level stat; `flat` adds points.
// `squadMult` (Bard's Hymn): squad items (type 'squad') work this much stronger.
export function computeHeroStats(hero, heroes, itemDefs, levelStats, moraleRules = {}, extraMods = [], squadMult = 1) {
  const stats = { ...levelStats };
  const damageBonus = {};
  const specials = {}; // thorns, lifesteal, skillDamage, critDamage, regen (all in %)
  const procs = []; // 'chance to do something when X happens' effects the hero rolls for
  const minionSources = []; // minion items the hero holds: one entry per copy { itemId, kind: 'weak' | 'greater', spec / minion }
  // `factor` shrinks an effect for extra copies of an item that has `falloffRatio`.
  const apply = (e, factor = 1, holder = null) => {
    if (e.minionSpawner || e.greaterMinion || e.minionOnHit) {
      // A minion item (only its holder gets the minions): weak spawner, minion that pops out when the holder is hit,
      // or greater minion, one entry per copy.
      if (holder === hero) {
        if (e.greaterMinion) minionSources.push({ itemId: e.itemId, kind: 'greater', minion: e.greaterMinion, ...(e.upkeep === false ? { spec: { upkeep: false } } : {}) }); // Shield Totem: no upkeep
        else if (e.minionOnHit) minionSources.push({ itemId: e.itemId, kind: 'weak', onHit: true, spec: e.minionOnHit });
        else minionSources.push({ itemId: e.itemId, kind: 'weak', spec: e.minionSpawner });
      }
    } else if (e.proc) {
      // One entry per copy, so every copy rolls its own chance. Only the holder's own attacks roll.
      // `unique` effects only count once however many copies the hero has (e.g. a freeze chance that doesn't stack).
      // `falloffRatio` on a proc shrinks its chance for extra copies (Serrated Edge: 10%, 8%, 6.4%...).
      // `chancePerExtra` (with `unique`): ONE roll whose chance grows with every extra copy (Hex Doll: 8%, 12%, 16%...).
      const n = holder ? holder.items.filter((i) => i === e.itemId).length : 1;
      const chance = e.chancePerExtra ? e.chance + e.chancePerExtra * (n - 1) : e.chance * factor;
      // `mergeCopies` (sure extra hits: element charms, Chill Band, Magma Core): copies AND other items' hits of the same
      // element add up into ONE bigger hit (one number), e.g. Frost Charm 10% + Chill Band 20% = one 30% ice hit.
      const same = e.mergeCopies && procs.find((p) => p.mergeCopies && p.strike.damageType === e.strike.damageType);
      if (holder === hero && same) same.strike = { ...same.strike, damageMultiplier: same.strike.damageMultiplier + e.strike.damageMultiplier };
      else if (holder === hero && !(e.unique && procs.some((p) => p.unique && p.itemId === e.itemId))) procs.push({ ...e, chance, itemId: e.itemId, copies: n });
    } else if (e.special) {
      // `unique`: the value does NOT grow with more copies (e.g. the Second Wind heal); `cap`: the total stops here.
      if (e.unique) specials[e.special] = e.percent;
      else specials[e.special] = Math.min(e.cap ?? Infinity, (specials[e.special] || 0) + e.percent * factor);
      if (e.below !== undefined) specials[e.special + 'Below'] = e.below;
      if (e.above !== undefined) specials[e.special + 'Above'] = e.above; // e.g. suckerPunchAbove (health %)
      if (e.cooldownMs) specials[e.special + 'CooldownMs'] = e.cooldownMs; // e.g. blockCooldownMs
      if (e.durationMs) specials[e.special + 'Ms'] = e.durationMs; // e.g. openingHornMs
      if (e.radius !== undefined) specials[e.special + 'Radius'] = e.radius; // e.g. reaperBellRadius (px)
      if (e.spec) specials[e.special + 'Spec'] = e.spec; // a status spec, e.g. frostMantleSpec
      if (e.count) specials[e.special + 'Count'] = e.count; // e.g. bombBarrelCount [2, 4]
      if (e.staggerMs !== undefined) specials[e.special + 'StaggerMs'] = e.staggerMs; // e.g. bombBarrelStaggerMs
      if (e.debuffs) specials[e.special + 'List'] = e.debuffs; // e.g. critDebuffList
      if (e.element) specials[e.special + 'Element'] = e.element; // an element tag on an effect (none at the moment; the collars that used it were removed in session 69)
    } else if (e.damageBonus) {
      damageBonus[e.damageBonus] = (damageBonus[e.damageBonus] || 0) + e.percent * factor;
    } else if (e.percent !== undefined) {
      stats[e.stat] += ((levelStats[e.stat] * e.percent) / 100) * factor;
    } else {
      stats[e.stat] += e.flat * factor;
    }
  };
  for (const holder of heroes) {
    if (!holder.alive) continue;
    const blocked = blockedBy(holder, itemDefs);
    const copies = {}; // how many copies of each item we have already counted for this hero
    for (const id of holder.items) {
      const index = copies[id] || 0;
      copies[id] = index + 1;
      const item = itemDefs[id];
      if (item.scope !== 'squad' && holder !== hero) continue;
      if (itemOff(holder, item, itemDefs, blocked)) continue; // Sharpest Blade: its holder's element items do nothing
      // Each extra copy of an item with a falloffRatio adds a bit less than the one before:
      // the nth copy gives (effect x ratio^(n-1)). `perExtra`: the first copy gives the effect's value, every
      // extra copy gives `perExtra` instead (Blood Chalice: +20%, then +10% per extra chalice).
      for (const e of item.effects) {
        let factor = e.falloffRatio ? Math.pow(e.falloffRatio, index) : 1;
        if (e.perExtra !== undefined && index > 0) factor = e.perExtra / (e.percent ?? e.flat);
        if (item.type === 'squad') factor *= squadMult;
        apply({ ...e, itemId: id }, factor, holder);
      }
    }
  }
  // Hero perks: every living hero's perk helps the whole party (a fallen hero's perk is lost).
  for (const holder of heroes) if (holder.alive) perkMods(holder).forEach((m) => apply(m));
  // Morale: the party is weaker once heroes have fallen.
  const tier = moraleRules[moraleTier(heroes)];
  if (tier) tier.mods.forEach((m) => apply(m));
  // Extra mods from the game rules (minion upkeep).
  extraMods.forEach((m) => apply(m));
  // Temporary buffs from skills.
  for (const status of hero.statuses || []) {
    if (status.type === 'buff') status.mods.forEach((m) => apply(m));
  }
  stats.health = Math.max(1, Math.round(stats.health));
  stats.attack = Math.max(1, stats.attack);
  stats.attackEfficiency = Math.max(10, stats.attackEfficiency);
  for (const key of ['defense', 'resist', 'evasion', 'crit']) stats[key] = Math.max(0, stats[key] || 0);
  return { stats, damageBonus, specials, procs, minionSources };
}
