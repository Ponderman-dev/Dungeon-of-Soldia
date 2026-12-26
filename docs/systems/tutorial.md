# HOW TO PLAY tutorial (session 75)

User: 'How to play during 5 floors, but only the first time. And also can skip tutorials.' Plain text boxes (no
guide character). Teaches battle controls, rewards, run rules, camp and squad.

- **Tips:** `src/data/tutorial.json` `steps` (in order): `where` (camp / squad / battle / reward), `when` (open,
  fightStart, roomStart, skillReady, pick, assign, clear; `a|b` = either), `floor` (from this floor on, so a tip for a
  floor that was a special room shows on the next fight), `point` (what it spotlights: expedition, begin, grid,
  enemy, skill, hero, floor, cards, heroes, none), `title`, `text`. `rules`: the wait before each moment's tips (`delayMs`), the window sizes (`box`), the
  button words. Change the words there; no code change needed. `rules.room` (user): on the tutorial run floor 4 is
  ALWAYS a Treasure Room (`tutorialRoom`, asked first by `roomMethods.roomKindFor`), so the rooms tip shows on a real one.
- **Rules (no Phaser):** `src/systems/tutorial.js`: `tipsFor` (unseen tips for a screen + moment + floor), `markSeen`
  (the LAST step ends it), `skipTutorial`, `endTutorialRun` (a lost / given-up FIRST run also ends it: first time
  only), `resetTutorial`. Test: `scripts/tests/tutorial.test.mjs`.
- **Save:** `progress.tutorial = { done, seen }` (`progress.js`). An old save without it counts as done if it has
  played a run (existing players never see it); Settings DELETE SAVE = new player = tutorial again.
- **Drawing:** `src/scenes/TutorialScene.js` (scene 'Tutorial', in main.js): a shade, one window (TIP n / all, title,
  text, GOT IT, SKIP TUTORIAL) and a bobbing gold pixel arrow; the tips of one moment show one after another.
  `showTips(scene, where, when, { floor, pointAt, stillOk, then })` waits `delayMs`, PAUSES the screen under it, shows
  the tips, resumes it, then runs `then`. It also copies the new `tutorial` into the screen's own `progress` copy
  (SquadScene saves its copy later). Never on demo pages (`VITE_DEMO`).
- **SPOTLIGHT (user: 'highlight and show the drag; a skill tip should highlight that skill'):** each screen's
  `pointAt(kind)` returns a target `{ holes, arrow, tap, drag: { from, to } }`. The shade is cut around the holes
  (`shadeBands`, plain rects, works on any renderer) with a pulsing gold frame; a TOUCH HAND shows the move: it
  taps (`tap`: press + ripple ring) or drags (`drag`: presses the hero, slides along gold dashes onto the nearest enemy,
  lets go with a ripple), looping (`TutorialScene.update`). The window goes where it covers no target (`boxSpot`).
  Look numbers: `rules.highlight`. Targets: camp EXPEDITION (tap), squad tile grid + BEGIN DESCENT (tap), the enemy
  nearest the middle (tap), the READY skill button (tap), hero -> enemy (drag), a clear floor spot (tap), the 3
  reward cards, the hero rows that can take the item.
- **THE HAND (user picked A: White glove, from 3 options + the old white dot on the review page):** a pixel map in
  `tutorial.json rules.hand` (rows, colours, `tip` = the fingertip pixel that sits on the target), made into the
  texture `tutHand` at 2 screen px per art px. It comes in from below-right (`highlight.comePx`), presses 2 px down,
  a white ring ripples out. The other options were deleted after the pick.
- **Hooks:** camp `BaseScene.campTips` (create / arrive); squad `SquadScene.squadTips` (create / arrive); battle
  `src/scenes/battle/tutorialHooks.js` (mixed into BattleScene): `startFighting` -> fightStart + `tutorialWatch`
  (arms the skill tip), `update` -> `tutorialTick` (first ready skill), `roomMethods.startRoom` -> roomStart,
  `results.showReward` -> clear (the last tip, before the reward screen); `RewardScene` create -> pick,
  `chooseCard` -> assign; `results.onLoss` -> `endTutorialRun`. A TEST floor jump shows no tips.
- **TEST:** the TEST tools panel has 'Replay HOW TO PLAY (back to camp)': resets the save's tutorial, drops the run,
  opens the camp.
- A step with `low: true` has its two buttons side by side (a lower window); a target's `keep` rects are covered last of all
  (`pick`: the reward cards' names; 2026-12-26).
