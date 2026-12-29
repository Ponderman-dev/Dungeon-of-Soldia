# Sudden deaths ('one shot kills'): what was measured, and what was built

BUILT 2026-12-29 (user: 'Build full version'), with two changes from the list below: the hit limit is 45% and only for NORMAL enemies (user), and
BOSS FLOORS keep the old enemy growth, with no hit limit or guard there (the bosses are tuned by hand). Where it lives: combat.md 'SUDDEN DEATH
REWORK', balance-tools.md 'ENEMY GROWTH REWORK'. `new-version.json` is the tested trial version, not the game's data.

## The built game (240 smart runs to floor 140, same squads and dice; 'before' already has the weaker Blink Imp)
| | Before | Built |
|---|---|---|
| Sudden first falls, floors 41-60 / 61-80 / 81-100 / 101+ | 22 / 43 / 58 / 88% | 9 / 13 / 31 / 47% |
| Dead within 1 second, floors 61-80 | 20% | 7% |
| Fight length, floors 41-60 / 61-80 / 81-100 | 8 / 6 / 5 s | 11 / 10 / 10 s |
| Median floor | 60 | 61 |
| Runs past floor 50 / 60 / 100 | 64 / 39 / 17% | 77 / 51 / 20% |
| Bosses 40 / 60 / 80 / 100 won | 93 / 70 / 98 / 98% | 97 / 84 / 100 / 96% |
MIDDLE MADE HARDER (same day, user: 'Make middle harder'): the extra enemies now start at floor 25 (0.10 a floor) instead of 45 (0.13). Result, same
240 runs: past floor 40 / 50 / 60 / 80 / 100 = 78 / 65 / 35 / 18 / 12% (before the rework 76 / 64 / 39 / 25 / 17%), bosses 40 / 60 won 95 / 75%
(93 / 70%), sudden first falls 41-60 / 61-80 / 81-100 / 101+ = 6 / 16 / 16 / 31%. Tried and not taken: tankier enemies alone (health 0.62: still
73% past floor 50), both lighter (61% past 50, a bit too hard).
STILL OPEN: deep floors are now slightly harder than before (few runs get there, so the numbers are rough). The Guard has only a 'Guard!' text: pick a look on the review page. Items: one `rankitems.mjs` pass.

## The measuring (2026-12-28)
Tool: `node scripts/tests/sudden.mjs` (balance-tools.md). Re-run the check (about 15 minutes, 480 runs each):
`node scripts/tests/sudden.mjs 4 140 '{"name":"TODAY"}' "$(cat docs/proposals/sudden-deaths/new-version.json)"`

## What kills heroes suddenly today (480 smart runs to floor 140)
SUDDEN = a hero goes from 70%+ health to dead within 2 seconds. Share of FIRST falls on a floor that were sudden:
floors 21-40: 10%, 41-60: 22%, 61-80: 45%, 81-100: 57%, 101+: 87%.
- It is one or two HUGE hits, not many small ones: about 2 attackers; the biggest single hit takes 54% of max health on floors 41-60,
  65% on 61-80, 79% on 81-100, over 100% past floor 100.
- Why: enemy attack grows +53% of base every 3 floors (x11 at floor 60), hero health only 3-6% of base per level.
- Half happen in the first 3 seconds of a floor. Top killer everywhere: the Blink Imp (jumps on the weakest hero at 2.5 s for 130%).
- Knight and Warden almost never fall suddenly; every other hero does.
- Past floor 100 fights last under 3 seconds for both sides.

## Ideas tried alone (240 runs each; sudden first falls on floors 41-60 / 61-80 / 81-100; today 25 / 48 / 50 in that sample)
- A softer hits, tankier enemies: 19 / 31 / 61, and easier.
- B more hero health per level: 12 / 32 / 49, much easier.
- C one hit takes at most 35% of max health: 15 / 27 / 39, easier deep. The best single idea.
- D Blink Imp and Storm Wyvern softer and later: 22 / 40 / 51.
- E the user's idea (defense + attack speed grow on both sides, more enemies from floor 45): 19 / 31 / 51.
- F burst guard (after losing 40% of health in 1 s, hits are halved for 1.5 s): 18 / 30 / 41.
No single idea is enough; together they are.

## The version that works (new-version.json)
1. HIT LIMIT (new rule): one hit takes at most 35% of a hero's max health.
2. GUARD (new rule): a hero who loses 40% of max health within 1 s takes half damage for 1.5 s (then 6 s before it can happen again).
3. Blink Imp: Blink 130% -> 100%, first at 5 s (was 2.5): BUILT 2026-12-29 (user: 'go!'; alone: imp kills 28 -> 3 in 240 runs, depth unchanged). Storm Wyvern: Swoop 140% -> 110%, first at 6 s (was 4).
4. Enemy growth per 3 floors: attack +45% (was 53), health +54% (was 40). Floors 80+: health +2.5% a floor, attack +1% (both were 1.5).
5. Heroes gain +0.5 defense, +0.5 resist, +0.5 attack speed per level (the user's idea).
6. Enemies gain +1 defense and resist per 3 floors, at most +30 and never above 40 in total (the user's idea).
7. Enemy attack speed: +0.3% a floor from floor 20, at most +30% (was +1% a floor from floor 80, at most +40%).
8. More enemies from floor 45 (threat budget 0.13 a floor from there, 0.04 before): about 8.6 a floor on 61-80 (was 7.1).

## Result (480 runs each, same squads and dice)
| | Today | New |
|---|---|---|
| Sudden first falls, floors 41-60 | 22% | 5% |
| floors 61-80 | 45% | 13% |
| floors 81-100 | 57% | 34% |
| floors 101+ | 87% | 46% |
| Dead within 1 second, floors 61-80 | 27% | 2% |
| Fight length, floors 41-60 / 61-80 / 81-100 | 8 / 6 / 5 s | 11 / 9 / 10 s |
| Median floor reached | 60 | 60 |
| Runs past floor 50 / 60 / 100 | 63 / 35 / 14% | 74 / 44 / 17% |
| Bosses 40 / 60 / 100 won | 91 / 69 / 97% | 95 / 73 / 93% |

## Open points
- THE USER DOES NOT WANT THE 35% HIT LIMIT (2026-12-29: 'I still want some one hit death just not frequently'): one-hit deaths must stay possible, only rarer.
- A bit easier than today on floors 41-60 (74% of runs pass floor 50, today 63%): tune with enemy health or count after the user plays it.
- The hit limit also softens boss moves; decide whether telegraphed boss moves should ignore it.
- Items: attack speed items (Quick Gloves, Bloodlust Mask, Jolly Banner, War Banner) are a percent of the hero's own speed, so they get
  stronger; defense items lose a little late. Run `rankitems.mjs` ONCE after the numbers are settled (memory: batch, then test).
- The Guard needs a look on screen (a short flash or icon), shown on the review page first.
- The 'biggest hit' column in the tool shows hits before the limit.
