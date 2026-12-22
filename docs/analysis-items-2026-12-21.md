# Items, clean-up and the 8th boss: review part 2 (21 Dec 2026)

Second part of `docs/analysis-2026-12-21.md`. **Nothing in the game was changed.** You choose what gets done.

> **Update 2026-12-22:** done since this report: Frozen Demon Head toned down (2.1), the wrong texts (2.4), the hero
> drop tags (2.6), and these safe deletes (3.2): `rarityColor()`, the 4 unused `combat.json` values, the 3 unused skills.
> Looked at again and LEFT IN: `nowPlaying()` (a helper for browser checks), the 'intercept' passive (tied into the
> hit code, belongs with the old-passives clean-up), the 4 orphan icons and the helper scripts (some are still named in
> docs; no gain for the game).
> Also decided by the user and built: Kinetic Coil gives evasion, the
> other three 'dead' items stay as they are (2.2), the Cleric's heal-item bonus is real (2.4). Floors 80+ (section 1): faster enemy growth was tried and taken
> back; the user will tune the difficulty another way, so that point is still open.

## Short answers

- **Does a run reach the 8th boss (floor 160)?** Yes, but rarely. 360 smart-player runs (3 per squad, every squad):
  **19 runs (5%) reached floor 160, and all 19 beat it.** One run went on to floor 400 (where the test stops).
- **Items:** one item is far too strong (Frozen Demon Head), a handful do almost nothing, a few texts are wrong, and
  some item numbers are typed into the code instead of the data file.
- **Clean-up:** about 200 lines of old hero rules, 33 old skills and some small leftovers can go. The biggest real
  win for the phone build is how sound is packed (about 0.7 MB).

---

## 1. How deep runs go (smart player, 360 runs)

| Boss floor | Squads that got there | Won the boss |
|---|---|---|
| 20 Grukk | 356 of 360 | 96% |
| 40 Brood Mother | 257 | 90% |
| 60 Frost Warden | 153 | **70%** |
| 80 Rask | 60 | 97% |
| 100 / 120 / 140 | 39 / 29 / 23 | 100% |
| 160 (8th boss) | 19 | 100% |

- Middle run ends on floor 54. A quarter end by 38, the best tenth pass 103.
- **The wall is floors 36-40 and 56-60** (Brood Mother and Frost Warden): a third of all runs die in those ten floors.
- **After floor 80 the game gets easier, not harder** (CONFIRMED by the numbers). Fights last about 10 seconds around
  floor 50, 4 seconds at floor 85, and about 1 second from floor 160 on. Bosses 5 to 8 are won 97-100% of the time.
  A squad that survives floor 80 out-grows the enemies and can go on almost forever.
  This is the "run that cannot end" risk from the other side: not a stuck fight, but a squad that never loses.
- Heroes that go deepest: Cleric 83, Necromage 82. Shallowest: Berserker 56, Warden 57, Samurai 58.
- **Size of a fix:** this is tuning (enemy growth after floor 80, or item / level limits), small in code but it needs
  your decision and a few rounds of test runs.

---

## 2. Items

### How they were tested
Every one of the 121 items was put on a hero (the hero it suits best in each of 4 squads) and the squad fought the
same 3 floors again and again with the same dice, with and without the item. 1 copy and 3 copies. The suspicious ones
were then re-tested on a harder floor with 30 fights per squad. "Kill speed" = how much faster the floors are cleared.
Small differences (under about 5) are noise.

### 2.1 Far too strong: Frozen Demon Head (CONFIRMED)
- **One copy: fights end 41-46% faster. Three copies: more than twice as fast**, and far fewer heroes die.
- Every other legendary gives 10-18% with one copy. The next strongest (Euclid of Elements) gives 18%.
- **Why:** it does five things at once: +50% ice, +25% ice on every attack, turns every other element into ice, a 700%
  spike, and a 5 second Freeze on the strongest enemy (`src/data/items.json`, `frozen_demon_head`;
  `src/systems/battle/itemReactions.js:221-239`).
- **Fix:** small (numbers only), your call on which part to cut. The 5s Freeze is the likely culprit.

