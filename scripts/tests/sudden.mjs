// SUDDEN DEATHS: how heroes die in smart-player runs, and what a rules variant does to it (session 2026-12-28, user:
// 'mostly we got one shot kills'). A fall is SUDDEN when the hero went from 70%+ health to dead within 2 seconds.
// Prints depth, boss wins and, per floor band: enemies per floor, fight length, how many first falls were sudden and
// what did it (attackers, biggest hit, basic / ability / damage over time, elites, main killers).
// Usage: node scripts/tests/sudden.mjs <runsPerSquad> <maxFloor> '<variant json>' ['<variant json>' ...]
//   '{"name":"TODAY"}' = the game as it is. Every variant plays the SAME squads and dice (env EVERY=n: every nth squad).
//   Variant keys (nothing is written to the data files):
//     set {"floorScaling.attackPerStep":0.45}  any combat.json value, by path        dir {...}  the floor director (dungeons.json)
//     enemy {"blinkimp.abilities.0.firstMs":5000}  any enemies.json value            hg / hgp   hero growthFlat / growthPercent, added per level
//     ed, edMax, edCap  enemy defense + resist per 3 floors, its most, never above edCap in total
//     snowAtk           floors 80+: attack % per floor (health keeps floorScaling.snowballPercentPerFloor)
//     late {from, per}  threat budget per floor from floor "from" (0.04 before it): more enemies later
//     hitCapNormalOnly  the hit limit does not count for hits by elites and bosses
//     hitCap, hitSoft   TRIAL RULE: one hit takes at most hitCap% of a hero's max health (hitSoft = share of the rest that still lands)
//     guard {window, lose, cut, ms, cd}  TRIAL RULE: after losing lose% of max health within window ms, hits are cut by cut% for ms (then cd ms rest)
//     saveEvery n       the death save comes back every n floors        desync  ranged enemies do not all fire their first shot together
// Note: with hitCap the 'biggest hit' column shows the hit BEFORE the cap. 240 runs take about 4 minutes.
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import BS from '../../src/systems/BattleState.js';
import { playRun, allSquads, seeded, DATA } from './smartbot.mjs';
const setPath = (o, path, val) => { const k = path.split('.'); const last = k.pop(); for (const p of k) o = o[p]; o[last] = val; };
const BANDS = [[1, 20], [21, 40], [41, 60], [61, 80], [81, 100], [101, 160]];
const WIN = 2000;

