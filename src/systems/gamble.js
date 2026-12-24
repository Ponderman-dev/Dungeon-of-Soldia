// GAMBLE ALTAR rules (session 77, user's design; no Phaser). One bet per visit, a flip (rooms.json
// kinds.altar: each bet's own `winChance`, shown on the sheet): win = pick 1 of 3 items of the bet's rarity; lose = EVERY living hero loses the bet's
// `losePercent` of max health (BattleState.betLoss, never kills). Scene: src/scenes/GambleScene.js + roomMethods.
export const betFor = (rules, id) => rules.bets.find((b) => b.id === id) || null;

// Does this bet win? (decided here; the wheel only shows it)
export const flipWins = (bet, rng = Math.random) => rng() < bet.winChance;

// The odds the bet sheet shows, in whole percent: always the real ones.
export const betOdds = (bet) => {
  const win = Math.round(bet.winChance * 100);
  return { win, lose: 100 - win };
};

// Where the wheel stops (degrees, 0..360) so a STAR slice is under the pin for a win, a SKULL slice for a loss.
// The wheel's art (roomProps.wheel): stars up and down, skulls left and right, split by the diagonals; the pin
// is at the top. So stop 0 or 180 = star, 90 or 270 = skull, and the symbol under the pin stands (nearly) upright.
// `wobble` degrees either way keep it from always stopping dead centre (small, so it is never close to a line).
export function wheelStop(win, rules, rng = Math.random) {
  const stops = win ? [0, 180] : [90, 270];
  return stops[rng() < 0.5 ? 0 : 1] + (rng() * 2 - 1) * Math.min(rules.wheelWobble, 40);
}

// Which slice is under the pin when the wheel stands at `angle` (for the test): 'star' or 'skull'.
export function sliceAtPin(angle) {
  const a = (((-90 - angle) % 360) + 360) % 360; // the wheel's own angle under the pin, 0..360
  return ((a > 45 && a < 135) || (a > 225 && a < 315)) ? 'star' : 'skull';
}
