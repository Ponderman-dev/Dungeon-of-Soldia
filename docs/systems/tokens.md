# Reroll tokens (2026-12-25)

One token swaps the ITEM cards of a reward screen for new ones, once per screen. Numbers: `src/data/tokens.json`,
rules: `src/systems/tokens.js` (no Phaser), tests: `scripts/tests/tokens.test.mjs`.
Tokens are plain numbers in the save (user: not NFTs). Nothing is sold yet (plan: `docs/seeker-plan.md`).

- **Earned:** every `floorsPerToken` (50) floors cleared, all runs added up, rooms count too. Counted when the squad walks
  on (`goToNextFloor` > `bankFloor`), a gold "+1 Reroll token" shows over a hero. These keep.
  A save from before tokens gets its `stats.totalFloors` counted once.
- **Daily quests:** all 3 done = 1 more (`quests.md`).
- **Seeker owner:** `seekerPerDay` (3) free ones a day (phone's day, `looks.js localDay`), used first, unused ones do not
  add up. `progress.seeker` is false for everyone until the wallet check sets it.
- **Limits:** once per screen, `maxPerRun` (5) per run (`state.rerollsUsed`).
- **New cards** (`rerollCards`): same rules as the old ones (floor odds, elite bump, boss / mimic / wheel rarities), never
  one of the cards just shown. The Shared Potion and a skill book card stay. A `oncePerRun` item that was rerolled away is gone.
- **Which screens:** every item pick (fights, bosses, chests, mimic, Monster House, puzzle, wheel): the ones that give
  `openRewardSheet` a `roll`. Not the golden book, the Skill Dealer or the Merchant's trade.
- **Button** (`RewardScene.drawReroll`): right of CHOOSE A REWARD (user), with how many are left; dim with the reason when
  it can't be used. Tall and narrow (user): icon on top, words under it. The banner and title then stand left. No token left = no button (user), and none on a new
  player's first run (HOW TO PLAY): the title is centred then.
- **The effect** (user: keep it neat): the button's arrows spin with a few gold sparks (`src/data/tokenFx.json` `reroll`); the cards slide out and the new
  ones rise in with the reward screen's ORIGINAL moves. No bursting / flipping cards (tried, refused).
- **Trying it:** TEST tools > `+5 reroll tokens` and `Seeker owner on / off` (next reward screen). Not in store builds.
- **Balance:** `node scripts/tests/curve.mjs 1 smart rerolls=5` (the bot rerolls when all item cards are common).
- **Before selling them:** show the rarity chances by the button (loot box rules), check the store's rules.
- **Phone's date (2026-12-26):** a new day = only a LATER date (`looks.js isNewDay`, also for daily quests), so flipping the date
  back and forth gives nothing. A saved day over `CLOCK_BACK_DAYS` (2) ahead of today is mended on load (`progress.js mendDays`).
  Setting the date ever further AHEAD still works: only a server can stop that.
