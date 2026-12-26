// Reroll tokens (systems/tokens.js, tokens.json): earning, the Seeker owner's daily ones, limits, the new cards, the save.
import fs from 'fs';
import { rerollsLeft, dailyRerolls, bankFloors, floorsToNext, rerollState, spendReroll, rerollCards } from '../../src/systems/tokens.js';
import { rollChoices } from '../../src/systems/rewards.js';
import { emptyProgress, cleanProgress, mendDays } from '../../src/systems/progress.js';
import { frozenItems } from './util.mjs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const R = r('tokens.json'), rw = r('rewards.json'), { floorsPerToken: N, seekerPerDay: D, maxPerRun: M } = R.reroll;

{ const p = emptyProgress();
  ok('a new player has no rerolls', rerollsLeft(p, R, 1) === 0 && rerollState(p, R, {}, 1).why === 'none' && !spendReroll(p, R, 1));
  let got = 0; for (let i = 0; i < N - 1; i++) got += bankFloors(p, R);
  ok('one floor short: no token yet', got === 0 && floorsToNext(p, R) === 1);
  ok('the last floor gives one, and the count starts again', bankFloors(p, R) === 1 && rerollsLeft(p, R, 1) === 1 && floorsToNext(p, R) === N);
  ok('spending takes it', spendReroll(p, R, 1) && rerollsLeft(p, R, 1) === 0); }
{ const p = { ...emptyProgress(), seeker: true }; p.tokens.reroll = 2;
  ok('a Seeker owner has the daily ones on top', dailyRerolls(p, R, 5) === D && rerollsLeft(p, R, 5) === D + 2);
  spendReroll(p, R, 5);
  ok('the daily ones go first', p.tokens.reroll === 2 && rerollsLeft(p, R, 5) === D + 1);
  while (dailyRerolls(p, R, 5)) spendReroll(p, R, 5);
  spendReroll(p, R, 5);
  ok('...then the kept ones', p.tokens.reroll === 1);
  ok('the next day is full again, and unused ones do not add up', dailyRerolls(p, R, 6) === D && dailyRerolls(p, R, 9) === D);
  spendReroll(p, R, 6); ok('...and counts from there', dailyRerolls(p, R, 6) === D - 1);
  while (dailyRerolls(p, R, 6)) spendReroll(p, R, 6);
  ok('the date turned back gives nothing, and forward again neither', dailyRerolls(p, R, 5) === 0 && (p.tokens.reroll = 1) && spendReroll(p, R, 5) && dailyRerolls(p, R, 6) === 0);
  { const q = { ...emptyProgress(), seeker: true }; for (let i = 0; i < D; i++) spendReroll(q, R, 900); q.quests.day = 900; mendDays(q, 100);
    ok('a clock once set far ahead does not lock the tokens and quests', q.tokens.day === 100 && q.quests.day === 100 && dailyRerolls(q, R, 100) === 0 && dailyRerolls(q, R, 101) === D);
    q.tokens.day = 101; mendDays(q, 100); ok('...one day back (travel) changes nothing', q.tokens.day === 101); }
  p.seeker = false; ok('no Seeker = no daily ones', dailyRerolls(p, R, 9) === 0); }
{ const p = emptyProgress(); p.tokens.reroll = 99;
  ok('once per reward screen', rerollState(p, R, { usedHere: true }).why === 'used');
  ok('a run has a limit', rerollState(p, R, { usedThisRun: M }).why === 'run' && rerollState(p, R, { usedThisRun: M - 1 }).can); }
{ const itemDefs = Object.fromEntries(Object.entries(frozenItems()).map(([id, d]) => [id, { id, ...d }])), heroes = r('heroes.json').slice(0, 3).map((def) => ({ def, alive: true, items: [], hp: 1, maxHp: 1 }));
  const roll = (extra) => rollChoices({ itemDefs, rules: rw, floor: 20, count: 3, heroes, ...extra });
  let same = 0, short = 0, boss = 0, kept = 0;
  const potion = { id: 'p', kind: 'potion' }, book = { id: 'b', kind: 'book' };
  for (let i = 0; i < 400; i++) {
    const old = roll(), now = rerollCards(old, (exclude, count) => roll({ exclude, count }));
    if (now.some((c) => old.includes(c))) same++;
    if (new Set(now.map((c) => c.id)).size !== 3) short++;
    const b = rerollCards(roll({ rarities: rw.bossRarities }), (exclude, count) => roll({ exclude, count, rarities: rw.bossRarities }));
    if (b.map((c) => c.rarity).join() !== rw.bossRarities.join()) boss++;
    const mix = [old[0], book, old[1], potion], m = rerollCards(mix, (exclude, count) => roll({ exclude, count }));
    if (m[1] !== book || m[3] !== potion || m[0] === old[0] || m[2] === old[1] || m.length !== 4) kept++;
  }
  ok('3 different new items, never one of the old cards', same === 0 && short === 0, `${same} ${short}`);
  ok('a boss reward keeps its rarities', boss === 0);
  ok('the potion and a skill book stay where they are', kept === 0);
  ok('nothing left to roll: the old card stays', rerollCards([{ id: 'x' }], () => [])[0].id === 'x'); }
{ const old = JSON.parse(JSON.stringify(emptyProgress())); delete old.tokens; delete old.seeker; old.stats.totalFloors = N * 2 + 3;
  const p = cleanProgress(old); 
  ok('an older save gets its floors so far counted', bankFloors(p, R) === 2 && p.tokens.floors === 4);
  const again = cleanProgress(JSON.parse(JSON.stringify(p)));
  ok('...only once', bankFloors(again, R) === 0 && again.tokens.reroll === 2);
  const bad = cleanProgress({ tokens: { reroll: 'many', floors: -4, day: null }, seeker: 'yes' });
  ok('a damaged save is safe', Object.values(bad.tokens).every((v) => v === 0) && bad.seeker === false); }
