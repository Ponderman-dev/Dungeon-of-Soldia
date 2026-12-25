// Phase F: saved progress and hero unlocks (src/systems/progress.js, src/data/unlocks.json).
import fs from 'fs';
import { newSeenBuffer, noteEvents, noteDeed, mergeSeen } from '../../src/systems/glossary.js';
import { checkpointRun, clearPendingRun, settlePendingRun, settleSavedRun, cleanProgress } from '../../src/systems/progress.js';
import { emptyProgress, loadProgress, saveProgress, recordRun, requirementProgress, isUnlocked, unlockedIds, newHeroes, unlockReveals, describeRequirement, describeProgress, randomSquad, tileGoal, nextUnlock, SAVE_KEY } from '../../src/systems/progress.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const unlocks = r('unlocks.json'), heroDefs = r('heroes.json');
const memory = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, raw: m }; };

ok('every hero is either a starting hero or has a requirement', heroDefs.every((h) => unlocks.start.includes(h.id) || unlocks.requirements[h.id]));
const REQS = Object.entries(unlocks.requirements), enemies = r('enemies.json');
// Fills one hero's goal up to `n` in a save.
const fillGoal = (p, id, n = unlocks.requirements[id].value) => { const q = unlocks.requirements[id]; if (q.type === 'beaten') p.seen.beaten[q.ids[0]] = n; else p.deeds[q.deed] = n; return p; };
ok('goals use known types: beaten = real enemies, deed = a saved counter; each has its texts', REQS.every(([, q]) => q.value > 0 && q.label && q.tile && q.stat && (q.type === 'beaten' ? q.ids.length && q.ids.every((e) => enemies[e]) : q.type === 'deed' && q.deed in emptyProgress().deeds)));
ok('no two heroes share a goal', new Set(REQS.map(([, q]) => q.deed || q.ids.join())).size === REQS.length);

{ const p = emptyProgress();
  ok('a new player has only the 3 starting heroes', unlockedIds(heroDefs, p, unlocks).join() === 'knight,rogue,archer');
  ok('...nothing to show as NEW', newHeroes(heroDefs, p, unlocks).length === 0); }

{ const p = emptyProgress(); recordRun(p, { floor: 6, kills: 20 });
  ok('a run adds its results: runs, kills, floors CLEARED (floor - 1), best floor', p.stats.runs === 1 && p.stats.totalKills === 20 && p.stats.totalFloors === 5 && p.stats.bestFloor === 6);
  recordRun(p, { floor: 3, kills: 5 });
  ok('...best floor never goes down, the rest add up', p.stats.bestFloor === 6 && p.stats.runs === 2 && p.stats.totalKills === 25 && p.stats.totalFloors === 7);
  ok('floors and kills alone open nobody', unlockedIds(heroDefs, p, unlocks).length === 3); }
for (const [id, q] of REQS) {
  const p = fillGoal(emptyProgress(), id, q.value - 1), almost = isUnlocked(id, p, unlocks);
  fillGoal(p, id);
  ok(`${id}: opens exactly when its goal is met, nobody else does`, !almost && unlockedIds(heroDefs, p, unlocks).length === 4 && isUnlocked(id, p, unlocks)); }
{ const p = emptyProgress(), ids = unlocks.requirements.mage.ids; for (const e of ids) p.seen.beaten[e] = 2;
  ok('a goal with several enemies adds them up', requirementProgress(unlocks.requirements.mage, p).have === 2 * ids.length); }
{ const p = emptyProgress(); p.stats.bossIds = ['grukk'];
  ok('Grukk beaten before the Glossary existed counts too', isUnlocked('berserker', p, unlocks)); }
{ // the counters, from the fight's events to the save
  const buf = newSeenBuffer(), foe = { side: 'enemy', def: { id: 'bat' } }, elite = { side: 'enemy', def: { id: 'bat' }, elite: { element: 'fire' } }, hero = { side: 'hero', def: { id: 'knight' } };
  const st = (unit, type, change = 'apply') => ({ type: 'status', unit, change, status: { type } });
  noteEvents(buf, [{ type: 'death', unit: foe }, { type: 'death', unit: elite }, { type: 'death', unit: hero }, st(foe, 'stun'), st(foe, 'freeze'), st(foe, 'chill'), st(foe, 'stun', 'expire'), st(hero, 'stun')]);
  noteDeed(buf, 'fountains');
  const p = emptyProgress(), store = memory(); mergeSeen(p, buf); mergeSeen(p, buf);
  ok('counted: elites beaten, enemies stunned or frozen (not heroes), fountains; once each', JSON.stringify(p.deeds) === JSON.stringify({ fountains: 1, elites: 1, controls: 2 }), JSON.stringify(p.deeds));
  noteDeed(buf, 'fountains'); mergeSeen(p, buf); saveProgress(p, store);
  ok('...they add up over runs and survive save + load', loadProgress(store).deeds.fountains === 2);
  ok('damaged counters are repaired', JSON.stringify(cleanProgress({ deeds: { fountains: 'x', elites: -4, odd: 9 } }).deeds) === JSON.stringify(emptyProgress().deeds)); }
{ // a save from before the new goals (no `kept`): heroes already open stay open
  const old = cleanProgress({ stats: { bestFloor: 16, totalKills: 120, runs: 3 } }), store = memory();
  ok('an old save keeps the heroes it had opened, no others', old.kept.slice().sort().join() === 'berserker,cleric,mage' && unlockedIds(heroDefs, old, unlocks).length === 6);
  recordRun(old, { floor: 40, kills: 2000 }); saveProgress(old, store);
  ok('...decided once: later floors and kills add nobody', loadProgress(store).kept.length === 3);
  ok('...an unfinished run counts', cleanProgress({ stats: { bestFloor: 2 }, pendingRun: { floor: 6, kills: 1 } }).kept.join() === 'berserker');
  const fresh = emptyProgress(); recordRun(fresh, { floor: 40, kills: 2000 }); saveProgress(fresh, store);
  ok('a new player keeps nobody by the old goals', unlockedIds(heroDefs, loadProgress(store), unlocks).length === 3); }

