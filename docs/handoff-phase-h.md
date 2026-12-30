# Handoff. Short on purpose: only what is true NOW. Older notes: `docs/handoff-archive.md` (search it, never read it whole).

## START HERE (2026-12-29)
- `main` has everything. Start your branch from it. Several chats run at once: `git fetch origin main` before you start and again before you push.
- No task is fixed as next: ask the user. The lists below are what is open; the linked doc has the details.
- Game page: https://claude.ai/artifact/5X2fTwJFkHr8CpH6w5wJip. Republish only on 'show me' (CLAUDE.md).

## WAITING FOR THE USER'S YES (ask, don't build)
- SUDDEN DEATHS ('one shot kills'): a tested version is ready, NOT in the game: `docs/proposals/sudden-deaths/README.md`.
- SKIN SETS: names, grouping, which are free or bought (art.md 'Hero skins').
- WALLET: agree what belongs to the account; is a server OK; cNFTs (`docs/seeker-plan.md` 'WALLET ACCOUNT'). In the game today: a PRETEND wallet in
  test builds (seeker.md). Prices, gems and payments = KIV, build nothing. Never ask for or store secret words or private keys.
- 4 damage items: Powder Pouch, Whittling Knife, Killing Spree, Overkill Gauntlet.

## OPEN WORK
- BOSS MECHANICS: Morthul and Ignatius are done. Left: SELA (140) and VHAROX (160), no ideas shown yet. bosses.md 'MECHANICS REWORK'.
  How: ideas first, one question at a time -> rules + data -> test -> balance. Balance on squads from real runs (`scripts/dev/boss-real.mjs`): random squads mislead.
- FLOOR 180 ABYSS KRAKEN and FLOOR 200 FIRST HERO: art and moves drawn, NOT in the game (bosses.md). No fight planning until the user asks.
- ENEMY GIMMICKS: the user wants to TALK through the 15 batch-3 enemies one by one before any change (enemies.md 'NEW ENEMIES BATCH 3').
  Change them in `scripts/art/add-enemies-batch3.mjs` RULES (re-running it keeps the art). NEVER re-run `enemy-anims.mjs` / `batch3-anims.mjs` for the 15
  true-3x small enemies, mimic, orcBrute, worm or the batch-3 enemies; after war_drum / phylactery also run `shatter-deaths.mjs`.
- SPECIAL ROOMS: the user asked for work here but gave no detail. Ask what they want first (floors-rooms.md).
- FLOOR THEMES still to do: Ignatius' own room, 135-139, 155-159, near 200 (floors-rooms.md 'FLOOR THEMES').
- BALANCE: Frost Warden (60) is the wall, floors after it are easier (`docs/analysis-2026-12-26.md`, written before the boss health changes).
- SEEKER STORE: steps and checklist in seeker-plan.md. The test on a REAL PHONE was never done (needs `dl.google.com` allowed); also check loading and speed there.
- CODE HEALTH: three functions are too big: `showEvent` (scenes/battle/events.js), `releaseSkill` (systems/battle/skills.js), `strike` (BattleState.js).
  Split them before the next big batch. The Ember Charm test (items-g) fails by chance now and then.
- SMALL: some art verdicts are missing (art.md 'waiting'); more battle music; loading-screen looks; the Merchant / Gamble / Puzzle look
  (analysis-2026-12-26.md part 4; some of it is done since).
- BRANCH NOT MERGED (ask): `ccr-2c2454b1-imi4w6`, Flask Barrage glass sound + less stutter after the reward screen.

## How to work with this user
- Beginner, vibe coding. Simple words, SHORT replies, small steps. One question at a time, with options (question tool); if it comes back
  '[No preference]', ask again in text. 'Stop asking' = show the numbers and wait.
- They judge on the PHONE and answer in one line. Fix exactly that thing, all notes of a round together. Voice typing: match an odd word to what is on screen.
- 'Hold on' / 'discuss first' = stop and wait. 'Ditch it' / 'before is better' = undo at once. 'That's not it' = undo mine first, then fix the right thing.
- Vague words ('rework', 'slide', 'the box colour', 'auto'): ask WHICH before building. When they say something exists, search all branches first.
- ART: show it first on the REVIEW PAGE (CLAUDE.md), 3 options that differ in KIND, not shading; a small trial before a whole group; ask for a reference
  picture early. Use the game's own drawing code, never a look-alike. Real things, no abstract rings or squares. Memory holds more art rules.
- UI: they want the dungeon visible, flat buttons, gold only on the selected thing. Options go IN THE GAME behind a switch; after the pick, delete the others.
- FEEL: calm, never interrupt the fight, never shift a moment they liked. 'Slow' or 'stuck' = stutter: measure frames under a 4x slowed CPU first.
- BALANCE: show tables (copies 1/2/3/5, before / after). No simulations unless they ask or the change touches balance. Strong things must be RARE; unfair luck
  bothers them. Keep an item's gimmick when reworking it.
- 'Push to main' counts for that round only. 'Don't commit' = keep it uncommitted and say so. Test screenshots with REAL data (invented numbers confused them).
