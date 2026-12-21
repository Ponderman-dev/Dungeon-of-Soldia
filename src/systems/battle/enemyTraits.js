// Enemy traits of NEW ENEMIES BATCH 3 (no Phaser; mixed into BattleState, `this` = the fight).
// All of it is DATA in enemies.json (see docs/systems/enemies.md 'BATCH 3'):
//   split: { into, count }                 Abyss Spawn: when it dies, `count` copies of enemy `into` appear where it fell
//   feed: { percent, max }                 Pit Fiend: every OTHER enemy that dies gives it +percent% attack (max `max` stacks)
//   leech: { percentOfDamage, radius }     Soul Leech: its hits heal the most hurt OTHER enemy within radius
//   ability `chain: { jumps, damageMultiplier, damageType, apply }`   Storm Caller: lightning that jumps hero to hero
//   status spec `fuse: { damageMultiplier, damageType }`   Doom Herald: a Doom that runs out goes off on the hero
//     (the Herald hits it for that much); if the Herald dies first, all its Dooms end harmlessly.
export const enemyTraitsMethods = {
  // An enemy died: split, feed the Pit Fiends, end a dead Herald's Dooms.
  enemyTraitsOnDeath(dead, events) {
    const sp = dead.def.split;
    if (sp && !dead.def.object) {
      for (let i = 0; i < sp.count; i++) this.spawnEnemyUnit(sp.into, dead, events, 30);
      events.push({ type: 'proc', unit: dead, label: 'Split!' });
    }
    if (!dead.def.object) {
      for (const f of this.enemies) {
        const F = f.def.feed;
        if (!F || !f.alive || f === dead) continue;
        f.feedStacks = Math.min(F.max, (f.feedStacks || 0) + 1);
        this.applyStatus(f, { status: 'buff', durationMs: 600000, mods: [{ stat: 'attack', percent: F.percent * f.feedStacks }] }, f, 'pit_feed', events);
        events.push({ type: 'proc', unit: f, label: `Feed x${f.feedStacks}` });
      }
    }
    // A dead Herald's Dooms end without going off.
    for (const h of this.defenders()) {
      const before = h.statuses.length;
      h.statuses = h.statuses.filter((st) => !(st.fuse && st.sourceUid === dead.uid));
      if (h.statuses.length !== before) events.push({ type: 'proc', unit: h, label: 'Doom lifted!' });
    }
  },

  // Soul Leech: after a hit that connected, the most hurt other enemy nearby heals that share of the damage.
  leechHeal(u, hit, events) {
    const L = u.def.leech;
    const amount = Math.round(((hit.amount || 0) * L.percentOfDamage) / 100);
    if (amount <= 0) return;
    const near = (e) => !this.hasPositions(u) || !this.hasPositions(e) || Math.hypot(e.x - u.x, e.y - u.y) <= (L.radius ?? Infinity);
    const pool = this.enemies.filter((e) => e.alive && e !== u && !e.def.object && e.hp < e.maxHp && near(e));
    if (!pool.length) return;
    const t = pool.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
    this.healUnit(t, amount, events, { aura: false });
    events.push({ type: 'proc', unit: u, label: 'Leech!', target: t });
  },

  // Storm Caller: lightning from the caster to the first hero, then to the nearest hero / minion not yet hit.
  enemyChain(u, first, chain, events) {
    const hit = new Set();
    let from = u, target = first;
    for (let jump = 0; target && jump <= chain.jumps; jump++) {
      hit.add(target);
      const res = this.strike(u, target, events, { multiplier: chain.damageMultiplier, damageType: chain.damageType, projectile: 'lightning', from, ability: true });
      if (!res.dodged && target.alive) for (const spec of chain.apply || []) this.applyStatus(target, spec, u, `chain_${u.uid}`, events);
      from = target;
      target = this.defenders().filter((d) => d.alive && !hit.has(d)).sort((a, b) => this.distance(a, from) - this.distance(b, from))[0];
    }
  },

  // Doom Herald: a fused Doom ran out while the Herald still lives: it goes off.
  doomFuse(unit, status, events) {
    const src = this.enemies.find((e) => e.uid === status.sourceUid && e.alive);
    if (!src || !unit.alive) return;
    events.push({ type: 'proc', unit: src, label: 'DOOM!', target: unit });
    this.strike(src, unit, events, { multiplier: status.fuse.damageMultiplier, damageType: status.fuse.damageType || 'dark', ability: true, burst: true });
  },
};
