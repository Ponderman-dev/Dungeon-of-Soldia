# Publishing to itch.io (dev notes)

The playtest build is ONE html file with no test buttons (no TEST buttons, no 'unlock every hero' toggle).
Players' saves (best floor, unlocks) live in their own browser, so every player starts fresh.

## 1. Make the file
1. `npm run build:itch` -> makes `itch-page.html` in the project folder.
2. Rename a copy of it to **`index.html`** (itch.io looks for that name).
3. Zip it: right-click `index.html` -> Compress / Send to -> Compressed (zipped) folder.
   The zip must have `index.html` at the top, not inside a folder.
4. Before uploading: open `index.html` in your browser and play a little (title -> camp -> squad -> a fight).

## 2. First upload (new project)
On itch.io: your profile menu -> **Upload new project**.
- **Title:** Dungeon of Soldia
- **Kind of project:** HTML
- **Uploads:** upload the zip, then tick **"This file will be played in the browser"**.
- **Embed options:**
  - Viewport: **390 x 844** (the game's own size; it scales to fit any size, so 360 x 780 also works).
  - Tick **Mobile friendly**, orientation **Portrait**.
  - Tick **Fullscreen button**. Leave "Automatically start on page load" OFF (a Run button lets sound and input
    start cleanly).
  - Leave "SharedArrayBuffer support" OFF and scrollbars OFF.
- **Genre:** Strategy (or Role Playing). **Tags:** roguelike, auto-battler, pixel-art, dungeon-crawler, mobile.
- **Visibility:** for a playtest choose **Restricted** (only people with a password or invite) or **Draft**.
  Switch to **Public** when you are ready.
- Save. Open the page and play it once on your phone too.

## 3. Updating the game later
1. Change `"version"` in `package.json` (e.g. 0.1.0 -> 0.2.0); it shows in the title screen's bottom right corner,
   so testers can tell you which build they played.
2. Repeat step 1 (build, rename, zip).
3. On the itch.io project: Edit game -> Uploads -> **Replace** the old zip (or upload the new one and delete the
   old one), keep "played in the browser" ticked, Save.
4. Optional: post a devlog (itch.io Devlog tab). Drafts live in `docs/devlog/` (one file per update).

## What playtesters will see (current build, 0.2.9)
- 0.2.9 (2026-12-25): Gamble Altar: legendary bet wins 25% (was 45%), the bet sheet shows each bet's real odds, tidier layout.
- 0.2.8 (2026-12-22): 14 new deep-floor enemies, Merchant room + Gamble Altar, 8 heroes changed, no dead items, redrawn
  enemies, fixes. Patch notes: `docs/devlog/2026-12-22-v0.2.8.md`.
  FINAL 0.2.8 zip (same day, user: 'this one counts 0.2.8'; replaces the earlier 0.2.8 zip) also has the review fixes:
  boss bar on a second run, bonfire goes out with the floor, GIVE UP after a win, a run cut off mid-way still counts,
  'Floor cleared' waits for the last hit to land, enemies enrage after 90s in a normal fight.
  Third 0.2.8 zip (2026-12-22, replaces both earlier ones): + the new Gamble wheel (prize-coloured star slices, black
  skull slices) and its hidden chances (rare 75%, epic 65%, legendary 45%; the sheet says 50 / 50).
- 0.2.7: BOTH 0.2.5 branches together (two sessions each made a different 0.2.5 zip on 2026-12-18): the tutorial
  (with the white glove) + the reward screen freeze fixes.
- 0.2.6: the tutorial's touch dot is now a pixel WHITE GLOVE (tapping and dragging). (tutorial zip line)
- 0.2.5 (tutorial zip): HOW TO PLAY tutorial on a new player's first run (camp, squad, floors 1-5; floor 4 is a Treasure
  Room): 14 tips that spotlight what they explain and show the tap / drag, SKIP TUTORIAL on every tip.
- 0.2.5 (speed zip): no freezes around the reward screen (shaders built at loading, the item name + count numbers reuse a
  ready-made font, lighter new texts), the session 74 items (Dark Spirit, Eclipse Idol, Grave Frost...).
- 0.2.4: speed pass (fights, menus, loading makes more pictures up front), smaller music, pop-up words made
  consistent (Miss! / Immune! / Revived! ...), the store / itch builds no longer carry the test tools.
- 0.2.3: new GAME OVER screen (one page: damage share, a card per hero with head portrait, stats, items with copies,
  bosses, a RUN CODE with a COPY button), Knight's Challenge 200px / 4.5s, bigger skill book buttons ('Enhance <skill>').
- NOTE (2026-12-05): upload ONLY this zip (one index.html). The project / source zip shows a black screen on itch.
- 0.2.1: a LOADING bar before the title (no first-visit stutter), smoother page slide-ins, SKILL AIM starts on INSTANT
  (a skill fires at once at the usual target; TAP = tap the enemy too, in Settings > GAME).
- Title screen (forest from above) -> tap -> the camp, a random unlocked hero walks in.
- Camp: EXPEDITION opens the squad screen; HEROES (hero pages with banners, records, try-on looks), GLOSSARY,
  LEADERS, SHOP (looks; gems not for sale yet), profile and settings.
- Music: title / camp, squad, battle floors (RPG 8 + 10 taking turns), bosses; sound effects everywhere.
- Runs, unlocks and best floor are saved in the player's browser (clearing site data resets them).

## Good to ask testers
- Which floor did you reach, and what killed you?
- Was anything confusing (tap to focus, drag a hero onto an enemy)?
- Did it run smoothly on your phone (which phone / browser)?
