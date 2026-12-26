// BOSS VERSIONS: the SAME ready squads fight several versions of one boss, so a number change can be judged fairly (random
// squads alone swing 10-20% between runs). Changes nothing in the data files. 4 processes at once, about a minute.
// Usage: node scripts/dev/boss-versions.mjs <floor> <squadsPerProcess=7> "<version>" "<version>" ...
//   version = "now", or path=value pairs in enemies.json: "ignatius.stats.health=5000,ignatius.heat.perSec=8"
//   e.g. node scripts/dev/boss-versions.mjs 120 7 now "ignatius.stats.health=5000"
// Also prints the boss's moves per fight. Keep a floor-100+ run at 7-9 squads x 3-4 versions to stay near a minute.
import { spawn } from 'node:child_process';
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems, canReceive } from '../../src/systems/items.js';
import { rollChoices } from '../../src/systems/rewards.js';
import { enemiesForFloor } from '../../src/systems/dungeon.js';
import { maybeAddBook, rollBookPages, pageFit } from '../../src/systems/books.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const all = r('heroes.json'), enemyDefs = r('enemies.json'), rules = r('combat.json'), damageTypes = r('damageTypes.json'), leveling = r('leveling.json'), dungeon = r('dungeons.json').A;
const itemDefs = loadItems(r('items.json')), skillDefs = r('skills.json'), rw = r('rewards.json'), minionDefs = r('minions.json'), statusDefs = r('statuses.json'), bookData = r('skillBooks.json');
const [floorArg, countArg, ...VERSIONS] = process.argv.slice(2), N = 1, bossFloors = [Number(floorArg)];
if (!floorArg || !VERSIONS.length) { console.log('usage: node scripts/dev/boss-versions.mjs <floor> <squadsPerProcess> "now" "<id>.path=value,..."'); process.exit(1); }
if (!process.env.BV_CHILD) { // the parent: starts 4 copies of itself and adds up their lines
  const sum = Object.fromEntries(VERSIONS.map((v) => [v, { n: 0, w: 0, s: 0, left: 0, slow: 0, moves: {} }]));
  await Promise.all([1, 2, 3, 4].map(() => new Promise((done) => {
    const c = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, BV_CHILD: '1' }, stdio: ['ignore', 'pipe', 'inherit'] }); let text = '';
    c.stdout.on('data', (d) => (text += d)); c.on('close', () => { for (const l of text.split('\n').filter((x) => x.startsWith('{'))) { const r = JSON.parse(l), q = sum[r.v]; q.n++; q.w += r.won; q.s += r.secs; q.left += r.left; q.slow += r.slow; for (const [k, x] of Object.entries(r.moves)) q.moves[k] = (q.moves[k] || 0) + x; } done(); });
  })));
  for (const [v, q] of Object.entries(sum)) console.log(`${v}\n  wins ${q.w}/${q.n} (${Math.round((100 * q.w) / q.n)}%), fight ${(q.s / q.n).toFixed(0)}s, lost fights leave the boss at ${Math.round((100 * q.left) / Math.max(1, q.n - q.w))}%, over 5 min ${q.slow}; moves per fight: ${Object.entries(q.moves).map(([k, x]) => k + ' ' + (x / q.n).toFixed(1)).join(', ')}`);
  process.exit(0);
}
const plain = JSON.stringify(enemyDefs);
function setVersion(v) { // back to the data as it is, then this version's changes
  const fresh = JSON.parse(plain); for (const id of Object.keys(enemyDefs)) enemyDefs[id] = fresh[id];
  if (v === 'now') return;
  for (const part of v.split(',')) { const [p, val] = part.split('='), keys = p.trim().split('.'), last = keys.pop(); let o = enemyDefs; for (const k of keys) { o = o[k]; if (!o) throw new Error('no such path: ' + p); } o[last] = JSON.parse(val); }
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const ids = all.map((h) => h.id), squads = [];
for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) for (let c = b + 1; c < ids.length; c++) squads.push([ids[a], ids[b], ids[c]]);
function useBook(s, book) {
  const page = pick(rollBookPages(bookData, book)), spots = [];
  for (const h of s.heroes) h.skills.forEach((_, i) => { const fit = pageFit(h, i, page, rules.books); if (fit === 'ok' || fit === 'replace' || fit === 'swap') spots.push([h, i, fit]); });
  if (!spots.length) return;
  const [h, i, fit] = pick(spots);
  const mods = (h.skills[i].pages || []).filter((p) => p.kind === 'modifier');
  s.addPage(h.uid, i, page, fit === 'replace' ? Math.floor(Math.random() * mods.length) : null);
}
let moves = {};
function fight(s, floor, protect) {
  s.spawnEnemies(enemiesForFloor(dungeon, floor), floor); s.placeLines(); s.startFloor();
  let t = 0;
  while (!s.allEnemiesDead() && !s.allHeroesDead() && t < 300000) {
    for (const e of s.update(50)) if (e.type === 'bossAbility') moves[e.ability.id] = (moves[e.ability.id] || 0) + 1;
    t += 50;
    if (protect) for (const h of s.heroes) h.hp = Math.max(h.hp, h.maxHp * 0.5);
    const obj = !s.focusUnit && s.enemies.find((e) => e.alive && e.def.object && !s.untargetable(e));
    if (obj) s.setFocus(obj.uid);
    for (const h of s.heroes) for (let i = 0; i < h.skills.length; i++) s.castSkill(h.uid, i);
  }
  return t;
}
squads.sort(() => Math.random() - 0.5).splice(Number(countArg) || 7);
for (const sq of squads) for (let n = 0; n < N; n++) {
  const s = new BattleState({ heroDefs: sq.map((id) => all.find((h) => h.id === id)), enemyDefs, itemDefs, skillDefs, minionDefs, statusDefs, rules, damageTypes, leveling });
  for (let floor = 1; floor <= Math.max(...bossFloors); floor++) {
    const isTest = bossFloors.includes(floor);
    let t;
    if (isTest) {
      // the same ready squad fights every version, twice, always healthy
      for (let k = 0; k < 2; k++) for (const v of VERSIONS) {
        setVersion(v); for (const [id, d] of Object.entries(enemyDefs)) if (!id.startsWith('_')) s.enemyDefs[id] = { id, ...d }; // (the state keeps its own copy)
        s.clearStatuses(); for (const h of s.heroes) h.alive = true; s.refreshStats(); for (const h of s.heroes) h.hp = h.maxHp;
        moves = {}; t = fight(s, floor, false);
        const won = !s.allHeroesDead() && s.allEnemiesDead(), b = s.enemies.find((e) => e.def.boss);
        console.log(JSON.stringify({ v, won: won ? 1 : 0, secs: t / 1000, left: won || !b ? 0 : b.hp / b.maxHp, slow: t >= 300000 ? 1 : 0, moves }));
        s.endFloor();
      }
      break;
    } else {
      fight(s, floor, true);
      // A big hit can still kill a protected hero inside one step: bring him back, or the squad reached the next
      // boss already dead (bug: Rask/Morthul 'won' in 0.8s against squads that were dead before the fight).
      if (s.heroes.some((h) => !h.alive)) { for (const h of s.heroes) if (!h.alive) { h.alive = true; h.hp = h.maxHp; } s.refreshStats(); }
    }
    s.endFloor(); s.winHeal(rules.winHealPercent); s.clearStatuses();
    const bossFloor = !!dungeon.bosses[floor];
    let choices = rollChoices({ itemDefs, rules: rw, floor, count: rw.choices, heroes: s.heroes, potionChance: bossFloor ? 0 : rw.potionChance, rarities: bossFloor ? rw.bossRarities : null });
    if (!bossFloor) choices = maybeAddBook(choices, bookData, s.heroes, bookData.bookChancePerScreen);
    if (dungeon.bosses[floor]) useBook(s, 'golden');
    if (choices.length) {
      const item = pick(choices);
      if (item.kind === 'potion') s.healHeroes(item.healPercent);
      else if (item.kind === 'book') useBook(s, item.book);
      else { const tg = s.heroes.filter((h) => h.alive && canReceive(h, item)); if (tg.length) s.giveItem(pick(tg).uid, item.id); }
    }
  }
}
