# Movement

Where fighters stand and how they walk (rules side, not the scene).
Moved out of CLAUDE.md (2026-10-17). Keep this file up to date when the system changes.

- **MOVEMENT (rebuilt, Warcraft-3 style, user's drawing):** positions live in the RULES, not the scene. Every fighter has `x, y` (its feet, screen pixels) once `BattleState.place()` was called (the scene does it in `startFighting()`; tests/bot use `placeLines()` with `movement.layout`). Every update (`BattleState.move()`): a MELEE fighter walks straight at its target at `movement.walkSpeedPxPerSec` (170) until the target is inside its reach oval (`reachX` 64 sideways, `reachY` 94 up/down), then swings; both sides walk so two melee fighters meet in the middle, face to face. RANGED fighters stay where they are and shoot. Fighters closer than the `separateX/Y` oval push apart (`separatePushPerSec`; ranged ones hold their ground), so a crowd spreads around a target instead of stacking. Pushing is GENTLE (user: "a little push is fine", crowds used to slide into the walls): a fighter standing still gives way only `settledPushShare` (0.3) as much as a walking one, two standing fighters drift apart at `settledPairPush` (0.4) of the speed, and within `wallSoftPx` (60) of a side wall a fighter is hardly pushed further towards it (test `crowd.test.mjs`). Feared = walks back to its own spot; knocked back = pushed `knockbackPx` towards its own side over `knockbackMs`; stunned/frozen or mid-swing = stands still. Nobody can move faster than walking + pushing, so no teleporting or sliding. The scene only DRAWS: `followPositions()` puts each figure at its position every frame, with a hop per step while `moving` (`attackMotion.hopHeight` / `hopLengthPx`, rhythm from `walked`); the hop only lifts at its OWN walking pace (`u.speed`, 0 when it is only shoved; full hop at `hopFullSpeedShare` of walk speed, rises over `hopStartMs`, sinks over `hopEaseMs`), so a fighter jostled in a crowd stays on the ground (bug fixed: Grukk hung mid-hop = 'floating'); lower heroes are drawn in front. FACING: every fighter is mirrored left/right to look at whoever it fights (its swing target, its opponent, or the last thing it shot at; `Character.face()`, the art looks the way its weapon part points); heroes look the normal way again after a win. HEALTH BARS are always drawn on top of every character: enemy bars/tags slide in with their floor, then leave the floor container in `startFighting()` and get the `heroBar` depth. Targets: enemies keep their opponent, a new one is the NEAREST hero by real distance (`nearest()`); melee heroes likewise; ranged heroes pick at random; tap-focus wins. After a win heroes walk back to their slots at walking speed. BIG fighters (bosses, `size` from the sprite width / `normalBodyPx`): the push-apart oval grows with both sizes, and so does REACH (a hero hits a boss from its edge, a boss swings from its own edge; before 2026-10-19 only the target's size counted, so bosses walked into the hero, were shoved out and walked back in = overlap + jitter; tests in `movement.test.mjs`). Without positions (some rule tests) nobody moves and melee can always hit. Tests: `movement.test.mjs` (walk, meet, speed, ranged stay, no teleport, no stacking, retarget, fear, knockback, targets).
- **MINIONS MAKE WAY, BOSSES HOLD (user, 2026-10-20, floor 40 Brood Mother screenshot: a crowd of skeletons/imps kept the Berserker away and shoved the boss all over the map):** in the push-apart, a minion always gives way fully to a non-minion (hero or enemy) and the non-minion is not pushed at all, so minions never block a hero or shove an enemy; a fighter `bigHoldRatio` (1.5) times bigger than the other (a boss vs anything normal-sized) is not pushed by it (`share()` in `move()`). PASS THROUGH (user, same day): a minion that is STANDING STILL does not collide with anyone who is walking (heroes, enemies, other minions walk straight through it, `ghost` in move()); once both stand still they drift apart as usual (the minion moves, see above). A boss next to its own OBJECT (Brood Mother egg sacs) used to be shoved by it (both "hold" = fell back to both move); now neither budges. Shove per enemy per fight (scratch sim, floor 30): normal enemies 32px -> 13px (with 10 minions 84px -> 3px), Brood Mother 114-169px -> 0px. Measured (Brood Mother floor 40 + 10 minions, scratch sim): Berserker out of reach 63% -> 0% of the time; a boss standing still moves 0px (was 14-46px). The boss still WALKS after heroes on its own (~100px a fight). Smart curve: median 40 -> 41; melee heroes did better (Berserker avg floor 43 -> 50, Knight 42 -> 48) and so did the Necromancer (62 -> 88: its minions now reach the fight; watch it). Tests in movement.test.mjs.
- **PARKED (user, 2026-10-20):** 'bosses should NEVER be shoved, they do the shoving'. Now: a boss is not pushed by anything less than `bigHoldRatio` (1.5x) its size and pushes those out of its way; it can still be pushed by another big body (e.g. twin bosses) and by knockback. To do later: make bosses (`def.boss`) never budge at all.
- **MELEE STEP-IN (user, 2026-10-20: 'the knight swings without the feel of contact'):** every melee BASIC attack steps in to its target (`BattleScene.stepIn()`, combat.json `attackMotion.meleeStep`): fighters stand at reach, so the view moves towards the target (distance minus `contactPx` x the body sizes, at most `maxPx` 40), arrives exactly at the hit (hitInMs), holds `holdMs`, steps back in `backMs`. Heroes, minions and enemies (`sides`). View offsets `stepX/stepY` (separate from the leap offsets); the rules position does not change.
- **MOVE ORDERS (user's pick, built session 38; asked for in session 30 to dodge the Frost Warden's Ice Spikes):** DRAG a hero onto the empty floor = only that hero walks there (white arrow + small white ring while dragging; red arrow = over an enemy = drag order as before); a short TAP on the empty fight floor = the whole squad walks there side by side (`moveOrders.gatherSpacingPx` 54 apart, in squad order; a tap right next to an enemy still focuses it). While walking a hero does NOT attack (an attack it had started is dropped, `attackCancel` reason `move`; its swing timer waits so it attacks on arrival); on arrival (within `arrivePx`) it goes straight back to fighting: a melee hero walks back to its target, a ranged one shoots from its new spot. A move order replaces that hero's drag order. Fear and knockback still win while they last, a skill wind-up finishes first; gives up after `maxMs` (stuck in a crowd). Ends with the floor and with death. Rules: `BattleState.setMove(heroUid, x, y, events)` / `moveSquad(x, y, events)` / `unit.walkTo` (checked in `move()`), numbers in combat.json `moveOrders`. Scene: `floorTap()` / `onFloor()` / `orderMove()` (white ring under each destination + a tap ripple, 'Moving!' for a single hero), drag release in `endOrderDrag()`. DEAD AREA (user): a floor tap within `moveOrders.skillBarDeadPx` (36) above the skill squares, or lower, never moves the squad (missed skill presses kept sending everyone walking); it can still focus a nearby enemy, and dragging one hero there still works. The balance bot never uses them. Tests: `move-orders.test.mjs`.
- **TAP FIX (user: 'the enemy circle is too small, I tap the floor by accident and the heroes keep walking instead of
  attacking'):** (1) a floor tap within `moveOrders.enemyTapRadiusPx` (70) of an enemy's middle focuses the NEAREST
  enemy instead of moving the squad (orders.js `floorTap` -> `enemyAt(x, y, minReach)`, red ring + tap sound); drags
  keep the old 40. (2) `setFocus()` on a living enemy clears EVERY hero's `walkTo`, `setOrder()` clears that hero's:
  an attack command always beats a walk. (3) no jostling for the spot: `arrivePx` 4 -> 10, and a hero that has not got
  `stuckPx` closer for `stuckMs` (0.4s) counts as arrived (`walkTo.best` / `.stall`); `maxMs` 4000 -> 3000.
  STRESS RUN (real mouse taps with finger error, 20 floors) found the bigger cause: a hero's touch box (108 x ~96 px,
  for dragging) lies over the enemy it fights and SWALLOWED 4 in 10 dead-centre taps on that enemy. Now a press on a
  hero that travels less than `moveOrders.dragMinPx` (24) is a TAP: `tapEnemy(x, y)` focuses the nearest enemy in the
  tap circle (orders.js `endOrderDrag`); a tap on an enemy's body also goes to the NEAREST enemy, not the one drawn on
  top; near misses above the top row count too. Result (finger error ~12 / ~22 px): right enemy 80% -> 99% / 65% ->
  95%, 'nothing happens' 17-21% -> 0%, squad walks by accident 5% -> 0.2%.
