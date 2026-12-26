// What one run gives towards the ACHIEVEMENTS, from smart bot runs: totals per run (with how many runs a goal takes) and
// how often the "in one run" goals happen. Usage: node scripts/dev/achievement-pace.mjs [runsPerSquad=1] (every core works)
import os from 'node:os';
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playRun, allSquads, seeded } from '../tests/smartbot.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { newRunStats, countEvents } from '../../src/systems/runStats.js';

const items = JSON.parse(fs.readFileSync(new URL('../../src/data/items.json', import.meta.url)));
const rarity = (id) => ((items.items || items)[id] || (Array.isArray(items) ? items.find((x) => x.id === id) : null) || {}).rarity;
if (!isMainThread) {
  const update = BattleState.prototype.update;
  let run;
  BattleState.prototype.update = function (...a) {
    const events = update.apply(this, a) || [];
    if (!run.rs) run.rs = newRunStats(this.heroes);
    run.heroes = this.heroes;
    if (!this.heroes.every((h) => run.rs.heroes[h.uid])) throw new Error('hero ids changed inside a run');
    countEvents(run.rs, events, { floor: 1, floorMs: this.floorMs });
    for (const e of events) if (e.type === 'death' && !e.vanish && e.unit && e.unit.side === 'enemy') {
      run.beaten[e.unit.def.id] = (run.beaten[e.unit.def.id] || 0) + 1;
      if (e.unit.def.boss && this.heroes.filter((h) => h.hp > 0).length === 1) run.lastStand = 1;
    }
    return events;
  };
  parentPort.postMessage(workerData.map(([squad, seed]) => {
    run = { beaten: {}, lastStand: 0 };
    const r = playRun(squad, { rng: seeded(seed), maxFloor: 200 }), hs = Object.values(run.rs.heroes), top = (k) => Math.max(...hs.map((h) => h[k])), bags = run.heroes.map((h) => h.items || []);
    const all = bags.flat(), kinds = [...new Set(all)];
    return { floor: r.floor, beaten: run.beaten, lastStand: run.lastStand, damage: top('damage'), healing: top('healing'), taken: top('taken'), heroKills: top('kills'), kills: Object.values(run.beaten).reduce((a, b) => a + b, 0),
      bosses: run.rs.bosses.length, fastest: Math.min(...run.rs.bosses.map((b) => b.ms), 1e9), kinds: kinds.length, items: all.length, copies: Math.max(0, ...kinds.map((k) => all.filter((x) => x === k).length)), legends: kinds.filter((k) => rarity(k) === 'legendary').length };
  }));
} else {
  const N = Number(process.argv[2] || 1), jobs = allSquads().flatMap((s, i) => Array.from({ length: N }, (_, n) => [s, 900 + i * 97 + n * 7919])), C = os.cpus().length;
  const res = (await Promise.all(Array.from({ length: C }, (_, c) => new Promise((ok, bad) => { const w = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % C === c) }); w.on('message', ok); w.on('error', bad); })))).flat();
  const q = (k, p) => res.map((r) => r[k]).sort((a, b) => a - b)[Math.min(res.length - 1, Math.floor(res.length * p))];
  console.log(res.length + ' runs. In one run: middle / best 25% / best 10% / best 2%');
  for (const k of ['floor', 'damage', 'healing', 'taken', 'heroKills', 'kills', 'bosses', 'kinds', 'items', 'copies', 'legends']) console.log(`  ${k}: ${[0.5, 0.75, 0.9, 0.98].map((p) => Math.round(q(k, p))).join(' / ')}`);
  console.log('  fastest boss (s): ' + [0.02, 0.1, 0.25, 0.5].map((p) => Math.round(q('fastest', p) / 1000)).join(' / '), ' last stand: ' + res.filter((r) => r.lastStand).length);
  const sum = {}; for (const r of res) for (const [k, n] of Object.entries(r.beaten)) sum[k] = (sum[k] || 0) + n;
  console.log('beaten per run: ' + Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${(n / res.length).toFixed(1)}`).join(', '));
}
