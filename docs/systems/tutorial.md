# HOW TO PLAY tutorial (session 75)

User: 'How to play during 5 floors, but only the first time. And also can skip tutorials.' Plain text boxes (no
guide character). Teaches battle controls, rewards, run rules, camp and squad.

- **Tips:** `src/data/tutorial.json` `steps` (in order): `where` (camp / squad / battle / reward), `when` (open,
  fightStart, roomStart, skillReady, pick, assign, clear; `a|b` = either), `floor` (from this floor on, so a tip for a
  floor that was a special room shows on the next fight), `point` (arrow target: expedition, begin, enemy, skill, hero,
  floor, none), `title`, `text`. `rules`: the wait before each moment's tips (`delayMs`), the window sizes (`box`), the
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
- **Hooks:** camp `BaseScene.campTips` (create / arrive); squad `SquadScene.squadTips` (create / arrive); battle
  `src/scenes/battle/tutorialHooks.js` (mixed into BattleScene): `startFighting` -> fightStart + `tutorialWatch`
  (arms the skill tip), `update` -> `tutorialTick` (first ready skill), `roomMethods.startRoom` -> roomStart,
  `results.showReward` -> clear (the last tip, before the reward screen); `RewardScene` create -> pick,
  `chooseCard` -> assign; `results.onLoss` -> `endTutorialRun`. A TEST floor jump shows no tips.
- **TEST:** the TEST tools panel has 'Replay HOW TO PLAY (back to camp)': resets the save's tutorial, drops the run,
  opens the camp.
