// BOSS vs REAL SQUADS: the smart player (scripts/tests/smartbot.mjs) plays whole runs up to a boss floor; the squads that
// get there are kept in a file, then the SAME squads fight every version of the boss. (boss-versions.mjs uses squads with
// RANDOM items, which are far weaker: it said 23% wins where real squads killed the old Ignatius in 4 seconds.)
// 1. node scripts/dev/boss-real.mjs collect <floor> <runs> <squads.json>       some minutes, once
// 2. node scripts/dev/boss-real.mjs fight <squads.json> <times> now "ignatius.stats.health=9000,..." ...
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playRun, allSquads, seeded, fight, DATA } from '../tests/smartbot.mjs';
import { enemiesForFloor } from '../../src/systems/dungeon.js';
import { dressSquad } from '../../src/systems/resurrection.js';
import BattleState from '../../src/systems/BattleState.js';

const cores = Math.max(1, os.cpus().length);
const spread = (data, jobs) => Promise.all(Array.from({ length: cores }, (_, c) => new Promise((ok, bad) => {
  const w = new Worker(new URL(import.meta.url), { workerData: { ...data, jobs: jobs.filter((_, j) => j % cores === c) } });
  w.on('message', ok); w.on('error', bad);
}))).then((r) => r.flat());

function versionDefs(v) {
  const defs = structuredClone(DATA.enemyDefs);
  if (v !== 'now') for (const part of v.split(',')) {
    const i = part.indexOf('='), keys = part.slice(0, i).trim().split('.'), last = keys.pop();
    let o = defs; for (const k of keys) { o = o[k]; if (!o) throw new Error('no such path: ' + part); }
    o[last] = JSON.parse(part.slice(i + 1));
  }
  return defs;
}

if (!isMainThread) {
  const { mode, floor, jobs } = workerData;
  if (mode === 'collect') parentPort.postMessage(jobs.flatMap(([squad, seed]) => {
    const out = playRun(squad, { rng: seeded(seed), maxFloor: floor - 1, keepState: true });
    if (out.deaths.length) return [];
    return [{ floor, seed, heroes: out.state.heroes.map((h) => ({ id: h.def.id, alive: h.alive, level: h.level, items: h.items, pages: h.skills.map((k) => k.pages || []) })) }];
  }));
  else parentPort.postMessage(jobs.map(([sq, v, seed]) => {
    const defs = versionDefs(v), rng = seeded(seed);
    const s = new BattleState({ heroDefs: sq.heroes.map((h) => DATA.heroes.find((d) => d.id === h.id)), enemyDefs: defs, itemDefs: DATA.itemDefs, skillDefs: DATA.skillDefs, minionDefs: DATA.minionDefs, statusDefs: DATA.statusDefs, rules: DATA.rules, damageTypes: DATA.damageTypes, leveling: DATA.leveling, rng });
    dressSquad(s, sq.heroes);
    s.heroes.forEach((h, i) => { h.hp = h.maxHp; if (!sq.heroes[i].alive) { h.alive = false; h.hp = 0; } });
    s.refreshStats();
    s.spawnEnemies(enemiesForFloor(DATA.dungeon, sq.floor), sq.floor);
    const count = {}, up = s.update.bind(s), marks = {}; let t = 0;
    const b = s.enemies.find((e) => e.def.boss);
    s.update = (dt) => { const ev = up(dt); t += dt; for (const e of ev) { const k = e.type === 'bossAbility' ? e.ability.id : ['slagBoom', 'armorMelt', 'swallow'].includes(e.type) ? e.type : e.type === 'spitOut' ? 'out:' + e.how : null; if (k) count[k] = (count[k] || 0) + 1; } if (b.stage && !marks[b.stage]) marks[b.stage] = t / 1000; return ev; };
    const res = fight(s, null, sq.floor);
    return { v, won: res.won, secs: res.ms / 1000, left: b.hp / b.maxHp, count, marks, alive: s.heroes.filter((h) => h.alive).length };
  }));
} else {
  const [mode, a, b, ...rest] = process.argv.slice(2);
  if (mode === 'collect') {
    const squads = allSquads(), jobs = Array.from({ length: Number(b) }, (_, i) => [squads[(i * 37) % squads.length], 5000 + i * 101]);
    const got = await spread({ mode, floor: Number(a) }, jobs);
    fs.writeFileSync(rest[0], JSON.stringify(got));
    console.log(`${got.length} of ${b} runs reached floor ${a}`);
  } else {
    const squads = JSON.parse(fs.readFileSync(a)), versions = rest.length ? rest : ['now'];
    const res = await spread({ mode }, squads.flatMap((sq, i) => Array.from({ length: Number(b) }, (_, n) => versions.map((v) => [sq, v, 77 + i * 13 + n * 1009])).flat()));
    for (const v of versions) {
      const r = res.filter((x) => x.v === v), won = r.filter((x) => x.won), lost = r.filter((x) => !x.won), mean = (l, f) => (l.length ? l.reduce((n, x) => n + f(x), 0) / l.length : 0);
      const secs = r.map((x) => x.secs).sort((p, q) => p - q), keys = [...new Set(r.flatMap((x) => Object.keys(x.count)))];
      console.log(`${v}\n  wins ${won.length}/${r.length} (${Math.round((100 * won.length) / r.length)}%), won in ${mean(won, (x) => x.secs).toFixed(0)}s with ${mean(won, (x) => x.alive).toFixed(1)} alive, lost after ${mean(lost, (x) => x.secs).toFixed(0)}s at ${Math.round(100 * mean(lost, (x) => x.left))}% left; secs p10 ${secs[Math.floor(secs.length * 0.1)]} median ${secs[secs.length >> 1]} p90 ${secs[Math.floor(secs.length * 0.9)]}`);
      console.log('  stage reached at: ' + [1, 2, 3].map((k) => { const m = r.filter((x) => x.marks[k]); return `${k}: ${mean(m, (x) => x.marks[k]).toFixed(0)}s (${m.length})`; }).join('  ') + '; per fight: ' + keys.map((k) => `${k} ${mean(r, (x) => x.count[k] || 0).toFixed(1)}`).join(', '));
    }
  }
}
