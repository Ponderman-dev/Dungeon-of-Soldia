# Achievements: the trophy shelf (built 2026-12-26)

Profile > ACHIEVE. opens it. 72 achievements in 8 groups on 4 pages; each is a statue on a wooden shelf. User's pick C (others: picture tiles, medals).

- **Files:** list, words, layout: `src/data/achievements.json`. Rules: `src/systems/achievements.js` (every kind of `when` is listed on top). Pictures:
  `src/data/trophies.json`, MADE by `node scripts/art/trophies/draw.mjs` (things typed in `things.mjs`; bosses, heroes, enemies = the game's own art).
  Page: `src/scenes/profile/trophyPage.js`. Putting a picture on its foot: `src/systems/trophies.js`. Test: `achievements.test.mjs`.
- **A boss not beaten = a QUESTION MARK** (user: a dark shape tells 'what kind of boss it is'). The name is '???' and a tap only says the floor. Never
  leak it elsewhere on the page. Every other trophy is a dark shape with its name until earned.
- **Checked** when a run ends (after the save) and when the Profile opens (`catchUpAchievements`: old saves get what they already did). Earned stays
  earned, also when a number changes. Never rename an id (saves, banners).
- **`soon: true`** = its boss is not in the game yet (Kraken 180, First Hero 200): cannot be earned, not in the totals (so 70 now), a tap says 'Coming
  soon'. WHEN SUCH A BOSS GOES IN: take `soon` away and put its real enemy id in `when.boss` (a test fails until then).
- **Last stand** reads `alone` on the run's boss record (`runStats.js`: one hero left as the boss fell). **Oops** does not count when the player gives up.
- **Numbers** come from `node scripts/dev/achievement-pace.mjs` (bot runs). Changed with it: Medic 20 000 -> 5 000 healing (best 2% of runs: 6 500), Hitter
  50 000 -> 500 000 damage (middle run: 119 000), Hoarder 10 -> 40 kinds of items (middle run: 32).
- **Not built:** nothing tells the player during or after a run that a trophy was earned (`summary.achievements` holds the new ids).