### 2.2 Items that do almost nothing in a normal fight (measured)
| Item | Result | Why |
|---|---|---|
| Kinetic Coil (rare) | no change, 1 or 3 copies | only dodges charge it (`src/systems/BattleState.js:778`); a hero with no evasion never does |
| Bombardier's Barrel (legendary) | no change at all | does nothing without a bomb item |
| Scholar's Bookmark (rare) | no change at all | does nothing until the hero has book pages |
| Conductor's Baton (rare) | no change, 1 or 3 copies | +25% to support skills is too small to see |
| Sweeping Strap (common) | tiny, same for 1 and 3 copies | extra copies add almost nothing |
| Opening Horn (common) | tiny, same for 1 and 3 copies | 4 seconds is too short to matter |
| Overseer's Whistle (rare) | no change | does nothing without minions |
| Giantslayer's Brand, Soothing Bonfire | no change on normal floors | only work on elites / bosses (as designed) |

- Your own rule from session 75 is "no dead items: every run is not wasted". **Kinetic Coil, Bombardier's Barrel,
  Scholar's Bookmark and Overseer's Whistle still break that rule** when the squad has no matching partner.
- The smart player's favourite item is the Conductor's Baton (picked 395 times), which does nearly nothing. That is
  a flaw in the test player's scoring (`scripts/tests/smartbot.mjs`), so its results slightly undersell good players.
- **Fix:** small each (numbers, or a small built-in effect like the other "no dead items" fixes).

### 2.3 Strong when stacked (SUSPECTED, worth a look)
Three copies give much more than three times one copy: Gambler's Dice (+10 -> +51), Moonlight Twinblade (+7 -> +44),
Eclipse Idol (+18 -> +56), Fire Imp Brazier (0 -> +31), Wisp Lantern (+6 -> +36), War Banner (+6 -> +29).
Not a bug; these are the items that feed the "easier after floor 80" snowball.

### 2.4 Item texts that are wrong (CONFIRMED, all small)
| Item | Text says | Game does | Where |
|---|---|---|---|
| Hourglass, per copy | "5% of what is left" | 7% of what is left | `src/data/items.json` `hourglass` (`falloffRatio` 0.93) |
| Echo Rune, per copy | "max 90%" | no limit: about 100% at 6 copies | `items.json` `echo_rune` |
| Cinder Cloak, per copy | "+20% burn damage" | +4% | `items.json:529` |
| Cleric "heal items +10%" | all heal items | most item heals do not get it | see part 1 |

All other item texts were checked by a script against the data (numbers in the text vs numbers in the item): they match.

### 2.5 Item numbers typed into the code instead of the data file (CONFIRMED)
Your rule is "all tuning numbers go in JSON". These do not follow it, so changing the item in `items.json` would
quietly not work, or half work:
- **Mirror Buckler:** the code works out the number of copies as `chance / 12` and stops at 60
  (`src/systems/battle/itemReactions.js:96-97`). Change the 12% in the data and the copy count goes wrong.
- **Full Vigor:** the "above 90% health" is typed in the code (`src/systems/battle/itemAttacks.js:560`).
- **Echo Rune:** "+10% echo power per extra rune" is typed in the code (`src/systems/battle/skills.js:341`).
- **Warding Charm:** "every 10s" only exists as a fallback in the code (`itemAttacks.js:460`).
- **Ice Curse:** reads the item straight from the list by name (`itemReactions.js:180`) and its `count` is the one
  item value that the normal item reader never uses.
- In total about 60 places in the rules have a number written as a fallback (`specials.x || 800`). Most are harmless
  copies of the data, but they are the reason an item can keep working "the old way" after its data is removed.