{ const p = emptyProgress(); p.unlockAll = true;
  ok('the toggle unlocks every hero', unlockedIds(heroDefs, p, unlocks).length === heroDefs.length);
  p.unlockAll = false; ok('...and switching it off locks them again', unlockedIds(heroDefs, p, unlocks).length === 3); }

{ const p = fillGoal(fillGoal(emptyProgress(), 'berserker'), 'mage');
  ok('newly unlocked heroes are listed as NEW', newHeroes(heroDefs, p, unlocks).sort().join() === 'berserker,mage');
  ok("each gets its 'NEW HERO' reveal", unlockReveals(heroDefs, p, unlocks).sort().join() === 'berserker,mage');
  p.revealed = ['mage']; ok('...once only', unlockReveals(heroDefs, p, unlocks).join() === 'berserker');
  p.seenUnlocked.push('berserker'); ok('...until they are seen', newHeroes(heroDefs, p, unlocks).join() === 'mage');
  ok('...a hero seen unlocked gets no reveal', unlockReveals(heroDefs, p, unlocks).length === 0); }
{ const p = emptyProgress(); p.unlockAll = true; ok('the test toggle plays no reveal', unlockReveals(heroDefs, p, unlocks).length === 0); }

{ const p = fillGoal(emptyProgress(), 'cleric', 1), req = unlocks.requirements.cleric;
  ok('goal text and progress', describeRequirement(req) === `Rest at ${req.value} fountains` && describeProgress(req, p) === `1 / ${req.value} fountains` && !requirementProgress(req, p).done); }

// ---- saving
{ const st = memory(); const p = emptyProgress(); recordRun(p, { floor: 7, kills: 33 }); p.unlockAll = true; p.seenUnlocked = ['berserker'];
  ok('saving works', saveProgress(p, st) && SAVE_KEY in st.raw);
  const back = loadProgress(st);
  ok('loading gives the same progress back', JSON.stringify(back) === JSON.stringify(p)); }
{ const st = memory(); ok('no save yet: a fresh start', JSON.stringify(loadProgress(st)) === JSON.stringify(emptyProgress())); }
{ const st = memory(); st.setItem(SAVE_KEY, '{not json');
  ok('a damaged save does not crash: fresh start', JSON.stringify(loadProgress(st)) === JSON.stringify(emptyProgress())); }
{ const st = memory(); st.setItem(SAVE_KEY, JSON.stringify({ version: 1, stats: { bestFloor: 12 } }));
  const p = loadProgress(st); ok('an old/partial save is filled in with defaults', p.stats.bestFloor === 12 && p.stats.runs === 0 && Array.isArray(p.seenUnlocked) && p.unlockAll === false); }
{ const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); } };
  ok('blocked storage never throws (load = fresh, save = false)', JSON.stringify(loadProgress(broken)) === JSON.stringify(emptyProgress()) && saveProgress(emptyProgress(), broken) === false);
  ok('no storage at all is fine too', saveProgress(emptyProgress(), null) === false && loadProgress(null).stats.runs === 0); }

// ---- random squad
{ const ids = ['a', 'b', 'c', 'd', 'e']; let allOk = true; const seen = new Set();
  for (let i = 0; i < 200; i++) { const sq = randomSquad(ids); seen.add(sq.join()); if (sq.length !== 3 || new Set(sq).size !== 3 || !sq.every((x) => ids.includes(x))) allOk = false; }
  ok('RANDOM picks 3 different heroes from the unlocked ones', allOk && seen.size > 10); }
