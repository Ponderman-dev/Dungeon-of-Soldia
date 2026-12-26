# Title page + Base (camp hub) — BUILT (session 21)

User's sketch + picks (2026-10-21). Flow: Title -> walk into the dungeon -> one hero walks in -> Base -> 'To dungeon' -> Squad.

## 0. LOADING + INTRO (TitleScene.intro, session 58)
- Boot loads the font, then starts 'Title' with `{ intro: true }`. The camera starts `intro.rise` px up in the night sky
  (extra sky + dim stars above the title's sky); a gold LOADING bar shows there while
  `entities/warmUp.js` makes every pixel picture once (heroes + shop looks, enemies, minions, room props, skill / item /
  status icons, hero + profile banners, all 24 battle floors, the font's letters; `stepMs` of work per frame), then
  draws each once hidden behind the sky (the graphics card gets it). Then the bar fades, the camera glides down
  (`glideMs`), THEN the logo drops in line by line (user: 'finish the glide, then the logo'), then TAP TO START / gear /
  best floor / version fade in; taps wait till then. Numbers: title.json `intro`.
- Why: pictures were made the first time a page / floor needed them = stutters (user, itch build on the phone).
  4x slow CPU: loading ~3 s, glide smooth (worst frame 33 ms). Delete save restarts Title WITHOUT the intro.
- NOT preloaded: elite looks and status recolours (frozen etc., made per fight), page text, music/sounds (in the file).
- Loading-screen LOOK options for the review page: still to do (user asked for options).

## 1. Title page (TitleScene; Boot starts 'Title') — BUILT
- User's pick F (after rejecting a far 'pointy pines + castle' view and 3 other designs: user wants a THICK forest seen
  FROM ABOVE, round tree tops, not uniform/pointy; the tower far away; logo not at the top; Slay the Spire feel).
- Code: `scenes/TitleScene.js`, `systems/titleArt.js` (skyLayer, twinkleSpots, moonLayers, cloudLayer, canopyLayer),
  `data/title.json`, test `title-art.test.mjs`. Canopy = rows of domed tree tops (round shading, drop shadows, hazier
  far away), mountains + mist on the horizon, a lone tower on the left.
- LOGO v5 (2026-12-13, REJECTED by the user 'looks awful', NOT in the game; v4 is back): traced from the user's Google Flow picture (`docs/art-refs/logo-flow.webp`) by
  `scripts/art/flow-trace/` (gold found by colour, 1 art px = 8 source px, carved bevel shading, stone backing drawn
  around the letters). 181x100 art px = 366 screen px. Everything below = the older hand-built versions (kept as tools).
- LOGO (2026-12-07, after the user's sketch and many rounds of notes). SHAPES: `scripts/art/logo-design.py`
  (serif chiselled letters, big S drop cap with spikes, short o with OF on top, DUNGEON from just right of the S).
  FINISH: `scripts/art/logo-finish.py`, made with the Pixel Art Studio method (github.com/Gamezxz/pixel-art-studio, MIT;
  user: the generated looks were 'too AI'): v2 (user: smaller + simpler shine): design at about 3/4 size
  (138x58 art px = 280 screen px), each face just two flat tones (light top half, mid bottom half) + bright top line +
  shade bottom line, hue-shifted ramps, night-purple outline, 3D side 3 px (deep shadow inside enclosed gaps), 2
  hand-placed glints. Colour versions = `STYLES` in logo-finish.py. v3 (user picked idea I of the ideas round, `make-logo-ideas.py`):
  lowercase o l d i a after the capital S (bowls built like the o; d / a end flush with DUNGEON), DUNGEON on a red cloth
  banner (full logo width, notched both ends: hanging tails were lopsided) = style `A+` (+ `banner_ramp`;
  red rejected, OUT of the game for now). v4: two-storey a; DUNGEON on a strict grid (3 px strokes, 4 px counters, no serifs) (in the game: `logo-finish.py shapes.npz out A+`, needs the npz `lid` letter ids). Rows -> `data/logo.json`, colours -> title.json `logo.colors.map`; `titleArt.logoLayer` adds the outer
  outline. 2 screen px per px. Style review page (12 looks, rejected as 'too AI'): `docs/proposals/skill-fx/make-logo-review.py`.
- Tap anywhere: UI fades, camera pans + zooms to the tower, fades out, starts 'Base' with { walkIn: true }.
- Settings (gear, top left) and the camp's NPCs/profile use `comingSoonWindow()` (entities/uiKit.js).
- Old plan notes for the title (kept for history):
- Night scene, far view from outside: night sky, full moon, clouds drifting slowly, stars twinkling softly,
  forest all around, the dungeon entrance small in the middle. Pixel art made in code (layers), user tweaks.
- Logo up in the sky near the moon. (Now the user's drawn logo, see LOGO above.)
- Blinking 'Tap to start' (sketch: a 'Press start' button near the bottom), best floor reached (progress.js),
  settings button (empty, sound on hold), tiny version number.

## 2. Transition into the dungeon
- Tap -> move toward the dungeon entrance and fade into the camp (calm, no flash). BUILT (zoom to the tower).
- A RANDOM UNLOCKED hero walks up from the bottom to the middle of the camp (existing Character parts + walk). BUILT
  (camp.json `hero`: from, waitMs, fadeMs; NPCs and TO DUNGEON wait until it arrives).

## 3. Base = campfire camp (BaseScene) — LOOK BUILT (step 1)
- User: same look as the dungeon (a cave was 'too different'), NO wall/gate (the open top is the exit), no log seats.
- Built: `scenes/BaseScene.js`, `systems/campArt.js`, `data/camp.json`, test `camp-art.test.mjs`. The battle floors'
  flagstones with the wall cut off (`openFloor`: drawn with a wall, wall rows removed); a dark layer with solid rings of
  firelight (`darkLayer`, light.ambient); campfire (stone ring + logs, procedural flame frames, pulsing glow, sparks);
  props as pixel rows (tents, crates, barrels, sack, bedroll, woodpile), tinted by the light; `exit.path` = the walk
  round the RIGHT of the fire, between the tents, off the top (`walkOut()`). Placeholder: knight by the fire, tap
  anywhere = walk out (until step 2/3). Not wired into Boot yet.
- STEP 2 BUILT: 4 NPCs (camp.json `npcs`, Character parts: Old Scholar = Glossary, Captain = Heroes, Herald =
  Leaderboard, Merchant = Shop), names in small black windows OVER their heads (ui.tagUp), placed slightly
  staggered and away from the hero (user: 'not natural' as a grid). Tap = 'Coming soon' window (tap to close).
  Profile button top right (same window). TO DUNGEON = big black window at the top, the most visible thing (user),
  arrows bobbing both sides; tap = walkOut(), then both cameras slide (Squad comes from above, ui.slideMs).
  Floor tidier than battle floors (room.floor overrides: no dirt patches, less grass). Props: tents + one small
  stack each side. User: 'we'll get back to this later' (more polish possible).
- Campfire in the middle (the hero stands by it), tents and crates, the open top with an arrow
  and 'To dungeon'. Tap it: the hero walks up and out through the top tunnel, then the screen SLIDES UP
  into the Squad (hero selection) screen.
- 4 NPCs (2 left, 2 right), tap = window 'Coming soon': Glossary, Heroes, Leaderboard, Shop (merchant).
- Top right: player profile button (achievements, records, stats, items later) -> 'Coming soon'.
- After a run ends: back to the SQUAD screen as today (not the Base).
- All numbers (positions, colours, speeds) in a JSON file; scenes only draw.

## Build order (show screenshots before each goes into the game)
1. Camp (Base) visual DONE  2. Base NPCs + 'coming soon' windows + profile + 'To dungeon' DONE  3. Hero walk-in DONE
4. Title night scene DONE  5. Title -> camp transition + Boot wiring DONE.
Next ideas: real screens behind the NPCs, settings.

## 4. HUB REWORK (2026-10-21, user's sketch: 'more of a mobile game menu') — BUILT
- No more walk-in from the bottom: from the title the camp just fades in (`hero.fadeMs`; Title starts Base with `fromTitle`).
- Middle: the campfire (fire.y 372, light moved with it) with 3 random unlocked heroes (`hero.spots`) that idly wander
  (`wander()`: a random spot within `radiusPx` of home, `speed` px/s, then face the fire, pause `pauseMs`).
- Top left: Settings gear (`uiKit.drawGear`, shared with the title). Top right: profile = name box ('Adventurer') + round
  portrait (`uiKit.pixelDisc`), tap = 'Coming soon'.
- TO EXPEDITION (`ui.expedition`): session 55 (user): the buttons leave while the 3 camp heroes walk straight up off the top (one after another), then (camp.json `slideAfterMs` after they set off, not waiting for them) the screen slides up into the squad screen, where the squad walks in from the left and right sides, then its buttons come in. '< CAMP' = the same reversed (squad walks off the sides, slide, camp heroes walk down from the top to their spots while the buttons come in (not waiting), wandering resumes). Numbers: `camp.json toSquad`; code: `BaseScene.heroesWalk`, `SquadScene.squadWalk`.
- Bottom row: 4 square buttons (`ui.menu.buttons`: Glossary, Heroes, Leaders, Shop) with 12x12 pixel icons
  (book, helmet, trophy, coin bag), each 'Coming soon'. The NPCs are no longer drawn (`npcs` kept for later screens);
  `exit` removed. Props moved clear of the buttons.
- TO EXPEDITION text is 'normal' size (`camp.json ui.expedition.size`, was 'big'; user 2026-10-22: room between box and text). '< CAMP' on the squad screen slides back down to the hub.
- 2026-10-22 (user): TO EXPEDITION arrows are real arrows (`ui.expedition.arrow` {head, stemW, stemH} in `cell` px; the old 3-row one read as '+'), inset 36. Everything keeps 24px from the screen sides (user: 'buttons hug the sides'): expedition w 342, menu `side` 24 / `gap` 6 / h 100, settings x 24, profile right 24.
- MENU IN/OUT (user 2026-10-22): TO EXPEDITION, BEGIN DESCENT (all squad-screen buttons leave together) and '< CAMP' first move the screen's buttons out (top ones up, bottom ones down, fading; `uiKit.uiShift`, `camp.json ui.uiShiftMs` 160), then slide (slideMs), then the new screen's buttons come in. Base `uiParts` / Squad `uiParts` = what drawUi adds (split top/bottom by draw order; Send back buttons only fade). Scene data `fromCamp` / `fromSquad` = start hidden, no taps (`leaving`; Squad `shifting` keeps BEGIN / Send back drawn while they fade).

## 4b. HUB v2 (session 42, user: 'everything, more like a hub' -> 'mobile game menu', 'neater and more concise') — BUILT
- Tried in a scratch copy: A mobile menu, B dungeon entrance (gate + NPC stations), then neater A1 (no side buttons) / A2
  (icon column), headers H1 / H2. User picked A1 + H1 + a GOLD BORDER on EXPEDITION.
- Header = ONE gold panel (camp.json `ui.header`): portrait + name + BEST FLOOR n (tap = Profile) | gear (tap = Settings).
  The portrait = the PROFILE hero's head in the skin it wears; a Seeker owner's turning token beside it (user, 2026-12-25; the gems were removed).
- EXPEDITION (`ui.expedition`): gold window + crimson button inset `frame` px, crossed swords (`swords` rows), sub line
  'NEXT BOSS: FLOOR n' (`dungeon.js nextBossFloor`: first boss floor past the best floor; `subDone` after the last).
- Tab bar (`ui.tabs`): gold line + dark band, 4 raised buttons HEROES / GLOSSARY / LEADERS / SHOP (icon 4x + label).
- Fire moved to y 420, one tent behind it, barrel + crate; heroes `spots` round it. No red '!' dots (nothing new to flag yet).
- RICHER CAMP (user: 'camp visual need upgrade' -> 'richer camp'): new props (rows made with a small drawing script, then
  stored in camp.json): banner (crimson, gold sun), lantern on a post (`lit` = no firelight tint, `glow` = its own soft
  flickering light; now the brazier), weapon rack + round shield, cooking pot on a tripod, a sleeping dog by the fire, a bedroll, sack.
  User: 'too uniform' -> 4 arrangements tried, picked V4 (tent + banner left, weapons right, pot by the fire, lantern
  with barrel + crate bottom left), NO dark outline on props (`propOutline` false -> propLayer noOutline).
  Then new looks picked from 3-up sheets: tent = simple canvas LEAN-TO (user: 'something simpler'), lamp = stone
  BRAZIER (prop `brazier`, fire bowl, warm glow), bedroll = simple green ROLL with one strap.
- PROPS IN THE FLOOR'S STYLE (user: 'dimmer, follow the floor' -> not a plain dim/colour mix -> 'same art style'):
  camp.json `propLook`: props drawn UNDER the floor's dark layer (same light as the floor) and `style` = muted colours
  (sat 0.55), darker (bright 0.82), a seeded per-pixel speckle (noise 7) and a darker outer edge (edge 14), like the
  stones (`campArt.propLayer` style). The brazier flame (`bright` palette indices) keeps its colours. `mix` (lean toward
  the stone colour) was tried and turned down: 0. Then the user removed the tent from the camp (the `tent` prop is kept
  in camp.json, just not placed).

## 5. MENU SCREENS (session 35, mock-ups only, nothing built) — `docs/proposals/menu/*.png`
- GLOSSARY — BUILT (session 37): `GlossaryScene` (camp GLOSSARY button, camp.json `scene`), data `glossary.json`
  (basics pages: session 53 BASICS = a DROP-DOWN list, 8 titles per page, tap = opens its picture + text, one open at a
  time; pictures = GAME ART ONLY, still (user picks), `scenes/glossary/basicVisuals.js` methods visual_<name> named
  by basics[i].visual, sprites / items / timings in layout.basics.visuals; ALL 16 have one (session 53). They ANIMATE
  (user: 'animate these'): short loops (vLoop / vLater / vTween, kept in this.vMotion and stopped by newPage ->
  visualStop), in the fight's own look (damage numbers skillFx.attackColor, crits / LEVEL UP UI.fightGold, weak '!' /
  resist '…', 'Miss', reaction words + colours from events.js). Texts were shortened (user: 'remove unnecessary words').
  Test: glossary.test.mjs (every basic has its picture, only real heroes / enemies / items).
  ROUND 2 (user: 'not what it looks like in game'): every picture now uses the FIGHT'S OWN pieces: hit effects =
  systems/hitFx.js recipes (projectileFx / impactFx / critFx / dodgeFx / blockFx / soakFx / deathPuffFx) painted in
  character pixels by vFxPaint (shots at shotScale 4 = bigger than in the fight, user); health bars like makeView (green /
  red, light-blue shield line, 'Lv' label); item procs = the framed icon popping over the HERO (iconPop); statuses = the
  icon over the ENEMY's bar; drag = orders.js arrow (red onto an enemy + red ring, white onto the floor + white ring,
  orange order rings); tap = the red ring burst; LEVEL UP = 8px peach two lines over the bar. CRIT AND DODGE shows 4
  fights (crit, dodge 'Miss', block 'Blocked!', shield 'Shield -12'). REACTIONS removed (user: Mage-only, not a basic).
  Holy removed from DAMAGE TYPES (user: 'we don't have holy damage'; NOTE: the Cleric's smite / holy_nova still have
  damageType holy in skills.json, and some enemies are weak to holy: ask the user before changing those). Grave pixels shared: `entities/grave.js`. One line per status + tab bad/good/control, shortNames, hiddenEnemies, layout). Chapters with found
  counts: BASICS (2 pages), STATUSES (tabs, coloured tag or '???'), ENEMIES (12 per page + card: floor-1 stats, hits
  with, weak/resists, times beaten), BOSSES (shadows + floor until beaten), ITEMS (36 per page + card; the card shows the picked item BIG in a box on its right, layout itemGrid.bigIcon, and grows to fit long text, user session 53), HEROES (opens
  HeroesScene with from 'Glossary', '< BACK'). Memory: `systems/glossary.js` (noteEvents in BattleScene.showEvents:
  deaths = beaten, status apply = learned; mergeSeen at every floor clear and in onLoss: floor enemies = met, held
  items = found) -> progress.seen. Test: glossary.test.mjs.
- GLOSSARY = a book: chapters Basics, Statuses, Enemies, Bosses, Items, Heroes (no small grey lines, user), gold found
  counts; entries fill in as you meet them (??? / dark shadow until then). Enemies = sprite grid + tap for a stat card.
  Heroes chapter = hero list + a page (stats, attack/support skill, perk, passive). Not picked yet in detail.
- HEROES — BUILT (session 37): `HeroesScene` (camp HEROES button: camp.json menu button `scene`, opened over the
  camp like Settings), data `heroPage.json` (lore drafts, shortNames, lookName, layout). LIST (2 columns,
  locked = shadow + short goal + bar; tap = full goal) -> HERO PAGE C (YOUR PIXEL ART box, hero 6x on the floor, name
  window + role, look 'CLASSIC' + 1 dot, no arrows: one look each until skins exist; HP/ATK/DEF/RES strip) -> LORE
  (story + summary + first tip) / STATS (RECORDS = progress.stats.heroRecords from recordRun heroStats; KIT = stats,
  attack, support, perk, passive). Lore lines are DRAFTS for the user to review.
- HEROES button (user: lore, unlock progress, hero records, skins). First try (tabs Lore/Stats/Looks) replaced by the
  user's sketch: PICKED VARIATION C (`hero-page-variations.png`, right): one big card = the user's own pixel art on top
  (Studio), the hero big on a real dungeon floor (`floorArtPixels`) with name + role over it, swipe / arrows = looks
  (skins), look name window + dots; a small HP/ATK/DEF/RES strip; LORE and STATS buttons. Locked heroes: shadow +
  their real unlock goal and a progress bar (unlocks.json). Skins, lore and per-hero records are NEW systems.
- LEADERS IS GONE (user, 2026-12-26): the camp button is QUESTS now, see `quests.md`. What follows is history.
- LEADERS — BUILT, LOOK ONLY (session 37): `LeadersScene` (camp LEADERS button, camp.json `scene`), data `leaders.json`
  (SAMPLE players for week / all time, stand-in `youRank`, layout). WEEK timer counts down to Monday 00:00 (phone time),
  ALL TIME = crown + HALL OF FAME; podium = stone blocks on the floor crop, first hero of each top-3 squad + name tag;
  rows 4-6; dim note 'Sample board. Online ranks come later.'; YOU row = saved name, best floor, last squad. Tap a
  player (podium or row) = their run (floor, squad on the floor, bosses / kills / time / ended by, items). Real ranks
  need a server (later).
- LEADERS button: PICKED A = PODIUM (`leaderboard-variations.png`, left): WEEK / ALL TIME tabs; top 3 stand on a stone
  podium (gold / silver / bronze numbers) on the dungeon floor, each shown by their first hero; then rows (rank, name,
  3-hero squad, best floor); your own row pinned at the bottom in gold. ALL player names the same small 8px (user).
  Tap a player (D) = their run: squad on the floor, floor reached, bosses / kills / time / ended by, item icons.
  Needs an online server (later); look only for now.
- SPACING (user, 2026-10-29: 'better border margin and white space', applied to every menu mock): back button 96x44 at
  (24,16), title at y 76, 12-16px gaps between boxes, 16px inside every box. Leaders: timer bar under the WEEK/ALL TIME
  tabs (hourglass + 'ENDS IN 3D 14:22:05', week resets Monday); ALL TIME shows a crown + 'HALL OF FAME' there
  (`leaderboard-week-alltime.png`). Glossary + Heroes redone the same way (`glossary-heroes-spaced.png`).
- SHOP — BUILT, LOOK ONLY (session 37): `ShopScene` (camp SHOP button), data `shop.json`. Gem balance + '+' top right
  (progress.gems, 0: no payments yet), tabs DEALS (merchant npc + bubble, timer to midnight, 3 daily deals from the date
  with -33/-40/-20%) / LOOKS (3-col grid) / GEMS (4 packs, Coming soon). Tap a look = try-on (big on the floor, arrows =
  other looks, BUY: enough gems -> progress.looks, else 'Not enough gems'). Looks are STAND-IN recolours
  (`systems/looks.js` lookDef: hue / sat / metal on the hero's palette; real looks = new sprites later). Test: shop.test.mjs.
  WEARING (2026-12-24, seeker-plan.md step 1): `progress.wearing` = { hero id: look id } (no entry = CLASSIC). `wearLook` puts
  on / takes off (owned looks of that hero only), `dressed(def, progress, looks)` = the hero as the player dressed them;
  EVERY screen that shows the player's own hero must use it (camp, squad screen, fight, reward via the fight's defs, game
  over, profile, the leaderboard's YOU row). Glossary, NEW HERO reveal, other leaderboard players and demo pages = classic. The picture only, never
  stats, size or reach. Put on: Shop try-on WEAR / TAKE OFF, or Heroes > hero > LOOKS (tap an owned look; CLASSIC = off). The camp's
  heroes change when the page closes (`BaseScene.redress`). A fight takes the looks when the run starts. TEST builds
  own EVERY look (`openAllLooks`, main.js; never with VITE_TESTER=1), so the shop shows WEAR there, not BUY.
  SEEKER looks (`seeker: true`, no price): `forSale()` keeps them out of the shop and deals; the hero page shows them locked (tag
  SEEKER, title 'FREE FOR SEEKER OWNERS' while trying one on). TEST builds: owned like all looks.
- SHOP button (user: sells LOOKS only, daily deals + timer, premium currency = real money / crypto; NO gold from runs):
  PICKED A (`shop-picked-A.png`): gem balance + '+' top right on every tab; tabs DEALS / LOOKS / GEMS. DEALS = the camp
  merchant (camp.json npcs 'shop') on the dungeon floor with a white speech bubble, timer bar 'NEW DEALS IN 08:14:33'
  (daily), 3 deal rows (look on a floor tile, name, hero, price with the old price struck out, red -33% tag). LOOKS =
  3-column grid (look, name, hero, price). Tap a look = try-on page (big on the floor, arrows, 'Looks only. No stat
  change.', BUY + price). GEMS = 4 packs, prices in USD ('$' is missing from the pixel font), card / SOL = placeholder.
  'Gems' is a stand-in name. Other layouts tried: `shop-variations.png`.
- SETTINGS — BUILT (session 37): `SettingsScene` (opened by the gear on the camp AND the title; that scene pauses, '< CAMP' /
  '< BACK' resumes it), data `settings.json` (tabs, cards, defaults, layout), logic `systems/settings.js` (readSettings /
  changeSetting / stepSetting; values saved in progress.settings). REAL: BATTLE SPEED (BattleScene.applySettings: scene
  time + tweens + fight step x speed), SCREEN SHAKE off (camera shake does nothing), DAMAGE TEXT (a 0-10 bar, 10 = solid; 0 = popText
  skips numbers, words still show at the dimmest: `textAlpha`; an old save's ON / OFF = 10 / 0), VIBRATION (navigator.vibrate on hero hits, gap in settings.json), EFFECTS volume (sfx.refresh,
  0 = silent). MUSIC = music volume (music.refresh; sound.md MUSIC). WALLET / BACK UP = 'Coming soon'. CREDITS /
  HELP (session 53) = a scrolling text window (`entities/infoWindow.js`, data `info.json`: title + sections {head,
  lines}; HELP shows glossary.json basics by title + its own lines; drag / wheel scrolls when taller than the window;
  CLOSE at the bottom). Credits must follow the licences (test: info.test.mjs).
  PLAN (user, session 53): HELP will become the CRYPTO help (wallet, Solana, Seeker, gems / payments) when the Solana /
  Seeker integration is built; today it shows the game basics. DELETE SAVE =
  red KEEP / DELETE window, then `progress.deleteProgress()` and back to the title. Test: settings.test.mjs.
- SETTINGS (gear button) PICKED D (`settings-picked-D.png`; others tried: `settings-variations.png` = A paired
  buttons, B switches, C classic RPG '< value >' list). User found a lone ON button unclear ('how do I interact'), so
  every choice is shown as big buttons, the chosen one FILLED gold. Tabs SOUND / GAME / MORE; each setting is a card
  (gold name, 8px hint line, buttons under it). SOUND: MUSIC / EFFECTS = '-' bar of 10 '+' with the number top right.
  GAME: BATTLE SPEED 1X/2X (new, user asked), SCREEN SHAKE, DAMAGE NUMBERS, VIBRATION (ON/OFF). MORE: WALLET
  (CONNECT), SAVE (kept on this phone, BACK UP), CREDITS + HELP, red DELETE SAVE; version at the bottom.
- PROFILE — BUILT (session 37): `ProfileScene` (camp profile box; camp pauses like Settings, `BaseScene.openOver`),
  data `profile.json` (defaults, 20 achievements, 4 banners, shortNames, layout). Main page = banner card (profile hero
  on the name strip, EDIT, CHANGE; tap the name = rename: a see-through <input> over the name field opens the phone
  keyboard, letters/numbers/spaces, max 12) + STATS / RUNS / ACHIEVE. tabs (RUNS, user 2026-12-24 + 2026-12-26: the last 20 runs, 5 per page with
  < >: floor, squad heads, time, kills, day; TAP ONE = its own page (`showRun`): the game-over summary again,
  `entities/runSummary.js`, read back from the save by `runShare.savedSummary`; runs from before 2026-12-24 kept only floor / time /
  kills / squad and say so. No codes, no COPY; medal = bare item icon `bareIconKey`, locked =
  dark shape + '???', tap = what it asks). PROFILE HERO page (unlocked heroes only), BANNER page (built-in banners =
  title forest crops, `systems/banners.js`; locked ones say their achievement; YOUR ART '+' and DRAW NEW IN STUDIO =
  Coming soon). Achievements: `systems/achievements.js`, checked in BattleScene.onLoss after recordRun (the test
  'unlock all' toggle does not count for ROSTER). Lifetime stats added to progress.stats (playMs, bossesBeaten,
  bossIds, itemsFound, heroRuns, deaths). The camp's name box shows the saved name. Test: achievements.test.mjs.
- ACHIEVEMENTS REWORK (2026-12-26, user: 'we have 10 bosses', 'a lot more achievement', 'new graphics'): NOT in the game yet. PICKED C = the TROPHY
  SHELF (statues on stone feet, wooden shelves, 4 per shelf, 4 pages). User: a boss not beaten yet = a QUESTION MARK, never its dark shape ('they know
  what kind of boss it is'); so its name is '???' too and a tap only says 'Beat the boss of floor N'. Other trophies stay dark shapes.
  ROUND 2 on the review page, WAITING FOR THE USER'S OK: 72 achievements, all drawn (own file `achievements.js`, db `ach1`: docs `shelf2`, `list2`
  {pick good / change, text}). The 20 of today keep their ids (saves, banners); three get a new number, because `node
  scripts/dev/achievement-pace.mjs` (bot runs) showed them far off: Medic 20 000 -> 5 000 healing (the best 2% of runs reach 6 500), Hitter 50 000 -> 500 000
  damage (the middle run does 119 000), Hoarder 10 -> 40 kinds (the middle run holds 32). Kraken and First Hero wait for their bosses.
  Source: `docs/proposals/achievements/` (`list.mjs`, `things.mjs`, `art.mjs`, `mock.js`, `shoot.mjs`, `make-ach-review.mjs`). NEXT after the OK: build it (profile.json
  list, a trophy page, new `when` kinds in achievements.js; an achievement already earned stays earned).
- PROFILE (camp profile box) PICKED D (`profile-picked-D.png`; others tried: `profile-variations.png`). User: set ONE
  hero for your profile, a custom art BANNER, then stats and achievements. Top card = banner (EDIT top right) with the
  profile hero standing on the black name strip, NO frame or floor tile behind him (user), head over the banner art;
  CHANGE under him; name + 'Knight main' to his right. Tabs STATS / ACHIEVE.: STATS = 2-column boxes (runs, best floor,
  bosses, kills, play time, items found, top hero, deaths); ACHIEVE. = '12 / 40 EARNED' gold bar + 4-column medal grid
  (item-icon style medals, gold line = earned, dark shadow + '???' = not yet). CHANGE = PROFILE HERO page (pick big on
  the floor, 10-hero grid, locked = shadow, SET AS PROFILE). EDIT = BANNER page (YOUR ART from the Studio + '+' new,
  UNLOCKED banners from bosses / achievements, DRAW NEW IN STUDIO, SET AS BANNER). Mock banners = title forest crops.
  Mock helper (scratchpad, gone next session): node script dumps hero sprites (parts composited), floor patch, title
  layers and item icons into assets.js; HTML draws them on canvases (image-rendering: pixelated).
- GAME OVER — BUILT (session 37): defeat screen's button is now CONTINUE (defeat.json) -> `GameOverScene` (data
  `gameOver.json`): run card, hero strip (picked = 4x + gold outline made of 4 gold-filled copies 1 art px out), hero
  card, BOSSES / ITEMS pages, CAMP (Base) / TRY AGAIN (Squad, with lastRun for unlock notices). Stats: `systems/runStats.js`
  (newRunStats at Battle create, countEvents in showEvents, finishRun in onLoss). BattleState events now carry who did
  it: heal `by` (skill/item heals that name a healer, else the healed hero), dot `shares` (uid -> part of the tick).
  Minions count for their holder; slow regen is not counted as healing. Test: run-stats.test.mjs.
  REWORK (user, 2026-12-04: 'hard to compare heroes, info hidden on pages, big empty gap'; mockups A columns / B
  scoreboard / C hero rows, user picked C 'neater, head only, bigger buttons'): ONE page, no BOSSES / ITEMS pages, no hero
  picking. Run card; DAMAGE SHARE bar in the heroes' colours (`heroColors`, % under each part); a card per hero: HEAD-only
  portrait (`headPortrait()`: a Character with every part but the head hidden) on a floor tile with the colour bar,
  name, 'Fell on floor N to <KILLER>', DAMAGE / HEALING / KILLS / TAKEN in 4 columns (`statX`; 1000+ shown as 1.8K so
  they never touch), items with copies (an extra icon row grows the card; too long = smaller steps, then the share bar
  is dropped); BOSSES BEATEN (name, floor, time; NEXT: FLOOR N); CAMP / TRY AGAIN 64px tall. Spare room is
  spread over the gaps. All numbers in `gameOver.json`.
  COPIES (user, 2026-11-28): the summary keeps `copies` (id -> n) per hero and per item; a white number on the icon
  (2+ copies only, like the reward screen) on the hero card and the ITEMS page; "Held by Knight x2, Cleric."
  RUN CODES ARE GONE FROM THE SCREENS (user, 2026-12-26: 'useless, ditch it'): no code and no COPY on the game-over page or
  the Profile. Behind the scenes each run still gets one: `progress.stats.recentRuns` (last 20, newest first: code, share, floor,
  kills, ms, heroes, at), where `share` = the whole run as one text (`systems/runShare.js packRun`: floor, time, heroes, stats,
  killers, items + copies, bosses, game version; ~100-900 letters). Renaming an item/hero/enemy ID makes old runs lose that
  entry. A code copied before that date can still be read: `node scripts/read-run.mjs '<code>'`.
  Tests: run-share.test.mjs.
  LAYOUT THAT ALWAYS FITS (user, 2026-12-24: bosses box over the buttons): `systems/gameOverLayout.js` tries
  `gameOver.json fits` in order: all -> no damage-share bar -> item icons overlapping -> no title. Bosses: 2 columns, the
  box grows by row. Test: game-over-layout.test.mjs (0-50 item kinds per hero, 0-9 bosses).
- GAME OVER (replaces today's `BattleScene.showDefeat()`) PICKED B (`gameover-picked-B.png`; others tried:
  `gameover-variations.png`; a first all-on-one-page try was 'not neat'). User wants EVERYTHING, split by taps: red
  SQUAD DEFEATED; run card = FLOOR / TIME / KILLS in 3 columns + gold 'NEW BEST!' tag + old best; the 3 heroes on the
  dungeon floor: TAP A HERO = that hero gets a gold 1-art-pixel OUTLINE around the sprite and pops up BIGGER (4x vs 3x;
  user: no yellow box); below, the picked hero's card: fell on floor N, damage / healing / kills / damage taken, their
  items, and the killer enemy sprite + name in red. BOSSES N and ITEMS N buttons open pages (BOSSES = each beaten
  boss big, floor, time to beat, 'next boss: floor 60'; ITEMS = icon grid, tap one = name, who held it, what it does).
  Bottom: CAMP + gold TRY AGAIN. Needs NEW run stats tracking (per-hero damage/heal/taken/kills, boss times).
  FLOW (user, session 36): last hero falls -> today's defeat screen stays (dim, SQUAD DEFEATED, floor + flavour
  line from defeat.json) -> its BACK button becomes CONTINUE -> the game-over summary (B) -> TRY AGAIN = squad
  select screen (pick 3 for a new run), CAMP = back to the camp.

## CAMP BUTTONS: flat look (session 44)
- User picked 'R' from the minimal camp mock-ups for its LOOK ('cleaner and sleeker') but at TODAY'S SIZES ('too small').
  `BaseScene.flatButton` (numbers: camp.json `ui.flat`): dark outline, thin gold line, plain body, darker foot, light
  top edge, square corners. The 4 tabs are plain. EXPEDITION only is 'a tiny bit fancy': a thick gold band top and
  bottom, bigger words (30px), no crossed swords. REJECTED: corner studs, swords both sides, inner gold line, diamonds
  on the bands, side lines. The header panel is unchanged. Mock-ups: `docs/proposals/ui-concepts/mock5.html` (P-R).
