# Seeker owners: the perks (2026-12-25)

Plan and decisions: `docs/seeker-plan.md`. Rules: `src/systems/seeker.js`, page: `src/scenes/profile/seekerPage.js`, words /
icons / layout: `src/data/seeker.json`, tests: `scripts/tests/seeker.test.mjs`.

- **One switch:** `progress.seeker` (`isSeeker()`). NO WALLET YET: the later wallet check must set it (and clear it when the token is
  gone); until then only the TEST buttons do. Perks are never stored one by one: they follow the switch.
- **Genesis skins:** `ownsLook(look, progress)` opens `seeker: true` looks for an owner. WEAR ALL / TAKE OFF = `wearGenesis`.
- **Banner:** `genesis` in profile.json (`seeker: true`; `banners.js` hangs the token as the moon). Not an owner any more = `fixBanner`.
- **Badge:** the small token + a teal line on the profile card; in the camp's header beside the portrait (camp.json `header.token`).
- **Rerolls:** 3 free a day (`docs/systems/tokens.md`).
- **The token TURNS everywhere** (user): `genesisToken()` in `src/entities/genesisToken.js` (frames made once per size, speed =
  `spin` in seeker.json, light stays still); the big ones on the page also float.
- **Page:** Profile > SEEKER (top right). Store builds show it only to owners, until there is a wallet to connect. TEST builds have
  'PRETEND I OWN ONE' (they also open every skin, so there the skins never lock again).
- **Resurrection:** its row comes with the mechanic (not built).
