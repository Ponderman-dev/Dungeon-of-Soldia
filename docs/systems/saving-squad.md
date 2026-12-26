# Saving, unlocks, squad select

progress.js, unlocks.json, SquadScene.
Moved out of CLAUDE.md (2026-10-17). Keep this file up to date when the system changes.

- **Saving and unlocks (Phase F):** `src/systems/progress.js` (no Phaser) saves to localStorage key `dungeon-of-soldia-save-v1`: stats (`bestFloor`, `totalKills`, `totalFloors` = floors cleared, `runs`), `seenUnlocked` (for the NEW tag), `unlockAll` (toggle), `lastSquad`. Every storage call is wrapped (blocked/damaged storage = fresh start, never a crash; tests inject a fake storage). SAVE CLEANING (session 51): `loadProgress` runs `cleanProgress()`: every field is type-checked (wrong type = the new-player value), counters are whole numbers 0..1e12, lists keep only strings, `lastSquad` max 3, profile values strings (max 40 letters); the Profile page also falls back to the default hero for an unknown hero id (test `save-clean.test.mjs`). FOR A FUTURE SERVER / WALLET: the save is the player's own file, so gems, looks, best floor, kills, runs (= unlocks) and achievements can all be edited by hand; anything worth money or shown on a leaderboard must be checked by the server, never trusted from the save. A run is saved when the squad is defeated (`recordRun`: floor reached, `BattleState.kills`). Hero unlocks live in `src/data/unlocks.json`: Knight, Rogue, Archer start unlocked, every other hero has ITS OWN goal (see HERO GOALS below). The toggle "Unlock every hero (test)" on the squad screen unlocks all (saved). SQUAD SELECT (`SquadScene`, scene 'Squad', rebuilt from the user's sketch, then SIMPLIFIED on request: one short top line; slots = a soft floor shadow (empty: a faint pale ring and '+'), hero name BELOW the shadow and a small 'Send back' pill under each filled slot; the bench is just heroes in a row on the floor with soft shadows (no boxes), pager dots and arrows; small RANDOM pill (no screen flash), tiny test toggle; locked heroes are black shapes named '? ? ?'): drawn as the dungeon's entrance room (brick wall, door with torches). All 10 heroes stand on a purple BENCH strip at the bottom (drag left/right or tap the arrows to scroll; locked heroes are dark shapes named 'Locked'). Tap a hero = a big DETAILS CARD (portrait, role + type, summary, team perk, passive, attack/support skill with cooldowns, TIPS; heroes.json `role`, `summary`, `tips`) with CHOOSE THIS HERO (walks up to the first empty orange SLOT), SEND BACK TO BENCH (for a hero in a slot; tap a slot hero to open its card), LOCKED (shows the requirement + progress) or, when the squad is full, CHOOSE anyway: the hero in the LAST slot walks back to the bench and the new one takes its place (user's choice; a line says who goes back). Slots: `src/systems/squadSlots.js` (slot order = battle order left/middle/right; test `squad-slots.test.mjs`). The game opens on it and returns to it after every defeat (last run line + NEW heroes); the last squad starts in the slots. RANDOM SQUAD swaps in 3 random unlocked heroes (they walk). When all 3 slots are filled a pulsing BEGIN DESCENT button appears over the door: the squad walks into the glowing door one by one, the screen fades and the run starts (registry `squadIds`, read by BattleScene). The old TEST squad button is gone; instead DebugScene has a yellow "TEST: restart run" button (under the auto-reward button, always on top) that gives up the current run (nothing saved) and goes back to the squad screen (`scene.run('Squad')`, not `start`, so the debug scene stays alive). Tests: `progress.test.mjs`.
- **HERO GOALS (session 79, user's pick: 'real' goals that fit each hero; the old ones opened 3-4 heroes in one run):** all count over every run.
  Berserker beat Grukk | Mage 15 Fire Imps / Frost Wisps / Storm Sprites | Cleric rest at 3 fountains | Samurai 10 elites |
  Warden (id `warden`, once `bard`: `oldIds.js`) stun or freeze enemies 100 times | Alchemist 40 Puffshrooms / Mushlings | Necromage 100 undead (ids in unlocks.json).
  Two types: `beaten` (+ `ids`) reads the Glossary's `progress.seen.beaten` (a boss also from `stats.bossIds`), so old kills count;
  `deed` reads `progress.deeds` (fountains, elites, controls: new counters, from 0). The counters ride in the Glossary's buffer (`noteEvents` / `noteDeed` ->
  `mergeSeen`, saved at every floor clear and at the end of a run). Each goal holds its own texts (`label`, `tile`, `stat`).
  OLD SAVES: a save without a `kept` list gets one on loading (`keptHeroes`, the frozen `OLD_GOALS`): heroes already open stay open.
  Goals can be met mid-run, so 'newly' (NEW tag) compares with the START of the run (`BattleScene.openAtStart`).
  Pace (60 random + 60 smart bot runs with Knight / Rogue / Archer, typical per run): 6-11 elementals, 5-12 mushrooms, 9-25 undead, 2-8 elites, 18-42 stuns / freezes, 1 fountain; ~90% beat Grukk.
