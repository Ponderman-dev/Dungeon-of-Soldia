// How much one run gives towards the QUESTS (docs/systems/quests.md): kills per hero, floors, bosses, elites, from smart
// bot runs. Usage: node scripts/dev/quest-pace.mjs [runsPerSquad=1] (every core works; about a minute)
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playRun, allSquads, seeded } from '../tests/smartbot.mjs';
import BattleState from '../../src/systems/BattleState.js';

if (!isMainThread) {
  const update = BattleState.prototype.update;
  let run;
  BattleState.prototype.update = function (...a) {
    const events = update.apply(this, a) || [];
    for (const e of events) {
      if (e.type !== 'death' || e.vanish || !e.unit || e.unit.side !== 'enemy') continue;
      run.total += 1; if (e.unit.elite) run.elites += 1;
      const k = e.killer, uid = k && (k.minion ? k.holderUid : k.uid), h = this.heroes.find((x) => x.uid === uid);
      if (h) run.kills[h.def.id] = (run.kills[h.def.id] || 0) + 1;
    }
    return events;
  };
  parentPort.postMessage(workerData.map(([squad, seed]) => {
    run = { total: 0, elites: 0, kills: {} };
    const r = playRun(squad, { rng: seeded(seed), maxFloor: 120 });
    return { squad, floor: r.floor, bosses: Object.values(r.bosses).filter(Boolean).length, ...run };
  }));
} else {
  const N = Number(process.argv[2] || 1), jobs = allSquads().flatMap((s, i) => Array.from({ length: N }, (_, n) => [s, 500 + i * 97 + n * 7919])), C = os.cpus().length, t0 = Date.now();
  const res = (await Promise.all(Array.from({ length: C }, (_, c) => new Promise((ok, bad) => { const w = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % C === c) }); w.on('message', ok); w.on('error', bad); })))).flat();
  const avg = (l) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1), med = (l) => l.slice().sort((a, b) => a - b)[Math.floor(l.length / 2)];
  console.log(`${res.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s. Per run, average (median):`);
  for (const [name, f] of [['floors cleared', (r) => r.floor - 1], ['kills', (r) => r.total], ['bosses', (r) => r.bosses], ['elites', (r) => r.elites]]) console.log(`  ${name}: ${avg(res.map(f))} (${med(res.map(f))})`);
  console.log('kills with one hero:', [...new Set(res.flatMap((r) => r.squad))].map((id) => { const l = res.filter((r) => r.squad.includes(id)).map((r) => r.kills[id] || 0); return `${id} ${avg(l)} (${med(l)})`; }).join(', '));
}
