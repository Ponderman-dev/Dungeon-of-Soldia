# Handoff (phase H). Short on purpose: only the current state. Old sessions: `docs/handoff-archive.md` (search it).

## START HERE (session 77 done): NEXT = NEW ENEMY ART (batch 3) + the last pixel-size cleanup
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

## STILL OPEN (session 76): SPECIAL ROOMS (user: "hand off for special room")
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

## STILL OPEN (session 66): CONTINUE ANIMATION: REGULAR ENEMIES (apply the new art + new animations)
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

## PREVIOUS, STILL OPEN (session 60): ITEM / HEALING TUNING (continue), game page NOT republished yet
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

## How we work with this user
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
