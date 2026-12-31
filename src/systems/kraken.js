// NEREZZA THE ABYSS KRAKEN (floor 180), PHASE 1: the rules of her fight (no Phaser). Mixed into BattleState next to bosses.js.
// User: 'rows of feeders before attacking her, enemies coming from portals left and right, while her tentacles attack the hero';
// a wave = 30 seconds of creatures coming steadily, then the portals go down.
// All numbers are data on `kraken` in enemies.json (written by scripts/art/add-kraken.mjs):
//   waves: { ms, firstMs, everyMs, maxAlive, openMs, portals: [{ x, y, side }], walkOut, list: [enemy ids] }
//       WAVE   her water shield is up (`tideShield`: nobody can aim at her, nothing hurts her); every `everyMs` one creature out of the left AND
//              one out of the right portal, in the order of `list` (round and round); none while `maxAlive` or more are alive.
//              `boost: { id: { health, attack } }`: that many times its normal numbers (the Lantern Jelly is far too weak down here)
//       CLEAR  after `ms` the portals go down; the shield stays until the last creature has fallen
//       OPEN   the shield is down for `openMs`: hit her! Then the next wave
//   ability `during: 'wave' | 'open'`: that move's clock runs only in that part (WAVE and CLEAR count as 'wave')
//   hitCapPercent                     one normal hit of hers never takes more than that share of a hero's max health
//   ability `arms: { id, count, warnMs, sidePx, upPx }`   TENTACLE SLAM: bubbles beside a hero, then an arm (enemy `id`) comes up there;
//       its `arm: { riseMs, holdMs, hitMs, slamMs, radius, downPx, damageMultiplier, capPercent, apply }`: it rises, waits, slams
//       everyone near, and sinks. Break it first and there is no slam
//   ability `order: { ms }`           QUEEN'S ORDER: every creature goes for that hero (a taunt still pulls them off)
//   ability `pool: { lowestY (never lower on the screen: clear of the skill squares), warnMs, ms, reachPx, pullPxPerSec, hurtPx, tickMs, percentMaxHp }`   WHIRLPOOL in the middle of the squad: drags everyone in
//   ability `lances: { flyMs, damageMultiplier, capPercent, apply }`   SEA LANCES on `count` heroes
export const krakenMethods = {
  initTide(u) {
    this.queenMark = null;
    u.armWarns = [];
    u.pool = null;
    u.tide = { part: 'wave', wave: 0, at: 0, next: u.def.waves.firstMs, i: 0, begun: false };
    u.tideShield = true;
  },

  // Out of reach for EVERYTHING, her own moves too (dust, underground, in the sky): untargetable() less her water shield.
  outOfPlay(u) {
    return !!(u.dust || u.burrowed || u.chargeAway > 0 || (u.statuses && u.statuses.some((s) => s.type === 'airborne')));
  },

  tideCreatures(u) {
    return this.enemies.filter((e) => e.alive && e !== u && !e.def.object);
  },

  tickTide(u, dt, events) {
    const W = u.def.waves, T = u.tide;
    if (!T.begun) this.startWave(u, events);
    T.at += dt;
    if (T.part === 'wave') {
      T.next -= dt;
      if (T.next <= 0 && T.at < W.ms && this.tideCreatures(u).length < W.maxAlive) {
        T.next += W.everyMs;
        if (T.next < 0) T.next = W.everyMs; // it was full for a while: no crowd at once
        for (let i = 0; i < W.portals.length; i++) this.fromPortal(u, events); // one out of each
      }
      if (T.at >= W.ms) { T.part = 'clear'; events.push({ type: 'portalsDown', unit: u }); }
    } else if (T.part === 'clear') {
      if (!this.tideCreatures(u).length) this.openTide(u, events);
    } else if (T.at >= W.openMs) this.startWave(u, events);
    this.tickArmWarns(u, dt, events);
    this.tickPool(u, dt, events);
    if (this.queenMark && ((this.queenMark.left -= dt) <= 0 || !this.queenMark.hero.alive)) this.queenMark = null;
  },

  startWave(u, events) {
    const T = u.tide;
    Object.assign(T, { begun: true, part: 'wave', wave: T.wave + 1, at: 0, next: u.def.waves.firstMs });
    u.tideShield = true;
    u.pending = null;
    for (const st of u.statuses.filter((x) => (this.statusDefs[x.type] || {}).debuff)) { // the water washes everything off her
      u.statuses.splice(u.statuses.indexOf(st), 1);
      events.push({ type: 'status', change: 'expire', unit: u, status: st });
    }
    for (const x of this.allUnits()) { if (x.foe === u.uid) x.foe = null; if (x.order === u.uid) x.order = null; }
    if (this.focusUid === u.uid) this.focusUid = null;
    this.retargetAttacksOn(u, events);
    this.armClocks(u, 'wave');
    events.push({ type: 'portalsUp', unit: u, wave: T.wave });
  },

  openTide(u, events) {
    u.tide.part = 'open';
    u.tide.at = 0;
    u.tideShield = false;
    if (u.bossCast && u.bossCast.def.during === 'wave') u.bossCast = null; // a move of the wave that was still winding up is dropped
    u.armWarns = [];
    this.armClocks(u, 'open');
    events.push({ type: 'tideOpen', unit: u, ms: u.def.waves.openMs });
  },

  // The moves of the part that begins start their clocks anew.
  armClocks(u, part) {
    for (const ab of u.abilities) if (ab.def.during === part) ab.timer = ab.def.firstMs;
  },

  tidePart(u) {
    return u.tide && u.tide.part === 'open' ? 'open' : 'wave';
  },

  // One creature walks out of a portal: left, right, left...
  fromPortal(u, events) {
    const W = u.def.waves, T = u.tide, n = T.i++, P = W.portals[n % W.portals.length];
    const id = W.list[n % W.list.length], B = (W.boost || {})[id], d = this.enemyDefs[id];
    const e = this.spawnEnemyUnit(B ? { ...d, stats: { ...d.stats, health: d.stats.health * B.health, attack: d.stats.attack * B.attack } } : id, u, events);
    if (!e) return;
    events[events.length - 1].portal = P;
    if (!this.hasPositions(u)) return;
    this.place(e, P.x, P.y);
    const [a, b] = W.walkOut[e.damageType === 'melee' ? 'melee' : 'ranged'];
    e.walkTo = { x: P.x + P.side * (a + this.rng() * (b - a)), y: P.y + 8 - this.rng() * (e.damageType === 'melee' ? 0 : W.walkOut.up), left: 2500, best: Infinity, stall: 0 };
  },

  // ---- TENTACLE SLAM
  callArms(u, A, events) {
    const L = this.rules.movement.layout, pool = this.defenders().filter((h) => !h.minion);
    for (let i = 0; i < A.count && pool.length; i++) {
      const t = pool.splice(Math.floor(this.rng() * pool.length), 1)[0];
      const side = (t.x ?? 0) > L.width / 2 ? -1 : 1;
      const w = { x: (t.x ?? L.width / 2) + side * A.sidePx, y: (t.y ?? L.heroY) - A.upPx, left: A.warnMs, id: A.id };
      u.armWarns.push(w);
      events.push({ type: 'armWarn', unit: u, at: w, ms: A.warnMs, target: t });
    }
  },

  tickArmWarns(u, dt, events) {
    for (const w of [...u.armWarns]) {
      if ((w.left -= dt) > 0) continue;
      u.armWarns.splice(u.armWarns.indexOf(w), 1);
      const b = this.makeUnit(this.enemyDefs[w.id], 'enemy', this.floorNo || 1);
      b.xpless = true;
      b.queen = u.uid;
      b.armMs = 0;
      if (this.hasPositions(u)) this.place(b, w.x, w.y);
      this.enemies.push(b);
      events.push({ type: 'enemySpawn', unit: b, from: u, arm: true });
    }
  },

  tickArm(b, dt, events) {
    const A = b.def.arm, slamAt = A.riseMs + A.holdMs, was = b.armMs;
    b.armMs += dt;
    const passed = (t) => was < t && b.armMs >= t;
    if (passed(slamAt)) events.push({ type: 'armSlam', unit: b, hitMs: A.hitMs });
    if (passed(slamAt + A.hitMs)) {
      const u = this.enemies.find((e) => e.uid === b.queen) || b;
      const hit = this.defenders().filter((h) => !this.hasPositions(b) || !this.hasPositions(h) || Math.hypot(h.x - b.x, h.y - b.y - A.downPx) <= A.radius);
      events.push({ type: 'armLand', unit: b, targets: hit });
      for (const h of hit) {
        const r = this.strike(u, h, events, { multiplier: A.damageMultiplier, damageType: 'melee', ability: true, capPercent: A.capPercent, moveName: 'Tentacle Slam' });
        if (!r.dodged && h.alive) for (const s of A.apply || []) this.applyStatus(h, s, u, 'tentacle_slam', events);
      }
    }
    if (b.alive && b.armMs >= slamAt + A.slamMs) this.killUnit(b, events); // it sinks away again
  },

  // ---- WHIRLPOOL
  openPool(u, P, events) {
    const L = this.rules.movement.layout, h = this.heroes.filter((x) => x.alive && this.hasPositions(x));
    const mid = (k) => h.reduce((n, x) => n + x[k], 0) / h.length;
    u.pool = { spec: P, warn: P.warnMs, left: P.ms, tick: P.tickMs, x: h.length ? Math.min(L.width - 90, Math.max(90, mid('x'))) : L.width / 2, y: Math.min(P.lowestY, h.length ? mid('y') : L.heroY) };
    events.push({ type: 'poolWarn', unit: u, pool: u.pool });
  },

  tickPool(u, dt, events) {
    const p = u.pool;
    if (!p) return;
    if (p.warn > 0) { p.warn -= dt; return; }
    const S = p.spec, all = this.defenders().filter((h) => this.hasPositions(h)), far = (h) => Math.hypot(h.x - p.x, h.y - p.y);
    for (const h of all) {
      const d = far(h);
      if (d > S.reachPx || d < 14) continue;
      const step = Math.min((S.pullPxPerSec * dt) / 1000, d);
      h.x += ((p.x - h.x) / d) * step;
      h.y += ((p.y - h.y) / d) * step;
    }
    if ((p.tick -= dt) <= 0) {
      p.tick += S.tickMs;
      for (const h of all) if (h.alive && far(h) <= S.hurtPx) this.percentHit(u, h, S.percentMaxHp, events);
    }
    if ((p.left -= dt) <= 0) u.pool = null;
  },

  // ---- SEA LANCES: they fall on their heroes after `flyMs`.
  throwLances(u, targets, S, events) {
    for (const t of targets) {
      events.push({ type: 'seaLance', unit: u, target: t, ms: S.flyMs });
      this.later(S.flyMs, (ev) => {
        if (!u.alive || !t.alive) return;
        const r = this.strike(u, t, ev, { multiplier: S.damageMultiplier, damageType: 'ice', ability: true, capPercent: S.capPercent, moveName: 'Sea Lances' });
        if (!r.dodged && t.alive) for (const s of S.apply || []) this.applyStatus(t, s, u, 'sea_lances', ev);
      });
    }
  },

  // She falls: the portals, her arms and every creature go with her.
  tideDeath(u, events) {
    events.push({ type: 'portalsDown', unit: u, over: true });
    this.queenMark = null;
    u.pool = null;
    u.armWarns = [];
    for (const b of [...this.enemies]) if (b.alive && b !== u) { b.xpless = true; this.killUnit(b, events); }
  },
};
