# Proposal pages (art direction, not game code)

Pages Claude built to show the user ideas BEFORE they go into the game. They are published on claude.ai;
the files here are their source so a new session can keep editing them. Nothing in this folder is loaded
by the game.

REMOVED in the cleanup session (already in the game, nothing used them; still in git history and on their published
urls): the sprite proposal page, the old 72-icon item page, the enemy proposal page, SCREEN REVIEW, UI STYLE, skill
icons, the 'New item effects' page. Session 51: the UI CONCEPTS mock-ups (session 43, all rejected: Party Cards, Clean Glass, Retro Handheld, JRPG Windows, Dungeon Stone, 16-bit Tactics).

Session 68 cleanup: built pages are not kept in git any more: `bosses-kits-sounds/page.html` (832 KB, built by hand,
its sources stay; the page is still at its url and in git history) and `minion-proposal.html` (run
`node docs/proposals/build-minions.mjs` to make it again).

FOLDERS NOT IN THE TABLE BELOW: `art-redraw/` = the REDRAWN ART, still in use (scripts/art/apply-redraw.mjs,
boss-anims.mjs and enemy-anims.mjs read its `*-parts.json`; see docs/systems/art.md): do not delete.
`hero-banners/` = make-banners.py (the old small hero banners, now in `hero-banners/old/`). `music/`, `floor-rooms/`, `item-sheet/` = sources of
finished review rounds.

