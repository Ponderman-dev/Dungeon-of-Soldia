// Usage: node scripts/dev/reach.mjs [repo path] [runs]   (30s fights, nobody dies; "out" = its target is out of reach)
// Per melee fighter: share of time its target is OUT of reach (after 4s), longest such spell, shoved px.
import fs from 'fs';
const R = fs.realpathSync(process.argv[2] || '.');
const { default: BattleState } = await import(R + '/src/systems/BattleState.js');
const { noPerks } = await import(R + '/scripts/tests/util.mjs');
const r = (f) => JSON.parse(fs.readFileSync(R + '/src/data/' + f));
const rules = r('combat.json');
let seed = 1; const rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const squads = { '3 melee': ['knight', 'berserker', 'samurai'], 'mixed': ['knight', 'archer', 'mage'], '1 melee+2r': ['berserker','archer','mage'] };
const lineups = { '3': ['goblin', 'bandit', 'slime'], '5 melee': ['goblin','goblin','orcBrute','bandit','slime'], '6 w/arch': ['goblin', 'goblin', 'orcBrute', 'bandit', 'skeletonArcher', 'skeletonArcher'], '8 melee': ['goblin', 'goblin', 'orcBrute', 'bandit', 'goblin', 'bandit', 'slime', 'slime'], '12 crowd': Array(12).fill('risen_skeleton') };
const RUNS = +process.argv[3] || 8, MS = 30000, STEP = 20, DUMP = process.argv[4];
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('fight', 24) + pad('hero out%', 11) + pad('hero worst s', 14) + pad('enemy out%', 12) + pad('enemy worst s', 15) + pad('never reach', 12) + pad('shoved', 8)+ 'h/e swings');
for (const [sq, ids] of Object.entries(squads)) for (const [ln, enemyIds] of Object.entries(lineups)) {
  const acc = { hero: { out: 0, tot: 0, worst: 0 }, enemy: { out: 0, tot: 0, worst: 0 } }; let never = 0, shoved = 0, n = 0, ha=0, ea=0, hn=0, en=0;
  for (let run = 0; run < RUNS; run++) {
    seed = 100 + run;
    const defs = noPerks(r('heroes.json')).filter((d) => ids.includes(d.id));
    const s = new BattleState({ heroDefs: defs, enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs: {}, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules, damageTypes: r('damageTypes.json'), leveling: r('leveling.json'), rng });
    const es = s.spawnEnemies(enemyIds, 5);
    s.placeLines();
    const all = [...s.heroes, ...es], spell = new Map(), last = new Map(), reached = new Set();
    for (let t = 0; t < MS; t += STEP) {
      for (const u of all) { u.hp = u.maxHp = 1e7; u.alive = true; }
      for (const e of s.update(STEP)) if (e.type === 'attackStart') { if (e.attacker.side === 'hero') ha++; else ea++; }
      for (const u of all) {
        const p = last.get(u); if (p && !u.speed && !u.knock) shoved += Math.hypot(u.x - p.x, u.y - p.y); last.set(u, { x: u.x, y: u.y });
        if (u.damageType !== 'melee' || t < 4000) continue;
        const tg = s.pickTarget(u); const a = acc[u.side];
        const any = (u.side === 'hero' ? es : s.heroes).some((o) => s.inReach(u, o));
        const out = !(tg && s.inReach(u, tg)) && !(u.side === 'hero' && any);
        a.tot++;
        if (out) { a.out++; spell.set(u, (spell.get(u) || 0) + STEP); a.worst = Math.max(a.worst, spell.get(u)); } else { spell.set(u, 0); reached.add(u); }
      }
      if (DUMP && DUMP === `${sq}|${ln}|${run}` && t % 2000 === 0 && t >= 4000) {
        console.log('t', t); for (const u of all) { const tg = s.pickTarget(u); console.log(' ', pad(u.def.id + '#' + u.uid, 22), u.x.toFixed(0), u.y.toFixed(0), '->', tg && tg.def.id + '#' + tg.uid, u.damageType === 'melee' ? (s.inReach(u, tg) ? 'IN' : 'out') : 'r', u.wait > 0 ? 'wait' : '', u.pending ? 'swing' : ''); }
      }
    }
    for (const u of all) { n++; if (u.damageType === 'melee' && !reached.has(u)) never++; }
    hn += s.heroes.length; en += es.length;
  }
  const f = (a) => pad((100 * a.out / Math.max(1, a.tot)).toFixed(1) + '%', 11);
  console.log(pad(`${sq} vs ${ln}`, 24) + f(acc.hero) + pad((acc.hero.worst / 1000).toFixed(1), 14) + f(acc.enemy) + ' ' + pad((acc.enemy.worst / 1000).toFixed(1), 15) + pad(never, 12) + pad((shoved / n).toFixed(0), 8) + (ha/hn).toFixed(1) + ' / ' + (ea/en).toFixed(1));
}