- **Squad screen layout (screen review, after the big entrance gate):** top to bottom: the gate on the wall, the 3 squad slots just in front of it (`SLOTS` y 342 / 392), the hero bench (`BENCH` top 476, feet 620), then BEGIN DESCENT (`BEGIN_Y` 712, only when 3 are picked) right above RANDOM (774) and the test toggle (818). The big buttons sit at the bottom (thumb reach) and nothing covers the gate. Bench heroes FADE near the screen edges while scrolling (`BENCH.fadeFrom` / `fadePx`; user: they popped away at the corners).
- **Entering the dungeon (user):** BEGIN DESCENT opens the big gate (a deep THUMP, cue `gateSlam`), the squad waits 1s, walks in one by one, then a slower fade to black (combat.json `transition.squadEnter`: waitMs, staggerMs, fadeMs).
- **PLAYTEST BUILD (itch.io, 2026-10-20; how to publish: `docs/itch-publish.md`):** `npm run build:itch` (VITE_TESTER=1) makes `itch-page.html` = the game in one file WITHOUT the test things (DebugScene buttons not launched in BootScene, no 'test: unlock every hero' toggle in SquadScene). Upload that file on itch.io as an HTML game (viewport 390x844, mobile friendly, portrait). The 'Choose 3 heroes' box at the top of the squad screen is gone (user); 'Last run: floor N' still shows after a run. The sound on/off button is now a pixel SPEAKER ICON top right (waves = on, grey with a cross = off; drawn with Graphics in SquadScene.drawUi, under the TEST buttons in the normal build).
- BOTTOM ROW + ROOMIER BUTTONS (user, 2026-10-22): '< CAMP' (left) and RANDOM (right) share the bottom row (150x46 each, y 744); '< CAMP' = `SquadScene.toCamp()`, the screen slides DOWN back into the camp hub (reverse of `BaseScene.toExpedition`, `camp.json ui.slideMs`). More space between box and text (user): BEGIN DESCENT 300x56 at y 700, Send back 104x30.
- Session 37: the save also keeps `settings` (Settings screen, systems/settings.js), `profile` (name, hero, banner),
  `achievements` (ids) and more lifetime stats (playMs, bossesBeaten, bossIds, itemsFound, heroRuns, deaths; recordRun).
  `deleteProgress()` wipes it (Settings DELETE SAVE).
- **SQUAD SCREEN REDO, 3 LAYOUTS ON TRIAL (session 47, user: 'full new layout', then 'do all three'):** the scrolling
  bench is GONE. `SquadScene` keeps the rules (slots, walk, choose / sendBack, details card, descend, camp slide);
  `src/scenes/squad/squadLayouts.js` (mixed into the prototype) draws the middle per layout, `LAYOUTS` = slot spots,
  hero scale, where a hero comes from / goes back to. A small 'LAYOUT A/B/C' button bottom left (not in the itch /
  demo builds) flips them (registry `squadLayout`, scene restart). A ROSTER: squad in front of the gate, an INFO PANEL
  for the tapped hero (name, role, team perk or unlock line, passive / attack / support rows with icons, ADD / REMOVE
  + DETAILS = the old card), all heroes as a 5x2 TILE GRID (gold frame = shown, gold number = its slot, faint =
  standing in the squad, grey frame + dark = locked, green NEW tag). B SHOWCASE: one hero BIG in front of the gate
  (swipe or < > arrows, 'n / 10'), the same info panel under it (ADD / REMOVE + DETAILS at its bottom), YOUR SQUAD = 3
  boxes the picked heroes stand in (a pick walks from the stage into its box; going back fades out). C SCENE + GRID:
  the squad bigger (x4) with names + Send back buttons, the tile grid under them, a tap opens the details card. A
  picked hero walks out of its tile growing to full size (and back in shrinking), drawn over the panels while it
  walks. When the user picks one: delete the other two and the LAYOUT button.
