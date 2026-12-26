// DEEP ENEMIES (floors 120+): few whole runs get that deep, so the saved ready squads (boss-squads.json, floors 120-160)
// fight here. (1) `kinds`: a group of ONE kind (same threat budget for each) on floors 130 / 150 / 170: how much health the
// squad loses. (2) `floors`: real director floors with and without the ocean enemies. All CPU cores, about a minute.
// Usage: node scripts/dev/deep-enemies.mjs [reps=2] [kinds|floors|both] ["id.stats.health=300,id2..." tweaks]
import os from 'os';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { directFloor } from '../../src/systems/dungeon.js';
import { fight, seeded, DATA } from '../tests/smartbot.mjs';
import { RULES } from '../art/add-enemies-ocean.mjs';
const SQUADS = JSON.parse(fs.readFileSync(new URL('./boss-squads.json', import.meta.url))).filter((s) => s.floor >= 120);
const OCEAN = Object.keys(RULES), COST = DATA.dungeon.director.costs;
const OLD = DATA.dungeon.roster.filter((e) => e.from >= 40 && e.until === undefined && !OCEAN.includes(e.id)).map((e) => e.id);

function squadState(sq, rng, enemyDefs) {
  const s = new BattleState({ heroDefs: sq.heroes.map((h) => DATA.heroes.find((d) => d.id === h.id)), enemyDefs, itemDefs: DATA.itemDefs, skillDefs: DATA.skillDefs, minionDefs: DATA.minionDefs, statusDefs: DATA.statusDefs, rules: DATA.rules, damageTypes: DATA.damageTypes, leveling: DATA.leveling, rng });
  sq.heroes.forEach((h, i) => { s.heroes[i].level = h.level; s.heroes[i].items = [...h.items]; (h.pages || []).forEach((p, j) => { if (s.heroes[i].skills[j]) s.heroes[i].skills[j].pages = p; }); });
  s.refreshStats(); for (const h of s.heroes) h.hp = h.maxHp;
  return s;
}
function play(sq, ids, floor, seed, enemyDefs) {
  const s = squadState(sq, seeded(seed), enemyDefs);
  s.spawnEnemies(ids, floor);
  let taken = 0; // health lost (heals don't hide it), in % of the squad's max health
  const max = s.heroes.reduce((n, h) => n + h.maxHp, 0), was = s.dealDamage;
  s.dealDamage = function (t, ...r) { const d = was.call(this, t, ...r); if (t.side === 'hero' && !t.minion) taken += d.lost; return d; };
  const f = fight(s, null, floor);
  return { won: f.won ? 1 : 0, ms: f.ms, taken: (100 * taken) / max, dead: s.heroes.filter((h) => !h.alive).length };
}
if (!isMainThread) {
  const { jobs, tweaks } = workerData, defs = JSON.parse(JSON.stringify(DATA.enemyDefs));
  for (const t of tweaks ? tweaks.split(',') : []) { const [p, v] = t.split('='), k = p.trim().split('.'), last = k.pop(); let o = defs; for (const x of k) o = o[x]; o[last] = JSON.parse(v); }
  const dry = { ...DATA.dungeon, roster: DATA.dungeon.roster.filter((e) => !OCEAN.includes(e.id)) };
  parentPort.postMessage(jobs.map((j) => {
    let ids = j.ids;
    if (j.key === 'with ocean' || j.key === 'without') ids = directFloor(j.key === 'without' ? dry : DATA.dungeon, j.floor, seeded(j.seed), {}, defs);
    return { key: j.key, floor: j.floor, ...play(SQUADS[j.sq], ids, j.floor, j.seed, defs) };
  }));
} else {
  const reps = Number(process.argv[2] || 2), mode = process.argv[3] || 'both', tweaks = process.argv[4] || '', jobs = [];
  SQUADS.forEach((_, sq) => { for (let n = 0; n < reps; n++) {
    if (mode !== 'floors') for (const floor of [130, 150, 170]) for (const id of [...OLD, ...OCEAN]) {
      const count = Math.round(6 / COST[DATA.enemyDefs[id].tier || 'normal']);
      jobs.push({ key: id, floor, sq, seed: 100 + n * 31 + sq * 7 + floor, ids: Array(Math.min(12, count)).fill(id) });
    }
    if (mode !== 'kinds') for (let floor = 121; floor < 200; floor += 3) if (floor % 20) for (const key of ['with ocean', 'without']) jobs.push({ key, floor, sq, seed: 900 + n * 53 + sq * 11 + floor });
  } });
  const cores = os.cpus().length, t0 = Date.now();
  const out = (await Promise.all(Array.from({ length: cores }, (_, c) => new Promise((ok, bad) => { const w = new Worker(new URL(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % cores === c), tweaks } }); w.on('message', ok); w.on('error', bad); })))).flat();
  const line = (rows) => { const m = (k) => rows.reduce((n, x) => n + x[k], 0) / rows.length; return `won ${(100 * m('won')).toFixed(0).padStart(3)}%  health lost ${m('taken').toFixed(0).padStart(4)}%  heroes dead ${m('dead').toFixed(2)}  ${(m('ms') / 1000).toFixed(1)}s  (${rows.length})`; };
  console.log(`${out.length} fights, ${((Date.now() - t0) / 1000).toFixed(0)}s ${tweaks}`);
  if (mode !== 'floors') for (const [id, rows] of [...OLD, ...OCEAN].map((id) => [id, out.filter((x) => x.key === id)]).sort((a, b) => b[1].reduce((n, x) => n + x.taken, 0) - a[1].reduce((n, x) => n + x.taken, 0))) console.log((OCEAN.includes(id) ? '* ' : '  ') + id.padEnd(16), line(rows));
  if (mode !== 'kinds') for (const [a, b] of [[121, 139], [141, 159], [161, 179], [181, 199]]) for (const key of ['without', 'with ocean']) console.log(`${a}-${b} ${key.padEnd(11)}`, line(out.filter((x) => x.key === key && x.floor >= a && x.floor <= b)));
}