- **BLOCKED MELEE HEROES (same complaint, second cause):** a melee hero sent at an enemy behind a crowd (tap focus, drag
  order) pushed against the front line and did not attack for up to 10s. Now `move()` tracks `u.chase` (target, closest
  distance, stall time); not `movement.blockedPx` closer for `movement.blockedMs` (0.6s) = blocked, and the attack loop
  uses `blockedTarget()`: the nearest enemy IN REACH, swing by swing, until the way is free (the real target is kept;
  taunt is never overruled; skills still aim at the focus). Worst case 10.1s -> 4.0s without an attack. Tests:
  `move-orders.test.mjs`. Smart curve after the change: bosses 20 / 40 / 60 at 89% / 78% / 36% (the usual range).
- **NO SHOVING (user, session 45: 'when units collide they get pushed more and more until they stand in a very bad
  spot; the unit still tries to move past'):** cause: a walker kept walking straight at its target and leaned on
  whoever stood in between (the stander took 23% of every push, for as long as the walker kept trying). Now
  (`movement.walkersYield`, false = the old way): (1) a fighter that STANDS (swinging, waiting, stunned) is a wall for
  one that WALKS: `share()` gives the stander 0, the walker is put back outside the body at once (never wades in).
  (2) GO AROUND: the walking it lost becomes a sidestep along the body, towards the side its goal lies (head-on =
  towards the middle of the floor); it keeps that side for `sidestepKeepMs` (`u.sidestep`) so it does not dither.
  (3) WAIT: an enemy or minion that got no closer for `giveUpMs` (1.5s) stops and waits `waitMs` (1.2s, `u.wait`; it
  stands like everyone else), then tries the other way round (an enemy also re-picks the nearest hero). Heroes do not
  wait: they hit what is in reach (`blockedTarget`). Unchanged: two walkers push each other, two standers drift apart
  gently, knockback, minions make way, bosses hold. A walker held up by a body has `speed` = what it really moved (no
  hopping on the spot). A MOVE ORDER onto a spot inside a standing fighter's body now ends next to it.
  MEASURED (`scripts/dev/push-drift.mjs <repo>`, 30s fights, nobody dies; px a fighter is moved while not walking):
  vs 6 enemies 11-13 -> 0, vs 8 melee 51-56 -> 7-10, vs a crowd of 12: 222 -> 21-31. Side effect: in a crowd the back
  row waits for room (swings per enemy in 30s: 8 melee 17.1 -> 15.2-16.0, crowd of 12 16.1-16.6 -> 13.2-14.8).
  Smart curve 360 runs: median 40 -> 40, mean 44 -> 46, bosses 20 / 40 / 60 at 88% / 83% / 33% (was 89 / 78 / 36).
  About 1 crowd fight in 10 still ends with ~15px of push per fighter (old way ~88px). Tests: `movement.test.mjs` (last
  two blocks; the crowd test uses fixed seeds 1, 8, 12, 23, 31, where 8 and 23 are such busier fights, and also
  seeds Math.random). NOT yet looked at by eye in a real fight on screen.
- `bodyWidth` (enemies.json, sprite pixels; session 66, user: the new Brood Mother's 'hit is too far'): a fighter whose sprite is much wider than its solid body (her spread legs: 65 px wide, body ~42) sets this, and `bodySize()` uses it instead of the full sprite width, so reach and push-apart are measured from her body, not from her leg tips.
- NOBODY BEHIND A BOSS (session 66, user's pick 'Block the way'): bosses are drawn facing down, so a hero or hero minion above a living boss's feet line (`movement.bossFrontPx`, 0) is walked back down to that line at 1.5x walking pace, every update (end of `move()`); it is let through only for a non-boss target that stands well behind the boss (more than 0.7 x reachY above the line). Normal enemies are unchanged. Test in `movement.test.mjs`.
- UP/DOWN GAP FROM THE LOWER FIGHTER ONLY (session 66, user screenshot: the Frost Warden 'is hitting the mage, but he's so far, same as other bosses'): positions are feet and a body only sticks up from them, so the vertical part of the push-apart oval and of melee reach now grows with the size of the LOWER fighter only (`tallY(a, b)` in movement.js; sideways still grows with both sizes). A hero below a boss stands ~82-94 px under its feet like under any enemy (was ~130-160 px under the Warden).
- **GETTING THERE (session 72, user: 'enemies or heroes could not reach their target most of the time; the no-push fix
  misfired'):** cause: since NO SHOVING a standing fighter was a solid wall as wide as its whole push-apart oval (108 px,
  two bodies), so a front row closed the floor: a melee hero sent at a back-row archer never arrived in 7 of 20 tries,
  and in fights with 8+ melee enemies one enemy per fight never reached a hero. Three rules now (all in `move()`,
  numbers in combat.json `movement`; each has a switch-off value):
  (1) SQUEEZE PAST (`walkBodyShare` 0.5, 1 = off): a walker only bumps into the MIDDLE half of a fighter that stands,
  so it slips through the gap between two standing fighters (bosses and objects keep their full body).
  (2) FREE SPOT (`spotRing` 0.96, remove = off; `freeSpot()`): a melee hero or enemy walks to the nearest FREE place
  around its target (20 places on a ring at 0.96 of its reach; free = on the floor, not behind a boss, outside the body
  of every fighter that stands) instead of at the target's middle. An ENEMY that finds no free place (`crowded()`)
  goes for the nearest hero that has one (also in `pickTarget`), else it waits `waitMs` where it is. About 6 fit
  around a hero in the open, 2-4 when it stands at the bottom or a side wall (ranged heroes always do).
  (3) FIRST COME, FIRST SERVED (`seniorMs` 300, 0 = off; `u.stood`): of two fighters of the SAME side that both stand
  too close, the one that stood there longer keeps its spot and the newcomer does all the moving; it is slid AROUND
  the fighter it is hitting, never out of its reach (pushed straight out it walked back in, again and again).
  A hero and an enemy still drift apart together, gently, as before.
  MEASURED (`scripts/dev/reach.mjs`, `scripts/dev/focus-reach.mjs`, `scripts/dev/push-drift.mjs`): hero sent at a far
  enemy: never arrives 7 of 20 -> 0, worst 11 s -> 1.8 s. 8 melee enemies: target out of reach 13-16% of the time ->
  0.1%, 'never reached anyone' 8 -> 0, swings per enemy 15.6 -> 17.7, shoved 6 px -> 8 px (the old pushing: ~50).
  Crowd of 12 on 2 heroes: still about a third wait (there is no room), shoved 29-36 -> 24-39. Real runs (random bot):
  enemy blocked 1.4-3.5% of the fight -> 0.2-0.7%. Smart curve 360 runs: median 40 -> 40, bosses 20 / 40 / 60 at
  90% / 79% / 55% (before 91 / 72 / 49). Tests: `movement.test.mjs` (last two blocks). NOT yet seen by eye on screen.
  KNOWN LIMITS: a walker squeezing past overlaps a standing body for a moment; attackers do not shuffle to pack a ring
  tighter, so sometimes only 2 stand on a hero at the wall while others wait.
- **NO STUTTER WHEN WALKING AROUND (2026-12-16, user: 'when an enemy is between them and their target they walk around
  it, but it looks glitchy'):** measured with a per-update trace (16 ms; sharp turns, stand/walk flicker, jumps). Four
  causes, four fixes (all in `move()`, numbers in combat.json `movement`):
  (1) BUG, the 30 px dart: against a BIG body (Giant Spider, Orc Brute) the 'put the walker back outside' step used
  the slim squeeze-past edge, so the amount went negative and the walker was yanked INTO the body in one update. The
  edge is now the full body for `fullBody()` blockers, slim for the rest, never negative.
  (2) Only OBJECTS and big BOSSES keep their full body (`fullBody(o, w)`); big normal enemies can be squeezed past.
  (3) ALL THE WAY TO ITS SPOT (`spotKeepMs` 600, 0 = off; `spotArrivePx` 3; `u.toSpot`): a walker no longer stops at
  the very edge of its reach; it keeps walking to its free spot for up to 0.6 s (a swing still stops it).
  (4) NOT NUDGED OUT OF REACH (`holdInReach`, false = off): a melee fighter that stands with its opponent (`foe`) in
  reach keeps its place when a push would move it out of that reach (it used to step back in, be nudged out, ...).
  Knockback / pulls are never held (`knocked` set).
  (5) `walkMaxStep` 1.25 (0 = off): a walker never moves more than 1.25 x its normal step in one update (own step +
  push out + sidestep added up to 2 x pace: a dart).
  MEASURED, 8 melee enemies, 10 fights (enemies / heroes): sharp turns 1546 / 1576 -> 397 / 101, stand-walk flicker
  322 / 11 -> 16 / 12, jumps 458 / 207 -> 0 / 0. 3 enemies: turns 191 -> 39, flicker 17 -> 2. `scripts/dev/reach.mjs`:
  8 melee out of reach 0.1% -> 0.0%, crowd of 12 23-30% -> 21-25%; hero sent at a far enemy still always arrives
  (worst 2.1 s). Shoved px about the same (8 -> 7-10); 'drift' in 8 melee is up (11 -> 45: they walk on to their
  spot). Smart curve 360 runs: median 40 -> 40. COST: two attackers on one hero at a wall may stand a third inside
  each other's room (test limit 0.25 -> 0.4). Trace script: not in the repo (scratchpad `jitter.mjs`). NOT yet seen
  by eye on screen.
