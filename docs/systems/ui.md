# Interface look ("Classic RPG Window")

User's pick (session 6, proposal page https://claude.ai/artifact/PBDU3qq4XzyMV43ujcfUkC, look D + font Press Start 2P,
note: "black menu with white strokes like the early Dragon Quest style of UI").

- **STONE LOOK REVERTED (session 38):** session 37's stone windows (gothic shape + Torchlit Stone colours, commit 5627e48,
  `git show 5627e48` to get it back) looked fine in trials but the user did not like them IN ACTION on the phone; back to
  the black windows with white lines below. Lesson: check a new UI look in the real running game before choosing.
- Rules: every window, card and button is a BLACK window with a WHITE 2px line and stepped (pixel) corners. White text.
  Colour only where it means something: gold (`UI.gold`) = chosen / rarity / stacks / important numbers, red = attack,
  green = support / heals, grey (`UI.dim`) = disabled. The chosen card gets a GOLD line; a ready button gets the
  blinking ▶ cursor. No rounded rectangles, no gradients, no smooth fonts.
- Font: IRONSLAB NARROW (2027-01-01, user's pick: the same font one pixel narrower, `src/assets/fonts/ironslab-narrow.ttf`; all below still holds;
  the wide one, `ironslab.ttf`, is only for old proposal pages; was Press Start 2P, whose file is
  kept for the skill-fx proposal page). Packed into the code with `?inline` and loaded by `loadUiFont()` in BootScene
  before the first screen (FontFace from bytes, never fetch: the preview frame blocks it). Its grid is 10px (capitals
  8px tall), so it is only crisp at 10 / 20 / 30 / 40px. Scenes still ask for 8 / 16 / 24 / 32px; `uiKit.js` patches
  Phaser's TextStyle once (`gridPx()`, `UI.fontGrid` {px 10, scale 1.25}) so any UI.font size becomes x1.25 rounded to
  the grid (8 -> 10, 16 -> 20, 24 -> 30): same letter height as before, no scene changes. Line spacing ~half the size.
  Characters: letters, digits, space ! " # % & ' ( ) * + , - . / : < = > ? [ ] (v2 added " # & * < = > [ ]);
  `$ ; @ \ ^ _ ` { | } ~` are MISSING (they fall back to a smooth monospace: avoid them in UI text or ask the user). Jacquard 24 and ~20
  Google pixel fonts were tried first and turned down.
- SMALL TEXT = PRESS START 2P (session 21, user: Ironslab is hard to read small; Pixelify Sans (11px grid, slanted
  corners, rough) and Tiny5 (at 16px) were tried first). Any UI.font text asked for at 8px or less
  (`UI.smallFont.maxPx`) is drawn in Press Start 2P (`src/assets/fonts/press-start-2p.woff2`, OFL) at 8px
  (`UI.smallFont.px`; its grid is 8px: crisp at 8 / 16 / 24). uiKit patches TextStyle (family + size swap) and
  Text.updateText for the small font: letters drawn one by one (letterSpacing 0.01) on whole pixels (measureText
  widths rounded up, fillText x/y rounded), then every pixel snapped to full/empty and to its fill or stroke colour
  (`snapCanvas`). Bigger sizes stay Ironslab.
- SMALL FONT = SOLDIA SMALL (session 48, user pick 'B narrow' after a demo of 4 takes): Press Start 2P's own pixels made
  PROPORTIONAL (each glyph trimmed to its ink + 1px gap, space 4px; ~30% more text per line). Renamed because the OFL
  reserves the name 'Press Start 2P'. File `src/assets/fonts/soldia-small.woff2`, made by `scripts/art/make-small-font.py`
  (fonttools; hinting removed) from `press-start-2p.woff2` (kept). Family 'SoldiaSmall' (`UI.smallFont`); same 8px grid.
  CAPITAL W AND M REDRAWN (session 67, user: 'I can't even see the W, M'): Press Start 2P's are 7 wide with 2-pixel stems and
  close up into blobs; the script now draws them 9 wide from pixel rows (`REDRAW` in make-small-font.py; add other letters there).
- Code: `src/config.js` `UI` (font, sizes, colours); `src/entities/uiKit.js`: `drawWindow(g, x, y, w, h, {fill, line,
  alpha})`, `drawCursor(g, x, y)`, `uiText()`, `uiStyle()`, `uiButton()` (window + label + cursor + pressed = white).
- Screens done: fight HUD (floor window, skill buttons = windows with red/green letters, cooldown = grey fill draining
  from the top + the seconds), all fight texts (popups 8, big/skill numbers 16 = combat.json skillFx.numberSizePx,
  banners 24), reward sheet + "who gets it" + skill book steps, squad select + hero card, room hint window, puzzle,
  test button. Next: per-screen changes with the user (reward, battle, hero select, puzzle).
- **Defeat screen (screen review, user):** `BattleScene.showDefeat()`: the screen dims to black first, then a big red SQUAD DEFEATED pops in (small shake), then "The squad reached floor N, before <line>" (a random line from `src/data/defeat.json`: `withKiller` lines name the enemy whose hit felled the last hero, `death` events carry `killer`; `noKiller` when nobody did), then a BACK button to the squad screen (the old 3s auto-return, `restartDelayMs`, is gone). Timings and texts in defeat.json.
- **FIGHT POP-UPS (2026-12-26, user: 'text damage are mostly blocking all visual'):** the look stays (one number per hit), but they are gone sooner:
  combat.json `popups` `normalMs` / `skillMs` (were 800 / 1000), and drawn at `size` (1 since the narrow font, was 85%; `popFont.js`: whole pixels, a thin 1px outline). Their brightness = Settings DAMAGE TEXT. NOTHING flashes white when it is hurt (hits, thorns, damage-over-time ticks: user); skill hits keep their orange flash.
  SMALL HITS LINGER LESS (2027-01-01, user): a number under half the average of the last 40 stays 400 ms, bright for the first half (`smallMs`, `smallHold`; 260 was too short to read, `smallShare`; rule in
  `systems/readable.js` popMs, so it scales with the floor); crits and skill numbers never count as small. Skill texts too (user): skill numbers 800 -> 550 ms,
  Tried: one running number per fighter (turned down), simpler smaller fonts (parked, commit 369a906).
- **LESS FIGHT TEXT (2027-01-01, from trailer feedback; every look picked by the user on the review page):**
  - A SKILL shows only its ICON over the caster (`BattleScene.skillName`, combat.json `skillFx.name`: 48px, one step bigger for 60 ms,
    in 50 / hold 600 / out 70 ms). The same skill again while it shows (an echo) bumps the SAME icon. No icon = its name as a word.
  - WORDS THAT BECAME PICTURES: `systems/cueFx.js` (`CUE_OF`: word -> picture, `null` = just gone, not listed = the word still pops).
    The scene plays them with `playCue()` / `procCue()` (effects.js, events.js); icons in `data/cueIcons.json`. Level up = gold arrow + 'LV5' (`levelUp()`).
    Souls, Grudge and the Pit Fiend's Feed = a status icon with a count (the thin bars under the health bar are gone).
  - JUST GONE: Blocked, Miss, On it, Moving, Volley, Boom, Arc, Counter, Shatter, Reflected, Armor cracked / shattered, Barrier broken, Titan, Roar, Fumble,
    and the tags TAUNT, BUFF, REGEN, STANCE, DARK, INVULNERABLE (statuses.json `popup: false`, their icons stay). Thorns = only the number.
  - STILL WORDS (user): STUN / FREEZE and the other big statuses, Immune, Resist!, DOOM, Enraged, Exposed, Grounded, boss attack names, Steam! / Overload!, Swap! ...
  - Several enemies getting the same status within combat.json `popups.groupMs` show its word ONCE (`systems/fightText.js`; heroes and bosses always show theirs). SILENCE! shows only over the squad's heroes (statuses.json `popup: "heroes"`, user); minions and enemies just get the lock.
  - The speech bubble drops at once when the squad casts a skill (`dropSpeech()`); a quiet fight keeps it. Shields have no words: see statuses.md.
- **HEALTH BARS (2027-01-01, user's pick: 'Shaded, own colour, only when hit'):** `systems/barLook.js` (test `bar-look.test.mjs`), numbers in combat.json `bars`, painted every frame by `drawBars()` (hud.js); a view's `bg` / `fill` / `shieldFill` are CLEAR rectangles that only hold place, fullness and fade. Lit from above in a frame of its own dark colour; health just lost stays pale for a moment. Length by who it is (`widths`: common enemies short, strong longer, heroes / elites / bosses 44); minions a darker green. Heroes' bars always show, on top of the others; enemies' and minions' only for `showMs` after a change (elites, bosses, the focused enemy keep theirs). No Lv label in the fight. Tried and not picked: short, blocks, line (commit 6b79a27).
- **Pop-ups and bars at the edges (2026-10-19):** the same WORD popped over one fighter again within `POP_REPEAT_MS` (600) is skipped (a Samurai's 'Counter! Blocked! Counter!' pile); numbers always show. Health bars (+ Lv label, shields, chips) are clamped inside the screen when a fighter stands at a side wall (`BattleScene.syncBar`). Skill names (`BattleScene.skillName`) never land on another skill name or the 'Floor cleared!' banner: they go above them. Reward sheet: when a step changes the sheet's size, the new step's content waits hidden until the sheet has resized, then fades in (no title over the banner while it moves).
- **Speech bubbles (session 20, user idea, purely for show):** a hero says a short line in a small OFF-WHITE window (dark line + dark text, `drawWindow(..., { plain: true })` so the theme never repaints it; session 41 user: the themed dark box was unreadable) with
  a stepped tail over its head (`BattleScene.sayLine` / `placeSpeech`, the bubble follows the hero). When: the run's
  first floor after the walk-in (`start`, the fight starts at once), and every cleared floor (`clear`; `boss` after a
  boss, `fallen` when a squad mate fell that floor, `close` / `hurt` when a hero ended the floor at or below 25% / 50%
  health: that hero says it; order boss > fallen > close > hurt > clear, `dialogue.clearSpeech`, health read before the
  win heal). 'Floor N cleared!' sits higher (combat.json `transition.clearBannerY`, 422) so it misses the bubbles. Nothing waits for a bubble (user, session 21: the wait broke the pace): the clear pause is
  1.2s (`clearPauseMs`, user 2026-10-21: the bubble needs 1.2s before the reward screen); the bubble is removed `goneAfterRewardMs` (0.2s) after the reward screen pops up, never seen after it. SHORT lines (user 2026-10-22: 'too long': every line rewritten to 2-5 words, bubble `maxWidthPx` 140, `padPx` 6; 8px is the smallest crisp text). Lines + timings in `src/data/dialogue.json` (per hero; a missing kind uses `clear`); `systems/dialogue.js`
  picks a living hero (not the last speaker) and goes through all its lines before repeating. Test: `dialogue.test.mjs`.
- **THE THEME: CRIMSON AND GOLD (user's pick F, session 40; REPLACED by THE DUSK LOOK, session 49, see the end).** Colours in
  `UI.goldTheme` (config.js). uiKit: `drawWindow` -> `themedWindow` (dark outline, gold frame, dark inner edge, ember
  brown fill, pale corner studs; a gold line = chosen -> pale gold, dim -> grey; `plain: true` skips the theme),
  `drawButton` (SOLID button, light top edge, darker bottom half; text colour via `buttonTextColor()`), `drawStrip`
  (a title strip inside a panel). The old black and white ('mono') theme, the other palettes and the dev trial flags
  (`?theme=`, `?pal=`, `?frame=`, Glossary `?bar=` / `?list=`) were REMOVED. ACTION BUTTONS are SOLID (`drawButton` + `buttonTextColor()`): every back
  button ('< CAMP' / '< BACK': Glossary, Heroes, Shop, Profile, Leaders, Settings), TO EXPEDITION, TAP TO START, BEGIN
  DESCENT, CAMP / RANDOM, Send back, Profile EDIT / CHANGE / SET AS ..., Settings - / + and its row buttons, Shop gem
  price buttons, Glossary pager arrows, every uiButton (Puzzle, defeat BACK). Tabs, cards and info panels stay FRAMED
  (chosen = pale gold frame, locked = grey frame). Scene helpers take look 'solid' (Heroes, Profile, Settings,
  Glossary) or a `solid` flag (Shop, Leaders). Camp profile disc = gold ring on a panel disc. The fight HUD and reward
  sheet only got the new frames (not redesigned). Glossary chapters = one panel with a title strip (gold theme).
- Fixes (session 40, user on the phone): the TEST buttons (DebugScene) are ONE small 'TEST' tab at the top middle that
  opens 'restart run' / 'tools' under it (they covered the camp profile). TITLE: no button box any more (a tap
  anywhere starts), 'TAP TO START' in the normal size with a black outline, blinking; 'Best floor: N' in the normal
  size, gold with a black outline on a dark strip (title.json `start.size`, `best.size`, `best.stripAlpha`; the strip
  sits one depth under the text).
- BUTTON LEVELS + PAGE TRANSITIONS (session 40, user): `drawButton(..., { primary })`: PRIMARY = the bright crimson
  button: 'BEGIN DESCENT' and 'TO EXPEDITION' (user); every other solid button is SECONDARY = dark wine
  with cream text (`goldTheme.second*`, `buttonTextColor(enabled, pressed, primary)`). MENU
  PAGES (Glossary, Heroes, Leaders, Shop, Settings, Profile): `pageEnter(scene)` in create() = rises `UI.page.slidePx`
  (64) from below + fades in (220ms); `close()` -> `pageLeave(scene, done)` = drops back + fades out (170ms), taps off,
  then resumes the camp and stops the page (a second close while leaving is ignored; pageEnter resets it because
  Phaser reuses the scene object).
- MOTION (session 41, `docs/transition-plan.md`): user picked QUICK, tab content slides SIDEWAYS, pop-ups DROP from
  above, sounds later. Tokens `UI.motion` (config.js): fast 140 / normal 220 / slow 450 / story 1100 + eases.
  `systems/motion.js` (no Phaser, test `motion.test.mjs`) = the plans; uiKit helpers: `popIn/popOut(scene, parts,
  shades, onDone)` (window drops popDropPx from above with a small settle, a tap while it drops finishes it; the shade
  only fades), `slideSwap(scene, outParts, inParts, dir)` (+1 next = content moves left, -1 back), `sceneFade(scene,
  key, data)` / `sceneFadeIn(scene)`. `comingSoonWindow` uses popIn/popOut. Retimed to tokens: title fly (story) +
  fade (slow), camp fade-in (slow), camp <-> squad slide (slow) + button shift (fast), menu pages (normal in / fast
  out), Game Over fades (normal).
- MENU PAGES IN THREE BEATS (session 41, user: 'like main screen -> expedition, for each main page'): opening a page
  from the camp (BaseScene.openOver) = the camp's buttons leave (uiShift) -> the page SLIDES IN over the camp from ITS OWN SIDE
  (user: 'slides from the side', then 'variationize'; `UI.page.from`: the side of its camp button: Glossary left, Shop
  right, Heroes + Leaders bottom, Settings + Profile top; over another page = `overPage` right; motion.normal, no fade)
  with its TOP BAR hidden -> the top bar slides down in. Closing = the top bar slides up away -> the page slides back
  out the same side -> the camp resumes and its
  buttons come back in (taps off until home). Top bar = objects a page marks with `markBar(list)` when it draws its
  back row (every page's '< CAMP'; the Shop's whole header with the gems box); `pageBar(scene)` finds them (tap zones
  stay put). Pages opened over another page (Glossary -> Heroes) only get the page's own beats. camp.json `slideMs/uiShiftMs/hero.fadeMs` and title.json `zoom.ms/fadeMs` are gone.
- PANEL COLOUR (session 41, user picked C of 4 trial palettes: 'the dark red is a bit too bright'): the 'crimson' palette's
  panels are now EMBER BROWN (fill 0x1a1412, strip 0x2a201c, frameDark 0x4a2e22...; gold frames and the red primary
  buttons unchanged).
- SKILL SQUARES (battle HUD, session 41, user picked A of 3): no gold theme frame (too distracting): a thin 2px line in
  the skill colour (red / green, grey while cooling, Mage = next element) round a dark tile (`BattleScene.drawSkillFrame`).

## BATTLE PAUSE + SPEED BUTTONS (session 42, user: 'top left needs a play speed button and a pause button to go back to
## the menu or settings')
- Top RIGHT, on the floor counter's row (user moved them from under the counter; data `pause.json` buttons): a PAUSE square (two bars) and a SPEED button that cycles the
  BATTLE SPEED choices of settings.json (1X / 2X, user's pick; saved like the Settings page; 2X shows in gold).
- Pause = Battle pauses, `PauseScene` opens over it: PAUSED window with RESUME (main button), SETTINGS (the Settings page
  over the pause window, '< BACK' returns; DELETE SAVE there also stops the fight), GIVE UP (red; asks 'GIVE UP? The run
  ends here. Your best floor is kept.' FIGHT ON / GIVE UP) -> `BattleScene.giveUp()` = `onLoss()` (defeat screen, game
  over summary, run saved). Given up during the floor walk-in: `startFighting` / `startRoom` see mode 'lost' and never start (session 55 fix). A run can't be saved halfway yet. Back in the fight the settings are read again.

## FIGHT HUD: hero slots (session 44, user picked 'L' from the minimal mock-ups)
- Per hero, bottom of the screen (`drawHeroSlots`, `drawDock` in `scenes/battle/hud.js`; numbers in `shared.js`
  `SKILL_Y/W/H` + `SLOT_HUD`): two skill squares 54x50 (finger size; were 40x44), under them a thin health line as wide
  as both squares (green, orange under 50%, red under 25%), then a label row (passive icon, NAME cut to 7 letters,
  health number), then ONE row of item icons (past 5 kinds they move closer together, over 10 kinds = '+N').
- No band behind it, nothing new on the field. User REJECTED an info box at the tapped enemy ('clutter when lots of
  enemies') and the dark bottom dock (M). Mock-ups: `docs/proposals/ui-concepts/mock4.html` (L-O), `mock3.html` (G-K).
- **PHONE SPEED (session 45, user on Android Chrome via itch.io: 'steady choppy' in the hero pick menu, on screen
  changes, in fights with many enemies):** measured on a 4x slowed CPU the game's own work per frame is small (fight
  4-5ms, title 1ms), so the suspects were in TEXT drawing. Two fixes: (1) `src/entities/fastCanvas.js` (first import
  in main.js): Phaser makes every Text canvas with `willReadFrequently: false`, and our small-font sharpening
  (`snapCanvas`) reads its pixels back on EVERY text change = a slow read-back from the graphics card on Android; small
  2D canvases are now kept in normal memory (the game canvas is untouched). (2) uiKit `TextStyle.setColor` does nothing
  when the colour is already set (SquadScene `placeBench()` set name colours every frame = 10 texts redrawn + uploaded
  60 times a second: 20 uploads a frame -> 0, frame 7.7ms -> 2.7ms). CONFIRMED by the user: the lag on their Android
  phone is gone.
  SPEED READOUT: TEST tab > 'TEST: speed (fps)' (`toggleFps` in testPanel.js): fps (+ lowest), slowest gap between
  frames, the game's own slowest frame, and the device line. Measuring scripts were scratch only (count gl draw /
  texImage2D calls per frame; time `game.step` under CDP `Emulation.setCPUThrottlingRate`).
- **PUSHABLE BUTTONS (session 47; `drawFlatButton` (the camp look, now in uiKit) has the same pressed look, user: 'look like it's being pushed, not just one tap design'):** `drawButton(...,
  { pressed: true })` = the face SINKS: rim stays, a near-black band on top (the rim's shadow), the face in its dark
  colour, no shine. uiKit `pressable(scene, zone, { redraw(pressed), sink: [label, cursor...], onTap, enabled })`:
  finger down = pressed look + the sink parts drop `UI.press.sinkPx` (2); finger slides off = cancelled; finger up on it
  = pops back and onTap runs, after the press showed at least `UI.press.holdMs` (90). `pressDown(look)` = the look alone
  (returns release) for taps a scene finds itself. Framed buttons press with `fill: UI.pressed`. Done on: SQUAD screen
  (BEGIN DESCENT, < CAMP, RANDOM, sound, Send back, hero card CHOOSE / SEND BACK and X) and every `uiButton` (Puzzle,
  defeat BACK). Actions now run on RELEASE (were on finger down). Next: the other screens (camp, menu pages, reward).

## TEXT STYLE for skill / passive / item descriptions (session 48, user: 'too long and bloaty')
- 1 to 3 short lines (skills/passives about 50-120 letters, items 50-110). Numbers stay; no 'he/she does...' sentences.
- KEYWORDS in CAPITALS (STUN, BLEED, BURN, POISON, CHILL, FREEZE, BLIND, CHARM, TAUNT, SILENCE, DOOM, MARK, SHIELD,
  INVULNERABLE, PARRIED, REFLECTS, CRIT, ON-HIT, CHANNEL, REACTION, MIXING, SOUL): the glossary explains each once
  (statuses chapter, or a BASICS page: ON-HIT ITEMS, CHANNEL, REACTIONS, MIXING ELEMENTS). Rule reminders never go in
  a description. Don't repeat in a skill what the hero's passive says (Grudge, Bloodthirst).
- Session 48 rewrote the 20 kit skills, 10 passives and the 20 longest items to this style.

## THE DUSK LOOK (session 49, CURRENT THEME; replaces crimson + gold above)
- User's pick 'Dusk + Soldia font + Salmon' from a live trial of 4 looks x 3 fonts x 6 main colours, inspired by
  docs/references/ui-vibe-pick-a-class.png ('the borders are sharp, no corner borders; buttons only one colour, no bevels,
  bands or gold'). Colours in `UI.goldTheme` (name kept) + `UI.text/dim/gold/fightGold/pageBg/dither` (config.js). The
  crimson + gold values: `git show 4fc5724:src/config.js`. Trial code (other looks, thin font `make-thin-font.py`, live
  switch) was deleted; it is in the session 49 commits.
- SQUARE windows (`square: true`): one 2px lavender line on a flat dark fill, no studs, no stepped corners
  (`squareWindow`). The old framed drawing (`themedWindow`, bevelled `drawButton`, banded `drawFlatButton` /
  BEGIN DESCENT) stays in uiKit for `square: false`.
- FLAT BUTTONS (`squareButton`): one colour. Main action (EXPEDITION, BEGIN DESCENT) = SALMON, every other = MAROON;
  pressed = 45% darker + label drops. Titles salmon; picked hero tiles + chosen outlines light salmon.
- HEADERS: `drawWindow(..., { quiet: true })` = drawn like the squad name plates (black outline, tileEdge, tileFill):
  squad SQUAD n/3 + sound box, camp profile bar, fight Floor box + 1X + pause.
- `UI.fightGold` = crits, Lv labels, LEVEL UP, passive words (soft peach; was yellow). `UI.gold` stays YELLOW (user: keep
  yellow for the other text); the TITLE page keeps yellow SOLDIA + white texts (user: salmon looked weird there).
- PRESS SOUND: `onPress` plays 'tap' on finger DOWN with the push; the action (on release) runs inside
  `sfx.hushDuring('tap', ...)` so its own 'tap' is not a second, late click (user: sounds late / early to the animation).
- Menu pages: `pageBackdrop(scene, bg)` = UI.pageBg + a 4px dithered checker.
- PRESS ON EVERY BUTTON (user: 'every button responsive on the clicks'): `zone.onPress(fn, { instant })` (uiKit, on every
  Phaser Zone): finger down = a dark cover (`UI.press.shade` / `shadeAlpha`) over the zone + its texts / icons drop
  `sinkPx`; slide off = cancel; release = action after `holdMs`. Used by the camp, every menu page, pause, game over,
  reward buttons, fight HUD (skills `instant`), squad test toggle. NOT the title gear (its tap must stop 'tap anywhere'
  at once) or reward cards (they light up themselves).
- Still yellow (left on purpose): item icons + tier frames (art), the check marks on picked tiles, rage/grudge bars.
- CAMP <-> SQUAD SLIDE STUTTER (session 49, user: 'looks stuck, like low FPS'; a faster 300ms slide was tried and
  REVERTED: 'way weird and bad'): building the next screen froze the game ~0.26s (4x slowed CPU) at the start of the
  slide, then the slide jumped. uiKit `prepareScreen` builds it while the finger holds the button (onPress / pressable
  `onDown`; `dropScreen` on slide-off), `whenScreenReady` waits for its first draw before the buttons leave,
  `slideToScreen` slides (motion.slow, easeMove as before), stops the old screen, then the new one's `arrive()` brings
  its buttons in 60ms later (after the teardown). Worst frame gap while anything moves: 260ms -> ~35ms (4x slowed).
- `uiShift` FADE-only parts (kind 'fade', no offset) now only change alpha, never y: uiHome was taken before the squad
  names were placed, so the fade-in moved them to y 0 ('above their heads') for a split second, then refresh() snapped them.
- Session 50 (user: rarities hard to tell apart, skill squares still rounded): fight skill squares are SQUARE
  (hud.js drawSkillFrame). Reward item cards: a SOLID rarity TAG (colour block + dark rarity word only, e.g. 'RARE'; user dropped 'ITEM') instead of
  thin coloured words; rarities.json `frame.line` = border px (common/rare 2, epic/legendary 4) and clearer fills
  (common neutral grey-black, rare blue, epic purple, legendary brown-gold). Legendary keeps its shine.
- Session 50 STUTTER pass (user: fights + reward screen stutter; measured under 4x CPU slowdown): (1) uiKit's small-
  font measureText remembers each letter's width per font (it measured every letter of every text again); (2) fight
  pop numbers (effects.js popText) are POOLED per size + colour (`this.popPool`): a finished one hides and is reused,
  no new canvas + texture per hit; (3) RewardScene cards make their texts ONCE (drawCard measures its own height,
  `CARD_H` remembers it for cardHeight) and every reward tween waits (tweens.timeScale 0) until the sheet has drawn
  twice, so the slide never jumps after the build frame. Found: only 4 WebGL shaders, all built at fight start (not a cause).
- Session 68 FIGHT SPEED pass (user: 'still a bit fps drops here and there'; measured in a Monster House fight under
  4x CPU slowdown: a fight made ~900 new canvases and ~6800 texture uploads in 45 s). Fixes: (1) body tints are a colour
  layer, not new pictures (art.md TINTS); (2) fight pop numbers are BITMAP texts (`entities/popFont.js`: the font drawn
  once per size with its outline, colour = tint; made at loading in warmUp.js; a text with a non-ASCII letter keeps the
  Text way; pooled per size); (3) the stack number beside a status icon is a shared picture per number
  (`stackNumberKey` in statusIconTexture.js), not a new Text per redraw; (4) small-font texts upload once per change,
  not twice (uiKit updateText hides the renderer from Phaser's own send). Result: uploads ~6800 -> ~1000, frames over
  40 ms (at 4x slowdown) 42 -> 8 in 35 s; what is left = the frames where new fighters appear (makeView) and the
  reward sheet opening. Measuring scripts were scratch only (count createElement('canvas') / texImage2D with the game
  stack; time each BattleScene method inside frames over 40 ms).
- Session 68 MENU SPEED pass (user: 'transitions on menus still drop fps, the reward screen, EXPEDITION to the squad
  screen'; 4x CPU slowdown): (1) EVERY NEW TEXT IS DRAWN ONCE: Phaser's Text constructor drew + uploaded after
  setText, again after padding and again after lineSpacing (every uiStyle has one); uiKit replaces the `add.text`
  factory and holds the drawing (`building`) until the text is built. (2) the SQUAD GRID MASK is only added when the
  row really scrolls (`gridMax > 0`; never with 5 head tiles a row): it was a filter making 4 full-screen buffers on the
  first frame and drawing the row through them every frame. (3) made at LOADING now (warmUp.js) instead of on the
  first visit: the squad room's close-up floor, doors and wall torches, and the whole camp (`entities/campLayers.js`:
  floor, darkness, props, fire, tab icons are also worked out ONCE, not on every return to camp). Result: squad screen
  build frame 344 -> ~90-150 ms first visit (~40-50 after), camp entry 86 -> 36 ms. Reward sheet: its build frame
  (40-80 ms) and the 'Who gets it?' build (35-85 ms) are what is left: ~17-25 texts each, at a moment nothing moves.
  infoWindow.js (Settings help) still uses a mask (it scrolls).
- Door sound (user: plays early): Door.open() plays 'doorOpen' itself, `floorArt.json door.anim.soundDelayMs` (480)
  after the door starts, on the scene clock, so the sound's loud hit (~200ms into the file) lands on the slam.
- SCENE EVENTS (session 51): a scene's own `this.events` listeners survive scene.stop / restart in Phaser. Any `this.events.on(Phaser.Scenes.Events.X, fn)` added in create() must be removed on SHUTDOWN (`this.events.once(SHUTDOWN, () => this.events.off(X, fn))`), or it piles up per visit (Base, Pause, fight HUD RESUME did). Test `scene-listeners.test.mjs`.
- HEROES PAGES (session 57; user: 'two different pages'; picked on the review page from 5 + 6 styles). Code:
  `scenes/heroes/heroPages.js` (HeroesScene calls it), data heroPage.json. From the camp = HERO PAGE (pick 4 'banner
  backdrop'): the hero in front of their BANNER (`entities/heroBanner.js`, src/assets/banners/<id>.png 113x59 at 3x,
  packed ?inline; drawn by docs/proposals/hero-banners/make-banners.py), name + role with a clear gap, the player's
  RECORDS with this hero (runs / best floor / kills / deaths / damage / healing; user: 'not the hero stats, the
  playtime stats'), LOOKS row (tap = try on, this visit only; wearing in fights TODO), HERO DETAILS = the card.
  From the Glossary = the CARD (pick F): hero, name, role + type, summary, STORY (lore, 4-5 sentences since session
  57), STATS, then the FULL kit with icons, PASSIVE FIRST (user), then attack, support, perk. The card SCROLLS (drag /
  wheel; `scrollable()` in heroPages.js: body container + a thin bar; NO mask since session 58: the body scrolls under
  `backdropStrip()` (uiKit: the page background's top strip) with the top bar moved over it. A Phaser 4 mask is a filter
  that redraws the content every frame and stalls the first time = the card stuttered; infoWindow.js and the squad
  grid still use masks). Neater pass (user):
  no text over the banner art; name + role under the card; YOUR RECORDS and LOOKS are SECTIONS (window + DUSK title
  strip, salmon title) with cells divided by thin lines. showArmoury (bigger try-on page) is unused for now.

- Session 75 SHADER WARM-UP (user: 'STUPIDLY FPS DROPS after the reward screen finishes'): Phaser 4 draws up to
  `renderer.maxTextures` (16) pictures per batch and builds ONE SHADER PER PICTURE COUNT (1..16) the first time that count
  comes up (`BatchHandlerQuad.finalizeTextureCount`). The door walk + floor slide (two floors on screen) hit new high
  counts on floors 1-3: one RIGHT AFTER the GIVE TO press (the sheet slides off + the item icon pops, ~30 frames after
  the press = the "tiny freeze after Give to" the user felt), more mid-walk (13, 14, 15), each a shader build (~90 ms GPU stall headless at 4x; far worse on a phone).
  Now `warmShader(game, n)` (warmUp.js, one loading step per count) builds them all behind the LOADING bar: 0 shader
  builds in play (measured over 5 floors). Check: count `gl.linkProgram` calls / `renderer.shaderProgramFactory.programs`
  keys during a run (scratch probe: hook `game.step`, CPU throttle 4x, auto-pick rewards).

- Session 75 GIVE-TO FREEZE (user: 'every time the reward screen ends, a tiny freeze after I press Give to'; NOT a
  first-time thing, so not the shaders). Measured: the frame the reward sheet is gone (`applyReward` -> `giveItem`) made
  new small Texts every time: the item name over the hero (`gainText`) + every count number beside the item icons
  (`drawDots` rebuilds them all) = ~30 text draws, 8 canvas read-backs (uiKit's pixel snap, `getImageData`: slow on
  Android, slower in Brave) and 12 uploads in ONE frame. Now both are BITMAP texts of `smallFontKey` (popFont.js: every
  letter drawn once by a real small Text, so the same snapped look; made at loading; `SMALL_TEXT_PAD` = where it sits
  vs a Text): that frame draws / reads / uploads NOTHING. Not confirmed on the phone yet. If it still freezes: the
  frame also runs the Reward scene's shutdown (~30 texts destroyed) and `applySettings` (reads the save).

- Session 75 REWARD SCREEN pass 2 (user after the Give fix: 'still some fps drops during reward screen'). Measured the
  two build frames: sheet open (~17 texts: 30 read-backs, 51 uploads) and 'Who gets it?' (22 read-backs, 44 uploads).
  (1) NO READ-BACK FOR A NEW TEXT (uiKit `add.text` factory): Phaser's CanvasTexture reads the empty canvas back
  (`getImageData`) as every Text is made; while a Text is built the read gets an empty ImageData. Read-backs 30 -> 13,
  22 -> 8 (what is left = the pixel snap of small texts); this is for EVERY text in the game. (2) RewardScene
  `holdTweens()`: every step change (fitSheet: Who gets it?, pages, Back) holds the tweens until 2 draws, like the
  sheet coming up did, so the resize + fade-in no longer start inside the long build frame. LEFT: each new Text still
  uploads 3 times (TextureSource.init, setTextureFilter re-upload, the real one): Phaser internals, not touched.
  (3) TEST 'speed (fps)' readout lists the last 6 SLOW MOMENTS (frames over 50 ms: ms, the game's own share, screens
  open + fight mode + reward step): ask the user for a screenshot of it before guessing again.

- 2026-12-29 HEALTH CHECK (user: 'make sure we are good in performance and coding issues will not popup, along with visual issues').
  Measured with 4x slowed CPU, late squads with ~28 items, old code vs new code (both one picture per batch, like a phone):
  floor 160 middle frame 21 -> 17 ms, slow frames (over 33 ms) 72 -> 22, freeze as the fight starts 417 -> 273 ms;
  floor 120: 21 -> 15 ms, 58 -> 20, 243 -> 136 ms. Loading 4.6 -> 3.4 s. Changes (none changes a rule or a look):
  (1) items.js `blockedBy()`: what Sharpest Blade switches off is worked out once per hero, not once per item;
  (2) `entities/pixelPaint.js`: effect pixels side by side are drawn as one rectangle (test `pixel-paint.test.mjs`);
  (3) puff circles are pooled, and made ready while the squad walks in (`readyPuffs`);
  (4) ONE PICTURE PER BATCH on computers too (`entities/oneTexture.js`, called by BootScene): Phaser's 16-pictures-in-one
  drawing left holes (triangles, strips) in the heroes on computers. Phones always drew one at a time. So warmUp builds 1
  shader, not 16. MEASURING: wait until Title's `busy` is false, or LOADING is skipped and every number is wrong.
  LEFT: the start of a fight with many minions (each new minion works out all stats again), the reward sheet opening (~0.1 s).

## Page open smoothness (session 58)
- `pageEnter` starts the slide only after the page has been DRAWN TWICE (like RewardScene): building a page = one long
  frame on a phone; before, the slide jumped (Heroes: 794 of 844 px in one frame). Now 5-7 even steps (4x slow CPU).
- Slow first-time pictures are made behind the LOADING bar (`entities/warmUp.js`, title-base.md section 0); Profile
  banners: `entities/profileBanner.js` (the forest crop was ~80 ms each time a new banner was made).
- Measured worst frame on open (4x slow CPU, before -> after): Profile 800 -> 133, Leaders 450 -> 217, Shop 433 -> 183,
  Glossary / Settings / Heroes 250 -> 133. What is left is mostly making the page's text.

## UI UPGRADE (session 69 design, session 70 BUILT on branch `claude/awesome-lamport-acgma0`): a new look for ALL the UI
- User asked for: NEW LOOK for all UI + BETTER LAYOUT + MORE MOTION; direction 'surprise me'; trial screens = CAMP + SQUAD.
- ROUND 1 = 4 looks as animated HTML mock-ups over real screenshots with the buttons hidden, on the Skill Effects
  page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN): A IRON AND EMBER (riveted iron plates on chains, glowing
  ember main button, iron bottom bar), B PARCHMENT AND INK (cream scrolls, ribbon header, menus = bookmarks on the
  right edge, red wax button), C ARCADE POP (thick black outlines, hard shadows, raised GO button in the bottom bar,
  bottom sheet on the squad screen), D MOONGLASS (no boxes, see-through bands, thin lines, mint accent, cursor).
- Source: `docs/proposals/skill-fx/make-ui-looks.py` + `ui-looks.html` (usage in the script's header). Pick + note in
  the page's db, collection `uiLooks` (doc `look` {pick 'A'-'D', text}, doc `general` {text}): read with db_list.
- ROUND 1 REJECTED (user: 'you already gave me these ideas weeks ago, just more beautiful': same families as the
  session 43 concepts). User: 'find some reference yourself'. ROUND 2 = REFERENCE BOARD on the same page: store
  screenshots of 13 pixel-art games with different UI styles (Shogun Showdown, Into the Breach, Slice and Dice,
  Balatro, Peglin, Moonlighter, Backpack Hero, Wargroove, Dome Keeper, Loop Hero, Despots Game, Halls of Torment,
  Dwarves); the user taps what they like. Source `make-ui-refs.py` + `ui-refs.html`; db collection `uiRefs` (doc per
  game id {like}, doc `general` {text}). The environment now allows store.steampowered.com + steamstatic +
  gameuidatabase.com (the user's Chrome is NOT reachable from a cloud session; use Playwright / curl here).
- ROUND 3 (user: 'cant pick, based on these ref try make me 5 new looks'): 5 mock-up looks, each from one reference
  game, on the same page: 1 GOLD LINE (Dome Keeper: navy + one gold line, eight-sided badges joined by a dotted line),
  2 COLOUR BLOCKS (Balatro: one colour per button, number boxes, bottom dashboard), 3 CLASS COLOURS (Slice and Dice:
  hero rows with a face + outline in the hero's colour, squad left / menus right, tick list on the squad screen),
  4 CONTROL ROOM (Into the Breach: navy panels with a filled name tab, 20-cell bar to the next boss, squad list with
  CHANGE), 5 LEATHER AND BRASS (Backpack Hero / Peglin: stitched leather, pocket menus, belt strap + buckle button).
  Source `make-ui-looks2.py` + `ui-looks2.css` (reuses `ui-looks.html`); db collection `uiLooks2` (doc `look`
  {pick '1'-'5', text}, doc `general` {text}).
- USER LIKED 1 (GOLD LINE) AND 2 (COLOUR BLOCKS): 'we can try improvise these options'. ROUND 4 = 4 mixes on the
  same page: A COLOUR BADGES (layout 1, one colour per badge, red main), B GOLD LINE JUICIER (layout 1, gold only,
  raised buttons with a lip), C NAVY BLOCKS (layout 2 + colours on navy panels with a gold line), D GOLD DASHBOARD
  (layout 2, square, navy + gold only). Source `make-ui-looks3.py` + `ui-looks3.css` (loads make-ui-looks2.py's
  markup and build()); db collection `uiLooks3` (doc `look` {pick 'A'-'D', text}, doc `general` {text}).
- USER ON ROUND 4 (screenshots): the DOTTED LINE joining badges / hero tiles 'feels misleading' (reads as a path:
  never join buttons with a line), and one colour per button 'looks more playful and less adventuric' (NO rainbow
  buttons). ROUND 5 = navy + gold only, no line: A GOLD BADGES, B the same + deep CRIMSON main button, C GOLD
  DASHBOARD, D the same + crimson main. Source `make-ui-looks4.py` + `ui-looks4.css`; db `uiLooks4` (as before).
- USER ON ROUND 5: 'i want the color blocks tho but less roundy and playful' (so colour per button is WANTED; what
  was playful = round corners, wobble, bounce, candy-bright colours; the rule 'no rainbow buttons' above is WRONG).
  ROUND 6 = the dashboard, SQUARE, calm motion, 3 takes: A BANNER COLOURS (deep blue / ochre / forest / plum with a
  gold rim, crimson main), B COLOUR BANDS (navy blocks, colour only as a top band), C BRIGHT BUT SQUARE.
  Source `make-ui-looks5.py` + `ui-looks5.css`; db `uiLooks5` (doc `look` {pick 'A'-'C', text}, `general` {text}).
- USER ON ROUND 6: 'too desaturate, and following too much the shape' of the other options (the square blocks looked
  like the gold takes A / B / C). Asked: colours = 'bright, a bit richer' (blue 2b7fd6, orange e08a1c, green 37a05c,
  purple 7d50c4, red d8432f; each with a darker lip); shape = 'show me all three'. ROUND 7 = the dashboard in 3 button
  shapes: A CUT CORNERS (pixel-stepped, lip painted inside), B SLIGHTLY ROUNDED (4px), C BANNERS (forked bottom, the 4
  menus) + SHIELDS (hero tiles). Source `make-ui-looks6.py` + `ui-looks6.css`; db `uiLooks6` (as before).
- AFTER ROUND 7 the user sent the ROUND 5 picture: 'can we go back to this?' -> the colour-block rounds (6, 7) are
  DROPPED; the page shows ROUND 5 again (navy + gold: A gold badges, B + crimson main, C gold dashboard, D + crimson
  main; `make-ui-looks4.py`, db `uiLooks4`). The user has not yet said WHICH of the four.
- PICK: B OF ROUND 5 (user: 'pick b but need to tweak them') = GOLD BADGES + CRIMSON MAIN BUTTON: navy panels with one
  gold line, thin top strip, 4 raised gold-rimmed eight-sided badges (no joining line), crimson main button with a gold
  rim and lip. Mock-up = `make-ui-looks4.py` take B (classes `L1 vB nd cr`). The tweaks are not said yet.
- PAGE BY PAGE (user: 'tackle each page one at a time'): order camp, squad, fight, reward, menu pages, pause /
  defeat / game over; per page: tweak the mock-up bit by bit, then build that page in the real game, then the next.
- CAMP, step 1 (user wants the TOP STRIP, BADGES and BOTTOM PANEL changed, the crimson main button stays; 'show me
  options' for all three): the page shows 3 options per part as cropped mock-ups. TOP: 1 three boxes, 2 bar with a
  crest, 3 tall bar. BADGES: 1 bigger, 2 plates with the name inside, 3 shields. PANEL: 1 low panel (button on the
  line), 2 framed box, 3 no panel. Source `make-ui-camp.py` + `ui-camp.html` + `ui-camp.css`; db collection `uiCamp`
  (docs `top` / `badges` / `panel` {pick '1'-'3'}, `general` {text}).
- CAMP PICKS (db `uiCamp`): TOP 3 (tall bar: face badge, name in the big font, gems in a dark box, gear badge),
  BADGES 2 (four tall raised plates, the name INSIDE the plate), PANEL 2 (framed box: gold line all round + a thin
  inner line, gap to the screen sides). Step 2 = the three together on one full camp mock-up (`make-ui-camp2.py`;
  db `uiCamp` doc `final` {pick 'ok'}, `general` {text}).
- CAMP MOCK-UP ACCEPTED (user: 'next page', no change notes). NOT BUILT IN THE GAME YET: the user chose to keep going
  with mock-ups page by page; the real-game build of the camp is still owed (offer it again, lesson of session 38).
- SQUAD (page 2): first draft in the camp's style (tall top bar: back badge, SQUAD n/3, SOUND box; framed box with
  CHOOSE 3 HEROES, RANDOM, tiles, crimson BEGIN DESCENT) + 3 options each: NAME LABELS (1 plain + gold line, 2
  gold-lined boxes, 3 raised plates), HERO TILES (1 eight-sided badges, 2 plates with the name inside, 3 square
  tiles). Source `make-ui-squad.py` + `ui-squad.css`; db collection `uiSquad` (docs `names` / `tiles` {pick},
  `general` {text}).
- NEXT: read `uiSquad`, combine the picks; then page 3 (fight screen) or the real-game build, as the user says on camp + squad only (lesson of session 38: a look that is fine
  in a mock-up can fail in action) before the other screens. Keep the speed rules (no masks, texts made once).

- Squad, full roster (user: 'show how it looks like full hero'): the squad draft and the 3 tile options now show ALL 10 heroes (5 x 2, 3 picked; heads cut from `squad-full.png`, a screenshot with 'unlock every hero' on). Plates option: 8 letters max, so BERSERK / NECRO / ALCHEM. Still waiting for the `uiSquad` picks.
- Squad PICKS (db `uiSquad`): **names 1** (plain names + short gold line), **tiles 1** (eight-sided badges). Combined on one mock-up by `make-ui-squad2.py` (doc `final`). NEXT: user's OK / notes, then page 3 (fight screen) or the real-game build (camp + squad), as the user says.
- Squad mock-up accepted ('next page'). REMEMBER for the build: the mock-up left out the **X beside each name** (send a hero back, as today); keep it, drawn in the new style (user asked 'how do you deselect').
- PAGE 3 = FIGHT (`make-ui-fight.py` + `ui-fight.css`, shots `fight-bare.png` + `tex-fight.json`): draft + 3 options each for TOP (1 floating boxes, 2 tall bar, 3 hanging sign) and HERO DOCK (1 hero cards, 2 one framed box, 3 open floor). Skill buttons = raised badges, red inside attack / green support, grey + seconds while recharging. db `uiFight` (docs `top`, `dock`, `general`). NEXT: read the picks, combine; then page 4 (reward sheet; `shots/reward.png` already taken).
- Fight PICKS (db `uiFight`): **top 1** (floating boxes), **dock 2** (one framed box for the squad). Combined by `make-ui-fight2.py` (doc `final`). NEXT: OK / notes, then page 4 (reward sheet).
- User on the combined fight mock-up: 'is the skill button gonna hang just like that?' -> `make-ui-fight2.py` now shows A (buttons on the box) vs B (each hero's two buttons in a dark sunken tray, `.well`); db `uiFight` doc `final` pick A / B.
- User: 'will there be animation for the skill box?' -> the mock-up's recharging skills are animated (`ui-fight.css` `.cv` dark cover drains bottom-up while the seconds count down, then `.fl` flash + icon pop = ready; loops). Planned for the real build too: press = push down, ready = flash + pop.
- User on the combined fight mock-up: 'feels cluttered right now, and unnecessary yellow'; on the top (floor box + 1X box + round pause): 'feels very imbalance, we need to simplify'. RULE for the FIGHT HUD: it must recede: little or no gold, no extra frames / trays / dividers / empty slots, balanced top. `make-ui-fight3.py`: 3 calmer takes (1 quiet raised, 2 quiet flat, 3 quiet + one gold line), top = floor as plain text in the middle, speed left + pause right as two equal boxes; db `uiFight` doc `calm`.
- Fight PICK: **calm take 1** (quiet, raised grey-blue rim, no gold), top = floor as plain text on the LEFT, **speed beside pause** on the right (two equal boxes). `make-ui-fight3.py` now builds this one final mock-up (doc `final`). NEXT: page 4 (reward sheet, `shots/reward.png`).
- Fight dock ENTRANCE ORDER (user: 'these button appear first before the bar behind it animate'): 1 panel rises, 2 skill buttons pop up one by one left to right (small overshoot, `skIn`), 3 health bars fill from the left + names fade in. Rule for every screen: a panel comes in BEFORE what sits on it.
- User on the quiet skill buttons: 'i dont understand what is this button, they have shadow or something?' (the dark lip read as a stray shadow). Now each skill button is ONE chunky key in its own colour (lighter top edge, clearly darker side under it); recharge cover stays inside the face.
- Then: 'so why is the shadow still there?' -> the skill buttons are FLAT now (no raised side / lip at all; light edge only; press = shrink a little + darken). RULE: no lip / drop side on the fight skill buttons.
- Then: 'i like the button how it looks just remove the shadow' -> FINAL skill button: grey-blue rim (#5a658f) + red / green face, FLAT (no band under it).
- Clarified: 'i like the side button raise looks, but I dont want the shadow' -> FINAL skill button (replaces the two lines above): grey-blue rim, red / green face, raised SIDE = one thick band of the same grey-blue under the face; NO darker band under that (that was the 'shadow'). Press = moves down 4px.
- User sent the picture: the pick is the **CHUNKY KEYS** (lighter edge + darker side in the button's own red / green; overrides the three lines above). The 'shadow' = the dark recharge cover squashed at the bottom of a recharging button. RECHARGE now: the whole face dimmed evenly + seconds count down, then flash + icon pop (no draining band).
- ASKED which part is the 'shadow': the user's answer = **'Dark band under buttons'**. FINAL skill button (overrides all the lines above): lighter edge in the button's own red (#c8525e) / green (#52a892), face #8a2c38 / #24685a, FLAT (no darker band under it); press = shrink a little + darken; recharge = even dim + countdown, then flash + pop.
- Corrected again (zoomed picture, 'just let the raise side button be, without the dark part'): FINAL skill button = light edge #c8525e / #52a892 all round WITH a thick band of that same light colour under the face (the raised side, face inset 2px 2px 8px); only the DARK band below it is removed. Press = moves down 4px. (Overrides the 'FLAT' line above.)
- Colours SWAPPED (user: 'the side raise darker color, the middle brighter'): face #c8525e / #52a892 (bright), edge + raised side #8a2c38 / #24685a (darker). Shape as the line above. LESSON (user was annoyed, 5 rounds on this): when a note on a small detail can mean two things, ask ONCE with the parts named / a zoomed picture before changing.
- TAP = CAST animation (user: 'when I clicked the button just lowered slightly with no extra animation'): push down, bounce back bigger with a bright flash + a ring spreading out in the button's colour, then even dim + countdown, then the ready flash + pop. In the mock-up a tap plays it with a 3 s countdown (`make-ui-fight3.py` CAST script, `ui-fight.css` `skCast` / `ring` / `skRdy`).
- User: 'i want a different thing, try do several animation. also just post the skill bar without the full screen' -> `make-ui-fight3.py` now shows ONLY the skill bar (cropped) x 6 TAP animations (1 push and ring, 2 jelly, 3 spark burst, 4 flip, 5 pressed in = stays down while recharging, 6 icon launch); db `uiFight` doc `tap`. RULE: when only a small part is being tuned, show just that part, not the full screen.
- TAP decided (user: 'no need extra animation'): a tap = the push down ONLY, then the even dim + countdown; no ring / bounce / sparks / ready pop. Skill ICONS centred on the button FACE (face = 2..46px of the 54px button, icon top 8px; they sat 3px high). Page now = the skill bar alone (doc `final`). FIGHT SCREEN DONE; NEXT: page 4 (reward sheet, `shots/reward.png`).
- PAGE 4 = REWARD SHEET (`make-ui-reward.py` + `ui-reward.css`, icons cut from `shots/reward.png`): only the window, 3 layouts (1 one framed window + three rows with a rarity strip, 2 three cards with a rarity band on top, 3 short rows, tap to open + TAKE IT = changes how picking works). db `uiReward` doc `sheet`. NEXT: read the pick; then page 5 (menu pages).
- Reward PICK (db `uiReward`): **layout 2** (three separate cards, rarity band on top with the name), no notes. NEXT: page 5 = menu pages (Heroes / Glossary / Leaders / Shop / Settings): ask which first.
- User: 'which hero gets?' -> `make-ui-reward.py` now shows BOTH steps in the picked card style: 1 choose a reward (three cards), 2 WHO GETS IT? (BACK box, the item card, one row per hero: face badge, name + Lv, green change line, picked row lit + ticked, crimson GIVE TO <HERO>). Flow unchanged from today (`docs/systems/rewards.md`).
- User note (db `uiReward` doc `general`): 'no red button, simpler button' -> GIVE is a plain flat box (navy, cream line, f20 text), no crimson, no glint. RULE: the crimson main button is for the big start actions (EXPEDITION, BEGIN DESCENT); in-run confirm buttons stay plain.
- User (picture of the hero rows): 'remove the golden' -> the hero faces on 'Who gets it?' stand plain on the row, no gold badge. PATTERN so far: gold only on the camp / squad windows; in-run screens (fight, reward) stay quiet.
- Reward page accepted ('Next page'). PAGE 5 = MENU PAGES (`make-ui-menus.py` + `ui-menus.css`; real screenshots of all six in scratchpad `shots/menu-*.png`, hero sprites cut from `menu-Heroes.png`): the six pages share one SHELL (back, title, tabs, boxes / rows); 3 looks shown on HEROES + SETTINGS: 1 camp style (tall bar, gold lines), 2 quiet (plain title, grey-blue lines, cream = selected), 3 quiet + gold title bar. db `uiMenus` doc `shell`. NEXT: read the pick; apply to the other four (Glossary, Leaders, Shop, Profile) only if the user wants to see them; then pause / defeat / game over.
- User on the 3 menu looks (annoyed): 'too much gold actually and the button remove the shadow'. STANDING RULES NOW (apply to every new mock-up without being told again): (1) NO dark band / lip under any button (the 'shadow'): buttons are flat; (2) gold is the exception, not the frame colour. Menu page now = 2 looks: 1 quiet (no gold), 2 quiet + gold ONLY on the selected thing; flat '< CAMP' back box, no bar. OPEN QUESTION for the build: camp + squad mock-ups (picked earlier) still have gold frames and lipped badges / main button; ask before building whether those should follow the new rules.
- Menu PICK: **look 2** (quiet + gold ONLY on the selected thing; flat '< CAMP' back box). NEXT: page 6 = pause / defeat (game over).
- PAGE 6 = PAUSE + DEFEAT (`make-ui-pause.py` + `ui-pause.css`; real screens in scratchpad `shots/pause.png`, `gameover.png`): one mock-up each in menu look 2 (flat boxes, gold only on the main choice RESUME / CONTINUE, red for GIVE UP + SQUAD DEFEATED). db `uiPause` doc `general`. NOT drawn: the run summary (GameOver scene) after CONTINUE, title page, Glossary / Leaders / Shop / Profile (follow the menu look). ALL SIX PAGES ARE NOW MOCKED UP; next = the user's OK, then the real-game build (ask first about camp + squad gold / lips, see OPEN QUESTION above).
- Pause + defeat accepted ('Pause page OK'). MOCK-UP PHASE DONE for 6 pages. Asked the user: should camp + squad be redrawn under the later rules (flat buttons, gold as exception) before the real-game build.
- User: 'Redraw camp & squad'. `make-ui-flat.py` + `ui-flat.css` (phone class `fl`): the picked camp + squad layouts with flat buttons (no band), grey-blue lines (#46507a / #5a658f), gold only on the selected (3 picked hero tiles, squad count), X box beside each squad name (send back). Two takes of the MAIN button: A flat crimson, B plain box + gold line + gold text. db `uiFlat` doc `main`. NEXT: read the pick, then the real-game build, one page per fresh session, camp first.
- Main button PICK: **A** (flat crimson). MOCK-UP PHASE COMPLETE.

### UI UPGRADE: THE FINAL SPEC (read THIS for the build; the bullets above are only the history)
Nothing is in the real game yet. Mock-up sources: `docs/proposals/skill-fx/make-ui-*.py` + `ui-*.css` (colours and sizes are in the CSS).
- **Rules for every screen:** navy boxes (#141a2e, lit #1b2240 / #24305a), grey-blue lines (#46507a, lighter #5a658f), cream text (#f4e6c4).
  Buttons are FLAT: never a darker band / lip under a button. Gold (#e8b84e) only marks what is SELECTED or the one main choice.
  A panel comes in BEFORE what sits on it. Never join buttons with a line. When tuning a small part, show only that part.
- **Camp** (`make-ui-flat.py`, take A): tall top bar (face, name big, gems in a dark box, gear), framed box at the bottom with the flat crimson
  EXPEDITION button (#a32e2e, edge #d2606a) and four plates with the name inside (HEROES, GLOSSARY, LEADERS, SHOP).
- **Squad** (same file): tall top bar (back, SQUAD 3/3, SOUND), plain hero names with a short line + a small X box beside each (send back),
  box with all 10 heroes as eight-sided tiles 5 x 2 (picked = gold rim), RANDOM, flat crimson BEGIN DESCENT.
- **Fight** (`make-ui-fight3.py`, `ui-fight.css`): top = FLOOR N as plain text on the left, speed + pause as two equal boxes on the right.
  Bottom = one plain navy panel; per hero two skill buttons, health bar, small passive icon (no frame), name, health number; item slots only
  when the hero has items. Skill button: bright face (#c8525e attack / #52a892 support), darker edge + raised side in the same colour
  (#8a2c38 / #24685a, side = thick band under the face, NO darker band below it), icon centred on the face. Tap = push down only.
  Recharging = face dimmed evenly + seconds; ready = flash + icon pop. Entrance: panel, then buttons one by one, then bars + names.
- **Reward** (`make-ui-reward.py`): step 1 three separate cards, rarity band on top with the name; step 2 'Who gets it?': BACK box, the item
  card, one row per hero (plain face, name + Lv, green change line, picked row lit + ticked), plain flat GIVE button (no red).
- **Menu pages** (`make-ui-menus.py`, look 2): flat '< CAMP' back box, plain big title, boxes with grey-blue lines; gold ONLY on the selected
  tab / setting names / value bars. Glossary, Leaders, Shop, Profile follow it (not drawn).
- **Pause + defeat** (`make-ui-pause.py`): menu look; RESUME / CONTINUE gold (main choice), GIVE UP + SQUAD DEFEATED red.
- **Not designed yet:** run summary after CONTINUE (GameOver scene), title page, special rooms, boss HUD, status chips.
- **Build plan:** one page per fresh session, camp first; colours / sizes into `src/config.js` + JSON, drawing through `entities/uiKit.js`.

### UI UPGRADE: WHAT IS BUILT (session 70, branch `claude/awesome-lamport-acgma0`, NOT on `main` yet)
User: 'build all the new UIs on a different build, on a new artifact'. Preview: (trial page deleted 2026-12-16; the main game page has this UI)
(the normal game page is untouched). Waiting for the user's OK before `main` gets it.
- **Theme**: `UI` + `UI.goldTheme` in `config.js` are the navy palette; `UI.oct` = corner cut. `SKILL_COLORS` = face + edge.
- **Kit (`uiKit.js`)**: `drawBox` (flat box: lit / sel = gold line / off / pressed), `drawOct` (cut corners), `backBox`
  (the small '< BACK' box) + `titleX`, `drawBandCard` (rarity band card), `squareButton` is flat (no lip).
- **Built per the spec**: camp (`BaseScene.drawUi`, `camp.json` ui), squad (`SquadScene`, `squad/squadGrid.js`: all 10 tiles,
  locked = dim '?'), fight HUD (`battle/hud.js`, numbers in `battle/shared.js` `SKILL_BTN` / `SLOT_HUD`, `pause.json` buttons),
  reward + 'Who gets it?' (`RewardScene`, band colours in `rarities.json` / `skillBooks.json` `frame.band`), Heroes list +
  Settings (menu look 2), pause window (`PauseScene`, `pause.json` window), defeat (`results.js` `showDefeat`, `defeat.json`).
- **Only the theme + the small back box** (not designed yet, ask the user): Glossary, Leaders, Shop, Profile, the hero page /
  Armoury inside Heroes (still a gold frame round the hero showcase; Shop / Leaders keep some old gold lines and red tags).
- **Untouched, not designed**: run summary (GameOver), title page, special rooms, boss HUD, status chips.
- Choices made while building (tell the user, easy to change): reward hero rows keep the item icons; the squad sound box says
  SOUND / MUTED; GIVE UP? keeps a red title.

### BEVEL (session 70, the user's pick A of 5 pressable samples: 'buttons and boxes need a tactile feel')
Every box, window and button is a RAISED TILE: a dark outline, a light edge on top + left, a dark edge on bottom + right
(`UI.bevel` in `config.js`; `bevelRect` in `uiKit.js`, used by `drawBox`, square `drawWindow`, `squareButton`; `drawOct`
bevels its face too). Pressed = the edges swap, the face darkens, and the label drops AND darkens (`UI.press.textAlpha`,
user: 'the text also needs to darken'). Disabled / `off` boxes and quiet windows stay flat. Gold (selected) and explicit
line colours replace the dark outline. Still no lip under a button. Samples: `docs/proposals/skill-fx/ui_button_samples.py`.
- Square corners everywhere (user, session 70): `UI.oct.cut` is 0, so camp and squad (EXPEDITION, the four plates, badges, hero tiles, BEGIN DESCENT) are square like the rest. Only the fight skill buttons keep cut corners (`SKILL_BTN.cut`).
- Squad screen (user, session 70): the hero row is back to 'the heroes you own + one ? tile' (it grows as heroes unlock; NOT all 10 tiles), and the names are back on their dark plate with the X button (the plain name + short line was dropped).
- BREATHING ROOM (user, session 70: 'not compact on one spot'): pages whose content sat bunched at the top now use the screen.
  Squad hero card: its boxes are measured once, then the free room above the button is shared out between them (`SQUAD_VIEW.card.spreadMax`).
  Glossary: chapter rows (`glossary.json` `chapters`), basics rows, bosses and statuses fit the page. Shop gem packs, Profile stats and
  hero picker, Settings card gap: bigger numbers in their JSON. Reward: `CARD_GAP` / `CARD_PAD` in `RewardScene.js`, 'Who gets it?' rows
  show the WHOLE hero again (not the face), and the confirm button is 72 tall (`BTN_H`).
- Fight HUD (user, session 70): NO navy bar behind the skill buttons (they sit on the floor), NO one-by-one entrance each floor (`showSlots` = the old plain 250ms fade), and deeper skill button colours (`SKILL_COLORS`: a23644 / 2f7d6a).
- **Reward with 4 cards** (3 items + Shared Potion): `showPick` makes the cards at the roomy spacing and, only when they
  would run off the screen, remakes them at the next tighter step of `CARD_FITS` (RewardScene.js).
- **Special room hint** ("Tap the fountain..."): plain outlined words on a faint dark strip, NO bevelled window (it read
  as a button; the thing to tap is the prop under the gold arrow). One place for all rooms: `startRoom` in roomMethods.js.
- **Squad screen, round 2:** the bottom box is only as tall as what is in it (`SquadScene.placeDock`, run after every
  `buildGrid`): tiles right under the hint, BEGIN DESCENT `beginGap` under them, so it moves up with one row and down
  with two. The SOUND word is now a square box with a pixel speaker (`SPEAKER` / `SPEAKER_MUTED`, X = muted), the twin
  of the back badge. No round shadow under the squad heroes (empty slots keep their faint ring and "+").
- **Glossary Basics:** 5 basics a page (3 pages), so an open basic never runs into the pager.
- **Squad screen, round 3 (no empty floor):** the bottom box sits on the screen's foot, as tall as its contents
  (`SquadScene.squadLayout` / `placeDock`); the squad + name plates stand `DOCK.nameGap` above it, and the back wall
  grows down so the gate stays `WALL_GAP` above the middle hero (a wall other than 200px gets its own floor texture,
  `floorTexture.js` key `-w<h>`). The test toggle (1 row <-> 2 rows) rebuilds the screen.
- **Run summary (Squad Defeated):** title lower (`gameOver.json` title.y 44, run card 92); hero heads smaller
  (headScale 3, fit the 56px box) and still (`freeze()`).
- **Camp + squad top bars lower:** `camp.json` ui.header and SquadScene `TOP`: h 90 (was 70), everything in them 18px lower (room above on phones;
  the TEST tab no longer covers the name).
- **ITEM TEXTS: THE LONG WORDING IS BACK, COLOURED WORDS STAY (user, later on 2026-12-25: 'go back first, but the colored text, keep it').** items.json has
  the full sentences again (new items: write them that way; `details` is not used by any item now, the code still shows it if set). The short
  texts of the next point are kept in git: commit `089110b1`, `src/data/items.json`. Only change to the old wording: Aid Kit 'heals them' (user's note).
- **SHORT ITEM TEXTS + COLOURED WORDS (user 2026-12-25: bring the session 77 text rewrite in):** items.json `description` = a few SHORT
  lines, one effect each (`\n`); `details` = the small print, NOT on the reward card, only on the Glossary's item card and the item
  list page; `perStack` short too. New items: write them the same way (test `item-text.test.mjs`). COLOURS: `src/data/textColors.json`
  = a colour per kind (ice, fire, electric, dark, poison, bleed, heal, shield, control, damage) + word rules (regex, tried in order;
  '400% Fire' takes the element's colour); `systems/textColors.js` `colorRuns()` splits a line; uiKit `colorStyle(str, style)` = the
  style for a SMALL text with those colours (still ONE picture). Used on the reward cards, the Merchant's offers and the Glossary's item card.
  Four wordy cards: RewardScene `CARD_FITS` ends with two `small` fits (2x icon, wider text; `line` = closer lines).
- Window line colours that mean 'can't be used' are listed in `uiKit.js DIM_LINES`; any other colour that is not `UI.line` draws as
  CHOSEN (gold). A new grey must be added there (2026-12-26).
- **Stutter check of every menu (2026-12-26, CPU 4x slower):** building a shader is not enough, a graphics card finishes it at its first
  DRAW: the first visit to Shop / Glossary pages paused 0.12-0.16 s. `drawAllOnce` now also draws one batch per picture count
  (`drawEachCount`, warmUp.js): 0.08 s or less, like a second visit. When measuring, WAIT for the title's loading to end
  (`Title.busy === false`); jumping past it skips the warm-up and shows freezes players never get.
- **Every menu page opened once (2026-12-26):** all 122 items, 51 enemies, bosses, statuses, basics, heroes + looks, runs, medals, pickers,
  windows; old and new save: no freeze over 0.2 s at CPU 4x. Fixed: two-line enemy names ran into 'Walks', the 12th BAD status fell off
  the screen, numbers over a million ran out of their cells (`runStats.js millions`: 12.3M).
- **Tidy round (2026-12-26, user: 'make these menus neater'):** every camp menu now shares `menuHead` (back box + big title beside it),
  `menuTabs` (open tab = lit + gold line, others dim) and `menuPager` (both arrows always there) from `uiKit.js`; same back box, side margin 24 and
  tab row in every layout (`menu-pages.test.mjs`). Exceptions: the Profile's main page (SEEKER box beside the back box) and the Shop (gem
  balance) have no title in that row. Gold line = selected / worn only: stages, cards and info boxes are plain. Glossary chapters = six plain boxes.
- **HERO PAGE, line-up (2026-12-26, user: 'a different layout that highlights the skins better'; layout 'okay'):** `scenes/heroes/scenePage.js`,
  numbers and words in heroPage.json `lineup`. A full-width picture (300 px high, user: 'reduce the size for the banner'), the hero big (6x) in
  one skin, the skins before / after small in the shade at both sides, not touching; swipe / tap a side / a tile / an arrow = look, only WEAR changes it (green
  dot = worn now). TWO TABS under it (2026-12-29, user: 'this is pack', 'two tab, stats and skins'): STATS = numbers at level 1, the records, DETAILS (only the
  worn skin in the picture); SKINS = name, all tiles in a 4 x 2 grid (never squeezed: more than 8 = pages of 8), WEAR. The open tab stays open. All 10 heroes use it; the old `heroPage` (banner + looks row) is gone.
- **Hero page pictures: MINIMALIST (user, third round):** `node scripts/art/hero-backs/make.mjs` -> `src/assets/scenes/<hero>.png` (98 x 75, shown 4x).
  One colour family per hero, a big disc behind them, ONE flat dark shape, plain ground; no texture, no props. NO CROSSES in the art (user, 2026-12-26). REFUSED before: bright
  detailed paintings ('entirely different game feeling'), dungeon rooms from the game's own wall and props ('still a lot', 'very samey as
  the camp'). User: 'good'. All 10 done: a new hero needs an entry
  in `BACKS` (its moon must not be a colour of the hero or a skin: the Mage's moon is GOLD since 2026-12-29, her purple hat vanished on a purple one; keep the shape at the sides, x 0-30 and 68-97, above row 38: the hero and the side skins cover the rest). The old small
  banners are kept in `docs/proposals/hero-banners/old/`. Drawing in the game: `entities/heroScene.js`.
  Review: `docs/proposals/hero-pages/heropages.js` + screenshots on the shared review page, notes in db `heropages1`.
