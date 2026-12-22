// GAMBLE ALTAR rules (session 77, user's design; no Phaser). One bet per visit, a flip (rooms.json
// kinds.altar `winChance`; the sheet shows `shownChance`, 50 / 50: a hidden bit of luck for the player, user): win = pick 1 of 3 items of the bet's rarity; lose = EVERY living hero loses the bet's
// `losePercent` of max health (BattleState.betLoss, never kills). Scene: src/scenes/GambleScene.js + roomMethods.
export const betFor = (rules, id) => rules.bets.find((b) => b.id === id) || null;

// Does this bet win? (decided here; the wheel only shows it)
export const flipWins = (rules, rng = Math.random) => rng() < rules.winChance;

// Where the wheel stops (degrees, 0..360) so a GOLD quarter is under the pin for a win, a RED one for a loss. The
// wheel's art (roomProps.wheel): gold quarters top-right and bottom-left, red ones top-left and bottom-right; the pin
// is at the top. A point at angle a (clockwise from the right) ends at a + stop, so the pin (-90) shows the point
// -90 - stop: gold centres (-45, 135) need stop 315 or 135, red centres (-135, 45) need 45 or 225. `wobble` degrees
// either way keep it from always stopping dead centre (less than 45: it never crosses a line).
export function wheelStop(win, rules, rng = Math.random) {
  const stops = win ? [135, 315] : [45, 225];
  return stops[rng() < 0.5 ? 0 : 1] + (rng() * 2 - 1) * Math.min(rules.wheelWobble, 40);
}

// Which colour is under the pin when the wheel stands at `angle` (for the test): 'gold' or 'red'.
export function colourAtPin(angle) {
  const a = (((-90 - angle) % 360) + 360) % 360; // the wheel's own angle under the pin, 0..360
  return (a > 270 || (a > 90 && a < 180)) ? 'gold' : 'red';
}
