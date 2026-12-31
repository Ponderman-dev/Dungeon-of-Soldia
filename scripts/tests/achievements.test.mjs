// Achievements, banners and the Profile's lifetime stats (systems/achievements.js, progress.js recordRun, profile.json).
import fs from 'fs';
import { isMet, checkAchievements, openBanners, achievementList, goalOf } from '../../src/systems/achievements.js';
import { trophyGrid, SIZE } from '../../src/systems/trophies.js';
import { newRunStats, countEvents, finishRun } from '../../src/systems/runStats.js';
import { emptyProgress, recordRun, topHero, loadProgress, saveProgress } from '../../src/systems/progress.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const D = r('profile.json'), A = r('achievements.json'), pics = r('trophies.json'), items = r('items.json'), heroes = r('heroes.json'), enemies = r('enemies.json'), title = r('title.json'), dungeons = r('dungeons.json');
const LIST = achievementList(A), ach = (id) => LIST.find((a) => a.id === id);

ok('achievement ids are unique', new Set(LIST.map((a) => a.id)).size === LIST.length);
ok('every achievement has a picture and nothing is left over', LIST.every((a) => pics.art[a.id]) && Object.keys(pics.art).every(ach));
ok('every picture fits its foot, earned or not', LIST.every((a) => [true, false].every((on) => { const g = trophyGrid(pics, a, on); return g.length === SIZE.h && g.every((row) => row.length === SIZE.w && row.every((c) => c !== undefined)); })));
{ const bosses = LIST.filter((a) => a.floor), look = (a, on) => JSON.stringify(trophyGrid(pics, a, on));
  ok('a boss not beaten is the same question mark as every other boss', new Set(bosses.map((a) => look({ ...a, rank: 0 }, false))).size === 1 && new Set(bosses.map((a) => look(a, true))).size === bosses.length); 
  ok('a boss in the game: its id is real and it stands on that floor; `soon` = not in the game yet', bosses.every((a) => (a.soon ? !a.when.boss.some((id) => enemies[id] && !enemies[id].unfinished) /* (Nerezza: only her phase 1 is in) */ : a.when.boss.every((id) => enemies[id] && enemies[id].boss && dungeons.A.bosses[a.floor].includes(id)))));
  ok('every boss floor has a trophy', Object.keys(dungeons.A.bosses).every((f) => bosses.some((a) => a.floor === Number(f)))); }
ok('hunting goals name real enemies, hero goals real heroes (every one)', LIST.every((a) => !a.when.beaten || a.when.beaten.every((id) => enemies[id])) && heroes.every((h) => LIST.some((a) => a.when.hero === h.id)));
ok('names fit under a trophy (10 letters at most)', LIST.every((a) => (a.short || a.name).length <= 10), LIST.filter((a) => (a.short || a.name).length > 10).map((a) => a.id).join());
ok('shelves are full and every group is on one page', A.groups.every((g) => g.list.length % A.layout.cols === 0) && A.pages.flat().sort().join() === A.groups.map((_, i) => i).join());
ok('a page ends above its buttons', A.pages.every((p) => p.reduce((y, i) => y + A.layout.headH + (A.groups[i].list.length / A.layout.cols) * A.layout.rowH + A.layout.groupGap, A.layout.listY) <= A.layout.pager.y));
ok('every banner unlock is an achievement', D.banners.every((b) => !b.unlock || ach(b.unlock)));
ok('the default banner and hero are free from the start', !D.banners.find((b) => b.id === D.defaults.banner).unlock && r('unlocks.json').start.includes(D.defaults.hero));
ok('every banner crop stays inside the title art', D.banners.every((b) => b.crop[0] >= 0 && b.crop[0] + D.layout.card.artW <= Math.ceil(390 / title.pixel) && b.crop[1] + D.layout.card.artH <= Math.ceil(844 / title.pixel)));
{ const p = emptyProgress();
  recordRun(p, { floor: 23, kills: 400, ms: 600000, bosses: ['grukk', 'war_drum'], items: 12, heroes: ['knight', 'cleric', 'mage'] });
  recordRun(p, { floor: 12, kills: 100, ms: 300000, bosses: [], items: 5, heroes: ['knight', 'rogue', 'archer'] });
  const s = p.stats;
  ok('a run adds play time, bosses, items found and deaths', s.playMs === 900000 && s.bossesBeaten === 2 && s.itemsFound === 17 && s.deaths === 6);
  ok('the bosses beaten are remembered once each', s.bossIds.join() === 'grukk,war_drum');
  ok('top hero = the hero played in the most runs', topHero(p) === 'knight');
  ok('old saves without the new stats still work', recordRun({ stats: { bestFloor: 3, totalKills: 1, totalFloors: 2, runs: 1 } }, { floor: 2, kills: 0 }).stats.runs === 2);
  const got = checkAchievements(p, LIST, { heroesUnlocked: 4 });
  ok('stat + boss achievements are earned at once', ['floor_10', 'first_boss', 'grukk'].every((id) => got.includes(id)) && !got.includes('floor_25'), got.join());
  ok('...and only once', checkAchievements(p, LIST, { heroesUnlocked: 4 }).length === 0);
  ok('a banner unlocks with its achievement', openBanners(p, D.banners).includes('moon') && !openBanners(p, D.banners).includes('stars'));
  const store = (() => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; })();
  saveProgress(p, store);
  ok('achievements and stats survive a save and load', loadProgress(store).achievements.length === p.achievements.length && loadProgress(store).stats.bossIds.length === 2); }
