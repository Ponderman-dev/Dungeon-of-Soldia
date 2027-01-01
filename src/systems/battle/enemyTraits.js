// Enemy traits of NEW ENEMIES BATCH 3 (no Phaser; mixed into BattleState, `this` = the fight).
// All of it is DATA in enemies.json (see docs/systems/enemies.md 'BATCH 3'):
//   split: { into, count }                 Abyss Spawn: when it dies, `count` copies of enemy `into` appear where it fell
//   feed: { percent, max }                 Pit Fiend: every OTHER enemy that dies gives it +percent% attack (max `max` stacks)
//   leech: { percentOfDamage, radius }     Soul Leech: its hits heal the most hurt OTHER enemy within radius
//   ability `chain: { jumps, damageMultiplier, damageType, apply }`   Storm Caller: lightning that jumps hero to hero
//   status spec `fuse: { damageMultiplier, damageType }`   Doom Herald: a Doom that runs out goes off on the hero
//     (the Herald hits it for that much); if the Herald dies first, all its Dooms end harmlessly.
// THE OCEAN ENEMIES (floors 120+; docs/systems/enemies.md 'OCEAN ENEMIES'):
//   sting: { chance, apply }               Lantern Jelly: a MELEE basic / skill hit on it puts `apply` on the attacker
//   bloodScent: { below, attackSpeedPercent }   Reef Shark: that much faster per living hero under `below`% health
//   ability `harpoon: { hitMs, pullMs, gapPx, damageMultiplier }`   Drowned Harpooner: hits after hitMs, then drags the hero to
//     `gapPx` in front of it over pullMs
//   ability `hunt: { target, ms, biteMultiplier }`   Deep Angler: for ms it goes for that hero only; its next bite on it is that much harder
//   ability `shell: { ms, cutPercent, open }`   Coral Titan: hidden for ms (no moves, that much less damage), then `open`
//     (a status) on itself
//   status `charm` on a HERO                Siren: it attacks the nearest other hero (combat.json `charmedHero`)
export const enemyTraitsMethods = {
  // An enemy died: split, feed the Pit Fiends, end a dead Herald's Dooms.
  enemyTraitsOnDeath(dead, events) {
    const sp = dead.def.split;
    if (sp && !dead.def.object) {
      for (let i = 0; i < sp.count; i++) this.spawnEnemyUnit(sp.into, dead, events, 30, null, 'hop');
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
  leechHeal(u, bitten, hit, events) {
    const L = u.def.leech;
    const amount = Math.round(((hit.amount || 0) * L.percentOfDamage) / 100);
    if (amount <= 0) return;
    const near = (e) => !this.hasPositions(u) || !this.hasPositions(e) || Math.hypot(e.x - u.x, e.y - u.y) <= (L.radius ?? Infinity);
    const pool = this.enemies.filter((e) => e.alive && e !== u && !e.def.object && e.hp < e.maxHp && near(e));
    if (!pool.length) return;
    const t = pool.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
    this.healUnit(t, amount, events, { aura: false });
    events.push({ type: 'proc', unit: u, label: 'Leech!', target: t, from: bitten });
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

  // ---- the ocean enemies ----------------------------------------------------------------------------
  jellySting(jelly, attacker, events) {
    const S = jelly.def.sting;
    if (attacker.side !== 'hero' || attacker.damageType !== 'melee' || !attacker.alive || this.rng() * 100 >= S.chance) return;
    for (const spec of S.apply) this.applyStatus(attacker, spec, jelly, 'jelly_sting', events);
  },

  bloodScentSpeed(u) {
    const B = u.def.bloodScent;
    if (!B) return 0;
    return B.attackSpeedPercent * this.heroes.filter((h) => h.alive && h.hp < (h.maxHp * B.below) / 100).length;
  },

  // The anchor flies for hitMs, bites, then the hero slides over (pullTo() is the Warden's Chain Hook, the other way round).
  // It misses when the harpooner or the hero is gone by then.
  throwHarpoon(u, t, a, events) {
    const H = a.harpoon;
    if (!t) return;
    events.push({ type: 'harpoon', unit: u, target: t, hitMs: H.hitMs, pullMs: H.pullMs });
    this.later(H.hitMs, (ev) => {
      if (!u.alive || !t.alive) return;
      const res = this.strike(u, t, ev, { multiplier: H.damageMultiplier, ability: true });
      if (res.dodged || !t.alive) return;
      t.walkTo = null;
      this.pullTo(u, t, { gapPx: H.gapPx, ms: H.pullMs }, ev);
    });
  },

  startHunt(u, a, events) {
    const t = this.abilityTargets(u, a.hunt.target)[0];
    if (!t) return;
    u.foe = t.uid;
    u.hunt = { uid: t.uid, multiplier: a.hunt.biteMultiplier, remaining: a.hunt.ms };
  },

  // Its prey while the hunt lasts (movement.js pickTarget; only a taunt pulls it off).
  huntPrey(u) {
    return (u.hunt && this.heroes.find((h) => h.uid === u.hunt.uid && h.alive)) || null;
  },

  // The multiplier of this bite (0 = a normal one).
  huntBite(u, target, events) {
    if (u.hunt.uid !== target.uid) return 0;
    const m = u.hunt.multiplier;
    u.hunt = null;
    events.push({ type: 'proc', unit: u, label: 'Hunt!', target });
    return m;
  },

  shellUp(u, a, events) {
    u.shelled = { ...a.shell, id: a.id, remaining: a.shell.ms };
    events.push({ type: 'shellUp', unit: u });
  },

  // Damage left after the shell (1:1 when it is not hiding).
  shellCut(target, amount) {
    return target.shelled ? Math.max(1, Math.round(amount * (1 - target.shelled.cutPercent / 100))) : amount;
  },

  tickEnemyTraits(dt, events) {
    for (const u of this.enemies) {
      if (u.hunt && (u.hunt.remaining -= dt) <= 0) u.hunt = null;
      if (!u.alive || !u.shelled || (u.shelled.remaining -= dt) > 0) continue;
      const S = u.shelled;
      u.shelled = null;
      if (S.recoverMs) u.timer = Math.min(u.timer, this.interval(u) - S.recoverMs);
      events.push({ type: 'shellOpen', unit: u, id: S.id });
      this.applyStatus(u, S.open, u, 'shell_open', events);
    }
  },

  // The Siren's song: who a charmed hero goes for, and what it does to a friend. The hit is a share of the FRIEND's own
  // max health (combat.json charmedHero), not the hero's real attack: deep down that would kill at once. No
  // items, procs or crits, and it never lands the last blow.
  charmedFoe(hero) {
    const heroes = this.heroes.filter((h) => h.alive && h !== hero);
    const pool = heroes.length ? heroes : this.minions.filter((m) => m.alive && m.side === 'hero');
    return pool.length ? this.nearest(hero, pool) : null;
  },

  charmedHit(hero, target, events) {
    if (!this.has(hero, 'charm')) return;
    const C = this.rules.charmedHero;
    const want = Math.max(1, Math.round((target.maxHp * C.percentPerSec * Math.min(C.maxIntervalMs, this.interval(hero))) / 100000));
    const amount = Math.min(want, Math.ceil(target.hp + this.shieldAmount(target)) - 1);
    if (amount < 1) return;
    const d = this.dealDamage(target, amount, events);
    events.push({ type: 'attack', attacker: hero, target, basic: true, damageType: hero.damageType, result: d.immune
      ? { dodged: true, invulnerable: true, crit: false, amount: 0, mult: 1 }
      : { dodged: false, crit: false, amount, mult: 1, absorbed: d.absorbed, fullyAbsorbed: d.lost === 0 } });
    this.breakEffects(target, d.broken, events);
  },
};
