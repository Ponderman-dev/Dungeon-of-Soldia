# Handoff (phase H). Short on purpose: only the current state. Old sessions: `docs/handoff-archive.md` (search it).

## START HERE (session 70 done): NEXT = REMAKE THE SKILL ICONS AND THE ITEM ICONS (one art style)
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