- **SAME LOOK AS THE CAMP + FIGHT (session 47, user: 'follow the main screen and battle screen designs'):** every squad
  button is the camp's FLAT button (`drawFlatButton` moved from BaseScene into uiKit, sizes `UI.flat`; pressed = darker
  face + shadow band, label sinks). BEGIN DESCENT = banded like EXPEDITION (side gap 24, 'big' text, always there:
  dim 'PICK n MORE' until the squad is full). CAMP / RANDOM sit in a DOCK (gold line + dark band, like the camp's tab
  bar) with the LAYOUT button + test toggle at its foot. Top left: a title window like the fight's floor counter
  ('Squad n/3', 'Last run: floor N' under it); the sound button sits where the fight's pause button is (pause.json).
- **LAYOUT C PICKED + NEATER (session 47, user: 'C is the best but make it neater; the walk to the boxes is weird; a
  new player has lots of empty boxes'):** A and B are GONE (`squad/squadLayouts.js` -> `squad/squadGrid.js`,
  `SQUAD_VIEW` = every spot and size). A picked hero WALKS IN FROM THE SIDE of the screen to its slot (left slot from
  the left, right slot from the right, middle from the left); Send back = walks off the side (middle: to the right).
  Under the squad: NAME PLATES (framed, all 96 wide) and Send back buttons in two even rows. TILES: no slot numbers; a
  picked tile = gold frame + a gold CHECK MARK; locked heroes = GREY shapes (`lockedWash`). LOCKED TILES ON TRIAL
  (user: 'show all types in the demo'), registry `lockedStyle`, the 'TILES: ...' button in the dock (dev + squad demo):
  `goals` = all 10, a locked one shows a padlock + its goal in two lines;
  `teaser` = only open heroes + ONE '?' tile = `nextUnlock()` (the locked hero closest to its goal) + 'n more heroes
  to find'; `folded` = open heroes big, locked ones in a small row 'LOCKED: n'. The squad demo page now starts like a
  NEW PLAYER (3 heroes) with the 'unlock every hero' test switch. Tests: `progress.test.mjs` (nextUnlock).
  When the user picks a style: delete the other two + the TILES button.
- **TEASER PICKED + ADAPTIVE GRID (session 47, user):** goals / folded and the TILES button are GONE. The grid shows
  every open hero + ONE '?' tile (`nextUnlock`: grey shape, gold '?', its goal in two lines). It ADAPTS to the count
  (`gridShape(n)` in squadGrid.js): up to 4 tiles = one row, more = two balanced rows (5 = 3 + 2 ... 10 = 5 + 5),
  tiles as wide as fits (max 80, h 100, heroes x3), the block centred between the Send back row and BEGIN DESCENT;
  'n more heroes to find' only when there is one row. Squad NAMES have no box: big cream text (`goldTheme.title`,
  normal size) with a dark outline, one row (`SQUAD_VIEW.nameY`), Send back buttons in the row under them.
- **NAMES TRIAL (session 47, user: long names overlapped + crowded, 'I need to see it'):** outer slots moved to
  x 68 / 322. The labels under the squad (`buildLabels` / `drawLabel` in squadGrid.js, `NAME_STYLES`, registry
  `nameStyle`, the 'NAMES: ...' button in the dock): `slope` (default) = big names, the middle one a row higher, outer
  ones kept on the screen, a small X button beside each (= send back), no Send back row; `small` = big names that fit,
  long ones in the small font, Send back row under them; `button` = one flat button per hero with its name (small
  font) + an X (tap = send back). The grid's top follows the style (`gridTop`). Send back taps are now per-label
  pressable zones (the scene-wide tap code is gone). When the user picks: delete the others + the NAMES button.
- **SLOPE PICKED + CALMER (session 47, user):** small / button name styles and the NAMES button are GONE (`NAMES` in
  squadGrid.js: big names, middle one higher, X button beside each = send back). Outer heroes nearer the middle
  (x 90 / 300). QUIET TILES (user: the grid 'looks busy and crowded'): plain dark tile, thin dark edge, a soft shadow
  under the hero, no gold frame / studs; only a picked tile gets the gold edge + check (`SQUAD_VIEW.tile` colours),
  gaps 12. The Necromancer is shown as NECROMAGE (heroes.json name; the id stays `necromancer`).
