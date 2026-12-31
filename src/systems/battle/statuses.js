// Part of BattleState (mixed into its prototype at the bottom of ../BattleState.js; `this` is the BattleState).
// Statuses: applying, stacking, ticking, damage over time (docs/systems/statuses.md).
import { computeDotDamage } from '../combat.js';

export const statusesMethods = {
  // Magma Core (ERUPTION, session 31): when the last Burn stack on an enemy ends (runs out, not death), every living hero
  // with `eruption` whose burn was on it makes it explode: `eruption`% (150, +75 per extra copy) of that hero's attack as
  // fire on it and every enemy within `eruptionRadius` px (item hits).
  erupt(unit, ended, events) {
    if (unit.side !== 'enemy' || !unit.alive || unit.statuses.some((st) => st.type === 'burn')) return;
    for (const h of this.heroes) {
      const pct = h.alive && h.specials ? h.specials.eruption || 0 : 0;
      if (!pct || !ended.some((st) => st.sourceUid === h.uid)) continue;
      const radius = h.specials.eruptionRadius || 100;
      const near = this.enemies.filter((e) => e.alive && !this.untargetable(e) && (e === unit || !this.hasPositions(e) || !this.hasPositions(unit) || Math.hypot(e.x - unit.x, e.y - unit.y) <= radius));
      events.push({ type: 'proc', unit: h, label: 'Eruption!', itemId: 'magma_core', target: unit });
      events.push({ type: 'deathBurst', unit, radius, color: '#ff7a3d', targets: near, explosive: true });
      for (const e of near) if (e.alive) this.strike(h, e, events, { multiplier: pct / 100, damageType: 'fire', item: true, burst: true });
    }
  },

  // Puts a copy of a damage-over-time stack on a unit (Plague Flask).
  addDotStack(unit, stack) {
    if (unit.tideShield) return; // Nerezza behind her water (kraken.js)
    unit.statuses.push({ ...stack, key: `${stack.key}#${unit.uid}` });
    if (!(stack.type in unit.dotClocks)) unit.dotClocks[stack.type] = 0;
  },

  // A shield was broken: tell the scene, and run its `onBreak` effect if it has one
  // (Bone Ward: bone shards hit every enemy of the holder for damageMultiplier x the caster's attack).
  breakEffects(unit, broken, events, breaker = null) {
    // Spiked Aegis SHIELD BREAK SPIKES (user, session 59): when an enemy breaks a shield on the holder, spikes hit THAT
    // enemy only: `shieldBlast`% of the holder's attack as melee damage + `shieldBlastSpec` (a 1s stun). Once per break,
    // however many shields broke together. No breaker (damage over time) = no spikes.
    const sp = unit.side === 'hero' && unit.alive && unit.specials;
    if (broken.length && sp && sp.shieldBlast && breaker && breaker.alive && breaker.side === 'enemy') {
      events.push({ type: 'proc', unit, label: 'Spikes!', itemId: 'spiked_aegis', target: breaker });
      this.strike(unit, breaker, events, { multiplier: sp.shieldBlast / 100, damageType: 'melee', item: true });
      if (breaker.alive && sp.shieldBlastSpec) this.applyStatus(breaker, sp.shieldBlastSpec, unit, 'spiked_aegis', events);
    }
    for (const shield of broken) {
      events.push({ type: 'shieldBreak', unit, status: shield });
      if (!shield.onBreak) continue;
      const caster = this.allUnits().find((u) => u.uid === shield.sourceUid && u.alive) || unit;
      const foes = unit.side === 'hero' ? this.enemies.filter((u) => u.alive) : this.defenders();
      events.push({ type: 'proc', unit, label: 'Shards!' });
      for (const foe of foes) this.strike(caster, foe, events, { multiplier: shield.onBreak.damageMultiplier, damageType: shield.onBreak.damageType });
    }
  },

  // How much shield a unit has left (all its shields together).
  shieldAmount(unit) {
    return unit.statuses.reduce((sum, st) => (st.type === 'shield' ? sum + st.amount : sum), 0);
  },

  // ---- statuses (statuses.json) ----------------------------------------------------------

  // Gives a unit a status (rules in statuses.json).
  //  - Damage over time (`dot`: bleed, burn, poison) and `stacking` statuses (chill): EVERY
  //    application adds a new stack (spec.stacks, default 1), with no limit, each with its own timer.
  //    All stacks of one damage-over-time kind tick together.
  //  - Chill: at `freezeAt` stacks the unit freezes for `freezeMs` and all its chill is removed.
  //  - `instant` statuses (knockback) happen once and leave nothing behind.
  //  - Anything else: the same status from the same source (skill/item) just restarts its timer.
  // Bosses have `statusDurationScale` (e.g. 0.5): CONTROL statuses (statuses.json `control`:
  // stun, freeze, chill, fear...) last less on them. Damage over time is never shortened.
  // Warden's JAILER (`passive.jailer.lostControl`): control time of HIS that an enemy does not serve (a boss halves it,
  // or resists it whole) hits that enemy instead: `attackPerSecond` x his attack per lost second.
  jailerLost(source, target, spec, lostMs, events) {
    const J = source && source.alive && source.side === 'hero' && source.def.passive && source.def.passive.jailer && source.def.passive.jailer.lostControl;
    if (!J || lostMs <= 0 || !target.alive || target.side !== 'enemy' || !J.statuses.includes(spec.status)) return;
    events.push({ type: 'proc', unit: source, label: 'Punish!', target });
    this.strike(source, target, events, { multiplier: (lostMs / 1000) * J.attackPerSecond, item: true, burst: true });
  },

  applyStatus(target, spec, source, skillId, events) {
    if (target.dust) return; // Morthul's dust pile: nothing sticks to it (bug: poison 'killed' him again and made a second crystal)
    if (target.tideShield && source !== target) return; // Nerezza behind her water (kraken.js)
    const info = this.statusDefs[spec.status] || {};
    if (info.dot && source && target.side === 'enemy' && this.steelType(source, spec.damageType || info.damageType)) return; // Sharpest Blade: no burn from its holder
    if ((target.def.statusImmune || []).includes(spec.status)) {
      events.push({ type: 'immuneStatus', unit: target, status: spec.status }); // Frost Warden: no Chill / Freeze
      return;
    }
    // Ignatius between two stages: nothing interrupts him (user): no stun, freeze, fear or shove takes hold ('Resist' pops once).
    if (target.crust && info.control && source !== target && this.changing(target)) {
      if (!target.crust.shown) events.push({ type: 'immuneStatus', unit: target, status: spec.status, resist: true });
      target.crust.shown = true;
      return;
    }
    // FROSTFIRE CORE (session 74, user's design): a freeze the holder would put on an enemy becomes a heavy fire + ice
    // BURST instead (`frostfire`% of attack, half fire half ice, item damage) + Armor Break (combat.json frostfire).
    const ff = source && source.side === 'hero' && source.specials ? source.specials.frostfire || 0 : 0;
    if (ff && spec.status === 'freeze' && target.side === 'enemy' && target.alive) {
      const F = this.rules.frostfire || {}, now = this.floorMs || 0;
      // One burst per enemy every `waitMs` (user): its ice fills Frozen Demon Head, whose spikes freeze = the next burst, an endless loop (a boss died in 0.6 s).
      if (now < (target.nextFrostfire ?? -Infinity)) return;
      target.nextFrostfire = now + (F.waitMs || 0);
      events.push({ type: 'proc', unit: source, label: 'Frostfire!', itemId: 'frostfire_core', target });
      for (const type of ['fire', 'ice']) if (target.alive) this.strike(source, target, events, { multiplier: ff / 200, damageType: type, item: true, burst: true });
      if (target.alive) this.applyStatus(target, F.armorBreak || { status: 'armorBreak', durationMs: 5000 }, source, `frostfire_${source.uid}`, events);
      return;
    }
    // BREAK-FREE (user, session 59: bosses got frozen / stunned again and again): a boss that was stunned or frozen
    // cannot be stunned or frozen again until combat.json bossBreakFree.ms after it ended (its own moves on itself
    // still work). 'Resist!' pops once per window. `bossBreakFree.msAfter: { freeze }` = a longer window after THAT status.
    // A boss's `debuffResistPercent` (Ignatius, user: 'he should resist debuff'): every debuff the heroes put on him lasts that
    // much shorter, on top of the boss rule for control; damage over time is not shortened.
    const resist = info.debuff && !info.dot && target.side === 'enemy' && source && source.side === 'hero' ? 1 - (target.def.debuffResistPercent || 0) / 100 : 1;
    const BF = this.rules.bossBreakFree;
    if (BF && target.def.boss && source !== target && BF.statuses.includes(spec.status)) {
      const now = this.floorMs || 0;
      if (now < (target.breakFreeUntil ?? -Infinity)) {
        this.jailerLost(source, target, spec, spec.durationMs || 0, events); // Warden: the whole control was shrugged off
        if (!target.resistShown) events.push({ type: 'immuneStatus', unit: target, status: spec.status, resist: true });
        target.resistShown = true;
        return;
      }
      target.breakFreeUntil = now + (spec.durationMs ?? info.durationMs ?? 0) * (target.def.statusDurationScale ?? 1) * resist + ((BF.msAfter || {})[spec.status] ?? BF.ms);
      target.resistShown = false;
    }
    if (target.def.heat) this.heatFromStatus(target, spec.status, events);
    if (info.debuff && target.side === 'enemy' && source && source.side === 'hero') (target.debuffedBy = target.debuffedBy || new Set()).add(source.uid); // who has debuffed it (Dirty Fighting)
    if (target.streak && ['stun', 'freeze', 'fear', 'onFire'].includes(spec.status)) target.streak = { uid: null, count: 0 }; // Brawler's Streak combo is lost
    const scale = (info.control ? target.def.statusDurationScale ?? 1 : 1) * resist;
    if (scale < 1) {
      const was = target.alive;
      this.jailerLost(source, target, spec, (spec.durationMs || 0) * (1 - scale), events); // Warden: the part a boss cuts off becomes damage
      if (was && !target.alive) return; // his Punish hit killed it: no status on a dead enemy
    }
    // A shield with no durationMs lasts until it is broken.
    // Catalyst (Alchemist): debuffs on ENEMIES last longer.
    const cat = target.side === 'enemy' && this.statusDefs[spec.status] && this.statusDefs[spec.status].debuff ? this.catalyst() : { dur: 1, dot: 1 };
    const will = info.control && target.side === 'hero' && target.specials ? target.specials.ironWill || 0 : 0; // Iron Will Talisman
    // Warden's perk Iron Grip (special `controlDuration`, squad-wide): control the heroes put on enemies lasts longer.
    const grip = info.control && target.side === 'enemy' && source && source.side === 'hero' && source.specials ? 1 + (source.specials.controlDuration || 0) / 100 : 1;
    const duration = (spec.durationMs ?? (spec.status === 'shield' ? Infinity : 0)) * scale * cat.dur * grip * (1 - Math.min(95, will) / 100);
    const key = `${spec.status}:${skillId}`;

    if (info.instant) {
      // Knockback: the next attack starts over (a boss only loses part of its wind-up), and an attack
      // already on its way is stopped.
      if (spec.status === 'knockback') {
        target.timer *= 1 - scale;
        // Pushed back `knockbackPx` towards its own side over `knockbackMs` (heroes down, enemies up).
        const M = this.rules.movement;
        if (M && this.hasPositions(target)) {
          const dir = target.side === 'hero' ? 1 : -1;
          target.knock = { vx: 0, vy: (dir * M.knockbackPx) / M.knockbackMs, remaining: M.knockbackMs };
        }
        if (target.pending) {
          target.pending = null;
          events.push({ type: 'attackCancel', unit: target, reason: 'knockback' });
        }
      }
      events.push({ type: 'status', unit: target, change: 'apply', status: { key, type: spec.status, remaining: 0, total: 0 } });
      return;
    }

    const stacking = info.dot || info.stacking;
    const count = stacking ? spec.stacks || 1 : 1;
    let status;
    for (let i = 0; i < count; i++) {
      // `stackEach` (Hex Doll's Curse, Rusty Nails' Armor Break): every application is its own stack with its own timer.
      status = stacking || spec.stackEach ? null : target.statuses.find((s) => s.key === key);
      if (!status) {
        status = { key, type: spec.status };
        target.statuses.push(status);
      }
      status.remaining = duration;
      status.total = duration;
      if (spec.status === 'buff') status.mods = spec.mods;
      if (spec.status === 'darkBlessing') status.rider = spec.rider || 0;
      if ((spec.status === 'freeze' || spec.status === 'chill') && target.side === 'enemy') status.coldTaken = Math.max(0, ...this.heroes.filter((h) => h.alive && h.specials).map((h) => h.specials.graveFrostTaken || 0)); // Grave Frost (frozen or chilled) // Dark Spirit: extra dark on every hit (riders())
      if (spec.fuse) status.fuse = spec.fuse; // Doom Herald: goes off when it runs out (doomFuse)
      if (spec.untilFightEnd) status.fightOnly = true; // gone when the next floor's enemies come (Glass Cannon page)
      if (spec.status === 'taunt' || spec.status === 'guarded' || spec.status === 'graveMark') status.sourceUid = source.uid; // who taunted / who guards / whose Grave Mark
      if (spec.status === 'shield') {
        // Size: a flat `amount`, plus `percentMaxHp` of the holder's health, plus `attackMultiplier` x the
        // caster's attack. The same shield (same source + skill) is refilled instead of stacking.
        const wards = 1 + ((target.specials && target.specials.shieldBonus) || 0) / 100; // Warding Charm: shields received are bigger
        status.amount = Math.max(1, Math.round(((spec.amount || 0) + ((spec.percentMaxHp || 0) * target.maxHp) / 100 + (spec.attackMultiplier || 0) * source.stats.attack) * wards));
        status.maxAmount = status.amount;
        status.sourceUid = source.uid;
        status.onBreak = spec.onBreak || null;
        status.fade = !!spec.fade; // shrinks evenly to 0 over its duration (Emergency Buckler)
      }
      if (spec.status === 'invulnerable') status.healPercentOnEnd = spec.healPercentOnEnd || 0;
      if (spec.status === 'regenBoost') status.percentMaxHpPerSec = spec.percentMaxHpPerSec || 0;
      // Stat debuffs: the number comes from the skill/item, or the default in statuses.json.
      for (const field of ['attackPercent', 'defenseFlat', 'defensePercent', 'resistFlat', 'missPercent', 'damageTakenPercent']) {
        if (spec[field] !== undefined || info[field] !== undefined) status[field] = spec[field] ?? info[field];
      }
      if (spec.status === 'shock') {
        status.attackSpeedPercent = spec.attackSpeedPercent ?? info.attackSpeedPercent ?? 0;
        status.fumbleChance = spec.fumbleChance ?? info.fumbleChance ?? 0;
        status.fumbleStunMs = spec.fumbleStunMs ?? info.fumbleStunMs ?? 300;
      }
      if (spec.status === 'tangled') status.attackSpeedPercent = spec.attackSpeedPercent ?? info.attackSpeedPercent ?? 0;
      if (spec.status === 'doom') {
        status.attackSpeedPercent = spec.attackSpeedPercent ?? info.attackSpeedPercent ?? 0;
        status.resistCutPercent = spec.resistCutPercent || 0; // Eclipse Idol: % of resist taken off (the biggest one counts)
      }
      if (info.dot) {
        status.stack = true;
        status.sourceUid = source.uid; // who applied this stack (kill credit, Plague Flask, Thousand Cuts, Magma Core)
        status.damageType = spec.damageType || info.damageType || 'dark';
        status.ignoresArmor = spec.ignoresArmor ?? !!info.ignoresArmor;
        // Damage-type items boost damage over time of that type too (e.g. +15% fire boosts Burn; not Poison).
        const bonus = info.typeBonus === false ? 0 : ((source.damageBonus && source.damageBonus[status.damageType]) || 0) / 100; // Poison: `typeBonus: false`
        const sp = source.side === 'hero' && source.specials ? source.specials : {};
        const magma = spec.status === 'burn' ? sp.magmaBurn || 0 : spec.status === 'poison' ? sp.plaguePoison || 0 : 0; // Magma Core: burns, Plague Flask: poison deal more damage
        const lob = source.side === 'hero' && source.def && source.def.passive && source.def.passive.lobbed; // Alchemist: his poison grows with his level (`lobbed.poisonPerLevelPercent`)
        const lobPoison = lob && spec.status === 'poison' ? (lob.poisonPerLevelPercent || 0) * ((source.level || 1) - 1) : 0;
        const mixCut = (source.elementCut && ((this.rules.elementMix && this.rules.elementMix.elements) || []).includes(status.damageType) ? source.elementCut : 0) / 100; // mixing elements cuts burns too
        status.damage = Math.max(1, Math.round(source.stats.attack * spec.damageMultiplier * (1 + bonus) * (1 - mixCut) * cat.dot * (1 + ((source.side === 'hero' && source.specials && source.specials.dotDamage) || 0) / 100) * (1 + magma / 100) * (1 + lobPoison / 100)));
        if (!(spec.status in target.dotClocks)) target.dotClocks[spec.status] = 0; // first stack: start the tick clock
      }
    }
    if (spec.status === 'buff') this.refreshStats();
    events.push({ type: 'status', unit: target, change: 'apply', status });
    if (spec.status === 'taunt') this.redirectToTaunter(target, events);
    if (spec.status === 'charm') target.walkTo = null; // the Siren's song ends a move order
    if (spec.status === 'charm' && target.pending) {
      target.pending = null; // charmed: whatever it was swinging at, it now turns on its friends
      events.push({ type: 'attackCancel', unit: target, reason: 'charmed' });
    }
    // Frostfire Core: the holder's Chill also Burns, and its Burn also Chills (once: the extra one sets off nothing).
    if (ff && !spec.frostfire && target.side === 'enemy' && target.alive && (spec.status === 'chill' || spec.status === 'burn')) {
      const F = this.rules.frostfire || {};
      const other = spec.status === 'chill' ? F.burn || { status: 'burn', durationMs: 3000, damageMultiplier: 0.2, damageType: 'fire' } : F.chill || { status: 'chill', durationMs: 3000 };
      this.applyStatus(target, { ...other, frostfire: true }, source, `frostfire_${other.status}_${source.uid}`, events);
      if (!target.alive) return;
    }
    // Thousand Cuts: whenever the holder applies Bleed it adds 1 EXTRA Bleed stack.
    if (spec.status === 'bleed' && source && source.specials && source.specials.thousandCuts && !spec.extra && source.side === 'hero') {
      this.applyStatus(target, { ...spec, extra: true }, source, `${skillId}_extra`, events);
    }
    // Gag Rune (session 59, user: 'silence was useless'): a stun or freeze the holder puts on an enemy is TAGGED; when
    // it ENDS the enemy is EXPOSED: a Mark (`gagRuneSpec`, +25% damage taken) for gagRuneMs (3s) + perExtraMs per extra rune.
    const gag = source && source.specials && source.specials.gagRune;
    if (gag && target.side === 'enemy' && source.side === 'hero' && (spec.status === 'stun' || spec.status === 'freeze')) {
      const st = target.statuses.find((x) => x.key === key);
      const G = source.specials.gagRuneSpec || {};
      if (st) st.gag = { sourceUid: source.uid, damageTakenPercent: G.damageTakenPercent ?? 25, durationMs: (source.specials.gagRuneMs || 3000) + (G.perExtraMs || 0) * (gag - 1) };
    }

    // Chill's own hit (statuses.json chill.applyHit; user, session 69): every time the hero side chills an enemy, that
    // enemy takes ONE ice hit of the applier's attack x damageMultiplier (an item-style hit: no procs, no lifesteal).
    if (spec.status === 'chill' && info.applyHit && events && source && source.alive && source.side === 'hero' && target.side === 'enemy' && target.alive) {
      this.strike(source, target, events, { multiplier: info.applyHit.damageMultiplier, damageType: info.applyHit.damageType, item: true, burst: true });
      if (!target.alive) return;
    }
    // Enough chill: the unit freezes and the chill is used up.
    if (spec.status === 'chill' && info.freezeAt && this.stacks(target, 'chill') >= info.freezeAt) {
      target.statuses = target.statuses.filter((s) => s.type !== 'chill');
      this.applyStatus(target, { status: 'freeze', durationMs: info.freezeMs }, source, 'chill', events);
    }
  },

  // How many stacks of a status a unit has (damage over time: one per application).
  stacks(unit, type) {
    return unit.statuses.filter((s) => s.type === type).length;
  },

  // Counts statuses down, ticks damage over time, and removes finished statuses.
  tickStatuses(dt, events) {
    let buffEnded = false;
    for (const unit of this.allUnits()) {
      if (!unit.alive) continue;
      for (const status of unit.statuses) status.remaining -= dt;
      for (const st of unit.statuses) if (st.regenPerSec && st.amount < st.maxAmount) st.amount = Math.min(st.maxAmount, st.amount + (st.regenPerSec * dt) / 1000); // Fire Heart's shield regenerates
      for (const st of unit.statuses) if (st.fade && st.total > 0) st.amount = Math.min(st.amount, Math.ceil((st.maxAmount * Math.max(0, st.remaining)) / st.total)); // Emergency Buckler: the shield fades
      for (const st of unit.statuses) {
        if (st.type !== 'regenBoost' || unit.hp >= unit.maxHp) continue;
        const gain = Math.min(unit.maxHp - unit.hp, (unit.maxHp * st.percentMaxHpPerSec * this.regenAura().factor * dt) / 100000); // Ballad of Rest (Cleric aura makes it stronger)
        unit.hp += gain;
        unit.regenAcc += gain;
      }
      this.tickDots(unit, dt, events);
      if (unit.raiseMark && (unit.raiseMark.remaining -= dt) <= 0) unit.raiseMark = null; // Death Coil's mark ran out
      if (!unit.alive) continue;
      const burnsEnded = [];
      for (const status of [...unit.statuses]) {
        if (status.remaining > 0) continue;
        unit.statuses.splice(unit.statuses.indexOf(status), 1);
        if (status.type === 'burn') burnsEnded.push(status);
        if (status.gag && !unit.statuses.some((x) => x.type === status.type)) { // Gag Rune: the stun / freeze is over: the enemy is exposed
          const src = this.heroes.find((h) => h.uid === status.gag.sourceUid) || null;
          this.applyStatus(unit, { status: 'mark', durationMs: status.gag.durationMs, damageTakenPercent: status.gag.damageTakenPercent }, src, 'gag_rune', events);
          events.push({ type: 'proc', unit: src || unit, label: 'Exposed!', itemId: 'gag_rune', target: unit });
        }
        if (status.type === 'buff') buffEnded = true;
        if (status.type === 'charm' && unit.side === 'hero' && unit.pending && unit.pending.target.side === 'hero') { unit.pending = null; events.push({ type: 'attackCancel', unit, reason: 'charmed' }); } // the song is over: the swing at a friend is dropped
        events.push({ type: 'status', unit, change: 'expire', status });
        if (status.fuse) this.doomFuse(unit, status, events);
        if (status.type === 'invulnerable' && status.healPercentOnEnd > 0) {
          // Divine Shield: it heals when the invulnerability ends.
          this.healUnit(unit, (unit.maxHp * status.healPercentOnEnd) / 100, events, { aura: false });
        }
      }
      if (burnsEnded.length) this.erupt(unit, burnsEnded, events); // Magma Core: a Burn ran out
    }
    if (buffEnded) this.refreshStats();
  },

  // Damage over time: all stacks of one kind (bleed, burn, poison) tick together every `tickMs`
  // (statuses.json). One tick = the sum of every stack's damage, shown as one number.
  tickDots(unit, dt, events) {
    if (unit.def.hitsToKill) return; // Shield Totem: only real hits count, damage over time does nothing to it
    for (const type of Object.keys(unit.dotClocks)) {
      const stacks = unit.statuses.filter((s) => s.type === type);
      if (!stacks.length) {
        if (unit.dotCarry) delete unit.dotCarry[type];
        delete unit.dotClocks[type]; // last stack gone: the next one starts a fresh clock
        continue;
      }
      const tickMs = (this.statusDefs[type] && this.statusDefs[type].tickMs) || 1000;
      // FAST TICKS (bleed, poison: `perMs`): the stack damage is per perMs, dealt in small ticks; fractions carry over to
      // the next tick so nothing is lost or gained (at least 1 damage per perMs, as before).
      const perMs = this.statusDefs[type] && this.statusDefs[type].perMs, part = perMs ? tickMs / perMs : 1;
      unit.dotClocks[type] += dt;
      while (unit.dotClocks[type] >= tickMs && unit.alive) {
        unit.dotClocks[type] -= tickMs;
        // Catalyst Vial (`dotCrit`): a holder's share of the tick can CRIT (one roll per holder per tick, the holder's
        // crit chance); a crit share deals the normal crit multiplier + `dotCrit`% (25 per copy).
        let crit = false;
        const share = (h) => {
          if (!h || !h.alive || !h.specials || !h.specials.dotCrit || this.rng() * 100 >= Math.min(h.stats.crit, this.rules.caps.crit)) return 1;
          crit = true;
          return this.rules.critMultiplier + ((h.specials.critDamage || 0) + h.specials.dotCrit) / 100;
        };
        const mults = new Map();
        const mult = (s) => { if (!mults.has(s.sourceUid)) mults.set(s.sourceUid, unit.side === 'enemy' ? share(this.heroes.find((x) => x.uid === s.sourceUid)) : 1); return mults.get(s.sourceUid); };
        const total = stacks.reduce((sum, s) => sum + s.damage * mult(s), 0);
        const { damageType, ignoresArmor } = stacks[0];
        let amount;
        if (perMs) {
          const carry = (unit.dotCarry ||= {});
          carry[type] = (carry[type] || 0) + Math.max(1, computeDotDamage(unit, total, damageType, this.rules, this.damageTypes, { ignoresArmor, exact: true })) * part;
          amount = Math.floor(carry[type] + 1e-9);
          carry[type] -= amount;
          if (amount < 1) continue; // too small to show yet: it is added to the next tick
        } else amount = computeDotDamage(unit, total, damageType, this.rules, this.damageTypes, { ignoresArmor });
        amount = this.changeCut(unit, this.shellCut(unit, this.barrierCut(unit, amount)));
        const d = this.dealDamage(unit, amount, events);
        const shares = {}; // who put the stacks on, as parts of the tick (run stats)
        for (const st of stacks) if (st.sourceUid != null && total > 0) shares[st.sourceUid] = (shares[st.sourceUid] || 0) + (st.damage * mult(st)) / total;
        events.push({ type: 'dot', unit, amount: d.immune ? 0 : amount - d.absorbed, absorbed: d.absorbed, immune: d.immune, damageType, status: type, stacks: stacks.length, crit, shares });
        if (damageType === 'dark' && type !== 'doom' && !d.immune) for (const h of this.heroes) { const mine = stacks.filter((x) => x.sourceUid === h.uid).reduce((n, x) => n + x.damage, 0); if (mine) this.storeDark(h, ((amount - d.absorbed) * mine) / total, events); }
        if (type === 'burn' && unit.alive && unit.hp > 0) this.ghastlyBurn(unit, stacks, events); // Ghastly Fire: burns also deal dark damage
        this.breakEffects(unit, d.broken, events);
        if (unit.hp <= 0 && unit.alive) {
          const top = stacks.reduce((a, s) => (s.damage > a.damage ? s : a)); // the biggest stack names who did it
          this.killUnit(unit, events, null, { word: (this.statusDefs[type] || {}).fell, by: this.allUnits().find((x) => x.uid === top.sourceUid) || null });
        }
      }
    }
  },
};