| Page | Published at | Source |
|---|---|---|
| ITEM REVIEW (all 86 items + notes; replaced the old 72-icon page at the same url) | https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef | built from the game's live data by `node docs/proposals/item-review/make-item-review.mjs <out.html>` (`item-review/template.html`; real framed icons via `framedIconPixels`, NEW = not on the old page). Declares `db`: ROUND 3 (new items' looks, session 28) notes in `notes3`; ROUND 2 (item optimization, session 24) notes are in collection `notes2` (doc = item id, `{note, name, updatedAt}`; doc `_general` = the big general box at the top): read them with ArtifactData `list`. Round 1 notes (all applied) stay in `notes`. Republish to the same url, omit `capabilities`. The old 72-icon page source (`item-icons.html`, `icons-template.html`...) stays here for history. |
| Minion sprites (8 minions, old block vs new) | https://claude.ai/artifact/2BpJkQAsqqxBjnKcEibJpL | `minion-proposal.html`, built by `node docs/proposals/build-minions.mjs` from `minion-designs.mjs` (designs + `toGame()`) and `minion-template.html` |
| PUZZLE ROOMS (6 playable puzzle ideas, user: 'fck that number puzzle') | https://claude.ai/artifact/HdFydkPMrAzb2W2um8mWrn | `puzzles/`: `node docs/proposals/puzzles/make.mjs <out.html>` (template.html + sprites.js from game data). Declares `db`: collection `picks`, doc per puzzle id (mimic, runes, braziers, beam, ice, picture) `{keep}`, doc `note` {text}. Republish to the same url, omit `capabilities`. |
| (NOW: NEW ENEMIES REVIEW (session 77, batch 3: one card per enemy playing its clips, Knight for size, what it does, floors; `make-enemy-review.mjs <out>`, db `enemies3`: doc per enemy id {verdict 'good'/'change', text}, `general` {text}). Before: ITEM ICON STYLE TRIAL (session 71, round 10: 6 icons TODAY vs variations of the OLD icons redrawn balanced and tidy (exactly centred, shared palette; the 1-pixel shadow band and the 1-pixel own-colour edge are both added by exact rules, never by hand; round 10 rows: K black outline / E colour edge), `make-icon-styles.mjs <out>`, db `iconStyle10`: `pick` {pick}, `general` {text}; rounds 1-5 rejected, 6 = colour edge picked, see the script header + git history). Before: ITEM ICON SHEET (session 71, every item icon today at reward-card size by rarity, tap = LIKE / REDO, `make-item-icons.mjs <out>`, db `iconPicks`: doc per item id {mark}, `general` {text}). Before: UI OLD vs BUILT vs UNIFORM (session 70, every screen 3 times + a note box each, `make-ui-compare.py <shots dir> <out>`; shots = Playwright from `main`, the UI branch, and `main` + only the branch's `config.js` / `uiKit.js` = the UNIFORM proposal; db `uiCompare`, docs = shot names + `general` {text}; on top: 5 pressable BORDER + BUTTON STYLES A-E, `ui_button_samples.py`, pick in doc `buttonsPick` {text}, note in `buttons`). Before: UI CAMP + SQUAD REDRAWN page (session 69, `make-ui-squad.py` + `ui-squad.css`, db `uiSquad`; camp picks combined = `make-ui-camp2.py`). Before: UI CAMP part by part (session 69, `make-ui-camp.py` + `ui-camp.html` + `ui-camp.css`, db `uiCamp`). Before: back to UI LOOKS round 5 (navy + gold, `make-ui-looks4.py`, db `uiLooks4`), the user's choice after rounds 6-7. Before: UI LOOKS round 7 (session 69, 3 button shapes, `make-ui-looks6.py` + `ui-looks6.css`, db `uiLooks6`). Before: UI LOOKS round 6 (session 69, square colour blocks, `make-ui-looks5.py` + `ui-looks5.css`, db `uiLooks5`). Before: UI LOOKS round 5 (session 69, navy + gold, `make-ui-looks4.py` + `ui-looks4.css`, db `uiLooks4`). Before: UI LOOKS round 4 (session 69, 4 mixes of looks 1 + 2, `make-ui-looks3.py` + `ui-looks3.css`, db `uiLooks3`). Before: UI LOOKS round 3 (session 69, 5 looks from reference games, `make-ui-looks2.py` + `ui-looks2.css`, db `uiLooks2`). Before: UI REFERENCE BOARD round 2 (session 69, 13 games, `make-ui-refs.py` + `ui-refs.html`, db `uiRefs`). Before: UI LOOKS round 1 (session 69, 4 looks on camp + squad, `make-ui-looks.py` + `ui-looks.html`, db `uiLooks`). Before: ENEMY SPRITES OLD vs NEW (session 67, `make-sprite-review.mjs`, no picks, replaced the Music Board showing). Before: LOGO IDEAS round 3, 16 ideas A-Q added to the logo (sword, tower i, eyes O, gate, banner, wings...), `make-logo-ideas.py`, db `logo3`. Before: LOGO STYLE REVIEW round 2, smaller logo with simple shine in 10 colours A-J (logo-finish.py STYLES), `make-logo-review.py` + `logo-review.html`, db `logo2` (round 1: `logo`): docs `style` {pick, text}, `general` {text}; usage in the script's header. Before: WARDEN REVIEW, skill looks + icons, `make-warden.mjs`, db `warden`) SKILL EFFECTS DEMO (Knight: today vs new CALM 3-beat look, v3 no abstract shapes, CHARGE/RELEASE/IMPACT; user picked name style B floating name) | https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN | `skill-fx/`: `node docs/proposals/skill-fx/make.mjs <out.html>` (demo.js = the scene + recipes in character pixels, reads game data/effect code; bundled by vite.config.js; Press Start 2P inlined). Declares `db`: collection `notes`, docs `name` {pick 'A'/'B', text}, `look:defense_bash` / `look:challenge` {verdict 'ok'/'change', text}, `general` {text}; Rogue added (`look:multistrike`, `look:smoke_bomb`, plays the game's own rogue recipes). Republish to the same url, omit `capabilities`. |
| STUDIO UI mock-ups (session 34: simpler Draw screen + new 6-canvas SHEET tab; not published, PNGs only) | - | `studio-ui/`: `mock.html?view=draw` / `?view=sheet` (fake page, loads `data.js` = game sprites as pixels), `mock-draw.png`, `mock-sheet.png` |
| ART PILOTS (session 43, KIV: round 1 = 3 styles 'too similar', round 2 = big detailed vs mascots, never sent) | - | `hero-art/pilot-round1.py`, `pilot-round2.py` (`python3 <file> <out.png>`) |
| HERO ART directions (session 34, KIV: 20+ looks for Knight/Mage/Archer; not published, PNGs only) | - | `hero-art/`: `styles.html?only=<keys>` (all drawings as letter grids + outline/shading renderer; keys in its STYLES list, e.g. `cur,ks,ksn`), `data.js`, one PNG per round (`styles-ksn.png` = the user's own 3 knight sketches) |
| Hit effects (animated) | https://claude.ai/artifact/6N97in7zepDMZcMgbJJrYF | `hit-effects.html`, rebuilt by `node docs/proposals/build-effects.mjs` |

## Hit effects page
- `fx-engine.js`: tiny pixel engine (stage 120x64 drawn at 3x, `makeG()` drawing helpers: px, rect, disc,
  ring, line, bolt, text (3x5 font), pop (floating number), burst, rays, slash, fly, sprite, shadow).
  `prepSprite(pal, rows, flip, isCore)` + `U(sprite, x, y)` = ANCHORS: every sprite is placed by its BODY
  centre (weapon pixels ignored) and effects aim at `u.x / u.mid / u.top / u.y` and `front(u)`. Never
  nudge effects by hand-picked pixels (that was the "slightly to the side" bug).
- `fx-effects.js`: the FULL set (72): hits, statuses, item procs, hero skills. Freeze = `iceRecolor()`
  (the sprite itself turns to ice from the feet up, outline = ice rim) + `crystals()` growing out of the
  outline. Deaths use `dying()` + `deathPuff()`. Rings/discs that fade with `1 - q` are guarded so they
  never show before their moment.
- `fx-simple.js`: the SIMPLIFIED suggestion (section "Simplified"): kit of 8 pieces, one hit recipe in 5
  colours, item procs = the item's icon pops over the holder (`iconPop()`, icons from itemIcons.json),
  minor debuffs share one look + a tag, only the top status loops, one DoT number per second.
- `fx-icons.js`: STATUS ICONS section (Risk of Rain style): gallery + one enemy / heroes demos + two icon stress
  tests (one row, rows of 3). Icons live in `src/data/statusIcons.json` (7x7 incl. outline, same format as
  itemIcons.json), made by `make-status-icons.mjs` (5x5 designs + auto outline). Not used by the game yet.
- `fx-stress.js`: stress test, 5 enemies x 5 debuffs: full vs simplified (colour pips) vs tap panel.
- To publish: run the build, copy `hit-effects.html` to the scratchpad and publish it to the SAME url
  with the Artifact tool (read the live page first if the tool asks; it is this same file).
- To check visually: Playwright screenshots of the page, or draw each effect at a few times into a
  contact sheet (every card exposes `cards[i].fx.draw(g, t)`).

## Bosses, hero kits & sounds (proposal, not built)
Page: https://claude.ai/artifact/C7SHzkoUvkxRdV2ryMV8L2 . Source in `bosses-kits-sounds/` (`template.html` + `sprites.js` boss pixel art DSL + `content.js` bosses/sounds + `heroes2.js` kits v2 and skill books; `page.html` = the built page (no longer in git, session 68) with hero art from heroes.json and CC0 uisfx menu sounds inlined). VERSION 2 (after the user's notes): bosses every 20 floors (20-160), hero kits v2 with item synergies ('Loves' + 'Item hook') and a defensive tool for 9 of 10 heroes, SKILL BOOKS (pick 1 of 2 pages, up to 3 per skill, free book after bosses, FORBIDDEN swap pages), sounds = real libraries (Kenney CC0 base, Sonniss GDC bundle + Freesound CC0 for magic/monsters, uisfx CC0 menus playable on the page; the sites are blocked from the cloud machine: add kenney.nl / freesound.org to the environment's allowed domains or upload the packs). Waiting for the user's decisions.

VERSION 3 (same page): bosses, hero kits v2 and the Organic menu sounds are BUILT. Skill books v3 (not built, waiting for the user): small STAT pages (+8% power, -8% cooldown, -15% wind-up, +15% duration; max 3 per skill) and universal MODIFIER pages any hero can put on any skill (2 slots per skill, a third replaces one): Inks (Poison/Bleed/Burn/Chill x2), Hunter's Ink, Blood Price, Siphon, Cyclone, Ricochet, Aftershock, Titan, Bulwark, Purify, Roar, Gravecall, Rally, Concussive, Overcharge, Reckless, Desperate, Hasty. Blue book = 3 pages (mostly stat), golden book after each boss = 3 modifiers. Hero-specific and FORBIDDEN pages are dropped. Edit script: `bosses-kits-sounds/books-v3-edit.py` (applied to the built `page.html`).

## Item review round 3 (session 28: the 21 new items' looks)
The ITEM REVIEW page (row above, same url) now opens on 'New items' with a real-fight clip on each new item that shows
something. Clips: run vite from the scratchpad (e.g. port 5177), `node docs/proposals/item-fx-review/record.mjs <dir> 5177
[clipId...]` (each clip = a floor-6 fight, items given with chance pushed up, cropped to the fight area x2). Item -> clip
map + caption: CLIPS in `item-review/make-item-review.mjs`. Build `node docs/proposals/item-review/make-item-review.mjs
<dir>/item-review.html`, publish with `root` = <dir> and files clips/* (clips NOT in git). Notes: db collection `notes3`.
(The old 'New item effects' url above briefly held a first clip-only version of this review; not used.)
- `no-crosses/`: BEFORE / AFTER page (https://claude.ai/artifact/JPiDALBfRssZAGwD7G5cHx) of the skills that still showed the old hero sprites, and of the crosses taken out of the art (2026-12-26; only a plus with a longer bottom counts, equal plus signs stay).
