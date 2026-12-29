# Quests (2026-12-26, replaced the sample leaderboard)

Camp > QUESTS. Skins, Genesis skins, banners and tokens are earned by playing; everything has a progress bar. Rules: `src/systems/quests.js`
(no Phaser), numbers + words + layout: `src/data/quests.json`, page: `src/scenes/QuestsScene.js`, tests: `scripts/tests/quests.test.mjs`.

- **Counters:** goals read what the save counts anyway (`stats`, `deeds`, `stats.heroRecords[hero].kills` / `.floors`). `floors` = floors that hero
  walked alive, new here. `progress.quests` holds only: `used` (paid-out part of repeating quests), the day's quests, `news`.
- **Free skins:** kills with that hero, a different goal per hero, because heroes kill at very different speeds (median per bot run: Rogue 135,
  Cleric 20). First skin = about 5 good runs, second = 3x. A new free skin needs a goal in `skins` (the test says so).
- **Champion skins** (user, 2026-12-29: 'beat morthul with the hero'): beat Morthul once with that hero STILL STANDING when he falls (`champion` in quests.json).
  Counted in `stats.heroBosses[hero][boss]` (runStats.js notes who stands at each boss death; every boss is kept). A look with `earned: true` follows this rule and is never sold.
  In shop.json since 2026-12-29 (all ten); shown on SKINS as pages of their own titled CHAMPIONS, and on the hero page. The big 'next skin' shows them only after the free ones. Old saves: earlier wins are not known per hero, so they start at 0.
- **Genesis skins:** Seeker owners only: 200 floors with that hero; `gift` (Genesis Knight) at once. Play before owning a Seeker counts.
- **Banners:** banners of profile.json that open with an achievement (achievements.json), only shown here.
- **Tokens:** daily quests (3 of a pool of 6, new at midnight, all done = 1 reroll), 50 floors = 1 reroll (tokens.md), 10 bosses = 1 resurrection.
- **Daily quests** are picked from the day's number and counted from when the camp first opens that day (`rollDaily`; only a later date is a new day, see tokens.md).
- **Given by themselves** (`settleQuests`): when a run ends, in the camp, on the page. No COLLECT, so nothing can be missed. Fresh rewards wait in
  `news`: a gold dot on the camp button, then the QUEST DONE window. Kills, bosses and hero floors are saved when the run ends.
- **Page (user's pick C):** next skin big (nearest to done, `nextLook`), today's quests, a tile per kind; a tile opens its page. Store builds hide the
  Seeker tile for non-owners, like the Seeker page. TEST builds can wear every skin elsewhere, but this page shows the true progress.
- **Neat rules** (user: 'make it all neater'): a fact is said once (the goal's number only in the count: 'Beat elites 5 / 5'), icons / words / bars /
  counts each in one column, same back box as the other pages, title in the middle of the SCREEN (user; not of the room beside the back box), a line under the skin cards says what to do, gold frame = worn / in use only.
- **Trying it:** TEST tools > `Quest progress (one good run)`. **Numbers:** `node scripts/dev/quest-pace.mjs` = what a run gives (half a minute).