ok('Bandits needs BOTH Rask and Vesh', !isMet(ach('bandits'), { stats: { bossIds: ['rask'] } }) && isMet(ach('bandits'), { stats: { bossIds: ['vesh', 'rask'] } }));
{ // Every `run` rule, met exactly at its number and not one below it (numbers from the data).
  const p = { stats: {} }, need = (id) => ach(id).when.value, legends = Object.keys(items).filter((id) => items[id].rarity === 'legendary'), common = Object.keys(items).find((id) => items[id].rarity === 'common');
  const met = (id, summary, ctx = {}) => isMet(ach(id), p, { summary: { heroes: [], items: [], bosses: [], ...summary }, itemDefs: items, ...ctx });
  const edge = (id, make) => ok(`run: ${id} needs its number`, met(id, make(need(id))) && !met(id, make(need(id) - 1)));
  const many = (n) => Array.from({ length: n }, (_, i) => ({ id: common + i, copies: 1 }));
  edge('legendary', (n) => ({ items: [{ id: common }, ...legends.slice(0, n).map((id) => ({ id }))] }));
  edge('legendary_7', (n) => ({ items: legends.slice(0, n).map((id) => ({ id })) }));
  edge('hoarder', (n) => ({ items: many(n) }));
  edge('copycat', (n) => ({ items: [{ id: common, copies: n }] }));
  edge('packed', (n) => ({ itemCount: n }));
  for (const [id, key] of [['heavy_hitter', 'damage'], ['medic', 'healing'], ['wall', 'taken'], ['spree', 'kills']]) edge(id, (n) => ({ heroes: [{ [key]: 1 }, { [key]: n }] })); // one hero, not the sum
  edge('horde', (n) => ({ kills: n }));
  edge('boss_rush', (n) => ({ bosses: Array(n).fill({ ms: 1e6 }) }));
  for (const id of ['together', 'together_60']) edge(id, (n) => ({ heroes: [{ fellFloor: n }, { fellFloor: n + 20 }] })); // the lowest counts
  ok('run: a boss beaten fast enough', met('quick_kill', { bosses: [{ ms: 1e6 }, { ms: need('quick_kill') - 1 }] }) && !met('quick_kill', { bosses: [{ ms: need('quick_kill') }] }));
  ok('run: Oops = the squad falls early; giving up does not count', met('oops', { floor: need('oops') - 1 }) && !met('oops', { floor: need('oops') }) && !met('oops', { floor: 1 }, { gaveUp: true }));
  ok('run achievements need a run', LIST.filter((a) => a.when.run).every((a) => !isMet(a, p, {}))); }
{ // Last stand, from the fight's own events.
  const unit = (uid, side, def) => ({ uid, side, def }), squad = ['knight', 'mage', 'rogue'].map((id) => ({ ...unit(id, 'hero', { id, name: id }), items: [] })), boss = unit('b', 'enemy', { id: 'grukk', name: 'Grukk', boss: true });
  const fight = (dead) => { const rs = newRunStats(squad); countEvents(rs, [...squad.slice(0, dead), boss].map((u) => ({ type: 'death', unit: u })), { floor: 20, floorMs: 60000 }); return finishRun(rs, squad, { floor: 21, kills: 1, ms: 1 }); };
  ok('run: last stand = one hero left as the boss falls', isMet(ach('last_stand'), { stats: {} }, { summary: fight(2) }) && !isMet(ach('last_stand'), { stats: {} }, { summary: fight(1) })); }
{ // Counters kept over all runs.
  const at = (a, n) => { const w = a.when, p = emptyProgress(), list = Array.from({ length: n }, (_, i) => 'x' + i);
    if (w.stat) p.stats[w.stat] = n; if (w.deed) p.deeds[w.deed] = n; if (w.beaten) p.seen.beaten = { [w.beaten[0]]: 1, [w.beaten[w.beaten.length - 1]]: n - (w.beaten.length > 1 ? 1 : 0) }; if (w.seen) p.seen[w.seen] = list; if (w.hero) p.stats.heroRecords = { [w.hero]: { bestFloor: n } }; if (w.looks) p.looks = list;
    return isMet(a, p, { heroesUnlocked: n }); };
  const counted = LIST.filter((a) => goalOf(a, emptyProgress()));
  ok('every counted goal is met at its number and not one below', counted.length > 40 && counted.every((a) => at(a, a.when.value) && !at(a, a.when.value - 1)), counted.filter((a) => !at(a, a.when.value) || at(a, a.when.value - 1)).map((a) => a.id).join());
  ok('a boss that is not in the game cannot be earned', LIST.filter((a) => a.soon).every((a) => !isMet(a, { stats: { bossIds: a.when.boss } })));
  const old = emptyProgress(); old.achievements = ['medic', 'hoarder'];
  checkAchievements(old, LIST, {}); ok('an achievement earned under an old number stays earned', old.achievements.includes('medic') && old.achievements.includes('hoarder')); }
ok('ROSTER = every hero unlocked', ach('all_heroes').when.value === heroes.length);
// Heroes page: per-hero records (progress.recordRun heroStats) and the page's data.
{ const p = emptyProgress(), hp = r('heroPage.json');
  recordRun(p, { floor: 30, kills: 50, heroes: ['knight', 'mage'], heroStats: [{ id: 'knight', fellFloor: 28, kills: 20, damage: 5000, healing: 10 }, { id: 'mage', fellFloor: 30, kills: 30, damage: 9000, healing: 0 }] });
  recordRun(p, { floor: 12, kills: 5, heroes: ['knight'], heroStats: [{ id: 'knight', fellFloor: 12, kills: 5, damage: 700, healing: 0 }] });
  const k = p.stats.heroRecords.knight;
  ok('hero records add up per hero; best floor = the best floor they lived to', k.runs === 2 && k.bestFloor === 28 && k.kills === 25 && k.damage === 5700 && k.deaths === 2 && p.stats.heroRecords.mage.runs === 1);
  ok('every hero has lore', heroes.every((h) => hp.lore[h.id])); }
