# Special rooms v2 mockups (session 77)

Pixel art and mockup scripts behind the review page (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN, picks in its db
`picks/rooms` and `picks/shrine`). Not game data yet: when the rooms are built, move the picked pieces into
`src/data/roomProps.json` (props + `decor.sprites` / `decor.rooms`).

- `art.json`: the Merchant (`M` body, `L` lantern), the old altar (`A`) and its coin (`C`); `[rows, {char: hex}]`.
- `shrines.json`: the 4 shrine ideas (`P` rows, shared palette `pal`). PICKED: Wheel of fortune = `wheel_base` +
  `wheel` (spins) + `wheel_pin`.
- `decor.json`, `decor2.json`: decoration sprites (`{ palette, rows }`, the same format as roomProps.json `decor.sprites`),
  new ones plus recolours (redBanner, greenBrazier, purpleRug...).
- `looks.mjs`: every room theme's item / glow / puddle layout (`LIST`, `EXTRA` = the 'full' versions) and the look-A
  transform `blend()` (no outer outline, inside lines floor-dark, 1-pixel floor shadow). `ui.mjs`: the Merchant / bet
  window mockups (built with uiKit). `shrine.mjs`: the shrine comparison. They ran against the dev server (scratchpad
  paths; not maintained).
