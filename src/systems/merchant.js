// MERCHANT room rules (session 77, user's design; no Phaser). One visit = ONE trade + ONE swap:
// - trade: give up `cost` items (the player picks them, from any heroes) for ONE random item of `rarity`
//   (rooms.json kinds.merchant.trades: epic for 3, legendary for 5); then the player picks who gets it (reward sheet).
// - swap: up to `swapMax` items of one hero move to another living hero.
// The item moves themselves are BattleState.takeItems / moveItems (battle/stats.js). Scene: src/scenes/MerchantScene.js.
import { rollChoices } from './rewards.js';

// How many items the squad could give up (every hero's items, fallen heroes' too: their items do nothing now).
export const squadItemCount = (heroes) => heroes.reduce((n, h) => n + h.items.length, 0);

// The trade offer for `rarity`, or null.
export const tradeFor = (rules, rarity) => rules.trades.find((t) => t.rarity === rarity) || null;

// Can the squad pay for this trade?
export const canTrade = (rules, heroes, rarity) => { const t = tradeFor(rules, rarity); return !!t && squadItemCount(heroes) >= t.cost; };

// The random item a trade gives: one item of exactly `rarity` (drop weights apply, like a reward card), or null.
export function merchantItem({ itemDefs, heroes, rewardRules, rarity, rng = Math.random, offered = null }) {
  const odds = Object.fromEntries(Object.keys(rewardRules.rarityOdds[0].odds).map((r) => [r, r === rarity ? 100 : 0]));
  const [item] = rollChoices({ itemDefs, count: 1, heroes, rules: rewardRules, odds, rng, offered });
  return item && item.rarity === rarity ? item : null;
}

// A swap is allowed from any hero with items (a fallen hero's too) to another LIVING hero, 1..swapMax items.
export const canSwap = (rules, from, to, count) => !!from && !!to && from !== to && to.alive && count >= 1 && count <= rules.swapMax && count <= from.items.length;
