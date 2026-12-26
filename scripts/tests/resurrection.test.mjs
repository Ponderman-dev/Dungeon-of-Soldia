// Resurrection (systems/resurrection.js, tokens.json `resurrect`): the trail, the squad as it was, the offer, the token.
import fs from 'fs';
import BattleState from '../../src/systems/BattleState.js';
import { squadCopy, keepTrail, restoreSquad, standUp, resurrectOffer } from '../../src/systems/resurrection.js';
import { tokensLeft, spendToken, spendReroll, dailyRerolls } from '../../src/systems/tokens.js';
import { emptyProgress, cleanProgress, recordRun, checkpointRun } from '../../src/systems/progress.js';
import { newRunStats, countEvents, finishRun } from '../../src/systems/runStats.js';
import { frozenItems } from './util.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const R = r('tokens.json'), back = R.resurrect.floorsBack, itemDefs = Object.fromEntries(Object.entries(frozenItems()).map(([id, d]) => [id, { id, ...d }]));
const make = () => new BattleState({ heroDefs: r('heroes.json').slice(0, 3), enemyDefs: r('enemies.json'), minionDefs: r('minions.json'), itemDefs, skillDefs: r('skills.json'), statusDefs: r('statuses.json'), rules: r('combat.json'), damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });
const ids = Object.keys(itemDefs).filter((id) => itemDefs[id].kind !== 'potion').slice(0, 12), page = r('skillBooks.json').pages;
const anyPage = Object.values(page).flat().find((p) => p.kind === 'stat');

{ const s = make(), trail = [], was = {};
  for (let f = 1; f <= 9; f++) {
    keepTrail(trail, squadCopy(s, f, { last: f }), back);
    was[f] = s.heroes.map((h) => ({ level: h.level, xp: h.xp, items: h.items.join(), maxHp: h.maxHp, attack: h.stats.attack }));
    s.giveItem(s.heroes[f % 3].uid, ids[f]); s.levelUp(s.heroes[0]); s.heroes[1].xp += 3; (s.offeredOnce ||= new Set()).add(ids[f]);
    if (f === 2 && anyPage) s.addPage(s.heroes[0].uid, 0, anyPage);
  }
  s.bless(2, 3);
  ok('the trail keeps the last floors only', trail.length === back + 1 && trail[0].floor === 9 - back);
  for (const h of s.heroes) { h.hp = 0; h.alive = false; }
  const n = make(), c = trail[0]; restoreSquad(n, c);
  const now = n.heroes.map((h) => ({ level: h.level, xp: h.xp, items: h.items.join(), maxHp: h.maxHp, attack: h.stats.attack }));
  ok('levels, xp, items and stats are what they were on that floor', JSON.stringify(now) === JSON.stringify(was[c.floor]), JSON.stringify(now));
  ok('skill pages too', !anyPage || n.heroes[0].skills[0].pages.length === 1);
  ok('everyone alive with full health', n.heroes.every((h) => h.alive && h.hp === h.maxHp));
  ok('an item offered once per run after that floor can come again', n.offeredOnce.size === c.floor - 1);
  ok('later changes do not reach the copy', c.heroes.every((h, i) => h.items.length === was[c.floor][i].items.split(',').filter(Boolean).length) && !c.blessing);
  const fresh = []; keepTrail(fresh, squadCopy(make(), 1), back); keepTrail(fresh, squadCopy(make(), 2), back);
  ok('falling early leads back to floor 1', fresh[0].floor === 1); }

{ const p = { ...emptyProgress(), seeker: true }, trail = [{ floor: 4 }], at = (used, floor = 9, day = 5) => resurrectOffer(p, R, trail, { floor, used }, day);
  ok('a Seeker owner is offered it', at(0).floor === 4 && at(0).left === R.resurrect.seekerPerDay);
  ok('once per run', at(R.resurrect.maxPerRun) === null);
  ok('not on floor 1', at(0, 1) === null);
  for (let i = 0; i < R.resurrect.seekerPerDay; i++) spendToken(p, R, 'resurrect', 5);
  ok('the free one is gone until tomorrow', at(0) === null && at(0, 9, 6) !== null);
  ok('the free rerolls are counted apart', dailyRerolls(p, R, 5) === R.reroll.seekerPerDay && spendReroll(p, R, 5) && tokensLeft(p, R, 'resurrect', 5) === 0);
  p.tokens.resurrect = 1; ok('a kept token works then', at(0).left === 1 && spendToken(p, R, 'resurrect', 5) && !spendToken(p, R, 'resurrect', 5));
  ok('no Seeker, no token = no offer', resurrectOffer(emptyProgress(), R, trail, { floor: 9 }) === null);
  const again = cleanProgress(JSON.parse(JSON.stringify(p)));
  ok('the save keeps what was used', again.tokens.resurrectDay === 5 && again.tokens.resurrectUsed === R.resurrect.seekerPerDay); }

{ const s = make(), rs = newRunStats(s.heroes), foe = { side: 'enemy', def: { id: 'x', name: 'X' } }, h = s.heroes[0];
  countEvents(rs, [{ type: 'death', unit: { side: 'enemy', def: { id: 'b', name: 'B', boss: true } }, killer: h }, { type: 'death', unit: h, killer: foe }], { floor: 23 });
  const n = make(); standUp(rs);
  ok('the new squad goes on with the same stats', n.heroes.every((u) => rs.heroes[u.uid] && rs.heroes[u.uid].id === u.def.id));
  const sum = finishRun(rs, n.heroes, { floor: 23, kills: 1, ms: 1 });
  ok('kills and bosses stay, who fell where is forgotten', sum.heroes[0].kills === 1 && sum.bosses.length === 1 && sum.heroes[0].killer === null);
  // The deepest floor each hero got to stays theirs, wherever the run ends after that.
  const [a, b] = finishRun(rs, n.heroes, { floor: 23, at: 19, kills: 1, ms: 1 }).heroes;
  ok('a hero who fell deeper before keeps that floor for the records', a.reached === 23 && a.fellFloor === 19);
  ok('one who had not fallen there does not get it', b.reached === 19);
  countEvents(rs, [{ type: 'death', unit: n.heroes[0], killer: foe }], { floor: 21 }); standUp(rs);
  ok('a second resurrection does not lower it', finishRun(rs, n.heroes, { floor: 23, at: 20, kills: 1, ms: 1 }).heroes[0].reached === 23);
  const p = recordRun(emptyProgress(), { floor: 23, kills: 1, heroStats: [a, b] }), rec = p.stats.heroRecords;
  ok('the hero records use it', rec[a.id].bestFloor === 23 && rec[a.id].floors === 22 && rec[b.id].bestFloor === 19);
  ok('...and a checkpoint keeps it', checkpointRun(emptyProgress(), { floor: 23, heroStats: [a] }).pendingRun.heroStats[0].reached === 23); }
