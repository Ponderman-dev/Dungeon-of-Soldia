// IGNATIUS, THE FORGE HEART (floor 120): the rules of his fight (no Phaser). Mixed into BattleState next to bosses.js.
// User: a FIGHTER with little area damage and no crowd on the floor, who gets more upgrades and stats the longer it goes on.
// All numbers are data on `ignatius` in enemies.json:
//   stages: [{ below, name, attackSpeedPercent, burnPercent, heatPerSec, glow, flame, erupt }]   by his health %, only ever forward
//   upgrades: [{ name, attackPercent, attackSpeedPercent, defense, resist }]   each time his heat gauge fills he forges the next one
//                                                 (in turn, for good, no limit); shares of his attack as the fight began
//   heatAura: { everyMs, apply }                 his heat: every defender keeps burning a little, all fight long
//   armor: { at: [health %], defense, resist }    one iron plate falls at each mark; each is worth that many flat points
//   hotHammer: { stacks, burn, each, melt }           basic hits on the SAME hero heat its armour, then it melts
//   furnace: { ... } on the ability               he locks a hero in his belly (`hero.swallowed`)
//   bombs: { id, count } on the ability          slag bombs: objects with a fuse (`fuse` on slag_bomb)
//   heat.eruption + crust: { rockMs, defense, resist, openMs, damageTakenPercent }   only as a stage with `erupt` begins: a blast, then hard rock, then cracked open
export const ignatiusMethods = {
  initForge(u) {
    u.stage = 0;
    u.auraClock = u.def.heatAura.everyMs;
    u.forged = 0; // upgrades so far
    u.forgeSpeed = 0;
    u.forgeAttack = u.stats.attack;
    if (u.def.armor) { u.armorLeft = u.def.armor.at.length; this.addGuard(u, u.def.armor, u.armorLeft); }
  },

  // Flat points on top of his real stats (Armor Break, Curse and piercing work on them). `n` < 0 takes them off again.
  addGuard(u, spec, n) {
    u.stats.defense += spec.defense * n;
    u.stats.resist += spec.resist * n;
  },

  stageOf(u) {
    return u.def.stages[u.stage || 0];
  },

  tickForge(u, dt, events) {
    const d = u.def, pct = (u.hp / u.maxHp) * 100;
    while (u.stage + 1 < d.stages.length && pct <= d.stages[u.stage + 1].below) {
      u.stage++;
      events.push({ type: 'forgeStage', unit: u, stage: u.stage, def: this.stageOf(u) });
      if (this.stageOf(u).erupt) this.forgeErupt(u, events);
    }
    while (u.armorLeft > 0 && pct <= d.armor.at[d.armor.at.length - u.armorLeft]) {
      u.armorLeft--;
      this.addGuard(u, d.armor, -1);
      events.push({ type: 'armorFall', unit: u, left: u.armorLeft });
    }
    u.auraClock -= dt;
    if (u.auraClock <= 0) {
      u.auraClock += d.heatAura.everyMs;
      if (!u.crust) for (const t of this.defenders()) this.burnBy(u, t, d.heatAura.apply, 'forge_aura', events); // (burnt out: no heat)
    }
    if (u.crust) this.tickCrust(u, dt, events);
    this.tickFurnace(u, dt, events);
  },

  // His heat gauge is full: the next UPGRADE, for the rest of the fight.
  forgeUpgrade(u, events) {
    const list = u.def.upgrades, up = list[u.forged % list.length];
    u.forged++;
    u.stats.attack += (u.forgeAttack * (up.attackPercent || 0)) / 100;
    u.forgeSpeed += up.attackSpeedPercent || 0;
    this.addGuard(u, { defense: up.defense || 0, resist: up.resist || 0 }, 1);
    events.push({ type: 'bossAbility', unit: u, ability: { id: 'stoke', name: up.name }, targets: [] });
    events.push({ type: 'forgeUpgrade', unit: u, count: u.forged, upgrade: up });
  },

  // His burns bite harder each stage.
  burnBy(u, t, specs, id, events) {
    const k = u.def.stages ? this.stageOf(u).burnPercent / 100 : 1;
    for (const spec of specs || []) if (t.alive) this.applyStatus(t, spec.status === 'burn' ? { ...spec, damageMultiplier: spec.damageMultiplier * k } : spec, u, id, events);
  },

  // RED-HOT HAMMER: each basic hit on the same hero heats its armour (flat Armor Break that adds up); at `stacks` it melts.
  // Another target: the count starts over (so a taunt or a hero stepping in spreads the hits).
  hotHit(u, t, events) {
    const H = u.def.hotHammer;
    this.burnBy(u, t, H.burn, 'forge_hit', events);
    if (!t.alive) return;
    u.hot = u.hot && u.hot.uid === t.uid ? { uid: t.uid, n: u.hot.n + 1 } : { uid: t.uid, n: 1 };
    if (u.hot.n < H.stacks) { this.applyStatus(t, { ...H.each, stackEach: true }, u, 'hot_armor', events); return; }
    u.hot = null;
    this.applyStatus(t, H.melt, u, 'melted_armor', events);
    events.push({ type: 'armorMelt', unit: t, from: u });
  },

  // ---- INTO THE FURNACE: a hero is locked in his belly: it can do nothing and nothing else can hit it. `breakPercent` of his
  // health taken off in time = he spits it out; too late = `burnPercent` of the hero's health is gone and he heals.
  startFurnace(u, t, F, events) {
    if (!t || !t.alive) return;
    t.swallowed = u.uid;
    t.pending = null; t.casting = null; t.walkTo = null; t.moving = false;
    if (t.knock) t.knock = null;
    u.furnace = { uid: t.uid, F, left: F.ms, clock: 0, need: (u.maxHp * F.breakPercent) / 100, hp0: u.hp };
    if (u.foe === t.uid) u.foe = null;
    events.push({ type: 'swallow', unit: t, from: u });
  },

  tickFurnace(u, dt, events) {
    const f = u.furnace;
    if (!f) return;
    const t = this.heroes.find((h) => h.uid === f.uid);
    if (!t || !t.alive) { this.openFurnace(u, events, 'dead'); return; }
    if (f.hp0 - u.hp >= f.need) { this.openFurnace(u, events, 'freed'); return; }
    f.left -= dt;
    f.clock += dt;
    if (f.clock >= 1000) { f.clock -= 1000; this.percentHit(u, t, f.F.percentPerSec, events, 'furnaceBurn'); }
    if (f.left > 0 || !t.alive) return;
    this.openFurnace(u, events, 'burnt');
    this.percentHit(u, t, f.F.burnPercent, events, 'furnaceBurn');
    this.healUnit(u, (u.maxHp * f.F.healPercent) / 100, events, { aura: false });
  },

  openFurnace(u, events, how) {
    const f = u.furnace, t = f && this.heroes.find((h) => h.uid === f.uid);
    u.furnace = null;
    if (!t) return;
    t.swallowed = null;
    events.push({ type: 'spitOut', unit: t, from: u, how });
  },

  // ---- SLAG BOMBS: a lump lands beside a hero and stays: `hitsToKill` hits put it out, else it blows when its fuse ends.
  throwBombs(u, B, events) {
    const L = this.rules.movement.layout, pool = this.defenders().filter((h) => !h.minion);
    for (let i = 0; i < B.count && pool.length; i++) {
      const t = pool.splice(Math.floor(this.rng() * pool.length), 1)[0];
      const b = this.makeUnit(this.enemyDefs[B.id], 'enemy', this.floorNo || 1, 1);
      b.hp = b.maxHp = b.def.hitsToKill;
      b.xpless = true;
      b.thrower = u.uid;
      b.fuse = b.def.fuse.ms;
      if (this.hasPositions(t)) {
        const side = t.x > L.width / 2 ? -1 : 1;
        this.place(b, Math.min(L.width - L.marginX, Math.max(L.marginX, t.x + side * (28 + this.rng() * 12))), t.y + this.rng() * 12);
      }
      this.enemies.push(b);
      events.push({ type: 'enemySpawn', unit: b, from: u, thrownBy: u });
    }
  },

  tickFuse(b, dt, events) {
    b.fuse -= dt;
    if (b.fuse > 0) return;
    const S = b.def.fuse, u = this.enemies.find((e) => e.uid === b.thrower) || b;
    const hit = this.defenders().filter((h) => !this.hasPositions(b) || !this.hasPositions(h) || Math.hypot(h.x - b.x, h.y - b.y) <= S.radius);
    events.push({ type: 'slagBoom', unit: b, radius: S.radius, targets: hit });
    for (const h of hit) {
      this.strike(u, h, events, { multiplier: S.damageMultiplier, damageType: 'fire', ability: true, burst: true });
      if (h.alive) this.burnBy(u, h, S.apply, 'slag_bomb', events);
    }
    if (b.alive) this.killUnit(b, events);
  },

  // ---- after an eruption: ROCK (very hard, does nothing), then CRACKED OPEN (still helpless, takes more damage).
  startCrust(u, events) {
    const C = u.def.crust;
    if (!C || !u.alive) return;
    if (u.furnace) this.openFurnace(u, events, 'freed');
    u.crust = { phase: 'rock', left: C.rockMs };
    u.bossCast = null;
    u.pending = null;
    this.addGuard(u, C, 1);
    events.push({ type: 'forgeCrust', unit: u, phase: 'rock' });
  },

  tickCrust(u, dt, events) {
    const C = u.def.crust;
    u.crust.left -= dt;
    if (u.crust.left > 0) return;
    if (u.crust.phase === 'rock') {
      this.addGuard(u, C, -1);
      u.crust = { phase: 'open', left: C.openMs };
      this.applyStatus(u, { status: 'mark', durationMs: C.openMs, damageTakenPercent: C.damageTakenPercent }, u, 'crust', events);
      events.push({ type: 'forgeCrust', unit: u, phase: 'open' });
    } else {
      u.crust = null;
      events.push({ type: 'forgeCrust', unit: u, phase: 'over' });
    }
  },

  // He falls: the hero inside gets out and his bombs go cold with him.
  forgeDeath(u, events) {
    if (u.furnace) this.openFurnace(u, events, 'freed');
    for (const b of [...this.enemies]) if (b.alive && b.thrower === u.uid) this.killUnit(b, events);
  },
};
