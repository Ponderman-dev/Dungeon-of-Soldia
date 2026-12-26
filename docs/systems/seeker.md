# Seeker owners: the perks (2026-12-25)

Plan and decisions: `docs/seeker-plan.md`. Rules: `src/systems/seeker.js`, page: `src/scenes/profile/seekerPage.js`, words /
icons / layout: `src/data/seeker.json`, tests: `scripts/tests/seeker.test.mjs`.

- **One switch:** `progress.seeker` (`isSeeker()`). NO WALLET YET: the later wallet check must set it (and clear it when the token is
  gone); until then only the pretend wallet and the TEST tools do. Perks are never stored one by one: they follow the switch.
- **Genesis skins:** earned one by one with quests (`quests.md`; the Genesis Knight is a gift at once), kept in `progress.looks`, usable only while
  the switch is on (`ownsGenesis`). WEAR ALL / TAKE OFF = `wearGenesis` (the ones they have).
- **Banner:** `genesis` in profile.json (`seeker: true`; `banners.js` hangs the token as the moon). Not an owner any more = `fixBanner`.
- **Badge:** the small token + a teal line on the profile card; in the camp's header beside the portrait (camp.json `header.token`).
- **Rerolls:** 3 free a day (`docs/systems/tokens.md`).
- **The token TURNS everywhere** (user): `genesisToken()` in `src/entities/genesisToken.js` (frames made once per size, speed =
  `spin` in seeker.json, light stays still); the big ones on the page also float.
- **Page:** Profile > SEEKER (top right). Store builds show it only to owners, until there is a real wallet to connect.
- **CONNECT WALLET** (user: on the profile, under the card; also on the perks page): `src/scenes/profile/walletView.js`, rules
  `src/systems/wallet.js`. The save keeps only the public address (`progress.wallet`). PRETEND for now, TEST builds only: the window offers a
  test wallet with or without a Seeker; perks come and go with the wallet. The real one replaces the window's choices (seeker-plan.md step 3).
- **Resurrection:** 1 free a day (`docs/systems/resurrection.md`).