if (!isMainThread) {
  const { jobs, v, maxFloor } = workerData;
  const rules = JSON.parse(JSON.stringify(DATA.rules));
  for (const [p, x] of Object.entries(v.set || {})) setPath(rules, p, x);
  for (const [p, x] of Object.entries(v.dir || {})) setPath(DATA.dungeon.director, p, x);
  for (const [p, x] of Object.entries(v.enemy || {})) setPath(DATA.enemyDefs, p, x);
  for (const h of DATA.heroes) {
    if (v.hg) { const g = { ...(h.growthFlat || {}) }; for (const [k, n] of Object.entries(v.hg)) g[k] = (g[k] || 0) + n; h.growthFlat = g; }
    if (v.hgp) { const g = { ...(h.growthPercent || {}) }; for (const [k, n] of Object.entries(v.hgp)) g[k] = (g[k] || 0) + n; h.growthPercent = g; }
  }
  const P = BS.prototype;
  // enemy defense / resist growth, softer attack snowball
  const mk = P.makeUnit;
  P.makeUnit = function (d, side, f) {
    const u = mk.call(this, d, side, f);
    if (side !== 'enemy' || d.noFloorScaling) return u;
    if (v.ed && !d.object) for (const k of ['defense', 'resist']) { const n = Math.max(0, Math.min(v.edMax, Math.floor((f - 1) / 3) * v.ed, (v.edCap ?? 999) - u.stats[k])); u.stats[k] += n; u.baseStats[k] += n; }
    const fs = this.rules.floorScaling, deep = Math.max(0, f - fs.snowballFromFloor);
    if (v.snowAtk !== undefined && deep) {
      const t = d.tier && this.rules.enemyTiers && this.rules.enemyTiers[d.tier], g = t && f >= t.fromFloor ? t.growthShare ?? 1 : 1;
      u.stats.attack = u.baseStats.attack = Math.max(1, Math.round(u.stats.attack * Math.pow((1 + (v.snowAtk * g) / 100) / (1 + (fs.snowballPercentPerFloor * g) / 100), deep)));
    }
    return u;
  };
  // experimental hero protections
  const st = P.strike;
  P.strike = function (a, ...r) { const old = this._by; this._by = a; try { return st.call(this, a, ...r); } finally { this._by = old; } }; // who is hitting (for hitCapNormalOnly)
  const dd = P.dealDamage;
  P.dealDamage = function (t, amount, events) {
    if (t.side === 'hero' && !t.minion && amount > 0) {
      if (v.hitCap && !(v.hitCapNormalOnly && this._by && (this._by.elite || (this._by.def && this._by.def.boss)))) { const cap = Math.ceil((t.maxHp * v.hitCap) / 100); if (amount > cap) amount = Math.ceil(cap + (amount - cap) * (v.hitSoft || 0)); }
      if (v.guard) { // burst guard: after losing `lose`% of max health within `window` ms, hits are cut by `cut`% for `ms`
        const G = v.guard, now = this._t || 0;
        if ((t._guardUntil || 0) > now) amount = Math.ceil(amount * (1 - G.cut / 100));
        const before = t.hp, r = dd.call(this, t, amount, events);
        (t._lost ||= []).push([now, before - t.hp]);
        t._lost = t._lost.filter((x) => now - x[0] <= G.window);
        if ((t._guardUntil || 0) <= now && (t._guardReady || 0) <= now && t._lost.reduce((a, x) => a + x[1], 0) >= (t.maxHp * G.lose) / 100) { t._guardUntil = now + G.ms; t._guardReady = now + G.ms + (G.cd || 0); guards++; }
        return r;
      }
    }
    return dd.call(this, t, amount, events);
  };
  let floor = 1, hist = new Map(), dmg = new Map(), deaths = [], fallen = 0, guards = 0;
  const snap = {}, cnt = {};
  const sp = P.spawnEnemies;
  P.spawnEnemies = function (ids, f, ...r) {
    floor = f; hist = new Map(); dmg = new Map(); fallen = 0;
    if (v.saveEvery && f % v.saveEvery === 1) for (const h of this.heroes) h.deathSaveUsed = false;
    if (v.late) { const B = DATA.dungeon.director.budget, n = f + 1; B.perFloor = (0.04 * Math.max(0, Math.min(n, v.late.from) - B.startFloor) + v.late.per * Math.max(0, n - v.late.from)) / Math.max(1, n - B.startFloor); }
    if (ids.length && !DATA.dungeon.bosses[f]) (cnt[f] ||= []).push(ids.length);
    if (f % 20 === 0) for (const h of this.heroes) if (h.alive) (snap[f] ||= []).push([h.level, h.stats.defense, h.stats.resist, h.stats.attackEfficiency, h.maxHp]);
    const out = sp.call(this, ids, f, ...r);
    if (v.desync) for (const e of this.enemies) e.timer = -this.rng() * this.interval(e); // enemies don't all start their first attack together
    return out;
  };
  const up = P.update;
  P.update = function (dt) {
    this._t = (this._t || 0) + dt;
    const now = this._t;
    const pre = new Map(this.heroes.filter((h) => h.alive).map((h) => [h, h.hp / h.maxHp]));
    const ev = up.call(this, dt);
    for (const e of ev) {
      let h, amt, rec;
      if (e.type === 'attack' && e.target && e.target.side === 'hero' && !e.target.minion && e.result && !e.result.dodged) {
        h = e.target; amt = (e.result.amount || 0) - (e.result.absorbed || 0);
        const a = e.attacker || {}, type = e.damageType || a.damageType;
        rec = { by: a.uid, id: a.def ? a.def.id || a.def.name || a.name || 'burst' : '?', kind: e.basic ? 'basic' : 'ability', elite: !!a.elite, boss: !!(a.def && a.def.boss), phys: this.damageTypes[type] ? this.damageTypes[type].category === 'physical' : true };
      } else if (e.type === 'dot' && e.unit && e.unit.side === 'hero' && !e.unit.minion) {
        h = e.unit; amt = e.amount || 0;
        rec = { by: 'dot', id: 'dot:' + e.status, kind: 'dot', elite: false, boss: false, phys: this.damageTypes[e.damageType] ? this.damageTypes[e.damageType].category === 'physical' : false };
      }
      if (h && amt > 0) { rec.t = now; rec.amt = amt / h.maxHp; (dmg.get(h) || dmg.set(h, []).get(h)).push(rec); }
    }
    for (const [h, p] of pre) {
      const a = hist.get(h) || hist.set(h, []).get(h);
      a.push(p); if (a.length > WIN / 50 + 1) a.shift();
      if (h.alive) continue;
      fallen++;
      const w = (dmg.get(h) || []).filter((x) => now - x.t <= WIN), tot = w.reduce((s, x) => s + x.amt, 0) || 1;
      const share = (f) => w.filter(f).reduce((s, x) => s + x.amt, 0) / tot;
      const by = {}; for (const x of w) by[x.id] = (by[x.id] || 0) + x.amt;
      deaths.push({ f: floor, h: h.def.id, order: fallen, from2: a[0], from1: a[Math.max(0, a.length - 21)], from0: p,
        attackers: new Set(w.map((x) => x.by)).size, top: Math.max(0, ...w.map((x) => x.amt)), basic: share((x) => x.kind === 'basic'), ability: share((x) => x.kind === 'ability'), dot: share((x) => x.kind === 'dot'),
        elite: share((x) => x.elite), boss: share((x) => x.boss), phys: share((x) => x.phys), foes: this.enemies.filter((e) => e.alive && !e.def.object).length,
        def: h.stats.defense, res: h.stats.resist, lvl: h.level, main: Object.entries(by).sort((x, y) => y[1] - x[1])[0]?.[0], bossFloor: !!DATA.dungeon.bosses[floor], ms: this.floorMs });
    }
    return ev;
  };
  const res = jobs.map(([q, s]) => { const r = playRun(q, { rng: seeded(s), rules, maxFloor }); return { floor: r.floor, dead: r.deaths.length > 0, bosses: r.bosses, ms: r.fightMs }; });
  parentPort.postMessage({ res, deaths, snap, cnt, guards });
} else {
  const N = +process.argv[2], maxFloor = +process.argv[3];
  let jobs = []; allSquads().forEach((q, i) => { for (let n = 0; n < N; n++) jobs.push([q, 1000 + i * 97 + n * 7919]); });
  if (process.env.EVERY) jobs = jobs.filter((_, i) => i % process.env.EVERY === 0);
  const P = (n, t) => (t ? Math.round((100 * n) / t) + '%' : '-'), avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  for (const s of process.argv.slice(4)) {
    const v = JSON.parse(s), T0 = Date.now();
    const o = await Promise.all([0, 1, 2, 3].map((c) => new Promise((ok, bad) => { const w = new Worker(new URL(import.meta.url), { workerData: { v, maxFloor, jobs: jobs.filter((_, j) => j % 4 === c) } }); w.on('message', ok); w.on('error', bad); })));
    const res = o.flatMap((x) => x.res), d = o.flatMap((x) => x.deaths), fl = res.map((x) => x.floor).sort((a, b) => a - b);
    console.log(`\n== ${v.name || s}  (${res.length} runs to floor ${maxFloor}, ${Math.round((Date.now() - T0) / 1000)}s)`);
    console.log(`depth p25/median/p75 ${[0.25, 0.5, 0.75].map((q) => fl[Math.floor(q * fl.length)]).join('/')}  past floor 20/40/50/60/80/100/120: ${[20, 40, 50, 60, 80, 100, 120].map((f) => P(res.filter((x) => x.floor > f).length, res.length)).join(' ')}`);
    console.log('bosses ' + Object.keys(DATA.dungeon.bosses).filter((f) => f <= maxFloor).map((f) => { const r = res.filter((x) => f in x.bosses); return `${f}: ${P(r.filter((x) => x.bosses[f]).length, r.length)} of ${r.length}`; }).join('  '));
    console.log('hero level/def/res/speed/hp at ' + [20, 40, 60, 80, 100, 120].map((f) => { const a = o.flatMap((x) => x.snap[f] || []); return a.length ? `${f}: ${[0, 1, 2, 3, 4].map((i) => Math.round(avg(a.map((r) => r[i])))).join('/')}` : ''; }).join('  ') + (v.guard ? `  guard used ${o.reduce((a, x) => a + x.guards, 0)}` : ''));
    console.log('band      enemies fight-s | hero deaths | SUDDEN (70%+ to dead in 2s) all / FIRST to fall | first-fall sudden: attackers, biggest hit, basic/ability/dot, elite, boss, physical, foes alive | main killers');
    for (const [a, b] of BANDS) {
      if (a > maxFloor) continue;
      const x = d.filter((e) => e.f >= a && e.f <= b), first = x.filter((e) => e.order === 1), sf = first.filter((e) => e.from2 >= 0.7);
      const cn = o.flatMap((w) => Object.entries(w.cnt).filter(([f]) => f >= a && f <= b).flatMap((e) => e[1]));
      const ms = res.flatMap((r) => Object.entries(r.ms).filter(([f]) => f >= a && f <= b).map((e) => e[1]));
      const kill = {}; for (const e of sf) kill[e.main] = (kill[e.main] || 0) + 1;
      console.log(`${(a + '-' + b).padEnd(9)} ${avg(cn).toFixed(1).padStart(5)} ${(avg(ms) / 1000).toFixed(1).padStart(6)} | ${String(x.length).padStart(4)} | ${P(x.filter((e) => e.from2 >= 0.7).length, x.length).padStart(4)} / ${P(sf.length, first.length).padStart(4)} of ${String(first.length).padStart(3)} (1s: ${P(first.filter((e) => e.from1 >= 0.7).length, first.length)}) | ${avg(sf.map((e) => e.attackers)).toFixed(1)}, ${Math.round(100 * avg(sf.map((e) => e.top)))}%, ${['basic', 'ability', 'dot'].map((k) => Math.round(100 * avg(sf.map((e) => e[k])))).join('/')}, ${Math.round(100 * avg(sf.map((e) => e.elite)))}%, ${Math.round(100 * avg(sf.map((e) => e.boss)))}%, ${Math.round(100 * avg(sf.map((e) => e.phys)))}%, ${avg(sf.map((e) => e.foes)).toFixed(1)} | ${Object.entries(kill).sort((p, q) => q[1] - p[1]).slice(0, 5).map(([k, n]) => k + ' ' + n).join(', ')}`);
    }
    const sfAll = d.filter((e) => e.order === 1 && e.from2 >= 0.7), hero = {}, heroAll = {};
    for (const e of d.filter((e) => e.order === 1)) heroAll[e.h] = (heroAll[e.h] || 0) + 1;
    for (const e of sfAll) hero[e.h] = (hero[e.h] || 0) + 1;
    console.log('first-fall sudden by hero (of its first falls): ' + Object.keys(heroAll).sort((p, q) => (hero[q] || 0) - (hero[p] || 0)).map((h) => `${h} ${hero[h] || 0}/${heroAll[h]}`).join(', '));
    console.log(`first-fall sudden: on boss floors ${P(sfAll.filter((e) => e.bossFloor).length, sfAll.length)}, in the first 3s of the floor ${P(sfAll.filter((e) => e.ms < 3000).length, sfAll.length)}, first 6s ${P(sfAll.filter((e) => e.ms < 6000).length, sfAll.length)}; SCORE all bands 41+: sudden first falls per 100 runs ${(100 * sfAll.filter((e) => e.f > 40).length / res.length).toFixed(0)}`);
  }
}
