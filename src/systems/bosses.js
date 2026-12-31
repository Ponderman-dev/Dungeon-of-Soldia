// Boss rules (no Phaser). Added to BattleState.prototype (see the bottom of BattleState.js), so `this` is the
// fight. Everything a boss does is DATA in enemies.json:
//   boss: true               a boss (big health bar at the top, statusDurationScale 0.5 for control)
//   object: true             never attacks or moves (War Drum, Egg Sac, Phylactery): tap it to focus it
//   abilities: [ ... ]       timed moves, each with an optional wind-up (`castMs`, a red bar over the boss).
//                            A stun / freeze / fear / knockback during the wind-up INTERRUPTS it.
//     { id, name, everyMs, firstMs, castMs, hpBelow (once, at that health %), interruptible (default true),
//       desperate: { hpBelow, minMs, maxMs } (under that health % the next one comes after a random minMs..maxMs; Hailstorm),
//       unstoppable: true (its clock runs while stunned/busy, never cancelled; Hailstorm), minionPercent: { weak, greater }
//         (percentMaxHp / spikes: minions lose that % instead; 100 = a weak minion is destroyed at once),
//       target: 'frontHero' | 'backHero' | 'randomHero' | 'randomHeroes' (+ count) | 'lowestHero' | 'allHeroes' | 'self' | 'allies' | 'meleeNear' | 'near',
//       radius (meleeNear, near), damageMultiplier, damageType, apply: [status specs, + chance %], healAllies (% of their max health),
//       summon: { id, count, max, near, beside (px to the sides), hpPercent (summons' health) } (or a list of them), swap: 'partnerId', daggers: { count, damageMultiplier, apply },
//   armyScale: { healthPercent, attackPercent, squeeze (movement.js), enrage (like combat.json fightEnrage) } (on the boss: everything it summons has that much of its normal health / attack)
//       army: [{ name, summon, hpBelow }] (Morthul: the kinds Raise Dead calls in turn; one with hpBelow comes once, under
//         that health %: armyCall()) + armyMax (enemies alive at most), everyMaxMs (a random wait everyMs..everyMaxMs),
//       channel: { intervalMs, ticks, target, damageMultiplier, damageType, apply, drain: { percentMaxHp }, healSelfPercent (per tick), selfFreeze (looks) },
//       percentMaxHp: every target loses that % of ITS OWN max health (shields still absorb; Hailstorm),
//       sweep: { ms }: the move crosses the screen left to right in `ms`; each target is hit (percentMaxHp, apply)
//         when it reaches it (Hailstorm's wind; event 'windSweep' at the start, 'windHit' per target),
//       spikes: { count, aimEvery, aimTurns, aimSkipFrozen, spacing: { px, ms }, radius, warnMs, gapMs, percentMaxHp, freezeMs }   Ice Spikes: a barrage, one spot every
//         `gapMs` (every `aimEvery`th where a hero stands then), each warned for `warnMs` then it lands:
//         every hero within `radius` loses `percentMaxHp`% health and freezes for `freezeMs`,
//       clones: { statPercent }, shatterClones: { multiplier },
//       charge: { lanes, jumpMs, topY, ms, exitY, returnMs, returnBox: { x0, x1, y0, y1 } }   Gang Charge (Rask): the
//         floor is `lanes` big columns; at the wind-up start he JUMPS to the top (topY) of the column with the most
//         heroes (jumpMs = looks), the column is warned for the rest of the wind-up, then he dashes straight down it
//         and OFF the bottom of the screen (exitY) in `ms`: every defender in that column is hit as he passes it
//         (damageMultiplier + apply). Off screen he can't be hit (`chargeAway`) until he leaps back in to a random
//         spot in returnBox (`returnMs` after the dash). Events 'castStart' (+ lane), 'charge' (+ spot).
//       fan: { clones, knives, spreadDeg, rangePx, widthPx, warnMs, flyMs, minGapPx, spawnBox: { x0, x1, y0, y1 },
//         damageMultiplier, stacks, apply }   Shadow Kunai (Vesh): shadow clones at random spots each throw a fan of
//         knives at a hero; each knife's path is warned first (startFan/tickFans). Events 'fanWarn', 'fanLand', 'kunaiHit'.
//       summon.enragedCount: an enraged twin calls that many instead of `count` }
//     slam: { liftPx, dropMs, shakeMs, shakeIntensity } = looks only: it rises during the wind-up and crashes down (Grukk's Quake Jump)
//     minor: true = a normal enemy's small move (a popup, no red banner); needsHurt: waits until an enemy is hurt;
//     target also 'lowestAlly' (most hurt enemy) / 'lowestOtherAlly' (not itself) / 'otherAllies'; shield: { percentOwnHp, durationMs } on the target
//     burrow: { ms, stunMs, damageMultiplier } (Cave Worm), blink: true (Blink Imp: appears next to its target first)
//     target 'strongestHero' (highest attack: Bog Hag), chain: { jumps, ... } (Storm Caller; battle/enemyTraits.js)
//     recoverMs: no basic attack for that long after the move goes off (its release clip plays out)
//     harpoon / shell / hunt (+ needsSquad: only with 2+ heroes alive): the OCEAN ENEMIES' moves (battle/enemyTraits.js)
//   raise: { radius, into }                  Bone Acolyte: the first enemy dying near it comes back as `into`
//   adapt: { ms }                            Crystal Sentinel: resists the last damage type that hit it, weak to the rest
//   aura: { ids, attackSpeedPercent }        other enemies with these ids attack faster while it lives (War Drum)
//   hatch: { afterMs, into, count }          it turns into enemies after a while (Egg Sac)
//   plates: { count, cutPercent, plateHpPercent, fireMultiplier }   armor plates: less damage until broken (Frost Warden)
//   weakMultiplier / resistMultiplier        its own weak / resist numbers (default combat.json)
//   statusImmune: [status ids]
//   link: { partner, enrage: [mods], reviveMs, revivePercent }        twin bosses (Rask & Vesh)
//   bomber: { damageMultiplier, stunMs }     Powder Bandit: runs at ONE random hero (keeps it) and blows itself up when in
//                                            reach: that hero is hit and stunned; it never attacks normally
//   opening: { army, summon }   called for free as the fight starts (army: true = it counts as the first kind's turn)
//   hpCalls: { id, name, at: [75, 50, 25], summon }   comes at once each time his health falls to one of these % (tickHpCalls())
//   boneGuard: { defense, resist, maxCount } Morthul: + that many points per living enemy beside him (tickBoneGuard())
//   phylactery: { id, hpPercent, reformMs, reformPercent, toughen, maxReforms, summon, boneGuard (true: the crystal gets his boneGuard too) }   a second life (Morthul; back at most maxReforms times)
//   heat: { max, perSec, perFireHit, perIceHit, freezeDrop, chillDrop, eruption: { damageMultiplier, damageType, apply } }
//   stages / upgrades / armor / punchBurn / crust, heatAura, fuse, abilities with bombs   Ignatius: see ignatius.js
//   waves / arm / hitCapPercent, abilities with during, arms, order, pool, lances   Nerezza: see kraken.js
//   mirror: { atStart, atHp: [..], statPercent }                       glass clones of the heroes (Sela)
//   sky: { atHp: [..], durationMs, strikeEveryMs, strike, summon, groundedMs, vulnerable }   flies out of reach (Vharox)

// How far along a lane (0 = its start, 1 = its end) a point is.
function laneProgress(lane) {
  const vx = lane.x2 - lane.x1, vy = lane.y2 - lane.y1, l2 = vx * vx + vy * vy || 1;
  return (p) => Math.max(0, Math.min(1, ((p.x - lane.x1) * vx + (p.y - lane.y1) * vy) / l2));
}