- **Fix:** small per item (move the number into the item's data).

### 2.6 Leftovers in the item files (CONFIRMED, safe)
- Icons for items that no longer exist: `exploiters_lens`, `overheal_ring`, `hunters_badge`, `elites_badge`
  (`src/data/itemIcons.json`). Safe to delete (a test fixture names three of them).
- `maxStacks` is still checked in `src/systems/items.js:15` but no item has it.
- Hero tags used for item drops are out of date (see part 1: Alchemist, Samurai, Necromage, Warden).

---

## 3. What can be removed or made faster

### 3.1 Faster, same game
| What | Gain | Where | Size |
|---|---|---|---|
| **Sound packed as text inside the game file** | store build about 0.7 MB smaller and starts faster (2.9 MB less to read at start) | `src/audio/sfx.js:10`, `src/audio/music.js:16` | medium: the one-file preview page needs the current way, so it must be a per-build switch |
| **Stats are worked out again for every hero, from every item, far too often** | this is 20% of all the time the fight rules use; it runs on every minion spawn, death, buff and level-up | `src/systems/battle/stats.js:36` (`refreshStats`, 25 callers), `src/systems/items.js:54` | medium: recompute once per step, or only the hero that changed |
| **Walking / pushing apart** | another 20% of the rules' time (each fighter checks all others) | `src/systems/battle/movement.js:219`, `:93` | medium, only worth it if phones struggle with crowds |
| Torch timers, effect drawing, health text | see part 1, section 3 | | |

The fight rules themselves are cheap (about 15% of a frame's game work); on the screen side the effect drawing
matters far more (part 1). So of these, the sound packing is the one clear win.

### 3.2 Safe to delete today (no test or game code uses them)
- `nowPlaying()` in `src/audio/music.js:165`; `rarityColor()` in `src/scenes/RewardScene.js:192`.
- `combat.json` values nothing reads: `manaRegenPerSec`, `winManaPercent`, `attackMotion.arrowColor`, `skillFx.bannerMs`.
- Skills used by nothing at all: `knight_bash`, `blood_pact`, `headshot` (`src/data/skills.json`).
- The old "intercept" passive (`src/systems/battle/heroes.js:9-33`, 23 lines).
- The 4 orphan item icons (2.6), 16 leftover `mana` numbers in heroes / skills, the sound cue `scroll`.
- Helper scripts nothing mentions: `scripts/art/show-options.py`, `scripts/dev/browser-frames.mjs`, `idle-time.mjs`,
  `smoke.mjs`, `sprite-sheet.mjs`, `tap-stress.mjs`.

### 3.3 Can go, but tests must be changed with it (medium, one session)
- **11 old hero passives** no hero has any more: rage, combo, songs, hymn, lute, reactions, steady aim, bloodrage,
  catalyst, opportunist, element cycle. About 200 lines in `src/systems/battle/heroes.js`, `BattleState.js`,
  `stats.js`, plus their bars in `src/scenes/battle/hud.js:40-77` (checked every frame, cost is tiny).
- **30 old skills** in `skills.json` that only old tests use (one still says "PLACEHOLDER" and ships to players).
- They are kept alive by three frozen test files (`scripts/tests/fixtures/heroes-v1-kits.json`, `bard-v3-kit.json`,
  `heroes-v3-passives.json`). Removing them means deleting or rewriting those tests.
- Gain: less to read and less to confuse a future session. The game does not get faster.

### 3.4 Repo weight (never reaches players)
- `docs/proposals/` has 665 files (13 MB with the rest of `docs/`). Old review pages that look finished:
  `hero-art/`, `menu/`, `sounds/`, `studio-ui/`, `hit-effects.html`, and the PNG screenshots in `art-redraw/`
  (keep that folder's JSON: `scripts/art/apply-redraw.mjs` still reads it).
- Not checked one by one against `docs/proposals/README.md`. Deleting is safe for the game, your call for history.

### Checked: nothing to remove
- The store build already leaves out the TEST panel, demo squads, old enemy art and the Studio.
- Every file in `src/`, every data file, every enemy, minion, status, sound file and scene method is used.

---

## Suggested order

1. **Frozen Demon Head** numbers (small, biggest balance problem found).
2. **Text fixes** from 2.4 in one batch (small).
3. **Safe deletes** from 3.2 in one batch (small, tests should stay green untouched).
4. Decide about **floor 80+ getting easier** (section 1): tuning rounds, its own session.
5. The four still-dead items (2.2) and the typed-in numbers (2.5): small each, one session.
6. Sound packing for the Android build (medium), when you get to the store build.
7. Old passives and skills clean-up (3.3): medium, its own session, no player-visible change.

The item test script used here is not in the repo. If you want it kept as a tool (like `rankitems.mjs`, but much less
noisy and 2 minutes instead of an hour), say so and it can be added in a later session.
