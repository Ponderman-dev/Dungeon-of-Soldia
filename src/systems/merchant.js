// MERCHANT room rules (session 77, user's design; no Phaser). One visit = ONE trade + ONE swap:
// - trade: give up items worth at least `cost` POINTS (the player picks them, from any heroes; `itemPoints` by rarity:
//   common 1, rare 2, epic 4, legendary 8) for the ONE item of `rarity` shown on the card (rooms.json
//   kinds.merchant.trades: epic for 4 points, legendary for 10); then the player picks who gets it (reward sheet).
//   Points, not a count (user, session 77): a flat '5 items' let junk commons buy a legendary.
// - swap: up to `swapMax` items of one hero move to another living hero.
// The item moves themselves are BattleState.takeItems / moveItems (battle/stats.js). Scene: src/scenes/MerchantScene.js.
import { rollChoices } from './rewards.js';

// How many items the squad could give up (every hero's items, fallen heroes' too: their items do nothing now).
export const squadItemCount = (heroes) => heroes.reduce((n, h) => n + h.items.length, 0);

// The trade offer for `rarity`, or null.
export const tradeFor = (rules, rarity) => rules.trades.find((t) => t.rarity === rarity) || null;

// What one item is worth to the Merchant (by its rarity).
export const itemPoints = (rules, itemDefs, id) => rules.itemPoints[(itemDefs[id] || {}).rarity] ?? 0;

// What some items are worth together (ids).
export const pointsOf = (rules, itemDefs, ids) => ids.reduce((n, id) => n + itemPoints(rules, itemDefs, id), 0);

// What the whole squad could pay (every hero's items, fallen heroes' too).
export const squadPoints = (rules, itemDefs, heroes) => pointsOf(rules, itemDefs, heroes.flatMap((h) => h.items));

// Can the squad pay for this trade?
export const canTrade = (rules, itemDefs, heroes, rarity) => { const t = tradeFor(rules, rarity); return !!t && squadPoints(rules, itemDefs, heroes) >= t.cost; };

// Can one more item be added to the payment? Only while the points chosen are still short of the cost (the last
// item may go over it; nothing after that).
export const canAddPayment = (rules, chosenPoints, rarity) => chosenPoints < tradeFor(rules, rarity).cost;

// The random item a trade gives: one item of exactly `rarity` (drop weights apply, like a reward card), or null.
export function merchantItem({ itemDefs, heroes, rewardRules, rarity, rng = Math.random, offered = null }) {
  const odds = Object.fromEntries(Object.keys(rewardRules.rarityOdds[0].odds).map((r) => [r, r === rarity ? 100 : 0]));
  const [item] = rollChoices({ itemDefs, count: 1, heroes, rules: rewardRules, odds, rng, offered });
  return item && item.rarity === rarity ? item : null;
}

// A swap is allowed from any hero with items (a fallen hero's too) to another LIVING hero, 1..swapMax items.
export const canSwap = (rules, from, to, count) => !!from && !!to && from !== to && to.alive && count >= 1 && count <= rules.swapMax && count <= from.items.length;