export const bossMethods = {
  // Called for every new enemy (makeUnit): the boss's own state.
  initBoss(u) {
    const d = u.def;
    u.abilities = (d.abilities || []).map((a) => ({ def: a, timer: a.firstMs ?? a.everyMs ?? 0, done: false }));
    u.bossCast = null;
    if (d.plates) { u.plates = d.plates.count; u.plateHp = (u.maxHp * d.plates.plateHpPercent) / 100; }
    if (d.heat) u.heat = 0;
    if (d.stages) this.initForge(u); // Ignatius (ignatius.js)
    if (d.waves) this.initTide(u); // Nerezza (kraken.js)
    if (d.hatch) u.hatchTimer = d.hatch.afterMs;
    if (d.sky) u.skyDone = [];
    if (d.mirror) u.mirrorDone = [];
    u.toughness = 1;
  },

  isBoss(u) {
    return !!(u && u.def && u.def.boss);
  },

  // Can heroes aim at it? (Morthul's dust, Vharox in the sky, a Cave Worm underground, Nerezza behind her water cannot be hit.)
  untargetable(u) {
    return !!u.tideShield || this.outOfPlay(u); // (kraken.js: behind her water she still casts)
  },

  // Enemies that heroes can hit right now.
  targetableEnemies() {
    return this.enemies.filter((e) => e.alive && !this.untargetable(e));
  },

  // A new enemy joins the fight next to `near` (summons, hatchlings, clones). `def` may be a custom def (clones).
  // `beside` = { px, side: -1 | 1 }: at that distance to one side of `near`, level with it (Brood Mother's eggs: heroes
  // must walk over to them); a side without room flips to the other.
  spawnEnemyUnit(defOrId, near, events, spread = 60, beside = null) {
    let def = typeof defOrId === 'string' ? this.enemyDefs[defOrId] : defOrId;
    if (!def) return null;
    // Morthul: HIS army is tougher and hits softer than the same enemies elsewhere (also what an Abomination splits into).
    const A = !def.object && near && (near.def.armyScale || near.armyScale);
    if (A) def = { ...def, stats: { ...def.stats, health: (def.stats.health * A.healthPercent) / 100, attack: (def.stats.attack * A.attackPercent) / 100 } };
    const u = this.makeUnit(def, 'enemy', this.floorNo || 1, 1);
    if (A) u.armyScale = A;
    if (near && this.hasPositions(near)) {
      const L = this.rules.movement.layout;
      const lo = L.marginX, hi = L.width - L.marginX;
      if (beside) {
        let x = near.x + beside.side * (beside.px + (this.rng() - 0.5) * 20);
        if (x < lo || x > hi) x = near.x - beside.side * beside.px;
        this.place(u, Math.min(hi, Math.max(lo, x)), near.y - 10 + (this.rng() - 0.5) * 20);
      } else this.place(u, Math.min(hi, Math.max(lo, near.x + (this.rng() - 0.5) * spread * 2)), near.y + (this.rng() - 0.5) * 30);
    }
    this.enemies.push(u);
    events.push({ type: 'enemySpawn', unit: u, from: near || null });
    return u;
  },

  // Extra attack speed an enemy gets from auras (War Drum).
  auraSpeed(unit) {
    let change = 0;
    for (const e of this.enemies) if (e.alive && e !== unit && e.def.aura && e.def.aura.ids.includes(unit.def.id)) change += e.def.aura.attackSpeedPercent;
    return change;
  },

  // ---- every update ------------------------------------------------------------------------------
  tickBosses(dt, events) {
    // A normal fight that drags on (combat.json fightEnrage): every enemy enrages, by the floor's clock. Never on a boss floor.
    const FE = this.rules.fightEnrage && !this.enemies.some((e) => e.def.boss) ? this.rules.fightEnrage : null;
    for (const u of [...this.enemies]) {
      if (!u.alive) continue;
      const d = u.def;
      if (d.hatch) {
        u.hatchTimer -= dt;
        if (u.hatchTimer <= 0) {
          for (let i = 0; i < d.hatch.count; i++) this.spawnEnemyUnit(d.hatch.into, u, events, 30);
          events.push({ type: 'hatch', unit: u });
          u.xpless = true;
          this.killUnit(u, events);
          continue;
        }
      }
      if (d.fuse) { this.tickFuse(u, dt, events); continue; } // Ignatius's slag bombs (ignatius.js)
      if (d.arm) { this.tickArm(u, dt, events); continue; } // Nerezza's tentacle (kraken.js)
      if (d.bomber) { this.tickBomber(u, events); continue; }
      if (u.spikes && u.spikes.length) this.tickSpikes(u, dt, events);
      if (u.fans && u.fans.length) this.tickFans(u, dt, events);
      if (u.chargeHits && u.chargeHits.length) this.tickChargeHits(u, dt, events);
      if (u.chargeAway > 0) u.chargeAway -= dt; // Gang Charge: off the screen / leaping back in
      if (u.sweeps && u.sweeps.length) this.tickSweeps(u, dt, events);
      if (d.reformFor) { this.tickBarrier(u, events); this.tickPhylactery(u, dt, events); }
      if (d.heat) this.tickHeat(u, dt, events);
      if (d.stages) this.tickForge(u, dt, events); // Ignatius: stages, armour, rock (ignatius.js)
      if (d.waves) this.tickTide(u, dt, events); // Nerezza: portals, shield, whirlpool (kraken.js)
      if (!u.alive) continue;
      if (d.opening && !u.opened) { u.opened = true; this.summonFor(u, d.opening, events); } // Morthul: skeletons stand with him from the start
      if (d.hpCalls && !u.dust) this.tickHpCalls(u, events);
      if (d.boneGuard) this.tickBoneGuard(u);
      if (u.reviveTimer > 0) this.tickRevive(u, dt, events);
      if (d.sky) this.tickSky(u, dt, events);
      if (d.mirror) this.checkMirror(u, events);
      if (u.burrowed) this.tickBurrow(u, dt, events);
      if (u.adapt) this.tickAdapt(u, dt, events);
      if (u.abilities && u.abilities.length) this.tickAbilities(u, dt, events);
      if (d.boss && this.rules.bossEnrage) this.tickTimeEnrage(u, dt, events);
      else if (u.armyScale && u.armyScale.enrage && !d.object) this.tickTimeEnrage(u, dt, events, u.armyScale.enrage, this.floorMs || 0); // Morthul's soft-hitting army: a fight can't go on for ever
      else if (FE && !d.object) this.tickTimeEnrage(u, dt, events, FE, this.floorMs || 0);
    }
  },

  // TIMED ENRAGE (combat.json bossEnrage): after `afterMs` of fighting a boss gets an ENRAGED step, then one more every
  // `everyMs` (max `maxSteps`); each step is its own `buff` status with `mods`, so they add up.
  // FIGHT ENRAGE (combat.json fightEnrage, same shape): the same for every enemy of a NORMAL fight that drags on, counted
  // on the floor's clock (`clock`), so an enemy that joins late is as angry as the rest: no fight lasts for ever.
  tickTimeEnrage(u, dt, events, E = this.rules.bossEnrage, clock = null) {
    u.fightMs = clock ?? (u.fightMs || 0) + dt;
    if (u.fightMs < E.afterMs) return;
    const want = Math.min(E.maxSteps, Math.floor((u.fightMs - E.afterMs) / E.everyMs) + 1);
    while ((u.enrageSteps || 0) < want) {
      u.enrageSteps = (u.enrageSteps || 0) + 1;
      this.applyStatus(u, { status: 'buff', durationMs: 3600000, mods: E.mods }, u, `timeEnrage${u.enrageSteps}`, events);
      events.push({ type: 'enrage', unit: u, timed: u.enrageSteps });
    }
  },

  // ---- the new enemies (step 5, batch 2) --------------------------------------------------------
  // Cave Worm (ability `burrow: { ms, stunMs, damageMultiplier }`): underground it can't be hit or attack; then it pops
  // up under a random hero (or minion), hits it and stuns it.
  startBurrow(u, spec, events) {
    u.burrowed = { remaining: spec.ms, spec };
    u.pending = null;
    for (const x of this.allUnits()) if (x.foe === u.uid) x.foe = null;
    if (this.focusUid === u.uid) this.focusUid = null;
    events.push({ type: 'burrow', unit: u });
  },

  tickBurrow(u, dt, events) {
    u.burrowed.remaining -= dt;
    if (u.burrowed.remaining > 0) return;
    const spec = u.burrowed.spec;
    u.burrowed = null;
    const t = this.defenders().length ? this.pickWeighted(this.defenders()) : null;
    if (t && this.hasPositions(t) && this.hasPositions(u)) {
      const L = this.rules.movement.layout;
      u.x = Math.min(L.width - L.marginX, Math.max(L.marginX, t.x + (this.rng() < 0.5 ? -1 : 1) * 30));
      u.y = Math.max(L.enemyY + L.topMarginY, t.y - 20);
    }
    events.push({ type: 'surface', unit: u, target: t || null });
    if (!t) return;
    u.foe = t.uid;
    if (spec.damageMultiplier) this.strike(u, t, events, { multiplier: spec.damageMultiplier, ability: true });
    if (t.alive && spec.stunMs) this.applyStatus(t, { status: 'stun', durationMs: spec.stunMs }, u, 'worm_surface', events);
  },

  // Bone Acolyte (`raise: { radius, into }`): the FIRST enemy that dies near it comes back as `into` (once per acolyte).
  acolyteRaise(victim, events) {
    if (victim.def.object || victim.def.boss || victim.def.raise) return;
    for (const a of this.enemies) {
      const r = a.def.raise;
      if (!r || !a.alive || a.usedRaise || a === victim) continue;
      if (this.hasPositions(a) && this.hasPositions(victim) && Math.hypot(a.x - victim.x, a.y - victim.y) > r.radius) continue;
      a.usedRaise = true; // (its own flag: `raised` means 'a Death Coil already raised a skeleton from this body')
      const risen = this.spawnEnemyUnit(r.into, victim, events, 10);
      events.push({ type: 'raiseDead', unit: a, from: victim, risen });
      return;
    }
  },

  // Crystal Sentinel (`adapt: { ms }`): a hit of a damage type makes it resist THAT type for `ms` and be weak to every
  // other type meanwhile. Before its first hit (and after it wears off) it is plain.
  adaptTo(u, type, events) {
    const ms = u.def.adapt.ms;
    if (u.adapt && u.adapt.type === type) { u.adapt.remaining = ms; return; }
    u.adapt = { type, remaining: ms };
    u.resists = [type];
    u.weak = Object.keys(this.damageTypes).filter((t) => t !== type && !t.startsWith('_') && this.damageTypes[t].element !== false); // not Poison's own type
    events.push({ type: 'adapt', unit: u, damageType: type });
  },

  tickAdapt(u, dt, events) {
    u.adapt.remaining -= dt;
    if (u.adapt.remaining > 0) return;
    u.adapt = null;
    u.resists = u.def.resists || [];
    u.weak = u.def.weak || [];
    events.push({ type: 'adapt', unit: u, damageType: null });
  },

  // Interrupted: a stun, freeze, fear or knockback during a wind-up (or a channel) stops it.
  bossDisrupted(u) {
    return this.isStunned(u) || this.has(u, 'fear') || !!u.knock;
  },

  tickAbilities(u, dt, events) {
    if (u.dust || u.shelled || this.outOfPlay(u)) return;
    this.tickUnstoppable(u, dt, events);
    const c = u.bossCast;
    if (c) {
      if (c.def.interruptible !== false && this.bossDisrupted(u)) {
        u.bossCast = null;
        events.push({ type: 'castCancel', unit: u, skill: { name: c.def.name, kind: 'attack' }, reason: 'interrupted' });
        return;
      }
      c.remaining -= dt;
      // The blow starts `landMs` before the wind-up is over, so the hit counts as it LANDS (user: heroes fell with the fist still up).
      if (!c.channel && !c.swung && c.def.landMs && c.remaining <= c.def.landMs) {
        c.swung = true;
        events.push({ type: 'bossSwing', unit: u, ability: c.def, landMs: Math.max(0, c.remaining) });
      }
      if (c.channel) {
        c.channel.timer -= dt;
        while (c.channel.timer <= 0 && c.channel.tick < c.channel.spec.ticks) {
          this.channelTick(u, c, events);
          c.channel.timer += c.channel.spec.intervalMs;
        }
        if (c.channel.tick >= c.channel.spec.ticks) u.bossCast = null;
        return;
      }
      if (c.remaining > 0) return;
      u.bossCast = null;
      this.releaseAbility(u, c.def, events, c);
      return;
    }
    if (this.isStunned(u) || this.has(u, 'fear')) return;
    for (const ab of u.abilities) {
      if (ab.def.unstoppable) continue; // tickUnstoppable()
      if (ab.def.during && ab.def.during !== this.tidePart(u)) continue; // Nerezza (kraken.js): this move belongs to the other part of the wave
      const a = ab.def.army ? this.armyCall(u, ab.def) : ab.def;
      // A heal with nobody hurt waits (it stays ready).
      if (a.needsHurt && !this.enemies.some((e) => e.alive && !e.def.object && e.hp < e.maxHp)) { if (ab.timer > 0) ab.timer -= dt; continue; }
      if (a.needsSquad && this.heroes.filter((h) => h.alive).length < 2) { if (ab.timer > 0) ab.timer -= dt; continue; } // Siren: nobody left to turn on
      let ready = false;
      if (a.hpBelow !== undefined) ready = !ab.done && (u.hp / u.maxHp) * 100 < a.hpBelow;
      else {
        ab.timer -= dt;
        ready = ab.timer <= 0;
      }
      if (!ready) continue;
      if (a.hpBelow !== undefined) ab.done = true;
      else ab.timer += this.nextGap(u, a);
      this.startAbility(u, a, events);
      return; // one at a time
    }
  },

  // Morthul's army (`army` on Raise Dead): what this call brings. The kinds take turns (skeletons, archers, abominations,
  // again...). A kind with `hpBelow` (the Dragon) is outside the turns: it is the next call once he is under that health %.
  armyCall(u, a) {
    const special = a.army.find((w) => w.hpBelow !== undefined && (u.hp / u.maxHp) * 100 < w.hpBelow && !(u.armyDone || []).includes(w.name));
    const turns = a.army.filter((w) => w.hpBelow === undefined);
    const w = special || turns[(u.armyTurn || 0) % turns.length];
    return { ...a, name: w.name, summon: w.summon, special: !!special };
  },

  // Morthul's Abominations (`hpCalls`): each time his health falls to one of the `at` % they come at once: no wind-up, nothing stops
  // it, armyMax does not count. Once per mark; a new life (his crystal) brings back the marks below his new health.
  tickHpCalls(u, events) {
    const C = u.def.hpCalls, p = (u.hp / u.maxHp) * 100;
    if (u.hpMarksLife !== (u.reforms || 0)) { u.hpMarksLife = u.reforms || 0; u.hpMarks = C.at.filter((m) => m < p || !u.hpMarksLife); }
    while (u.hpMarks.length && p <= u.hpMarks[0]) { u.hpMarks.shift(); this.releaseAbility(u, { id: C.id, name: C.name, summon: C.summon }, events); }
  },

  // `unstoppable` moves (Frost Warden's Hailstorm): their clock runs even while the boss is stunned or busy with another
  // move, and nothing cancels them. Due while he is free: the normal wind-up; due while he is busy or stunned: it goes
  // off at once (session 30, user: Hailstorm must come every 5s; stuns and his other moves used to skip a third of them).
  tickUnstoppable(u, dt, events) {
    for (const ab of u.abilities) {
      if (!ab.def.unstoppable) continue;
      const a = ab.def.army ? this.armyCall(u, ab.def) : ab.def;
      ab.timer -= dt;
      if (ab.timer > 0) continue;
      ab.timer += this.nextGap(u, a);
      if (u.bossCast || this.isStunned(u) || this.has(u, 'fear')) this.releaseAbility(u, a, events);
      else this.startAbility(u, a, events);
    }
  },

  // The wait until a timed move comes again (`desperate`: under that health % a random, shorter wait).
  nextGap(u, a) {
    if (a.desperate && (u.hp / u.maxHp) * 100 < a.desperate.hpBelow) return a.desperate.minMs + this.rng() * (a.desperate.maxMs - a.desperate.minMs);
    return a.everyMs + (a.everyMaxMs ? this.rng() * (a.everyMaxMs - a.everyMs) : 0); // everyMaxMs: a random wait
  },

  startAbility(u, a, events) {
    if (u.pending) {
      u.pending = null;
      events.push({ type: 'attackCancel', unit: u, reason: 'ability' });
    }
    // Giantslayer's Brand: while a holder lives, boss wind-ups take `bossWindup`% longer (20 per copy).
    const slow = this.heroes.filter((h) => h.alive && h.specials).reduce((n, h) => n + (h.specials.bossWindup || 0), 0);
    const castMs = (a.castMs || 0) * (1 + slow / 100);
    const lane = a.charge ? this.chargeLane(u, a) : null; // Gang Charge: the lane is fixed when the wind-up starts
    if (lane && lane.x1 !== undefined) { u.x = lane.x1; u.y = lane.y1; } // ...and he jumps to its top (the scene shows the leap)
    if (castMs <= 0 && !a.channel) return this.releaseAbility(u, a, events, { lane });
    u.bossCast = { def: a, remaining: castMs, total: castMs, channel: null, lane };
    events.push({ type: 'castStart', unit: u, skill: { name: a.name, kind: 'attack' }, castMs, boss: true, ability: a, lane });
  },

  // The heroes a move goes for.
  abilityTargets(u, target, radius, count) {
    const heroes = this.heroes.filter((h) => h.alive);
    const all = this.defenders();
    if (!heroes.length && target !== 'self' && target !== 'allies') return [];
    const dist = (h) => (this.hasPositions(u) && this.hasPositions(h) ? Math.hypot(h.x - u.x, h.y - u.y) : 0);
    switch (target) {
      case 'frontHero': return [heroes.reduce((a, b) => (dist(b) < dist(a) ? b : a))];
      case 'backHero': return [heroes.reduce((a, b) => (dist(b) > dist(a) ? b : a))];
      case 'randomHero': return [heroes[Math.floor(this.rng() * heroes.length)]];
      case 'randomHeroes': { // `count` different heroes at random (Brood Mother's Sticky Webs)
        const pool = [...heroes], out = [];
        while (pool.length && out.length < (count || 1)) out.push(pool.splice(Math.floor(this.rng() * pool.length), 1)[0]);
        return out;
      }
      case 'lowestHero': return [heroes.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a))];
      case 'strongestHero': return [heroes.reduce((a, b) => (b.stats.attack > a.stats.attack ? b : a))]; // Bog Hag's hex
      case 'allHeroes': return all;
      case 'meleeNear': return all.filter((h) => h.damageType === 'melee' && (!this.hasPositions(h) || dist(h) <= (radius || 100)));
      case 'near': return all.filter((h) => !this.hasPositions(h) || dist(h) <= (radius || 100)); // everyone close by: Skeleton Dragon's Tail Sweep
      case 'self': return [u];
      case 'allies': return this.enemies.filter((e) => e.alive);
      case 'otherAllies': return this.enemies.filter((e) => e.alive && e !== u && !e.def.object); // Lava Hound's howl
      case 'lowestAlly': // the most hurt enemy (by health %): Goblin Shaman heals
      case 'lowestOtherAlly': { // the same, never itself: Shieldbearer shields
        const live = this.enemies.filter((e) => e.alive && !e.def.object && !this.untargetable(e) && (target === 'lowestAlly' || e !== u));
        return live.length ? [live.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a))] : [];
      }
      default: return [];
    }
  },

  // A boss move goes off.
  releaseAbility(u, a, events, cast = null) {
    if (a.charge) return this.releaseCharge(u, a, cast && cast.lane, events);
    if (a.fan) return this.startFan(u, a, events);
    if (a.channel) {
      u.bossCast = { def: a, remaining: a.channel.ticks * a.channel.intervalMs, total: a.channel.ticks * a.channel.intervalMs, channel: { spec: a.channel, timer: 0, tick: 0 } };
      events.push({ type: 'bossAbility', unit: u, ability: a, targets: [] });
      this.summonFor(u, a, events); // Frozen Rest: the knights come as he starts to heal
      return;
    }
    if (a.burrow) return this.startBurrow(u, a.burrow, events); // Cave Worm
    if (a.recoverMs) u.timer = Math.min(u.timer, this.interval(u) - a.recoverMs); // its release clip plays out before the next basic attack
    const targets = this.abilityTargets(u, a.target, a.radius, a.count);
    if (a.target === 'lowestOtherAlly' && !targets.length) return; // a Shieldbearer alone: no one to guard, no popup
    // Blink Imp: it appears next to its target first (then the hit below).
    if (a.blink && targets[0] && this.hasPositions(u) && this.hasPositions(targets[0])) {
      const t = targets[0], L = this.rules.movement.layout;
      const from = { x: u.x, y: u.y };
      u.x = Math.min(L.width - L.marginX, Math.max(L.marginX, t.x + (t.x > L.width / 2 ? -34 : 34)));
      u.y = Math.max(L.enemyY + L.topMarginY, t.y - 10);
      u.foe = t.uid;
      events.push({ type: 'blink', unit: u, from, target: t });
    }
    events.push({ type: 'bossAbility', unit: u, ability: a, targets: a.sweep ? [] : targets, minor: !!a.minor, swung: !!(cast && cast.swung) }); // a sweep marks each hero when it gets there
    if (a.spikes) this.startSpikes(u, a.spikes, events);
    if (a.chain && targets[0]) return this.enemyChain(u, targets[0], a.chain, events); // Storm Caller (enemyTraits.js)
    if (a.sweep) return this.startSweep(u, a, targets, events);
    if (a.harpoon) return this.throwHarpoon(u, targets[0], a, events); // Drowned Harpooner
    if (a.shell) this.shellUp(u, a, events); // Coral Titan
    if (a.hunt) this.startHunt(u, a, events); // Deep Angler
    if (a.bombs) return this.throwBombs(u, a.bombs, events); // Ignatius
    if (a.arms) return this.callArms(u, a.arms, events); // Nerezza (kraken.js), and the next three
    if (a.pool) return this.openPool(u, a.pool, events);
    if (a.order && targets[0]) { this.queenMark = { hero: targets[0], left: a.order.ms, total: a.order.ms }; return; }
    if (a.lances) return this.throwLances(u, targets, a.lances, events);
    for (const t of targets) {
      if (!t.alive) continue;
      if (a.percentMaxHp) this.percentHit(u, t, a.percentMaxHp, events, 'percentHit', a.minionPercent);
      if (!t.alive) continue;
      if (a.damageMultiplier) this.strike(u, t, events, { multiplier: a.damageMultiplier, damageType: a.damageType, ability: true, moveName: a.name, noImpact: a.look === 'slagHammer' });
      if (!t.alive) continue;
      for (const spec of a.apply || []) if (spec.chance == null || this.rng() * 100 < spec.chance) this.applyStatus(t, spec, u, `boss_${a.id}`, events); // `chance` %: Tail Sweep's stun
      if (a.healAllies) this.healUnit(t, (t.maxHp * a.healAllies) / 100, events, { aura: false });
      // Shieldbearer: a shield of `percentOwnHp` of ITS OWN max health on the target (the same move refills it).
      if (a.shield) this.applyStatus(t, { status: 'shield', amount: Math.round((u.maxHp * a.shield.percentOwnHp) / 100), durationMs: a.shield.durationMs }, u, `ability_${a.id}`, events);
    }
    this.summonFor(u, a, events);
    if (a.swap) {
      const p = this.enemies.find((e) => e.alive && e.def.id === a.swap);
      if (p && this.hasPositions(u) && this.hasPositions(p)) {
        [u.x, p.x] = [p.x, u.x];
        [u.y, p.y] = [p.y, u.y];
        [u.homeX, p.homeX] = [p.homeX, u.homeX];
        [u.homeY, p.homeY] = [p.homeY, u.homeY];
        for (const h of this.heroes) if (h.foe === u.uid || h.foe === p.uid) h.foe = null; // melee heroes pick again
        events.push({ type: 'swap', unit: u, with: p });
      }
    }
    if (a.daggers) {
      const pool = this.defenders();
      for (let i = 0; i < a.daggers.count && pool.length; i++) {
        const t = this.pickWeighted(pool);
        if (!t.alive) continue;
        this.throwKnife(u, u, t, events, (ev) => {
          this.strike(u, t, ev, { multiplier: a.daggers.damageMultiplier, ability: true, moveName: a.name });
          if (t.alive) for (const spec of a.daggers.apply || []) this.applyStatus(t, spec, u, `boss_${a.id}_dagger`, ev);
        });
      }
    }
    if (a.clones) this.spawnClones(u, a.clones.statPercent, events);
    if (a.shatterClones) this.shatterClones(u, a.shatterClones.multiplier, events);
  },

  // A knife flies from `from` to t; `land(events)` = its hit, when it gets there (combat.json attackTiming.knifeMs; lost if boss u dies first).
  throwKnife(u, from, t, events, land) {
    events.push({ type: 'projectile', from, to: t, kind: 'knife' });
    (u.chargeHits ||= []).push({ t, remaining: this.rules.attackTiming.knifeMs || 0, fn: (_, ev) => land(ev) });
    if (!this.rules.attackTiming.knifeMs) this.tickChargeHits(u, 0, events);
  },

  // A move's `summon`: one spec, or a list (War Drum: goblin + archer).
  summonFor(u, a, events) {
    let came = 0;
    for (const sm of a.summon ? [].concat(a.summon) : []) {
      const room = a.armyMax && !a.special ? a.armyMax - this.enemies.filter((e) => e.alive && e !== u && !e.def.object).length : Infinity; // Morthul: the whole army has a limit
      const have = this.enemies.filter((e) => e.alive && e.def.id === sm.id).length;
      const first = this.rng() < 0.5 ? -1 : 1; // `beside` (px): to its sides, every other one on the other side
      const count = u.enraged && sm.enragedCount ? sm.enragedCount : sm.count; // an enraged twin calls more
      for (let i = 0; i < Math.min(count, room) && have + i < (sm.max ?? Infinity); i++) {
        came++;
        const sp = this.spawnEnemyUnit(sm.id, u, events, sm.near ? 90 : 60, sm.beside ? { px: sm.beside, side: i % 2 ? -first : first } : null);
        if (sp && sm.hpPercent) sp.hp = sp.maxHp = Math.max(1, Math.round((sp.maxHp * sm.hpPercent) / 100)); // War Drum: weaker summoned goblins
      }
    }
    if (a.army && a.special) (u.armyDone ||= []).push(a.name);
    else if (a.army && came) u.armyTurn = (u.armyTurn || 0) + 1; // the army was full: the same kind comes next time
  },

  // One tick of a boss channel (Blizzard, Soul Drain).
  channelTick(u, c, events) {
    const s = c.channel.spec;
    c.channel.tick++;
    const targets = this.abilityTargets(u, s.target);
    events.push({ type: 'bossChannel', unit: u, ability: c.def, targets, tick: c.channel.tick });
    for (const t of targets) {
      if (!t.alive) continue;
      if (s.damageMultiplier) this.strike(u, t, events, { multiplier: s.damageMultiplier, damageType: s.damageType, ability: true });
      if (s.drain && t.alive) {
        const amount = this.percentHit(u, t, s.drain.percentMaxHp, events, 'drain');
        if (amount) this.healUnit(u, amount, events, { aura: false });
      }
      if (t.alive) for (const spec of s.apply || []) this.applyStatus(t, spec, u, `boss_${c.def.id}`, events);
    }
    // Frost Warden's Frozen Rest: he heals himself while he channels.
    if (s.healSelfPercent && u.alive) this.healUnit(u, (u.maxHp * s.healSelfPercent) / 100, events, { aura: false });
  },

  // `t` loses `pct`% of its own max health (shields absorb; no defense, no dodge). Returns the amount (0 = immune).
  // Event 'drain' (Soul Drain) or 'percentHit' (Hailstorm, Ice Spikes).
  // `minionPct` = { weak, greater }: a minion loses that % instead (100+ = gone at once: Ice Spikes on weak minions).
  percentHit(u, t, pct, events, type = 'percentHit', minionPct = null) {
    if (t.minion && minionPct) {
      pct = t.greater ? minionPct.greater ?? pct : minionPct.weak ?? pct;
      if (pct >= 100) { events.push({ type, unit: t, from: u, amount: t.hp }); t.hp = 0; this.killUnit(t, events, u); return 0; }
    }
    const amount = Math.max(1, Math.round((t.maxHp * pct) / 100));
    const d = this.dealDamage(t, amount, events);
    events.push({ type, unit: t, from: u, amount: d.immune ? 0 : amount - d.absorbed });
    this.breakEffects(t, d.broken, events, u);
    if (t.hp <= 0 && t.alive) this.killUnit(t, events, u);
    return d.immune ? 0 : amount;
  },

  // ---- Frost Warden: Hailstorm (a wind that crosses the screen) --------------------------------------
  // Each target is hit when the wind gets to it: `sweep.ms` x (its x / screen width).
  startSweep(u, a, targets, events) {
    const W = this.rules.movement.layout.width;
    u.sweeps = u.sweeps || [];
    for (const t of targets) u.sweeps.push({ a, t, remaining: this.hasPositions(t) ? (a.sweep.ms * Math.min(W, Math.max(0, t.x))) / W : 0 });
    events.push({ type: 'windSweep', unit: u, ability: a, ms: a.sweep.ms });
  },

  tickSweeps(u, dt, events) {
    for (const sw of [...u.sweeps]) {
      sw.remaining -= dt;
      if (sw.remaining > 0) continue;
      u.sweeps.splice(u.sweeps.indexOf(sw), 1);
      const { a, t } = sw;
      if (!t.alive) continue;
      events.push({ type: 'windHit', unit: t, from: u, ability: a });
      if (a.percentMaxHp) this.percentHit(u, t, a.percentMaxHp, events, 'percentHit', a.minionPercent);
      if (t.alive) for (const spec of a.apply || []) this.applyStatus(t, spec, u, `boss_${a.id}`, events);
    }
  },

  // ---- Frost Warden: Ice Spikes ------------------------------------------------------------------
  // A barrage of `count` spikes over `count` x `gapMs`: one after another a spot is picked (every `aimEvery`th one
  // where a hero stands right then, the rest anywhere on the fight floor), warned for `warnMs`, then it lands.
  startSpikes(u, spec, events) {
    u.spikes = u.spikes || [];
    for (let i = 0; i < spec.count; i++) u.spikes.push({ spec, wait: i * (spec.gapMs || 0), aimed: !!spec.aimEvery && i % spec.aimEvery === 0, remaining: null });
  },

  // `aimTurns`: aimed spikes go to each living hero in turn (else a random hero). `spacing: { px, ms }`: a spot
  // closer than `px` to a spike from the last `ms` is picked again (a few tries), so spikes don't pile up in one place.
  spikeSpot(u, sp) {
    const L = this.rules.movement.layout, spec = sp.spec;
    let heroes = this.defenders().filter((h) => h.alive && this.hasPositions(h));
    if (spec.aimSkipFrozen && heroes.some((h) => !this.has(h, 'freeze'))) heroes = heroes.filter((h) => !this.has(h, 'freeze')); // aimed spikes leave frozen heroes alone
    const recent = (u.spikeLog || []).filter((r) => this.floorMs - r.at < (spec.spacing ? spec.spacing.ms : 0));
    const crowded = (p) => spec.spacing && recent.some((r) => Math.hypot(r.x - p.x, r.y - p.y) < spec.spacing.px);
    let spot;
    for (let tries = 0; tries < 8; tries++) {
      if (sp.aimed && heroes.length) {
        const h = spec.aimTurns ? heroes[(u.spikeTurn = (u.spikeTurn || 0) + 1) % heroes.length] : heroes[Math.floor(this.rng() * heroes.length)];
        spot = { x: h.x + (this.rng() - 0.5) * 24, y: h.y + (this.rng() - 0.5) * 24 };
      } else spot = { x: L.marginX + this.rng() * (L.width - 2 * L.marginX), y: L.enemyY - 60 + this.rng() * (L.heroY - L.enemyY + 80) }; // the whole fight floor
      if (!crowded(spot)) break;
    }
    u.spikeLog = [...recent, { ...spot, at: this.floorMs }];
    return { ...spot, at: this.floorMs };
  },

  tickSpikes(u, dt, events) {
    for (const sp of [...u.spikes]) {
      if (sp.remaining === null) { // still waiting for its turn
        sp.wait -= dt;
        if (sp.wait > 0) continue;
        Object.assign(sp, this.spikeSpot(u, sp));
        sp.remaining = sp.total = sp.spec.warnMs;
        events.push({ type: 'spikeWarn', unit: u, spike: sp });
        continue;
      }
      sp.remaining -= dt;
      if (sp.remaining > 0) continue;
      u.spikes.splice(u.spikes.indexOf(sp), 1);
      const hit = this.defenders().filter((h) => h.alive && this.hasPositions(h) && Math.hypot(h.x - sp.x, h.y - sp.y) <= sp.spec.radius);
      events.push({ type: 'spikeLand', unit: u, spike: sp, targets: hit });
      for (const h of hit) {
        this.percentHit(u, h, sp.spec.percentMaxHp, events, 'percentHit', sp.spec.minionPercent);
        if (h.alive && sp.spec.freezeMs) this.applyStatus(h, { status: 'freeze', durationMs: sp.spec.freezeMs }, u, 'ice_spike', events);
      }
    }
  },

  // ---- Morthul: Bone Guard ------------------------------------------------------------------------
  // Each other living enemy (not objects) gives him `defense` and `resist` POINTS, counting at most `maxCount` of them
  // (user: flat points that grow with the army, no percentage; one skeleton must matter little, he can always be hurt).
  // Real stats, so Armor Break, Curse and piercing work on them.
  tickBoneGuard(u) {
    const B = u.def.boneGuard, had = u.guardCount || 0;
    const n = Math.min(B.maxCount, this.enemies.filter((e) => e !== u && e.alive && !e.dust && !e.def.object).length);
    if (n === had) return;
    u.stats.defense += (n - had) * B.defense;
    u.stats.resist += (n - had) * B.resist;
    u.guardCount = n;
  },

  // Bone Abomination (`bodyguard: { sharePercent }` in enemies.json): while one lives, it takes that share of every hit on the
  // boss (the nearest one to him; several do not add up). Returns the amount the boss still takes.
  bodyguardHit(attacker, boss, amount, events) {
    const pool = this.enemies.filter((e) => e.alive && e !== boss && e.def.bodyguard);
    if (!pool.length || amount <= 1) return amount;
    const g = this.hasPositions(boss) ? this.nearest(boss, pool) : pool[0];
    const part = Math.min(amount - 1, Math.round((amount * g.def.bodyguard.sharePercent) / 100));
    if (part <= 0) return amount;
    const d = this.dealDamage(g, part, events);
    events.push({ type: 'intercepted', unit: g, ally: boss, amount: d.immune ? 0 : part - d.absorbed });
    this.breakEffects(g, d.broken, events, attacker);
    if (g.hp <= 0 && g.alive) this.killUnit(g, events, attacker);
    return amount - part;
  },

  // DRAGON BARRIER (`barrier: { on, cutPercent }` in enemies.json; user's pick): while the Skeleton Dragon lives, Morthul's crystal takes
  // that much less damage. Its 10 seconds keep running. Returns the damage that is left.
  barrierOf(target) {
    return target.def.reformFor ? this.enemies.find((e) => e.alive && e.def.barrier && e.def.barrier.on === target.def.id) || null : null;
  },

  barrierCut(target, amount) {
    const by = amount > 1 ? this.barrierOf(target) : null;
    return by ? Math.max(1, Math.round(amount * (1 - by.def.barrier.cutPercent / 100))) : amount;
  },

  // Tells the scene when the barrier closes or breaks (the dragon fell while the crystal still stands).
  tickBarrier(crystal, events) {
    const on = !!this.barrierOf(crystal);
    if (on !== !!crystal.barrierUp) events.push({ type: 'dragonBarrier', unit: crystal, on });
    crystal.barrierUp = on;
  },

  // ---- Frost Warden: armor plates ----------------------------------------------------------------
  // A hit on a plated boss: it takes `cutPercent` less, and the plate loses health (x fireMultiplier for fire).
  plateHit(target, amount, type, events) {
    const p = target.def.plates;
    if (!p || !(target.plates > 0)) return amount;
    target.plateHp -= amount * (type === 'fire' ? p.fireMultiplier : 1);
    if (target.plateHp <= 0) {
      target.plates--;
      target.plateHp = (target.maxHp * p.plateHpPercent) / 100;
      events.push({ type: 'plateBreak', unit: target, left: target.plates });
    }
    return Math.max(1, Math.round(amount * (1 - p.cutPercent / 100)));
  },

  // ---- Ignatius: heat ----------------------------------------------------------------------------
  tickHeat(u, dt, events) {
    if (u.dust) return;
    if (u.crust) return; // changing stage, or cracked open after it
    this.addHeat(u, ((u.def.stages ? this.stageOf(u).heatPerSec : u.def.heat.perSec) * dt) / 1000, events);
  },

  addHeat(u, n, events) {
    const h = u.def.heat;
    if (u.crust) return;
    u.heat = Math.max(0, u.heat + n);
    if (u.heat < h.max) return;
    u.heat = 0;
    if (u.def.upgrades) this.forgeUpgrade(u, events); // Ignatius forges himself an upgrade
    else this.forgeErupt(u, events);
  },

  forgeErupt(u, events) {
    const h = u.def.heat, targets = !u.def.stages || this.stageOf(u).erupt ? this.defenders() : []; // (a stage without `erupt`: only the look)
    if (u.def.change) this.startChange(u, events);
    events.push({ type: 'bossAbility', unit: u, ability: { id: 'eruption', name: u.def.stages ? `${this.stageOf(u).name}!` : 'ERUPTION' }, targets });
    for (const t of targets) {
      if (!t.alive) continue;
      this.strike(u, t, events, { multiplier: h.eruption.damageMultiplier, damageType: h.eruption.damageType, ability: true, moveName: 'Eruption' });
      if (t.alive) this.burnBy(u, t, h.eruption.apply, 'eruption', events);
    }
  },

  // A hit or status on a hot boss changes its heat (fire up, ice down).
  heatFromHit(target, type, events) {
    const h = target.def.heat;
    if (!h) return;
    if (type === 'fire') this.addHeat(target, h.perFireHit, events);
    if (type === 'ice') this.addHeat(target, h.perIceHit, events);
  },

  heatFromStatus(target, status, events) {
    const h = target.def.heat;
    if (!h) return;
    if (status === 'freeze') this.addHeat(target, -h.freezeDrop, events);
    if (status === 'chill') this.addHeat(target, -h.chillDrop, events);
  },

  // ---- Rask & Vesh: linked twins -----------------------------------------------------------------
  // One falls: the other ENRAGES and raises it after `reviveMs` unless it falls too.
  linkDeath(dead, events) {
    const l = dead.def.link;
    const partner = l && this.enemies.find((e) => e.alive && e.def.id === l.partner);
    if (!partner) return;
    this.applyStatus(partner, { status: 'buff', durationMs: 600000, mods: l.enrage }, partner, 'enrage', events);
    partner.reviveTimer = l.reviveMs;
    partner.enraged = true;
    partner.reviveUid = dead.uid;
    events.push({ type: 'enrage', unit: partner, partner: dead });
  },

  tickRevive(u, dt, events) {
    u.reviveTimer -= dt;
    if (u.reviveTimer > 0) return;
    const dead = this.enemies.find((e) => e.uid === u.reviveUid && !e.alive);
    u.reviveTimer = 0;
    if (!dead) return;
    dead.alive = true;
    dead.hp = Math.round((dead.maxHp * u.def.link.revivePercent) / 100);
    dead.statuses = [];
    dead.timer = 0;
    dead.bossCast = null;
    if (this.hasPositions(dead)) { dead.x = dead.homeX; dead.y = dead.homeY; }
    events.push({ type: 'revive', unit: dead, by: u });
  },

  // ---- Rask: Gang Charge ------------------------------------------------------------------------
  // The floor is split into `lanes` big columns (user, session 43). He picks the column with the MOST heroes (a tie:
  // one of them at random), jumps to its top and charges straight down it to just behind the heroes.
  // Without positions (tests): a random hero is the one hit.
  chargeLane(u, a) {
    const heroes = this.heroes.filter((h) => h.alive);
    if (!heroes.length) return null;
    if (!this.hasPositions(u) || !heroes.every((h) => this.hasPositions(h))) return { target: heroes[Math.floor(this.rng() * heroes.length)] };
    const L = this.rules.movement.layout, n = a.charge.lanes || 3, w = L.width / n;
    const counts = Array(n).fill(0);
    for (const h of heroes) counts[Math.min(n - 1, Math.max(0, Math.floor(h.x / w)))]++;
    const best = Math.max(...counts), tied = counts.map((c, i) => (c === best ? i : -1)).filter((i) => i >= 0);
    const lane = tied[Math.floor(this.rng() * tied.length)], cx = (lane + 0.5) * w;
    return { lane, fromX: u.x, fromY: u.y, x1: cx, y1: a.charge.topY ?? L.enemyY + L.topMarginY, x2: cx, y2: a.charge.exitY ?? L.heroY + 20, widthPx: w, jumpMs: a.charge.jumpMs || 0 };
  },

  // How far point p is from the segment (x1,y1)-(x2,y2).
  segmentDistance(p, s) {
    const vx = s.x2 - s.x1, vy = s.y2 - s.y1, l2 = vx * vx + vy * vy || 1;
    const k = Math.max(0, Math.min(1, ((p.x - s.x1) * vx + (p.y - s.y1) * vy) / l2));
    return Math.hypot(p.x - (s.x1 + k * vx), p.y - (s.y1 + k * vy));
  },

  // He dashes down the lane; everyone standing in it NOW is hit (dodge it with a move order).
  releaseCharge(u, a, lane, events) {
    if (!lane) lane = this.chargeLane(u, a);
    if (!lane) return;
    let hit;
    if (lane.x1 === undefined) hit = lane.target.alive ? [lane.target] : [];
    else {
      hit = this.defenders().filter((h) => h.alive && this.hasPositions(h) && this.segmentDistance(h, lane) <= lane.widthPx / 2);
    }
    const c = a.charge, ms = c.ms || 300;
    let spot = null;
    if (lane.x1 !== undefined) {
      // Off the screen, then back in with a leap to a random spot in the middle (the rules put him there at once;
      // until he lands he can't be hit and does nothing).
      const box = c.returnBox;
      spot = box ? { x: box.x0 + this.rng() * (box.x1 - box.x0), y: box.y0 + this.rng() * (box.y1 - box.y0) } : { x: lane.x2, y: lane.y2 };
      u.x = spot.x; u.y = spot.y;
      u.chargeAway = ms + (c.returnMs || 0);
      u.pending = null;
      for (const x of this.allUnits()) if (x.foe === u.uid) x.foe = null;
      this.retargetAttacksOn(u, events);
      if (this.focusUid === u.uid) this.focusUid = null;
    }
    events.push({ type: 'bossAbility', unit: u, ability: a, targets: hit });
    events.push({ type: 'charge', unit: u, lane, ms, returnMs: c.returnMs || 0, spot, targets: hit });
    // Each one caught is hit when he gets to it on his dash (who is caught was decided now: the wind-up was the dodge).
    const f = lane.x1 === undefined ? null : laneProgress(lane);
    const hitOne = (t, ev) => {
      ev.push({ type: 'chargeHit', unit: t, from: u }); // the scene shakes the hero hard
      if (a.damageMultiplier) this.strike(u, t, ev, { multiplier: a.damageMultiplier, damageType: a.damageType, ability: true, moveName: a.name, noImpact: a.look === 'slagHammer' });
      if (t.alive) for (const spec of a.apply || []) this.applyStatus(t, spec, u, `boss_${a.id}`, ev);
    };
    u.chargeHits = [...(u.chargeHits || []), ...hit.map((t) => ({ t, remaining: f ? ms * f(t) : 0, fn: hitOne }))];
    this.tickChargeHits(u, 0, events);
  },

  // Hits on their way (Gang Charge as he passes, Shadow Kunai as the blades fly): each lands after its own delay.
  // `events` is the list of THIS update (the closures were made with an older one, so they get it passed in).
  tickChargeHits(u, dt, events) {
    for (const ch of [...u.chargeHits]) {
      ch.remaining -= dt;
      if (ch.remaining > 0) continue;
      u.chargeHits.splice(u.chargeHits.indexOf(ch), 1);
      if (!ch.t.alive || !u.alive) continue;
      ch.fn(ch.t, events);
    }
  },

  // ---- Vesh: Shadow Kunai (shadow clones throw fans of knives) ------------------------------------
  // `clones` shadow copies appear at random spots on the floor (not too close to a hero); each aims a fan of `knives`
  // knives (spread over `spreadDeg`, the middle one at a random hero, `rangePx` long). Every knife's path is warned
  // for `warnMs` (a red line), then they fly (`flyMs` over the whole range): a defender within `widthPx`/2 of a
  // knife's path is hit when it gets there (each knife hits it once; 2 knives = 2 hits).
  startFan(u, a, events) {
    const heroes = this.heroes.filter((h) => h.alive);
    if (!heroes.length) return;
    const f = a.fan, box = f.spawnBox, rad = (d) => (d * Math.PI) / 180;
    const placed = heroes.every((h) => this.hasPositions(h));
    const clones = [];
    for (let i = 0; i < (f.clones || 1); i++) {
      const aim = heroes[Math.floor(this.rng() * heroes.length)];
      if (!placed) { clones.push({ aim, knives: [] }); continue; }
      let x = 0, y = 0;
      for (let tries = 0; tries < 12; tries++) { // a free spot: away from the heroes and the other clones
        x = box.x0 + this.rng() * (box.x1 - box.x0); y = box.y0 + this.rng() * (box.y1 - box.y0);
        const near = (p) => Math.hypot(p.x - x, p.y - y) < (f.minGapPx || 0);
        if (!heroes.some(near) && !clones.some(near) && !this.enemies.some((e) => e.alive && this.hasPositions(e) && near(e))) break; // not on a hero, clone or boss
      }
      const mid = Math.atan2(aim.y - y, aim.x - x), n = f.knives || 1;
      const knives = [];
      for (let k = 0; k < n; k++) {
        const ang = mid + (n === 1 ? 0 : rad(f.spreadDeg) * (k / (n - 1) - 0.5));
        knives.push({ x1: x, y1: y, x2: x + Math.cos(ang) * f.rangePx, y2: y + Math.sin(ang) * f.rangePx });
      }
      clones.push({ x, y, aim, knives });
    }
    const fan = { a, clones, remaining: f.warnMs, total: f.warnMs };
    u.fans = u.fans || [];
    u.fans.push(fan);
    events.push({ type: 'bossAbility', unit: u, ability: a, targets: [] });
    events.push({ type: 'fanWarn', unit: u, fan });
  },

  tickFans(u, dt, events) {
    for (const fan of [...u.fans]) {
      fan.remaining -= dt;
      if (fan.remaining > 0) continue;
      u.fans.splice(u.fans.indexOf(fan), 1);
      const f = fan.a.fan;
      const hitOne = (t, ev) => {
        ev.push({ type: 'kunaiHit', unit: t, from: u });
        if (f.damageMultiplier) this.strike(u, t, ev, { multiplier: f.damageMultiplier, ability: true, moveName: fan.a.name });
        for (let i = 0; i < (f.stacks || 1) && t.alive; i++) for (const spec of f.apply || []) this.applyStatus(t, spec, u, `boss_${fan.a.id}`, ev);
      };
      const hits = [];
      for (const c of fan.clones) {
        if (!c.knives.length) { if (c.aim.alive) hits.push({ t: c.aim, remaining: 0, fn: hitOne }); continue; } // no positions (tests)
        for (const kn of c.knives) {
          const along = laneProgress(kn);
          for (const h of this.defenders()) {
            if (!h.alive || !this.hasPositions(h) || this.segmentDistance(h, kn) > f.widthPx / 2) continue;
            hits.push({ t: h, remaining: (f.flyMs || 0) * along(h), fn: hitOne });
          }
        }
      }
      events.push({ type: 'fanLand', unit: u, fan, flyMs: f.flyMs || 0, targets: [...new Set(hits.map((x) => x.t))] });
      u.chargeHits = [...(u.chargeHits || []), ...hits];
      this.tickChargeHits(u, 0, events);
    }
  },

  // ---- Powder Bandit: runs at one hero and blows up -----------------------------------------------
  tickBomber(u, events) {
    const heroes = this.heroes.filter((h) => h.alive);
    let t = heroes.find((h) => h.uid === u.foe);
    if (!t && !this.tauntedBy(u)) { // picks ONE random hero and keeps it (a new one if that hero falls)
      t = heroes.length ? heroes[Math.floor(this.rng() * heroes.length)] : null;
      this.setFoe(u, t);
    }
    if (this.tauntedBy(u)) t = this.tauntedBy(u);
    if (!t || this.isStunned(u) || this.has(u, 'fear') || !this.inReach(u, t)) return;
    const b = u.def.bomber;
    events.push({ type: 'bomberBlast', unit: u, target: t });
    this.strike(u, t, events, { multiplier: b.damageMultiplier, ability: true });
    if (t.alive && b.stunMs) this.applyStatus(t, { status: 'stun', durationMs: b.stunMs }, u, 'powder_blast', events);
    u.xpless = true;
    u.hp = 0;
    this.killUnit(u, events);
  },

  // ---- Morthul: phylactery (a second life) --------------------------------------------------------
  // At 0 health he falls to dust (alive but untouchable) and his crystal appears. Break it in time or he
  // comes back at `reformPercent` health; the next crystal is `toughen` times tougher. After `maxReforms` comebacks the
  // next crystal running out ends him for good.
  turnToDust(u, events) {
    if (u.dust) { u.hp = 1; return; } // already dust: one crystal at a time
    const ph = u.def.phylactery;
    u.dust = true;
    u.hp = 1;
    u.statuses = [];
    u.dotClocks = {};
    u.pending = null;
    u.bossCast = null;
    for (const h of this.allUnits()) if (h.foe === u.uid) h.foe = null;
    this.retargetAttacksOn(u, events);
    if (this.focusUid === u.uid) this.focusUid = null;
    const def = { ...this.enemyDefs[ph.id], id: ph.id, reformFor: u.uid, ...(ph.boneGuard ? { boneGuard: u.def.boneGuard } : {}) }; // his skeletons guard the crystal the same way
    const crystal = this.spawnEnemyUnit({ ...def, noFloorScaling: true, stats: { ...def.stats, health: Math.round((u.maxHp * ph.hpPercent * u.toughness) / 100) } }, u, events, 40);
    crystal.reformTimer = ph.reformMs;
    // In plain sight (user: 'hard to see'): in front of his dust, on the side away from his dragon.
    if (ph.place && this.hasPositions(u)) {
      const L = this.rules.movement.layout, d = this.enemies.find((e) => e.alive && e.def.barrier && this.hasPositions(e)), side = (d ? d.x : L.width / 2) > u.x ? -1 : 1;
      this.place(crystal, Math.min(L.width - L.marginX, Math.max(L.marginX, u.x + side * ph.place.x)), u.y + ph.place.y);
    }
    events.push({ type: 'dust', unit: u, crystal });
    if (ph.summon) this.summonFor(u, { summon: ph.summon }, events); // skeletons to guard the crystal (filled up to `max`)
  },

  tickPhylactery(crystal, dt, events) {
    crystal.reformTimer -= dt;
    if (crystal.reformTimer > 0) return;
    const boss = this.enemies.find((e) => e.uid === crystal.def.reformFor);
    crystal.xpless = true;
    crystal.alive = false;
    events.push({ type: 'death', unit: crystal, vanish: true });
    if (!boss || !boss.alive) return;
    boss.dust = false;
    // He comes back at most `maxReforms` times, then crumbles for good (bug: each crystal was 1.5x tougher, so a
    // squad that missed one could never break the next: the fight never ended).
    const ph = boss.def.phylactery;
    if (ph.maxReforms != null && (boss.reforms || 0) >= ph.maxReforms) {
      boss.finalDeath = true;
      boss.hp = 0;
      return this.killUnit(boss, events);
    }
    boss.reforms = (boss.reforms || 0) + 1;
    boss.hp = Math.round((boss.maxHp * ph.reformPercent) / 100);
    boss.toughness *= boss.def.phylactery.toughen;
    events.push({ type: 'reform', unit: boss });
  },

  // The crystal broke: Morthul is gone for good.
  phylacteryBroken(crystal, events) {
    const boss = this.enemies.find((e) => e.uid === crystal.def.reformFor && e.alive);
    if (!boss) return;
    boss.dust = false;
    boss.finalDeath = true;
    boss.hp = 0;
    this.killUnit(boss, events);
  },

  // ---- Sela: glass clones ------------------------------------------------------------------------
  checkMirror(u, events) {
    const m = u.def.mirror;
    const pct = (u.hp / u.maxHp) * 100;
    if (m.atStart && !u.mirrorDone.includes('start') && this.hasStarted) { u.mirrorDone.push('start'); this.spawnClones(u, m.statPercent, events); }
    for (const at of m.atHp || []) if (pct < at && !u.mirrorDone.includes(at)) { u.mirrorDone.push(at); this.spawnClones(u, m.statPercent, events); }
  },

  spawnClones(u, statPercent, events) {
    events.push({ type: 'bossAbility', unit: u, ability: { id: 'mirror', name: 'Mirror Images' }, targets: [] });
    for (const h of this.heroes.filter((x) => x.alive)) {
      const k = statPercent / 100;
      const def = {
        id: 'glass_clone', name: `Glass ${h.name}`, damageType: h.damageType, height: h.def.height, parts: h.def.parts, ...(h.def.bodyWidth ? { bodyWidth: h.def.bodyWidth } : {}), alpha: 0.65, glass: true,
        noFloorScaling: true, weak: [], resists: [], xp: 2,
        stats: { health: Math.max(1, Math.round(h.maxHp * k)), attack: Math.max(1, Math.round(h.stats.attack * k)), defense: Math.round(h.stats.defense * k), attackEfficiency: h.stats.attackEfficiency },
      };
      this.spawnEnemyUnit(def, u, events, 140);
    }
  },

  shatterClones(u, multiplier, events) {
    for (const c of this.enemies.filter((e) => e.alive && e.def.glass)) {
      const t = this.nearest(c, this.frontDefenders());
      if (t) this.throwKnife(u, c, t, events, (ev) => this.strike(c, t, ev, { multiplier, damageType: 'ice', ability: true, moveName: 'Shatter' }));
      c.xpless = true;
      this.killUnit(c, events);
    }
  },

  // A hero skill on a boss with Mirror Ward: it bounces back on the caster (the ward is used up).
  reflects(target) {
    return target.statuses && target.statuses.find((s) => s.type === 'reflect');
  },

  // ---- Vharox: flies out of reach ----------------------------------------------------------------
  tickSky(u, dt, events) {
    const s = u.def.sky;
    const air = u.statuses.find((x) => x.type === 'airborne');
    if (air) {
      u.skyStrike = (u.skyStrike || 0) - dt;
      if (u.skyStrike <= 0) {
        u.skyStrike += s.strikeEveryMs;
        const pool = this.defenders();
        const t = pool.length ? this.pickWeighted(pool) : null;
        if (t) {
          events.push({ type: 'bossAbility', unit: u, ability: { id: 'lightning', name: 'Lightning' }, targets: [t], quiet: true });
          this.strike(u, t, events, { multiplier: s.strike.damageMultiplier, damageType: s.strike.damageType, projectile: 'lightning', ability: true });
          if (t.alive) for (const spec of s.strike.apply || []) this.applyStatus(t, spec, u, 'sky_strike', events);
        }
      }
      // All the sprites down early: he is dragged out of the sky, stunned and vulnerable.
      const sprites = this.enemies.filter((e) => e.alive && (u.skySprites || []).includes(e.uid));
      if (!sprites.length && u.skySprites && u.skySprites.length) {
        u.statuses.splice(u.statuses.indexOf(air), 1);
        u.skySprites = [];
        events.push({ type: 'status', unit: u, change: 'expire', status: air });
        events.push({ type: 'grounded', unit: u });
        this.applyStatus(u, { status: 'stun', durationMs: s.groundedMs / (u.def.statusDurationScale ?? 1) }, u, 'grounded', events);
        this.applyStatus(u, { status: 'mark', durationMs: s.groundedMs * 2, damageTakenPercent: s.vulnerablePercent }, u, 'grounded', events);
      }
      return;
    }
    const pct = (u.hp / u.maxHp) * 100;
    for (const at of s.atHp) {
      if (pct >= at || u.skyDone.includes(at)) continue;
      u.skyDone.push(at);
      u.bossCast = null;
      u.pending = null;
      this.applyStatus(u, { status: 'airborne', durationMs: s.durationMs }, u, 'sky', events);
      for (const h of this.allUnits()) if (h.foe === u.uid) h.foe = null;
      this.retargetAttacksOn(u, events);
      if (this.focusUid === u.uid) this.focusUid = null;
      u.skyStrike = s.strikeEveryMs;
      u.skySprites = [];
      for (let i = 0; i < s.summon.count; i++) { const sp = this.spawnEnemyUnit(s.summon.id, u, events, 150); if (sp) u.skySprites.push(sp.uid); }
      events.push({ type: 'skyPhase', unit: u });
      return;
    }
  },
};
