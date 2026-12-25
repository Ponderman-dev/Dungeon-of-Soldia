// REROLL TOKENS (no Phaser; numbers in data/tokens.json, docs/systems/tokens.md). One token swaps the item cards of a
// reward screen for new ones, once per screen. The save keeps `tokens`:
// reroll = tokens that keep (earned, later also bought), floors = floors cleared since the last earned one,
// day / used = how many of the Seeker owner's free daily ones went today.
import { localDay } from './looks.js';

// Is this a Seeker owner? Off for everyone until the wallet check exists (docs/seeker-plan.md); test tools can switch it.
export const isSeeker = (progress) => progress.seeker === true;

// The free daily tokens left today (0 without a Seeker).
export function dailyRerolls(progress, rules, day = localDay()) {
  if (!isSeeker(progress)) return 0;
  const t = progress.tokens;
  return Math.max(0, rules.reroll.seekerPerDay - (t.day === day ? t.used : 0));
}

// All tokens the player can use now.
export const rerollsLeft = (progress, rules, day = localDay()) => dailyRerolls(progress, rules, day) + progress.tokens.reroll;

// `n` more floors were cleared: every floorsPerToken floors give a token. Returns how many tokens that gave.
export function bankFloors(progress, rules, n = 1) {
  const t = progress.tokens, per = rules.reroll.floorsPerToken;
  t.floors += n;
  const got = Math.floor(t.floors / per);
  t.floors -= got * per;
  t.reroll += got;
  return got;
}

// Floors still to clear for the next earned token.
export const floorsToNext = (progress, rules) => Math.max(1, rules.reroll.floorsPerToken - progress.tokens.floors);

// What the reward screen's button may do: { can, left, why } (why = 'used' on this screen / 'run' limit / 'none' left).
export function rerollState(progress, rules, { usedHere = false, usedThisRun = 0 } = {}, day = localDay()) {
  const left = rerollsLeft(progress, rules, day);
  const why = usedHere ? 'used' : usedThisRun >= rules.reroll.maxPerRun ? 'run' : left < 1 ? 'none' : null;
  return { can: !why, left, why };
}

// Takes one token: a daily one first (they do not keep), then a kept one. false = there was none.
export function spendReroll(progress, rules, day = localDay()) {
  const t = progress.tokens;
  if (dailyRerolls(progress, rules, day) > 0) {
    if (t.day !== day) Object.assign(t, { day, used: 0 });
    t.used += 1;
    return true;
  }
  if (t.reroll < 1) return false;
  t.reroll -= 1;
  return true;
}

// The cards after a reroll: every ITEM card is replaced, the Shared Potion and a skill book stay. `roll(exclude, count)`
// returns that many new items, none of the `exclude` ids. If the pool runs dry an old card stays.
export function rerollCards(cards, roll) {
  const isItem = (c) => c.kind !== 'potion' && c.kind !== 'book';
  const old = cards.filter(isItem);
  const fresh = roll(old.map((c) => c.id), old.length);
  let i = 0;
  return cards.map((c) => (isItem(c) ? fresh[i++] || c : c));
}
