// Part of BattleState (mixed into its prototype at the bottom of ../BattleState.js; `this` is the BattleState).
// Minions: sources, spawning, upkeep, souls, floor start / end (docs/systems/minions.md).

export const minionsMethods = {
  // ---- minions (minions.json) ------------------------------------------------------------------
  // Minions are extra fighters on the hero side, made by a SOURCE:
  //  - the hero's own passive: def.spawner (Necromancer's Skeleton Summoner), weak, costs no upkeep;
  //  - minion ITEMS the hero holds (items.js `minionSources`): effect `minionSpawner` (weak) or
  //    `greaterMinion` (greater). Each copy of a weak spawner item is its own source (own timer and cap);
  //    copies of a greater item only make the ONE minion stronger (copyStatBonus per extra copy).
  // A weak source is { minion, minMs, maxMs, cap, atFloorStart }: a minion every minMs..maxMs while a
  // fight runs and atFloorStart of them when a fight begins; over the cap the OLDEST goes. Weak minions
  // vanish when the floor ends or when their holder dies.
  // A GREATER minion (kind 'greater') is summoned at the start of a fight if there is none, keeps its
  // health between floors (nothing heals it after a win, only healing/buffs), stays with the squad, and
  // when it dies it can only come back after `minions.revivalFloors` (2) floors have been cleared, at the
  // start of the next floor. Minions are never in `this.heroes`: no XP, perks or morale, they don't count
  // as living heroes. Enemies can attack them (and taunt-pull).
  // UPKEEP: for every minion ITEM of a hero that has a live minion, the holder loses attack speed and
  // defense (combat.json `minions`), see refreshStats().

  // The hero's minion sources, from its own passive and its minion items. Kept in hero.minionSources.
  buildSources(hero, itemSources = []) {
    const list = [];
    // The hero's own passive (Necromancer): weak, its own cap, no upkeep.
    if (hero.def.spawner) list.push({ key: 'hero', kind: 'weak', capGroup: 'hero', spec: hero.def.spawner, upkeep: false });
    const byItem = {};
    for (const src of itemSources) {
      const g = (byItem[src.itemId] = byItem[src.itemId] || { key: src.itemId, kind: src.kind, minion: src.minion, spec: src.spec, onHit: !!src.onHit, copies: 0, upkeep: !(src.spec && src.spec.upkeep === false) }); // Rat Cage: `upkeep: false`
      g.copies++;
    }
    // One source per item: a weak spawner has ONE shared timer and spawns `burst` (= copies) minions each time, all
    // weak item minions of a holder share one cap; a greater minion is ONE minion however many copies.
    for (const g of Object.values(byItem)) {
      if (g.kind === 'weak') list.push({ ...g, capGroup: 'items', burst: g.copies, upkeepScale: this.rules.minions.upkeepWeakScale ?? 0.5 });
      else list.push({ ...g, upkeepScale: 1 });
    }
    return list;
  },

  // Squad-wide minion boosters (Bone Charm, Overseer's Whistle, Grave Dust, Necro Crown): they reach EVERY minion
  // whoever holds them, and cost no upkeep. Whistle: +1 weak minion per copy (the 6 per hero limit still holds).
  minionBoost() {
    const sum = { bone: 0, whistle: 0, speed: 0, whistleHp: 0, dust: 0, crown: 0, crownKill: false };
    for (const h of this.heroes) {
      if (!h.alive) continue;
      const sp = h.specials;
      const x = (h.def.passive && h.def.passive.legion && h.def.passive.legion.minionItemMultiplier) || 1; // Legion: minion items are stronger on him (x1.2)
      sum.bone += (sp.boneCharm || 0) * x;
      sum.whistle += (sp.whistleCap || 0) * x;
      sum.speed += (sp.whistleSpeed || 0) * x;
      sum.whistleHp += (sp.whistleHealth || 0) * x;
      sum.dust += (sp.graveDust || 0) * x;
      sum.crown += (sp.necroCrownCap || 0) * x;
      sum.crownKill = sum.crownKill || !!sp.necroCrownKill;
      sum.spawnSpeed = Math.max(sum.spawnSpeed || 0, sp.necroCrownSpeed || 0); // does not grow with copies
    }
    return { bone: sum.bone, weakCap: Math.floor(sum.whistle + 1e-9) + Math.min(6, Math.floor(sum.crown + 1e-9)), weakSpeed: sum.speed, weakHealth: sum.whistleHp, dust: sum.dust, crownKill: sum.crownKill, spawnSpeed: sum.spawnSpeed || 0 };
  },

  sourceState(hero, key) {
    hero.sourceState = hero.sourceState || {};
    return (hero.sourceState[key] = hero.sourceState[key] || { timer: 0, wait: 0 });
  },

  // The fight of a new floor begins: floor-start minions rise, greater minions that are due come back,
  // spawn timers start over.
  startFloor(events = []) {
    this.hasStarted = true;
    this.floorMs = 0; // time into this floor (Assault Breastplate waits a moment)
    // Rest fountain blessing (rooms.json fountain): a regen buff on every living hero for the next few FIGHTS.
    const bless = this.blessing && this.blessing.fights > 0 ? this.blessing : null;
    if (bless) bless.fights--;
    for (const hero of this.heroes) {
      if (!hero.alive) continue;
      if (bless) this.applyStatus(hero, { status: 'regenBoost', durationMs: 1e9, percentMaxHpPerSec: bless.regenPercentPerSec }, hero, 'fountain', events);
      hero.sinceHit = 0; // Steady Aim starts counting again with every fight
      this.bookFightStart(hero); // Quick Draw page
      hero.wardTimer = 0;
      this.wardShield(hero, events); // Warding Charm
      this.aegisShield(hero, events); // Spiked Aegis
      hero.spiteTimer = hero.specials.spiteTaunt || 0; // Spite Mail: ready at the start of every fight
      if (this.spiteTaunt(hero, events)) hero.spiteTimer = 0;
      // Fire Heart: a fire shield at the start of every floor (20% max health per copy) that slowly regenerates and burns attackers.
      if (hero.specials.fireHeart) {
        const amount = (hero.maxHp * hero.specials.fireHeart) / 100 * (1 + (hero.specials.shieldBonus || 0) / 100);
        hero.statuses = hero.statuses.filter((st) => st.key !== 'shield:fireheart');
        const nova = hero.specials.fireHeartNova ? { damageMultiplier: hero.specials.fireHeartNova / 100, damageType: 'fire' } : null; // breaks = fire nova
        hero.statuses.push({ key: 'shield:fireheart', type: 'shield', amount, maxAmount: amount, remaining: Infinity, total: Infinity, sourceUid: hero.uid, onBreak: nova, regenPerSec: amount * 0.05, burns: true });
        events.push({ type: 'status', unit: hero, change: 'apply', status: hero.statuses[hero.statuses.length - 1] });
      }
      for (const src of hero.minionSources || []) {
        const st = this.sourceState(hero, src.key);
        if (src.kind === 'weak' && !src.onHit) {
          st.timer = this.spawnDelay(src.spec, src.copies);
          // Weak minions are there from the START of every fight (user's choice), then more come on the timer.
          for (let i = 0; i < (src.spec.atFloorStart ?? 1) * (src.burst || 1); i++) this.spawnMinion(hero, src, events);
        } else if (src.kind === 'greater' && st.wait <= 0 && !(st.respawnMs > 0) && !this.minions.some((m) => m.holderUid === hero.uid && m.sourceKey === src.key)) {
          const m = this.spawnMinion(hero, src, events);
          if (m && st.hitsTaken) { m.hp = Math.max(1, m.maxHp - st.hitsTaken); st.hitsTaken = 0; } // Shield Totem: the same totem as last floor
        }
      }
    }
    return events;
  },

  // The floor is won: weak minions vanish; greater ones stay, and a dead one is one floor closer to coming back.
  endFloor(events = []) {
    // Excalibur tornadoes die out with the floor (they must not follow the squad to the next one).
    for (const t of this.tornados) events.push({ type: 'tornadoEnd', tornado: t });
    this.tornados = [];
    this.bonfirePayout(events); // Soothing Bonfire: the rest of each fire's healing at once, then they go out
    this.bookTimers = []; // Aftershock pulses do not follow the squad to the next floor
    this.airBombs = []; // bombs still in the air burst on the empty floor (only drawn)
    const heals = (this.delays || []).filter((d) => d.atFloorEnd);
    this.delays = []; // nor do fireballs / crescents still on their way
    for (const d of heals) d.fn(events); // but a heal still on its way is given at once (healLater)
    for (const b of this.bombs || []) events.push({ type: 'bombFizzle', bomb: b }); // a Sapper bomb still lit when the floor is won goes out
    this.bombs = [];
    this.thunders = []; // a Thunderstruck circle still growing when the floor is won just goes away
    this.blackHoles = []; // an Eclipse Idol hole still pulling when the floor is won just closes
    this.coldPatches = []; // Grave Frost patches melt when the floor is won
    this.spirits = [];
    for (const m of [...this.minions]) {
      if (m.def.object) {
        // Shield Totem: it does not walk with the squad (user, session 50), but it is the SAME totem at the next fight:
        // the hits it took are remembered (user, session 59: no fresh totem at every floor start).
        const holder = this.heroes.find((h) => h.uid === m.holderUid);
        if (holder) this.sourceState(holder, m.sourceKey).hitsTaken = m.maxHp - m.hp;
        this.vanishMinion(m, 'floorEnd', events);
      } else if (!m.greater) this.vanishMinion(m, 'floorEnd', events);
      else { m.floors++; m.floorRevived = false; } // a greater minion that survived the floor (Spirit Knight grows; Phoenix can revive again)
    }
    for (const hero of this.heroes) {
      for (const src of hero.minionSources || []) {
        const st = this.sourceState(hero, src.key);
        if (src.kind === 'greater' && st.wait > 0) st.wait--;
      }
    }
    return events;
  },

  // `fasterPerCopy` (Rat Cage): each extra copy of the item makes the next minion come that many % sooner.
  spawnDelay(sp, copies = 1) {
    const ms = sp.minMs + this.rng() * ((sp.maxMs ?? sp.minMs) - sp.minMs);
    return ms / (1 + ((sp.fasterPerCopy || 0) * (copies - 1)) / 100) / (1 + this.minionBoost().spawnSpeed / 100); // Necro Crown: +50%
  },

  // The shared cap of a hero's weak ITEM minions: combat.json itemWeakCap, plus `capPerCopy` for every extra copy
  // of a spawner item that has it (Rat Cage: +1 rat per extra cage).
  itemWeakCap(holder) {
    let cap = this.rules.minions.itemWeakCap;
    for (const src of holder.minionSources || []) if (src.kind === 'weak' && src.spec && src.spec.capPerCopy) cap += src.spec.capPerCopy * ((src.copies || 1) - 1);
    return cap;
  },

  tickSpawner(hero, dt, events) {
    if (!this.enemies.some((e) => e.alive)) return; // only while there is a fight
    for (const src of hero.minionSources || []) {
      if (src.kind === 'greater') {
        // Shield Totem: a dead totem stands up again `respawnMs` after it died (fight time only; the rest carries over floors).
        const st = this.sourceState(hero, src.key);
        if (st.respawnMs > 0 && (st.respawnMs -= dt) <= 0) { st.respawnMs = 0; this.spawnMinion(hero, src, events); }
        continue;
      }
      if (src.kind !== 'weak' || src.onHit) continue;
      const st = this.sourceState(hero, src.key);
      st.timer -= dt;
      if (st.timer > 0) continue;
      st.timer += this.spawnDelay(src.spec, src.copies);
      for (let i = 0; i < (src.burst || 1); i++) this.spawnMinion(hero, src, events); // one more minion per copy of the item
    }
  },

  // A minion rises next to its holder. Weak, over the cap: the oldest one from the same source is pushed out.
  // A skill's `onKill.raise` (Death Coil): its hero raises `count` minions; `atVictim` = on the spot the enemy died
  // (a few px apart when there are several), else near the hero.
  raiseOnKill(hero, victim, onKill, events) {
    victim.raised = true; // once per enemy
    const n = onKill.count || 1;
    for (let i = 0; i < n; i++) {
      const at = onKill.atVictim && victim.x !== undefined ? { x: victim.x + (i - (n - 1) / 2) * 22, y: victim.y } : undefined;
      // A raised skeleton of the hero's own kind is upgraded like his own (Necromage: Warrior at 5, Knight at 10).
      const own = hero.def.spawner && hero.def.spawner.minion === onKill.raise ? hero.def.spawner.upgrades : undefined;
      this.spawnMinion(hero, { kind: 'weak', key: 'hero', at, spec: { minion: onKill.raise, upgrades: own, cap: (hero.def.spawner && hero.def.spawner.cap) || 4 } }, events);
    }
  },

  spawnMinion(holder, src, events) {
    let id = src.kind === 'weak' ? src.spec.minion : src.minion;
    // Necromage's Legion: his own skeletons are a stronger kind from set levels on (`spawner.upgrades`, highest level reached wins).
    for (const up of (src.kind === 'weak' && src.spec.upgrades) || []) if ((holder.level || 1) >= up.level && this.minionDefs[up.minion]) id = up.minion;
    const def = this.minionDefs[id];
    if (!def) return null;
    if (src.kind === 'weak') {
      // Over the cap: the oldest weak minion of the same cap group (the hero's own, or all item minions) goes.
      // Necro Crown skeletons have their own cap (`necroCrownSkeletons`, 3, however many crowns) and never count for the others.
      const mine = this.minions.filter((m) => m.holderUid === holder.uid && m.capGroup === src.capGroup);
      const cap = src.capGroup === 'crown' ? holder.specials.necroCrownSkeletons || 3 : (src.capGroup === 'hero' ? src.spec.cap || 4 : this.itemWeakCap(holder)) + this.minionBoost().weakCap;
      if (mine.length >= cap) this.vanishMinion(mine[0], 'pushedOut', events);
      // At most `minions.maxPerHero` (6) minions per hero (crown skeletons not counted): the oldest WEAK one goes.
      const all = this.minions.filter((m) => m.holderUid === holder.uid && m.capGroup !== 'crown' && m.capGroup !== 'ghost');
      const max = this.rules.minions.maxPerHero || Infinity;
      if (src.capGroup !== 'crown' && all.length >= max) { const old = all.find((m) => !m.greater); if (old) this.vanishMinion(old, 'pushedOut', events); }
    }
    const m = this.makeUnit({ id, ...def, stats: { ...def.stats } }, 'hero', 1);
    m.minion = true;
    if (def.hitType) m.hitType = def.hitType; // Ice Spirit Knight: moves as melee, its hits are ice
    m.greater = src.kind === 'greater';
    m.holderUid = holder.uid;
    m.sourceKey = src.key;
    m.capGroup = src.capGroup;
    m.upkeep = src.upkeep;
    m.upkeepScale = src.upkeepScale ?? 1; // an item costs its upkeep ONCE, however many copies (user's choice)
    m.rawStats = { ...def.stats }; // the stats before copies, boosters and growth (refreshMinionStats scales them)
    m.copies = src.copies || (src.key === 'mimic_chest' ? holder.specials.mimicCopies || 1 : 1);
    if (src.spec && src.spec.copyStatBonus !== undefined) m.copyBonus = src.spec.copyStatBonus; // per item: Rat 0, Wisp 0.2, Imp 0.15
    // Wisp Lantern: each extra copy lets the wisps' bolts jump to one more enemy (`chainPerCopy`).
    const cpc = src.spec && src.spec.chainPerCopy;
    if (cpc && m.copies > 1) m.chain = { jumps: cpc.jumps * (m.copies - 1), damageMultiplier: cpc.damageMultiplier, damageType: def.damageType, skipFirst: true };
    m.floors = 0;
    m.timer = 0;
    if (this.hasPositions(holder) && def.object) {
      // Shield Totem: stands still a little in front of the heroes, in the GAP between the left and middle hero
      // (combat.json totemSidePx; user, session 50: in the centre it stood on the middle hero).
      const L = this.rules.movement.layout;
      this.place(m, L.width / 2 + (this.rules.minions.totemSidePx || 0), L.heroY - (this.rules.minions.totemAheadPx || 50));
    } else if (this.hasPositions(holder) && src.at) { // raised where an enemy died (Death Coil)
      const L = this.rules.movement.layout;
      this.place(m, Math.min(L.width - L.marginX, Math.max(L.marginX, src.at.x)), Math.min(L.heroY, src.at.y));
    } else if (this.hasPositions(holder)) {
      const M = this.rules.movement;
      // In front of its holder. A GREATER minion (it is there when the floor starts, and big) stands a full hero
      // height ahead, so it does not cover its hero (user, session 67); weak ones pop up close by.
      const R = this.rules.minions, ahead = m.greater ? R.greaterAheadPx ?? 76 : R.spawnAheadPx ?? 60;
      this.place(m, holder.x + (this.rng() - 0.5) * (R.spawnSidePx ?? 80), holder.y - ahead - this.rng() * (R.spawnAheadRandomPx ?? 20));
      m.x = Math.min(M.layout.width - M.layout.marginX, Math.max(M.layout.marginX, m.x));
    }
    this.minions.push(m);
    this.refreshStats(); // scaling, squad buffs and the holder's upkeep
    m.hp = m.maxHp; // a new minion always starts at full health
    events.push({ type: 'minionSpawn', unit: m, holder });
    return m;
  },

  // Gravedigger's Spade (user, 2026-12-23): its holder's attacks rarely put a GRAVE MARK on an enemy (items.json proc,
  // never on a boss). Whoever kills it (another hero, a minion, poison), a marked enemy rises for the hero who marked it.
  // One shadow per death; a holder who has fallen raises nothing.
  graveRise(victim, lastStatuses, events) {
    for (const st of lastStatuses) {
      const holder = st.type === 'graveMark' && this.heroes.find((h) => h.uid === st.sourceUid && h.alive && h.specials.graveSpade);
      if (holder) return this.raiseGhost(holder, victim, events);
    }
    return null;
  },

  // The shadow (user's design, session 69; like Risk of Rain 2's Happiest Mask): the enemy (not a boss, not an object)
  // rises again on the hero
  // side: the same body (the scene draws it as a dark silhouette, `unit.ghost`), none of its tricks (no traits, no
  // elite powers), `healthPercent` of its max health and `attackPercent` of its attack (enemy numbers are tuned against
  // heroes: lots of health, little attack). It lasts `durationMs`; at most `max` per holder (the oldest fades). A
  // shadow costs no upkeep, is not counted for the other minion caps, and its kills are not the holder's kills.
  raiseGhost(holder, victim, events) {
    const sp = holder.specials, G = sp.graveSpadeSpec || {};
    if (!sp.graveSpade || victim.def.boss || victim.def.object || victim.minion) return null;
    const d = victim.def, look = {};
    for (const k of ['damageType', 'hitLook', 'flying', 'hover', 'height', 'parts', 'anims', 'bodyWidth', 'artScale', 'drawScale']) if (d[k] !== undefined) look[k] = d[k];
    const stats = { health: Math.max(1, Math.round((victim.maxHp * (G.healthPercent ?? 40)) / 100)), attack: Math.max(1, Math.round((victim.stats.attack * (G.attackPercent ?? 300)) / 100)), defense: 0, attackEfficiency: d.stats.attackEfficiency ?? 100 };
    const mine = this.minions.filter((m) => m.ghost && m.holderUid === holder.uid);
    if (mine.length >= (G.max ?? 3)) this.vanishMinion(mine[0], 'pushedOut', events);
    const m = this.makeUnit({ id: `ghost_${d.id || d.name}`, name: `${d.name} Shadow`, kind: 'weak', weak: [], resists: [], ...look, stats }, 'hero', 1);
    m.minion = true;
    m.ghost = true;
    m.ghostLeft = G.durationMs ?? 15000;
    m.greater = false;
    m.holderUid = holder.uid;
    m.sourceKey = 'gravediggers_spade';
    m.capGroup = 'ghost';
    m.upkeep = false;
    m.upkeepScale = 0;
    m.rawStats = { ...m.def.stats };
    m.copies = 1;
    m.copyBonus = 0;
    m.floors = 0;
    m.timer = 0;
    if (this.hasPositions(holder) && this.hasPositions(victim)) {
      const L = this.rules.movement.layout;
      this.place(m, Math.min(L.width - L.marginX, Math.max(L.marginX, victim.x)), Math.min(L.heroY, victim.y));
    }
    this.minions.push(m);
    this.refreshStats();
    m.hp = m.maxHp;
    events.push({ type: 'proc', unit: holder, label: 'Risen!', itemId: 'gravediggers_spade', target: m });
    events.push({ type: 'minionSpawn', unit: m, holder });
    return m;
  },

  // A shadow's time runs out (only while a fight is on).
  tickGhosts(hero, dt, events) {
    for (const m of this.minions.filter((x) => x.ghost && x.holderUid === hero.uid)) {
      m.ghostLeft -= dt;
      if (m.ghostLeft <= 0) this.vanishMinion(m, 'timeUp', events);
    }
  },

  vanishMinion(m, reason, events) {
    if (!this.minions.includes(m)) return;
    m.alive = false;
    m.pending = null;
    m.casting = null;
    for (const u of this.allUnits()) if (u.foe === m.uid) u.foe = null;
    this.minions = this.minions.filter((x) => x !== m);
    this.retargetAttacksOn(m, events);
    this.refreshStats(); // its holder stops paying upkeep for it
    events.push({ type: 'minionVanish', unit: m, reason });
  },

  // All minions made by `holder` leave (the holder died).
  removeMinionsOf(holder, reason, events) {
    for (const m of this.minions.filter((x) => x.holderUid === holder.uid)) this.vanishMinion(m, reason, events);
  },

  // A minion was killed: a greater one starts its revival wait.
  minionDied(m, events = []) {
    this.minions = this.minions.filter((x) => x !== m);
    this.gainSoul(events); // Necromancer's Legion
    this.explodeMinion(m, events); // Mimic, Grave Dust
    const holder = this.heroes.find((h) => h.uid === m.holderUid);
    if (m.greater && holder) {
      const st = this.sourceState(holder, m.sourceKey);
      if (m.def.respawnMs) { st.respawnMs = m.def.respawnMs; st.hitsTaken = 0; } // Shield Totem: back after 30 s of fighting, whole again
      else st.wait = m.def.revivalFloors ?? this.rules.minions.revivalFloors; // Dark Spirit: back after 1 floor
    }
    this.refreshStats();
  },

  // Necromancer's LEGION (passive.legion): every minion that dies gives each living Necromancer a Soul (up to
  // `maxSouls`); his skill with `soulBonusPercent` (Death Coil) spends them all for extra damage.
  gainSoul(events) {
    for (const h of this.heroes) {
      const L = h.alive && h.def.passive && h.def.passive.legion;
      if (!L || (h.souls || 0) >= L.maxSouls) continue;
      h.souls = (h.souls || 0) + 1;
      events.push({ type: 'soul', unit: h, souls: h.souls });
    }
  },

  // BONE SACRIFICE (skill `boneSacrifice: { minion, basePercent, perMinionPercent, durationMs }`): all his skeletons
  // die (Grave Dust makes them explode, each death is a Soul) and every living hero gets a shield of basePercent +
  // perMinionPercent per skeleton of their max health.
  boneSacrifice(hero, skill, slotId, events) {
    const B = skill.boneSacrifice;
    const bones = this.minions.filter((m) => m.alive && m.holderUid === hero.uid && (m.def.id === B.minion || m.def.family === B.minion)); // `family`: Skeleton Warriors / Knights are skeletons too
    for (const m of bones) {
      // no per-skeleton pop-up: they stand close and the words piled up (the skill name already shows)
      m.hp = 0;
      this.killUnit(m, events);
    }
    const pct = B.basePercent + B.perMinionPercent * bones.length;
    for (const h of this.heroes.filter((x) => x.alive)) this.applyStatus(h, { status: 'shield', percentMaxHp: pct, durationMs: B.durationMs }, hero, slotId, events);
  },

  // The upkeep a hero pays: every minion ITEM of his that has a live minion costs its full upkeep (greater minion)
  // or half (weak spawner items, `minions.upkeepWeakScale`). Returns the total in "full upkeeps".
  upkeepCount(hero) {
    const seen = new Map();
    for (const m of this.minions) if (m.holderUid === hero.uid && m.upkeep) seen.set(m.sourceKey, m.upkeepScale);
    let total = 0;
    for (const v of seen.values()) total += v;
    return total;
  },

  // A dying weak minion explodes when it has an explosion of its own (Mimic) and/or Grave Dust is out there: damage
  // to the enemies near it (item damage, nothing else triggers).
  explodeMinion(m, events) {
    const own = m.def.explode ? m.def.explode.damageMultiplier * (1 + 0.25 * ((m.copies || 1) - 1)) : 0; // Mimic: +25% per extra chest
    const dust = m.greater ? 0 : this.minionBoost().dust / 100; // Grave Dust: `graveDust`% attack per copy (400), weak minions only
    const total = own + dust;
    if (total <= 0) return;
    const radius = (m.def.explode && m.def.explode.radius) || 120;
    events.push({ type: 'minionExplode', unit: m, radius });
    for (const e of this.enemies.filter((x) => x.alive)) {
      if (this.hasPositions(m) && this.hasPositions(e) && Math.hypot(e.x - m.x, e.y - m.y) > radius * 1.6) continue;
      this.strike(m, e, events, { multiplier: total, damageType: 'fire', item: true });
      if (dust > 0 && e.alive) this.applyStatus(e, { status: 'poison', durationMs: 5000, damageMultiplier: 0.3 }, m, 'graveDust', events); // Grave Dust also poisons
    }
  },

  // A minion's stats: its minions.json stats scaled by copies of its item (copyStatBonus per extra copy), growth per
  // survived floor (Spirit Knight) and the squad's Bone Charms (health and attack); weak minions also attack faster with
  // Overseer's Whistles; plus any buff the squad gave it. Its health keeps the same % when the scale changes.
  // DARK SPIRIT (minions.json dark_spirit `volley`): every attack also throws dark orbs at extraMin-extraMax OTHER
  // random enemies (damageMultiplier x its attack each; they land when the orb arrives).
  spiritVolley(m, target, events) {
    const V = m.def.volley;
    if (!V) return;
    const others = this.targetableEnemies().filter((e) => e !== target);
    const n = Math.min(others.length, V.extraMin + Math.floor(this.rng() * (V.extraMax - V.extraMin + 1)));
    for (let i = 0; i < n; i++) {
      const t = others.splice(Math.floor(this.rng() * others.length), 1)[0];
      events.push({ type: 'projectile', from: m, to: t, kind: 'darkShot', ms: this.rules.spiritVolleyMs ?? 600 }); // the game's own dark shot (user pick A)
      this.later(this.rules.spiritVolleyMs ?? 600, (ev) => { if (t.alive && m.alive) this.strike(m, t, ev, { multiplier: V.damageMultiplier, damageType: 'dark' }); });
    }
  },

  // DARK SPIRIT blessing (`blessing`): every everyMs of fight time each living hero rolls chance% (+chancePerCopy per
  // extra copy of the item); at least one hero always gets it (user: 'random numbers of people each time').
  tickBlessing(m, dt, events) {
    const B = m.def.blessing;
    if (!B || !m.alive) return;
    m.blessTimer = (m.blessTimer || 0) + dt;
    if (m.blessTimer < B.everyMs) return;
    m.blessTimer = 0;
    const living = this.heroes.filter((h) => h.alive);
    if (!living.length) return;
    const chance = B.chance + (B.chancePerCopy || 0) * ((m.copies || 1) - 1);
    let picked = living.filter(() => this.rng() * 100 < chance);
    if (!picked.length) picked = [living[Math.floor(this.rng() * living.length)]];
    for (const h of picked) this.applyStatus(h, { status: 'darkBlessing', durationMs: B.durationMs, rider: B.rider }, m, `darkSpirit_${m.uid}`, events);
    events.push({ type: 'proc', unit: m, label: 'Dark blessing!', itemId: 'flame_spirit' });
  },

  // Necro Crown: every EXTRA crown the living heroes hold makes the crown's own skeletons `necroCrownPower`% (50)
  // stronger (health and attack) instead of adding skeletons.
  crownPower() {
    const holders = this.heroes.filter((h) => h.alive && h.specials.necroCrownPower);
    const crowns = holders.reduce((n, h) => n + h.items.filter((id) => id === 'necro_crown').length, 0);
    return crowns > 1 ? 1 + ((crowns - 1) * holders[0].specials.necroCrownPower) / 100 : 1;
  },

  refreshMinionStats(m) {
    const raw = m.rawStats || m.baseStats;
    const boost = this.minionBoost();
    const bonus = m.copyBonus ?? m.def.copyStatBonus ?? this.rules.minions.copyStatBonus ?? 0;
    const growth = m.def.growthPerFloor ? 1 + Math.min(m.def.growthMax ?? 1, m.def.growthPerFloor * (m.floors || 0)) : 1;
    const holder = this.heroes.find((h) => h.uid === m.holderUid);
    const legion = holder && holder.def.passive && holder.def.passive.legion;
    // The minion levels up with its holder: `holderLevelPercent` on the minion (skeleton, v4: moved out of the Necromage's
    // passive text), or the old Legion `perLevelPercent` for his own minion kind.
    const perLvl = m.def.holderLevelPercent || (legion && m.def.id === legion.minion ? legion.perLevelPercent || 0 : 0);
    const lvl = holder && perLvl ? 1 + (perLvl * ((holder.level || 1) - 1)) / 100 : 1;
    const itemX = legion && legion.minionItemMultiplier && m.sourceKey !== 'hero' ? legion.minionItemMultiplier : 1; // Legion: the minions of his ITEMS are stronger
    const scale = (1 + bonus * ((m.copies || 1) - 1)) * growth * (1 + boost.bone / 100) * lvl * itemX * (m.capGroup === 'crown' ? this.crownPower() : 1);
    const ratio = m.maxHp > 0 ? m.hp / m.maxHp : 1;
    const hpScale = m.greater ? 1 : 1 + (boost.weakHealth || 0) / 100; // Overseer's Whistle: weak minions are tougher
    if (m.def.hitsToKill) {
      // Shield Totem: its health is a number of HITS (hitsToKill, +hitsPerCopy per extra copy, at most hitsMax);
      // boosters do not change it, and a new copy adds its hits on top of the ones already taken.
      const lost = m.maxHp > 0 ? m.maxHp - m.hp : 0;
      m.maxHp = Math.min(m.def.hitsMax ?? Infinity, m.def.hitsToKill + (m.def.hitsPerCopy || 0) * ((m.copies || 1) - 1));
      m.hp = Math.max(1, m.maxHp - lost);
    } else {
      m.maxHp = Math.max(1, Math.round(raw.health * scale * hpScale));
      m.hp = Math.min(m.maxHp, Math.round(m.maxHp * ratio));
    }
    m.baseStats = { ...raw, health: m.maxHp, attack: Math.round(raw.attack * scale) };
    if (!m.greater) m.baseStats.attackEfficiency = raw.attackEfficiency * (1 + boost.weakSpeed / 100);
    const stats = { ...m.baseStats };
    for (const st of m.statuses) {
      if (st.type !== 'buff') continue;
      for (const mod of st.mods) {
        if (!mod.stat) continue; // specials (e.g. Blood Pact's lifesteal) are for heroes only
        if (mod.percent !== undefined) stats[mod.stat] += ((m.baseStats[mod.stat] || 0) * mod.percent) / 100;
        else stats[mod.stat] = (stats[mod.stat] || 0) + mod.flat;
      }
    }
    for (const key of ['defense', 'resist', 'evasion', 'crit']) stats[key] = Math.max(0, stats[key] || 0);
    stats.attack = Math.max(1, stats.attack);
    stats.attackEfficiency = Math.max(10, stats.attackEfficiency);
    stats.health = m.maxHp; // buffs never change a minion's health
    m.stats = stats;
    m.hitType = m.def.hitType || undefined;
    // Every minion gets `holderElementShare` (minions.json, default combat.json minions.holderBonusShare 0.5) of its
    // hero's +% for its own damage type (Imp fire, Rats/Gargoyle melee...).
    const share = m.def.holderElementShare ?? this.rules.minions.holderBonusShare ?? 0;
    const type = m.hitType || m.def.damageType;
    m.damageBonus = share && holder && holder.damageBonus && holder.damageBonus[type] ? { [type]: holder.damageBonus[type] * share } : {};
  },
};
