// Quests (systems/quests.js, data/quests.json): skins by kills, Genesis skins by floors, token quests, the daily three.
import fs from 'fs';
import { lookGoal, lookEarned, nextLook, repeatGoal, rollDaily, dailyGoals, settleQuests } from '../../src/systems/quests.js';
import { ownsLook, wearLook, forSale } from '../../src/systems/looks.js';
import { newRunStats, countEvents, finishRun } from '../../src/systems/runStats.js';
import { emptyProgress, cleanProgress, recordRun, checkpointRun, settlePendingRun } from '../../src/systems/progress.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const Q = r('quests.json'), looks = r('shop.json').looks, heroes = r('heroes.json').map((h) => h.id), prof = r('profile.json'), start = r('unlocks.json').start;
const free = looks.filter((l) => l.free), gen = looks.filter((l) => l.seeker), gift = gen.find((l) => l.id === Q.seeker.gift);
const settle = (p, o) => settleQuests(p, Q, looks, o);
const settle2 = (p) => { const q = cleanProgress(JSON.parse(JSON.stringify(p))); settlePendingRun(q); return q; };
const run = (p, hero, kills, floor = 10, bosses = []) => recordRun(p, { floor, kills, bosses, heroes: [hero], heroStats: [{ id: hero, fellFloor: floor, kills }] });

ok('every free skin has a goal, and every goal is a free skin', free.every((l) => Q.skins[l.id] > 0) && Object.keys(Q.skins).every((id) => free.some((l) => l.id === id)));
ok('every quest has its icon; the gift is a Genesis skin', [...Q.daily.pool, ...Q.repeat].every((d) => Q.icons[d.icon]) && !!gift);
ok('icons are clean rectangles', Object.values(Q.icons).every((rows) => rows.every((x) => x.length === rows[0].length)));

{ const p = emptyProgress(), l = free[0], need = Q.skins[l.id];
  ok('a new player has nothing', settle(p).length === 0 && !ownsLook(l, p) && lookGoal(p, Q, l).have === 0);
  run(p, l.hero, need - 1); settle(p);
  ok('one kill short: still locked', !ownsLook(l, p) && lookGoal(p, Q, l).have === need - 1);
  run(p, heroes.find((h) => h !== l.hero), 5); settle(p); ok('another hero\'s kills do not count', !ownsLook(l, p));
  run(p, l.hero, 1); const fresh = settle(p);
  ok('the last kill opens it, and it can be worn', fresh.length === 1 && fresh[0].id === l.id && ownsLook(l, p) && wearLook(p, l.hero, l.id, looks));
  ok('...given once, and waiting to be shown', settle(p).length === 0 && p.quests.news.length === 1 && p.looks.length === 1);
  const back = cleanProgress(JSON.parse(JSON.stringify(p))); ok('the save keeps it', JSON.stringify(back.quests) === JSON.stringify(p.quests) && ownsLook(l, back)); }

{ const p = emptyProgress(), other = gen.find((l) => l !== gift);
  run(p, other.hero, 0, Q.seeker.floors + 1); settle(p);
  ok('no Seeker: no Genesis skin, whatever was played', gen.every((l) => !ownsLook(l, p)) && !lookEarned(p, Q, gift));
  p.seeker = true; settle(p);
  ok('an owner gets the gift at once, and the one whose floors are done', ownsLook(gift, p) && ownsLook(other, p) && gen.filter((l) => ownsLook(l, p)).length === 2);
  p.seeker = false; ok('no Seeker any more: they rest', !ownsLook(gift, p)); p.seeker = true; ok('...and come back', ownsLook(gift, p)); }

// Champion skins (`earned`; user: 'beat morthul with the hero'): the boss, with that hero still standing. A made-up skin, so this does not wait for the shop.
{ const boss = Q.champion.boss, champ = (hero) => ({ id: 'test_' + hero, hero, earned: true }), list = [champ('knight'), champ('mage')], p = emptyProgress();
  const units = ['knight', 'mage'].map((id, i) => ({ uid: i + 1, side: 'hero', def: { id, name: id }, items: [] })), foe = (id) => ({ uid: 9, side: 'enemy', def: { id, name: id, boss: true } });
  const fight = (...deaths) => { const rs = newRunStats(units); countEvents(rs, deaths.map((unit) => ({ type: 'death', unit })), { floor: 20 }); const s = finishRun(rs, units, { floor: 21, kills: 1, ms: 1 });
    return { floor: 21, kills: 1, bosses: s.bosses.map((b) => b.id), heroes: ['knight', 'mage'], heroStats: s.heroes }; };
  ok('the champion boss is a real boss', r('enemies.json')[boss].boss && Object.values(r('dungeons.json')).some((d) => JSON.stringify(d.bosses || {}).includes(`"${boss}"`)));
  recordRun(p, fight(foe('grukk'))); ok('another boss does not open a Champion skin', !settleQuests(p, Q, list).length);
  const cut = settle2(checkpointRun(cleanProgress(JSON.parse(JSON.stringify(p))), fight(units[1], foe(boss), units[0])));
  recordRun(p, fight(units[1], foe(boss), units[0])); settleQuests(p, Q, list);
  ok('only the hero still standing gets it', ownsLook(list[0], p) && !ownsLook(list[1], p));
  ok('...also from a run that was cut off, and the save keeps the count', [cut, cleanProgress(JSON.parse(JSON.stringify(p)))].every((x) => lookEarned(x, Q, list[0]) && !lookEarned(x, Q, list[1])));
  ok('Champion skins are never sold', !forSale(list).length); }

