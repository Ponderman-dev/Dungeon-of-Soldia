# Batch-3 enemy art: 3 design OPTIONS per enemy (session 77)

The user picks one option per enemy on the review page; the picked one is then animated. So: 3 clearly DIFFERENT
ideas per enemy (silhouette, pose, colours), all finished and clean. Mobile auto-battler, portrait screen, dungeon floor.

## Output: one file per enemy, `docs/proposals/art-redraw/batch3-options/<id>.json`
```json
{ "id": "bogHag", "name": "Bog Hag", "zoom": 3,
  "options": [ { "label": "A", "idea": "one short sentence", "parts": { "<part>": { "x": 0, "y": -5, "w": 10, "h": 10,
      "anchor": [5, 10], "art": { "palette": ["0x4a2e80", "..."], "rows": ["..00..", "..."] } } } }, {"label": "B", ...}, {"label": "C", ...} ] }
```
- Character pixels: the FEET stand on y = 0 (bottom row of the lowest part ends at y = 0), the middle is x = 0.
  A part's box: centre (x, y), size w x h; `rows` = h strings of exactly w characters. x / y may end in .5 (odd sizes).
- `rows`: '.' = empty, '0'-'9' then 'a'-'z' = palette index. Palette = '0xRRGGBB' strings, at most ~10 colours per part.
- `anchor` = the turning point inside the part, in the part's own pixels from its top-left (neck for a head, hand for a
  weapon, shoulder for an arm/wing, middle-bottom for a body).
- Parts are drawn in the order listed (first = furthest back). `zoom`: 3 = drawn 3x in the game (normal), 2 = fodder.
- Check every option with: `python3 scripts/art/show-options.py docs/proposals/art-redraw/batch3-options/<id>.json /tmp/claude-0/s/251657611553/scratchpad/<id>.png 6`
  then LOOK at the PNG (Read tool) and fix what looks wrong. Iterate until each reads clearly at a glance.

## Part rules (so the picked one can be animated)
- HUMAN-SHAPED (archer, hag, caller, herald, paladin, revenant, fiend): exactly parts `body`, `head`, `weapon`
  (in that order). Chibi proportions like the existing enemies: head ~12-16 wide x 10-13 tall sitting one row into the
  body (~9-12 wide x 9-12 tall); the weapon held at the side of the body (x ~ +5), anchor at the hand. Total ~22-28 tall.
  A strong one (paladin, revenant, fiend) is bulkier, up to ~30 tall. Front view, facing the viewer (top-down game:
  heroes are BELOW the enemies). A raised weapon goes UP beside the head, never across the face.
- CREATURES: side view facing RIGHT is fine (the game flips it). Use a few parts with clear names (body, head, tail,
  legs..., wingNear / wingFar for flyers): limbs that should move must be separate parts. A creature that is one blob
  is one `body` part.

## Look (match the existing enemies: see docs/proposals/art-redraw/enemies-shaded-parts.json, e.g. hound, shaman, spider)
- Pixel art, no anti-aliasing, chunky readable shapes. Light from the TOP-LEFT: highlight on the top-left edges,
  the right / bottom side darker.
- OUTLINE = the darkest shade of the part's own main colour (not pure black); dark details may use a near-black #1a1020.
- 3-4 shades per material. Eyes / glowing bits in a bright accent so they read at small size.
- The Storm Wyvern (src/data/enemies.json `stormWyvern`, side view, blue, yellow lightning accents) is the approved
  style example for this batch.
- NO holy / golden-light themes (user rule). No copying any existing game's characters.

## The enemies (role -> design should SHOW it)
- rimeArcher Rimebone Archer, floor 30+: frozen skeleton archer, ice arrows (chill). Weapon = bow. zoom 3.
- bogHag Bog Hag, 40+: swamp witch who hexes (weakens) your strongest hero. Weapon = staff / ladle / fetish. zoom 3.
- stormCaller Storm Caller, 65+: electric caster, chain lightning. Weapon = staff / rod with a spark. zoom 3.
- doomHerald Doom Herald, 85+: dark herald that dooms a hero (a countdown curse). Weapon = bell / hourglass staff / horn. zoom 3.
- fallenPaladin Fallen Paladin, 60+ STRONG: a fallen dark knight, dark hits, shields its allies. Weapon = sword or mace + shield look. zoom 3.
- frostRevenant Frost Revenant, 90+ STRONG: frozen undead knight, chills and freezes. Weapon = big ice blade / axe. zoom 3.
- pitFiend Pit Fiend, 70+ STRONG: demon brute, burning fire hits, grows stronger as allies die. Weapon = cleaver / claws / chain. zoom 3.
- coilCrawler Coil Crawler, 45+: metal/brass centipede with electric coils, bursts when it dies. Side view. zoom 3, ~24-30 wide.
- glassWeaver Glass Weaver, 70+: crystal / glass spider, webs heroes. zoom 3, ~22-28 wide.
- abyssSpawn Abyss Spawn, 50+ FODDER: small dark abyss blob that splits in two when killed. zoom 2, ~14-18 wide.
- voidEye Void Eye, 60+: floating eye that shoots dark bolts and marks a hero. Flies. zoom 3, ~14-20 wide.
- soulLeech Soul Leech, 80+: blood-red flying leech that heals its friends with stolen life. Flies. zoom 3, ~16-22 wide.
- wyvernWhelp Wyvern Whelp, 55+ FODDER: a young Storm Wyvern (same family: blue, yellow sparks), flies, side view,
  facing right. zoom 2, ~18-24 wide. Parts like the Storm Wyvern: wingFar, tail, body, head, wingNear.

## The user's art rules from earlier rounds (docs/systems/art.md) - CHECK EVERY OPTION AGAINST THESE
1. ONE HAND ON THE WEAPON: the `weapon` picture carries its own hand / fist on the grip, so the BODY has NO arm or hand on
   the weapon side (the hand moves with the swing). The other arm stays on the body.
2. NO STICK ARMS: arms are thick (brutes ~6-8 px), end in a clear FIST or claw placed where it really goes; shoulder
   plates belong to the body. A weapon never floats apart from its hand.
3. A one-handed weapon lies SIDEWAYS in the fist / at the side, never held straight up in front; a raised weapon goes UP
   beside the head, never across the face.
4. BRUTES (paladin, revenant, fiend): hunched, head a little down, heavy; never 'cheer' poses with arms thrown up.
5. TOP-DOWN game: front-facing figures stand upright, no sideways lean or lunge in the drawing.
6. Faces: one clear mouth, readable eyes in a bright accent; no tiny noisy detail that turns to mush at 3x.
7. Sizes: human-shaped ~ hero height (the Knight); do not draw them tiny. Strong ones clearly bigger than the Knight.
8. Pixel perfect: whole pixels only, no anti-aliasing, no half-tone dithering noise; ONE shading language for the batch
   (light top-left, outline = darkest shade of the part's own colour).
9. Centred: the figure stands on x = 0 (its body centred), feet on y = 0.
