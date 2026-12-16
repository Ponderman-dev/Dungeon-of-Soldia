// Usage: node scripts/dev/focus-reach.mjs [repo path] [movementKey=value ...]
// Melee heroes told to hit the FARTHEST enemy (tap focus at 1s): how long until each one first has it in reach?
import fs from 'fs';
const R = fs.realpathSync(process.argv[2] || '.');
const { default: BattleState } = await import(R + '/src/systems/BattleState.js');
const { noPerks } = await import(R + '/scripts/tests/util.mjs');
const r = (f) => JSON.parse(fs.readFileSync(R + '/src/data/' + f));
const rules = r('combat.json');
for (const kv of process.argv.slice(3)) { const [k, v] = kv.split('='); rules.movement[k] = JSON.parse(v); }
let seed = 1; const rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const lineups = { '3 enemies': ['goblin', 'bandit', 'slime'], '4 + 2 archers': ['goblin', 'goblin', 'orcBrute', 'bandit', 'skeletonArcher', 'skeletonArcher'], '5 melee': ['goblin', 'goblin', 'orcBrute', 'bandit', 'slime'], '8 melee': ['goblin', 'goblin', 'orcBrute', 'bandit', 'goblin', 'bandit', 'slime', 'slime'] };
for (const [ln, enemyIds] of Object.entries(lineups)) for (const mode of ['focus far at 1s', 'focus far at 6s']) {
  let never = 0, n = 0, sum = 0, worst = 0;
  for (let run = 0; run < 10; run++) {
    seed = 100 + run;
    const defs = noPerks(r('heroes.json')).filter((d) => ['knight', 'berserker', 'samurai'].includes(d.id));
    const s = new BattleState({ heroDefs: defs, enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs: {}, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
    const es = s.spawnEnemies(enemyIds, 5); s.placeLines();
    const all = [...s.heroes, ...es]; const got = new Map(); let far = null; const T0 = mode.includes('6s') ? 6000 : 1000;
    for (let t = 0; t < 20000; t += 20) {
      for (const u of all) { u.hp = u.maxHp = 1e7; u.alive = true; }
      if (t === T0) { const h = s.heroes[1]; far = [...es].sort((a, b) => Math.hypot(b.x - h.x, b.y - h.y) - Math.hypot(a.x - h.x, a.y - h.y))[0]; s.setFocus(far.uid); }
      s.update(20);
      if (far) for (const h of s.heroes) if (!got.has(h) && s.inReach(h, far)) got.set(h, t - T0);
    }
    for (const h of s.heroes) { n++; if (got.has(h)) { sum += got.get(h); worst = Math.max(worst, got.get(h)); } else never++; }
  }
  console.log(`${ln.padEnd(16)} ${mode.padEnd(18)} heroes that NEVER reach it in time: ${never}/${n}   others: avg ${(sum / Math.max(1, n - never) / 1000).toFixed(1)}s worst ${(worst / 1000).toFixed(1)}s`);
}