ok('with only 2 unlocked, random gives 2 (no crash)', randomSquad(['a', 'b']).length === 2);
// ---- squad screen: a locked tile's short goal, the next hero to unlock
{ ok('every goal has a short text that fits the Heroes page tile', REQS.every(([, q]) => tileGoal(q).length <= 15 && !tileGoal(q).includes('{')));
  const fresh = emptyProgress(), first = nextUnlock(heroDefs, fresh, unlocks);
  ok('next unlock on a fresh save is a locked hero', first && !isUnlocked(first, fresh, unlocks));
  const mid = emptyProgress(); fillGoal(mid, 'warden', unlocks.requirements.warden.value - 1); // warden nearly done
  ok('next unlock = the one closest to its goal', nextUnlock(heroDefs, mid, unlocks) === 'warden');
  const all = emptyProgress(); all.unlockAll = true;
  ok('nothing locked: no next unlock', nextUnlock(heroDefs, all, unlocks) === null); }
// Recent runs with their codes (newest first, capped).
{ const p = emptyProgress();
  for (let i = 0; i < 25; i++) recordRun(p, { code: `SOL-TEST-${i}`, floor: i + 1, kills: 1 });
  const r = p.stats.recentRuns;
  ok('recent runs: newest first, kept to 20', r.length === 20 && r[0].code === 'SOL-TEST-24' && r[0].floor === 25);
  recordRun(p, { floor: 2, kills: 0 }); ok('a run without a code adds no entry', p.stats.recentRuns.length === 20 && p.stats.recentRuns[0].code === 'SOL-TEST-24'); }
{ const store = new Map(); const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const p = emptyProgress(); recordRun(p, { code: 'SOL-AAAA-BBBB-CCCC', floor: 40, kills: 145, ms: 1000, heroes: ['knight', 'rogue', 'cleric'] });
  saveProgress(p, storage); const back = loadProgress(storage).stats.recentRuns;
  ok('recent runs survive save + load (cleaning)', back.length === 1 && back[0].code === 'SOL-AAAA-BBBB-CCCC' && back[0].floor === 40 && back[0].heroes.length === 3 && back[0].at > 1.7e12, JSON.stringify(back)); }

// A run that is not finished is not lost (checkpointRun / settlePendingRun).
{ const store = memory(); const p = emptyProgress();
  checkpointRun(p, { code: 'ABC', floor: 7, kills: 30, ms: 60000, bosses: [], items: 4, heroes: ['knight', 'rogue', 'archer'], heroStats: [{ id: 'knight', fellFloor: 7, kills: 12, damage: 900, healing: 0 }] });
  ok('a checkpoint alone records nothing yet', p.stats.runs === 0 && p.stats.bestFloor === 0 && p.pendingRun.floor === 7);
  checkpointRun(p, { code: 'ABC', floor: 9, kills: 41, ms: 90000, heroes: ['knight', 'rogue', 'archer'], heroStats: [] });
  saveProgress(p, store);
  const back = loadProgress(store);
  ok('the checkpoint survives save + load (the newest one only)', back.pendingRun && back.pendingRun.floor === 9 && back.pendingRun.kills === 41);
  ok('the game starts again: the cut-off run is recorded once', settleSavedRun(store) === true && settleSavedRun(store) === false);
  const after = loadProgress(store);
  ok('...as it stood at its last cleared floor', after.stats.runs === 1 && after.stats.bestFloor === 9 && after.stats.totalKills === 41 && after.stats.totalFloors === 8 && after.pendingRun === null);
  ok('...and it is in the recent runs with its code', after.stats.recentRuns.length === 1 && after.stats.recentRuns[0].code === 'ABC'); }
{ const p = emptyProgress(); checkpointRun(p, { floor: 5, kills: 10, heroes: ['knight'] });
  clearPendingRun(p); recordRun(p, { floor: 6, kills: 14 });
  ok('a run that ends normally is recorded once (its checkpoint is dropped)', p.stats.runs === 1 && p.stats.bestFloor === 6 && settlePendingRun(p) === false && p.stats.runs === 1); }
{ const bad = cleanProgress({ pendingRun: { floor: 'x', kills: -5 } }), odd = cleanProgress({ pendingRun: { floor: 12, kills: NaN, heroes: [1, 'rogue'], heroStats: 'no', bosses: null } });
  ok('a damaged checkpoint is dropped or repaired', bad.pendingRun === null && odd.pendingRun.floor === 12 && odd.pendingRun.kills === 0 && odd.pendingRun.heroes.join() === 'rogue' && odd.pendingRun.heroStats.length === 0);
  ok('...and settling a repaired one cannot break the stats', settlePendingRun(odd) && Number.isFinite(odd.stats.totalKills) && odd.stats.bestFloor === 12); }

