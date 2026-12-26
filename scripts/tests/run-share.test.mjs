// The long share code (src/systems/runShare.js): what goes in comes back out, damaged codes are refused.
import { settleCutOffRun } from '../../src/systems/cutOffRun.js';
import { achievementList } from '../../src/systems/achievements.js';
import fs from 'fs';
import { packRun, readRun, idTag, savedSummary } from '../../src/systems/runShare.js';
import { emptyProgress, recordRun, checkpointRun, saveProgress, loadProgress, settleSavedRun } from '../../src/systems/progress.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const r2 = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const ids = [...r('heroes.json').map((h) => h.id), ...Object.keys(r('items.json')), ...Object.keys(r('enemies.json'))];
ok('every hero, item and enemy has its own tag', new Set(ids.map(idTag)).size === new Set(ids).size, `${ids.length} ids`);
const itemIds = Object.keys(r('items.json'));
const hero = (id, items, killer) => ({ id, name: id, damage: 1234567, healing: 0, taken: 890, kills: 45, fellFloor: 43, killer: killer && { id: killer, name: killer }, items, copies: Object.fromEntries(items.map((x, i) => [x, i * 9 + 1])) });
const sum = { code: 'SOL-8RRA-3QST-8DNM', floor: 43, kills: 312, ms: 1453000, heroes: [hero('knight', itemIds.slice(0, 20), 'goblin'), hero('mage', [], null), hero('cleric', itemIds.slice(-3), 'grukk')], bosses: [{ id: 'grukk', floor: 20, ms: 61000 }, { id: 'brood_mother', floor: 40, ms: 99000 }] };
const code = packRun(sum, '0.2.8'), back = readRun(code, ids);
ok('starts with the short run code', code.startsWith(`${sum.code}.`), `${code.length} letters`);
ok('only letters, digits, - and . (safe in any chat)', /^[A-Z0-9.-]+$/.test(code));
ok('the run comes back', back.ok && back.version === '0.2.8' && back.floor === 43 && back.kills === 312 && back.ms === 1453000);
ok('the heroes come back', back.heroes.length === 3 && back.heroes.every((h, i) => { const a = sum.heroes[i]; return ['id', 'damage', 'healing', 'taken', 'kills', 'fellFloor'].every((k) => h[k] === a[k]) && h.killer === (a.killer ? a.killer.id : null); }));
ok('the items and copies come back', back.heroes.every((h, i) => JSON.stringify(h.items) === JSON.stringify(sum.heroes[i].items.map((id) => ({ id, copies: sum.heroes[i].copies[id] })))));
ok('the bosses come back', JSON.stringify(back.bosses) === JSON.stringify(sum.bosses));
ok('no bosses is fine', readRun(packRun({ ...sum, bosses: [] }), ids).bosses.length === 0);
ok('lower case and line breaks are fine', readRun(` ${code.slice(0, 50)}\n${code.slice(50).toLowerCase()} `, ids).ok);
ok('a cut-off code is refused', !readRun(code.slice(0, -9), ids).ok);
ok('a typo is refused', !readRun(code.replace('.1.0-2-8.', '.1.0-2-9.'), ids).ok);
ok('a short code says it holds no run', !readRun(sum.code).ok && readRun(sum.code).code === sum.code);
ok('anything else is not a code', readRun('hello').code === null && !readRun('').ok);
ok('an item no longer in the game does not break it', readRun(code, []).heroes[0].items[0].id.startsWith('?'));
// Kept in the save, for the Profile's RUNS tab.
{ const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const p = emptyProgress(); recordRun(p, { code: sum.code, share: code, floor: 43, kills: 1 }); saveProgress(p, store);
  ok('the share code survives save + load', loadProgress(store).stats.recentRuns[0].share === code);
  const q = emptyProgress(); checkpointRun(q, { code: sum.code, share: code, floor: 5, kills: 1 }); saveProgress(q, store); settleSavedRun(store);
  ok('...also for a run that was cut off', loadProgress(store).stats.recentRuns[0].share === code); 
  const o = emptyProgress(); recordRun(o, { code: sum.code, floor: 2, kills: 1 }); saveProgress(o, store);
  ok('an older run without one still loads', loadProgress(store).stats.recentRuns[0].share === null); }
// Profile > RUNS: a saved run tapped.
{ const D = { heroes: r('heroes.json'), items: r('items.json'), enemies: r('enemies.json') }, S = savedSummary({ share: code }, D), a = sum.heroes[0];
  ok('a saved run reads as a summary again', S.floor === 43 && S.heroes.length === 3 && JSON.stringify(S.heroes[0].items) === JSON.stringify(a.items) && S.heroes[0].copies[a.items[1]] === a.copies[a.items[1]]);
  ok('...with real names', S.heroes[0].name === D.heroes.find((h) => h.id === 'knight').name && S.heroes[0].killer.name === D.enemies.goblin.name && S.heroes[1].killer === null && S.bosses[0].name === D.enemies.grukk.name);
  ok('an older run has no summary', savedSummary({ share: null }, D) === null && savedSummary({ share: 'SOL-BROKEN' }, D) === null); }
// A run that was cut off earns its medals too (systems/cutOffRun.js).
{ const data = { heroes: r2('heroes.json'), items: r2('items.json'), enemies: r2('enemies.json'), unlocks: r2('unlocks.json'), quests: r2('quests.json'), looks: r2('shop.json').looks, achievements: achievementList(r2('achievements.json')), banners: r2('profile.json').banners };
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const legend = Object.keys(data.items).find((id) => data.items[id].rarity === 'legendary'), boss = Object.keys(data.enemies).find((id) => data.achievements.some((a) => a.when.boss && a.when.boss.join() === id));
  const deep = data.achievements.find((a) => a.when.run === 'allReach').when.value;
  const heroes = data.heroes.slice(0, 3).map((h) => ({ id: h.id, name: h.name, damage: 10, healing: 0, taken: 0, kills: 1, fellFloor: deep, killer: null, items: [legend], copies: { [legend]: 1 } }));
  const run = { code: sum.code, floor: deep, kills: 3, ms: 1000, heroes, bosses: [{ id: boss, name: 'x', floor: 20, ms: 1000 }] };
  const p = emptyProgress(); checkpointRun(p, { ...run, share: packRun(run, '1'), heroes: heroes.map((h) => h.id), heroStats: heroes, bosses: [boss] }); saveProgress(p, store);
  ok('a cut-off run is recorded', settleCutOffRun(data, store) === true && loadProgress(store).stats.runs === 1);
  const got = loadProgress(store).achievements, has = (f) => data.achievements.filter(f).every((a) => got.includes(a.id));
  ok('...with its boss medal, its legendary item and its floor', has((a) => a.when.boss && a.when.boss.join() === boss) && has((a) => a.when.run === 'legendaries' && a.when.value === 1) && has((a) => a.when.run === 'allReach' && a.when.value === deep), got.join());
  ok('...but not the one for falling early', !data.achievements.some((a) => a.when.run === 'fellBefore' && got.includes(a.id)));
  ok('...once', settleCutOffRun(data, store) === false); }
