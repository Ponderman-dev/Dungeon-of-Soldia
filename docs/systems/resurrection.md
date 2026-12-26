# Resurrection (2026-12-25)

After a defeat the same run goes on 5 floors back, with the squad AS IT WAS THERE. Rules: `src/systems/resurrection.js` (no Phaser),
numbers: `src/data/tokens.json` `resurrect`, words + layout: `src/data/defeat.json` `offer`, tests: `scripts/tests/resurrection.test.mjs`.

- **A true rewind of the squad:** levels, xp, items, skill pages, the fountain's blessing and the once-per-run items are those of the START of
  that floor; all 3 heroes alive with full health. The floors are rolled anew. Fell before floor 6 = back to floor 1.
- **The trail:** `scene.trail` = a copy of the squad at the start of each floor (`roomMethods.beginFloor`), the last `floorsBack` + 1 kept.
- **What is NOT rewound:** kills, bosses, time, used rerolls, the run's code. The deepest floor reached still counts (`scene.fellAt`, `reached()`: best
  floor, unlocks, game over page), and floors walked again give no reroll-token progress (`bankFloor`).
- **When it is offered:** the defeat screen shows RESURRECT only with a token (user's rule for tokens: none = no button). Once per run (`maxPerRun`), not on floor 1, not
  after GIVE UP, not on the HOW TO PLAY run. The button under it is then END RUN.
- **Tokens:** a Seeker owner has 1 free a day (`seekerPerDay`); kept ones = `tokens.resurrect` in the save (one per 10 bosses beaten: `quests.md`; later sold).
- **How it runs:** `results.js` onLoss (offer?) > `resurrect()` spends the token and restarts BattleScene with the registry's `resurrect`; `create()` puts
  the squad and the run back. Without it `endRun()` records the run. Closing the app on the defeat screen = the run is recorded as usual at the next start.
- **The look** (`scenes/battle/resurrectShow.js`, numbers `src/data/tokenFx.json` `resurrect`; the first version with light beams, a gold button and a crash landing was
  'too grand'): a plain box button with a gold line; the graves sink away and the heroes stand up, the screen goes black and the
  floor number runs back (picked by the user out of 3), then the squad walks in as on every floor.
- **Trying it:** TEST tools > `+1 resurrection`, `Squad falls now`.
- **Hero floors (2026-12-26):** `standUp()` keeps each hero's `deepest` floor; `finishRun` gives `reached` (deepest, for hero
  records, Genesis floors, the 'all reach' medals) beside `fellFloor` (where they fell this time, shown on the page).