- **ONE SCROLLING ROW (session 47, user: 'just make the hero grid scrollable'):** the two-row grid is gone. Big tiles
  (84 x 124, heroes x4) in ONE row inside a masked container (`gridBox`); if they fit (a new player: 3 + '?') the row
  is centred and still, else SWIPE it sideways (`gridDown/Move/Up`, called from SquadScene.setupInput; a drag past
  `dragPx` cancels the tile press under the finger: uiKit `zone.cancelPress()`), a small gold scroll bar under it.
  'n more heroes to find' under the bar. Sizes in `SQUAD_VIEW.grid`.
- **BEGIN DESCENT HIGHER + BIGGER, LOOK ON TRIAL (session 47, user: 'higher, a tad bigger, tweak how it looks'):**
  right under the hero row (y 618, 76 tall, 14 from the sides; the row is centred above it, `grid.bottom` 606).
  `squad/beginButton.js`: pulsing DOWN-CHEVRONS beside the words (centred in the space left); 3 looks, registry
  `beginLook`, the 'BUTTON: ...' button in the dock: `crimson` (camp banded red), `iron` (iron frame + rivets like the
  gate, crimson body, gold words), `gold` (gold body, crimson bands, dark words). Dim 'PICK n MORE' until full.
  When the user picks: delete the other looks + the BUTTON button.
- **BEGIN DESCENT LOOK PICKED (session 47, user: 'the gold design but crimson', no arrows, no black outline on the
  words):** `squad/beginButton.js` = a crimson body between two gold bands (top + bottom, no side frame), plain cream
  words. The crimson / iron looks, the chevrons and the BUTTON switch are GONE. Pressed = the WHOLE button (gold
  bands too) drops sinkPx onto a dark ledge and goes a shade darker (user: the bands must move with it). Then the gold
  band runs ALL ROUND (left + right too, user).
- **SCROLL HINTS + ORDER (session 47, user: 'not clear how people will know to scroll'; 'Berserker next to Archer'):**
  arrow TABS (flat buttons with a pixel < / >) on the row's ends, only where more is hidden (tap = one tile along,
  `glideGrid`); darker stepped EDGES there; a NUDGE once per visit (the row slides 44px left and back ~0.7s after the
  screen opens). Numbers in `SQUAD_VIEW.grid.hint`. Tile order: the starting heroes first (unlocks.json `start`:
  Knight, Rogue, Archer), then heroes.json order (heroes.json itself is unchanged).
- **LOCKED CARD + SMALLER TABS (session 47, user: 'when locked we shouldn't show info', 'make the side arrow button
  smaller'):** a locked hero's card is a small centred card (`SQUAD_VIEW.lockedCard`, `SquadScene.lockedCardBody`):
  its grey shape, '? ? ?', LOCKED HERO, the goal ('Reach floor 5'), a gold progress bar + '0 / 5 best floor'; no
  name, kit, perk or tips; a tap anywhere closes it. Arrow tabs 16 x 36 with a smaller pixel < / >.
- **READABLE HERO CARD (session 47, user: 'this info is hard to read'):** `openPanel`: a shorter portrait (120, hero
  x4), name, role, the summary in bright text (`SQUAD_VIEW.card.body`, lines 6px apart), 'TEAM BONUS: ...' on its own
  gold line; then each skill in its OWN BOX (quiet tile colours): icon + name + a coloured TAG (PASSIVE gold / ATTACK -
  10s red / SUPPORT - 12s green: the cooldown lives in the tag), the description under them; the tip in its own box
  when it fits above the button. 'X leaves the squad.' (was 'goes back to the bench').
- **CARD TEXT = PICK A (session 47, user: 'more space between text, not bold'):** the card's longer text (summary,
  descriptions, tip: `prose()` in openPanel) has 1px between letters, 8px between lines and a softer cream
  (`SQUAD_VIEW.card`); short labels (role, tags, team bonus) unchanged. To fit, the open hero's portrait is 100 tall
  (hero x3) and the boxes a little tighter; all 10 cards fit above the button (checked in a browser).

## Session 48: squad screen tidy-up (user: 'not neat yet'; picked from a 4/4/3 option trial on the squad demo)
- NAMES: the slope kept, each name in CAPITALS on a dark plate (like the tiles) with the X button inside the plate
  (`NAMES` in squad/squadGrid.js: middleY / outerY / h / pad, `drawPlate`).
- LABELS (title 'SQUAD n/3', names, CAMP / RANDOM) = `squadLabel()`: the small font (Soldia Small) at 2x, CAPITALS.
  BEGIN DESCENT stays Ironslab. Top boxes and dock kept as they were (user picked 'today' for the bars).
