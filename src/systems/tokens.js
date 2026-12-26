// REROLL and RESURRECTION TOKENS (no Phaser; numbers in data/tokens.json, docs/systems/tokens.md). A reroll swaps the item
// cards of a reward screen for new ones, once per screen; a resurrection: systems/resurrection.js. The save keeps `tokens`:
// reroll = tokens that keep (earned, later also bought), floors = floors cleared since the last earned one,
// day / used = how many of the Seeker owner's free daily ones went today; resurrect, resurrectDay, resurrectUsed = the same.
import { localDay, isNewDay } from './looks.js';
import { isSeeker } from './seeker.js';

// Two kinds of token, the same way of counting; the fields of `tokens` each one uses:
const FIELDS = { reroll: { kept: 'reroll', day: 'day', used: 'used' }, resurrect: { kept: 'resurrect', day: 'resurrectDay', used: 'resurrectUsed' } };

// The free daily tokens of a kind left today (0 without a Seeker).
export function dailyLeft(progress, rules, kind, day = localDay()) {
  if (!isSeeker(progress)) return 0;
  const t = progress.tokens, F = FIELDS[kind];
  return Math.max(0, rules[kind].seekerPerDay - (isNewDay(t[F.day], day) ? 0 : t[F.used]));
}

// All tokens of a kind the player can use now.
export const tokensLeft = (progress, rules, kind, day = localDay()) => dailyLeft(progress, rules, kind, day) + progress.tokens[FIELDS[kind].kept];

// Takes one token: a daily one first (they do not keep), then a kept one. false = there was none.
export function spendToken(progress, rules, kind, day = localDay()) {
  const t = progress.tokens, F = FIELDS[kind];
  if (dailyLeft(progress, rules, kind, day) > 0) {
    if (isNewDay(t[F.day], day)) Object.assign(t, { [F.day]: day, [F.used]: 0 });
    t[F.used] += 1;
    return true;
  }
  if (t[F.kept] < 1) return false;
  t[F.kept] -= 1;
  return true;
}

export const dailyRerolls = (progress, rules, day) => dailyLeft(progress, rules, 'reroll', day);
export const rerollsLeft = (progress, rules, day) => tokensLeft(progress, rules, 'reroll', day);
export const spendReroll = (progress, rules, day) => spendToken(progress, rules, 'reroll', day);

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

// The cards after a reroll: every ITEM card is replaced, the Shared Potion and a skill book stay. `roll(exclude, count)`
// returns that many new items, none of the `exclude` ids. If the pool runs dry an old card stays.
export function rerollCards(cards, roll) {
  const isItem = (c) => c.kind !== 'potion' && c.kind !== 'book';
  const old = cards.filter(isItem);
  const fresh = roll(old.map((c) => c.id), old.length);
  let i = 0;
  return cards.map((c) => (isItem(c) ? fresh[i++] || c : c));
}
