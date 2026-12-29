# Handoff ARCHIVE (sessions 2-80, newest first). Old notes only: SEARCH it (grep) for a detail, don't read it whole.
The current handoff is `docs/handoff-phase-h.md`.

## WHOLE HANDOFF as it was until 2026-12-29 (sessions 60-80 + every lesson about working with the user), replaced by a short one
### START HERE, BOSS MECHANICS (2026-12-26): NEXT = IGNATIUS, THE FORGE HEART, floor 120 (user: 'Handoff for ignatius')
- BRANCH: `main` has EVERYTHING (Morthul's rework merged with the wallet / reroll / resurrection work). Start from `main`.
- THE TASK: the user is reworking the MECHANICS of 4 bosses: Morthul DONE, then Ignatius, Sela (140), Vharox (160). The art and clips of
  all four are done and approved. Read `docs/systems/bosses.md` 'MECHANICS REWORK' (Morthul = the example of how deep they go).
- IGNATIUS TODAY: melee, weak to ice, resists fire. HEAT 0-100: +5 a second, +6 per fire hit, -8 per ice hit, freeze -30; full = ERUPTION (2.2x
  fire on everyone + burn). SLAG HAMMER every 8 s (front hero, armor break). MOLTEN GROUND every 6 s (burn near him). Code: `tickHeat()` /
  `addHeat()` in bosses.js; his seams glow with his heat, and the boss bar has a heat gauge.
- HIS PROBLEM: fights end in 16-24 s and squads win 23% (56/240), so he erupts only about once every second fight: his heat never matters.
- FIRST: the user has NOT picked yet. Ask again (these three were offered): A HEAT RACE (my pick: stronger as he heats up; cool him down or survive
  the eruption and he turns to hard rock and cracks open for big damage), B THE FORGE (goes back to an anvil to forge armor and weapons, break them first),
  C LAVA FLOOR (lava slowly fills the room). Or their own idea. Then ONE question at a time, simple words.
- WHAT THEY LIKED ON MORTHUL (their words, a hint, not a rule for Ignatius): '100s fight is good'; 'tankier' but softer hits 'to prolonged the fight'; about 25-30%
  bot wins; summons and shields you can SEE; flat defense, not percent. Show how a mechanic looks, not only its numbers.
- HOW: rules + data -> test -> screenshots -> balance -> docs -> commit. New art or effects go on the REVIEW PAGE (memory). Videos when they ask:
  `node scripts/dev/record-bosses.mjs <outDir> 120` (wins only, in the background, minutes each).
- BALANCE: `node scripts/dev/boss-versions.mjs 120 7 now "ignatius.stats.health=6000,ignatius.stats.attack=8"` = the SAME squads fight every version (about a minute).
  Compare versions inside one run: random squads alone swing 18-29% between runs.
- GAME PAGE: NOT updated with Morthul (user: 'dont show m yet'). Publish only when they say 'show me'; build it from `main`.
- Hero id `bard` is `warden` now (`oldIds.js` keeps old saves working). A branch of another chat may still say `bard`: fix it when merging.
- The tracks below belong to other chats (wallet, floor 200 boss...); this one did not touch them.

### START HERE, TRACK 1 (2026-12-25): NEXT = WALLET LOGIN, PROFILE PAGE, SEEKER PERKS (user: 'Hand off')
- BRANCH: `main` has EVERYTHING (skins + boss art); the game page was rebuilt from it with every skin open. Start from `main`.
- WHAT THE USER ASKED (their words): 'change the profile page, and login page, like login with your wallet'; 'a segment where Seeker
  Genesis token activated, so they can enjoy perks', 'on the profile, I guess'; 'guides or help for the Solana segment'; 'figure out
  what are the things that connected to the account instead of the game software'; 'I think all of the skins can be turned into
  CNFTs for integrations'.
- NOTHING IS BUILT OR AGREED YET. All of it is design talk first: read `docs/seeker-plan.md` 'WALLET ACCOUNT + cNFT IDEA' (my suggestions and the
  open questions), then ask ONE question at a time, in simple words.
- ORDER (suggested): 1. agree what belongs to the account. 2. three looks of the login + profile page on the REVIEW PAGE, user
  picks. 3. build the screens with a PRETEND wallet (test builds only), no new libraries. 4. real wallet on the test network.
- Today's profile: `ProfileScene`, `profile.json`, title-base.md 'PROFILE'. Settings already has a WALLET row (CONNECT = Coming soon).
- Never ask for, or store, secret words or private keys. Prices, gems and payments stay KIV.
- The Android test app (step 2 of the plan) is still not done; it needs a real phone and `dl.google.com` allowed.

### START HERE, TRACK 2 (session 80 done): NEXT = THE FLOOR 200 BOSS, the FINAL boss (user: "next session we do floor 200 boss")
- BRANCH: `main` has EVERYTHING (session 80 brought it up). Start the next branch from `main`.
- THE TASK: ART + ANIMATION only. **No gameplay planning** (user: 'we dont want to plan gameplay yet'): no fight rules, numbers
  or data until they ask. The boss has no name, no theme and no entry in the game; `dungeons.json` bosses stop at 160.
- FIRST: ask what the final boss should be. Show the three huge dragon ideas again before drawing new ones
  (`LOOKS=docs/proposals/art-redraw/vharox-upgrade/floor200-ideas.json`: A Storm King, B Thundercloud Wyrm, C Black Tempest; they were
  'overkill' for Vharox) and offer 2-3 other simple ideas. ONE question at a time.
- THEN: 3 drawn looks -> pick -> small tweaks (they like 'a bit more details') -> moves, each with a `_2` version -> ask about a 2nd
  phase (they asked for one on the Kraken: enraged look, normal death turns into it, all moves again, spin + whip).
- STYLE: like the other bosses (SELA / FROST WARDEN: one flat colour per area, soft coloured outline, one light streak, slit eyes, about
  10-16 old-ramp colours). 3x pixels, near the others' size (about 50-60 tall, 60-70 wide). NO HOLY (memory). A 2nd phase = new SHAPES, not a recolour.
- WHAT THIS USER REFUSED (don't repeat): tilted or stretched pixels, long thin bodies, stick arms, limbs bigger or smaller
  than his own, hands / thighs that detach from the body when he moves, eyes that look like an iris, a second mouth,
  a weapon across the face, wings swapping in front of / behind the body, messy armpits, sideways lean in normal moves,
  SUPER BIG, round shiny shading ('artstyle looks super different'), a heavy body when it should be pretty, hair that looks like
  tentacles (two things next to each other need different colour AND shape), a change into phase 2 that is too short.
  A new VIEW of an approved character = the same face, hands and feet at true size, compared next to the standing one.
- HOW TO BUILD: copy the Kraken: look as layer functions (`scripts/art/boss-draw/kraken-detail.mjs`), limbs = skeletons with named poses,
  `film()` clips (`kraken-anims.mjs`; phase 2, spin, change: `kraken-rage-anims.mjs`). At most 41 pictures per part. Check frame sheets
  yourself before showing. A boss with wings / legs: `vharox-anims.mjs`. Rules: `docs/systems/art.md`.
- REVIEW PAGE (always, never a file, never the simulator unasked): https://claude.ai/artifact/Rds4ttodddqTnoDaac4vWd ,
  shared with the hero skins (another chat may update it: take the live version first); update ONLY `bosses.js`: how = art.md 'REVIEW PAGE'.
  A character not in the game yet: `EXTRA=<file.json>`. Notes: db collection `anims1`.
- SESSION 80 DID: FLOOR 180 = THE ABYSS KRAKEN, art + animation, on the review page, NOT in the game (bosses.md 'FLOOR 180'): calm look
  (picked) + moves; enraged look INK FURY with smaller white hair (picked) + all moves; the change from her death (made longer);
  a tentacle-only sprite. ALL APPROVED (user: 'Kraken moves good. Gameplay for later'): don't ask about her again, don't plan her fight until they ask.
- PIXEL SIZE (user asked): all heroes, all 9 bosses and the Kraken are 3x. Not 3x: Ice Knight (3.45x) and the minions Rat, Wisp, Imp,
  Mimic, Phoenix, Dark Spirit (2x). Offered to redraw them, no answer yet.
- LATER: her gameplay and putting both bosses in the game; Vharox's flying swoop is parked (bosses.md). The game page was not
  republished with the new boss art (only on "show me").

### HERO SKINS (2026-12-25): 28 in the game, the user moved on from skins
- 13 FREE (every hero 1; Knight, Rogue, Mage 2), 10 Seeker, 5 for sale. TEST builds open them all; store / itch builds keep them locked.
- OPEN: how the free ones are unlocked in the real game (my offer: floor 20 with that hero, floor 40 for the second); 15 more for
  sale; prices, gems, payments = KIV, build nothing. Notes: `docs/seeker-plan.md`, art.md 'Hero skins'.

### STILL OPEN (session 78): THE NEW ENEMIES' GIMMICKS (user: 'later we talk about these new enemies gimmick')
- ROADMAP (user): 10-12 more enemies -> 5 mini-bosses for floor 61+ -> 3 skins per hero -> Seeker store.
- THE TASK: a TALK first (the user wants to discuss, not have things changed unasked): go through the 15 batch-3 enemies'
  gimmicks one by one in simple words, ask what should change, THEN change. NO holy (memory rule). Batch the design,
  then ONE `node scripts/tests/curve.mjs 3 smart` at the end (baseline now: median floor 40, alive after 50: 40%, after 100: 5%).
- THE GIMMICKS NOW (details `docs/systems/enemies.md` 'NEW ENEMIES BATCH 3'; rules in `scripts/art/add-enemies-batch3.mjs`
  RULES, code `src/systems/battle/enemyTraits.js`, tests `enemies-batch3.test.mjs`):
  Rimebone Archer 30+ ice arrows chill | Bog Hag 40+ Hex = Weaken on the highest-attack hero | Coil Crawler 45+ shock
  bites, shock burst on death | Abyss Spawn 50+ fodder, splits into 2 Abyss Mites | Wyvern Whelp 55+ fodder flyer, shocks |
  Fallen Paladin 60+ strong, dark hits, Dark Aegis shields the OTHER enemies | Void Eye 60+ flying dark shooter, Marks |
  Storm Caller 65+ chain lightning through 3 heroes + shock (0.8 s cast) | Glass Weaver 70+ bites web heroes in place |
  Pit Fiend 70+ strong, burn, +15% attack per other enemy that dies (max 5) | Storm Wyvern 75+ flyer, Swoop onto the back
  hero | Soul Leech 80+ flyer, its hits heal the most hurt other enemy | Doom Herald 85+ Doom (a countdown: it goes off for 300% dark
  when it runs out; killing the Herald first lifts it; 1 s cast) | Frost Revenant 90+ strong, Grave Chill, freezes on death.
- HOW TO CHANGE A GIMMICK SAFELY: edit RULES, run `node scripts/art/add-enemies-batch3.mjs [ids]`: every entry is
  `art: 'own'` now and LOOK_KEYS keeps `minZoom`, so the re-run keeps the art, clips and pixel size (checked: no real
  diff). A NEW move id needs its clips: `node scripts/art/batch3-apply.mjs <id>` builds `release_<move>` (+ `windup_` with
  a cast time) for every ability automatically. Clip names are tested (`anim-clips.test.mjs`).
- NEVER re-run `enemy-anims.mjs` / `batch3-anims.mjs` for: the 15 true-3x small enemies, mimic, orcBrute, worm, the 15
  batch-3 enemies; after re-running it for war_drum / phylactery run `shatter-deaths.mjs` again.
- SMALL OPEN THINGS (ask, do not just do): flyers stand close together in a row (bigger art, old rules width);
  Ice Spirit Knight still 3.45x pixels; the big Spider's out-of-step walk; the MINION Mimic still has the old look;
  the rest of the animation review (heroes, bosses, old enemies, minions) has no verdicts; elites stay +1 zoom (user).

### STILL OPEN (session 76): SPECIAL ROOMS (user: "hand off for special room")
- NEXT TASK = SPECIAL ROOMS. Read `docs/systems/floors-rooms.md` first. Today: `rooms.json` = from floor 4, 25% chance,
  kinds treasure / mimic / fountain (Rest Fountain) / dealer (Skill Dealer) / puzzle; scenes `roomMethods.js`,
  `PuzzleScene`. The user gave no detail yet: ASK FIRST what they want (new rooms? rework one? how often?) with the
  question tool, one question at a time (they like "one by one" questions with options).
- SESSION 76 DID: HERO PASSIVES v4 (user: "some passives are too complex, like the Mage"; picked one by one;
  heroes.md 'HERO PASSIVES v4'): MAGE Arcane Power (each skill = +15% attack for the floor, max +75%; Splash Surge
  was tried first and was weak; Element Cycle + Reactions + Arcane Ward's Team Elements gone), KNIGHT Grudge charges from every hit TAKEN (+5%, max
  +100%; it did nothing without reflect items), CLERIC Grace without the self-buff, NECROMAGE Legion = skeletons +
  Souls (level growth moved onto the skeleton, minion items no longer x2). Rogue / Samurai / the rest kept.
  Old passives frozen in `scripts/tests/fixtures/heroes-v3-passives.json` (`passivesV3()`).
- Balance (review.mjs 4 all, before -> after): mean floor 34.6 -> 33.6; MAGE 35.3 -> 32.0 at +10% / 31.5 at +15% (8th-9th; was 6th), cleric 37.2
  -> 36.3, necromancer 36.2 -> 33.0, knight 36.9 -> 35.0 (noise ~1-1.5). User KEPT the Mage at +15%: 'later floors she
  will dominate' (later fights are longer, so more stacks). Ideas NOT taken: stacks carry across floors (too strong late),
  2 stacks on the first cast, shorter cooldowns, base stat buff.
- STILL OPEN from session 73: 4 damage items proposed, not approved (Powder Pouch, Whittling Knife, Killing Spree,
  Overkill Gauntlet); a 'best build' item ranking idea. Session 75 (no handoff written): NO DEAD ITEMS (17 items,
  item-decisions.md 'Session 75'), HOW TO PLAY tutorial (tutorial.md), reward screen speed fixes.
- PAGES: game page NOT republished this session. REVIEW PAGE (reuse it) https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN

### STILL OPEN (session 66): CONTINUE ANIMATION: REGULAR ENEMIES (apply the new art + new animations)
- READ FIRST for this task: `docs/systems/art.md` (the boss rounds) + `scripts/art/boss-anims.mjs` (the Powder Bandit
  part is the pattern for a small enemy).
- NEXT (user: 'handoff enemy animation, since we haven't tweaked the other boss designs'): the 37 REGULAR ENEMIES
  (`enemies-shaded-parts.json`; the POWDER BANDIT is already done: new bandit art + dark hood + lit bomb + idle / walk /
  hurt clips, a ready example of a small enemy with clips), then the 9 MINIONS
  (`minions-final-parts.json`). ASK FIRST how to go (which enemies first, how rich: bosses got parts + pixel pictures +
  move clips; 37 enemies probably need a lighter recipe) and do ONE enemy as a trial before the rest.
- BOSSES LEFT, ON HOLD until the user tweaks their DESIGNS: Morthul, Ignatius, Sela, Vharox (still old art, no clips).
- DONE THIS SESSION (art.md has every round; all in `scripts/art/boss-anims.mjs`, `node scripts/art/boss-anims.mjs [id]`
  rewrites that boss in enemies.json): all 10 HEROES (approved earlier), GRUKK (8 rounds, approved), BROOD MOTHER
  (approved), FROST WARDEN (approved: 'frost warden good'), RASK & VESH (Rask 3 rounds: now a ONE-HANDED SPIKED MACE drawn in
  the script, approved: 'rask mace is good'; Vesh got no complaint).
- RASK & VESH REWORK BROUGHT BACK: the session-43 rework (Gang Charge, Shadow Kunai, Powder Bandit, No Heal, on-hit
  armor break / bleed) sat on branch `claude/confident-johnson-e757cf` and never reached main; re-applied by hand
  (bosses.md). It was untuned (bosscheck 0%, 14 s wipes: everything stacks, no single cause); tuned to 15% (35/240,
  40 s; before the rework 17-20%). Numbers in bosses.md. Deep run after (curve 3 smart, 360 runs): median floor 40,
  5% pass floor 80; bosses 20: 88%, 40: 76%, 60: 50%, 80: 95% of only 20 squads, 100+: 100%.
- NOT DONE / OPEN: the hurt flinch fix was not seen live; bosses look pale for a moment in some live frames (cause not found);
  the Warden's old plate glint is gone; a Cleaver Charge right after Quake Jump cuts Grukk's landing clip short.
- BRANCHES (all 59 checked against main at the end of session 66): TITLE LOGO + STUDIO Sheet tab are MERGED into main
  (checked in a browser, no errors); the cursed items plan note is in `docs/systems/items.md`. STILL OUT, not merged
  (ask the user): `ccr-2c2454b1-imi4w6` Flask Barrage glass sound per flask + less stutter after the reward screen
  (conflicts), `claude/zen-ptolemy-4icpj9` MUSIC melody editor (a parallel session: leave it).
- BOSS ANIMATION RULES (learned from the user, keep for enemies): TOP-DOWN (no sideways lean / lunge; a raised weapon
  goes up beside the head, never across the face); faces = pixel pictures of the head, ONE mouth that gets taller;
  paint what is really behind a lifted limb; a weapon never leaves the hand; BRUTES hunch, no arms thrown up; a
  one-handed weapon lies sideways in the fist; NO STICK ARMS: say where the FIST goes and lay the arm to it, shoulder
  plates stay on the body and are cut right UNDER the plate; the REST pose must be all zeros (the hurt flinch is ADDED
  on top of the running clip); wind-up pose reached early and held shaking; long death clips; only a crit flashes.
- TOOLS: frame sheets + live fight screenshots were scratchpad scripts (gone with the session): a Playwright page that
  draws `samplePose()` per clip, and one that watches the sim (`VITE_DEMO=sim`, squads in `demoSquadSim.json`: floor
  80 is first now) and screenshots each boss action. Studio 'Skill' button plays a boss's moves in turn.
- SIMULATOR https://claude.ai/artifact/KEKqqs4wz1as6dXkF7yPZx, STUDIO https://claude.ai/artifact/1azV1LBUimRkeavNpQBgc7.
  GAME PAGE: still NOT republished (user rule below).

### PREVIOUS, STILL OPEN (session 60): ITEM / HEALING TUNING (continue), game page NOT republished yet
- Version 0.2.2
  (itch zip 0.2.2 given mid-session: it has the totem / music / Warden / boss resist / dealer changes, NOT the later
  item and page changes below).
- USER: 'don't update the game page yet, a lot of work still': NO republish until they say so (commit + push only).
- NEXT: ask what they want next. Likely more balance from the HEALING ANALYSIS (session 59 list: only the Cleric
  heals others steadily, Alchemist brew random, 6 heroes no healing; lifesteal thin (Bloodlust Mask legendary,
  Harvest Scythe crit-only); Conqueror's Flag probably the strongest healer; 7 unused old skills in skills.json:
  smite, divine_shield, ballad_of_rest, change_song, mystery_brew, blood_pact, savage_leap (check refs before deleting)).
- SESSION 59 DID (all on main; details in docs/item-decisions.md 'session 59' + systems docs):
  1. SHIELD TOTEM v2: falls after 4 HITS (+2 per copy, max 10; DoT/heals do nothing), back 20s after dying (fight
     time), keeps its hits between floors (no fresh totem each floor), stands higher (`totemAheadPx` 48). Much weaker
     than before in the bot; user chose 20s after trying 30 / 15. minions.md 'Session 59', `totem-hits.test.mjs`.
  2. MUSIC: battle turns 5-6 min (`turnSeconds` [300, 360]), 1s fade + 1s gap; silent `bossWait` screen from the
     door walk into a boss floor until the roar (the battle song used to play on). NOT heard in a browser yet.
  3. FROST WARDEN: Frozen Rest calls 1 Ice Knight (was 3). bosscheck 60 = 3% wins (was 0%; docs say 55%: the tool
     and the docs disagree, not looked into).
  4. BOSS BREAK-FREE: no stun/freeze again until 3s after the last one ended ('Resist' pops once), combat.json
     `bossBreakFree`. Brood Mother 53% -> 45%. bosses.md last part, `boss-breakfree.test.mjs`.
  5. SKILL DEALER: 4 pages (1 stat + 3 modifier), pick 1.
  6. ITEMS: SHARED POTION = extra 4th card, 15%, heals 40%, green (rarities.json `potion`); EMBER CHARM = fire charm
     like the others; KINDLING removed -> CINDER CLOAK (old Ember Charm: resist + burn melee attackers; icon = Mage
     Cloak in fire colours, a real cloak drawing not done); GAG RUNE = when the holder's stun/freeze ENDS the enemy
     gets a Mark +25% damage taken 3s (+1s per extra; shows as MARK); PHOENIX regen 6%/s; VITAL BAND 0.35%/s regen.
  7. PAGES: MEND = caster heals 15%, any skill, no cooldown cost; GREATER MEND cooldown cost 25% (was 40%); SECOND
     WIND PAGE REMOVED (the Second Wind Flask item stays). pageruns 12: Greater Mend +7.7, Mend +6.2, Blood Price ~+6.
- Still open: loading-screen LOOK options, Brave stutter on the Seeker?, MORE BATTLE MUSIC, looks in fights, Heroes
  LIST banners, Holy damage (don't touch the Cleric until asked), 'made by' credit, Android sound without a tap,
  Settings HELP, the deep BUG HUNT / OPTIMIZATION / SECURITY CHECK.
- REVIEW PAGE (reuse it): https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN ('Soldia Heroes Pages'; db `banners`,
  `music`).

### How we work with this user
- SESSION 71 lessons (item icon style, 10 rounds): they judge by ZOOMING IN on the phone and answer through the page's
  note box, then say 'read my note'. Each note flips one thing ('too bevely' -> 'roundish' -> 'squarish' -> 'still
  not it, make a variation of the OLD icons, but balanced' -> 'colour edge good' -> 'messy' -> 'missing / extra
  pixel' -> 'try black outline'). What ended it: stay close to the OLD drawing, and let RULES place every shadow /
  outline pixel so nothing is uneven. Show 6 samples, never redraw everything on one note. 'Logo' = icon (voice).
- SESSION 66 lessons (animation): they judge on the phone and answer in one line ('feels like puppet', 'weapon not
  great', 'very girly', 'hit is too far'): fix that exact thing, one round each, republish Studio + Simulator. When a
  word is vague ask with the question tool, but their next message may overrule the pick (two-hand poleaxe -> 'no,
  one handed axe or mace'). They REMEMBER past work better than the docs ('we have worked on several skills together'):
  when they say something exists, search ALL branches before answering. They want numbers before tuning ('let's
  investigate'), then 'tune it' + 'deep run' (= `curve.mjs 3 smart`).
- SESSION 65 lessons (cohesion): a short answer can flip the direction ('make minions follow enemies' -> 'how bout the
  other way around' -> 'dont change too drastically' -> 'just change shading?'): show a SMALL trial (3 sprites) first,
  never redo a whole group on one sentence. They spot real bugs in mocks (Warden's double armour): look at stills hard.
- SESSION 61 lessons (art): they dropped 'same characters, new style' for 'entirely different designs', one hero at
  a time. Round 1 too wild ('too different'), round 2 too close ('too samey'): aim between. They answer with a letter
  or number plus one fix; 'before is still better' = revert at once. A mock in the real battle screen settled colours.
- SESSION 59 lessons: they send many small requests in a row, often with voice-typo words ('sharp portion' = Shared
  Potion, 'man / greater man' = Mend / Greater Mend, 'merchsnt' = Skill Dealer): read the closest real name, say which
  one you took. Short answers with a missing number: pick one, say it, give the test-run numbers. When a wording has 2+
  meanings ('4 skill books') ask with the question tool first. They stop runs mid-way ('ditch it', 'no add extra
  health'): undo at once, no argument. Messages can arrive mid-turn: finish the current step, then do theirs.
- SESSION 58 lessons: 'X auto instead of tap' was a SETTING DEFAULT, not a new feature: when a word could mean a
  setting that exists, ask with the question tool BEFORE building. 'Show me' = put it on the game page (they don't read
  screenshots in chat). Measure stutter with a 4x slowed CPU on a production build (frame times + camera position
  per frame); the first visit to a page was the slow one. Keep their ORDER words exact ('finish the glide, THEN the logo').
- SESSION 57 lessons: 'show me options' = build the options IN THE GAME (one code path per style), screenshot the real
  pages (Playwright on the dev server; `window.__game`, scene 'Heroes', call showHero / showEntry) for 2 heroes each,
  put them on the review page with one PICK button per group (db), then apply the pick and DELETE the unused styles.
  They want 5-6 options when unsure ('looks incomplete'). Word traps: 'stats' on the hero page meant PLAYTIME records,
  not hero stats; 'the passive should be the highest' = listed first; 'armoury' = the looks. They pick fast on the
  phone and say 'push to main' / 'give me a zip' at the end of a batch. Music: when new songs miss, they fall back to
  their LOVES (RPG 8 / 10) in the game first, then want more options.
- SESSION 56 lessons (skill book balance): 'bring the full list' = tables by tier; they gave ranges ('50-100%', '15-20%')
  + 'make it balanced': pick inside their range, then use pageruns to fix the strength with a SIDE COST (cooldown) rather
  than shrinking their number. Damage-only pages barely matter (skills = 15-40% of damage): shorter cooldowns and new
  effects do. 'Push to main' is per round: ask again for the next round. 'Recheck, X changed' = fetch origin and look
  at main (other sessions run in parallel: the Warden landed on main mid-session).
- SESSION 55 FLOOR lessons: 4 rounds of my own redesigns were all rejected ('too different', 'not it'); what worked
  was the user's REFERENCE PICTURES drawn with the game's OWN art code (same colours / moss / door), then their mix
  ('floor C, walls mix, props mix'). Ask for a reference picture early. 'Walls mix' did NOT mean side walls (they hated
  them): when a mix word is unclear, show only parts they named. Props must never sit in the fight path.
- SESSION 55 lessons: asked 'what feels wrong' with options, they answered 'my idea' and then described it in one line:
  build THEIR idea directly, then tune in quick rounds ('faster', 'don't wait', 'wait 0.5-0.7s'), republishing each round.
  Feel bugs ('still battling after defeat'): reproduce in the browser with and without the fix (before / after).
- SESSION 54 lessons: pick rounds on the reused review page worked (TODAY / A / B / C per row + I PICK THIS, picks read
  from the db). 'Not centered' / 'doesn't reach' = check the REAL game with frame crops (Playwright, fixed crop on the
  target, hero/enemy made unkillable) and still renders of the effect on a sprite from both sides; then fix the cause
  (it was the front-edge anchor, the push-apart gap). 'Still doesn't feel like it reached' after a picture-only fix =
  change the RULES position (they accepted pushing enemies aside). Ambiguous words ('slide') -> ask with options first.
- SESSION 53 lessons: the user wants pictures / effects to look EXACTLY like the game ('not what it looks like in
  game'): reuse the game's own drawing code (hitFx recipes, orders.js lines, iconPop, bars, popText sizes and colours),
  never look-alikes. A 'simple tool' must be SIMPLE: the music Arranger (many controls) got 'wtf, I can't understand a
  single thing' and was hidden. Before a big feature they asked for '4 questions first on how you will tackle it'
  (question tool, 4 questions with options), then 'do 4 first, then the rest'. Timing words matter: an added bar that
  moved a landing later 'ruined' it: never shift the moment they liked.
- MUSIC (session 52): the user judges by ear on the board (LOVE / MAYBE / NO + short notes) and changes direction often
  ('too cyber', 'too cheery / town', 'too gothic', 'too trebly / reverb', 'just 8-bit'); their LOVES were all retro RPG
  tracks by Pixel-boy and xDeviruchi. Measuring loved tracks (spectrograms, balance numbers) helped explain WHY, but our
  own compositions never landed: prefer music they pick, and help them shape it. They stayed in one very long session
  despite fresh-session advice: suggest it once per topic change, then follow their lead.
- FEEL WORDS (session 49): 'slow' / 'looks stuck, like low FPS' = STUTTER, not length: record every frame's camera /
  positions under a 4x slowed CPU (CDP setCPUThrottlingRate) and find the frame gaps before changing timings. A faster
  slide was 'way weird and bad' (reverted). 'Not that, X' = undo my change first, then fix X.
- LIVE SWITCH TRIALS (session 49): options in the game behind HTML switch buttons that apply LIVE (no reload: user 'can u
  make it not always restart'); they flip on the phone and answer with a screenshot + fixes ('Dusk looks good, change
  the green button' -> a MAIN colour switch). After the pick: make it the real look, delete the trial, push main.
- They want the REFERENCE'S SHAPES, not only its colours ('sharp borders, no corner borders, one-colour buttons, no
  bevels / bands / gold'): copy the kind of drawing, not just the palette.
- Careful with sed/python one-line edits: a '// comment' put BEFORE a chained call (.setOrigin) disabled it (TAP TO
  START went off centre). Look at the screen after every edit.
- SWITCH TRIALS (session 48, worked very well): for 'not neat' / 'show me options': ask WHICH parts with the question
  tool (multi-select), then put every option IN THE GAME on the squad demo page behind a row of cycling switch buttons
  (NAMES 1/4, BARS 1/4 ...; localStorage), plus PNG sheets side by side. They answer with a phone screenshot of the
  combo they like + one fix ('this, bring the row down a bit'). Then delete the other options + switch, commit.
  For a font they first said 'a PNG is not the best way to see text, show me a mini demo on app': a small phone-size
  page with switch buttons (on the reused review page).
- LOOK ROUNDS (session 47, worked very well): when unsure the user says 'I need to see it' / 'do all three': build
  every option INTO THE GAME behind a small switch button in the dock (registry key + scene restart) on a DEMO PAGE
  (`build:squad-demo`), republish it, let them flip on the phone; on their pick delete the other options + the switch.
  They then send phone screenshots with short fixes ('too crowded', 'not clear how to scroll', 'not bold'): fix all in
  one round, republish the demo. Words can be misheard by voice typing ('goal' = gold, 'bend' = band, 'scroll design'
  = the gold one): when a word makes no sense, match it to what is on screen.
- PAGE / BALANCE WORK (session 46): 'go on' = next batch without asking; 'go with your suggestions' = apply all of my
  listed suggestions; they asked 'how did we test items?' before agreeing to a new tool: explain the existing tools
  first, then propose. They like a ranked table + before / after table, then 2-3 concrete options to pick from.
- 'Rework X' is vague: ask WHAT should change with the question tool (look / how it works / what it offers / steps);
  their 'Other' answer is the real request ('fewer picks so harder to get good choices').
- RARITY (session 45): the user worries about SNOWBALLING ('OP pages after every boss = too easy'): strong things
  must be RARE (legendary 20% per boss, hero pages 5%). Ask for odds with 'about 1 run in N' meanings.
- PICKING ART (session 45): first round of 3 kinds rejected ('let's try something else'), second round of 3 other KINDS
  got a pick. Mock 8 real items per kind in one PNG (frame = tier), then the question tool.
- MINIMAL UI (session 44): they want the dungeon visible; small upgrades to today's layout beat new concepts. 'A tiny
  bit fancy' = ONE small ornament on the main button only; show 3-5 real variants, they trim ('without the diamond').
- 'DIFFERENT APPROACH, not a different style' (session 43, art + UI): variants that share a layout or proportions read
  as 'too similar'. Offer concepts that differ in KIND (layout, where things sit, what is shown), and ask first with
  the question tool WHICH kinds they want to see. They reject by family ('don't like clean glass and party cards') and
  ask for 'more that fit the pixel RPG stuff': stay inside pixel-RPG traditions.
- 'See in depth if it can be triggered again' (session 43): they like a STRESS TEST with numbers (before / after table)
  for feel bugs, not just a fix. Real input events found what the unit tests could not.
- 'Let's do all' = go through the whole list without asking per step, still one commit per step.
- LOOK ROUNDS (session 42): a SCRATCH COPY of the repo (`tar` to the scratchpad, symlink node_modules, own vite port,
  `?hub=` flags) for big layout trials; 3-up PNG sheets on the real floor for new prop shapes (python draws pixel rows).
  Their answers are often a new direction in 'Other' ('neater', 'simpler', 'not that kinda dim'): ask what they mean
  with options before building. Keep the stop hook waiting until they say 'great'.
- LOOK TRIALS (session 41, worked well): a dev url flag per variant (?pal=, ?skf=), Playwright screenshots side by side
  (2x zoom crops for small HUD bits), SendUserFile + the question tool; apply the pick, delete the trial code.
- Ambiguous 'the box colour' (session 41): ask WHICH box before building variations (I guessed wrong once).
- Look changes stay UNCOMMITTED until the user OKs them ('great' counts); explain to the stop hook instead of committing.
- REFERENCE PICTURES (session 40): the user sends screenshots of other games ('like this'); make OUR OWN take, try it in
  the real game, show real screenshots on the review page; they then ask for 'more variations / other palettes'.
- They reply with short fixes after trying the preview on the phone (overlaps, readability, which button is red):
  fix all in one round, rebuild the preview once.
- UI LOOK rounds (session 37): they reject a lot and say 'try more first'; show the real game (camp + 4 menus) per style,
  label each, and offer palettes / 'neater' versions of the one they half-like. '[No preference]' = ask again in text.
- 'Discuss first' / 'Hold on' / 'let me write first' (session 30) = STOP and wait for their text; no building meanwhile.
- Unfair luck bothers them ('potentially BS'): when a random move can pile up on one hero, show sims (hits per hero) and spread rules.
- MOCK-UPS (session 34): 'before doing anything show me a png' = fake HTML page in the scratchpad + Playwright PNG
  (SendUserFile), no code changes; then small rounds of their tweaks. Art: they want DIFFERENT SPRITES (shapes), not
  shading variants; they send phone sketches to copy; hero sprites ~24 px tall like today's.
- ART changes: show in-game clips/frames (SendUserFile, plus a slow-motion copy), then the question tool; the user
  answers with sketches or references (e.g. 'like Sven's cleave') and wants ONE clean line, not layered effects.
- NUMBERS: the user wants to SEE stats (tables in chat, floors side by side, real enemies like Goblin/Orc Brute) before
  picking; 'stop asking questions' = show the numbers in chat, then wait (no question tool, no review page unless asked).
- NO BALANCE SIMULATIONS unless the user asks (user, session 24: 'no need run simulation'): curve/review/itemruns cost time.
  (Session 29: the user asked for sims and liked the tables; for a balance topic they ask for, sims are welcome.)
- 'Don't commit / don't push a preview' (user, session 25): when they say it, keep changes uncommitted and say so (the
  stop hook will nag; explain, don't commit). Preview only when they ask.
- Beginner, vibe coding: explain simply, small steps, ask before design changes. Picks: use the QUESTION TOOL (user asks
  'questions'); include what each extra copy adds (stacking). If it comes back '[No preference]', ask again, don't guess.
- MENU MOCK-UPS (session 35): they draw phone/iPad sketches ('custom pixel art here'); copy the sketch, then variations.
- Show ideas on the EXISTING review page first (docs/proposals/skill-fx), build into the game only after the user's OK.
- 'Propose several designs' = 3 real in-game screenshots side by side, then the question tool; if all are rejected,
  ask WHAT feels wrong (question tool with typical reasons) before drawing more.
- ART / LOOK CHANGES (user rule, 2026-10-19): ALWAYS show it IN THE GAME first, never apply unseen: a copy of the repo in the
  scratchpad with its own vite port, Playwright screenshots (+ zoomed crops), then copy the files over on 'apply it'.
  Keep replies SHORT (user: 'that is so long!'); few variations, then let them pick.
- Style rules (learned): calm, never interrupt the flow (no screen flash / speed lines over everything); REAL things, never
  abstract geometric rings/squares/diamonds; attack skills = aggressive movement + a small shake; hits BRIGHT and BIG
  enough to read; beams short; enemies jitter when hit hard; skill name in CAPITALS over the hero.
- Item reworks: the user keeps an item's GIMMICK (Sharpest Blade = no elements); rework around it, don't remove it.
- QUESTION TOOL (session 31): after a worker restart it can come back '[No preference]' twice: then ask in TEXT.
- Item reviews (session 31): user wants ONE simple line per item; lists of 4 ideas, they often answer 'other'/'more':
  give a longer list in text. They decide stacking per copy each time (show copy tables 1/2/3/5).
- Balance (session 33): the user picks from option tables (question tool, copy tables 1/2/3/5) and often says 'No sim'.
- Item numbers: docs/item-decisions.md is the truth. Old open item notes (Moonlight Twinblade, watch list): archive 'Open right now'.

## SESSION 79 (archived; started as): START HERE (session 79 done): NEXT = THE LAST TWO BOSSES, floor 180 and floor 200 (user: "handoff for the last two boss")
- BRANCH: `main` has EVERYTHING (session 79 brought it up). Start the next branch from `main`.
- THE TASK: ART + ANIMATION of two NEW bosses. **No gameplay planning yet** (user: 'we dont want to plan gameplay yet'):
  no moves / numbers / data until they ask. Floor 200 = the FINAL boss (Vharox at 160 no longer is). They have no name,
  no theme and no entry in the game; `dungeons.json` bosses stop at 160.
- ORDER: 1. ask what the floor 180 boss should be (offer 2-3 simple ideas, one question). 2. show 3 drawn options on the
  review page, user picks. 3. small tweaks. 4. cut into parts + clips. 5. verdict. THEN floor 200.
- FLOOR 200: three huge dragon drawings are kept as ideas (`docs/proposals/art-redraw/vharox-upgrade/floor200-ideas.json`;
  they were 'overkill' for Vharox). Show them again before drawing new ones.
- NO HOLY (memory). Start SMALL and simple, near the other bosses' size ('chill', 'SUPER BIG' came up twice).
- WHAT THIS USER REFUSED (don't repeat): tilted or stretched pixels, long thin bodies, stick arms, limbs bigger or smaller
  than his own, hands / thighs that detach from the body when he moves, eyes that look like an iris, a second mouth,
  a weapon across the face, wings swapping in front of / behind the body, wing skin on the wrong side when flying,
  messy armpits, sideways lean in normal moves (the fight is seen from above). A new VIEW of an approved character = HIS OWN face,
  hands and feet at true size, a body as short as his; compare next to the standing one before showing it.
- ANIMATION STAYS SMOOTH (blocky 8 fps was tried and dropped: only he would look different). Each move gets a second version (`_2`).
- HOW TO BUILD: copy the pattern of `scripts/art/boss-draw/vharox-anims.mjs` (parts + `film()` clips; wings = a skeleton,
  legs = hip locked to the belly, the leg itself changes), run by `node scripts/art/boss-anims.mjs <id>`. Rules: `docs/systems/art.md`.
- REVIEW PAGE (always, never a file, never the simulator unasked): https://claude.ai/artifact/Rds4ttodddqTnoDaac4vWd ,
  shared with the hero skins; update ONLY `bosses.js`: how = art.md 'REVIEW PAGE'. Notes: db collection `anims1`.
- SESSION 79 DID (all approved, in the game data): new art + animations for MORTHUL, IGNATIUS, SELA, VHAROX (new wings, two
  tails). Vharox FLYING down / left / right is drawn + animated (`vharox-fly.mjs` -> `vharox-fly.json`) but NOT in the game: how
  the fight uses it is parked (bosses.md, 'Idea for a SWOOP'). A Holy Nova test that failed at random now uses fixed dice.
- NOT DONE: the game page was not republished with the new boss art (only on "show me"); no balance runs (no fight numbers changed).

## SESSION 78 (archived 2026-12-24): what it did
- SESSION 78 DID (all approved by the user, all in the game, game page + simulator rebuilt 2026-12-21):
  1. NEW ENEMY ART, FINAL: all 15 redesigned by hand (`scripts/art/batch3-draw/hand.mjs` -> `batch3-v5/`), picked on the
     review page, animated + applied by `scripts/art/batch3-apply.mjs` (PICK map). True 3x (`minZoom: 3`), `height` =
     real art height. art.md 'New enemies batch 3: the final look' has the user's rules (BIG and GRAND, not grey /
     robotic, a head must belong to its creature; Pit Fiend's arm is built LIKE GRUKK: own `armR` + cleaver in the fist;
     Storm Wyvern wings beat in 3 drawn pictures). Agents were NOT used (rejected before); hand-drawn rows of letters work.
  2. SHATTER DEATHS: War Drum and Phylactery break into pieces (`scripts/art/shatter-deaths.mjs`).
  3. Spiderling legs + walk, chest-look MIMIC (`mimic-chest.mjs`), ORC BRUTE + CAVE WORM at true 3x + the worm's BURROW
     clips (`chunky-3x.mjs`, bossView.js), Bandit King shoulder plates follow his arms (`boss-anims.mjs` rask()).
  4. ANIMATION REVIEW PAGE (reuse it; user rule in memory: review page every time, the simulator only when asked):
     https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN , builder `docs/proposals/skill-fx/make-anim-review.mjs <out>`
     (every character's clips; tab 'New designs' = `SHOW` in hand.mjs; notes in db `anims1`, id `<group>_<id>`).

## SESSION 77-78 (archived; started as): START HERE (session 77 done): NEXT = NEW ENEMY ART (batch 3) + the last pixel-size cleanup
- BRANCH: `main` has EVERYTHING (session 77 brought it up). Start the next branch from `main`. Version 0.2.7.
- ROADMAP (user): 10-12 more enemies -> 5 mini-bosses for floor 61+ -> 3 skins per hero -> Seeker store.
- BATCH 3 = 15 NEW ENEMIES (12 + Storm Wyvern + Frost Wyvern + Abyss Mite): RULES + TESTS DONE and in the game
  (`scripts/art/add-enemies-batch3.mjs`, `enemies-batch3.test.mjs`, enemies.md). ART NOT DONE: they still wear
  placeholder / borrowed art. No balance pass yet (do ONE `curve.mjs 3 smart` at the end).
- USER RULES for this art (learned the hard way, read `docs/systems/art.md` 'old enemy style' + 'TRUE 3x' first):
  NO holy attacks / weaknesses; 3 design options per enemy; the 9 rules in `docs/proposals/art-redraw/batch3-options/BRIEF.md`;
  SAME STYLE AS THE OLD ENEMIES (old colour ramps, coloured outline visibly darker than the body, never black, few
  colours); TRUE 3x PIXELS like the heroes; Storm Wyvern = one of the biggest normal enemies, "big and badass".
  REJECTED: agent drawings ("overkill"), repainting them in old colours ("looks worst", `match-old-style.mjs`),
  first from-scratch trial `scripts/art/batch3-draw/oldstyle.py` -> `batch3-v3/` ("too boring, the design, but the
  style i think it passable": Rimebone Archer, Coil Crawler, Abyss Spawn). So NEXT: bolder designs in that same style,
  trial 3 enemies first, on the review page (collection `enemies3v4` had no verdicts yet).
- TRUE 3x DONE (session 77): the 15 small enemies that drew at 2x (slime, bat, spider, rat, fireImp, frostWisp,
  puffshroom, beetle, stormSprite, egg_sac, spiderling, swarmling, boneRat, shadeWisp, mushling) are REDRAWN by hand
  at 3x and IN THE GAME with their old clips (`scripts/art/true3x-trial.mjs` draws, `apply-true3x.mjs` applies:
  offsets x 2/3, extra pictures rebuilt, `minZoom: 3`; rules width unchanged). NEVER re-run `enemy-anims.mjs` for
  these 15 (it would overwrite them). To redo one: put its old def back (git show e52cc40~1), edit the trial script,
  run both. What worked: keep the old sprite's character and shapes, do not shrink evenly; show the user early.
- ALL 15 TRUE-3x REDRAWS APPROVED (session 78, on the animation review page: 'the new 3x redraws are all okay now').
- MIMIC RESKINNED (session 78, user: 'reskin it to look more of the current chest'; APPROVED: 'Mimic is good'): built from the
  room chest art (`scripts/art/mimic-chest.mjs`, roomProps `chest`), chest size, TRUE 3x (was 4x, bigger); teeth on the
  seam, eyes + tongue behind the lid; old clips kept; rules `bodyWidth` untouched. NEVER re-run `enemy-anims.mjs mimic`.
  The MINION Mimic (item summon) still has the old look (ask). Not seen in the game yet (review page only).
- ORC BRUTE + CAVE WORM AT TRUE 3x (session 78, `scripts/art/chunky-3x.mjs`; WAITING FOR THE VERDICT on round 2): hand
  redrawn with 4/3 the pixels, same screen size, clips kept (offsets x 4/3), `height` = old x 4/3 (formation.js spaces
  rows by it: the first try used the new drawing's height and broke a movement test). Round 1 notes: Orc 'looks lean'
  (arms / legs had kept their pixel count: now arms 4 wide, body 18 wide), worm 'head looks bad' (now the old wide maw
  with two rows of teeth + a tall eye). Round 2: worm 'detaches from the ground' when it attacks (tail now runs on down
  behind a 1 px taller mound). NEW: BURROW ANIMATION (user: 'go underground when he is teleporting'): clips
  `windup_worm_burrow` (sinks) / `release_worm_burrow` (shoots out), played by bossView.js on the `burrow` / `surface`
  events; seen in a dev fight (`?floor=40&lineup=worm*2`), waiting for the verdict. NEVER re-run `enemy-anims.mjs orcBrute worm`.
- Session 78: Orc Brute / Cave Worm burrow APPROVED ('good'). BATCH-3 REDESIGN ROUND 5 (user: 'ditch the current design,
  redesign everything again, same rule'): hand-drawn in `scripts/art/batch3-draw/hand.mjs` -> `docs/proposals/art-redraw/batch3-v5/`,
  3 options each, true 3x. TRIAL of 3 (Rimebone Archer, Bog Hag, Coil Crawler) is on the review page tab 'New designs'
  (picks in db `anims1`, id `design_<id>`, verdict `pickA/B/C`); PICKS so far (round 4): Rimebone B3, Bog Hag B3, Coil Crawler B, Abyss Spawn B, Abyss Mite B, Wyvern Whelp A, Void Eye A2,
  Storm Wyvern A2, Soul Leech C, Fallen Paladin A, Frost Revenant C, Doom Herald B, Glass Weaver A; OPEN: Storm Caller A2 vs A3
  (armour face), Pit Fiend A2 vs A3 (new right arm). User wants them BIG and GRAND (end-game enemies), nothing grey / robotic.
  The page shows only `SHOW` in hand.mjs. ANIMATED + IN THE GAME DATA: `node scripts/art/batch3-apply.mjs` (PICK map: Storm Caller A3, Pit Fiend A4 = built LIKE GRUKK (user): own `armR` part from the shoulder + cleaver held sideways in the fist; Storm Wyvern wings beat in 3 drawn pictures;
  13 of 15 animations marked Good) writes parts + clips into enemies.json (true 3x, `minZoom: 3`, real art `height`). Waiting for the user's
  animation verdicts (review page, tab 'New'). Pit Fiend APPROVED. DONE: fight check in the dev game (4 test line-ups at floor 60, all 15 draw and fight, no errors) and the
  end-of-batch `curve.mjs 3 smart`: same as before the new art up to floor 60 (median 40, alive after 50: 40%), a little
  harder after 60 (alive after 100: 5% vs 6%; 360 runs, within noise). OPEN: Storm Wyvern wing-beat verdict; flyers stand close together.
- USER OK'D EVERYTHING (2026-12-21): new enemy art, animations and shatter deaths are in the game, the game page is rebuilt,
  `main` = the session branch. NEXT (user): talk about the new enemies' GIMMICKS.
- SHATTER DEATHS DONE (approved): War Drum breaks into 7 pieces, the Phylactery's crystal shatters and its base
  stays: `node scripts/art/shatter-deaths.mjs` (run it again after any enemy-anims.mjs re-run of these two). The simulator
  (`demoSquadSim.json`) now starts with 4 line-ups of the new enemies (+ War Drum and Phylactery).
- BANDIT KING (Rask) SHOULDERS (session 78, user: 'make his shoulders move with his hands, tastefully'; waiting for the
  verdict): the one `shoulders` part is now `shoulderL` + `shoulderR`, each takes a small share of its arm's move
  (`plate()` in boss-anims.mjs rask()).
- STILL A DIFFERENT PIXEL SIZE: Ice Spirit Knight 3.45x (Fallen Paladin / Frost Revenant borrow it). ELITES STAY +1 zoom
  (user: 'scale the size is ok since we want to differentiate elite and normal').
- PAGES: SIMULATOR updated (first 3 fights = the 15 redraws, `demoSquadSim.json`). REVIEW PAGE (reuse it)
  https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN : builder `docs/proposals/skill-fx/make-enemy-review.mjs` (env
  ONLY, COLLECTION, LEAD, OPTIONS_DIR, TRIAL3X; light stage behind sprites); notes via db_list. Game page NOT republished.
- ANIMATION REVIEW (session 78, on that same review page now): every character with clips (78: heroes, bosses, enemies,
  3x redraws, new enemies, minions), all moves playable, slow motion, Good / Change + note in db collection `anims1`
  (doc id = `<group>_<id>`). Builder `docs/proposals/skill-fx/make-anim-review.mjs <out>`. No verdicts read yet.
  SPIDERLING redrawn again from the user's note ('all 6 legs not balanced'): 3 separate nested legs a side, feet evenly
  spaced on the ground (`true3x-trial.mjs`), + a mirrored whole-pixel walk (clip fix at the end of `apply-true3x.mjs`).
  Approved ('okay nice'). The big Spider has the same old out-of-step walk (not changed, ask).

## SESSION 73 (archived; started as): START HERE (session 73 done): NEXT = ASK THE USER (likely: the 4 damage items, or a 'best build' item test)
- BRANCH: `main` has EVERYTHING (session 73 brought it up). Start the next branch from `main`. Version 0.2.4.
  Item icons: all 123 are polished letter maps now (`scripts/art/item-icon-maps.json` `polished`).
- SESSION 73 DID (details: commits + the docs named):
  1. STONE GOLEM health 700 -> 350 (was a 30 s hit sponge). enemies.md.
  2. MOVEMENT: no stutter walking around a fighter (big-body 30 px dart bug, walk on to the free spot `spotKeepMs`,
     a melee fighter is not nudged out of its foe's reach `holdInReach`, `walkMaxStep`). movement.md 'NO STUTTER'.
  3. HIT SPONGE FIX (TRIAL, keep unless the user says otherwise): every hero attack growth +5% per level, enemy floor
     scaling `hpPerStep` 0.5 -> 0.4, `attackPerStep` 0.42 -> 0.53. Floors 51-60: hits to kill a normal enemy 23 -> 14,
     fights 12 s -> 9 s; smart median floor 40 (same), random drafter 28 -> 36. balance-tools.md 'HIT SPONGE FIX'.
  4. ITEMS (item-decisions.md 2026-12-17): CUT Hunter's Badge, Elite's Badge, Vital Band, Exploiter's Lens (engine code
     + icons kept). NEW Campfire Kit (squad +5% win heal), Field Rations (every 5th death heals 10%), Soothing Bonfire
     (epic: an elite's death lights a 7 s healing fire, `bonfireFx.js`), BUCKLER rework (more block below 50% health).
     116 items. Bosses 20/40/60 at 92/84/51%.
  5. ART for those 3 items: the USER PICKED from options (review page db `healItemPicks`): icons + the fire look.
- USER RULES LEARNED THIS SESSION:
  - NEVER put art in the game unreviewed ('u didnt ask me to review before putting in game'): icons, effects, sprites
    = draw 3+ options, show them (live animation + real fight frames for effects) on the review page with PICK
    buttons, apply the pick, delete the rest.
  - Situational / build items are NOT cut on ranking numbers (whistle, hex doll, sucker punch glove, reaper bell,
    iron will talisman): the bot drafts at random, so build items always rank low.
- OPEN / NEXT:
  - 4 DAMAGE ITEMS proposed, NOT approved: Powder Pouch, Whittling Knife, Killing Spree (on-kill crowd clearing),
    Overkill Gauntlet. Gaps found: no on-kill area damage, no %-max-health damage (all item damage = % of attack).
  - Idea offered (not asked for): a 'best build' ranking test so situational items are judged inside their build.
  - movement.test 'once settled ... overlap' was already flaky before session 73 (limit now 0.4).
- PAGES: game page updated at the end of session 73. REVIEW PAGE (reuse it) https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN
  now holds the heal-items pick page (its builder was deleted after the pick; rebuild a page per round).

## SESSION 71 (archived; started as): START HERE (session 71 done): NEXT = REDRAW THE ITEM ICONS IN BATCHES (style agreed, 6 of 120 done)
- BRANCH: `main` has EVERYTHING (session 71 brought it up). Start the next branch from `main`. Version 0.2.4.
- READ FIRST: `docs/systems/art.md` section 'ITEM ICON STYLE v2' (the look, the rules, what the user rejected in 10
  trial rounds: do NOT reopen the style). Scope = ITEM icons only (skill icons / book page icons: not now).
- THE STYLE IN ONE LINE: a balanced, tidier VERSION OF THE OLD ICON (same subject), black outline, flat colour +
  one 1-pixel shadow + one small straight highlight, exactly centred, one shared palette.
- HOW TO DRAW ONE: add a 16x16 letter map for the item id in `scripts/art/item-icon-maps.json` `maps` (only the parts'
  colours + the highlight; never type shadow or outline letters), run `node scripts/art/item-icons.mjs`, then
  `node scripts/tests/item-icons.test.mjs`. The script adds shadow + outline, centres, and STOPS when the body
  (without outline) is not an even width and height (12x12 body is typical, 14x14 the most). A new material =
  add its 3 letters to `palette` (+ `shadow`). Look at the OLD icon's rows first (`itemIcons.json`) and keep its idea.
- DONE (6): sharp_edge, heart_charm, lucky_coin, padded_vest, fire_bombs, ice_curse. The other 114 are still old.
  The frame's light line is now on all four sides (`framedIconPixels`), also for passive / book page frames.
- BATCH PLAN (about 20 per batch, show each batch before the next; suggested order): 1 weapons + armour,
  2 charms / rings / trinkets, 3 bombs / flasks / potions / books, 4 banners / flags / bells / horns,
  5 minion items + creatures, 6 legendaries + the rest. Same subject twice (hearts, bombs, banners) must stay
  easy to tell apart: vary colour and ONE detail, not the amount of shading.
- HOW TO SHOW A BATCH: reuse the review page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN): old next to new at
  x3 in the rarity frame + small, one note box (db). ALWAYS check your own render at big zoom (20px canvas shown at
  400px, Playwright) before publishing: the user zooms in on the phone and counts pixels ('missing or extra pixel').
  The page's PICK button did not save in session 71 (notes did): rely on the note box + chat, or fix the button.
  The last trial script `docs/proposals/skill-fx/make-icon-styles.mjs` has its OWN copy of the rules: for batches
  write a small page that imports `buildIcon` from `scripts/art/item-icons.mjs` instead.
- NOT DONE: the game page is NOT republished with the new icons / frame (only on 'show me'). Known nits the user was
  told about: the coin's clover reads a bit like an X; thin outline leaves small notches on round shapes.
- SESSION 71 ALSO: merged the user's new items from main (Ice Curse, Twin Soul Locket, Mourning Bell,
  Gravedigger's Spade; the 4 element collars are gone): still 120 icons.
- OPEN UI QUESTIONS (from session 70, not urgent): Glossary / Leaders / Shop / Profile only got the theme + spacing;
  title page, special rooms, boss HUD, status chips never redesigned. Speed on the user's phone not checked.

## SESSION 70 (archived; started as): START HERE (session 70 done): NEXT = REMAKE THE SKILL ICONS AND THE ITEM ICONS (one art style)
- BRANCH: `main` has EVERYTHING (session 70 brought it up). Start the next branch from `main`. Version 0.2.4.
- SESSION 70 = THE NEW UI IS BUILT AND IN THE GAME (navy look, bevel A buttons/boxes, square corners except the fight
  skill buttons). All of it is in `docs/systems/ui.md` (sections 'UI UPGRADE: WHAT IS BUILT', 'BEVEL' and the
  session 70 bullets after them). Main game page republished with it.
- THE NEW TASK (user): the SKILL icons and the ITEM icons are inconsistent in art style and direction; remake them in
  ONE style. This is an ART DIRECTION task: agree the style with the user BEFORE redrawing anything.
- WHAT EXISTS (read `docs/systems/art.md` + the icon lines in `docs/systems/items.md` / `skills.md`):
  - ITEM icons: 120, each 16x16 in `src/data/itemIcons.json` (`{ palette, rows }`, dark outline drawn in; ~81 different
    colours across all of them = one sign of the mess). Shown in a 20x20 rarity frame (`rarities.json` `frame`,
    `systems/itemIcons.js framedIconPixels`, `entities/itemIconTexture.js`) at x3 on reward cards, smaller elsewhere.
    Drawn over many sessions by different scripts (`scripts/art/new-item-icons.mjs` for the newest) and in the
    Character Studio (group 'Item icons', `apply-designs.mjs` kind `item` writes back). Test: `item-icons.test.mjs`.
  - SKILL icons: 32 (skills + `passive_<heroId>`), 16x16 in `src/data/skillIcons.json`, drawn by
    `scripts/art/skill-icons.mjs` (one pen recipe each). Shown at x2 on the fight skill buttons, on the hero card, passive
    in a gold frame (`entities/skillIconTexture.js`). Skill BOOK page icons (`pageIcons.json`, spell tomes) are a third
    set: ask if they are in scope.
  - Old review pages: skill icons https://claude.ai/artifact/66p6zRjp6S78Gg9rAk6YSs, items (user notes in db)
    https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef (`docs/proposals/item-review/make-item-review.mjs`).
- SUGGESTED STEPS (small, ask between them):
  1. Make ONE look-and-pick page (REUSE the Skill Effects page, no new page): every current skill + item icon on one
     sheet at game size, so the user can point at the ones they like; name the inconsistencies (outline on/off,
     light direction, colour count, how full the 16x16 is, flat vs shaded, object vs symbol).
  2. Write a short STYLE GUIDE with the user (outline colour, light from top-left, 3-4 shades per material, one shared
     palette, fill ~12-14px of the 16, object icons for items / action symbols for skills, element colours from
     `SKILL_COLORS` / damage-type colours). Put it in `docs/systems/art.md`.
  3. Redraw 3-4 sample icons in that style, show them on the reward card and the fight buttons (in the game, not on
     a blank sheet), get a yes, THEN redo the rest in batches (by item type / by hero), showing each batch.
  - Pixelwright (pixel studio tools) is connected in some sessions and could be used to draw; ask before using a
    new tool. Whatever draws them, the result must end up in itemIcons.json / skillIcons.json (same 16x16 format,
    so no game code changes are needed).
- THE USER'S UI RULES (still hold): flat bevel-A buttons, gold only on the selected / main choice, no red except
  EXPEDITION, BEGIN DESCENT, GIVE UP, SQUAD DEFEATED; the fight HUD recedes; when tuning a small part show ONLY that part;
  ask ONCE when a note can mean two things. Pixel art: whole-number scales, no smoothing.
- OPEN UI QUESTIONS (not urgent): Glossary / Leaders / Shop / Profile only got the theme + spacing (no full restyle);
  title page, special rooms, boss HUD, status chips were never redesigned. Speed on the user's phone not checked.

## SESSION 61 (archived; started as) the pilot notes. Session 61 then picked all 10 heroes (see the handoff)
- USER (voice): redraw EVERY character (10 heroes, 46 enemies incl. 9 bosses, 10 minions): pixel art, SAME SIZE as now,
  more polished / cleaner / COHESIVE. The SAME characters (knight stays the knight: same gear, role, colours), only the
  ART STYLE changes ('same cast in a different RPG game'). IGNORE the old knight sketches (docs/proposals/hero-art).
  They want the drawing done on the FABLE model.
- PILOT DONE (nothing in the game yet, src/data untouched): 3 styles on knight, mage, Goblin, Slime, Grukk in
  `docs/proposals/art-redraw/` (`pilot.png` = the sheet they saw, `pilot.py` = source + renderer, `pilot-parts.json` =
  parts in game format, styles A / B / C). PICK = C: big heads, tiny bodies, big eyes, flat colour, soft COLOURED
  outline (darkest tone of each colour, not black), almost no detail. One shared 30-colour palette (in pilot.py).
- KIV (user, same day): 'I like B too': style B 'MOODY CRAWLER' (no outline, hard top-left light, 3-4 tone ramps) is
  KEPT for later, NOT dropped (maybe a second look / alternate skins; ask before using). Its pilot parts stay in
  pilot-parts.json. Go on with C.
- NEXT: redraw the cast in C in batches (heroes first, then enemies, minions, bosses), show each batch, then apply.
  Watch: C changes proportions, so part `x/y/w/h/anchor` are new (replace only those + `art`, keep `idle` / `anims`);
  weapon grips moved (C Goblin club ~3 px lower); CHECK every animation clip in the Studio; the pilot parts were never
  loaded in the game; pilot Grukk was shape-drawn, redo by hand; boss in-game scale not checked. This settles the
  outline KIV in art.md (update art.md when applied). Estimate ~6-7 h of drawing, ~4 sessions + 1 to apply and tweak.

- BROKEN TEST ON MAIN (found session 61, NOT from the art work, not fixed): `npm test` stops at `items-s.test.mjs`
  (items.js:111 `item` undefined in computeHeroStats via giveItem, test line 207: probably an item removed / renamed
  in a later session). Fix it first.

## SESSION 58 (archived; started as): START HERE session 59 (session 59 did the SHIELD TOTEM + a balance batch)
- BRANCH: `main` has EVERYTHING (session 58 pushed to main). Start the next branch from `main`. Version 0.2.1.
- NEXT TASK (user: 'redo totem shield'): the user did not say HOW yet. FIRST ask what they want changed (question tool,
  options: the rule / the numbers / the look / where it stands), then build. Today: rare item `shield_totem`
  (items.json: greater minion + `totemBlock` 4% per copy, 'totem +50% health' per stack, no upkeep); the totem =
  minions.json `shield_totem` (`object: true`: never moves or attacks; placed beside the middle hero, combat.json
  `minions.totemAheadPx` 30 / `totemSidePx` -56; vanishes when a floor is won). Every hero blocks while it stands
  (`totemBlock()` in systems/battle/stats.js, 60% cap shared). History of its numbers: docs/item-decisions.md
  (search 'Shield Totem'; the newest line wins), docs/systems/items.md + minions.md. Test: `shield-totem.test.mjs`.
  Balance check after: `node scripts/tests/itemruns.mjs 3 shield_totem`.
- SESSION 58 DID (all on main; game page republished; itch zip 0.2.1 given to the user):
  1. FPS ON PAGE OPEN (user: Seeker phone, 2025 mid tier, itch.io in Brave): pages slide in only after their first
     draws (`pageEnter`, uiKit); Profile banners made once (`entities/profileBanner.js`, 800 -> 133 ms); glossary card
     scrolls under a backdrop strip instead of a mask (Phaser 4 masks = filters, slow). docs/systems/ui.md last part.
  2. LOADING + TITLE INTRO: game opens up in the night sky with a gold LOADING bar while `entities/warmUp.js` makes
     every picture once; then the camera glides down, THEN the logo drops in, then TAP TO START (title-base.md
     section 0, title.json `intro`). The user asked for loading-screen LOOK options on the review page: NOT done yet.
  3. SKILL AIM default = INSTANT (settings.json; user: 'attack skills auto instead of tap' meant THIS, not auto-cast).
- OPEN from session 58: does Brave still stutter on the Seeker? (if yes: try Shields off; small text reads canvas
  pixels back = `snapCanvas` in uiKit, which Brave slows). infoWindow.js + the squad grid still use masks.
- Still open from before: MORE BATTLE MUSIC (longer, richer 16-bit, CC0 / CC BY / CC BY-SA / Pixabay; board =
  `docs/proposals/music/`), looks in fights, Heroes LIST banners, Holy damage (don't touch the Cleric until asked),
  'made by' credit, Android sound without a tap, Settings HELP, the deep BUG HUNT / OPTIMIZATION / SECURITY CHECK.
- REVIEW PAGE (reuse it): https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN ('Soldia Heroes Pages'; db `banners`,
  `music`). PUBLISH the game page only at the end of a batch of visible changes.

## SESSION 57 (archived; started as): START HERE session 58 (session 58 did PAGE FPS + LOADING INTRO)
- BRANCH: `main` has EVERYTHING (session 57 pushed to main; branch `session-57-battle-music` = the same). Start the
  next branch from `main`. Version 0.2.0 (package.json); itch.io zip = `npm run build:itch` -> itch-page.html renamed
  index.html, zipped at the top (docs/itch-publish.md). Session 57 ran in the Claude APP (cloud workspace), not Claude
  Code: same repo, same rules; the user's own PC copy needs a `git pull`.
- SESSION 57 DID (all on main, game page republished):
  1. BATTLE MUSIC: battle floors play RPG Battle Theme 8 + 10 (the ORIGINAL Pixel-boy files, CC0) taking turns; each
     turn repeats the song 2-4 times at random, fades 1.5 s, 3 s silence, then the other (music.json turnRepeats /
     turnEndFadeSec / turnGapSec; systems/music.js turnSeconds; `docs/systems/sound.md` MUSIC, last note).
  2. HERO BANNERS: one pixel scene per hero from their lore (src/assets/banners/<id>.png, 113x59 at 3x;
     `entities/heroBanner.js`; drawn by `docs/proposals/hero-banners/make-banners.py`). All 10 in the game; the user
     did not mark any as NO.
  3. HEROES SCREEN = TWO PAGES (`scenes/heroes/heroPages.js`; picked from 5 + 6 styles on the review page):
     camp > HEROES = HERO PAGE (pick 4): the hero in front of their banner, name + role under it, YOUR RECORDS (runs,
     best floor, kills, deaths, damage, healing = progress.stats.heroRecords; user: 'not the hero stats, the playtime
     stats'), LOOKS (tap = try on, this visit only), HERO DETAILS = the card. Glossary > HEROES = CARD (pick F): hero,
     name, role + type, summary, STORY (lore rewritten to 4-5 sentences), STATS, the FULL kit with icons, PASSIVE
     FIRST. The card SCROLLS (drag / wheel, `scrollable()`): the first scrolling menu page. Details: `docs/systems/ui.md`.
- NEXT (user's open asks):
  - MORE BATTLE MUSIC for the board. Round 10 (xD16 Battle 1/2, RPG 5/6/11) = NO: 'too simple and short'. Look for
    LONGER, richer 16-bit battle songs (several sections, like RPG 8 / 10), full energy from beat 1. Licence: CC0 / CC BY
    / CC BY-SA / Pixabay OK, NC / ND not OK; credit line in music.json + src/assets/music/LICENSE.txt + info.json.
    Board = the reused review page (see below), make-board10.py pattern (`docs/proposals/music/`).
  - TODO from this work: wearing a look in fights (try-on only now); `showArmoury` (bigger try-on page) is unused;
    the Heroes LIST still shows no banner; docs/itch-publish.md 'What playtesters will see' is out of date.
- REVIEW PAGE (CLAUDE.md 'reuse the Skill Effects page'): https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN, now
  titled 'Soldia Heroes Pages'; db `banners` (picks: heroPageStyle '4', glossaryStyle 'F', per-hero banner verdicts)
  and db `music` (all music verdicts, rounds 1-10). Swap its content per topic.
- Still KIV from before: Holy damage (don't change the Cleric until asked), a 'made by' credit name, Android sound
  without a tap, Settings HELP -> crypto help, the deep BUG HUNT + OPTIMIZATION + SECURITY CHECK.
- PUBLISH the game page only at the end of a batch of visible changes (CLAUDE.md 'Preview pages').

## SESSION 56 (archived; started as): BATTLE-FLOOR MUSIC SEARCH (session 56 did SKILL BOOKS instead)
- BRANCH: `main` has EVERYTHING (session 55 merged in). Start the next branch from `main`.
- SESSION 55 ALSO DID (all on main): NEW FLOOR (user's mix after their 3 reference pictures, drawn by floorArt.js):
  big square slabs, less grain, capstones + 4 pillars, vines, barrels / crates / chest at RANDOM spots (wall foot, or
  only the far left / right edges: never in the fight path), no side walls; the camp uses it too (no props); the squad
  screen is a CLOSE-UP (`closeUpPixel` 4, no props). Details + every rejected round: `docs/systems/floors-rooms.md`.
- NEXT TASK (user, end of session 55): continue the search for BATTLE-FLOOR music. Today battle floors are SILENT
  (`src/data/music.json` screen 'battle' = null; user, session 53: 'the battle floor songs are not good, remove
  everything'). Every other screen has its song (title/camp xDeviruchi, squad RPG Battle 12, boss boss_final).
- READ FIRST: `docs/systems/sound.md` MUSIC section only (what they LOVED / said NO to, rounds 1-5, FINAL PICKS, MUSIC
  PLAYER; `make-game-music.py` makes the game files). Board = the reused Skill Effects page (url in sound.md, db `music`).
- WHAT THEY LIKE: RETRO RPG tracks (Pixel-boy RPG pack, xDeviruchi, Eric Skiff chiptune), full energy from beat 1 (no
  slow starts), simple, 8-bit / 16-bit. NOT: cyber / synthwave, gothic, cheery town / open-land vibes, our own code
  songs never landed. A battle LIST takes turns (music.json supports a list). They may bring their OWN files (zip in
  chat): licence check (CC0 / CC BY / CC BY-SA / Pixabay OK; NC / ND not OK), credit line in music.json.
- How: ask with the question tool first (mood, where to look, own files or my search), then a SMALL board round
  (few options, LOVE / MAYBE / NO), then the pick into the game (music.json + make-game-music.py, `music.test.mjs`).
- KIV (user): HOLY damage (Cleric's smite / holy_nova still holy; user said 'we don't have holy'): don't change until asked.
  Open: a 'made by' name for the credits; Android must allow sound without a tap; Settings HELP -> crypto help at the
  Solana integration; the deep BUG HUNT + OPTIMIZATION + SECURITY CHECK (plan: session-51 note in `docs/handoff-archive.md`).
- PUBLISH the game page only at the end of a batch of visible changes (CLAUDE.md 'Preview pages').

## SESSION 55 (archived; started as): TRANSITION EDIT, MAIN MENU (CAMP) <-> HERO SELECT (SQUAD SCREEN)
- BRANCH: `main` has EVERYTHING (session 54 merged in). Start the next branch from `main`.
- NEXT TASK (user, end of session 54): edit the TRANSITION between the main menu (the camp hub, `BaseScene`) and the hero
  select (`SquadScene`), both ways. Ask WHAT feels wrong / what they want (question tool: look / speed / direction /
  what moves) before building; show options IN THE GAME (a dev switch or the squad demo page) with clips, not guesses.
- READ FIRST: `docs/transition-plan.md` (row 3 'Camp <-> Squad', motion tokens: SLOW 450ms for big moves) and
  `docs/systems/ui.md` (motion tokens, `slideToScreen`, `uiShift`). Code today: camp EXPEDITION press = `prepareScreen`
  builds the squad screen while the finger holds, `BaseScene.toExpedition()` -> `whenScreenReady` -> `uiShift` (buttons
  leave) -> `slideToSquad()` (the squad screen comes down from above, `uiKit slideToScreen`); back = `SquadScene.toCamp()`
  ('< CAMP', the reverse, camp built on press). Squad side: `fromCamp` (buttons come in after the slide).
- FEEL WORDS (session 49): 'slow' / 'stuck, low FPS' = STUTTER: record frames under a 4x slowed CPU before changing timings.
- SESSION 54 DONE (all on main): hit looks (`systems/hitLooks.js`: melee per hero / enemy `hitLook`, shots per element,
  Bard `shotLook` note; melee hits CENTRED on the body, Knight slash through the middle), elite BODY look (element
  'Living' colours baked in the sprite + trait sign, `eliteFx.js`), Skill Dealer icons, dashes / Savage Leap reach the
  enemy (leap lands deep and pushes enemies aside, `pushAside`), squad screen HEAD tiles (2 rows of 5, still) + Begin
  Descent as wide as CAMP / RANDOM. Review pages: `docs/proposals/skill-fx/hits.js`, `elites.js` (db `hits`, `elites`).
- KIV (user): HOLY damage (Cleric's smite / holy_nova still holy; user said 'we don't have holy'): don't change until asked.
  Open from session 53: a 'made by' name for the credits; battle-floor music; Android must allow sound without a tap;
  Settings HELP -> crypto help at the Solana integration. From session 51: the deep BUG HUNT + OPTIMIZATION + SECURITY
  CHECK (plan: session-51 note in `docs/handoff-archive.md`).
- PUBLISH the game page only at the end of a batch of visible changes (CLAUDE.md 'Preview pages').
- SESSION 55 DONE (all on main): camp <-> squad transition (user's idea): EXPEDITION = camp buttons leave while the 3
  camp heroes walk up off the top, the slide starts 0.6s after they set off, the squad walks in from the left / right,
  then the buttons; '< CAMP' = the reverse (camp buttons come in while the heroes still walk down). `camp.json toSquad`,
  `BaseScene.heroesWalk`, `SquadScene.squadWalk`. Bug fix: GIVE UP during the floor walk-in no longer starts the fight
  behind the defeat screen (`startFighting` / `startRoom` return on mode 'lost').

## SESSION 54 (archived; started as): MELEE HIT EFFECTS + RANGED ATTACK / PROJECTILE EDITS
- BRANCH: `main` has EVERYTHING (session 53 merged in). Start the next branch from `main`.
- NEXT TASK (user, end of session 53): edit the MELEE hit effects and the RANGED attacks / projectiles. Ask WHAT to change
  (look / size / speed / per damage type / per hero) with the question tool before building; then show options IN THE
  GAME or on the reused Skill Effects page (`docs/proposals/skill-fx`, its projectiles review from session 40).
- READ FIRST: `docs/systems/effects.md` (HIT EFFECTS: `src/systems/hitFx.js` projectileFx / impactFx / critFx /
  dodgeFx / blockFx / soakFx; scene side `battle/effects.js` drawHitFx, `shootArrow`, `addImpact`; PROJECTILE REVIEW
  session 40). The Glossary BASICS pictures (`scenes/glossary/basicVisuals.js`) paint the SAME hitFx recipes, so a
  change there shows in the glossary too (shots at shotScale 4 there).
- KIV (user): HOLY damage. The user says 'we don't have holy damage' but the Cleric's smite / holy_nova still have
  damageType holy (skills.json) and some enemies are weak to holy. Removed from the Basics only; don't change the data
  until the user decides.
- SESSION 53 DONE (all on main): music in the game (`src/audio/music.js`, title/camp = xDeviruchi Title Theme, squad =
  RPG 12, boss = boss_final after the roar, battle floors SILENT, defeat keeps the floor song; sound.md MUSIC), CREDITS +
  HELP windows (`entities/infoWindow.js`, `info.json`), Glossary item card big icon, Glossary BASICS = drop-down with an
  animated game-art picture per basic (15 basics; Reactions removed: Mage-only). Open: a 'made by' name for the credits
  (ask the user); battle-floor music (user may look for more later); the Android wrap must allow sound without a tap;
  Settings HELP becomes the CRYPTO help (wallet / Solana / Seeker / payments) at the Solana integration (user).
- STILL OPEN from session 51: the deep BUG HUNT + OPTIMIZATION + SECURITY CHECK (plan: the session-51 note near the top of
  `docs/handoff-archive.md`).
- PUBLISH the game page only at the end of a batch of visible changes (CLAUDE.md 'Preview pages').


## SESSION 53 (archived; started as): MUSIC. The user REARRANGES songs they found into a new soundtrack, then the music player
- BRANCH: `main` has EVERYTHING (session 52 merged in). Start the next branch from `main`.
- READ FIRST: `docs/systems/sound.md`, section MUSIC (rounds 1-8 of the music board, sources, licences, tools).
- WHERE WE ARE: no music in the game yet (Settings already has a MUSIC bar, `settings.json` `music`). Session 52 ran 8
  rounds on the MUSIC BOARD (the reused Skill Effects page https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN, db
  collection `music`, LOVE / MAYBE / NO + notes). Final LOVES (a full soundtrack, now the only songs on the page):
  title/camp = xDeviruchi 'Title Theme' (CC BY-SA 4.0, credit) + Pixel-boy Ninja Adventure theme 6; squad = RPG Battle
  theme 12; battle = RPG Battle themes 8 + 10; boss = RPG Battle theme 14 (Pixel-boy / Sparklin Labs superpowers-asset-
  packs, CC0). ALL our own 'code' songs were rejected in every style (synth, real instruments, gothic, 16-bit, chiptune,
  SNES-style): do NOT offer more of our compositions unless the user asks.
- NEXT TASK (user, end of session 52): 'I got some song options, I want to DECONSTRUCT and REARRANGE them into a new
  soundtrack with a similar feeling'. The user will attach a zip + say where each song came from. Do: (1) check every
  licence (CC0 / Pixabay / CC BY OK; CC BY-SA OK but the remix stays CC BY-SA; ND / NC = NO, flag them); (2) start with
  CUT AND REARRANGE (ffmpeg: find sections, reorder / loop / join, match key + tempo, change speed or pitch) to make
  versions per screen (title, camp, squad, battle, boss, maybe a victory sting); (3) only then TRY stem separation on
  ONE song (AI tool, may not install here; test first); (4) MIDI / tracker files in a pack = best source for new songs.
  Show results on the same board page (make-board8.py pattern, swap the list; the audio goes beside the page as files).
- AFTER THAT: build the in-game MUSIC PLAYER (`src/audio/music.js`, no Phaser; Web Audio; files packed like sfx.js
  with `?inline` + atob, NEVER fetch): one loop per screen (title, camp, squad, battle floors, boss), crossfade between
  screens, battle songs take turns, MUSIC bar volume + the existing mute, data in `src/data/music.json`, a test.
  Keep the page size in mind (2.5 MB now; ogg/mp3 ~0.5-1 MB per song).
- STILL OPEN from session 51 (not started; session 52 did music instead): the deep BUG HUNT + OPTIMIZATION + SECURITY
  CHECK. Its full plan is the session-51 note at the top of `docs/handoff-archive.md`.
- PUBLISH the game page only at the end of a batch of visible changes (CLAUDE.md 'Preview pages').
  (Session 53 outcome: see the session-54 START HERE 'SESSION 53 DONE' line and sound.md MUSIC.)

## (session 51 start note, NOT DONE YET: session 52 did music instead) DEEP BUG HUNT + OPTIMIZATION + SECURITY CHECK (no new features, no look changes)
- BRANCH: `main` has EVERYTHING (session 50 merged in). Start the next branch from `main`.
- TASK (user): find and fix real bugs, make the game run smoother on the phone, look for security holes. Work in
  small rounds: FIND (list what you found, ranked: crash / wrong rules / stutter / security / tidy-up) -> show the user
  the list in plain words -> fix the ones they OK, one commit each, a test per fixed bug (`scripts/tests/`, 97 files).
  Ask before anything big (refactors, new libraries, changing how saving works).
- BUG HUNT IDEAS: run long seeded runs and watch for errors / NaN health / stuck fights (`node scripts/tests/curve.mjs 3
  smart`, `review.mjs`, `bosscheck.mjs`; docs/systems/balance-tools.md). Scenes are NOT covered by `npm test`: drive
  them in Playwright (`window.__game`, dev url flags `?floor=N ?room= ?elite=1 ?house=1 ?lineup=`) and log
  `pageerror` / console errors through a whole run: floors 1-60, every room kind, every boss, reward steps (books,
  potions, 'Who gets it?'), hero death, Game Over, camp pages and back. Things that run across floors are the usual
  suspects (session 50: the Shield Totem followed the squad into rooms): timers, tweens, `events.on('update')`
  listeners, pools and views that outlive a floor or a scene restart (Phaser REUSES scene objects: anything kept on
  `this` must be reset in create()).
- OPTIMIZATION (session 50 method, keep it): 4x CPU slowdown (CDP `Emulation.setCPUThrottlingRate`), record every
  frame's gap + long tasks + a CPU profile, find WHICH frame and WHAT code; never guess. Already done in session 50:
  letter widths remembered (uiKit measureText), pooled fight pop numbers (effects.js `popPool`), reward cards built
  once + reward tweens wait for the first draw (RewardScene `tweens.timeScale`). Only 4 WebGL shaders, built at fight
  start (not a cause). Headless Chromium draws in SOFTWARE: big '(program)' time in profiles is that, not the phone.
  Left to check: onWin (~30ms at 4x: saveProgress + speech + popTexts in one frame), other `this.add.text` made
  per event (gainText, heroFell, status chips redrawn by drawChips), Graphics redrawn every frame (drawStatusFx,
  drawDangerGlow, refreshHud), the boss floors and the Monster House (most enemies), the 2.5 MB page size / load time.
  Ask the user WHEN it stutters on the phone (many hits, a death, a skill) before tuning.
- SECURITY (a client-only game today; Solana Seeker dApp Store later): (1) `npm audit`: 1 HIGH in vite 8.3.0-8.3.2
  (dev server only, not in the built page) -> ask, then `npm audit fix`; (2) the save (`systems/progress.js`,
  localStorage JSON.parse): a broken or hand-edited save must never crash the game or give impossible values (check
  every field is clamped / type-checked; gems, unlocks, best floor can be edited by anyone: fine for now, but write
  down what a future server / wallet must re-check); (3) `innerHTML` in src/scenes/testPanel.js (dev TEST panel) and
  src/studio/*.js: make sure no saved or user text goes in unescaped; the TEST panel must not ship to players (check
  how it is gated); (4) the Studio page's shared `db` (window.claude.use('db')): treat rows as untrusted data (bad
  shapes must not break the Studio). Explain each finding simply: the user is a beginner.
- PUBLISH only at the end of a batch of visible fixes: `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat
  dist-page.html; } > <scratchpad>/dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr
  (the first publish of a session is refused 'not viewed': Read the LAST 3 lines of the saved copy, publish again).
- Browser checks: `<repo>/node_modules/.bin/vite <repo> --port 5190` from the scratchpad (run `npm install` first if
  node_modules is missing), in the background. Playwright: `NODE_PATH=$(npm root -g) node x.cjs`. Starting a fight
  from a script: stop the running scenes, `game.scene.start('Battle')` (keep 'Debug').
- Pushing to `main` needs the user's OK in chat (the auto check blocks it otherwise).

## (session 50 start note, 2026-11-21; session 50 did square skill squares, rarity tags, stutter fixes, door sound timing, Shield Totem vanish + spot) MORE UI TWEAKS on the new DUSK look (user's phone screenshots + short fixes)
- BRANCH: `main` has EVERYTHING (session 49 merged in). Start the next branch from `main`.
- TASK: the user plays the game page on the phone and sends screenshots with small UI fixes. Fix all in one round,
  check each screen in a browser (vite + Playwright from the scratchpad), commit, bring main up, republish the GAME page.
  Ask with the question tool when a complaint is vague ('doesn't follow the theme' = ask which parts: lines / text /
  fill / colours; their pick was lines + fill + yellow in fights).
- THE LOOK NOW (session 49; full notes docs/systems/ui.md 'THE DUSK LOOK', end of file): square windows, one thin lavender
  line, flat fills, no studs; flat one-colour buttons: SALMON main (EXPEDITION, BEGIN DESCENT), MAROON others; salmon
  titles + picked / chosen outlines; header boxes = `drawWindow(.., { quiet: true })` (like the squad name plates);
  Soldia Small font; `UI.gold` YELLOW for normal text (user wanted it back), `UI.fightGold` soft PEACH in fights; the
  TITLE page keeps yellow SOLDIA + white text. Colours: config.js `UI.goldTheme` (old name kept) + UI.text/dim/pageBg/
  dither. Crimson + gold: `git show 4fc5724:src/config.js`. Reference picture: docs/references/ui-vibe-pick-a-class.png.
- PRESS: every button has `zone.onPress(fn)` (dark cover + label drops, click sound on finger DOWN, action on release;
  `{ instant }` for fight skills). New buttons: use onPress or pressable, never a bare 'pointerup'.
- CAMP <-> SQUAD SLIDE: the next screen is built while the finger holds the button (uiKit prepareScreen / whenScreenReady
  / slideToScreen, screens have arrive()); old timing (motion.slow, easeMove) kept: the user REJECTED a faster slide.
- LEFT YELLOW ON PURPOSE (offer if asked): item icons + tier frames (art), the check marks on picked tiles, rage bars.
  Not themed yet / candidates: the reward sheet + hero card layouts (reference's title bar with ? / X, cells split by
  lines), menu pages' other transitions (same stutter check), the squad demo page still holds the old look trial.
- OTHER CANDIDATES (older): full item text pass (~98 items still old style); skills small share of damage; page
  leftovers; bosses rework; transitions phase 2-5.
- PUBLISH: `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/dungeon-of-soldia.html`,
  publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. First publish of a session is refused 'not viewed', the
  second 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then publish again (third try goes through).
- Browser checks: `<repo>/node_modules/.bin/vite <repo> --port 5190` from the scratchpad, in the background with a long
  timeout (it gets killed at the default limit). Playwright: `NODE_PATH=$(npm root -g) node x.cjs`; `window.__game`.
  ALWAYS load the screen after a scene edit (`npm test` does not run scenes).

## (session 49 start note, 2026-11-21; session 49 did the Dusk look, press on every button, stutter-free camp <-> squad slide) TRY A NEW UI LOOK (user: 'I kinda want this vibe'), reference picture below
- BRANCH: `main` has EVERYTHING (session 48 merged in at the handoff). Start the next branch from `main`.
- TASK (moved from session 48, which tidied first): a new interface look inspired by
  `docs/references/ui-vibe-pick-a-class.png` (a screenshot of ANOTHER game's 'Pick a class' window: make OUR OWN take,
  never copy it). What gives it its vibe:
  - cool, muted palette: deep navy / slate panels, a dark DITHERED (checker) background, thin 2px pale steel-blue
    lines, flat colours (no gradients, no studs, no gold);
  - the window is split into CELLS by thin divider lines (icons on top, info left, skill right);
  - a THIN, light pixel font in pale lavender-grey (not bold); the title in salmon / orange CAPITALS in a title bar
    with small '?' and 'X' icons at its right;
  - small square coloured stat icons with numbers; locked choices dim with a small red X; the chosen one has a
    teal / green outline;
  - two big flat buttons side by side along the bottom: green 'Choose' and maroon 'Cancel'.
  Today's look is crimson + gold (`UI.goldTheme`, docs/systems/ui.md; session 38 reverted a stone look: 'check a new
  look IN THE REAL GAME before choosing'). Ask first with the question tool what to try it on (one screen like the
  squad screen or hero card, or the whole interface); then build 2-3 takes as a TRIAL: options in the game behind
  switch buttons on the squad demo page (session 48's way, below), screenshots side by side, let them pick.
- FONT is settled for now (session 48): small text = SOLDIA SMALL (Press Start 2P's pixels made proportional,
  `scripts/art/make-small-font.py`; ui.md). The squad screen's labels use it at 2x in CAPITALS (`squadLabel()`); big
  titles / BEGIN DESCENT = Ironslab. The vibe's 'thin font' could be a 1px-stroke take of Soldia Small (session 48's
  demo 'D THIN' of 4: thinning PS2P's 2px strokes; m / w need hand fixes) - offer it, don't assume.
- DONE in session 48 (all on main):
  - Shorter texts: 20 kit skills, 10 passives, 20 longest items rewritten to 1-3 lines with CAPITAL keywords; glossary
    BASICS pages ON-HIT ITEMS / CHANNEL / REACTIONS / MIXING ELEMENTS (style rule: ui.md 'TEXT STYLE'). The other ~98
    items are still the old style (mostly short; a full pass was offered).
  - Soldia Small font (picked 'B narrow' on a mini demo of 4 takes).
  - Squad screen tidy-up (picked from a NAMES 4 / BARS 4 / FONT 3 switch trial): names in caps on plates with the X
    inside, labels small font 2x, hero row of 4 whole tiles with arrows off the tiles, snaps, a bit lower
    (saving-squad.md 'Session 48'). PHASER 4 MASKS: `setMask` does nothing; use
    `obj.enableFilters().filters.external.addMask(graphics)` (no other screen used masks).
  - The Skill Effects review page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN) now holds the font demo
    (source: a scratch page, not in the repo); its old content rebuilds with `docs/proposals/skill-fx/make.mjs`.
- OTHER CANDIDATES (older): full item text pass; skills are a small share of damage (design talk); page leftovers
  (Twin Crescent animation, Executioner on Arrow Rain, Defense Bash power pages, icon look-alikes); bosses rework;
  transitions phase 2-5.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then
  publish again IN A NEW TURN (the same turn is refused). Squad demo: `npm run build:squad-demo`, same steps, its url.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, in
  the background; `VITE_SQUAD_DEMO=1` in front for the squad demo). Fresh clone: `npm install` first. Playwright:
  `NODE_PATH=$(npm root -g) node x.cjs`. Dev: `window.__game`; start a screen: stop the others, start 'Squad'.
  ALWAYS load the screen in a browser after a scene edit: `npm test` does not run scenes (a duplicate `const` broke
  the squad screen with tests green).
- TESTS: seed BOTH the state rng and Math.random for crowd tests, with a mixing rng (mulberry32).

## (session 48 start note, 2026-11-21; session 48 did texts, small font, squad tidy-up; the new look moved to 49) TRY A NEW UI LOOK (user: 'I kinda want this vibe'), reference picture below
- BRANCH: `main` has EVERYTHING (session 47 merged in at the handoff). Start the next branch from `main`.
- TASK: a new interface look inspired by `docs/references/ui-vibe-pick-a-class.png` (a screenshot of ANOTHER game's
  'Pick a class' window: make OUR OWN take, never copy it). What gives it its vibe:
  - cool, muted palette: deep navy / slate panels, a dark DITHERED (checker) background, thin 2px pale steel-blue
    lines, flat colours (no gradients, no studs, no gold);
  - the window is split into CELLS by thin divider lines (a grid of sections: icons on top, info left, skill right);
  - a THIN, light pixel font in pale lavender-grey (not bold); the title in salmon / orange CAPITALS in a title bar
    with small '?' and 'X' icons at its right;
  - small square coloured stat icons with numbers; locked choices dim with a small red X; the chosen one has a
    teal / green outline;
  - two big flat buttons side by side along the bottom: green 'Choose' and maroon 'Cancel'.
  Today's look is crimson + gold (`UI.goldTheme`, docs/systems/ui.md; session 38 reverted a stone look: 'check a new
  look IN THE REAL GAME before choosing'). Ask first with the question tool what to try it on (one screen like the
  squad screen or hero card, or the whole interface) and whether the font changes too; then build 2-3 takes as a
  TRIAL (registry / url flag + a switch button), screenshots side by side, let them pick.
- DONE in session 47 (all on main; details at the bottom of `docs/systems/saving-squad.md`, ui.md 'PUSHABLE BUTTONS'):
  - Buttons PUSH IN when held (`pressable()` / `pressDown()` in uiKit, `UI.press`), act on release; the camp's flat
    button is shared (`drawFlatButton` in uiKit, `UI.flat`).
  - SQUAD SCREEN REDONE through many user rounds: squad of 3 in front of the gate (heroes walk in from the side),
    big names on a slope with an X button each (= send back), ONE swipeable row of quiet hero tiles (open heroes +
    one '?' tile for the next unlock; arrow tabs, dark edges, a nudge on open), BEGIN DESCENT = crimson with a gold
    band all round, sinks as one piece. Dock like the camp. Locked hero card shows only shape + goal + progress bar.
    Readable hero card (each skill in a box with a coloured tag, airy cream text).
  - Necromancer is shown as NECROMAGE (id stays `necromancer`).
  - Squad screen demo page: `npm run build:squad-demo` (starts like a new player), https://claude.ai/artifact/91YYyyPt6hFqW5TwJewZQ2
  - Game page republished with all of it (session 47).
- OTHER CANDIDATES (older): skills are a small share of damage (design talk); page leftovers (Twin Crescent animation,
  Executioner on Arrow Rain, Defense Bash power pages, icon look-alikes); bosses rework; transitions phase 2-5.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, run it
  in the background with a long timeout). Fresh clone: `npm install` first. Playwright in an .mjs file:
  `createRequire(import.meta.url)('playwright')`. Dev: `window.__game`; start a screen: stop the others, start 'Squad'.
- TESTS: seed BOTH the state rng and Math.random for crowd tests, with a mixing rng (mulberry32).

## (session 47 start note, 2026-11-21; session 47 redid the squad screen, pushable buttons, Necromage, readable card)
- BRANCH: `main` has EVERYTHING (session 46 merged in at the handoff). Start the next branch from `main`.
- DONE in session 46 (all on main; details in `docs/systems/skill-books.md`, newest blocks at the bottom):
  - ALL 31 NEW SKILL-BOOK PAGES built in 4 batches (8 common, 8 rare, 5 legendary, 10 hero pages), a test per mechanic,
    an icon each. Hero pages: `hero` + `skill` + `patch`; they only fit that hero's named skill ('wrongSkill',
    reward screen 'Not this skill'). Page icons lost the clasp gem (user: 'the lock feels weird').
  - NEW TOOL `scripts/tests/pageruns.mjs [runsPerSquad] [ids]` ranks every page in full runs (same dice with/without,
    all cores, ~6 min for all at 16). Result: survival pages win, damage pages ~0 (skills = 15-40% of a hero's damage,
    `dmgshare.mjs`). Tuning round 1 + 1b applied (Siphon / Blood Price nerfed, Cyclone fixed at +4.8, damage pages and
    4 hero pages buffed, Executioner heals, Elemental Storm weakens). Executioner / Elemental Storm still ~+1 / ~0: user
    chose to keep them as 'small fry' legendaries and move on.
  - DEALER shows 3 pages (was 5). BOSS PRIZE GROWS: `specialsByBoss.golden` (1st boss rares only, 2nd legendary for
    sure + 5% hero, 3rd +15% hero, 4th+ 25% hero), golden card carries `bossNo`. Smart curve median 39-40.
  - Game page republished with all of it (session 46). The user has NOT played the new pages yet: ask how they feel.
- CANDIDATES for the next session (ask the user which; one per session):
  1. SKILLS ARE A SMALL SHARE OF DAMAGE (15-40%), so every skill-damage page is weak: a design talk about making skills
     matter more (bigger skill damage, shorter cooldowns...). Big topic: discuss first.
  2. Small page leftovers: Twin Crescent has no second crescent animation (only a zone flash); Executioner on a
     channel (Arrow Rain) refunds cooldown per wave; power pages don't grow Defense Bash's defense part; icon symbols
     are first drafts (Finisher vs Reckless look alike).
  3. Older OPEN items: art redo KIV, bosses rework, transitions phase 2-5, camp header frame, fight HUD in boss fights /
     rooms (details in the archive), itch.io upload (did the user delete the old Oct 20 upload, viewport 390 x 844?).
- ITCH.IO: `npm run build:itch`, copy `itch-page.html` as `index.html` into an empty folder, zip it (ONLY index.html),
  SendUserFile.
- Icon sheet (all page icons with real frames): a node script calling `pageIconArt` + `framedIconPixels` that writes
  HTML, then a Playwright screenshot (session 46 scratch `icons/all.mjs`, gone with the scratchpad: rewrite it, ~25 lines).
- DEV TOOLS (`scripts/dev/`, dev server on :5190 from the scratchpad): `smoke.mjs`, `tap-stress.mjs`,
  `idle-time.mjs <repo>`, `push-drift.mjs <repo>`.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`). Fresh
  clone: `npm install` first. Playwright in an .mjs file: `createRequire(import.meta.url)('playwright')`. Dev:
  `window.__game`; start a fight: stop 'Title', start 'Battle'.
- TESTS: seed BOTH the state rng and Math.random for crowd tests, with a mixing rng (mulberry32). Test heroes with a
  made-up 100000 health get their REAL max health back after any refreshStats (a heal, a kill, a buff): set health
  relative to the real max (`s.refreshStats()` first), or compare two states that both refreshed.



## (session 46 start note, 2026-11-20; session 46 built the 31 pages, pageruns.mjs, page tuning, dealer 3 pages, boss prize grows)
START HERE (session 46): BUILD THE 31 NEW SKILL-BOOK PAGES (user: 'handoff first before executing')
- BRANCH: `main` has EVERYTHING (session 45 merged in at the handoff). Start the next branch from `main`.
- TASK: build the 31 new pages the user picked. The full list (name + one line each, tiers) is in
  `docs/systems/skill-books.md` 'NEXT: 31 NEW PAGES'; read that file first. Build in BATCHES of about 8 (commons first),
  numbers in skillBooks.json, one test per mechanic in `skill-books.test.mjs`, a `tier` on every page, and an ICON
  entry in `src/data/pageIcons.json` for every new page (a test fails without it; hero pages = crimson `heroFrame`).
  Hero pages need `hero: '<heroId>'` and only fit that hero's named skill (pageFit must refuse other skills: not built
  yet). After each batch: full `npm test`, then show the user the new icons (all-icons sheet, see below).
- DONE in session 45 (all on main):
  - NO SHOVING (movement.md 'NO SHOVING'): a walker stops at a standing fighter, steps around it, or waits for a gap.
    Push per fighter in a 12-enemy crowd 222px -> 21-31px. Not yet seen by eye on screen; ask how fights feel now.
  - PHONE SPEED (ui.md 'PHONE SPEED'): text canvases kept in memory, no redraw for an unchanged colour, 'TEST: speed
    (fps)' readout in the TEST menu. SOLVED: the user confirmed on their Android phone (itch.io in Chrome) that the
    lag is gone with that zip.
  - PAGE TIERS + PAGE ICONS (skill-books.md): common / rare / legendary / hero; golden book 20% legendary, 5% hero
    page (both can happen); every page a coloured spell tome (user picked 'F' out of 6 kinds). First-draft symbols:
    offer tweaks (Razor Ink reads weakest, Titan dull, Desperate small).
- ITCH.IO: `npm run build:itch`, copy `itch-page.html` as `index.html` into an empty folder, zip it (ONLY index.html),
  SendUserFile. The user uploads it, ticks 'played in the browser'. Their page still had the OLD Oct 20 html upload and
  a 405 x 720 viewport (told them: delete the old file, set 390 x 844); ask if done.
- Icon sheet (all page icons with real frames, no browser game needed): a node script calling `pageIconArt` +
  `framedIconPixels` that writes HTML, then a Playwright screenshot (session 45 scratch `icons/all.mjs`, rewrite it).
- OPEN from earlier: art redo KIV, optimization ideas, bosses rework, transitions phase 2-5, camp header frame
  (offered to flatten, no answer), fight HUD not checked in boss fights / rooms: details in the archive.
- DEV TOOLS (`scripts/dev/`, dev server on :5190 from the scratchpad): `smoke.mjs`, `tap-stress.mjs`,
  `idle-time.mjs <repo>`, `push-drift.mjs <repo>` (NEW: px shoved per fighter, drift, swings; before/after tables).
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through. (Last published: session 45, with the no-shoving fix only.)
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, it dies
  when the worker restarts: start it again). Fresh clone: `npm install` first. Playwright in an .mjs file:
  `createRequire(import.meta.url)('playwright')`. Dev: `window.__game`; start a fight: stop 'Title', start 'Battle'.
  Open the reward screen by hand: `battleScene.scene.launch('Reward', { state, choices: [card], floor, onDone(){} })`,
  then set `bookPages` and call `showPages()` (`g.scene.launch` does not exist on the game's scene manager).
- TESTS: seed BOTH the state rng and Math.random for crowd tests, and use a mixing rng (mulberry32): the simple
  16807 one gives the same fight for small seeds (session 45 hid a 1-in-10 case that way).

## (session 45 start note, 2026-11-16; session 45 did no-shoving, phone speed, page tiers + page icons)
START HERE (session 45): TWO TASKS FROM THE USER (one per session; ask which first)
- BRANCH: `main` has EVERYTHING (session 44 merged in at the handoff). Start the next branch from `main`.
- TASK 1: **PUSHING between units is 'still kind of horrendous'** (user, end of session 44; no details given). Read
  `docs/systems/movement.md` first (pushing, 'TAP FIX', 'BLOCKED MELEE HEROES'). ASK what looks wrong (question tool
  with typical cases: units sliding / jittering, heroes shoved out of place, units stacking, enemies pushed through
  each other), then measure it like session 43 did (they like a stress test with a before / after table:
  `scripts/dev/tap-stress.mjs`, `idle-time.mjs`, real fights in the browser), fix, show clips.
- TASK 2: **20 to 25 MORE skill-book MODIFIER pages** (user: 'add more skills modifier skill books to the mix').
  Read `docs/systems/skill-books.md`; today `src/data/skillBooks.json` has 21 modifiers. Flow that worked for items
  (session 31 / 33): a list of ONE simple line per idea in chat (more ideas than needed, they answer 'more' / 'other'),
  the user picks, then rules + tests, numbers in JSON. Ask before designing: per hero / per skill or general ones.
- DONE in session 44 (all on main, game page republished):
  - FIGHT HUD = layout 'L' (ui.md 'FIGHT HUD: hero slots'): skill squares 54x50, under them a health line + passive
    icon + NAME + health number, items in ONE row. REJECTED: concepts A-K (big panels: 'something more minimalist like
    right now that doesn't cover a lot of screen during runs'), the dark bottom dock (M), ANY enemy info box ('will
    only clutter when lots of enemies'). Only seen in a normal floor-7 fight: boss fights / rooms NOT checked by eye.
  - CAMP buttons flat (title-base.md 'CAMP BUTTONS: flat look'): tabs plain, EXPEDITION = gold bands + bigger words.
    The header panel (name, gems, gear) still has the old ornate frame: offered to flatten it, no answer.
  - Tap fixes from session 43: user says 'Good now'.
  - USER HAS NOT REPORTED BACK from the phone on the new fight HUD and camp: ask for small fixes.
- UI mock-ups: `docs/proposals/ui-concepts/` (`mock.html` A-C ... `mock5.html` P-R; `render.mjs <dir> [letters]` for
  A-K; mock4 / mock5 are drawn over real screenshots, `?v=<letter>`). Rounds that worked: fake HTML over a REAL
  screenshot, then the pick built in a scratch copy (real screenshots), then applied.
- ART REDO = KIV, OPTIMIZATION IDEAS not picked, older open items (BOSSES REWORK, transitions phase 2-5, PASSIVE icons
  gold frame, Studio UI, session 33 item leftovers, music): details in the archive, search 'session 44 start note'.
- DEV TOOLS (`scripts/dev/`, dev server on :5190 from the scratchpad): `smoke.mjs` (headless run, page errors),
  `tap-stress.mjs`, `idle-time.mjs <repo>`.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, it dies
  when the worker restarts: start it again). Fresh clone: `npm install` first. Playwright in an .mjs file:
  `createRequire(import.meta.url)('playwright')`. Dev: `window.__game`; start a fight: stop 'Title', start 'Battle'
  (`?floor=7` is a plain fight; floor 9 rolled a room).


## (session 44 start note, 2026-11-16; session 44 did the new fight HUD (layout L) and the flat camp buttons) START HERE (session 44): NEXT = THE USER PICKS A NEW UI (pixel-RPG concepts D / E / F, or C)
- BRANCH: see the last line of this section (written at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- WAITING FOR THE USER: **new UI** ('new style and new arrangements'). Round 1 A Party Cards (paper) + B Clean Glass
  (modern) REJECTED ('don't like'); C Retro Handheld not rejected. Round 2 ('more UIs that fit the pixel RPG stuff'):
  **D Classic JRPG Windows** (blue windows, heroes as rows, skills as NAMED commands), **E Dungeon Stone** (carved stone
  bar, health gems, iron skill sockets; my pick), **F 16-bit Tactics** (bevelled colour panels, face portraits, target
  panel on top). Each = fight screen + camp screen. NO ANSWER YET: ask which one / which mix (question tool).
  Sources: `docs/proposals/ui-concepts/` (`mock.html` A-C, `mock2.html` D-F, fake HTML; `node docs/proposals/
  ui-concepts/render.mjs <scratch dir>` -> 12 PNGs, then SendUserFile). After the pick: build it in a SCRATCH COPY of
  the repo first (real game screenshots), then apply. Known problem every concept fixes: skill squares are ~40px
  (under the 44px finger size), no HP numbers, no target info.
- ART REDO = KIV (user: 'still not very different'). Wanted: every sprite 'like one artist made it', DIFFERENT
  APPROACHES not style variants, heroes may be REDESIGNED. Round 1 (3 styles: big heads / classic / blocky) = 'way too
  similar'. Round 2 (big detailed 48px sprites vs simple mascots) was drawn but NEVER SENT. Scripts:
  `docs/proposals/hero-art/pilot-round1.py`, `pilot-round2.py` (`python3 <file> <out.png>`); today's 65 sprites side by
  side: `node scripts/dev/sprite-sheet.mjs <repo> <out.png>` (measured: 265 colours, outlines on some, not on others).
  Before round 3 ASK for references / sketches (question tool); scope = characters only (no icons / props).
- OPTIMIZATION IDEAS offered (user has not picked): (1) sounds out of the code bundle (3.5 MB page, 1.3 MB of it = 105
  sounds as data urls, Phaser ~1.4 MB), (2) fps counter in the TEST menu + try a real low-end Android, (3) overlays
  redrawn every frame (status, orders, bars, hit fx), (4) custom Phaser build, (5) a guided first floor (no tutorial for
  tap focus / drag / move orders), (6) thin health bars, no enemy names. Desktop headless: steady 60 fps.
- DONE this session (all on the branch, game page republished):
  - CODE CLEANUP: stray root files gone; UI trial flags + the old mono theme + unused palettes removed (crimson and
    gold is the ONLY theme, `UI.goldTheme`); 15 item test files -> 3 (`items-batch`, `items-g`, `items-s`);
    **BattleState.js split** (925-line core + `src/systems/battle/*.js`) and **BattleScene.js split** (440-line core +
    `src/scenes/battle/*.js`, `shared.js` = constants): mixins, every method unchanged (combat.md 'WHERE THE CODE IS');
    7 dead proposal pages deleted. NOT checked by eye: Glossary + Squad screens after the theme clean-up.
  - TAP FIXES (movement.md 'TAP FIX' + 'BLOCKED MELEE HEROES'; user: 'heroes focus on moving instead of attacking'):
    enemy tap circle 70px, a short press on a hero = a tap (its touch box swallowed 4 in 10 enemy taps), tapping an
    enemy ends a walk, stuck walkers give up after 0.4s, blocked melee heroes hit the enemy in their way.
    USER HAS NOT CONFIRMED ON THE PHONE YET: ask how it feels; all numbers in combat.json `moveOrders` / `movement`.
- NEW TOOLS (`scripts/dev/`, dev server on :5190 from the scratchpad): `smoke.mjs` (headless run over floors / bosses /
  rooms, reports page errors: use after any scene refactor), `tap-stress.mjs` (real mouse taps with finger error: right
  enemy / other / squad walks / nothing), `idle-time.mjs <repo>` (rules only: longest time a hero does not attack).
  Lint for undefined names: eslint 9 `no-undef` on a scratch copy of `src` (not installed in the repo).
- STILL OPEN (older): BOSSES REWORK (was next in session 43's note: archive, search 'session 43 start note'),
  transitions phase 2-5, PASSIVE icons gold frame, Studio UI, session 33 item leftovers, music (user named it; sound is
  on hold: ask what 'music' means, tracks or the sound effects).
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, it dies
  when the worker restarts: start it again). Fresh clone: `npm install` first. Playwright in an .mjs file:
  `createRequire(import.meta.url)('playwright')`. Dev: `window.__game`; start a fight: stop 'Title', start 'Battle'.
- BRANCH STATE: `main` has EVERYTHING (session 43 merged in at the handoff, user said yes). Start the next branch from `main`.

## (session 43 start note, 2026-11-09; session 43 did the code cleanup (BattleState / BattleScene split), the tap fixes, art pilots (KIV) and UI concepts) START HERE (session 43): NEXT = BOSSES REWORK (user asked at the end of session 42)
- BRANCH: `main` has EVERYTHING (session 42 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- FIRST read `docs/systems/bosses.md` (one long line per boss), then ASK with the question tool: WHICH bosses (the old
  plan was 'especially 60, 80, 100'; 60 Frost Warden was reworked in session 30, so 80 Rask & Vesh and 100 Morthul are
  next, then 120 Ignatius / 140 Sela / 160 Vharox) and WHAT is wrong (too easy, boring, unfair, looks). The user often
  wants to WRITE the design themselves ('let me write first' = stop and wait): offer mechanics + numbers, don't push.
- COPY SESSION 30's FLOW (Frost Warden; archive: search 'session 31 start note'): rules + tests first, then each new
  look ONE at a time IN THE GAME (clip + slow-motion x3 + frames, question tool), then numbers with the smart curve
  (`node scripts/tests/curve.mjs 8 smart`, ~2 min, 3/squad is too few past floor 60) and `bosscheck.mjs`, then a full
  recorded fight. Recording recipe + 'show a boss move' trick: archive, same note. Effects: `src/systems/bossFx.js`.
- Last boss numbers (bosses.md, smart bot, squads that REACH the boss): Grukk ~87-93%, Brood Mother ~73-80%, Frost
  Warden 39-55%, Rask & Vesh ~10% (fixed tool) / ~97% (session 30 curve: numbers disagree, re-run first), Morthul
  ~67-100%, Ignatius ~32%, Sela ~85%, Vharox ~43%. Show NUMBERS in tables before changing any.
- Dev url flags for a boss floor: `?floor=80` (also `?elite=1`, `?lineup=`); Brood Mother demo page exists (CLAUDE.md).
- DONE session 42 (title-base.md '4b. HUB v2'), game page republished: camp = mobile-game hub (ONE gold header panel:
  profile, best floor, gems, gear; gold-framed EXPEDITION with 'NEXT BOSS: FLOOR n' (`dungeon.js nextBossFloor`); tab bar
  HEROES / GLOSSARY / LEADERS / SHOP); richer camp props (banner, stone brazier with glow, weapon rack + shield, cooking
  pot, sleeping dog, rolled bedroll, supplies), loose clusters, NO outlines, drawn in the FLOOR's style (`propLook`:
  under the floor light, muted + speckle + dark edge); tent removed (prop kept).
  Battle PAUSE + SPEED buttons top right (ui.md; `pause.json`, `PauseScene`: RESUME / SETTINGS / GIVE UP = defeat).
- STILL OPEN (other topics, one per session): transitions phase 2 (menu tabs slideSwap + pop-ups popIn), phase 3-5
  (opening, the run, sounds), FIGHT HUD redesign, PASSIVE icons gold frame. KIV: hero art (knight sketches), Studio UI, session 33 item leftovers, music.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish of a session
  is refused 'not viewed', the second as 'unchanged': Read the LAST 3 lines of the saved live copy (offset), then the
  third identical publish goes through.
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`<repo>/node_modules/.bin/vite <repo> --port 5190`, it dies
  when the worker restarts: start it again). Fresh clone: `npm install` first. Camp: stop 'Title', start 'Base'.

## (session 42 start note, 2026-11-06; session 42 did the camp hub v2 (mobile-game menu, gold header, tab bar) + richer camp props in the floor style) START HERE (session 42): NEXT = THE USER PICKS ONE OPEN ITEM BELOW
- BRANCH: `main` has EVERYTHING (session 41 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- DONE session 41 (details in ui.md 'MOTION' / 'MENU PAGES IN THREE BEATS' / 'PANEL COLOUR' / 'SKILL SQUARES', rewards.md
  'Card frames by rarity', transition-plan.md section 4); game preview page republished with all of it:
  - Transitions PHASE 1: `UI.motion` tokens (QUICK: fast 140 / normal 220 / slow 450 / story 1100), `systems/motion.js`
    (+ `motion.test.mjs`), uiKit `popIn/popOut` (pop-ups DROP from above), `slideSwap` (tabs slide sideways), `sceneFade`.
    User answers: quick, tabs slide SIDEWAYS, pop-ups DROP, sounds LATER. Only 'Coming soon' uses popIn so far.
  - Menu pages in THREE BEATS like camp -> squad: camp buttons leave, the page SLIDES IN FROM ITS OWN SIDE (`UI.page.from`:
    Glossary left, Shop right, Heroes/Leaders bottom, Settings/Profile top; over another page = right), then its top bar
    (`markBar`) drops in; closing is the reverse.
  - Reward cards framed in their RARITY colour (`drawRarityFrame`), LEGENDARY shines (`rarityShine`), book page cards wear
    their book's rarity, icon gaps even; 'Which skill?' rows/boxes in each HERO's colour (heroes.json `color`).
  - Speech bubble = off-white box, dark text (`drawWindow plain`). Panels = EMBER BROWN (user picked C of 4).
  - Battle skill squares = thin 2px skill-colour line (user picked A of 3), no gold frame.
- OPEN (ask which first):
  1. TRANSITIONS PHASE 2 (menus): tab/chapter content `slideSwap` (Glossary chapters, Leaders, Shop, Settings, Profile
     tabs) + every pop-up `popIn/popOut` (item/hero cards, confirms, Who gets it, passive tip). Recommended next.
  2. PHASE 3 opening (boot fade, logo drops in, TAP TO START last) and PHASE 4 the run ('FLOOR 1' card, floor number
     slides in, reward cards deal in, boss letterbox), PHASE 5 sounds (transition-plan.md).
  3. FIGHT HUD redesign in the crimson/ember style (only recoloured so far).
  4. CAMP look: user wants it changed: ask WHAT first.
  5. PASSIVE icons (left of the skill squares) still gold-framed: ask if they get the thin skill-square look.
  6. Clean-up: dev-only trial code (GlossaryScene `TRIAL` ?bar/?list, `?frame=`, `?pal=` palettes, `?theme=`).
  KIV (older): hero art (user's knight sketches), Studio UI, boss rework floors 80/100, session 33 item leftovers, music.
- PUBLISH (Artifact tool): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, publish to https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. First publish of a session is
  refused 'not viewed': Read a few lines of the saved live copy, check the differing lines are only our old build, then
  publish again UNCHANGED (it goes through on the third call if refused twice).
- Browser checks: vite + Playwright FROM THE SCRATCHPAD dir (`vite <repo> --port 5190`, `window.__game` in dev). A battle
  without the menus: `g.registry.set('squadIds', [...]); g.scene.start('Battle')`; reward screen: `battle.scene.launch(
  'Reward', { state: battle.state, choices, floor, onDone })` with items from `await import('/src/data/items.json')`.

## (session 41 start note, 2026-11-02; session 41 did transitions phase 1, three-beat menu pages sliding from their own side, rarity reward cards, hero-coloured skill boxes, off-white bubble, ember brown panels, thin skill squares) START HERE (session 41): NEXT = TRANSITIONS PHASE 1 (docs/transition-plan.md), after the user answers its 4 questions
- BRANCH: `main` has EVERYTHING (session 40 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- FIRST ask the 4 questions in `docs/transition-plan.md` section 4 (quick vs cinematic, page content slide vs fade, pop-ups
  grow vs drop, sounds yes/no/later) with the question tool, then build PHASE 1 (motion tokens `UI.motion`, uiKit
  `popIn/popOut`, `slideSwap`, `sceneFade`, retime rows 2/3/4/13), show CLIPS (Playwright recordVideo) on the review page.
- DONE session 40 (details in the system docs, all in the game + preview page):
  - Shooters' attack motion `ch.shoot()` (weapon kick + lean; art.md); Cleric Grace = `ch.bless()` + calm gold buff
    `graceFx` (no projectile) + its own sound `grace`; Cleric hit sound = RPG spell 02 (sound.md).
  - Projectile review (3 rounds, user OK on all): round holy orb, real tumbling Alchemist flask (slower, `lobbed.flightMs`
    450), bigger slower bombs whose hit waits for the landing, bandage roll + white first-aid kit that land as a heal,
    Plague Flask = bubbly acid (effects.md). Element charm on MELEE = one slash in the charm colour (effects.md).
  - QUIVER OF PLENTY = DOUBLE SHOT at the same enemy (item-decisions.md; user kept it stronger: +2.1 / +7.0 floors).
  - Sound board: Cleric group (round 10), dramatic music loop removed, chest/puzzle picks applied (sound.md).
  - UI = CRIMSON AND GOLD framed theme (user picked F from 5 palettes; `UI.theme` 'gold' + `UI.palette` 'crimson';
    'mono' still works): gold-framed wine panels, title strips, SOLID buttons; PRIMARY bright red = TO EXPEDITION and
    BEGIN DESCENT only, every other button = calm secondary; menu pages rise in / drop away (`pageEnter/pageLeave`);
    title = no button (tap anywhere), readable Best floor; TEST buttons = one small top-middle 'TEST' tab (ui.md).
- NOT DONE: fight HUD + reward sheet only got the new frame colours (not redesigned in the crimson style); the CAMP's look
  (user wants it changed: ask what); dev-only trial code still in (GlossaryScene `TRIAL` ?bar/?list, `?frame=` styles):
  remove once the look is settled. Review page (Skill Effects url) now shows the menu-look trial.
- PUBLISH (Artifact tool now): `npm run build:page`, `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > <scratchpad>/
  dungeon-of-soldia.html`, Artifact publish with url https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr. The first publish
  of a session is refused 'not viewed': Read a few lines of the saved live copy it names, publish again. Big pages
  (sound board 4.4 MB): Artifact `read` with `path: index.html` saves it to a file without loading it.
- KIV (older, ask before starting): hero art (user's knight sketches), Studio UI, boss rework floors 80/100, session 33
  item leftovers, music (none yet), real hero looks / banners / lore / wallet / outlines (archive 'session 40 start note').
- Browser checks: run vite + Playwright scripts FROM THE SCRATCHPAD dir (session 40: running them from the repo dropped a
  stray `ui/` folder and `board.png` into the repo).

## (session 40 start note, 2026-11-01; session 40 did ranged/bless anims, Cleric sounds, projectile review x3, charm slash, Quiver double shot, CRIMSON UI + page transitions, transition plan) START HERE (session 40): NEXT = THE USER PICKS FROM THE KIV LIST BELOW (one per session)
- BRANCH: `main` has EVERYTHING (session 39 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- DONE session 39 (KIV 'hit effects', effects.md 'SESSION 39'): Cleric/holy basic hit = short light streak + small
  splash (no pillar); electric basic hit = small spark (no bolt; big bolts stay for skills/items); elemental MELEE basic
  hits = melee slash in the element colour (`impactFx(..., melee)`, `ELEMENT_SLASH`). Cleric/holy HIT SOUND = 'thump +
  sparkle' (ffmpeg-made, sound.md; the bell chime was rejected). Game page republished with all of it.
  Not done (ask if wanted): a melee hero's element-charm rider still shows the old shot-style impact on top of the slash.
- SOUND PICKS (session 39, worked well): make 5 short mp3 options with ffmpeg in the scratchpad, SendUserFile them
  (lettered, one line each), user answers a letter / 'next' / 'more soft'. No sound board page needed.
- PERMISSIONS: publishing still asks once per publish though `.claude/settings.json` allows the 4 publish tools; Claude
  may not edit that file (auto-mode block). User may add `"mcp__claude-artifacts"` to its allow list on main themselves.
- KIV / OPEN (ask the user which first; one per session):
  1. HERO ART (docs/proposals/hero-art/, user's own 3 knight sketches drawn as `ks` / `ksn`; nothing in the game).
  2. STUDIO UI (simpler draw screen + new SHEET tab, archive 'session 35 start note', docs/proposals/studio-ui/).
  3. BOSS REWORK floors 80 (Rask & Vesh) and 100 (Morthul) (archive 'session 31 start note').
  4. Session 33 item leftovers: weak-item build tests, placeholder item choices, first-draft item looks.
  5. SOUND (ON HOLD since session 5; MUSIC slider in Settings is saved but there is no music yet).
  6. From session 37: REAL hero looks (shop sells stand-in recolours; owned looks not worn in fights), banners drawn in
     the Studio (YOUR ART '+'), lore + glossary basics/status lines to review, wallet / payments / online leaderboard
     (server), OUTLINE style for sprites (archive), early floors a bit harder (archive). A new UI look only if the user
     asks (test it IN THE RUNNING GAME on the phone page first; the stone look failed there).
  Studio page not republished since s34.
- PUBLISH: `npm run build:page`, then `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > dungeon-of-soldia.html` IN THE
  REPO (publish_files only reads repo files and needs the doctype), publish_files to slug
  f5023580-38b8-441a-879b-fb80bc2d607d (get_artifact for base_version), then delete the copy. Fresh clone: `npm install`.

## (session 39 start note, 2026-11-01; session 39 did KIV 1 hit effects + the Cleric hit sound) START HERE (session 39): NEXT = THE USER PICKS FROM THE KIV LIST BELOW (one per session)
- BRANCH: `main` has EVERYTHING (session 38 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- DONE session 38: MOVE ORDERS (tap floor = squad walks there side by side, drag a hero onto the floor = that hero walks;
  no attacks while walking, back to fighting on arrival; user: 'it feels great'; movement.md 'MOVE ORDERS'). STONE UI
  REVERTED (user saw it on the phone: 'doesn't feel good in action'): back to black windows + white lines (ui.md; the
  stone look = commit 5627e48 if ever wanted). `.claude/settings.json` now allows artifact publishing without prompts.
  Game page REBUILT + republished at the end of session 38 (move orders + all session 37 screens, old UI look).
- KIV / OPEN (ask the user which first; one per session):
  1. HIT EFFECTS (user, session 38; `src/systems/hitFx.js`, effects.md): a. CLERIC basic attack look is far too much
     (holy light column + burst): bolts of light ONLY. b. ELECTRIC basic hits: the lightning bolt on EVERY hit stops
     feeling special; tone it down (ask how: bolt only sometimes / on big hits, or a small spark and the bolt for skills).
     c. ELEMENTAL MELEE basic hits (fire/ice/electric/dark/holy melee) need their own look: likely a recoloured melee slash.
  2. HERO ART (docs/proposals/hero-art/, user's own 3 knight sketches drawn as `ks` / `ksn`; nothing in the game).
  3. STUDIO UI (simpler draw screen + new SHEET tab, archive 'session 35 start note', docs/proposals/studio-ui/).
  4. BOSS REWORK floors 80 (Rask & Vesh) and 100 (Morthul) (archive 'session 31 start note').
  5. Session 33 item leftovers: weak-item build tests, placeholder item choices, first-draft item looks.
  6. SOUND (ON HOLD since session 5; MUSIC slider in Settings is saved but there is no music yet).
  7. From session 37: REAL hero looks (shop sells stand-in recolours; owned looks not worn in fights), banners drawn in
     the Studio (YOUR ART '+'), lore + glossary basics/status lines to review, wallet / payments / online leaderboard
     (server), OUTLINE style for sprites (archive), early floors a bit harder (archive). A new UI look only if the user
     asks (test it IN THE RUNNING GAME on the phone page first; the stone look failed there).
  Studio page not republished since s34.
- PUBLISH: `npm run build:page`, then `{ echo '<!DOCTYPE html>'; cat dist-page.html; } > dungeon-of-soldia.html` IN THE
  REPO (publish_files only reads repo files and needs the doctype), publish_files to slug
  f5023580-38b8-441a-879b-fb80bc2d607d (get_artifact for base_version), then delete the copy. Fresh clone: `npm install`.

## (session 38 start note, 2026-11-01; session 38 did MOVE ORDERS + reverted the stone UI) START HERE (session 38): NEXT = THE USER PICKS FROM THE KIV LIST BELOW (session 37 ended on 'let's revisit our kivs')
- BRANCH: `main` has EVERYTHING (session 37 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- DONE session 37 (all in the game, docs/systems/title-base.md section 5 + ui.md): SETTINGS, GAME-OVER summary (+ run
  stats, systems/runStats.js), PROFILE (achievements, banners, rename), HEROES page (lore DRAFTS), GLOSSARY (learns as you
  play: progress.seen), LEADERS + SHOP (look only, sample players, stand-in recolour looks), and the new UI LOOK: STONE
  windows (user's pick after 7 rounds: 'gothic shape + Torchlit Stone colours, stone frame', neat version S2; ui.md).
- KIV / OPEN (ask the user which first; one per session):
  1. HERO ART (docs/proposals/hero-art/, user's own 3 knight sketches drawn as `ks` / `ksn`; nothing in the game).
  2. STUDIO UI (simpler draw screen + new SHEET tab, archive 'session 35 start note', docs/proposals/studio-ui/).
  3. MOVE ORDERS (tap floor = squad walks there, drag a hero onto floor = that hero walks; back to fighting on arrival).
  4. BOSS REWORK floors 80 (Rask & Vesh) and 100 (Morthul) (archive 'session 31 start note').
  5. Session 33 item leftovers: weak-item build tests, placeholder item choices, first-draft item looks.
  6. SOUND (ON HOLD since session 5; MUSIC slider in Settings is saved but there is no music yet).
  7. From session 37: REAL hero looks (shop sells stand-in recolours; owned looks not worn in fights), banners drawn in
     the Studio (YOUR ART '+'), lore + glossary basics/status lines to review, wallet / payments / online leaderboard
     (server), OUTLINE style for sprites (archive), early floors a bit harder (archive).
  8. HIT EFFECTS (user, session 38; `src/systems/hitFx.js`, docs/systems/effects.md):
     a. CLERIC basic attack look is far too much (holy impact = light column + burst): replace with BOLTS OF LIGHT only.
     b. ELECTRIC basic attacks: the lightning bolt plays on EVERY hit, so it stops feeling special; tone it down.
     c. ELEMENTAL MELEE basic attacks (fire/ice/electric/dark/holy melee hits) need their own look: likely a
        recoloured copy of the melee slash per element.
  Game page NOT rebuilt since session 33 (all session 37 screens unseen on the phone): rebuild when the user says
  'show me'. Studio page not republished since s34.
- UI style trials lived in /home/user/ui-trials (a repo copy with `?ui=` themes; gone in a new session). Lesson: check
  ui.md / the session-6 page (https://claude.ai/artifact/PBDU3qq4XzyMV43ujcfUkC) before proposing UI looks again.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish again
  (if refused as 'identical', publish once more). Fresh clone: `npm install` first.

## (session 37 start note, 2026-10-29; all done in session 37: every menu screen built + stone UI look) START HERE (session 37): NEXT = BUILD THE MENU SCREENS IN THE GAME (user: 'do all the menu in-game')
- BRANCH: `main` has EVERYTHING (session 36 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- ALL menu mock-ups are picked (sessions 35-36, nothing built yet): read docs/systems/title-base.md section 5 (every
  pick, spacing rule, notes) + look at docs/proposals/menu/*-picked-*.png (and glossary/heroes/leaderboard PNGs).
  Picks: Glossary = book with chapters; Heroes = hero page C; Leaders = podium; Shop = A; SETTINGS = D (tabs SOUND /
  GAME / MORE, big buttons, chosen = FILLED gold; battle speed 1X/2X); PROFILE = D (banner + profile hero on the name
  strip, STATS / ACHIEVE. tabs, hero + banner pickers); GAME OVER = B (tap a hero = gold outline + bigger, BOSSES /
  ITEMS pages) with the FLOW: defeat screen (flavour line) -> CONTINUE -> summary -> TRY AGAIN = squad screen / CAMP.
- SUGGESTED ORDER (ask the user to confirm): 1 GAME-OVER summary (needs new run stats: per-hero damage / healing /
  taken / kills / items, boss beat times; logic in src/systems, no Phaser) -> 2 SETTINGS (battle speed is real; sound
  sliders can be inert, sound ON HOLD; save in progress.js) -> 3 PROFILE (achievements + banners + profile hero = new
  systems; banner art from the Studio) -> 4 HEROES page -> 5 GLOSSARY -> 6 SHOP / LEADERS (look only, no server).
  Camp buttons today open `comingSoonWindow()` (uiKit.js): replace them one by one. ONE SCREEN PER STEP, show
  in-game screenshots (scratchpad copy + Playwright) before each, commit after each.
- Mock helper (scratchpad, gone): HTML 390x844 screens + assets.js from a node script (hero sprites composited from
  parts via pixelArt.js, floorArtPixels patch, titleArt layers, itemIcons). In the game use the real uiKit + textures.
- OPEN (unchanged): STUDIO UI plan (archive 'session 35 start note'), hero pixel art KIV, session 33 leftovers
  (weak-item tests, placeholder items, MOVE ORDERS, boss rework 80/100). Game page not rebuilt since session 33 item
  buffs; studio page not republished since s34.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish again
  (if refused as 'identical', publish once more). Fresh clone: `npm install` first.

## (session 36 start note, 2026-10-29; all done in session 36: settings D, profile D, game-over B) START HERE (session 36): NEXT = MOCK-UPS: SETTINGS, then PROFILE, then GAME-OVER ANALYTICS screen (user's order)
- BRANCH: `main` has EVERYTHING (session 35 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- Session 35 = camp menu screens as MOCK-UPS ONLY (nothing in the game code): read docs/systems/title-base.md section 5
  (all picks + the spacing rule) and look at docs/proposals/menu/*.png. Picks: Glossary = book with chapters, fills in
  as you meet things; Heroes = list with unlock bars + hero page C (user's own art on top, hero on a dungeon floor,
  swipe looks); Leaders = podium + WEEK timer / ALL TIME hall of fame; Shop = A (tabs Deals/Looks/Gems, daily timer).
- HOW the mocks were made: a fake HTML page in the scratchpad (390x844 screens side by side) using the real fonts
  (src/assets/fonts), real sprites (heroes.json / enemies.json parts, itemIcons.json, camp.json npcs) and a real floor
  patch (`floorArtPixels` from systems/floorArt.js, 112x112 at 3x), Playwright PNG, SendUserFile. Scratchpad files are
  gone in a new session: rebuild helpers from that description. Same look as section 5: back button 96x44 at (24,16),
  title y 76, 12-16 px gaps, 16 px inside boxes, ALL small text Press Start 2P 8px, no '$' (missing from the font).
- Flow the user liked: one mock -> their tweak ('names too big', 'more white space') -> 'make variations' (3-4 side by
  side, A = last one) -> they pick a letter -> save PNG + notes in title-base.md + commit.
- Game-over analytics = the screen after a run ends (today: `BattleScene.showDefeat()`, docs/systems/ui.md 'Defeat
  screen'); ask the user what stats they want before drawing.
- OPEN (unchanged): STUDIO UI plan (archive 'session 35 start note': simpler draw screen + new SHEET tab, mock-ups in
  docs/proposals/studio-ui/), hero pixel art KIV, session 33 leftovers (weak-item tests, placeholder items, MOVE ORDERS,
  boss rework 80/100). Game page not rebuilt since the session 33 item buffs; studio page not republished since s34.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish again
  (if refused as 'identical', publish once more). Fresh clone: `npm install` first.

## (session 35 start note, 2026-10-28; session 35 did MENU SCREEN MOCK-UPS instead, studio UI still open) START HERE (session 35): NEXT = BUILD THE STUDIO UI (user: 'let's build the sprite editor'; hero pixel art is KIV = parked)
- BRANCH: `main` has EVERYTHING (session 34 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- Studio: read docs/systems/studio.md first (build/publish steps there). Session 34 added the ELLIPSE tool (O) and SHADE
  brush (D, Shift / "Shade lightens" = lighter); the studio page is NOT republished since: republish with this work.
- PLAN (user-shaped through mock-ups; show a screenshot of the REAL studio before/after each step, ask before big moves):
  1) SIMPLER DRAW SCREEN = docs/proposals/studio-ui/mock-draw.png (source mock.html?view=draw, a fake page, not code).
     No empty columns (user: 'the left and right is empty, rearrange'): LEFT column = preview (Play drop-down + play +
     Arena + zoom + speed drop-downs, Mirror) + PARTS list (small picture of each part, up/down, '...' menu = copy,
     delete, rename, flip, turn, outline, copy to) + WHOLE CHARACTER (health bar slider, swap colour, versions, trace,
     undo unsaved, back to game). RIGHT = ONE vertical tool strip (+ mirror, undo, redo) + the board filling the rest;
     the picked tool's options in a row above the board (+ board zoom); ONE colour strip under it (current, character,
     starter); long help text -> a '?' button + tooltips. Animate / Items / Effects: same look where it applies.
  2) NEW 'SHEET' TAB = docs/proposals/studio-ui/mock-sheet.png (from the user's sketch): 6 canvases (3 x 2), each with a
     drop-down to pick ANY sprite and its parts as SMALL thumbnails on its right (user: the parts column was 'super
     big'); a button per canvas switches it to ITEM MODE = 3 x 3 small canvases, each with its own item-icon drop-down;
     tap a canvas to draw on it (gold border); one shared SWATCHES bar + one TOOLS bar at the bottom.
- HERO ART (KIV, user will come back to it): 20+ directions drawn as pixel mock-ups in docs/proposals/hero-art/
  (styles.html = all drawings as letter grids + a renderer, `?only=<keys>`; PNGs of each round). User's LATEST: their own
  3 KNIGHT SKETCHES (barred helmet + plume, floating fist with sword, shield, big head; angry / sleepy / 3/4) drawn as
  `ks`, then WITHOUT outline (`ksn`, styles-ksn.png). Rejected / dropped: shading-only variants ('I want different
  sprites'), the round-head + wide-legs sketch (O-O5, 'ditch this'). Nothing is in the game.
- OPEN from session 33 (unchanged, see archive 'session 34 start note'): weak-item build tests, placeholder item choices,
  first-draft item looks, MOVE ORDERS, boss rework 80 / 100. Game page not rebuilt since the session 33 item buffs.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish again
  (if refused as 'identical', publish once more). Fresh clone: `npm install` first.

## (session 34 start note, 2026-10-27; session 34 did studio tools + studio UI mock-ups + hero art exploration instead) START HERE (session 34): NEXT = CHARACTER STUDIO (pixel sprite editor) work (user: 'I want to get back on the pixel sprite editor')
- BRANCH: `main` has EVERYTHING (session 33 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- Studio: read docs/systems/studio.md first; build/publish steps there (url https://claude.ai/artifact/1azV1LBUimRkeavNpQBgc7).
  Ask the user what they want in the editor; nothing is planned yet.
- SESSION 33 DONE: every '[planned]' item of sessions 31/32 is BUILT (docs/item-decisions.md, now tagged '[built session 33]';
  mechanics in docs/systems/items.md 'Session 33 batch 1-3', test scripts/tests/items-s31.test.mjs uses the REAL items.json).
  Then: item RANKING sim of all 117 items (scripts/tests/rankitems.mjs, report docs/item-ranking-s33.md) and the user's
  balance picks: Guardian's Banner + Assault Breastplate -> legendary, Cautious Banner -> epic, Conqueror's Flag 10% (+5),
  Bloodlust Mask nerf (extra copies +20% speed / +2% lifesteal, no squad share), 9 weak items buffed (item-decisions.md end).
  Item texts: no CAPS mechanic labels (user: 'FEAR RING' etc. removed from 8 descriptions); keep texts plain.
  Game page NOT rebuilt since the weak-item buffs and text change: rebuild with the next visible batch.
- ITEM REVIEW page round 4 (session 33 changes + each item's ranking result, notes in db collection `notes4`):
  https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef. Read the notes when the user says they wrote some.
- OPEN (later, user: 'fix this later'): weak items whose sim was unfair need a BUILD test with partner items (Euclid, Kinetic
  Coil, the 4 Collars, Overseer's Whistle, Gag Rune, Shatter Hammer). Placeholder choices to confirm: Euclid prism fill 1000%
  / burst 300%, Collar names (planned 'element totems'), Thunderstruck no longer once per run, Eruption +75%/copy,
  Kindling burn chance flat. FIRST-DRAFT LOOKS never approved: Collar / Conqueror's Flag / Sigil / cleave-axe icons, Shield
  Totem sprite (minions.json), Fear Ring + Prism Burst have no own look yet (reuse effects). Conqueror's Flag: holder's
  MINION kills still don't count (as written).
- ALSO WAITING: MOVE ORDERS (tap floor = squad walks there, drag a hero onto floor = that hero walks; back to fighting on
  arrival). Boss rework 80 / 100 (archive).
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish again
  (if refused as 'identical', publish once more). Fresh clone: `npm install` first.

## (session 33 start note, 2026-10-26; all done in session 33: planned items built, ranking sim, balance picks) START HERE (session 33): NEXT = BUILD THE PLANNED ITEMS (sessions 31 + 32 = item review, decisions only)
- BRANCH: `main` has EVERYTHING (session 32 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- REVIEW IS DONE: every item group reviewed. Nothing from sessions 31/32 is built except the mixing elements penalty
  (session 31; docs/systems/items.md last line).
- PLANNED, NOT BUILT: all in docs/item-decisions.md, sections at the END tagged '[planned, NOT built]'.
  Session 31: Euclid rework, regen trio, boss badges, bombs, low-health saves + Phoenix Feather, fire trio, ice,
  electric, fused pairs, Reaper's Bell spirits, Sharp Edge / Eagle Eye 25%, conditional damage, minions, Soul Lantern.
  Session 32: DEFENSE (Spite Mail rework; Shield Totem -> block-aura TOTEM minion, front centre, no upkeep; Emergency
  Buckler -> BUCKLER 5% block/copy), MINION UPKEEP (defense part removed, attack speed stays per item), BANNERS (War
  Banner steady +10% atk speed aura; Rally Flag -> Cautious Banner; Spirit Knight Banner -> Spirit Knight's Sigil;
  NEW legendary Conqueror's Flag), Metronome every 3rd +100%, Sweeping Strap -> CLEAVE, Catalyst Vial +30% DoT,
  Serrated Edge copies, Dread Bell -> FEAR RING (3s cooldown), BOSSES IMMUNE TO FEAR.
- BUILD PLAN (suggested): small batches, numbers-only first (no new looks), then new mechanics; every NEW LOOK shown in
  the game first (art rule): prism burst, haunting spirits, Kinetic Coil glow + lightning, Eruption, element totems,
  Shield Totem minion, fear ring, cleave swing, new icons (Sweeping Strap, Spirit Knight's Sigil, Conqueror's Flag).
  New effect shapes need a copy in the test fixture (CLAUDE.md 'Tests vs tuning').
  war-banner.test.mjs 'proc rate ~8%' is unseeded and fails now and then (7.0% once); it is rewritten with the War Banner aura anyway.
- OPEN (ask, don't guess): Conqueror's Flag: do the holder's MINION kills count? (written as holder's own kills only).
  Euclid prism meter size / blast % still to set. Element totems need new names (they do nothing for the Shield Totem).
- ALSO WAITING: MOVE ORDERS (user picked: tap floor = whole squad walks there, drag a hero onto floor = that hero
  walks there; on arrival they go straight back to fighting). Older NEXT: boss rework 80 / 100 (see archive).
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish
  again. Fresh clone: `npm install` first.

## (session 32 start note, 2026-10-26; session 32 did DEFENSE + remaining item reviews, decisions only) START HERE (session 32): NEXT = BUILD THE PLANNED ITEMS (session 31 = item review, decisions only)
- BRANCH: `main` has EVERYTHING (session 31 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- BUILT in session 31: MIXING ELEMENTS PENALTY (combat.json `elementMix`, `elementMix()` items.js, test
  element-mix.test.mjs): each different element among a hero's items past the first = -10% to that hero's element
  damage (4 elements -30%); Mage exempt; Euclid removes it; Poison Bombs provides dark (TO UNDO when the bomb plan is
  built). Details: docs/systems/items.md (last line).
- PLANNED, NOT BUILT (~40 items): all in docs/item-decisions.md, section 'Session 31' at the END, every line tagged
  '[planned, NOT built]'. Groups: Euclid rework (C + D1 prism burst), regen trio, boss badges (Bounty, Big Game),
  bombs, low-health saves + Phoenix Feather, fire trio, ice, electric (Thunderstruck stacks, Kinetic Coil v2),
  FUSED PAIRS (Ghastly Fire / Frozen Thunderbolt count as one element), Reaper's Bell haunting spirits, Sharp Edge /
  Eagle Eye 25%, conditional damage, minions (families, boosters, 4 NEW epic element totems, 6-minion cap), Soul Lantern.
- BUILD PLAN (suggested): small batches, numbers-only first (no new looks), then new mechanics; every NEW LOOK
  (prism burst, haunting spirits, Kinetic Coil glow + lightning, Eruption, totems) shown in the game first (art rule).
  New effect shapes need a copy in the test fixture (CLAUDE.md 'Tests vs tuning').
- OPEN DECISIONS (ask, don't guess): DEFENSE ITEMS proposals waiting for the user: (1) Shield Totem -> squad block 4%
  each hero (+4%/copy); (2) Spite Mail -> no reflect, while taunting +30 defense +30 resist, heal 1% per hit taken;
  (3) Tough Skin -> 3 or 4% of the hit, whichever bigger. Padded Vest +12: I advised keep (user asked, no answer).
  Not reviewed yet: damage tricks, on-hit statuses, skills (Metronome weak), squad/support (War vs Jolly Banner),
  kill effects (Emergency Buckler weak), Sweeping Strap weak. Euclid prism meter size / blast % still to set.
- ALSO WAITING: MOVE ORDERS (user picked: tap floor = whole squad walks there, drag a hero onto floor = that hero
  walks there; on arrival they go straight back to fighting). Older NEXT: boss rework 80 / 100 (see archive).
- Element bench (not kept, scratchpad only): stacking.mjs loop, floor 30 level 12, every tick set heroes hp=maxHp, sum
  `attack` event amounts where attacker = holder (or its minions), seeded rng per build; 12 trials x 90s each.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish
  again. Fresh clone: `npm install` first.


## (session 31 start note, 2026-10-25; session 31 did the ITEM REVIEW + element penalty instead) START HERE (session 31): NEXT = BOSS REWORK, Rask & Vesh (80) then Morthul (100) (user asked: 'bosses rework, especially 60, 80, 100')
- BRANCH: `main` has EVERYTHING (session 30 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- HOW SESSION 30 WENT (Frost Warden, 60; copy this flow): user picked MECHANICS + NUMBERS, then WROTE the boss's design
  themselves ('let me write first'): ask what they want, don't push your own ideas. Order: rules + tests first, then each
  look ONE at a time shown in the game (clip + slow-motion x3 + frames, question tool), then numbers with the smart curve
  (`curve.mjs 8 smart`, ~2 min; 3/squad is too few at floor 60+), then a full recorded fight. All details: bosses.md.
- FROST WARDEN NOW (all in docs/systems/bosses.md): plates 80% cut / 15% health each (drawn on him: shoulder pieces +
  breastplate), ice x0.2, HAILSTORM every 5s, UNSTOPPABLE (stuns/other moves can't skip it; whole-screen wind, 10% max health
  + 30s Chill, minions weak 45% / greater 35%; under 25% DESPERATE = random every 2-4s), ICE SPIKES once under 50% (7s, 40 spikes, 1 in 8 aimed in turns + spacing rule, 25% + freeze 3s, deadly; weak minions
  destroyed, greater 50%),
  FROZEN REST once under 25% (3 Ice Spirit Knights attack 12, a hit every ~1.5s + heals 20% in 8s, still hittable), Ice Slam (own look).
  Smart win rate of squads that reach him: 99% -> 39%. New effect code: `src/systems/bossFx.js`.
- SHARPEST BLADE FIX (session 30): the Heart Strike max-health cut was boosted by crits/damage items (a boss's '4%' landed
  as 5-15%); now EXACT (`strike` opts.fixedAmount), bosses 2% (+0.5%) (user). item-decisions.md updated.
- BOSS NUMBERS to beat (smart, 960 runs, session 30 end): 20 Grukk 87%, 40 Brood Mother 80%, 60 Frost Warden 39%,
  80 Rask & Vesh ~97%, 100 Morthul 100%, 120-160 ~90-100% (few runs reach them).
- KIV (user): MOVE ORDERS so the squad can dodge Ice Spikes (drag a hero to a floor spot / tap floor = team walks there).
- STILL OPEN (older): Kinetic Coil and Reaper's Bell ~0 floors; hero minions pile up on high floors; skill books same
  modifier twice refused: OK?; unseen bonus / fewer commons from floor 41; smart bot doesn't keep a Sharpest Blade holder
  pure; the itch zip is old (preview page + Item Review page republished at the end of session 30: all 112 items).
- RECORD A REAL BOSS FIGHT (session 30, user liked it): `node scripts/tests/make-demo-squad.mjs 60 rogue,cleric,necromancer
  demoSquadTry.json` (writes src/data/: MOVE it to the scratchpad, never commit), then in Playwright on the dev server:
  wait for 'Title', `registry.set('squadIds', ids)` + `registry.set('testJump', { floor, room: null, heroes })`, stop
  scenes, `scene.start('Battle')`, `recordVideo`, wait until the boss or the squad is dead, ffmpeg to mp4. Squads with
  many items on one hero win; Knight/Berserker/Alchemist lost at 60.
- Test helper: vite from the SCRATCHPAD: `<repo>/node_modules/.bin/vite <repo> --port 5177` (it dies between turns
  sometimes: restart). Dev build exposes `window.__game` (see the recording recipe). To show a boss move: set the
  boss's other `abilities` timers to 1e9 / done, set `hp` under the threshold. Playwright:
  `/opt/node22/lib/node_modules/playwright/index.mjs`. ffmpeg is installed.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish
  again (may need a third identical publish). Publishing with `edits` sends only the page: pass `files` for clips.
- Fresh clone: `npm install` first (node_modules is not there).

## (session 30 start note, 2026-10-24; done in session 30: Frost Warden rework + Sharpest Blade fix) NEXT was BOSS REWORK for floors 60, 80, 100
- BRANCH: `main` has EVERYTHING (session 29 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- BOSS REWORK (user: 'bosses rework, especially 60, 80, 100'): Frost Warden (60), Rask & Vesh (80), Morthul (100).
  Read docs/systems/bosses.md first. Smart-player curve (session 29, `curve.mjs 3 smart`): bosses beaten by squads that
  reach them: 20 Grukk 87%, 40 Brood Mother 81%, 60 Frost Warden 99%, 80 Rask & Vesh 97%, 100 Morthul 100%, 120-160
  91-100%. Why: squads past floor 40 have snowballed (dozens of items on one hero), boss numbers were set for weaker
  runs. Two roads (user has NOT picked yet, ask): numbers (bosses scale / much tougher) and/or MECHANICS items can't
  just outdamage. Show NUMBERS in tables; `bosscheck.mjs` + `curve.mjs`.
- DONE session 29 (all in main): BUG HUNT (auto-play script over ~450 floors, no crashes): ranged shots leaked and
  removed the new shot mid-flight (fixed), one Frozen Demon Head icicle per enemy, gain-name labels stack, icon-pop
  deck backlog capped. ITEM SIMS + CHANGES (user picks, numbers in docs/item-decisions.md 'Session 29'): Sweeping
  Strap quiet (no pop) + reach 100px; Bombardier's Barrel extra copies +50% (was +100%, floor-305 runaway); Frozen
  Demon Head turns the holder's own fire/electric/dark attacks to ICE (Mage was -9 floors); Euclid 25%/70%; Reaper's
  Bell 150px; Kinetic Coil charges from blocks too. SHARPEST BLADE REWORK (user: gimmick = NO elements): pure steel
  +40%, every 5th pure attack = Heart Strike 500% + 15% max health (boss 4%) + stun + armor break -50% defense 5s,
  a Heart Strike kill = the next one too; gold weapon glint before it (user OK'd the look); stacking = numbers only.
  Best legendary on physical heroes now (+10..+13 floors vs Dice +2..+8).
- STILL OPEN: Kinetic Coil and Reaper's Bell still ~0 floors (need a new idea, not numbers); HERO MINIONS PILE UP on
  high floors; skill books same modifier twice refused: OK?; UNSEEN BONUS / FEWER COMMONS from floor 41; smart bot
  doesn't keep a Sharpest Blade holder free of elements (undersells it in curve.mjs); preview page, itch zip and the
  Item Review page (https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef) are old.
- Sim helpers from session 29 lived in the scratchpad (gone): a combo runner = itemruns.mjs with a per-hero loadout and
  the same seeds per line (+ a 'keep the Blade holder pure' reward filter); an auto-play bug hunter (Playwright, 3x
  speed via rAF/performance.now, autopilot for Reward/Puzzle/rooms, leak probes). Rebuild if needed.
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad. Dev build exposes `window.__game`:
  wait for 'Title', stop scenes, `scene.start('Battle')` (registry `squadIds`; `?floor=N&room=treasure` on an even
  floor = a fight; `?lineup=` picks the enemies). Playwright: `/opt/node22/lib/node_modules/playwright/index.mjs`.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish
  again (may need a third identical publish). Publishing with `edits` sends only the page: pass `files` for clips.
- Fresh clone: `npm install` first (node_modules is not there).


## (session 29 start note, 2026-10-23; all done in session 29: bug hunt (4 fixes) + item sims and changes) NEXT was 1) VISUAL GLITCH + BUG HUNT, 2) SIMULATIONS ON THE NEW ITEMS (user asked both)
- BRANCH: `main` has EVERYTHING (session 28 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- 1) INTENSIVE VISUAL GLITCH / BUG FIXING (first). Play real fights in a scratchpad worktree (Test helper below) and look
  for glitches: effects left on screen, wrong positions, overlaps, fx on dead/moved units, text piles, z-order, crashes
  (`pageerror`). Good tools: `docs/proposals/item-fx-review/record.mjs <dir> <port> [clipId]` records each new item
  (Knight ALONE vs 10 Risen Skeletons via the new dev flag `?lineup=risen_skeleton*10`), then ffmpeg contact sheets
  (`fps=..,tile=..`) to scan frames. Things seen in session 28, not yet checked: the Sweeping Strap icon pop fires on
  EVERY strap hit (maybe too noisy now that the cleave shows; ask), Frozen Demon Head icicles can stack on one enemy
  (two holders), item-name labels pile up over a crowded hero, last clip crop was cut at the bottom (taller crop
  `crop=320:400:35:360,scale=960:1200` was about to be tried, user stopped it: ask before re-recording).
- 2) SIMULATIONS on the 21 new items (user OK'd sims for this): balance, combos, extensive review. Tools:
  `node scripts/tests/itemruns.mjs` (one item), `node scripts/tests/review.mjs 4 all`, `curve.mjs 3 smart`
  (docs/systems/balance-tools.md). Look for: too strong/weak items, combos that run away (bombs + Bombardier's
  Barrel, Euclid + charms, Reaper's Bell chains, Frozen Demon Head + ice kits, Kinetic Coil on Rogue, Sharpest Blade
  on physical heroes), Emergency Buckler after its cut. Show the user NUMBERS in tables (see 'How we work').
- DONE session 28 (all in main): item review page round 3 (clips + live stages, notes `notes3`, all 5 notes done):
  Emergency Buckler 6%(+3%) -> 4%(+2%); Frozen Demon Head = giant crooked icicle from the user's sketch, enemy held
  still inside while frozen (`Character.encase()`); Sharpest Blade = big yellow slash; Euclid = fireball / icicle /
  white bolt projectiles per cast; Sweeping Strap = one Sven-style cleave crescent on every strap hit (reach kept 60px:
  user, although enemies usually stand 100-150px apart so side hits are rare). Details: docs/systems/effects.md.
- Item Review page (https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef) still shows the OLD clips (3 heroes); the new
  looks are not on it yet. Rebuild: `make-item-review.mjs` + clips from record.mjs (docs/proposals/README.md).
- STILL OPEN (older): HERO MINIONS PILE UP on high floors; skill books same modifier twice refused: OK?; UNSEEN BONUS /
  FEWER COMMONS from floor 41; Kinetic Coil charges have no look; preview page + itch zip are old (sessions 26-28).
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad. Dev build exposes `window.__game`:
  wait for 'Title', stop scenes, `scene.start('Battle')` (registry `squadIds`; `?floor=N&room=treasure` on an even
  floor = a fight; `?lineup=` picks the enemies). Playwright: `/opt/node22/lib/node_modules/playwright/index.mjs`.
- PUBLISH: the first publish per session is refused ('not viewed'): Read 1-8 lines of the saved live copy, publish
  again (may need a third identical publish). Publishing with `edits` sends only the page: pass `files` for clips.
- Fresh clone: `npm install` first (node_modules is not there).

## (session 28 start note, 2026-10-23; done in session 28: item review round 3, 5 notes applied) NEXT was EFFECTS VISUAL REVIEW of the new items
- BRANCH: `main` has EVERYTHING (session 27 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- FIRST: show the user the NEW ITEM LOOKS IN A REAL FIGHT (ART rule below: scratchpad worktree + Playwright screenshots /
  short clips like the icon-pop clips, then the question tool). None of these were seen in the game yet:
  - Bombs: Ice / Electric / Dark / Poison Bombs = Fire Bombs' bomb in the element's colours (`itemFx.bombFx` +
    `BOMB_KINDS`); Bombardier's Barrel throws its extra bombs 0.15s apart ('Bombs away!' icon pop).
  - Life Crystal: green orb pops out of the dead enemy, small orbs fly to the healed heroes (BattleScene `lifeOrb`).
  - Reaper's Bell: purple `deathBurst` cloud (reused Puffshroom look) on every exploding kill, chains.
  - Frozen Demon Head: Ice Spikes = 5 pale triangles bursting up under the enemy + shake (BattleScene `iceSpikes`;
    plain Phaser triangles: maybe redo as pixel fx in itemFx.js, the user likes REAL things, no abstract shapes).
  - Euclid of Elements: 3 extra casts 0.15s apart (normal hits of their elements, 'Euclid!' pop).
  - Sharpest Blade 'Heart strike!' (4.5x hit + stun: only the icon pop and the normal crit-less hit; may want a big
    dramatic slash, user liked dramatic for its icon). Kinetic Coil charges have NO look yet (maybe sparks on the hero).
  - Emergency Buckler / Rally Flag shields (normal shield bar), Sweeping Strap side hits, Frost Mantle chill.
  Easy way to see them: dev url flags + give items in the worktree (or a seeded run); `?floor=N`, `?elite=1`.
- ALL 21 NEW ITEMS BUILT (92 -> 113), list + every decision: `docs/proposals/new-items-batch1.md`; numbers in
  `docs/item-decisions.md` 'Session 27' sections; code notes in `docs/systems/items.md` (batch 1-5 lines).
  Tests items-batch1..5.test.mjs. Icons: `scripts/art/new-item-icons.mjs` (bombs = Fire Bombs icon recoloured, user).
- NO balance run yet for the new items (user rule: only when asked). Short itemruns smoke runs: no crashes.
- STILL OPEN (older): HERO MINIONS PILE UP on high floors (ask before designing); skill books: same modifier twice on
  one skill is refused: OK?; UNSEEN BONUS / FEWER COMMONS from floor 41 (my ideas for items rarely showing up, later).
- Not in the preview page yet: sessions 26-27 visuals. `npm run build:page` + publish when the user asks.
- itch.io zip is old (predates hub, charms, sessions 23-27): `npm run build:itch` before an upload, devlog draft
  `docs/devlog/2026-10-21-title-and-camp.md` (ask about testers; bump 0.1.0 -> 0.2.0).
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad. Dev build exposes `window.__game`:
  wait for 'Title', stop scenes, `scene.start('Battle')` (registry `squadIds`; `?floor=N`, `?room=treasure` on an even
  floor = a fight). Seed Math.random in addInitScript for the same line-up. Remove the worktree at the end.
  Playwright: global install `/opt/node22/lib/node_modules/playwright/index.mjs` (not in the repo's node_modules).
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again. Publishing with `edits` sends only the page: pass `files` again for changed videos/images.
- Fresh clone: `npm install` first (node_modules is not there).

## (session 27 start note, 2026-10-23; all done in session 27: the 21 new items discussed + built) NEXT was DISCUSS THE NEW ITEMS (21), then build them
- BRANCH: `main` has EVERYTHING (session 26 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- FIRST: go through `docs/proposals/new-items-batch1.md` with the user (FINAL list, numbers OK'd, 'for discussion'):
  21 items (92 -> 113): bomb family (Ice/Electric/Dark/Poison Bombs + Bombardier's Barrel; existing Fire Bombs is the
  fire member), badges (Hunter's vs elites, Elite's vs bosses, Better Odds per enemy), legendaries (Frozen Demon Head,
  Euclid of Elements, Sharpest Blade), commons (Life Crystal, Emergency Buckler, Opening Horn, Swarm Swatter, Sweeping
  Strap, Quick Fingers), Frost Mantle, Kinetic Coil, Rally Flag, Reaper's Bell. Ask before building; then build in small
  batches (items.json + item-decisions.md + items.md; new effect shapes need fixture copies, see CLAUDE.md Tests).
  Open design points to raise: Frozen Demon Head 'ice only' (what happens to fire/electric skills and charms?),
  Euclid needs 2+ elements on ONE attack (which heroes/items make that?), Better Odds = alive enemies or floor start.
- WHY NEW ITEMS (session 26 finding): in a 60-floor run each epic shows ~0.7x and each legendary ~0.2x (+boss cards):
  most never appear. User chose more items first; my fix ideas kept for later: UNSEEN BONUS (items not seen this run
  get a higher chance) and FEWER COMMONS from floor 41 (user OK with repeats). Adding epics/legendaries spreads them thinner.
- STILL OPEN from the session 25 list: 3. HERO MINIONS PILE UP on high floors (ideas: enemies deal more to minions deeper,
  enemy area skills, harder enemy skills; floor 80+ attack speed now helps a little). Ask before designing.
  Also unanswered: skill books: the same modifier twice on one skill is still refused: OK?
- DONE session 26 (all tested, committed, merged to main):
  - Heroes' +15% attack reverted (combat.json `heroAttack.percent` 0; rule kept, tested with its own percent).
  - SMART ENEMY ROW GAP (formation.js): the gap behind a row = its tallest enemy as drawn + `rowRoom` 45 (`eliteRowRoom`
    60), min 70, max 160; a tall formation shifts down instead of passing the wall line (y 300). enemies.md.
  - Assault Breastplate icon no longer pops during the walk-in (`spawnEnemies()` resets `floorMs`). statuses.md.
  - ITEM ICON POPS = 'deck' (user pick): icons dealt onto one pile 0.1s apart like cards, each fades on its own
    (itemFx.json `iconPop.stack`; count/bounce/queue/row also exist). effects.md.
  - FLOORS 80+: enemy health/attack x1.015 per floor past 80, compounding (snowball option 3: x1.35 at 100, x2.8 at 150)
    + attack speed +1%/floor, max +40% (option 2). Together ~x3.9 damage per second at 150. combat.json `floorScaling`,
    test floor-snowball.test.mjs, balance-tools.md. NO curve run yet (user did not ask).
  - `needs` drop rule OFF (rewards.json `needsMissingFactor` 1): every item the same chance (user, after an example).
- Not shown in the preview yet: session 26 visuals (row gap, deck pops). `npm run build:page` + publish when the user asks.
- Look and Pick page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN, `docs/proposals/skill-fx` reuse) now holds the
  icon pop clips (recorded with Playwright recordVideo + ffmpeg crop, a nice way to show MOTION; user liked clips).
- itch.io: the zip given to the user predates the hub, charms, page-2 sounds and sessions 23-26: `npm run build:itch`
  again before an upload, add them to the devlog draft `docs/devlog/2026-10-21-title-and-camp.md` (version 0.1.0: ask
  whether testers played the old build; then bump to 0.2.0).
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad. Dev build exposes `window.__game`:
  wait for 'Title', stop scenes, `scene.start('Battle')` (registry `squadIds`; `?floor=N`, `?room=treasure` on an even
  floor = a fight). Seed Math.random in addInitScript for the same line-up. Remove the worktree at the end.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again. Publishing with `edits` sends only the page: pass `files` again for changed videos/images.
- Fresh clone: `npm install` first (node_modules is not there).

## (session 26 start note, 2026-10-23; all of it done in session 26 except kink 3) NEXT was FLOORS 50+ (user: 'floor 1-50 experiences are good now, focus on the rest')
- BRANCH: `main` has EVERYTHING (session 25 merged in at the handoff). Git rule in CLAUDE.md (every handoff updates main).
- FIRST (user's order): REVERT the heroes' +15% attack (session 25): set combat.json `heroAttack.percent` to 0 (keep the
  rule; tests use `plainRules()`), then go through BOTH lists below with the user: first tell them what was already built for the earlier list
  (7-10, they have not read it), then ASK which to do first (question tool). One step at a time.
- THE USER'S LIST (session 25 end, with screenshots; nothing started):
  1. Two full ROWS of enemies: back-row enemies overlap the front enemy's HP bar (rows too close: combat.json
     `movement.layout.enemyRowGap` 70 / bar height; see `enemySpots()`, `syncBar()`).
  2. Assault Breastplate's debuff icon still shows BEFORE the floor starts (aura 0.5s into the floor was the s24 fix;
     the icon itself still pops early: check `drawChips()` / when the aura status is applied vs drawn).
  3. High floors fill up with HERO MINIONS and enemies can't clear them: ideas from the user = enemies deal more damage
     to minions the deeper you go, enemy AREA skills, more enemy skills that really hurt heroes, and enemy ATTACK SPEED
     scaling with floors (now only health/attack scale: combat.json `floorScaling`). ASK before designing.
  4. Floors 80-100+: enemy stat scaling needs to go up a bit (`floorScaling`; maybe a second band from floor 80).
  5. Proc icon pops (item icon over the hero, e.g. Moonlight Twinblade) form a LONG ROW when many fire at once (pic: 5
     moon icons side by side over the Archer): cap / stack them (one icon + count, or a short queue). `itemFx.js` /
     BattleScene icon pop (effects.md).
  6. ITEM VARIETY (from earlier): rolls ARE random (3 sim runs: 61-67 different items of 92 per 60 floors, a different
     'favourite' each run); it feels samey because half the cards are commons (24 items) and `needs` items are x0.25.
     I listed 13 ideas (anti-repeat, seen-fade, owned fade, fewer commons deep, pity timer, reroll, 4 cards, skip,
     build-aware card, themed screens, more commons...); my pick: anti-repeat + fewer commons deeper in. User to choose.
- THE USER'S EARLIER LIST (session 25, with screenshots). Built in session 25 (tests pass, committed), but the user has
  NOT READ the replies or SEEN it in the game: tell them what was done (simply), show it IN THE GAME when they ask, and
  ask whether it is OK before moving on:
  7. TEXT OVER THE EDGES: the 'Which skill?' box note ('Full: replaces one' ran out of the box) now uses `fitText()`
     (RewardScene); the big banner ('Blessed!\nRegen for the next 3 fights' ran off the screen) now wraps (wordWrap
     GAME_WIDTH - 32 in BattleScene). Check other long texts too (the user said 'such as these').
  8. SOUNDS GO MISSING AT HIGH FLOORS (floor clear and others): busy fights filled all 8 voices (`sounds.json`
     maxVoices). Now only BUSY cues (with their own minGapMs: hits, procs, steps) share the 8; one-off cues (floor clear,
     level up, rewards, boss roar) and `always: true` cues (every skill_* sound) always play (`sfx.js`, sound.md).
  9. ITEMS FEEL THE SAME EVERY RUN: = item 6 above (no fix built yet, only the measuring + 13 ideas).
  10. REMOVE THE SKILL BOOK LIMITS (was 3 stat pages + 2 modifiers per skill): combat.json `books` maxStatPages /
     modifierSlots = null (no limit); the same modifier twice on one skill is still refused (ask the user if that is
     OK); the page marks on the skill square wrap into rows (stat dots rows of 5, modifier diamonds rows of 4,
     `drawPageMarks()`); 'Which skill?' shows '2 stats / 1 mods' without a max. Tests: skill-books.test.mjs.
- DONE session 25 (in the game + preview): bosses.md has the details.
  - Grukk (20): Goblin King look (first-draft art, `scripts/art/grukk/`), separate swinging cleaver; War Drum calls
    1 Goblin + 1 Goblin Archer (ranged, poison every hit) at 50% health; Quake Jump (under 50%: 2x hit + 2s stun on all).
    bosscheck 81% win (was 93%).
  - Brood Mother (40): 15% bigger, attack 8, eggs at her SIDES (45 health, hatch 5s), spiderlings weak poison every hit,
    Sticky Webs (2 heroes `tangled`: -70% attack speed 5s). User: 'challenging enough'. Last bosscheck 39% (before the
    egg 45 health / 5s change). Brood Mother demo page (floor 40 on repeat): https://claude.ai/artifact/3ZPdABV5GtWPAFnMU5bAkz
  - Boss floor reward: always 2 epic + 1 legendary (rewards.json `bossRarities`), then the golden book.
  - KIV (user): OUTLINE style (bosses/new enemies outlined, first-batch enemies + most heroes not; decide later, art.md).
- No new curve run this session (hero buff, boss rewards and bosses changed): run `curve.mjs 3 smart` only if the user asks.
- itch.io: the zip given to the user predates the hub, charms, page-2 sounds and sessions 23-25: `npm run build:itch`
  again before an upload, add them to the devlog draft `docs/devlog/2026-10-21-title-and-camp.md` (version 0.1.0: ask
  whether testers played the old build; then bump to 0.2.0).
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad (demo pages: `VITE_DEMO=brood`);
  Playwright (/opt/node22/lib/node_modules/playwright, executablePath /opt/pw-browsers/chromium). Dev build exposes
  `window.__game`: wait for 'Title', stop scenes, `scene.start('Battle')` (registry `squadIds`; `?floor=N`). After a
  screen slide, wait ~2.5s before tapping. Stop vite by PID (`ps aux | grep "[n]ode_modules/.bin/vite"`): a
  `pkill -f` with the pattern in the same shell line can kill the shell itself.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again (if refused again as 'identical', publish once more: it goes through).
- Fresh clone: `npm install` first (node_modules is not there).

## (session 25 start note, 2026-10-23: session 24 work = item optimization round 2 + new items)
- NEXT was BOSSES REWORK (done in session 25: Grukk + Brood Mother reworked, see bosses.md).
- DONE session 24: item review page round 2 (db `notes2`), 19 items changed, NEW Riposte Cloak / Last Stand / Harvest
  Scythe, Killing Mask cut (details: item-decisions.md 'ITEM OPTIMIZATION round 2' + 'NEW ITEMS session 24').
  KIV: early floors a bit harder (alive at 20: 93% -> 88%). Curve 3 smart: median 43, mean 56.2, alive at 100: 5%.

## (session 24 start note, 2026-10-22: session 23 work = ranged minion targeting, tap sound, squad/camp buttons, speech bubbles)
- BRANCH: `main` has EVERYTHING (session 23 merged in). See the Git rule in CLAUDE.md (every handoff updates main).
- NEXT 1, ITEM OPTIMIZATION: the user's words only ('item optimization'); ASK what they mean first (question tool,
  e.g. balance weak/strong items with `review.mjs` / `itemruns.mjs`, clean up item texts/tooltips, fewer or merged
  items, item code speed). Read `docs/systems/items.md` + `docs/item-decisions.md` (numbers truth) + balance-tools.md.
  Recent: charm / Chill Band / Magma Core 'Per stack' now '+X% of attack as <element>' (they ride INSIDE the hit);
  every other perStack line was checked against the effects and matched (session 23).
- NEXT 2, BOSSES REWORK (its own session): the user's words only; ASK what to change. Read `docs/systems/bosses.md`
  (8 bosses, `bosses.js`, `bosscheck.mjs` win rates). Enemy random picks now go through `pickWeighted()` (below).
- DONE session 23 (details in the docs/systems files):
  - Enemies hit RANGED minions (Wisp, Imp, Phoenix) half as often (`minions.rangedTargetWeight` 0.5, `pickWeighted()`;
    melee enemies never walk to one, but hit it at random if it is in reach; boss random picks too). Curve 3 smart
    mean 56.9 -> 52.9, median 42 -> 40 (minions.md).
  - Tap sound = one take (PIXABAY Button, `picked/tap.mp3`) (sound.md).
  - Squad screen: '< CAMP' + RANDOM in the bottom row, roomier buttons; camp: real up-arrows on TO EXPEDITION, 24px
    side margins; menu buttons slide/fade OUT before a screen slide and IN after (`uiKit.uiShift`, BEGIN DESCENT too)
    (title-base.md, saving-squad.md).
  - Speech bubbles: every line rewritten to 2-5 words, bubble max width 140 (ui.md).
  - The Skill Effects review page (NySVH2UUozwNNSYuky9xBN) currently holds the 3 tap sounds (done; reuse it freely).
- itch.io: the zip given to the user predates the hub, charms, page-2 sounds and all of session 23: `npm run build:itch`
  again before an upload, add them to the devlog draft `docs/devlog/2026-10-21-title-and-camp.md` (version 0.1.0: ask
  whether testers played the old build; then bump to 0.2.0).
- Test helper (scratchpad, throwaway): `git worktree add <scratch>/wt HEAD`, symlink node_modules, run
  `<scratch>/wt/node_modules/.bin/vite <scratch>/wt --port 5177` FROM the scratchpad; Playwright
  (/opt/node22/lib/node_modules/playwright, executablePath /opt/pw-browsers/chromium). Dev build exposes `window.__game`:
  wait for 'Title', stop scenes, `scene.start('Base')` or 'Battle' (registry `squadIds`); `scene.getScene('Battle')
  .sayLine('clear')` shows a bubble. Copy edited files into the worktree to preview before applying. After a screen
  slide, wait ~2.5s before tapping (taps are blocked while the buttons shift). Remove the worktree after
  (`git worktree remove --force`), stop vite with `pkill -f "[v]ite.*--port 5177"`.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again (if refused again as 'identical', publish once more: it goes through).
- Sound board picks: page 1 = db `picks` (apply-picks.py), page 2 = db `assign` (WINS; applied by hand so far).

## (session 23 start note, 2026-10-21: session 22 work = camp hub rework, skill cuts swing, sounds round 9)
- BRANCH: `main` has EVERYTHING (session 22 work merged in). See the Git rule in CLAUDE.md (every handoff updates main).
- CAMP HUB REWORK (session 22, user's sketch 'more of a mobile game menu'; details docs/systems/title-base.md
  section 4): `BaseScene` = campfire in the middle with 3 random unlocked heroes idly wandering (`camp.json hero`),
  Settings gear top left, profile (name box 'Adventurer' + round portrait, `uiKit.pixelDisc`) top right, big
  TO EXPEDITION window (slides up into the squad screen), bottom row of 4 square buttons with 12x12 pixel icons
  (`ui.menu`: Glossary, Heroes, Leaders, Shop) = all 'Coming soon'. No walk-in from the bottom, no NPCs drawn
  (`npcs` data kept for later screens). Likely next asks: the screens behind the buttons, the profile name/portrait,
  settings (sound on/off lives on the squad screen today), polish. In the dev/preview build the yellow TEST buttons
  sit over the profile (not in the itch build).
- Also DONE session 22: clear pause 1.2s (bubble shows first); a skill cuts the attack swing/step short
  (`Character.stopAttack`, `stopStep`); neater 'Who gets it?' hero rows; sound board round 9 (Menus rows, `add-menus.py`)
  + picks applied (tap = 3 random takes, cardOpen page turn, cardClose card place, scroll, descend = appear magic,
  Flask Barrage glass); element charms / Chill Band / Magma Core ride INSIDE the attack (one number, `riders` in
  combat.js, not boosted by +element %: grows evenly; items.md 'ONE HIT'); charm texts simpler.
- itch.io: the zip given to the user predates the hub / charms / page-2 sounds: `npm run build:itch` again before an
  upload, and add those to the devlog draft `docs/devlog/2026-10-21-title-and-camp.md` (version still 0.1.0: ask
  whether testers played the old build; then bump to 0.2.0).
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <copy> --port 5177` run FROM the scratchpad (a git worktree in
  the scratchpad + a node_modules symlink; run `npm install` first if node_modules is missing). Dev build exposes
  `window.__game`: wait for 'Title', stop scenes, `scene.start('Base')` or 'Battle' (registry `squadIds`). Remove the
  worktree after (`git worktree remove --force`). Stop vite with `pkill -f "[v]ite.*--port 5177"`.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again (if refused again as 'identical', publish once more: it goes through).
- Sound board picks: page 1 = db `picks` (apply-picks.py), page 2 = db `assign` (WINS; several files = random takes;
  applied by hand so far). Compare with the db copies to spot what is new.

## (session 22 start note, 2026-10-21: session 21 work = title, camp, sounds, bubbles, small font)
- BRANCH: `main` has EVERYTHING (session 21 work merged in). See the Git rule in CLAUDE.md.
- DONE session 21 (details: docs/systems/title-base.md, ui.md, sound.md):
  - TITLE SCREEN (`TitleScene`, `systems/titleArt.js`, `title.json`; Boot starts 'Title'): user's pick F after many
    rejected designs (wants a THICK forest seen FROM ABOVE, round tree tops, a far tower, logo mid-screen, Slay the
    Spire feel). Logo = stand-in text (the user may draw one in the Studio). Settings gear = 'Coming soon'.
  - CAMP / BASE (`BaseScene`, `systems/campArt.js`, `camp.json`): campfire on the dungeon flagstones (no wall: the
    open top is the exit), a random unlocked hero walks in from the bottom, 4 NPCs with names OVER their heads
    (Glossary, Heroes, Leaderboard, Shop) + Profile = 'Coming soon' windows (`uiKit.comingSoonWindow`), big TO DUNGEON
    window at the top: the hero walks round the fire and out, the screen slides up into the squad screen. After a run
    you still go back to the squad screen. User: 'we'll get back to this later' (NPC screens, polish).
  - Sounds: tap on TAP TO START / TO DUNGEON, footsteps on the camp walks, card open/close on the windows.
  - Speech bubbles never hold the game: the first fight starts at once, clear pause back to 0.9s; the bubble is
    removed 0.2s after the reward screen opens (`dialogue.json rules.goneAfterRewardMs`, done on the Reward scene's
    clock because Battle is paused under it).
  - SMALL TEXT FONT: text asked for at 8px or less is Press Start 2P at 8px (`UI.smallFont`; uiKit draws it letter by
    letter on whole pixels and snaps edges); bigger text stays Ironslab. Pixelify Sans and Tiny5 were tried and dropped.
  - itch.io: dev notes `docs/itch-publish.md` (build:itch, rename to index.html, zip, embed 390x844 portrait) and a
    devlog draft `docs/devlog/2026-10-21-title-and-camp.md` (everything since the first itch build, 2026-10-20). The
    zip given to the user predates the bubble/sound/font changes: rebuild before they upload.
- OPEN: NPC screens (Glossary, Heroes, Leaderboard, Shop, Profile, Settings) are placeholders; the user's own logo;
  older item ideas: Electric payoff epic (Shock), Eclipse Idol ~0 in itemruns (bot), more dark legendaries (Doom Crown,
  Soul Reaper, Shade Lantern), defense ideas (Stoneheart hit cap 20%, Aegis of Dawn, Spellward Robe).
- itemruns gives the item to the FRONT hero: unfair for synergy items (shield, DoT, ranged): say so with its numbers.
  It is noisy at 6/squad: use 16/squad and compare old vs new on the same dice (git worktree of HEAD) before judging.
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <repo> --port 5177` run FROM the scratchpad (a git worktree in
  the scratchpad + a node_modules symlink = a quick look copy). The game opens on 'Title' now: wait for it, then stop
  scenes and start 'Battle' (registry `squadIds`) or 'Base'; Battle modes: entering / fighting / won / lost.
  NPCs and TO DUNGEON ignore taps while the hero walks in (~3.5s after the title tap). Stop vite with
  `pkill -f "[v]ite.*--port 5177"`.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then
  publish again (if refused again as 'identical', publish once more: it goes through).

## (session 21 start note, 2026-10-21: NEXT = opening title page)
- BRANCH: `main` has EVERYTHING (session 20 work merged in). See the Git rule in CLAUDE.md.
- NEXT TASK: an opening TITLE PAGE before the squad screen. Today BootScene starts 'Squad' directly (src/main.js scene
  list: Boot, Squad, Battle, Reward, Puzzle, Debug). Nothing designed yet: ask the user first (game name 'Dungeon of
  Soldia' look, what's on it: tap to start / continue, background art, music is ON HOLD). Follow docs/systems/ui.md
  (black windows, white lines, Ironslab font) and the ART rule below (show it in the game first, screenshots).
- DONE session 20: SPEECH BUBBLES (user idea, purely for show): a hero says a line in a WHITE bubble (black line + text)
  at the run's start and after every cleared floor; boss / fallen-friend / close call (<=25% hp) / hurt (<=50%) lines;
  10 heroes x 6 kinds in `src/data/dialogue.json`, logic `systems/dialogue.js`, test `dialogue.test.mjs`. The clear pause
  is ~2.4s now (bubble time). 'Floor N cleared!' moved up to the centre (combat.json `transition.clearBannerY` 422).
  Details: ui.md 'Speech bubbles'. The user may still want to edit lines.
- OPEN (older ideas): Electric has no payoff epic (Shock); Eclipse Idol ~0 in itemruns (bot); more dark legendaries
  (Doom Crown, Soul Reaper, Shade Lantern offered). Defense ideas not built: Stoneheart (hit cap 20%), Aegis of Dawn,
  Spellward Robe.
- itemruns gives the item to the FRONT hero: unfair for synergy items (shield, DoT, ranged): say so with its numbers.
  It is noisy at 6/squad: use 16/squad and compare old vs new on the same dice (git worktree of HEAD) before judging.
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <repo> --port 5177` from the scratchpad (npm install first);
  set registry `squadIds`, stop all scenes, start 'Battle' (retry until a fight); `window.__game`
  .scene.getScene('Battle').state = BattleState; kill units with state.killUnit + scene.showEvents to reach the
  reward / defeat screens; `?floor=11&room=<kind>` for rooms. Stop vite with `pkill -f "[v]ite.*--port 5177"` (the
  brackets stop pkill from killing its own shell).
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then publish again.

## (session 20 start note, 2026-10-21: no task picked)
- BRANCH: `main` has EVERYTHING (made in session 20; the old branches were deleted). See the Git rule in CLAUDE.md.
- DONE session 19:
  - Fire Arrows REMOVED (user). Ember Charm burn 6% -> 12% (+10% per extra charm). Spirit Axe v2: spins ONCE when the
    holder is hit, 14% per copy, 400% to every enemy within 110px (itemruns 3 copies +9.0: watch it). docs/item-decisions.md.
  - BUG FIX: the game froze when a Kobold Sapper's late bomb hit something (scene lunged a faded attacker; BattleScene
    'attack' event now skips a missing attacker view).
  - NEW FONT: IRONSLAB, the user's OWN pixel font (`src/assets/fonts/ironslab.ttf`, 10px grid). Scenes still ask for
    8/16/24px; uiKit maps them to 10/20/30 (`UI.fontGrid`). Missing chars: `$ ; @ \ ^ _ { | } ~`. If the user sends a new
    .ttf: check grid + characters (session 19 used small node scripts), swap the file, screenshot. ui.md has it all.
    Jacquard 24 and ~20 Google pixel fonts were tried and turned DOWN.
  - Death Coil: user says it's fine; its 'change' note on the skill-fx page (db notes/look:death_coil3) is now 'ok'.
- OPEN: Electric has no payoff epic (Shock); Eclipse Idol ~0 in itemruns (bot); more dark legendaries (Doom Crown, Soul
  Reaper, Shade Lantern offered). Defense ideas not built: Stoneheart (hit cap 20%), Aegis of Dawn, Spellward Robe.
- itemruns gives the item to the FRONT hero: unfair for synergy items (shield, DoT, ranged): say so with its numbers.
  It is noisy at 6/squad: use 16/squad and compare old vs new on the same dice (git worktree of HEAD) before judging.
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <repo> --port 5177` from the scratchpad (npm install first);
  set registry `squadIds`, stop all scenes, start 'Battle' (retry until a fight); `window.__game`
  .scene.getScene('Battle').state = BattleState; kill units with state.killUnit + scene.showEvents to reach the
  reward / defeat screens; `?floor=11&room=<kind>` for rooms. Stop vite with `pkill -f "[v]ite.*--port 5177"` (the
  brackets stop pkill from killing its own shell).
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then publish again.

## (session 19 start note, 2026-10-20: NEXT = Ember Charm + Fire Arrows)
- LATEST BRANCH: `ccr-f0fe918e-fdbp68` has EVERYTHING. Before building/publishing: `git fetch` and check newer session
  branches are merged (`git merge-base --is-ancestor`); another session pushed to this SAME branch once (pull first).
- DONE session 18 (numbers + itemruns: docs/item-decisions.md 'Session 18'):
  - Small fixes: shield numbers whole (shields soak whole points), no stacked 'Sacrifice!', Mystery Brew own sound (rising
    bubbly pop), fountain back to the potion sound.
  - Element charms: 10% hit + 10% element boost per charm; Chill Band 20% ice hit; same-element sure hits MERGE across
    items. Magma Core v2 (35% fire hit, Burns +40%). NEW legendary THUNDERSTRUCK (circle 1.5s under the strongest enemy,
    then a 700% bolt; triggers on-hit items; once per run).
  - Defense: NEW epic GUARDIAN'S BANNER (squad +15 def/+15 res), NEW epic ASSAULT BREASTPLATE (+35 def, every enemy -8
    def per copy, ARMOR DOWN icon on enemies). Drop odds lowered: epic/legendary 4.5/0.5, 8.5/1.5, 12/3 (rewards.md).
  - Enemy health growth stays +50% per 3 floors (42% was tried: too easy). Smart curve median ~41-44.
  - Item reworks (user picked via the question tool): Sucker Punch = +50% on ANY hit vs enemies above 90% health;
    Bandage Roll = cure 1 DoT + heal 3%; Martyr's Shield = Bodyguard (takes all hits on an ally under 30% for 3s);
    Spiked Aegis = shielded melee thorns 40%; Catalyst Vial = DoT ticks can crit (+25%); item `needs` can be a list.
    LAST STAND BANNER REMOVED (overlapped Phoenix Feather / Aid Kit / Second Wind / Martyr). Quiver: user said keep.
- NEXT: Ember Charm (6% Burn, ~+7% dmg, itemruns ~0) and Fire Arrows (50% x 35% fire hit, ranged only = a weaker
  Magma Core/Kindling; BUG: `provides` says burn but it never burns). Options offered: Ember = sure small burn / bigger
  chance / burn on crit; Fire Arrows = arrows burn / explosive splash / fire volley. User has not picked.
- itemruns gives the item to the FRONT hero: unfair for synergy items (shield, DoT, ranged): say so with its numbers.
- OPEN: Electric has no payoff epic (Shock); Death Coil demo note says 'change'; Eclipse Idol ~0 in itemruns (bot);
  more dark legendaries (Doom Crown, Soul Reaper, Shade Lantern offered). Defense ideas not built: Stoneheart (hit cap
  20%), Aegis of Dawn, Spellward Robe.
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <repo> --port 5177` from the scratchpad (npm install first);
  set registry `squadIds`, stop 'Squad', start 'Battle' (retry until a fight, rooms are random); `window.__game`
  .scene.getScene('Battle').state = BattleState. The game runs faster than wall time: poll state, then shoot a burst.
- PUBLISH: the first publish per session may be refused ('not viewed'): Read 1-8 lines of the saved live copy, then publish again.

## (session 18 start note, 2026-10-20: NEXT = more ITEM COMBOS / DARK ITEMS)
- LATEST BRANCH: `ccr-f0fe918e-fdbp68` has EVERYTHING. Before building/publishing: `git fetch` and check newer session
  branches are merged (`git merge-base --is-ancestor`); old branches = history, ignore.
- DONE session 17 (item adjustments; numbers + itemruns in docs/item-decisions.md 'Session 17'):
  - Element charms ADD their element: every basic attack + a 15% fire/ice/electric/dark hit, +15% boost kept, no `needs`.
    Copies MERGE into one bigger hit (`mergeCopies`, also Chill Band). Shadow Charm no longer boosts Poison (`typeBonus`).
  - Debuff procs (Ember, Venom Fang, Thousand Cuts): ONE roll per attack, each copy = more chance AND +10% status damage.
  - Minions: Imp/Wisp/Phoenix/Ice Spirit Knight get half the hero's +% for their element (`holderElementShare`);
    Spirit Knight hits ICE (`hitType`, look kept: 'blue enough'); Phoenix burns + 2%/s self regen (no squad heal);
    Gargoyle defense 14; Mimic = BAIT (never attacks, taunts nearby, 14 hp, explodes). minions.md.
  - Frozen Thunderbolt v2: electric hits add a 30% ice hit + 1 Chill; 3 Chill / Frozen = shatter 150% ice on it + neighbours.
  - Flame Spirit renamed DARK SPIRIT. NEW legendary ECLIPSE IDOL (stores dark damage, at 10x attack Dooms 2-3 enemies:
    350% dark/s + 50% slow, 4s; new DOOM status). Screenshots shown; look = Dark Spirit orb + Curse swirl (offered a
    unique Doom look, not asked yet).
  - Sapper bomb: nobody avoids/walks out of its circle any more (it blocked walking).
  - Curve median ~41-42 throughout (40 at session start).
- OPEN / offered: more dark legendaries (user: 'we need more legendary dark items'; ideas offered: Doom Crown, Soul Reaper,
  Shade Lantern); Electric has no own legendary, Ice only Thunderbolt; Shadow Charm and Mimic Chest score ~0; Eclipse Idol
  ~0 in itemruns (smartbot gives it to non-dark heroes). Older OPEN: Bone Sacrifice popups, Mystery Brew sound, Death Coil note.
- Session lessons (user asked 'why failures every prompt'): update the old tests IN THE SAME STEP as a rule change (no
  visible FAIL round), check a test file's helpers (`near`, `mk`) before using them, never `pkill -f` a pattern that matches
  your own shell. PUBLISH QUIRK: first publish per session is refused ('not viewed'); an identical resend is refused again
  unless you first compare one changed line of the saved live copy (sed -n Np | grep) -> then publish goes through.
  User wants the CLAUDE.md preview note fixed with these exact steps (asked: handoff first, do it next).
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright, executablePath
  /opt/pw-browsers/chromium) + `node_modules/.bin/vite <repo> --port 5177` started FROM the scratchpad; set registry
  `squadIds`, stop 'Squad', start 'Battle'; `window.__game.scene.getScene('Battle').state` = BattleState (giveItem etc.).

## (session 17 start note, 2026-10-20: NEXT = ITEM ADJUSTMENTS)
- LATEST BRANCH: `ccr-f0fe918e-fdbp68` has EVERYTHING (session 16's ccr-6323ff2c-ctwhz9 is in). Start the next session
  from it. Before building/publishing: `git fetch` and check newer session branches are merged (`git merge-base
  --is-ancestor`); ccr-a59eab7b / ccr-a7ab1d1c / phase-h-tuning / scaffold / quick-gloves = old history, ignore.
- DONE this session (user played and asked):
  - Enemy scaling: floors 25-35 hit too hard -> enemy growth per 3 floors +50% health / +42% attack (was +35% / +52.5%),
    Orc Brute attack 12 -> 9 (a hero health buff was tried and REMOVED: user wants it no easier). Smart curve median 37 -> 40.
  - Movement: minions make way (never block a hero / shove an enemy), standing minions let walkers pass through, bosses
    are not pushed by small fighters or their own eggs. PARKED: 'bosses should NEVER be shoved' (movement.md).
  - Hero death: red screen pulse + low bell (`heroDeath` cue). Sound board round 8: rows heroDeath, descend, gateSlam
    (`add-rows.py`); user has NOT picked yet -> 'apply the sound picks' = apply-picks.py (sound.md).
  - Playtest: `npm run build:itch` = itch-page.html without test buttons (user uploads to itch.io); 'Choose 3 heroes' box
    gone; sound button = pixel speaker icon.
  - Skills: Defense Bash / Multistrike / Savage Leap STAY where they hit (rules move, `staysAtImpact`); every melee basic
    attack STEPS IN to the target at the hit (`attackMotion.meleeStep`, view only). Both just applied: ask how they feel
    (step size/speed, heroes only?).
- NEXT TASK (user): ITEM ADJUSTMENTS. Ask which items feel bad/weak/too strong in play. Read docs/systems/items.md and
  docs/item-decisions.md (the truth for item numbers) first. Item review page (user notes in db `notes`):
  https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef (read its notes with ArtifactData). Tools: `node scripts/tests/itemruns.mjs`
  (one item), `node scripts/tests/review.mjs 4 all` (heroes/items), curve.mjs before/after. Item tests use the frozen
  fixture: changing NUMBERS needs no test edits (CLAUDE.md).
- OPEN (offered, not done): Necromancer got stronger once minions stopped blocking (watch); Bone Sacrifice pops
  'Sacrifice!' 3-4 times stacked; Mystery Brew (alch_brew) has no sound; Death Coil demo note still says 'change'.
- PARKED: HERO REDRAW proposal (chunky heroic body, 3/4 view, BIG weapons; keep 3 parts or go to 6).
- Test helper (scratchpad, throwaway): Playwright (/opt/node22/lib/node_modules/playwright) + `npx vite --port 51xx`
  (log to the scratchpad); squad screen first: set registry `squadIds`, stop 'Squad', start 'Battle'; `window.__game`,
  `?floor=5&room=fight`; poll in a loop (page.waitForFunction with polling was flaky). Balance probes used this session
  (scaling per floor, big hits by source, shove per fight) were scratch scripts: rewrite if needed.

## (session 16, 2026-10-20)
- LATEST BRANCH: `ccr-6323ff2c-ctwhz9` has EVERYTHING (claude/screen-review-notes-zk4cfb and session 14 merged in). Start
  the next session from it. Before building/publishing: `git fetch` and check newer session branches are merged
  (`git merge-base --is-ancestor`); the old ccr-a59eab7b / ccr-a7ab1d1c / phase-h-tuning / scaffold / quick-gloves branches
  are pre-squash history, already in (ignore them).
- DONE this session (user played and asked):
  - Heroes tougher: +10% defense/resist, once-per-run DEATH SAVE (first killing hit does 50%, still lethal = dies; NO
    'SAVED!' pop-up, user's choice). combat.json `heroDefense`, `deathSave`; docs/systems/combat.md.
  - Danger look: red low-health glow at the bottom edge under the hero (<30%), a fallen hero tips over, POOFs into a
    tombstone, '<NAME> FELL'. combat.json `heroDanger`.
  - Fixes: heroes now really fade out in the entrance door (SquadScene.placeBench kept resetting them); the passive text
    closes on any tap.
  - FIRST ENEMY ADJUSTMENT: Shieldbearer nerfed (Guard shield 20% -> 12% of its health, never on itself). docs/systems/enemies.md.
- NEXT TASK (user): ENEMY ADJUSTMENTS. Ask which enemies feel bad in play (user plays on phone and reports). Smart curve
  now: median floor 37, mean 47.5, alive after 20/40: 84%/41%. Top killers: BOSS Grukk (floor 20), BOSS Brood Mother,
  mimic, Monster House. Read docs/systems/enemies.md (roster, traits, director) / bosses.md first. Tools:
  `node scripts/tests/curve.mjs 3 smart` before/after every change; `scripts/tests/tune-enemies.mjs`; enemy tests
  enemies-batch1/2, enemy-traits, dungeon-roster. Enemy abilities = boss format (`abilities`, bosses.js abilityTargets).
- OPEN (offered, not done): Bone Sacrifice pops 'Sacrifice!' 3-4 times stacked; Mystery Brew (alch_brew) has no sound;
  Death Coil demo note still says 'change' (ask the user to re-mark it).
- PARKED: HERO REDRAW proposal (chunky heroic body, 3/4 view, BIG weapons; keep 3 parts or go to 6).
- Test helper (scratchpad, throwaway): Playwright + vite dev on its own port from a git worktree copy; the squad screen
  shows first: set registry `squadIds`, stop 'Squad', start 'Battle'; `window.__game`, `?floor=5&room=fight`.

## (session 15, 2026-10-19)
- LATEST BRANCH: `claude/screen-review-notes-zk4cfb` has EVERYTHING (session 14's ccr-a98ebfed-s4fhg6 merged in). Start
  the next session from it. LESSON: before building/publishing the game, `git fetch` and check other session branches are
  merged (`git merge-base --is-ancestor`); a build from a stale branch once wiped the skill looks off the game page.
- SOUND DONE: sound board https://claude.ai/artifact/2pLgb918eNpVWUy2ePTSw8 (page 1 = moments + a row per hero skill,
  page 2 = every sound with a moment drop-down, 'All my sounds' = drop-down; the user's 40 PIXABAY sounds; credits
  docs/credits-sounds.md). Picks APPLIED: each skill plays its own `skill_<id>` sound (fallback skillCast); Mystery Brew
  (alch_brew) has none yet. How to re-apply / add sounds: docs/systems/sound.md 'ROUND 6' .. 'APPLIED'.
- SKILL LOOKS: all approved and in the game (heroLooks.js). Checked this session: all 20 skills cast in real fights, no
  errors, every look draws. Death Coil's demo note still says 'change' (round 2 hit is in; ask the user to re-mark it).
- OPEN (offered, not done): Bone Sacrifice pops 'Sacrifice!' 3-4 times stacked (one per skeleton) -> show it once?
- PARKED: HERO REDRAW proposal: chunky heroic body, 3/4 view, BIG weapons; open question: keep 3 parts or go to 6.
- Test helper (scratchpad, throwaway): Playwright + vite dev; `window.__game`, registry `squadIds`, `?floor=5&room=fight`,
  `sc.castFromUI(uid, i)` after zeroing cooldowns, wrap `sc.playSkillFx` to log looks.

## (session 13, 2026-10-19)
- DONE: all 10 heroes' skill looks are in the game (docs/systems/effects.md 'HERO LOOKS v2'); game page republished.
  Workflow cleanup: this file shortened, CLAUDE.md rules for reusing pages and publishing.
- NEXT (user's order):
  1. BUGS, GLITCHES, VISUAL POLISH pass. First one: Grukk (boss) looks like he FLOATS instead of walking.
  2. HERO REDRAW (user is almost there): in the Character Studio (docs/systems/studio.md), apply with scripts/apply-designs.mjs.
- LATER: sounds (user: 'we need to work on the sounds, but not now'; docs/systems/sound.md; the new skill looks have no
  sounds of their own yet).
- Ask the user to play and note anything off with the new skill looks (held hit numbers, Wind Cutter's sweep, Archer aim).


Read `CLAUDE.md` first, then this file. Every item decision of this phase is in `docs/item-decisions.md`
(it overrides older item numbers in CLAUDE.md and docs/item-list.md).

## START HERE (session 12): ALL HERO SKILL LOOKS ARE IN THE GAME
User approved every hero on the demo page and asked to build them in: done (docs/systems/effects.md 'HERO LOOKS v2';
src/systems/heroLooks.js; combat.json skillFx.charge/look/wave/flask/counter; BattleScene.showEvents holds a look's hit
numbers until it lands). Game page rebuilt and republished. NEXT: ask the user to play and note anything off (timing of the
held numbers, Wind Cutter's sweep across the enemy row, the Archer's aim). The demo page keeps its own frozen copies.
LATER (user, 2026-10-19): 'we need to work on the sounds, but not now' (docs/systems/sound.md; the new skill looks have no
sounds of their own yet).

## START HERE (session 11): SKILL LOOKS, demo page hero by hero. ALL 10 HEROES IN THE DEMO. NEXT = the user's last OKs, then BUILD ALL INTO THE GAME
Demo page: https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN (source docs/proposals/skill-fx/, build
`node docs/proposals/skill-fx/make.mjs <scratchpad>/soldia-skill-fx.html`, republish to the SAME url, omit capabilities).
User's notes: ArtifactData `list` collection `notes`, docs `look:<skillId>` = {verdict ok/change, text}.
WORKFLOW (user's rule): demo ONLY, one hero at a time; when EVERY hero is approved, build them all into the game in one go.
STATUS: approved = Knight, Rogue, Berserker, Cleric, Archer, Mage, Bard (all; user: 'it hits good'), bone_sacrifice. Waiting for the user's look: death_coil3
(round 2 hit; its note still says the round 1 CHANGE), Samurai (wind_cutter3, counter_stance), Alchemist (alch_barrage, alch_brew: real
flasks thrown one by one, spec `volley` {every, flyMs, order, kinds}; demo shows only the main hit number per flask). Songs = variant rows 'skill:variant' (spec `song`). Rotation spells are rows 'skill:SHORT' (`skillDef()` in demo.js). Spec tools added session 11: move `recoil`, `rain` (per-wave
jitter/shake/numbers), `text` (+ `self`), `hit.jitterPx/jitterMs/jitterAll/jitterStagger`, `squadShield`, `number2`/`number2At`, `charmed` (enemies turn
round (`flip`) and bump each other);
demo-only name colours NAME_COLORS (archer, mage, bard, samurai, alchemist), `numberColor` in heroes.js until combat.json gets them. TODO: when all are OK, build them into the game (see 'IN THE GAME ALREADY' below).
HOW TO ADD A HERO: recipes in docs/proposals/skill-fx/heroes.js (RECIPES, same format as src/systems/skillFx.js, +
CAST_MS_NEW) and a SPECS entry (now = today's game look; new = charge, recipe, move dash/leap/hop, hit shake/stop,
number/heal, ally/minions/squadTargets); a row in template.html's list + its hero prefix; check frames with
`check-frames.mjs` (contact sheet) and LOOK at it before publishing.
USER'S STYLE RULES (learned): calm, never interrupt the flow (no screen flash / speed lines over everything); REAL things,
never abstract geometric rings/squares/diamonds; skill name = CAPITALS floating over the hero (done in game); attack
skills want aggressive movement + a small shake; hits must be BRIGHT and BIG enough to read; beams short; enemies jitter
when hit hard. Hero colours: combat.json skillFx.name.heroColors.
IN THE GAME ALREADY: Knight + Rogue looks (Rogue's stronger enemy shake and Knight's 3x shield print are in the code but
the game page was not rebuilt after them). When building the rest: move recipes into skillFx.js, wire charge/dash/wave in
combat.json (+ new: leap slam/land point, tremble, ally/minion recipes), tests, build:page, republish the game.

## START HERE (session 10d): DEMO-ONLY mode, hero by hero (user: 'once all demo approved then we implement to the game')
Demo page https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN: Knight (in game), Rogue (in game; user wants MORE enemy
shake on Multistrike: combat.json skillFx.wave.multistrike targetShake* raised, game page not rebuilt yet), Berserker
(demo only). New heroes go in `docs/proposals/skill-fx/heroes.js` (RECIPES in the game's skillFx.js format + SPECS =
how the demo plays NOW vs NEW: charge, move dash/leap/hop, hit shake/stop, waves). demo.js `specLook()` plays them.
Notes round 1 (read with ArtifactData list `notes`): OK = challenge, multistrike, smoke_bomb, blood_feast; CHANGE done =
defense_bash (shield print 3x, also in src/systems/skillFx.js), brawl_leap round 2 (c.land fixed spot, more energy: slam leap,
streaks, more cracks/rubble/dust, knockback) -> waiting for a re-check. Cleric demo added (ally = the hurt Knight near the enemies, spec `ally`), Necromancer added (spec `minions` = 2 skeletons, `squadTargets`). Notes round 2: OK = defense_bash, brawl_leap, bone_sacrifice (+ round 1 OKs); death_coil3 CHANGE done (bright big skull burst hit); holy_nova / sanctuary not marked yet. Order left: Archer, Mage, Bard, Samurai, Alchemist. When ALL are approved: move the recipes
into src/systems/skillFx.js (+ CAST_MS, skillFx.json, combat.json charge/dash/wave), tremble = new (needs a small
jitter in the scene), then build + test + republish the game.

## START HERE (session 10c): Knight + Rogue skill looks IN THE GAME
Rogue done in the game (docs/systems/effects.md 'ROGUE 3-BEAT'), then (user: 'where's the demo?') added to the demo page https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN (it plays the GAME's rogue recipes; notes in db `notes` `look:multistrike` / `look:smoke_bomb`). ALWAYS demo page FIRST for the next heroes, then build; tools for the next heroes: `skillFx.charge`
(wind-up look), `skillFx.dash` (aggressive dash + knockback/shake), `skillFx.wave` (per-hit look of a channel),
skillFx.json (cast/impact recipe). NEXT heroes (ideas): Berserker red splatter, Cleric gold light, Necro green smoke,
Archer, Mage (element colour), Bard, Samurai, Alchemist. Also done this session: item gain popup = icon + 8px name that
follow the hero (rewards.md), tap sound = Organic press (sound.md).

## START HERE (session 10b): Knight look + name style B are IN THE GAME
Done (session 9): skill name B (capitals, fixed size, over the hero, colour per hero: combat.json skillFx.name), the
Knight's calm 3-beat look (docs/systems/effects.md 'KNIGHT 3-BEAT'). NEXT: the other heroes' looks, 2-3 per session,
each with a demo page first (copy docs/proposals/skill-fx: add the hero's recipes, NOW vs NEW scenes, OK/CHANGE).
Watch: in the game enemies stand ABOVE the heroes, so the name over a melee hero can cover the enemy he hits for ~1s.

## START HERE (session 10): SKILL EFFECTS DEMO waiting for the user's picks
Demo page (session 9): https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN (source `docs/proposals/skill-fx/`, see
docs/proposals/README.md). USER PICKED (session 9): name style B FLOATING NAME (no cut-in bar); the charge -> release -> impact sequence is good,
but impact was 'too super flashy, don't interrupt the flow' -> page v2 is the CALM version (no screen flash, no speed
lines, camera nudge 3%, hit-stop 80ms, small square ring + diamond r~16, 6 chips, floor mark fades in ~1s). Read any
later notes with ArtifactData `list` collection `notes` (`look:defense_bash`, `look:challenge` ok/change + text,
`general`). v3 (user: 'all cap the text', 'I don't understand the geometric effects'): name in CAPITALS; no abstract
squares/diamonds any more, every shape is a real thing: Bash = his shield's pixel print flashes on the enemy + chips +
dust as it skids back; Challenge = hop + dust, SHOUT sound waves, red '!', a blue shield pops up beside him (+30 DEF
text after the shout). NEXT: build name style B in
BattleScene.skillBurst (and drop the castStart name popText), then the Knight's 3-beat look in the game (recipes in
demo.js are in character pixels like skillFx.js: charge aura/particles, release flash/camera kick/speed lines/hit-stop,
impact square shockwaves/debris/floor mark), then 2-3 heroes per session with a showcase page each.

## START HERE (session 9): SKILL EFFECTS + SKILL NAME TEXT (user's answers are in)
User: skills 'still not visually powerful / eye catchy, not different enough from other visuals'; 'text messy and too stretchy'.
ANSWERS: the text = ONLY the SKILL NAMES (other popups are fine). Cut-in bar or floating name: user wants to SEE it first.
PLAN (agreed direction): 1) a small DEMO first (proposal page, like the puzzle/icon pages, review notes in db `notes`): the
Knight's two skills played on dummies with (A) a skill CUT-IN BAR (dark band slides across, skill icon from skillIcons.json +
name in the hero colour, no scaling) vs (B) a cleaner floating name (fixed pixel size, slide/fade, never scaled), AND the new
3-beat skill look on the Knight: CHARGE (aura + particles gather in the wind-up), RELEASE (colour flash, camera kick/zoom, speed
lines, longer hit-stop), IMPACT (2-3x bigger unique shape + a floor mark that lingers), hero colour/shape language (Knight
steel-blue square shockwaves; ideas: Berserker red splatter, Rogue cyan streaks, Cleric gold light columns, Necro green-purple
smoke). The Studio's shared effect stage (src/studio/fxStage.js) can drive the demo. 2) after the user picks: build the
name style in the game (BattleScene.skillBurst: today a 24px banner scaled 0.5->1 = the 'stretchy' look) and do the 3-beat
look hero by hero (2-3 per session), each with a showcase page for OK/CHANGE.
Code today: skill look = BattleScene.skillBurst() + playSkillFx() (src/systems/skillFx.js recipes, src/data/skillFx.json),
docs/systems/skills.md + effects.md.

## START HERE (session 8): SKILL ICONS proposal waiting for the user's notes
Screen review (session 7 list) is ALL DONE (steps 1-6, see below). User then asked for SKILL ICONS: a 16x16 pixel icon for
every hero skill (20) and passive (10) to replace the 2 letters on the fight buttons, and the skill book RECOLOURED per page
type (stat blue, Debuff purple, Heal green, Defense steel, Team teal, Tempo yellow, Risk red, Area orange, Self pink).
Review page: https://claude.ai/artifact/66p6zRjp6S78Gg9rAk6YSs (ArtifactData `list` collection `notes`; ids `icon:<skillId>`,
`icon:passive_<heroId>`, `book:<tag>`). Icons: `src/data/skillIcons.json`, drawn by `scripts/art/skill-icons.mjs` (pixel pen,
one recipe per icon: edit the recipe, re-run, rebuild the page with `node docs/proposals/skill-icons/make.mjs <out.html>`).
BUILT into the game (session 8, docs/systems/skills.md 'SKILL ICONS'): fight buttons, passive icon + tap tooltip, hero card,
book colours; the user's one note (Mage rotation border = next element) done. NEXT: ask the user what's next (ideas: hero balance
pass, drop odds, bosses rework).
USER'S NEXT ASK (session 8 end): skill effects 'still not visually powerful / eye catchy, skills not different enough' + 'text is
messy and too stretchy'. Proposed plan (waiting on 2 answers: which text exactly, and whether a skill CUT-IN BAR is wanted):
1 clean text: never scale pixel text (no 0.5->1 banner pop, no 1.5x damage-number pop; slide/fade, 8px grid sizes); skill name
  as a short cut-in band (icon + name, hero colour) instead of the floating banner. 2 every skill gets 3 beats in its hero's
  colour/shape language: CHARGE (aura + particles gather in the wind-up), RELEASE (colour flash, camera kick/zoom, speed lines,
  longer hit-stop), IMPACT (2-3x bigger unique shape + a floor mark that lingers). 3 a skill SHOWCASE review page (each skill
  looping on dummies, OK/CHANGE notes), 2-3 heroes per session; start with step 1 + the Knight as a sample.
Also new this session: TEST tools panel (gold 'TEST: tools' button), floorArt.js, room decorations (roomProps.json decor).

## START HERE (session 7): SCREEN REVIEW NOTES, working through them
The user marked the SCREEN REVIEW page https://claude.ai/artifact/UR98Jn7UBts1xrvEZw97qP (ArtifactData `list`,
collection `notes`; ids like `clip:reward-up`, `still:fight`, `sound:miss`). Page source + recorder:
`docs/proposals/screen-review/` (record.mjs, make.mjs; clips are NOT in git, re-record to republish).
Agreed order (user OK'd it): 1 reward layout, 2 quick dungeon fixes, 3 boss start, 4 defeat screen, 5 new art, 6 sounds.
DONE: step 1 (two-line "Floor N / cleared!" banner, big Give / Write-it-in button `BTN_H` 76, "Who gets it?" rows
show EVERY item icon on up to 3 lines then shrink, no "+N" (`drawIconGrid()`), book page icons x4 / x3, roomier
"Which skill?" rows). Step 2 (mimic room shows the treasure room's name + hint, elite name tag follows the elite,
puzzle tablet drawScale 8, squad slots 30px lower).
NEXT, still to do (user's words in quotes):
- 3 BOSS START: DONE (session 8): `bossRoar()` = roar sound, violent shake, white flash, action lines over the whole screen, huge ROAR!!; fight starts 2s after (combat.json `transition.bossIntro`).
- 4 DEFEAT: DONE (session 8): screen dims first, then SQUAD DEFEATED pops, then "The squad reached floor N, before <random line>" (names the enemy that landed the last blow; death events now carry `killer`), then a BACK button (no more auto-return). Data: src/data/defeat.json; `BattleScene.showDefeat()`.
- TEST TOOLS panel added (user asked): gold "TEST: tools" button = jump to any floor / pick its room / give any item / level up / heal (docs/systems/balance-tools.md).
- 5 ART: hero select door (DONE session 8: big entrance Door { big: true }) "very big door, like an entrance to a dungeon, very intimidating"; between floors (DONE session 8: stone arch + wooden door, black when open, rattle/swing/bounce/dust open animation) "the door
  opens should have better animation and the door open it should look black"; fight floor (DONE session 8: floorArt.js flagstones/dirt/grass/pillars, docs/systems/floors-rooms.md) "more natural looking floor,
  dirt and grass, an old dungeon, pillars on the wall"; fountain room (DONE session 8: decorateRoom, roomProps.json decor) "more decorations"; Skill Dealer room (DONE session 8) "shelves of
  book visuals, stack of books, a rug, other decorations; the merchant moves to the left just a bit (not to the edge)
  so the heroes go straight to the door without being blocked by anything".
- 6 SOUNDS: DONE session 8 (docs/systems/sound.md, waiting on the user's ears). (sound was ON HOLD; workflow in docs/systems/sound.md; sound sites blocked, GitHub CC0 packs worked):
  tap "more bubbly"; cardOpen "card slide"; rewardUp "card sliding" (the reward sheet transition too); rewardCard
  "card stacks"; miss "more fast whoosh"; shieldSoak "more glass break"; skillCast "more whoosh / magical cast, like the
  item proc sound"; flaskBreak "more glass break, this is not glass break". Ideas: skillCast = the itemProc file;
  glass = picked/hitIce "glass hit 02".
Browser checks: shot scripts in the scratchpad were throwaway; pattern = Playwright from scratchpad/pw, dev server run
from the scratchpad (see CLAUDE.md), `window.__game` + scene methods (e.g. `rw.showAssign()`, `sc.tapProp(...)`).

## START HERE (session 6): INTERFACE LOOK BUILT
User picked look D 'Classic RPG Window' + Press Start 2P; built on every screen (docs/systems/ui.md). NEXT: discuss
per-screen changes with the user: reward, battle, hero select, and THE PUZZLE (user was very excited about it).
PUZZLE: user wants the 1-8 slide puzzle GONE. Demo page with 6 playable ideas (Mimic Shuffle, Rune Lock, Light the
Braziers, Mirror Beam, Ice Slide, Picture Puzzle = swap pieces): https://claude.ai/artifact/HdFydkPMrAzb2W2um8mWrn.
DONE (session 6): user kept Mimic, Runes, Beam, Ice, Picture (not Braziers); all 5 built (docs/systems/floors-rooms.md).
Puzzles centred (user). NEXT: the user reviews every screen on the SCREEN REVIEW page
https://claude.ai/artifact/UR98Jn7UBts1xrvEZw97qP (84 items: layout, animations, sounds); read the notes with ArtifactData
`list` collection `notes` and work through the CHANGE ones, screen by screen.

## START HERE (session 6): INTERFACE STYLE
User: 'let's do interfaces', picked 'ONE LOOK FOR EVERYTHING' (a shared pixel-art UI style for all screens). Proposal page
https://claude.ai/artifact/PBDU3qq4XzyMV43ujcfUkC (source docs/proposals/ui-style/): looks A Torchlit Stone / B Old Parchment
/ C Arcane Night, fonts Pixelify Sans / Silkscreen / Jersey 10 / VT323 / Press Start 2P (all OFL: bundle the font file in
the game, no Google Fonts at runtime). Read the picks with ArtifactData `list` collection `picks`, then build it step by
step (shared UI kit first: colours + panel/button drawing in one module, then screen by screen). Today: squad + reward
use a smooth sans font with rounded cards, battle uses monospace, skill buttons show 2 letters (icons proposed).

## START HERE (session 6): HERO KITS v3, Alchemist + Bard + Archer + Mage + Knight + Berserker + Rogue + Samurai + Cleric + Necromancer done = ALL 10
DONE: Alchemist (Mad Bomber: poison-only flasks, thrown one by one, glass sound), Bard (Battle Hymn), Archer (Volley
Gunner, still LAST in review; user: 'leave her as is', will try her in game first), Mage (Elementalist), Knight (Iron Wall), Berserker (Brawler), Rogue (Combo Striker), Samurai (kept the wide Wind Cutter, user), Cleric (Holy Battle-Healer, 'Light' tone-down + fragile stats: mid-pack), Necromancer (Legion Master); details in docs/systems/heroes.md 'HERO KITS v3'.
NEXT: ask the user. Ideas: hero balance pass (Rogue now top ~31, Archer bottom ~23.5; overall mean floor fell
~29 -> ~27 after the Cleric nerfs), then the old agreed order: drop odds, bosses rework. CHECK `npm test` by its EXIT CODE (a test file
that crashes stops run-all without a FAIL line; that hid a broken test for 4 steps in session 6). A NEW skill id needs its cast effect in
src/data/skillFx.json (copy the old id's entry). Archer buff ideas if asked: volley every 3rd, volley arrows hit the target again
when alone (bosses), or give Steady Aim back.
New hero tests go in `scripts/tests/heroes-v3.test.mjs`; move that hero's old block out of heroes-v2.test.mjs.
Pattern: NEW skill ids for changed skills (e.g. `alch_barrage`) so the v1-fixture tests keep the old ones.
Check: `node scripts/tests/review.mjs 3 all` (~1 min) 'hero avg floor' line, before vs after.

## START HERE (session 5): build HERO KITS v3
NEXT JOB: build the new hero kits the user picked in `docs/hero-kits-v3.md` (all 10 decided, open questions
answered). One hero per step (kit + tests + review/dmgshare check + show the user), bottom four first:
Alchemist, Bard, Archer, Mage; 2-3 heroes per session. Old v2 hero tests (heroes-v2.test.mjs) get replaced.
Done in session 5: CLAUDE.md slimmed (notes in docs/systems/), round 5 sound picks applied, Moonlight +30%,
rare item buffs (docs/item-decisions.md 'Session 5'), dmgshare.mjs, item tests on a frozen fixture.

## START HERE (session 4): item looks + item damage buff
Latest branch: `ccr-a59eab7b-wefaf5` (everything pushed). Start a new session from it.

DONE (session 5, 2026-10-17): CLAUDE.md slimmed from ~93 KB to ~6 KB. The long per-feature notes moved
word for word into `docs/systems/*.md` (index in CLAUDE.md). Update those files, not CLAUDE.md, when a system changes.
Old note kept for history:
FIRST JOB NEXT SESSION (user: 'sessions are getting more expensive, need to solve that before continuing'):
CLAUDE.md is ~93 KB (~23k tokens) and is loaded into EVERY turn, so it is the main cost. Agreed direction (ask the
user before doing it): shrink CLAUDE.md to the essentials (about the user, rules, commands, preview urls, layout,
a 1-line pointer per system) and move the long per-feature notes into `docs/systems/*.md` (read only when that
system is worked on). Also: start fresh sessions per task instead of one long one.

Done in session 4 (after session 3 below):
- ITEM NOTES round 1 applied (the user's 12 notes on the item review page; see CLAUDE.md "ITEM NOTES round 1").
  Review page, Studio and game republished. The new-item-fx proposal page picks are NOT applied yet (its Flame
  Spirit / Soul Lantern / Ghastly Fire options are mostly replaced by the notes).
- EPIC + LEGENDARY DAMAGE BUFF (user: 'legendaries lack firepower', approved list, ~+40%): Flame Spirit 300 -> 500%,
  Moonlight hits 60 -> 85% (proc `hitMultiplier` in items.json), Excalibur tornado 0.6 -> 0.85, Grimoire 250 -> 350%,
  Frozen Thunderbolt 50 -> 70, Fire Heart nova 50 -> 70, Siege Cannon +80 -> +110% skills, Gambler's Dice crit dmg
  +50 -> +70, Bloodlust Mask +30 -> +42% attack speed; epics Static Crystal 300 -> 420%, Spirit Axe 35 -> 50%
  (`spiritAxeDamage` special), Spiked Aegis 80 -> 110, Thousand Cuts bleed 0.3 -> 0.42 + knives 60 -> 85, Shatter
  Hammer 60/10 -> 85/14, Magma Core 25 -> 35, Blood Chalice 20(+10) -> 28(+14), Exploiter 30 -> 42, Hunter's Sigil
  10 -> 14 (copies now counted from hero.items), Giantslayer 30 -> 42, Catalyst 15 -> 21, Ghastly 20 -> 28.
  Smart player 4/squad, same dice: mean 32.6 -> 32.9, median 30 -> 30, alive at 50: 9 -> 11%, Brood Mother win
  80 -> 87%, fights at floors 41-60 25-40% shorter. User: 'we can stick with this'.
- NOT buffed (no damage): defense/heal/minion/utility items. Commons and rares NOT looked at yet (user: 'start
  with epic and legendary'). Possible next: the same for rares/commons, and a per-item bench (itemruns.mjs).
- Then the old agreed order: hero balance round 2 (Alchemist, Archer, Bard, Mage at the bottom), drop odds,
  bosses rework.

## Session 3: enemies and difficulty
Status: steps 1-4 DONE (ELITES and MONSTER HOUSE, see CLAUDE.md). User: keep elites as they are; Monster House 'good for now' (fodder mix 2/1.4/0.25, legendary 4%). Step 5 BATCH 1 done (Sapper, Shaman, Shieldbearer, Golem, Hound; see CLAUDE.md). BATCH 2 done too (Worm, Acolyte, Blink Imp, Banshee, Sentinel): the enemy plan (steps 1-5) is COMPLETE. Next (agreed order): hero balance round 2 (Alchemist, Archer, Bard, Mage at the bottom), drop odds, bosses rework.

### Branch, preview, tools
- Latest branch: `ccr-a59eab7b-wefaf5` (session 3, elites; all pushed). A new session gets its own branch name from the
  system prompt: start it from `origin/ccr-a59eab7b-wefaf5` (it has everything), never from the old
  `claude/phase-h-tuning` (behind). CLAUDE.md's git line just says "the branch the session names".
- Game preview: https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr (build:page + republish after each step).
- Session 3 late: user lowered meleeVsFlyingMissPercent 40 -> 15 (fights felt draggy). Bot check: fight length barely changed (it was not the main drag in the bot); floors 25-45: only-flying-left 5% of fight time, ONE enemy left 24%; tanky last enemies Orc Brute / Shieldbearer (~5.5s alone), Beetle (4.3s), Frost Wisp most often last (3.1s).
- ITEM REVIEW page (user: review the new items' look, a note box per item): https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef (same url as the old icon page). Notes = ArtifactData `list` collection `notes`. Builder: docs/proposals/item-review/make-item-review.mjs.
- NEW ITEM EFFECTS proposal (user asked): https://claude.ai/artifact/FHrVb3J4nFuJjm1oYqyyqU, picks in db collection `picks` (see docs/proposals/README.md). Item review cards now also PLAY each item's fight effects (shared effect stage src/studio/fxStage.js; what each item shows: docs/proposals/item-review/item-fx-show.json).
- Monster House demo: https://claude.ai/artifact/4vMvwYLs9sUHr5KcxZ75aH (`npm run build:house-demo`, copy house-demo-page.html to the scratchpad as monster-house-demo.html, republish).
- Enemy proposal page (sprites + picks): https://claude.ai/artifact/AkX6DWTeCsYzU6oXb3QWFS
  (source `docs/proposals/enemy-proposal.src.html`, built by `node docs/proposals/make-enemy-page.mjs <src> <out>`).
- Difficulty check: `node scripts/tests/curve.mjs 3 smart` (~40s, all cores). Last result: median 34, mean 37,
  p90 59; walls at 16-20 (Grukk) and 36-40 (Brood Mother); a few runs still go 100-400.
- Browser checks: run vite from the SCRATCHPAD dir (it writes vite.log; the repo has a tracked vite.log, do not
  dirty it), dev-only `?floor=N` (start on floor N) and `?room=<kind>`; playwright script pattern in the
  scratchpad `crowd.mjs` (Squad > start Battle > wait for mode 'fighting' > screenshot).

### What the user decided (all of it)
- 2-10 enemies per floor, more deeper; FODDER that scale way lower; a random but DELICATE floor mix; difficulty
  must scale properly but endless runs stay possible.
- ELITES from FLOOR 10, rare at first (about 1 fight in 20 at 10, 1 in 3 by 40, ~60% at 60, 80% at 100+;
  a 2nd elite in a fight: 15% from 60, 35% at 100+; never on boss floors or in rooms).
- MONSTER HOUSE after floor 60: 5% chance per floor (about 1 in 20, sometimes 2 close together), never a boss floor
  or the one before; huge banner "IT'S A MONSTER HOUSE!", 11-15 enemies ALL AT ONCE; prize = an epic reward pool
  with a small legendary chance.
- Enemy page picks: ALL 14 new enemies KEEP; all 5 elemental powers KEEP; traits KEEP Vampiric, Shielded, Thorny,
  Splitting, Regenerating, Unstoppable, Explosive; DROP Hasted and Berserk. Elite rule + elite reward had no pick
  = build them as written on the page.

### Done
1. FLOOR DIRECTOR (CLAUDE.md "FLOOR DIRECTOR"): threat budget per floor, tiers fodder 0.4 / normal 1 / strong 2,
   shapes swarm/squad/heavy/mixed, swing, maxCount up to 10, enemy rows (`formation.js`), fodder scaling
   (combat.json `enemyTiers`), `bigFightEase` removed. Tests `director.test.mjs`.
2. NEW FODDER: Imp Swarmling 13+, Mushling 22+, Bone Rat 25+, Shade Wisp 35+ (`scripts/art/add-enemies.mjs <ids>`:
   sprite from `docs/proposals/enemy-designs.mjs`, rules in its RULES table, adds the roster entry).

3. ELITES (built, session 3): user picked normal + strong enemies only. Everything else as written on the page
   (see CLAUDE.md ELITES). Smart player 3/squad: with elites median 29, mean 31.8, p90 50, max 135; same code with
   elites off median 34, mean 37.1, p90 59, max 400. So elites cost ~5 floors and stop the 100-400 snowball runs
   (0% reach 100, was 2%). Brood Mother win rate 78% (was 87%). NOT tuned yet: ask the user if that is the wanted
   feel (knobs: director.elites chance points, combat.json elites multipliers / element chances).

4. MONSTER HOUSE (built, session 3; user after the demo: legendary 10% -> 4%, fodder weights 2/1.4/0.25 -> 1/1.6/0.4; with that only 38% of 74 real squads at floor 61 survive one (was ~90%), user to judge in the demo): as written in the user's plan (see CLAUDE.md MONSTER HOUSE). The 5% rolls
   on fight floors only (rooms are decided first). Smart player 3/squad: median 29, mean 31.7 (same as elites only);
   the Monster House killed 7 of the ~18 runs that got past floor 60 (3rd top killer). Not tuned.

### Step 3 ELITES spec (as approved, built)
- Which enemies can be elite is NOT decided: suggest normal + strong only (never bosses, boss helpers, objects;
  fodder probably not). Ask the user.
- Stats x2 health, x1.35 attack, +10 defense and resist; drawn 1 pixel size bigger (drawScale +1), a glow in its
  element colour, a small gold crown over its health bar; name like "Burning Vampiric Bandit"; x3 XP; after a
  fight with an elite ONE of the 3 reward cards goes up a rarity.
- ELEMENT (one): Burning = hits Burn, resists fire, weak ice; Frozen = Chill, resists ice, weak fire; Storm =
  Shock + every 4th hit jumps to a 2nd hero, resists electric, weak ice; Cursed = Curse + heals 10% of damage,
  resists dark, weak holy; Toxic = Poison + poison cloud on death, resists dark, weak fire. Its basic attack takes
  the element's damage type (poison = dark).
- TRAIT (one): Vampiric (heals 20% of damage dealt), Shielded (shield 30% max health, regrows after 6s unhit),
  Thorny (reflects 20% melee), Splitting (dies into 2 small non-elite copies at 25% health), Regenerating (2%/s),
  Unstoppable (control statuses half as long), Explosive (death burst of its element on nearby heroes).
- Suggested build: odds + picks in dungeons.json `director.elites`; the director marks ids (e.g. returns
  `{id, elite:{element, trait}}` or a parallel `ids.elites` list) so `spawnEnemies` can apply `makeElite()`;
  reuse existing pieces: onHit status specs, onDeath bursts (Puffshroom), shields (`shield` status), thorns,
  lifesteal, `statusDurationScale`, regen. Tests + smartbot (it must handle split spawns) + curve check.
- Then step 4 MONSTER HOUSE, step 5 the 10 new enemies (rules on the proposal page; some need new code:
  Shaman heal, Shieldbearer ally shield, Worm burrow, Acolyte raise, Golem enrage, Blink Imp teleport, Hound
  howl, Banshee silence wind-up, Sentinel adaptive resist; Sapper bomb on death).
- Later (agreed order): hero balance round 2 (Alchemist, Archer, Bard, Mage at the bottom), drop odds, bosses
  rework. Sound is ON HOLD (see below).

## How we work with this user (phase H)
- Item by item, 4 ideas each via the question tool; the user picks, often writes their own twist. Ask before design changes.
- User rule for stacking: every extra copy adds a real chunk, no ceiling that wastes copies.
- The user said "write code after we sorted all items": decide first, then build in one go, then test.
- After every change: `npm test`, a full-run check, commit, push, `npm run build:page`, republish.

## Done in the last session
- ALL 72 old items reviewed one by one and rebuilt (stacking rework). Shared engine pieces: `perExtra`, `chancePerExtra`
  (one roll whose chance grows), `falloffRatio` used to creep towards a limit, `stackEach` debuffs, `damagePerExtraPercent`,
  `jumpsPerExtra`, upkeep once per minion item. Round 2 fixed the weak defensive items (Shield Totem no recharge, Aid Kit =
  Triage, Martyr's Shield, Bandage Roll = bandage toss, Second Wind 80% below 20%), Siege Cannon +80% skill damage.
- 10 proposal items built (items 73-82) and 5 of the USER'S OWN items (Flame Spirit, Spirit Axe, Heart of the Beast,
  Moonlight Twinblade, Ghastly Fire). Phoenix Feather: 1s invulnerable + heal to 70%. Soul Lantern: legendary, once per
  run (`oncePerRun`, rewards `offered` Set), no limit. Now 87 items: 23 common, 26 rare, 23 epic, 15 legendary.
- New check tools:
  - `node scripts/tests/itemruns.mjs [runsPerSquad] [ids] [copies]`: full runs with the SAME dice, the front hero holds
    0/1/3/8 copies of an item; mean floor reached. Use it for any item change (defensive items too). Caveat: the front
    hero is always melee in its 4 squads and the bot only taps boss objects.
  - `node scripts/tests/nominions.mjs [runsPerSquad] [squads]`: every squad, runs with vs without summoning items.
    Result: summoning items add ~+1.6 floors, matter most for the Necromancer and the Brood Mother (86% vs 53% wins).
- `scripts/art/new-item-icons.mjs` draws the new item icons (rough; the user may polish them in the Studio).

## Open right now
1. Moonlight Twinblade is weak for a legendary (+1.5 / +2.0 floors). Proposed: 3 hits of 150% each. Waiting for the user.
2. Watch list: Aid Kit (Triage) is very strong for a common (+15 floors at 8 kits); Soul Lantern and Heart of the Beast
   are strong. A normal run in the bot reaches about floor 27-30.
3. docs/item-list.md is the OLD master list (72 items, old numbers); item-decisions.md is the current truth.

## Next (agreed order)
1. Hero balance: run `node scripts/tests/review.mjs 4 all` (~10 min), show strongest/weakest heroes and squads, then fix
   weak heroes with 4 ideas each.
2. Enemy growth / difficulty curve (how deep a normal run should go).
3. Drop odds (rarities, skill books, potion) with 87 items.
4. Bosses rework (user: "later"); Morthul can stall weak squads forever (enrage timer suggested, not decided).

## Session 2 (hero balance, round 1)
- Moonlight Twinblade 18% per copy (user: higher chance). Same-dice runs x12: 1 copy +0, 3 copies +8.5 floors.
- Review before (4 runs/squad): cleric 34.2, berserker 28.4, knight 27.5, rogue 27.2, samurai 24.9, mage 23.0,
  bard 22.7, necromancer 22.2, archer 21.8, alchemist 20.1 (mean floor 25.2).
- User picks: Alchemist = better Mystery Brew (3 flasks, heals go to the most hurt); Archer = easier Steady Aim
  (1.5s, pierce on every shot); Necromancer = faster raising only (5-6s, cap 5, 2 at start); Cleric left alone.
- Review after: cleric 36.2, rogue 32.2, berserker 31.0, knight 30.9, samurai 26.5, necromancer 25.3, mage 25.2,
  bard 24.3, archer 24.2, alchemist 23.0 (mean 27.9). The weak three rose but stay at the bottom.

## Session 2: special rooms (user's idea, built)
- From floor 4 about 1 floor in 4 is a room instead of a fight: Treasure (1-2 chests), Mimic (own room, fight, rare/epic
  prize), Rest Fountain (heal 50% + regen for the next 3 fights), Skill Dealer (1 of 5 pages), Puzzle (3x3 slide puzzle,
  no fail, Give up = nothing). Details in CLAUDE.md "SPECIAL ROOMS". User picked: random and counts as a floor; Mimic as
  its own room; puzzle 3x3 no fail; dealer free.
- Open: the balance bots don't play rooms yet (runs in the game are now a bit easier than the bot says: ~1 floor in 4
  has no fight and gives a reward). Room weights / chance not tuned. Prop art is rough (Studio can't edit props yet).

## Session 2 (later): UI, items, sounds
- Reward "Who gets it?" = hero rows (stat items show 'DEF 12 → 24', nothing else); all 87 item texts rewritten
  short + 'Per stack' line. Rooms: chests smaller and vanish, dealer steps aside, fountain at the side, puzzle easy.
- Fire Arrows = a real burning arrow; noPop (no icon pop / proc sound) for Fire Arrows, Quiver, Metronome and the
  8 debuff procs.
- SOUND = ON HOLD (user: KIV). Board round 5 has ~180 CC0 sounds from GitHub (add-packs.py). DONE session 5: Melee re-picked and round 5 picks applied. Was: the user must
  re-pick Melee hit (its saved pick 'T' came from the letter bug), then 'apply the sound picks'. Item pop sound is
  still the Fast magic spell (same as Holy hit).
- Next (agreed order): hero balance round 2 (Alchemist/Archer/Bard/Mage still bottom), enemy difficulty curve,
  drop odds, bosses. The balance bots still don't play special rooms.

## Session 2: difficulty curve (smart player)
- New tools: scripts/tests/smartbot.mjs (smart drafting player) + curve.mjs (all cores). Runs go to floor 400.
- Today (smart, 5/squad): median floor 31, mean 36; almost no deaths before 15, wall at 16-20 (Grukk), steady
  losses 21-40, squads past ~50 snowball.
- Tested: enemies +30% hp / +45% atk per 3 floors (instead of +35 / +52.5) = median 38 (user's target ~40), BUT
  strong squads never die (fights at floor 300 last 3.6s). User: DON'T change growth yet; instead add NEW ENEMIES
  and maybe ELITE enemies to keep deep floors interesting. Endless runs should stay possible.
- Enemy proposal page (10 new enemies + elites): https://claude.ai/artifact/AkX6DWTeCsYzU6oXb3QWFS (picks in START HERE).
- USER'S PLAN (after the page): 2-10 enemies per floor (more deeper), FODDER enemies that scale way lower, a
  random floor mix (true roguelike, but delicate), elites from floor 10 (rare at first), MONSTER HOUSE after
  floor 60 (5% per floor = about 1 in 20; "IT'S A MONSTER HOUSE!", 11-15 enemies ALL AT ONCE, prize = epic pool +
  small legendary chance). Fodder: Slime/Bat/Rat become fodder AND new fodder enemies.
- Build order: 1 floor director (DONE: budget, tiers, shapes, rows; see CLAUDE.md FLOOR DIRECTOR),
  2 new fodder enemies (DONE: Imp Swarmling, Mushling, Bone Rat, Shade Wisp), 3 elites (element + 1 random trait), 4 Monster House, 5 the 10 new enemies (after picks).
- User's picks on the enemy page: ALL 14 enemies KEEP (4 fodder + 10), all 5 elemental powers KEEP, traits KEEP
  Vampiric, Shielded, Thorny, Splitting, Regenerating, Unstoppable, Explosive; DROP Hasted and Berserk. Odds table
  kept, but elites start at FLOOR 10 (user's earlier answer). Elite rule/reward: no pick = build as written.

## Session 14, 2026-10-19)
- SOUND DONE (parallel session on claude/screen-review-notes-zk4cfb, merged in): sound board round 6/7 (a row per hero
  skill, page 2 = all sounds, the user's 40 PIXABAY sounds, credits docs/credits-sounds.md) and the picks APPLIED: every
  skill plays its own `skill_<id>` sound (Mystery Brew not picked yet). Details: docs/systems/sound.md 'ROUND 6' .. 'APPLIED'.
- NEXT (user): SOUND. Read docs/systems/sound.md first. Open sound work: the new skill looks (HERO LOOKS v2) have no
  sounds of their own; older cue notes in sound.md. GETTING FILES: this cloud session could reach ONLY its own GitHub repo
  (itch.io, kenney.nl, opengameart, other GitHub repos all blocked/refused), so ask the user to UPLOAD CC0 packs (as with
  Kenney before); ffmpeg trims/converts. Show/let the user hear picks on the existing review page before building in.
- DONE this session: bug hunt (bots 480 runs + browser auto-player with glitch detectors: no crashes); fixes: Grukk float
  (hop only at own walking pace), bosses swing from their own edge (retuned Brood Mother 6 atk, Frost Warden 10, Grukk 7),
  Morthul max 2 comebacks (fights could never end), bosscheck tool revives protected heroes, tremble offset, golden-book
  banner wrap, pop-up word pile, bars on screen at walls, skill names stack, reward sheet fade, elite shield before slide-in.
  ART, ONE PIXEL SIZE (3) everywhere (docs/systems/floors-rooms.md): floor + wall one stone style ("option B, no highlight"),
  pixel doors (doorArt.js) and torches (torchArt.js, on the pillars), room props redrawn (scripts/art/room-props-v2.py),
  pixel puddles/glows, heroes darken in doorways, squad bench fades at the edges.
- PARKED: HERO REDRAW proposal (pictures were sent in chat): chunky heroic body, 3/4 view facing the target, BIG weapons;
  open question to the user: keep 3 parts or go to 6 (head, body, back leg, front leg, weapon+hand, off-hand).


## Old docs/HANDOFF.md (the first hand-off notes, moved here in session 51; its rules are OUT OF DATE, CLAUDE.md wins)

# Hand-off notes (read after CLAUDE.md)

Start of a new session: read `CLAUDE.md` (all decided rules), then this file, then `docs/big-update-plan.md` (the plan and the BUILD ORDER) and `docs/item-list.md` (72 items). `docs/game-design-recap.md` is the original design. Art-direction proposals (not game code) live in `docs/proposals/` (see its README).

## The user
Total beginner, fully vibe coding. Explain simply, small steps, ask before big decisions (CLAUDE.md "About the user").
Wants: **the preview page republished after EVERY change** (for now), short replies, one step at a time.
They review by LOOKING at pages, so always check things in the browser (Playwright screenshots) before publishing, and tell them what to look for.
For ART / EFFECTS ideas they want a PROPOSAL PAGE first ("show me before I commit anything"), then they decide, then it goes into the game.

## Pages
- Game preview: https://claude.ai/artifact/XFmqyv3GvFfw5731nv6eqr (publish `dist-page.html` copied to the scratchpad as `dungeon-of-soldia.html`, SAME url).
- Character Studio: https://claude.ai/artifact/1azV1LBUimRkeavNpQBgc7 (publish `studio-page.html` as `soldia-studio.html`, SAME url, keeps the `db` capability).
- Proposal pages (sprites, item icons, hit effects): see `docs/proposals/README.md`.
- Publishing gotcha: if the Artifact tool refuses ("you hadn't viewed the live version"), the live page is usually just an older build of the same thing. Check it (build the previous commit in a `git worktree`, compare line hashes; only the skeleton's first/last line should differ), Read a few lines of the saved copy, then publish again unchanged.

## Branch
Work branch: `claude/phase-h-tuning`. PR https://github.com/Ponderman-dev/Dungeon-of-Soldia/pull/1 (big update) and PR #2 (this branch's first commit) were MERGED into `claude/dungeon-soldia-scaffold-4utyba`; this branch was restarted from there and holds everything since. Commit + push after every step (`git push -u origin claude/phase-h-tuning`; never force push). Do not open PRs unless asked. Commit messages end with the attribution lines the session gives you.

## WHERE WE ARE
Big update (phases A-G) is done; Phase H: H1 balance bot done, H2 tuning PAUSED on purpose (do not tune numbers until the user play-tests or asks).
Done this session (all in CLAUDE.md too):
1. HERO SPRITES: all 10 heroes are pixel art, exactly 3 parts (head, body, weapon), 23-24 px tall.
2. ENEMIES: 12 new enemies (15 total), simple pixel sprites, random roster unlocked by floor depth from floor 4, enemy `onHit` statuses and `onDeath` bursts (Puffshroom poison cloud). Runs got a bit harder (bot medians ~15-25), not tuned.
3. ITEM ICONS: 16x16 icon per item (`src/data/itemIcons.json`) in a rarity frame on the reward card.
4. STUDIO: sections Units / Items / Effects; item icons editable; unsaved drafts no longer hide new game sprites (old drafts set aside under `soldia-studio-designs-draft-old` in the user's browser; they may hold unsaved Knight edits, offer to restore if asked).
5. HIT EFFECTS PROPOSAL (not in the game yet): https://claude.ai/artifact/6N97in7zepDMZcMgbJJrYF . Sections: Hits, Statuses, Item procs, Hero skills (the FULL set, 72, all re-aligned on body anchors, new Freeze = the sprite turns to ice + crystals), "Simplified (suggestion)" and "Stress test" (5 enemies x 5 debuffs: full vs simplified pips vs tap panel). The user has NOT chosen full vs simplified yet.

## DONE IN THE EFFECTS SESSION (all in CLAUDE.md with file names)
- Status ICONS (5x5 + outline, rows of 3 over the health bar, stack number beside the icon) and EVERY status playing its own looping effect on the body (systems/statusFx.js).
- HITS: own shot + impact per damage type, crit layer, miss side-step, block, shield soak / break, heal motes, enemy death squash + smoke (systems/hitFx.js).
- ITEM EFFECTS: the item's icon pops over the holder (instead of the text label) + its own effect for the special items, Excalibur tornado (fixed: it spawned in the screen corner; now on its enemy, bigger) (systems/itemFx.js, data/itemFx.json).
- SKILL EFFECTS: every hero skill its own cast effect + pixel projectiles (systems/skillFx.js, data/skillFx.json).
- HERO HUD: no name/perk text under the skills; "Lv3" left of the health bar; items as small framed icons UNDER the skill squares.
- MINION SPRITES: all 8 minions are pixel sprites (proposal https://claude.ai/artifact/2BpJkQAsqqxBjnKcEibJpL, source docs/proposals/minion-designs.mjs), also in the Studio.
- STUDIO EFFECTS TAB: live preview of all 76 effects with the game's own code, per effect speed + colour swaps, saved to db `effects`, applied into src/data/effects.json by scripts/apply-designs.mjs, read by the game through systems/fxTune.js.
- RECHECK: all 70 givable items ran in a real fight with procs forced, no errors.
- Proposal pages: effects https://claude.ai/artifact/6N97in7zepDMZcMgbJJrYF (now has the status icon section), minions above, see docs/proposals/README.md.

## DONE IN THE UI SESSION (after the effects session)
- Reward screen LIVE (no auto-pick; the DebugScene only has 'TEST: restart run'), then restyled: a sheet that slides up, big centered cards that fit their text, Back button, owned item icons on hero cards.
- Squad select rebuilt from the user's sketch (entrance room, bench of heroes, details card, slots, Begin Descent), then simplified twice on request (see CLAUDE.md).
- Doors: plain purple door that swings open with a soft lavender glow; heroes fade out in the doorway (`Door.js`).
- Crowd pushing gentler (`crowd.test.mjs`). Bugs fixed: last Second Wind Flask made health NaN (heroes became unkillable, this inflated old balance numbers: bot medians are now ~15-30), reward preview lost state bonuses (fake red loss), less popup text, item icon pops clamped on screen.
- PROPOSAL page (bosses, hero kits, sounds): https://claude.ai/artifact/C7SHzkoUvkxRdV2ryMV8L2 , waiting for the user's choices.

## NEXT (options offered to the user; ask which one, one step at a time)
- DONE: the real reward screen (auto-pick removed, Back button, owned item icons on the hero cards).
- DONE since the proposal: 8 bosses (floors 20-160, `src/systems/bosses.js`, tests `bosses.test.mjs`), hero kits v2, Organic menu sounds. NEXT: skill books v3 once the user answers the proposal page (stat pages + universal modifier pages, see docs/proposals/README.md), fight sounds when kenney.nl is allowed or packs are uploaded, enemy skills, H2 tuning (bosses past floor 40 are untested for balance: the bot rarely gets there).
- If the user saved effects or designs in the Studio: "apply the studio designs" (read BOTH db collections `designs` and `effects`).

## Testing tips (learned this session)
- To drive the game from Playwright, build with a temporary `window.__game = new Phaser.Game(...)` in src/main.js (sed it in, `npm run build`, then `git checkout src/main.js`; NEVER commit it; `npm run build:page` must not contain `__game`).
- `npx vite preview --port 4173` in the background; stop it with `ps aux | grep "[v]ite preview" | awk '{print $2}' | xargs -r kill` (never `pkill -f`/`pgrep -f` with that text in the same command: it kills its own shell).
- Never `scene.events.off('preupdate')` in a test page (it kills the scene clock). Screenshots right after a clock step can show the previous frame: to inspect an effect, pin its progress (set `start` = now - ms*q before each step).
- Publishing the game/studio: if the Artifact tool refuses ("not viewed"), build the previous commit in a `git worktree`, compare line hashes with the saved live copy (only the first/last skeleton lines should differ), Read a few lines of the saved file, publish again.

## How the fight works (so you do not break it)
- BattleState (no Phaser) is the rules; BattleScene draws events. Positions live in BattleState (`place()`, `move()`); the scene only draws (`followPositions()`). Do not fake movement in the scene.
- Statuses in `statuses.json` (+ `statusDefs`). Enemy traits `onHit` / `onDeath` in enemies.json. Floors: `enemiesForFloor()` / roster in dungeons.json (`validateDungeon` accepts numeric floor entries).
- A hero's stats come from `refreshStats()`; call it after anything that changes them.

## Tests and checks
- `npm test` runs every `scripts/tests/*.test.mjs` (40 files, all must pass before every commit).
- `node scripts/tests/balance.mjs 20 all` = whole-run bot (slow, run in the background).
- Browser: to reach the game from Playwright, build with a temporary `window.__game = new Phaser.Game(...)` in src/main.js (sed, build, `git checkout src/main.js`; never commit it). Never call `scene.events.off('preupdate')` in a test page (it kills the scene clock). `npm run build`, `npx vite preview --port 4173 &` (never pkill it in the same command), Playwright from a scratch folder with `npm i playwright-core` (Chromium at /opt/pw-browsers/chromium-1194/chrome-linux/chrome). The game opens on the squad screen: START is at (202, 740) (390x844 viewport), the TEST restart-run button at (300, 20), "Unlock every hero" at (195, 806). The Studio Line-up mode (`button[data-mode="lineup"]`, canvas `#lineup`) shows every character/icon at once.

## Gotchas learned
- Never pass the `apply` function in items.js straight to `forEach` (index becomes the multiplier).
- Python replace scripts: assert the old text exists and re-run tests after every edit; avoid nested quotes in one-line Python (write a .py file).
- Effects/art: aim at anchors computed from the sprite (body without weapon), never hand-picked offsets.
- Studio: saved designs (db `designs`) override the game look; the db was empty at hand-off.

## Archived from the handoff at the session 63 handoff
### START HERE (session 62): ENEMY DESIGN in STYLE C (art redraw goes on; heroes are PICKED, not in the game yet)
- BRANCH: `main` has EVERYTHING (session 61 pushed to main). Start the next branch from `main`. `npm test` passes.
  A PARALLEL session did item work on main meanwhile (version 0.2.3: Whistle, Spiked Aegis, Flag, Magma Core; see git log). src/data is UNTOUCHED by the art work: all art so far is proposal files.
- THE 10 HEROES ARE PICKED (user, session 61). Truth = `docs/proposals/art-redraw/cohesion-parts.json` (game part
  format; built by `cohesion.py` from `final.py` + tweaks). Pictures: `cohesion.png` (sheet), `in-game.png` (4 real
  battle screens). Each hero's taste notes are comments in `final.py`. Knight has a `shield` part, rogue an `offhand`.
- NEXT (user: 'handoff for enemy design now'): design the ENEMIES in style C: 46 in enemies.json (incl. 9 bosses and
  objects like war_drum / egg_sac / phylactery), then 9 minions (minions.json). Ask first: which enemy / group to
  start with, and whether enemies stay the SAME creatures (slime stays a slime) or get new designs like the heroes did.
- HOW IT WORKED FOR HEROES (do the same): ONE character at a time; a sheet of ~8 options that differ in KIND (not
  costumes of one idea, not near-copies), sent with SendUserFile; user picks / mixes ('b', '4 but ...'); 1-2 variation
  rounds; save; next. At the end one COHESION pass + an IN-GAME mock. Short replies, no question tool needed.
- TOOLS (all in `docs/proposals/art-redraw/`, python + PIL): `pilot.py` (palette `PAL`, `styled('C', rows)` = adds the
  coloured outline, `part`, `render`, `floor`), `heroes.py` `hero(head, body, wpn, grip_px, hand)`, `knights2.py`
  `recolour(parts, {letter: hex})` + `sheet(out, {name: (note, parts)}, title, json_name)` (4 per row + phone-size
  strip). Rows in one part must be the same width. Enemies have other part sets: read enemies.json parts first.
- IN-GAME MOCK (worked first try): copy index.html / package.json / src / public to the scratchpad, symlink
  node_modules, merge the new parts over heroes.json parts (`old.update(new)`: keeps idle / anims), vite on its own
  port, Playwright: `__game.scene.start('Battle')` with `?floor=N`, screenshot after ~2.6 s. Extra parts drew fine.
- USER TASTE (session 61): no cross emblems; flat colour, 'chainmail is unnecessary detail'; a held thing must read
  apart from the body (own part, own outline, other colour); every weapon shows a FIST on the handle; heroes must not
  share a main colour; hard dark shadow edges are liked (softer necromage rejected); all faces = eyes 2 px tall, black.
- STILL TO DO after the designs: APPLY to the game (replace part x/y/w/h/anchor/art, keep idle / anims; check EVERY
  animation clip in the Studio; hero `height`; update docs/systems/art.md, which settles its outline KIV). Old enemies
  look thin next to the new heroes until they are redrawn. Style B 'moody crawler' is KIV (ask before using).



# Archived from handoff-phase-h.md at the session 64 handoff

## Session 63 handoff: MINION DESIGN in STYLE C (enemies + bosses are PICKED, nothing is in the game yet)
- BRANCH: `main` has EVERYTHING. Start the next branch from `main`. src/data is UNTOUCHED by the art work: all art
  so far is proposal files in `docs/proposals/art-redraw/` (python + PIL; `X.py` writes `X.png` + `X-parts.json`).
- PICKED SO FAR: 10 HEROES = `cohesion-parts.json` (`cohesion.py`). REGULAR ENEMIES = `enemies1..5*.py` (the `b` / `c`
  files are later rounds of the same batch: the newest file of a batch wins). 9 BOSSES = `bosses-final.py` ->
  `bosses-final.png` + `bosses-final-parts.json` (it names the function that builds each boss; Frost Warden has his
  3 shield plates; Vesh / Rask come out small: even out with `drawScale` when applying).
- NEXT (user: 'handoff for minion'): the 9 MINIONS in `src/data/minions.json`: skeleton, gargoyle, rat, wisp, imp,
  mimic, spirit_knight (Ice Spirit Knight), phoenix, shield_totem. Read their parts + sizes first (they are small).
  Then: one COHESION pass (heroes + enemies + bosses + minions together) + an IN-GAME mock, then APPLY to the game.
- THE METHOD THE USER WANTS (bosses took many rejected rounds to learn): draw PIXEL BY PIXEL = a hand-written text
  grid, one palette letter per pixel, usually the LEFT half mirrored. NEVER build a design from simple shapes
  (ellipses / rects / polys): 'u keep doing multiple simple shapes instead of properly redesigning it'. Helpers:
  `twins.rows_of(text)`, `twins.mirror(text)`, `twins.finish(g)` (strips own edge pixels, adds the coloured outline,
  returns `dict(body=...)`); one-sided things (weapon, tail) = a small grid laid over after mirroring.
  Sheets: `bosses1.big_sheet(out, S, title, json_name, Z, per, CW, RH)` (S = {name: (note, parts)}; shows a hero).
- HOW A ROUND GOES: one creature at a time; a sheet of 3-4 options sent with SendUserFile; the user answers with a
  letter + one fix; 1-3 fix rounds; 'good, next'. Commit + push every round. Short replies.
- USER TASTE (bosses, session 62): 'different designs' = genuinely different DRAWINGS of the same creature, not
  gimmick concepts ('trying to be more than a dragon') and not added details. No black outlines (outline = darker
  shade of the own colour). No cross / plus shapes (a lone pixel + outline becomes a plus). Not cute, not wacky.
  Nothing between the legs that reads as a 'peepee'. A mask must not read as lips. SHADING must be CLEAN: one solid
  shadow block on the far side of each mass + one light edge; dots / ticks / lone dashes = 'messy'. Few accessories.
- IN-GAME MOCK (worked for heroes): copy index.html / package.json / src / public to the scratchpad, symlink
  node_modules, merge the new parts over the JSON parts (`old.update(new)`: keeps idle / anims), vite on its own
  port, Playwright: `__game.scene.start('Battle')` with `?floor=N`, screenshot after ~2.6 s.
- STILL TO DO after the designs: APPLY (replace part x/y/w/h/anchor/art, keep idle / anims; check EVERY animation
  clip in the Studio; `height` / `drawScale`; update docs/systems/art.md, which settles its outline KIV).
  Style B 'moody crawler' is KIV (ask before using).



# Archived from handoff-phase-h.md at the session 65 handoff

## Session 64 handoff: COHESION SHEET (heroes + enemies + bosses + minions are ALL PICKED, nothing is in the game yet)
- BRANCH: `main` has EVERYTHING. Start the next branch from `main`. src/data is UNTOUCHED by the art work: all art
  so far is proposal files in `docs/proposals/art-redraw/` (python + PIL; `X.py` writes `X.png` + `X-parts.json`).
- THE PICKS (each file = parts in the GAME format, keyed by id / name):
  10 HEROES = `cohesion-parts.json` (`cohesion.py`). REGULAR ENEMIES = `enemies1..5*.py` (the `b` / `c` files are
  later rounds of the same batch: the newest file of a batch wins). 9 BOSSES = `bosses-final-parts.json`
  (`bosses-final.py`; Vesh / Rask come out small: even out with `drawScale` when applying).
  9 MINIONS = `minions-final-parts.json` (`minions-final.py`, keys = the ids in `src/data/minions.json`):
  skeleton C, gargoyle C1, rat B, wisp D (ghost flame), imp C, mimic A, spirit_knight E (horned, NO eyes),
  phoenix J2, shield_totem C3 (ribbons).
- NEXT (user: 'handoff for cohesion sheet'): ONE COHESION SHEET with heroes + enemies + bosses + minions side by
  side at GAME SIZE (same zoom, on the floor tiles), to check they match: sizes, outline colours, palette, shading.
  List what looks off and ask; fix per the user's answer. Then an IN-GAME mock, then APPLY to the game.
- OPEN POINTS to raise on the cohesion sheet: wisp pick was said as 'A' on a sheet with D / E / F (D assumed);
  the knight's reshading got no comment; rat's tail / ear is a strong salmon-red (enemy rat is softer); minion
  skeleton vs enemy skeletonArcher (same grey outline, green eyes mark the friendly one); imp red vs blink imp pink.
- PARTS TO SPLIT ON APPLY: the game needs phoenix `body` + `wingL` (done), mimic `body` + `head` (done), skeleton /
  imp / spirit_knight `weapon` (done). Minions are bigger than before: set `height` (spirit_knight is hero height).
- THE METHOD THE USER WANTS: draw PIXEL BY PIXEL = a hand-written text grid, one palette letter per pixel, usually
  the LEFT half mirrored. NEVER build a design from simple shapes (ellipses / rects / polys). Helpers:
  `twins.rows_of(text)`, `twins.mirror(text)`, `twins.finish(g)`; one-sided things (weapon, tail, head in profile)
  = a small grid laid over after mirroring. Sheets: `bosses1.big_sheet(out, S, title, json_name, Z, per, CW, RH)`.
- HOW A ROUND GOES: one creature at a time; a sheet of 3-4 options sent with SendUserFile; the user answers with a
  letter + one fix; 1-3 fix rounds; 'good, next'. Commit + push every round. Short replies.
- USER TASTE: 'different designs' = genuinely different DRAWINGS of the same creature, not gimmick concepts and not
  added details. No black outlines (outline = darker shade of the own colour; white ice = teal edge, see
  `minions7b.py` EDGE swap). No cross / plus shapes. Not cute, not wacky. Nothing between the legs. A mask must not
  read as lips. SHADING CLEAN: one solid shadow block on the far side of each mass + one light edge. Few accessories.
  LEARNED IN SESSION 64 (minions): when 3 rounds miss, LOOK AT THE CURRENT IN-GAME SPRITE and redraw THAT (phoenix:
  'looks like a flying snail' / 'a totem or a small bird, see how the current phoenix is'); plain blobs are rejected
  (wisp round 1); the spirit knight must be hero-sized, on legs, with NO eyes (a dark empty visor).
- IN-GAME MOCK (worked for heroes): copy index.html / package.json / src / public to the scratchpad, symlink
  node_modules, merge the new parts over the JSON parts (`old.update(new)`: keeps idle / anims), vite on its own
  port, Playwright: `__game.scene.start('Battle')` with `?floor=N`, screenshot after ~2.6 s.
- STILL TO DO after the cohesion pass: APPLY (replace part x/y/w/h/anchor/art, keep idle / anims; check EVERY
  animation clip in the Studio; `height` / `drawScale`; update docs/systems/art.md, which settles its outline KIV).
  Style B 'moody crawler' is KIV (ask before using).


## Archived at the session 66 handoff: the session 65 START HERE (apply the new art + animation)
### START HERE (session 65): APPLY THE NEW ART + ANIMATION (all designs + cohesion are SETTLED, nothing is in the game yet)
- BRANCH: `main` has EVERYTHING. Start the next branch from `main`. src/data is UNTOUCHED by the art work: all art
  is proposal files in `docs/proposals/art-redraw/` (python + PIL; `X.py` writes `X.png` + `X-parts.json`).
- THE FINAL ART (parts in the GAME format, keyed by id / name):
  10 HEROES = `cohesion-parts.json`. 37 REGULAR ENEMIES = `enemies-shaded-parts.json` (`enemies-shading.py`: the
  picked enemies + the minions' shading, shapes unchanged; per-enemy clean-up in its `OPT`). 9 BOSSES =
  `bosses-final-parts.json` (keys are NAMES: map in `mock-apply.py` `BOSS`). 9 MINIONS = `minions-final-parts.json`
  (skeleton = the enemy RISEN SKELETON design, user: 'one design only, use the enemy design').
  Everything side by side: `cohesion-all.png` (`cohesion-all.py`). In the game: `in-game-all-*.png` (user: 'looks okay').
- NEXT (user: 'handoff for animation'): APPLY the art to the game and make every ANIMATION work with the new parts.
  ASK FIRST how they want to go (all at once or group by group; what 'animation' should cover: only fixing the
  existing clips, or new / better ones). Small steps: heroes, then minions, enemies, bosses; show each in the game.
- HOW TO APPLY: `mock-apply.py <repo> <game dir>` already does the merge (old part `.update(new)`: keeps idle / anims;
  drops old parts the new art lacks (acolyte `weapon`); sets `height`; removes Brood Mother's `drawScale`). It was
  only run on a scratch copy. New parts with no idle / anims yet: knight `shield`, rogue `offhand`, minion skeleton
  `head`. Then check EVERY clip in the Studio (weapon grips / anchors moved), `height` / `drawScale` (spirit_knight is
  hero height, ice_knight keeps 3.45?), effect anchors, update docs/systems/art.md (settles its outline KIV), tests.
- FROST WARDEN (user saw it in the mock: 'two armor overlapping'): the game draws his 3 plates itself (`bossFx.js`
  `platesFx`, old plate art) over the new body that has the plates painted in. Apply body = `frost5.warden()` (bare)
  and put the new SHOULDER / CHEST drawings from `frost5.py` into `bossFx.js` (they must still break off).
- SETTLED ON THE COHESION SHEET (session 65): Vesh / Rask sizes are OK as they are. Minions keep their picks; the
  ENEMIES took the minions' shading (not the other way, and no shape changes). NOT ANSWERED (raise only if it comes
  up): minion imp vs enemy fire imp are both red; friendly and enemy skeleton are now identical (only the bar colour
  differs); wisp pick 'A' was taken as D; knight reshading; spider flat vs Brood Mother shaded.
- IN-GAME MOCK RECIPE: copy index.html / package.json / src / public to the scratchpad, symlink node_modules
  (`npm install` first), run `mock-apply.py`, vite on its own port, Playwright: set registry `squadIds` + `testJump`
  ({floor, room: null, heroes: [{level, items, pages: [[], []]}]}), stop scenes, `scene.start('Battle')`,
  `?lineup=a,b,c` for chosen enemies. Minion items: rat_cage, wisp_lantern, fire_imp_brazier, mimic_chest,
  gargoyle_idol, spirit_knight_banner, phoenix_hatchling, shield_totem. Stills catch hit flashes: take a burst.
- DRAWING RULES if anything is redrawn: PIXEL BY PIXEL text grids (`twins.rows_of / mirror / finish`), never simple
  shapes; no black outlines; no cross shapes; not cute; SHADING CLEAN (one shadow block on the far side + one light
  edge). Full taste notes: archive, 'session 64 handoff'. Style B 'moody crawler' is KIV (ask before using).

# Archived at the session 69 handoff

## SESSION 68 (was START HERE): next was the UI upgrade
- BRANCH: `main` has EVERYTHING (session 68 brought it up; the user's audio branch
  `claude/project-thread-wppol7` is merged in). Start the next branch from `main`. Version 0.2.4.
- NEXT (user: 'handoff to UI upgrade'; first they said 'hero tweak', then changed their mind): the user did not say
  WHAT to upgrade. ASK FIRST: which screens (fight HUD, reward sheet, camp, squad, menu pages, game over...) and what
  kind (new look, layout, readability, more motion)? READ `docs/systems/ui.md` (the DUSK look, `entities/uiKit.js`,
  `onPress`) and `docs/transition-plan.md` first. A 'look and pick' round REUSES the Skill Effects page
  (`docs/proposals/skill-fx`), no new page. Do ONE screen as a trial before the rest; screenshots for look changes.
- KEEP THE SPEED (session 68 lessons, ui.md 'Session 68' x2): no masks / filters (a Phaser 4 mask = full-screen
  passes every frame: cover with `backdropStrip` or a cropped picture instead); texts are costly to MAKE (build a
  page's texts once, change them with setText, never per frame); a picture a page needs goes in `entities/warmUp.js`;
  numbers that change a lot = bitmap text (`entities/popFont.js`).
- DONE SESSION 68 (cleanup / speed / bug hunt; details in `docs/systems/ui.md` 'Session 68' x2 and `art.md` TINTS):
  FIGHT SPEED (body tints = a colour layer, not baked pictures; pop numbers = bitmap font `entities/popFont.js`;
  status stack numbers shared; small text uploads once), MENU SPEED (a new Text is drawn once; squad grid mask only
  when it scrolls; camp + squad room pictures made at loading, `entities/campLayers.js`), store / itch builds without
  DebugScene + testPanel + package.json, `build:release` uses `--base ./`, dead code out, pop-up words made consistent
  (Miss! / Immune! / Resist! / Revived! / Shatter!; 'Rise!' and 'Resists fire!' kept on purpose), audio 3.5 -> 2.1 MB
  (the user's mono 32k music + itemProc without its cover picture), built proposal pages out of git.
- GAME PAGE republished (session 68, same as main at 77ef719; 0.2.4 only changes the version number).
  ITCH ZIP 0.2.4 given to the user (tested from disk: title -> camp -> squad -> floor 1 cleared, no errors).
- OPEN / NOT DONE: speed was measured in a headless browser under 4x CPU slowdown, NOT on the user's phone: ask how
  it feels. Left: the reward sheet's build frame and the 'Who gets it?' build (40-85 ms at 4x, nothing moving); if
  the user still feels it, build those pages early during the win moment (ASK first, bigger change). Frames where
  new fighters appear (makeView). `infoWindow.js` (Settings help) still uses a mask. Each new Text still makes and
  deletes two 1x1 textures inside Phaser (left alone: engine internals).
- KEPT ON PURPOSE in the clutter pass: `docs/proposals/art-redraw` (LIVE art source), the small unreferenced helper
  scripts in `scripts/dev`, `scripts/tests` (stacking / nominions / tune-enemies) and `scripts/art/flow-trace`.



## START HERE (session 69 done): NEXT = BUILD THE NEW UI IN THE REAL GAME, CAMP FIRST
- BRANCH: `main` has EVERYTHING (session 69 brought it up). Start the next branch from `main`. Version 0.2.4.
- SESSION 69 = UI UPGRADE, DESIGN ONLY: six pages were designed as HTML mock-ups with the user, page by page. NOTHING
  is in the real game yet (no `src/` change this session; only `docs/`).
- READ FIRST: `docs/systems/ui.md`, the section **'UI UPGRADE: THE FINAL SPEC'** at the very end (rules, every page,
  colours). The long bullet list above it is only the history; do not read it unless a detail is missing.
  Mock-up sources (exact sizes / colours): `docs/proposals/skill-fx/make-ui-*.py` + `ui-*.css`:
  camp + squad `make-ui-flat.py` (take A), fight `make-ui-fight3.py`, reward `make-ui-reward.py`, menus
  `make-ui-menus.py` (look 2), pause + defeat `make-ui-pause.py`. Rebuild one: `python3 <script> <shots dir> <out>`
  (needs the scratchpad screenshots, which are GONE in a new session: retake them only if a mock-up must change).
- NEXT: build page by page, ONE PAGE PER FRESH SESSION, camp first (`src/scenes/BaseScene.js` `drawUi`), then squad,
  fight HUD, reward, menu pages, pause / defeat. Colours and sizes go in `src/config.js` / JSON, drawing through
  `entities/uiKit.js`. Small steps, screenshot each, `npm test`, show the user (game page) at the end of each page.
- THE USER'S RULES (all learned the hard way this session; breaking one costs a round):
  (1) buttons are FLAT: never a darker band / lip under a button (the user calls it 'the shadow');
  (2) gold only on what is SELECTED or the one main choice, never as the frame colour; no red except the two big
  start buttons (EXPEDITION, BEGIN DESCENT), GIVE UP and SQUAD DEFEATED;
  (3) the fight HUD must recede: no extra frames, trays, dividers, empty slots, no extra tap animation;
  (4) a panel comes in BEFORE what sits on it; never join buttons with a line;
  (5) when a small part is being tuned, show ONLY that part (no full screen to scroll);
  (6) when a note on a small detail can mean two things, ASK ONCE with the parts named or a zoomed picture before
  changing anything (five wasted rounds on one skill button this session).
- NOT DESIGNED YET (ask before building them): run summary after CONTINUE (GameOver scene), title page, special
  rooms, boss HUD, status chips, Glossary / Leaders / Shop / Profile (these four follow menu look 2).
- KEEP THE SPEED (session 68): no masks / filters; build a page's texts once and change them with setText; a picture
  a page needs goes in `entities/warmUp.js`; numbers that change a lot = bitmap text (`entities/popFont.js`).
- The Skill Effects preview page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN) now holds the last mock-up
  (camp + squad redrawn); its db collections `uiCamp`, `uiSquad`, `uiFight`, `uiReward`, `uiMenus`, `uiPause`,
  `uiFlat` hold the user's picks (all already written into ui.md).
- STILL OPEN FROM SESSION 68: speed was never checked on the user's phone (ask how it feels); the reward sheet build
  frame and 'Who gets it?' build are the slowest moments left; `infoWindow.js` still uses a mask.
