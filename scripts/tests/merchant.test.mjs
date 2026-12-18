// MERCHANT room (session 77): trades give up items for one random item of a rarity, swaps move items between heroes,
// the room only comes from its own fromFloor. Rules: src/systems/merchant.js + BattleState.takeItems / moveItems.
import fs from 'fs';
import { noPerks, frozenItems } from './util.mjs';
import BattleState from '../../src/systems/BattleState.js';
import { loadItems } from '../../src/systems/items.js';
import { roomForFloor } from '../../src/systems/rooms.js';
import { squadItemCount, tradeFor, canTrade, merchantItem, canSwap } from '../../src/systems/merchant.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const rooms = r('rooms.json'), M = rooms.kinds.merchant, dungeon = r('dungeons.json').A, rw = r('rewards.json');
const itemDefs = loadItems(frozenItems());
const heroDefs = noPerks(r('heroes.json'));
const mk = () => new BattleState({ heroDefs: ['knight', 'rogue', 'archer'].map((id) => heroDefs.find((h) => h.id === id)), enemyDefs: r('enemies.json'), itemDefs, statusDefs: r('statuses.json'), skillDefs: r('skills.json'), rules: r('combat.json'), damageTypes: r('damageTypes.json'), leveling: r('leveling.json') });

ok('trades: an epic for 3 items, a legendary for 5', tradeFor(M, 'epic').cost === 3 && tradeFor(M, 'legendary').cost === 5);
{
  const s = mk(); const [k, ro, ar] = s.heroes;
  const stat = Object.values(itemDefs).find((it) => it.type === 'stat' && it.effects.some((e) => e.stat === 'attack'));
  s.giveItem(k.uid, stat.id); s.giveItem(k.uid, stat.id); s.giveItem(ro.uid, stat.id);
  ok('the squad\'s item count', squadItemCount(s.heroes) === 3);
  ok('3 items pay for an epic, not a legendary', canTrade(M, s.heroes, 'epic') && !canTrade(M, s.heroes, 'legendary'));
  const atk = k.stats.attack;
  const ids = s.takeItems([{ uid: k.uid, index: 0 }, { uid: ro.uid, index: 0 }]);
  ok('takeItems removes exactly the picked copies', ids.length === 2 && k.items.length === 1 && ro.items.length === 0);
  ok('...and the hero\'s stats drop with them', k.stats.attack < atk);
  const before = ar.stats.attack;
  const moved = s.moveItems(k.uid, [0], ar.uid);
  ok('moveItems moves the item to the other hero', moved[0] === stat.id && k.items.length === 0 && ar.items.length === 1 && ar.stats.attack > before);
  ok('a swap needs a living receiver and 1..swapMax items', canSwap(M, ar, k, 1) && !canSwap(M, ar, k, 0) && !canSwap(M, ar, ar, 1) && !canSwap(M, ar, k, M.swapMax + 1));
  k.alive = false;
  ok('...never to a fallen hero', !canSwap(M, ar, k, 1));
}
{
  const s = mk(); let good = true;
  for (const rarity of ['epic', 'legendary']) for (let i = 0; i < 40; i++) { const it = merchantItem({ itemDefs, heroes: s.heroes, rewardRules: rw, rarity }); if (!it || it.rarity !== rarity) good = false; }
  ok('the traded item is always of the bought rarity', good);
}
{
  const R = { ...rooms, kinds: { ...rooms.kinds, merchant: { ...M, weight: M.weight || 15 } } }; // the check works while the room is switched off too
  let before = 0, after = 0;
  for (let i = 0; i < 4000; i++) {
    if (roomForFloor(R, dungeon, 5) === 'merchant') before++;
    if (roomForFloor(R, dungeon, M.fromFloor + 1) === 'merchant') after++;
  }
  ok('no Merchant before its fromFloor, and it comes after', before === 0 && after > 0, `${before} / ${after}`);
}

// The room's look: the Merchant prop and every decoration sprite of its room exist (roomProps.json).
{
  const RP = r('roomProps.json');
  const missing = (RP.decor.rooms.merchant.items || []).filter(([name]) => !RP.decor.sprites[name]).map(([n]) => n);
  ok('the Merchant prop and its room decorations exist', !!RP.merchant && !!RP.merchant.parts.body && missing.length === 0, missing.join(','));
}
