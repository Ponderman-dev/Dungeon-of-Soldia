// IGNATIUS, THE FORGE HEART (floor 120): the rules of his fight (no Phaser). Mixed into BattleState next to bosses.js.
// User: a FIGHTER with little area damage and no crowd on the floor, who gets more upgrades and stats the longer it goes on.
// All numbers are data on `ignatius` in enemies.json:
//   stages: [{ below, name, attackSpeedPercent, punchEveryMs, swingMs, punchPercent, punchCapPercent, burnPercent, heatPerSec, glow, flame, erupt, tint }]   by his health %, only ever forward
//   upgrades: [{ name, attackPercent, attackSpeedPercent, defense, resist }]   each time his heat gauge fills he forges the next one
//                                                 (in turn, for good, no limit); shares of his attack as the fight began
//   heatAura: { everyMs, apply }                 his heat: every defender keeps burning a little, all fight long
//   armor: { at: [health %], defense, resist }    one iron plate falls off at each mark (only a LOOK: the fire behind it shows); the defense stays all fight (user)
//   punchAimPercent                              his punches ignore that share of a hero's dodge chance
//   punchBurn: [status]                         every basic punch burns the hero it hits (no armour melting: user)
//   onFire: { fromStage, chancePercent, everyMs, apply }   his hits may set a hero ON FIRE
//   bombs: { id, count } on the ability          slag bombs: objects with a fuse (`fuse` on slag_bomb)
//   change: { ms, damageCutPercent }              every new stage: he stands and ERUPTS into it (the eruption clip), helpless but UNINTERRUPTED (no control takes hold, what held him ends), and takes that much less damage meanwhile (user)
//   heat.eruption + crust: { openMs, damageTakenPercent }   a stage with `erupt`: that change is also a blast on the squad, and after it he is cracked open
export const ignatiusMethods = {
  initForge(u) {
    u.stage = 0;
    u.auraClock = u.def.heatAura.everyMs;
    u.forged = 0; // upgrades so far
    u.forgeSpeed = 0;
    u.forgeAttack = u.stats.attack;
    if (u.def.armor) { u.armorLeft = u.def.armor.at.length; this.addGuard(u, u.def.armor, 1); }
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
    if (!this.changing(u) && u.stage + 1 < d.stages.length && pct <= d.stages[u.stage + 1].below) { // one change at a time: a huge hit skips none
      u.stage++;
      events.push({ type: 'forgeStage', unit: u, stage: u.stage, def: this.stageOf(u) });
      this.forgeErupt(u, events);
    }
    while (u.armorLeft > 0 && pct <= d.armor.at[d.armor.at.length - u.armorLeft]) {
      u.armorLeft--;
      events.push({ type: 'armorFall', unit: u, left: u.armorLeft });
    }
    u.auraClock -= dt;
    if (u.auraClock <= 0) {
      u.auraClock += d.heatAura.everyMs;
      if (!u.crust) for (const t of this.defenders()) this.burnBy(u, t, d.heatAura.apply, 'forge_aura', events); // (burnt out: no heat)
    }
    if (u.crust) this.tickCrust(u, dt, events);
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
    for (const spec of specs || []) if (t.alive) this.applyStatus(t, spec.status === 'burn' || spec.status === 'onFire' ? { ...spec, damageMultiplier: spec.damageMultiplier * k } : spec, u, id, events);
  },

  // His basic punches burn, and may set a hero ON FIRE. The faster he punches (stage), the softer each punch and its burn (user: a flurry, never one big hit).
  hotHit(u, t, events) {
    const soft = this.stageOf(u).punchPercent / 100;
    this.burnBy(u, t, u.def.punchBurn.map((b) => ({ ...b, damageMultiplier: b.damageMultiplier * soft })), 'forge_hit', events);
    this.setOnFire(u, t, events);
  },

  // ON FIRE: from stage `fromStage` on, a basic hit has a chance to set the hero alight (burns, can't act, runs in a panic).
  // One hero at a time, and at least `everyMs` between two.
  setOnFire(u, t, events) {
    const P = u.def.onFire, now = this.floorMs || 0;
    if (!P || u.stage < P.fromStage || !t.alive || t.minion || now < (u.nextFire || 0)) return;
    if (this.rng() * 100 >= P.chancePercent) return;
    u.nextFire = now + P.everyMs;
    this.burnBy(u, t, [P.apply], 'on_fire', events);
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
      this.strike(u, h, events, { multiplier: S.damageMultiplier, damageType: 'fire', ability: true, burst: true, moveName: b.def.name });
      if (h.alive) this.burnBy(u, h, S.apply, 'slag_bomb', events);
    }
    if (b.alive) this.killUnit(b, events);
  },

  // ---- between two stages: the CHANGE (helpless, but hard to hurt), then after a blast CRACKED OPEN (still helpless, takes more damage).
  changing(u) {
    return !!u.crust && u.crust.phase === 'change';
  },

  // Every hit and burn on him while he changes.
  changeCut(u, amount) {
    return this.changing(u) && amount > 0 ? Math.max(1, Math.round(amount * (1 - u.def.change.damageCutPercent / 100))) : amount;
  },

  startChange(u, events) {
    u.crust = { phase: 'change', left: u.def.change.ms };
    u.bossCast = null;
    u.pending = null;
    u.knock = null;
    for (const st of u.statuses.filter((x) => (this.statusDefs[x.type] || {}).control)) { // he shakes off what holds him; nothing new takes hold until he is done (applyStatus)
      u.statuses.splice(u.statuses.indexOf(st), 1);
      events.push({ type: 'status', change: 'expire', unit: u, status: st });
    }
    events.push({ type: 'forgeCrust', unit: u, phase: 'change' });
  },

  tickCrust(u, dt, events) {
    const C = u.def.crust;
    u.crust.left -= dt;
    if (u.crust.left > 0) return;
    if (u.crust.phase === 'change' && this.stageOf(u).erupt) {
      u.crust = { phase: 'open', left: C.openMs };
      this.applyStatus(u, { status: 'mark', durationMs: C.openMs, damageTakenPercent: C.damageTakenPercent }, u, 'crust', events);
      events.push({ type: 'forgeCrust', unit: u, phase: 'open' });
    } else {
      u.crust = null;
      events.push({ type: 'forgeCrust', unit: u, phase: 'over' });
    }
  },

  // He falls: his bombs go cold with him.
  forgeDeath(u, events) {
    for (const b of [...this.enemies]) if (b.alive && b.thrower === u.uid) this.killUnit(b, events);
  },
};
