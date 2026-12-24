# Seeker store + Solana plan (started 2026-12-24)

Status: step 1 built (2026-12-24), the rest is a plan. Facts marked (official) were read in Solana Mobile's docs source or their npm
packages on 2026-12-24. The rest is our design or still to test.

## What the user decided (2026-12-24)
- PAY: buy looks DIRECTLY (one wallet approval per look). No gems: the GEMS tab and gem balance go away.
- COINS: SOL and SKR.
- SEEKER OWNERS (Seeker Genesis Token, 'SGT'): a free exclusive skin, a profile banner + badge, and a once-a-day
  boost for one run (WHAT the boost does: not decided).
- FIRST RELEASE: free game + the Seeker perk + SOME skins. How many, and which heroes: not decided.
- SKINS PER HERO (the user's feeling for the start, 2026-12-24): 3 unlocked by playing, 2 sold, 1 for Seeker Genesis owners
  = 6 per hero, 60 for 10 heroes. AFTER launch: collab skins with other projects.
  Suggested, not agreed yet: launch with a smaller first batch and add the rest in updates.
- The shop still sells LOOKS only, never power.

## How it will work
- **Android app:** Solana Mobile's own `solana-mobile webshell` tool (official): an Android project that shows our web
  build and lets wallets open. Replaces the older Capacitor idea: a community project reports the wallet library
  cannot connect from Capacitor without its extra plugin. Bubblewrap / TWA wrappers break wallets (official).
- Changes the template needs for a game (seen in its code): it loads a WEBSITE, so pack the game inside the app to play
  offline; remove pull-to-refresh and pinch zoom; lock portrait; allow sound without a tap; Android back button =
  the game's back. TO TEST FIRST: wallet connect with the game packed inside.
- **SAVE WARNING:** the save is tied to the web address the app uses inside. Choose it once; changing it later loses
  every player's save.
- **Wallet:** `@solana-mobile/wallet-standard-mobile` 0.5.1+ (official requirement) + `@solana/kit`. New libraries:
  load them only when the player taps CONNECT, so the game starts as fast as today. The game must be fully playable with
  no wallet.
- **Seeker check:** `@solana-mobile/skr-genesis-token` (official). The token is one per phone and can only move between
  that user's own accounts.
- **Buying:** one payment from the player to our shop wallet, tagged with the look's id. OWNED = the game finds that
  payment on the blockchain and checks who paid, how much, which coin. RESTORE on a new phone does the same.
  Never mark a look owned from the save alone; the save is only an offline copy.
- **Prices:** SOL and SKR move against the dollar. Start with fixed coin amounts in `shop.json`, changed by an update.
  Restoring must accept old prices too.
- **No server in version 1.** What that means: a clever person can edit their own phone to fake a skin, badge or boost.
  Nobody loses money, so that is fine. It is NOT fine for prizes or an online leaderboard: those need a server that checks a
  signed message and remembers each token's mint address (official advice for rewards).
- **Reading the blockchain** needs a provider ('RPC'). Its key is visible inside the app, so use one that can be limited.

## Steps (one per session, in this order)
1. DONE: **Looks worn in fights** (no crypto): WEAR / TAKE OFF, shown in camp, squad and fights (title-base.md 'WEARING').
2. **Android app, no wallet:** test app on a real phone: speed, sound, save, back button, offline.
   Needs `dl.google.com` allowed in the cloud environment.
3. **Connect wallet** (Settings > WALLET) on Solana's test network. Needs `api.devnet.solana.com` allowed.
4. **Seeker perk:** badge + banner, then the free skin, then the daily boost.
5. **Shop with SOL / SKR** on the test network: buy, restore, cancelled, no money, no internet, paid but the app closed.
6. **Skins:** draw the launch skins (the 9 in `shop.json` are stand-in recolours).
   USER RULE (2026-12-24): a skin is NEVER only a recolour, it has new shapes (head, body, weapon). First 5 drawn by hand:
   `scripts/art/skins/draw.mjs` NOT in the game yet. PICKED by the user: Lion Knight, Fox Trickster, Mushroom Sage, Pumpkin Reaper (Necromage) (`picked`).
   Round 3 on the page: two knight-helmet heads for the Dragon Knight (user: 'more knight helmet, like davion') and Seeker Knight,
   a first FREE skin. USER RULE: free skins = a subtle change to the same hero, not an entirely new concept. The user
   picks keep / change / drop on the review page (CLAUDE.md, db `skins2`): read it first, then put the kept ones in the shop.
7. **Store page + legal pages**, HELP text about wallets, a tiny real-money test, then submit.

## Store checklist (official)
- Account at https://publish.solanamobile.com (email), publisher profile, then ID CHECK (KYC). No app can be added before it
  is approved.
- A public website about the game or developer, plus a terms page and a privacy page, each on its own https page.
- A NEW wallet used only for publishing, with a little SOL. Needed for every later update.
- A package name, for example `com.<studio>.soldia`. Can NEVER change.
- A signed release APK. The signing key is needed for every update: keep 2 backups, never in this repo or in chat.
- Icon 512x512 (no transparency), banner 1200x600, 4-8 screenshots (same size, 1080+ px), name max 25 letters
  ('Dungeon of Soldia' = 17), short description max 50 letters.
- Review: usually 3-4 working days.
- Shop income goes to a SEPARATE wallet, not the publishing one.

## Before launch: check these
- **Gamble Altar shows false odds:** the sheet says 50 / 50, the real chances are 75% / 65% / 45%. Only health is bet, never
  money, but in a store app that takes crypto, a legendary bet that is worse than shown is a trust risk. Suggest: show the
  real chances, or make it really 50 / 50. USER DECIDES.
- Publisher policy (https://legal.solanamobile.com/publisher-policy-web) was NOT read in full: blocked here. A search
  summary says the store terms forbid promoting tokens through the store: accept SKR, but do not advertise it in the listing.
- Taxes and local rules on crypto income: ask someone qualified.
- Keep the music credit (Title Theme, CC BY-SA 4.0) in CREDITS.

## Still open (user)
- What the daily boost does. Suggested: ONE extra reward reroll or one extra starting item choice, not raw attack / health.
  Boosted runs must be marked before any online leaderboard.
- Which skins launch, and their prices.
- For each drawn skin: play-unlock, sold or Seeker? What does a player do to unlock the 3 play skins?
- Package name, website address.
