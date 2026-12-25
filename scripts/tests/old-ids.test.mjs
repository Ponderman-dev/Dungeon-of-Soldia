// Renamed hero ids (src/systems/oldIds.js): a save, a run code or a unit made before the rename still finds the hero.
import fs from 'fs';
import { OLD_HERO_IDS, heroId } from '../../src/systems/oldIds.js';
import { loadProgress, saveProgress, cleanProgress, isUnlocked } from '../../src/systems/progress.js';
import { packRun, readRun } from '../../src/systems/runShare.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const heroes = r('heroes.json').map((h) => h.id), unlocks = r('unlocks.json');
for (const [was, now] of Object.entries(OLD_HERO_IDS)) {
  ok(`${was} is ${now} now`, !heroes.includes(was) && heroes.includes(now) && heroId(was) === now && heroId(now) === now);
  const hs = { id: was, fellFloor: 3, kills: 4, damage: 5, healing: 6 };
  const old = { version: 1, profile: { name: was, hero: was }, kept: [was], wearing: { [was]: 'free_look' }, seenUnlocked: [was, now], revealed: [was], lastSquad: ['knight', was, 'mage'],
    stats: { runs: 9, heroRuns: { [was]: 7, knight: 2 }, heroRecords: { [was]: { floor: 41 } }, recentRuns: [{ code: 'SOL-AAAA', heroes: ['knight', was], floor: 5 }] },
    pendingRun: { floor: 6, heroes: [was], heroStats: [hs] } };
  let kept = JSON.stringify(old); const store = { getItem: () => kept, setItem: (k, v) => { kept = v; } };
  const p = loadProgress(store);
  ok('old save: the hero stays unlocked', isUnlocked(now, p, unlocks) && p.kept.join() === now);
  ok('old save: squad, look and seen lists follow', p.lastSquad.join() === `knight,${now},mage` && p.wearing[now] === 'free_look' && p.seenUnlocked.join() === now && p.revealed.join() === now);
  ok('old save: its runs and records follow', p.stats.heroRuns[now] === 7 && p.stats.heroRuns.knight === 2 && p.stats.heroRecords[now].floor === 41 && p.stats.recentRuns[0].heroes[1] === now);
  ok('old save: the unfinished run follows', p.pendingRun.heroes[0] === now && p.pendingRun.heroStats[0].id === now && p.pendingRun.heroStats[0].damage === 5);
  ok('old save: the profile hero follows, a player NAMED like it keeps the name', p.profile.hero === now && p.profile.name === was);
  saveProgress(p, store); ok('saved again it holds only the new id', JSON.stringify(loadProgress(store)) === JSON.stringify(p) && !kept.replace(`"name":"${was}"`, '').includes(`"${was}"`));
  const both = cleanProgress({ stats: { heroRuns: { [was]: 2, [now]: 3 }, heroRecords: { [now]: { floor: 9 }, [was]: { floor: 1 } } } }).stats;
  ok('a save with both ids adds the runs up and keeps the newer records', both.heroRuns[now] === 5 && both.heroRecords[now].floor === 9);
  const code = packRun({ code: 'SOL-8RRA-3QST-8DNM', floor: 4, kills: 1, ms: 1000, bosses: [], heroes: [{ id: was, damage: 1, healing: 0, taken: 0, kills: 0, fellFloor: 4, killer: null, items: [] }] }, '1');
  ok('an old run code reads the hero', readRun(code, heroes).heroes[0].id === now);
}
// No data file points at a hero that does not exist.
const text = fs.readdirSync(new URL('../../src/data/', import.meta.url)).map((f) => [f, fs.readFileSync(new URL('../../src/data/' + f, import.meta.url), 'utf8')]);
for (const was of Object.keys(OLD_HERO_IDS)) ok(`no data file uses "${was}"`, !text.some(([, t]) => t.includes(`"${was}"`)), text.filter(([, t]) => t.includes(`"${was}"`)).map(([f]) => f).join());