- HERO ROW: 4 whole tiles (w 78, gap 10) between side margins of 24 that hold the arrow tabs (off the tiles); a swipe
  or an arrow tap ends on a whole tile; the row and BEGIN DESCENT sit a bit lower (grid bottom 638, BEGIN y 644).
  The row's clip now works: Phaser 4 masks are filters (`enableFilters().filters.external.addMask`), `setMask` did
  nothing (the screen edge used to hide the overflow).
- **HEAD TILES (session 54, user: 'Begin descent should match the camp / random buttons', 'for the slide just show the
  characters' heads'; picked B of a row / grid trial):** the hero picker is a GRID of small head tiles (`SQUAD_VIEW.grid`:
  60 x 62, rows of `cols` 5, gap 10, `headScale` 4, was 5: user, the faces were "too full", spilling over the frame): each tile is a Character made of only the hero's `head` part, its
  middle on the tile's middle, STILL (user: 'don't make them bounce': no idle motion); check mark in the top right corner, NEW tag at the foot; the '?' tile = the grey head + a
  gold '?' (its goal is on the card a tap opens; the two goal lines are gone). All 10 heroes fit (2 rows), so nothing
  scrolls any more (the swipe / arrow tabs / scroll bar code stays for a row wider than the screen). A new player sees one
  centred row (3 + '?') and 'n more heroes to find'. BEGIN DESCENT is as wide as CAMP + RANDOM (`SIDE` margins).
- HERO CARD BUTTON (user, 2026-12-06): CHOOSE / SEND BACK is 76px tall like the reward screen's confirm button (was 48); the X stays 32px.

- **'NEW HERO' REVEAL (user's pick: full-screen, on the squad screen):** `src/scenes/squad/unlockReveal.js` (mixed into SquadScene; numbers = its `REVEAL`).
  When the squad screen opens with a hero EARNED since the last visit (round 2 = the user's order): screen dims, 'NEW HERO UNLOCKED!' pops up
  big in the MIDDLE, then moves up and shrinks; the hero's dark shape WALKS IN from a side under a gold '?', trembles, white flash into colour +
  CONFETTI (coloured bits fly up and rain down) and a PIXEL SUNBURST (round 3: 24 thin beams in 4px blocks on a small canvas, repainted in steps, fading in bands toward the screen edges, dimmer in the rows behind the words: `behindText`; `REVEAL.burst`), name + role, TAP TO CONTINUE (several new heroes play one after another;
  from the camp it waits for the walk-in). Which heroes: `progress.js unlockReveals` (requirement really met, still NEW, not in the saved
  `revealed` list; the test 'unlock every hero' toggle never plays it). The NEW tag on the tile is unchanged. While it shows it is `this.panel`
  (every button waits). TEST menu 'hero unlock' (DebugScene) plays it for a random hero on the squad screen, nothing saved. Tests: `progress.test.mjs`.
- BEGIN DESCENT (session 67 fix): the walk clip starts when a hero really starts walking (`onStart`); before, it ran while they stood waiting for the gate and looked like a very fast idle.

## A run that is not finished is not lost (2026-12-22, review fix)
- After every cleared FIGHT floor `onWin()` stores the run so far in the save as `pendingRun` (`progress.js checkpointRun`,
  the same fields `recordRun` takes; floor = the next floor, which the squad has reached).
- A run that ends normally (defeat or GIVE UP) drops the checkpoint and records the real result as before (`onLoss`).
- A checkpoint still in the save when the title page opens or a new run starts is a run that was cut off (game closed,
  phone killed the app): `settleSavedRun()` records it once, as it stood at its last cleared floor (runs, best floor,
  kills, floors, play time, hero records, recent runs; so unlocks count too). The scenes call it through `scenes/cutOffRun.js`
  -> `systems/cutOffRun.js`, which also gives its achievements and quest rewards (2026-12-26).
- Run time (`systems/runClock.js`, `startRunClock` in battle/hud.js) stands still in the pause window and while the app is hidden.
- NOT done for a cut-off run: the game-over screen, and the trophy for a boss beaten with one hero left (not in its share code). There is still
  no 'continue run'.
- Special rooms do not checkpoint (only won fights), so a cut-off run can be one room floor behind.
- The simulator / demo pages never checkpoint or settle; a TEST floor jump drops the checkpoint (same run).
- `cleanProgress` repairs or drops a damaged `pendingRun`. Tests: `progress.test.mjs`.
- **Reroll tokens** are saved as `tokens` (+ `seeker`): `docs/systems/tokens.md`.