{ const p = emptyProgress(), a = nextLook(p, Q, looks, start);
  ok('the next skin is one for a hero the player has', a.free && start.includes(a.hero));
  run(p, 'archer', 50); ok('...the one nearest to done', nextLook(p, Q, looks, start).hero === 'archer');
  for (const h of heroes) run(p, h, 1e5); settle(p);
  ok('every free skin open: a Champion is next, or a Genesis one for an owner', nextLook(p, Q, looks, heroes).earned && (p.seeker = true, nextLook(p, Q, looks, heroes).seeker));
  p.seeker = false; for (const h of heroes) p.stats.heroBosses[h] = { [Q.champion.boss]: 1 }; settle(p); ok('...and nothing after the Champions', nextLook(p, Q, looks, heroes) === null && looks.filter((l) => l.earned).every((l) => ownsLook(l, p))); }

{ const p = emptyProgress(), q = Q.repeat[0], bosses = (n) => Array(n).fill('grukk');
  run(p, 'knight', 0, 5, bosses(q.value * 2 + 3)); settle(p);
  ok('a repeating quest pays every round and starts again', p.tokens[q.token] === 2 && repeatGoal(p, q).have === 3 && (settle(p), p.tokens[q.token] === 2)); }

{ const p = emptyProgress();
  ok('a new day brings its quests, once', rollDaily(p, Q, looks, start, 100) && !rollDaily(p, Q, looks, start, 100) && p.quests.list.length === Q.daily.count && new Set(p.quests.list.map((d) => d.id)).size === Q.daily.count);
  const seen = new Set(), bad = [];
  for (let d = 1; d < 400; d++) { rollDaily(p, Q, looks, start, d); for (const x of dailyGoals(p, Q)) { seen.add(x.def.id); if (!(x.need > 0) || x.done || (x.def.type === 'hero' && !start.includes(x.hero))) bad.push(d); } }
  ok('all quests come by; never one for a hero the player does not have, never done at the start', seen.size === Q.daily.pool.length && !bad.length);
  for (const h of heroes) run(p, h, 500, 60, ['grukk']);
  p.deeds.elites += 50; p.deeds.fountains += 5;
  const n = p.tokens.reroll; settle(p);
  ok('all three done = the token, once', dailyGoals(p, Q).every((d) => d.done) && p.tokens.reroll === n + Q.daily.amount && p.quests.paid && (settle(p), p.tokens.reroll === n + Q.daily.amount));
  rollDaily(p, Q, looks, start, 500); ok('the next day counts from zero', dailyGoals(p, Q).every((d) => d.have === 0) && !p.quests.paid);
  const list = JSON.stringify(p.quests); ok('the date turned back brings no new quests', !rollDaily(p, Q, looks, start, 499) && JSON.stringify(p.quests) === list); }

{ const p = emptyProgress(), b = prof.banners.find((x) => x.unlock); settle(p, { banners: prof.banners, earned: [b.unlock] });
  ok('a banner opened by an achievement is news', p.quests.news.some((n) => n.kind === 'banner' && n.id === b.id)); }
{ const odd = [null, 5, 'x', [], { used: 'x', list: [null, { id: 5 }, { id: 'gone', value: 3 }], news: [{ kind: 'x' }, 7], day: -4 }].map((quests) => cleanProgress({ quests }));
  ok('a damaged save cannot break it', odd.every((p) => { rollDaily(p, Q, looks, start, 3); settle(p); return dailyGoals(p, Q).length === Q.daily.count; })); }
{ const old = cleanProgress({ stats: { heroRecords: { knight: { runs: 3, kills: Q.skins.free_knight_a } } } }); settle(old);
  ok('the words name the right floor', Q.text.howBoss.includes('floor ' + Object.entries(r('dungeons.json').A.bosses).find(([, b]) => JSON.stringify(b).includes(Q.champion.boss))[0]));
  ok('an older save gets what its kills already earned', old.looks.includes('free_knight_a')); }
