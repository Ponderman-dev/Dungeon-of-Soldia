// Part of BattleState (mixed into its prototype at the bottom of ../BattleState.js; `this` is the BattleState).
// Positions, picking a target, taunt, reach and walking (docs/systems/movement.md).
import { partArt, artSize } from '../pixelArt.js';
import { enemySpots } from '../formation.js';

export const movementMethods = {
  // Puts a fighter at a spot (its feet). This is also its home spot (fear sends it back there).
  place(unit, x, y) {
    unit.x = unit.homeX = x;
    unit.y = unit.homeY = y;
    unit.moving = false;
    unit.knock = null;
  },

  // Places both lines like the battle screen does (combat.json `movement.layout`): heroes in a row at
  // the bottom, enemies in a row at the top, spread evenly. Used by tests and the balance bot.
  placeLines() {
    const L = this.rules.movement.layout;
    this.heroes.forEach((u, i) => this.place(u, (L.width * (i + 0.5)) / this.heroes.length, L.heroY));
    const spots = enemySpots(this.enemies, { width: L.width, y: L.enemyY, perRow: L.enemyPerRow, rowGap: L.enemyRowGap, spread: 'lane', room: { rowRoom: L.rowRoom, eliteRowRoom: L.eliteRowRoom, maxGap: L.enemyRowGapMax }, top: L.enemyY + L.topMarginY });
    this.enemies.forEach((u, i) => this.place(u, spots[i].x, spots[i].y));
  },

  hasPositions(unit) {
    return unit.x !== undefined;
  },

  // Where a unit stands across the screen, 0 (left) to 1 (right), from its slot in its line.
  lane(unit) {
    const line = unit.side === 'hero' ? this.heroes : this.enemies;
    return (line.indexOf(unit) + 0.5) / line.length;
  },

  // How far apart two units are (real distance if they have positions, else by lane).
  distance(a, b) {
    if (this.hasPositions(a) && this.hasPositions(b)) return Math.hypot(a.x - b.x, a.y - b.y);
    return Math.abs(this.lane(a) - this.lane(b));
  },

  // The unit in `list` standing closest (ties broken at random).
  nearest(unit, list) {
    let best = null;
    let bestDist = Infinity;
    for (const other of list) {
      const dist = this.distance(unit, other) + this.rng() * 0.001;
      if (dist < bestDist) {
        best = other;
        bestDist = dist;
      }
    }
    return best;
  },

  // Who a unit attacks next (basic attacks, and single-target skills with no tapped enemy).
  //  - Taunted: whoever taunted it.
  //  - Heroes: the tapped enemy if there is one. Melee heroes keep their opponent (`foe`) until it
  //    dies, then take the NEAREST enemy. Ranged heroes pick any enemy at random.
  //  - Melee enemies keep their opponent too, and a new one is always the NEAREST hero (melee or
  //    ranged). Ranged enemies pick at random. Ranged minions are picked less (`pickWeighted()`).
  pickTarget(unit) {
    // Charmed (Bard's Discord): an enemy attacks the nearest OTHER enemy instead.
    if (unit.side === 'enemy' && this.has(unit, 'charm')) {
      const others = this.enemies.filter((e) => e.alive && e !== unit);
      return others.length ? this.nearest(unit, others) : null;
    }
    // The Siren's song: a charmed hero attacks the nearest other hero (minions only when no hero is left; alone: nobody).
    if (unit.side === 'hero' && !unit.minion && this.has(unit, 'charm')) return this.charmedFoe(unit);
    const taunter = this.tauntedBy(unit);
    if (taunter) return taunter;
    const prey = unit.hunt && this.huntPrey(unit); // Deep Angler, after its light
    if (prey) return this.setFoe(unit, prey);
    if (this.queenMark && unit.armyScale && this.queenMark.hero.alive) return this.setFoe(unit, this.queenMark.hero); // Queen's Order (kraken.js)
    const foes = (unit.side === 'hero' ? this.targetableEnemies() : this.defenders());
    if (!foes.length) return null;
    if (unit.side === 'hero' && !unit.minion) { // minions ignore tap focus and orders
      const order = this.orderOf(unit);
      if (order) return this.setFoe(unit, order); // its own drag order beats the squad's tap focus
      const focus = foes.find((e) => e.uid === this.focusUid);
      if (focus) return this.setFoe(unit, focus);
    }
    const enemy = unit.side === 'enemy';
    if (unit.damageType !== 'melee') return enemy ? this.pickWeighted(foes) : foes[Math.floor(this.rng() * foes.length)];
    const current = foes.find((u) => u.uid === unit.foe);
    if (current) return current;
    if (!enemy) return this.setFoe(unit, this.nearest(unit, foes));
    // A melee enemy with a ranged minion in its reach picks at random among everyone in reach (not always the minion).
    const close = this.hasPositions(unit) && foes.some((u) => this.backMinion(u) && this.inReach(unit, u)) ? foes.filter((u) => this.inReach(unit, u)) : [];
    if (close.length) return this.setFoe(unit, this.pickWeighted(close));
    // ROOM (crowded()): it goes for the nearest hero that still has room around it, not for one that is full up.
    const front = this.frontDefenders(), free = front.filter((h) => !this.crowded(unit, h));
    return this.setFoe(unit, this.nearest(unit, free.length ? free : front));
  },

  // A FREE SPOT TO STAND (user, session 72: 'enemies or heroes could not reach their target'): the places a melee
  // fighter can hit `target` from lie on a ring around it (movement.spotRing x its reach). Returns the nearest place
  // on that ring that is on the floor and not taken by a fighter who stands there, or null when the ring is full.
  // Walkers aim for that spot instead of the target's middle, so they go round to where there is room.
  freeSpot(unit, target) {
    const M = this.rules.movement, L = M.layout, ring = M.spotRing * this.throwReach(unit);
    const big = (target.size || 1) + (unit.size || 1) - 2, N = 20;
    const others = this.allUnits().filter((o) => o !== unit && o !== target && o.alive && this.hasPositions(o) && !o.minion && !(o.speed > 0) && !o.dust && !o.burrowed);
    let best = null, bestDist = Infinity;
    for (let i = 0; i < N; i++) {
      const cos = Math.cos((i * 2 * Math.PI) / N), sin = Math.sin((i * 2 * Math.PI) / N);
      const tall = 1 + (((sin >= 0 ? unit : target).size || 1) - 1) * 0.25; // tallY(): the lower one's size counts
      const p = { x: target.x + M.reachX * (1 + big * 0.5) * ring * cos, y: target.y + M.reachY * (1 + (tall - 1) * 1.2) * ring * sin, size: unit.size };
      if (p.x < L.marginX || p.x > L.width - L.marginX || p.y < L.enemyY + L.topMarginY || p.y > L.heroY) continue;
      if (unit.side === 'hero' && target.def.boss && M.bossFrontPx !== undefined && p.y < target.y - M.bossFrontPx) continue; // nobody behind a boss
      const dist = Math.hypot(p.x - unit.x, p.y - unit.y);
      if (dist >= bestDist) continue;
      if (others.some((o) => Math.hypot((p.x - o.x) / (M.separateX * (((unit.size || 1) + (o.size || 1)) / 2)), (p.y - o.y) / (M.separateY * this.tallY(p, o))) < this.squeeze(unit, o))) continue;
      best = p; bestDist = dist;
    }
    return best;
  },

  // NO ROOM LEFT around `target` for this enemy: it is not in reach and every spot to hit it from is taken.
  crowded(unit, target) {
    const M = this.rules.movement;
    if (!M || !M.spotRing || unit.hunt || unit.side !== 'enemy' || unit.minion || unit.damageType !== 'melee' || !this.hasPositions(unit) || !this.hasPositions(target)) return false;
    return !this.inReach(unit, target) && !this.freeSpot(unit, target);
  },

  // Who a unit is taunted by: the most recent taunter that is still alive (an older taunt takes over
  // again when the newer taunter dies). null if it is not taunted. Taunt beats everything else.
  tauntedBy(unit) {
    for (const st of [...unit.statuses].reverse()) {
      if (st.type !== 'taunt') continue;
      const taunter = this.allUnits().find((u) => u.uid === st.sourceUid);
      if (taunter && taunter.alive && taunter.side !== unit.side) return taunter;
    }
    return null;
  },

  // A unit just got taunted while an attack of its was on the way to someone else: a melee swing is
  // dropped (it walks over to the taunter instead), an arrow bends towards the taunter.
  // A bait minion (Mimic, `def.bait`: { radius, durationMs }) deals no damage: on each of its attack turns it taunts every
  // enemy around it, so they hit it instead of the heroes (then it dies and explodes).
  baitTaunt(unit, events) {
    const { radius, durationMs } = unit.def.bait;
    for (const e of this.enemies) {
      if (!e.alive || (this.hasPositions(e) && this.hasPositions(unit) && this.distance(e, unit) > radius)) continue;
      this.applyStatus(e, { status: 'taunt', durationMs }, unit, `bait_${unit.uid}`, events);
    }
  },

  redirectToTaunter(unit, events) {
    const taunter = this.tauntedBy(unit);
    if (!taunter || !unit.pending || unit.pending.target === taunter) return;
    if (unit.damageType === 'melee') {
      unit.pending = null;
      unit.timer = this.interval(unit); // ready again as soon as it reaches the taunter
      events.push({ type: 'attackCancel', unit, reason: 'taunted' });
    } else {
      unit.pending.target = taunter;
      events.push({ type: 'attackRetarget', attacker: unit, target: taunter, hitInMs: unit.pending.remaining });
    }
  },

  // BLOCKED (user: 'my hero is focusing on moving instead of attacking'): a melee hero that wants a far enemy (tap
  // focus, drag order, its old foe) but has not got closer for movement.blockedMs hits the nearest enemy IN REACH
  // instead, swing by swing, until the way is free again; its real target is not forgotten. Taunt is never overruled.
  // Returns that enemy, or null (not blocked, or nothing in reach).
  blockedTarget(unit, target) {
    const M = this.rules.movement;
    if (unit.side !== 'hero' || unit.minion || !unit.chase || unit.chase.uid !== target.uid || unit.chase.stall < M.blockedMs) return null;
    if (this.tauntedBy(unit) || this.has(unit, 'charm')) return null;
    const close = this.targetableEnemies().filter((e) => this.inReach(unit, e));
    return close.length ? this.nearest(unit, close) : null;
  },

  setFoe(unit, foe) {
    unit.foe = foe ? foe.uid : null;
    return foe;
  },

  // UP / DOWN ROOM between two fighters (x separateY; user, session 66: a boss 'hits the mage but he is so far'):
  // positions are FEET, and a body only sticks UP from its feet. So the gap between two fighters, one above the other
  // on the screen, depends on how big the LOWER one is (its body fills the gap); a boss's size counts only when the
  // boss is the lower one. A hero under a boss stands as close to its feet as it would to a goblin's. (Before, the gap
  // grew with both sizes, so heroes were kept ~130 px under the Frost Warden and he swung at them from there.)
  tallY(a, b) {
    const low = a.y >= b.y ? a : b;
    return 1 + ((low.size || 1) - 1) * 0.25;
  },

  // Bone Abomination (`boneThrow: { reach, hitMs }`; user: 'can throw bones but need to be in range, looks melee because his
  // range is so near'): a melee fighter that hits from a little further back, so it fights from the second row.
  throwReach(unit) {
    return (unit.def && unit.def.boneThrow && unit.def.boneThrow.reach) || 1;
  },

  // SQUEEZE TOGETHER (Morthul's `armyScale.squeeze`; user, after skeletons stood waiting behind a full ring): two fighters
  // of a boss's army keep only this share of the normal room between them, so more of them fit around a hero.
  squeeze(a, b) {
    return a.armyScale && b.armyScale ? Math.max(a.armyScale.squeeze || 1, b.armyScale.squeeze || 1) : 1;
  },

  // A melee unit is close enough to hit: inside an oval around the target (`reachX` sideways, `reachY`
  // up/down, a little more up/down because the fighters are tall). Without positions: always.
  // `far` = how much further this unit reaches (default: `boneThrow.reach` in enemies.json, the Bone Abomination).
  inReach(unit, target, far = this.throwReach(unit)) {
    if (!this.hasPositions(unit) || !this.hasPositions(target)) return true;
    const M = this.rules.movement;
    // A big target can be hit from its edge, and a big attacker swings from its own edge (bug: a boss walked into
    // the hero's middle, got pushed out, walked back in: overlapping and jittering).
    const big = (target.size || 1) + (unit.size || 1) - 2;
    const dx = (target.x - unit.x) / (M.reachX * (1 + big * 0.5) * far);
    const dy = (target.y - unit.y) / (M.reachY * (1 + (this.tallY(unit, target) - 1) * 1.2) * far);
    return dx * dx + dy * dy <= 1;
  },

  // How big a fighter's body is compared with a hero (1): its sprite width (without the weapon) on screen
  // divided by movement.normalBodyPx, never below 1.
  bodySize(def) {
    const M = this.rules.movement;
    if (!M || !M.normalBodyPx || !def.parts) return 1;
    // `bodyWidth` (enemies.json, sprite pixels) = the solid body when the sprite is much wider than it (a spider's legs).
    if (def.bodyWidth) return Math.max(1, (def.bodyWidth * (def.drawScale ?? 3)) / M.normalBodyPx);
    let x0 = Infinity, x1 = -Infinity;
    for (const [name, p] of Object.entries(def.parts)) {
      if (name === 'weapon') continue;
      const { w } = artSize(partArt(p));
      x0 = Math.min(x0, p.x - w / 2);
      x1 = Math.max(x1, p.x + w / 2);
    }
    if (!isFinite(x0)) return 1;
    return Math.max(1, ((x1 - x0) * (def.drawScale ?? 3)) / M.normalBodyPx);
  },

  // Everyone who can walks this update: melee fighters towards their target (until in reach), feared
  // ones back to their own spot, knocked-back ones get pushed. Then fighters that stand too close push
  // apart a little (`separateX/Y`), so a crowd spreads around a target instead of piling up.
  // Pushing is gentle: a fighter that is standing still (swinging, waiting, stunned) gives way much
  // less than one that is walking (`settledPushShare`), and near the side walls a fighter is hardly
  // pushed further towards the wall (`wallSoftPx`), so crowds do not slide into the walls.
  move(dt) {
    const M = this.rules.movement;
    if (!M) return;
    const units = this.allUnits().filter((u) => u.alive && this.hasPositions(u));
    const before = new Map(units.map((u) => [u, { x: u.x, y: u.y }]));
    const step = (M.walkSpeedPxPerSec * dt) / 1000;
    const walking = new Set();
    const knocked = new Set(); // knocked back / pulled this update (a knock can also END in this update)
    const heading = new Map(); // walker -> { x, y } its walking direction, d = px walked this update, slide = px it may still sidestep
    for (const u of units) {
      if (u.sidestep && (u.sidestep.left -= dt) <= 0) u.sidestep = null;
      if (u.knock && u.knock.delay > 0) { u.knock.delay -= dt; continue; } // Chain Hook: held until the hook bites
      if (u.knock) {
        knocked.add(u);
        const t = Math.min(dt, u.knock.remaining);
        u.x += u.knock.vx * t;
        u.y += u.knock.vy * t;
        u.knock.remaining -= dt;
        if (u.knock.remaining <= 0) u.knock = null;
        continue;
      }
      // ON FIRE (statuses.json onFire.run): it runs left and right round the spot where it caught fire.
      if (!this.has(u, 'onFire')) u.panic = null;
      else if (!this.heldStill(u) && !this.has(u, 'rooted') && !u.def.object && M.layout) {
        const R = this.statusDefs.onFire.run, p = (u.panic ||= { x: Math.min(M.layout.width - M.layout.marginX - R.rangePx, Math.max(M.layout.marginX + R.rangePx, u.x)), dir: u.x > M.layout.width / 2 ? -1 : 1 });
        const d = step * R.speedShare;
        u.x += p.dir * d;
        if ((u.x - p.x) * p.dir >= R.rangePx) p.dir = -p.dir; // far enough: back the other way
        u.speed = dt > 0 ? (d * 1000) / dt : 0;
        knocked.add(u); // (nobody holds it in its reach)
        walking.add(u);
        heading.set(u, { x: p.dir, y: 0, d, slide: 0 });
        continue;
      }
      if (this.isStunned(u) || u.pending || u.casting || u.bossCast || u.shelled || u.def.object || u.dust || u.burrowed || u.chargeAway > 0) continue; // frozen in place, busy, an object, underground
      if (this.has(u, 'rooted')) continue; // Warden's Shackles: chained to the spot (it can still attack what is in reach)
      let goal = null;
      // A lit Kobold Sapper bomb is NOT avoided (user: it blocked walking and the bomb never hit): fighters keep going.
      if (u.walkTo && !this.has(u, 'fear')) {
        u.walkTo.left -= dt;
        const far = Math.hypot(u.walkTo.x - u.x, u.walkTo.y - u.y);
        const MO = this.rules.moveOrders;
        // Not getting closer (pushed around by the others)? That counts as 'there' after stuckMs: no jostling for the spot.
        if (far < u.walkTo.best - MO.stuckPx) { u.walkTo.best = far; u.walkTo.stall = 0; } else u.walkTo.stall += dt;
        if (far <= MO.arrivePx || u.walkTo.left <= 0 || u.walkTo.stall >= MO.stuckMs) u.walkTo = null; // arrived (or stuck): back to fighting
      }
      if (this.has(u, 'fear')) goal = { x: u.homeX, y: u.homeY, stop: 0 };
      else if (u.walkTo) goal = { x: u.walkTo.x, y: u.walkTo.y }; // a move order (setMove)
      else if (u.damageType === 'melee') {
        // WAITING for a gap (below): it stands where it is, like everyone else who stands (so nobody is shoved).
        if (u.wait > 0) { u.wait -= dt; continue; }
        let target = this.pickTarget(u);
        // No room left around its target: it goes for a hero that still has room, or it waits where it is.
        if (target && !this.inReach(u, target) && this.crowded(u, target)) {
          if (!this.tauntedBy(u) && !this.has(u, 'charm')) { u.foe = null; target = this.pickTarget(u); }
          if (!this.inReach(u, target) && this.crowded(u, target)) { u.wait = M.waitMs; u.chase = null; continue; }
        }
        // ALL THE WAY TO ITS SPOT (user: 'walking around an enemy looks glitchy'): a walker used to stop the moment
        // its target came into reach, at the very edge, often half inside a neighbour; that one nudged it out of
        // reach again, it stepped back in, and so on (a stutter). Now it keeps walking to its free spot for up to
        // spotKeepMs after the target came into reach (it still swings on the way: a swing stops it as always).
        const reach = target && this.inReach(u, target);
        let spot = null;
        if (reach && u.toSpot > 0 && M.spotArrivePx) {
          u.toSpot -= dt;
          spot = this.freeSpot(u, target);
          if (!spot || Math.hypot(spot.x - u.x, spot.y - u.y) <= M.spotArrivePx) { spot = null; u.toSpot = 0; }
        } else if (reach) u.toSpot = 0;
        if (spot) { goal = spot; u.chase = null; }
        else if (target && !reach) {
          goal = (M.spotRing && !u.minion && this.freeSpot(u, target)) || { x: target.x, y: target.y };
          u.toSpot = goal.size !== undefined ? M.spotKeepMs || 0 : 0; // only towards a real free spot
          // Is it getting any closer? (blockedTarget: a hero stuck behind a wall of enemies hits what is in its way.)
          const far = Math.hypot(target.x - u.x, target.y - u.y);
          if (!u.chase || u.chase.uid !== target.uid) u.chase = { uid: target.uid, best: far, stall: 0 };
          else if (far < u.chase.best - M.blockedPx) { u.chase.best = far; u.chase.stall = 0; } else u.chase.stall += dt;
          // No way through for a while (enemies, minions): stop leaning on the crowd. Wait a moment, then try round
          // the OTHER side (an enemy also looks again for the nearest hero).
          if (M.walkersYield && u.chase.stall >= M.giveUpMs && (u.side === 'enemy' || u.minion)) { // heroes: blockedTarget()
            u.wait = M.waitMs;
            u.chase = null;
            if (u.sidestep) u.sidestep = { side: -u.sidestep.side, left: M.waitMs + M.giveUpMs };
            if (u.side === 'enemy') u.foe = null;
            continue;
          }
        } else u.chase = null;
      }
      if (!goal) continue;
      const dx = goal.x - u.x;
      const dy = goal.y - u.y;
      const len = Math.hypot(dx, dy);
      if (len < 0.5) continue;
      const d = Math.min(step, len);
      u.x += (dx / len) * d;
      u.y += (dy / len) * d;
      u.speed = dt > 0 ? (d * 1000) / dt : 0;
      walking.add(u);
      heading.set(u, { x: dx / len, y: dy / len, d, slide: d });
    }
    // Push apart. Ranged fighters hold their ground (only the other one moves).
    const push = (M.separatePushPerSec * dt) / 1000;
    const L = M.layout;
    const settled = M.settledPushShare ?? 1;
    const slim = M.walkBodyShare ?? 1;
    const byUid = new Map(units.map((u) => [u.uid, u]));
    const share = (u, other) => {
      if (u.def.object) return 0; // objects (War Drum, eggs) never budge
      if (u.bossCast && u.bossCast.lane) return 0; // Rask on top of his Gang Charge lane stays put
      if (u.minion !== other.minion) return u.minion ? 1 : 0; // minions always make way (they never block a hero or shove an enemy)
      if ((u.size || 1) >= (other.size || 1) * M.bigHoldRatio) return 0; // a big body (boss) is not shoved around by small ones
      if ((other.size || 1) >= (u.size || 1) * M.bigHoldRatio) return 1;
      if (walking.has(u) || u.knock) return 1;
      if (u.damageType !== 'melee' && other.damageType === 'melee') return 0; // ranged hold their ground
      // NO SHOVING (user: 'a unit keeps trying to move past and pushes the others further and further'): a fighter
      // that stands still is a wall for one that walks. The walker stops at it and goes around (below).
      if (M.walkersYield && walking.has(other)) return 0;
      return settled;
    };
    // Who a walker can NOT squeeze past (it bumps into the whole body, not just the middle): objects and big BOSSES.
    // Big normal enemies (Orc Brute, Giant Spider) can be squeezed past like anyone else.
    const fullBody = (o, w) => !!o.def.object || (!!o.def.boss && (o.size || 1) >= (w.size || 1) * M.bigHoldRatio);
    // How much of a sideways push towards the nearest side wall a fighter still takes (1 far away, 0 at the wall).
    const wallFactor = (u, dirX) => {
      if (!M.wallSoftPx || !L) return 1;
      const room = dirX < 0 ? u.x - L.marginX : L.width - L.marginX - u.x;
      return Math.max(0, Math.min(1, room / M.wallSoftPx));
    };
    for (let i = 0; i < units.length; i++) {
      for (let j = i + 1; j < units.length; j++) {
        const a = units[i];
        const b = units[j];
        const ghost = (m, o) => m.minion && !walking.has(m) && walking.has(o); // a minion standing still lets walkers pass through it
        if (ghost(a, b) || ghost(b, a)) continue;
        const k = ((a.size || 1) + (b.size || 1)) / 2; // big bodies (bosses) keep others further away
        const d = Math.hypot((b.x - a.x) / (M.separateX * k), (b.y - a.y) / (M.separateY * this.tallY(a, b))) / this.squeeze(a, b); // < 1 = too close
        if (d >= 1) continue;
        // SQUEEZE PAST (movement.walkBodyShare): a walker only bumps into the MIDDLE of someone who stands, so it can
        // slip through the gap between two standing fighters instead of being walled off by them.
        if (M.walkersYield && d >= slim && walking.has(a) !== walking.has(b) && !a.knock && !b.knock) {
          const [w, o] = walking.has(a) ? [a, b] : [b, a];
          if (share(o, w) === 0 && !fullBody(o, w)) continue;
        }
        let nx = b.x - a.x;
        let ny = b.y - a.y;
        let len = Math.hypot(nx, ny);
        if (len < 0.01) {
          nx = a.uid < b.uid ? 1 : -1; // exactly on top of each other: split sideways
          ny = 0;
          len = 1;
        }
        let wa = share(a, b);
        let wb = share(b, a);
        let junior = null;
        if (wa + wb === 0) {
          if (a.def.object !== b.def.object) continue; // a boss next to its own object (eggs): neither budges
          wa = wb = 1;
        }
        // FIRST COME, FIRST SERVED (movement.seniorMs): of two fighters of the SAME side that both stand, the one that
        // has stood there longer keeps its spot and the newcomer does all the moving (so squeezing in next to the ones
        // who already fight never shoves them). A hero and an enemy still drift apart together, gently.
        if (M.seniorMs && a.side === b.side && wa === settled && wb === settled && !walking.has(a) && !walking.has(b)) {
          const older = (a.stood || 0) - (b.stood || 0);
          if (Math.abs(older) >= M.seniorMs) { wa = older > 0 ? 0 : 1; wb = 1 - wa; junior = wa ? a : b; }
        }
        // A walker against someone who does not give way: it is put back outside that body at once (it never
        // wades in), and the walking it lost becomes a step SIDEWAYS along the body, so it goes around.
        const walker = M.walkersYield ? (wb === 0 && walking.has(a) ? a : wa === 0 && walking.has(b) ? b : null) : null;
        if (walker) {
          const h = heading.get(walker);
          const s = walker === a ? -1 : 1; // (nx, ny) * s points from the blocker to the walker
          const ox = (nx / len) * s, oy = (ny / len) * s;
          // The edge it is put back to: the slim middle of a fighter it may squeeze past, the FULL body of one it may
          // not (a big enemy, an object). BUG (user: 'walking around an enemy looks glitchy'): the slim edge was used
          // for big bodies too, so `out` went negative and the walker was yanked up to 30 px INTO the body in one step.
          const blocker = walker === a ? b : a;
          const edge = fullBody(blocker, walker) ? 1 : slim;
          const out = Math.max(0, Math.min(len * (edge / Math.max(d, 0.05) - 1), push + h.d));
          walker.x += ox * out * wallFactor(walker, ox);
          walker.y += oy * out;
          if (ox * h.x + oy * h.y < 0 && h.slide > 0) { // the body is in its way
            let tx = -oy, ty = ox;
            const along = tx * h.x + ty * h.y;
            // Which way round: the way its goal lies; head-on = towards the middle of the floor. It keeps that side
            // for a moment (sidestep), so it does not dither left / right in front of a row of bodies.
            let side = walker.sidestep ? walker.sidestep.side : Math.abs(along) > 0.2 ? Math.sign(along) : (tx > 0 === walker.x < L.width / 2 ? 1 : -1);
            if (!walker.sidestep && tx === 0) side = walker.uid % 2 ? 1 : -1;
            walker.sidestep = { side, left: M.sidestepKeepMs };
            const go = Math.min(h.slide, out);
            h.slide -= go;
            walker.x += tx * side * go;
            walker.y += ty * side * go;
          }
          continue;
        }
        const amount = Math.min(push, (1 - d) * M.separateX * k * this.squeeze(a, b));
        // Two fighters both standing still only drift apart slowly (no jostling while they swing).
        const calm = !walking.has(a) && !walking.has(b) && !a.knock && !b.knock && wa + wb < 2 ? M.settledPairPush ?? 1 : 1;
        const fa = (amount * calm * wa) / (wa + wb);
        const fb = (amount * calm * wb) / (wa + wb);
        if (junior) {
          // The newcomer is moved AROUND the fighter it is hitting, never away from it: it slides along its reach to
          // a free spot (pushed straight out it would walk back in, be pushed out again, and so on).
          const s = junior === a ? -1 : 1, f = junior === a ? fa : fb;
          let vx = (nx / len) * s, vy = (ny / len) * s;
          const foe = junior.damageType === 'melee' && junior.foe ? byUid.get(junior.foe) : null;
          if (foe && foe !== (junior === a ? b : a) && this.inReach(junior, foe)) {
            let ox = (junior.x - foe.x) / (M.reachX * M.reachX), oy = (junior.y - foe.y) / (M.reachY * M.reachY);
            const ol = Math.hypot(ox, oy);
            if (ol > 0) {
              ox /= ol; oy /= ol;
              const away = vx * ox + vy * oy;
              if (away > 0) { vx -= ox * away; vy -= oy * away; }
            }
          }
          junior.x += vx * f * wallFactor(junior, vx);
          junior.y += vy * f;
          continue;
        }
        a.x -= (nx / len) * fa * wallFactor(a, -nx);
        a.y -= (ny / len) * fa;
        b.x += (nx / len) * fb * wallFactor(b, nx);
        b.y += (ny / len) * fb;
      }
    }
    // NOBODY BEHIND A BOSS (user, session 66: 'I managed to walk behind her, it looks awkward'): bosses are drawn facing
    // down the screen, so a hero (or its minion) that ends up above a boss's feet line is walked back down to it, at
    // walking pace (no teleport). It may still go up there for a target that stands well behind the boss.
    const bossLine = M.bossFrontPx === undefined ? null : units.filter((b) => b.side === 'enemy' && b.alive && b.def.boss && !b.def.object && !b.dust).reduce((y, b) => Math.max(y, b.y - M.bossFrontPx), -Infinity);
    if (bossLine !== null && isFinite(bossLine)) {
      for (const u of units) {
        if (u.side !== 'hero' || !u.alive || u.y >= bossLine || u.knock) continue;
        const foe = u.foe && units.find((o) => o.uid === u.foe);
        if (foe && foe.alive && !foe.def.boss && foe.y < bossLine - M.reachY * 0.7) continue;
        u.y = Math.min(bossLine, u.y + (M.walkSpeedPxPerSec * 1.5 * dt) / 1000);
      }
    }
    for (const u of units) {
      if (!(u.bossCast && u.bossCast.lane)) { // Gang Charge: he stands above the normal top line, at the lane's top
        u.x = Math.min(L.width - L.marginX, Math.max(L.marginX, u.x));
        u.y = Math.min(L.heroY, Math.max(L.enemyY + L.topMarginY, u.y));
      }
      const b = before.get(u);
      // NOT NUDGED OUT OF REACH (movement.holdInReach; user: 'walking around an enemy looks glitchy'): a melee fighter
      // that stands with its opponent in reach is not pushed out of that reach by its neighbours (it stepped back
      // in, was nudged out again, and so on: a stutter at the edge of its reach).
      if (M.holdInReach && !walking.has(u) && !knocked.has(u) && u.damageType === 'melee' && u.foe != null && (u.x !== b.x || u.y !== b.y)) {
        const foe = byUid.get(u.foe);
        if (foe && foe.alive && foe.side !== u.side && !this.inReach(u, foe) && this.inReach({ x: b.x, y: b.y, size: u.size, def: u.def }, foe)) {
          u.x = b.x; u.y = b.y; // it keeps its place this update
        }
      }
      let moved = Math.hypot(u.x - b.x, u.y - b.y);
      // A walker sliding round a body got its own step PLUS the push out PLUS the sidestep: up to 2x walking pace for
      // a moment (it looked like a dart). One update never moves a walker more than walkMaxStep x its normal step.
      const cap = step * (M.walkMaxStep || Infinity);
      if (walking.has(u) && !u.knock && !u.panic && moved > cap) {
        u.x = b.x + ((u.x - b.x) * cap) / moved;
        u.y = b.y + ((u.y - b.y) * cap) / moved;
        moved = cap;
      }
      u.moving = moved > 0.05;
      if (!walking.has(u)) u.speed = 0; // its OWN walking pace (px/s); being shoved is not a step, so the scene doesn't hop it
      else if (dt > 0) u.speed = Math.min(u.speed, (moved * 1000) / dt); // held up by a body: no walking on the spot
      u.walked += moved;
      u.stood = walking.has(u) || u.knock ? 0 : (u.stood || 0) + dt; // how long it has been standing (seniorMs above)
    }
  },

  // A dash or leap skill (skills.json `staysAtImpact`: Defense Bash, Multistrike, Savage Leap) really moves the hero to
  // where it hits, and it stays there (user 2026-10-20: no walking back to its spot). It goes up to the
  // target's push-apart edge (session 54; the old stopPx / maxPx / share no longer limit it). Returns where it came from (the scene slides it over from
  // there), or null without positions.
  moveToImpact(hero, target, skillId) {
    const M = this.rules.movement, F = this.rules.skillFx || {};
    if (!M || !this.hasPositions(hero) || !this.hasPositions(target)) return null;
    const dash = F.dash && F.dash[skillId], leap = F.look && F.look[skillId] && F.look[skillId].leap;
    if (!dash && !leap) return null;
    const dx = target.x - hero.x, dy = target.y - hero.y, len = Math.hypot(dx, dy);
    if (len < 1) return null;
    // (user, session 54: 'they don't really reach the enemy') all the way to the target's push-apart edge (no distance cap,
    // no share): never into its body, else he is slowly shoved back out (= looks like going back). The scene lunges the
    // last bit into contact for the hit (BattleScene contactReach).
    const ux = dx / len, uy = dy / len, k = ((hero.size || 1) + (target.size || 1)) / 2;
    const edge = 1 / Math.hypot(ux / (M.separateX * k), uy / (M.separateY * this.tallY(hero, target)));
    // Savage Leap (user, session 54: 'reach more toward the destination and push the enemies around just a bit'): he
    // lands deep (leap.landGapPx from the target) and the enemies he lands among are PUSHED out of his way instead.
    const deep = leap && leap.landGapPx != null;
    const go = Math.max(0, deep ? len - leap.landGapPx * k : len - edge - 1);
    const from = { x: hero.x, y: hero.y }, L = M.layout;
    hero.x = Math.min(L.width - L.marginX, Math.max(L.marginX, hero.x + ux * go));
    hero.y = Math.min(L.heroY, Math.max(L.enemyY + L.topMarginY, hero.y + uy * go));
    this.leapPushed = deep ? this.pushAside(hero, ux, uy) : null;
    return from;
  },

  // Every living enemy standing inside the hero's push-apart oval is moved straight out to its edge (away from the
  // hero), kept inside the floor. Returns [{ unit, from }] (the scene shoves them over from there).
  pushAside(hero, ux, uy) {
    const M = this.rules.movement, L = M.layout, out = [];
    for (const e of this.enemies) {
      if (!e.alive || !this.hasPositions(e)) continue;
      const k = ((hero.size || 1) + (e.size || 1)) / 2, sx = M.separateX * k, sy = M.separateY * this.tallY(hero, e);
      let dx = e.x - hero.x, dy = e.y - hero.y;
      if (Math.hypot(dx / sx, dy / sy) >= 1) continue;
      let d = Math.hypot(dx, dy);
      if (d < 1) { dx = ux; dy = uy; d = 1; }
      const vx = dx / d, vy = dy / d, edge = 1 / Math.hypot(vx / sx, vy / sy) + 1;
      const from = { x: e.x, y: e.y };
      e.x = Math.min(L.width - L.marginX, Math.max(L.marginX, hero.x + vx * edge));
      e.y = Math.min(L.heroY, Math.max(L.enemyY + L.topMarginY, hero.y + vy * edge));
      out.push({ unit: e, from });
    }
    return out;
  },
};
