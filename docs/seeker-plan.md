# Seeker store + Solana plan (started 2026-12-24)

Status: step 1 built (2026-12-24), the rest is a plan. Facts marked (official) were read in Solana Mobile's docs source or their npm
packages on 2026-12-24. The rest is our design or still to test.

## What the user decided (2026-12-24)
- PAY: buy looks DIRECTLY (one wallet approval per look). No gems: the GEMS tab and gem balance go away.
- COINS: SOL and SKR.
- SEEKER OWNERS (Seeker Genesis Token, 'SGT'): a free exclusive skin, a profile banner + badge, and a once-a-day
  boost for one run (WHAT the boost does: not decided).
- FIRST RELEASE: free game + the Seeker perk + SOME skins. How many, and which heroes: not decided.
- KIV (user, 2026-12-24): GEMS and HOW WE MAKE MONEY are undecided ('still not sure how we handle monetization'). This puts the
  payment choices in this file (buy directly, SOL + SKR) on hold too: build no gems, prices or payments until the user picks.
  The shop's GEMS tab and the 500 gem prices are leftovers / placeholders.
- SKINS PER HERO (user, 2026-12-24): 6 each. AFTER launch: collab skins with other projects.
  - 2 SOLD: brand new characters. The 5 drawn so far are these (Dragon Knight, Lion Knight, Fox Trickster, Mushroom Sage, Pumpkin Reaper).
  - 1 SEEKER GENESIS (free for owners), for EVERY hero. It must stay THE HERO (own shape, face, weapon kind) in our medieval game,
    but the WHOLE outfit is one design in the look of the Genesis Token (a ball of polished teal metal in thick twisting bands,
    bright edges), not metal on some parts and old clothes on others. Outline = a darker teal, not near-black. REFUSED by the user: only a few added details; robots with light weapons ('did u forget what game are
    we in?'); whole new people ('i wouldnt even call it a skin, it's an entirely new character!'). User on the set: 'solid but need just bit more' = darker metal + more special: done
    (cape, bigger weapon and own headgear per hero; keep curls open, a closed curl with a bead looked like a one-eyed bird);
    APPROVED ('good to keep') and IN THE GAME, locked: `seeker: true` in shop.json, shown on the hero page
    (LOOKS, tag SEEKER, tap = try on), never in the shop or the deals. Step 4 (Seeker check) unlocks them by adding the ids to `progress.looks`. The token = the `SWIRL` sign in `scripts/art/skins/draw.mjs`.
    Read their brand rules before launch.
  - 2 more FREE types, unlocked by playing. TYPE 1 (user, 2026-12-24): 'a different kind of armor but the same level. not feeling too glorious
    not feeling to gimmicky' = another ordinary outfit, own colour and face kept, no gold / capes / jokes. (They were offered veteran, boss
    trophy, champion, rookie: none picked.) Round 1 (Footman, Cutpurse, Wanderer) refused, 'but u get the direction right'. Round 2 on
    the review page, two options each, each with a real SECOND colour (user: 'add another color for them too'; the hero's own colour stays too). Notes on it: Night Blade and Scholar KEPT but 'too samey' /
    'super less change'; Plate Knight's helmet and Shieldbearer's shield 'too same as normal'; Elder 'i dont get the head looks'. So: a free skin needs a
    clearly different helmet / hat, shield AND colours, still ordinary gear, facing the player. KEPT after round 3: Shieldbearer, Elder, Night Blade. Round 4 changes: Plate
    Knight (smaller face; flat = 'too flat', then 'too much shading': two tones + one shadow edge), Scholar (blue robe, no beard; the bare face was unclear, so a tall blue collar with yellow lines; NO pointed
    wide hat: with a dark face and glowing eyes it was 'too resembling FF' (Black Mage), so a puffy scholar cap with a tassel), Highwayman (no purple). Both options of a hero can be used (2 free skins each). All six: Knight Plate Knight / Shieldbearer, Rogue Night Blade / Highwayman, Mage Scholar / Elder (redrawn as a girl 2026-12-28, now "Seer").
    ALL SIX KEPT (user, 2026-12-24: 'Keep, draw the next 7'); `kept: true` in draw.mjs, NOT in the game yet. The other seven heroes, two each, are on the
    review page WAITING FOR A YES: Berserker Raider / Pit Fighter, Archer Hunter / Watchman, Samurai Ronin / House Guard, Cleric Herbalist / Pilgrim,
    Necromage Gravedigger / Crypt Monk, Warden Gatekeeper / Dungeon Keeper, Alchemist Apothecary / Brewer. User on these 14 (2026-12-25): 'most of these new
    skin i wouldnt pick because its super mundane design. But i like samurai house guard' = House Guard KEPT. New recipe = like him: a WARRIOR in one full
    matching armour set, bold colour + a little gold, helmet / mask with a clear shape, bigger weapon; never a townsman with a job. KEPT: Bone Lord
    (Necromage); Iron Boar (Berserker) 'good', only the shoulders and side tusks were unclear (redrawn: steel plates, a snout with the tusks at the front). Archer: goggles mask refused + new name = Skytalon (the hood is
    the hawk). New, waiting for a yes: Skytalon, Thornrose (Cleric), Dreadgate (Warden), Viper (Alchemist; user: black face, shiny yellow eyes). Dreadgate KEPT. Notes of
    2026-12-25 done and KEPT (user: 'Good.'), so all 13 of FREE SET 1 are kept and IN THE GAME (2026-12-25, `free: true` in shop.json; open in test builds, locked 'SOON' in store builds until the unlock rule is decided): Iron Boar (one right hand), Skytalon ('Maybe a face guard?'), Thornrose (white hair to pink), Viper. The 13 plain
    designs are deleted (git has them). Every skin: ONE right hand, on the weapon (`skins.test.mjs`). How to unlock them: OPEN. TYPE 2: OPEN.
  - ROUND OF 2026-12-28 (user: 'design more free skin and bought skin', then 'so have animal theme skin, i wanna see for everyone'): 14 drawn, on the
    review page WAITING FOR A YES, not in the game. ANIMALS, one per hero (`animal: true` in draw.mjs): Shellguard (turtle Knight), Raccoon Bandit, Owl Sage,
    Shark Raider, Hare Ranger, White Tiger (Samurai), Blood Bat (Necromage), Elephant Keeper (Warden), Moon Moth (Cleric), Octo Brewer (Alchemist).
    Others: Stormhorn (Berserker), White Crane (Samurai), Dune Stalker (Archer) = meant as free second skins; Deep Diver (Warden) = meant for sale.
    User on these animals: 'its too different than the lion and fox, those two looks like knights and assasins', and 'keep what u already done' = the 14 stay.
    ANIMAL SET 2 (`animal: 2`), 10 more beside them, also waiting: the HERO first (own armour, weapon, face), the animal is worn as helmet / mask / hood:
    Wolf Knight, Raven Assassin, Owl Magus, Bull Breaker, Lynx Hunter, Tiger Shogun, Swan Priestess, Bat Cultist (Necromage), Rhino Jailer, Hornet Brewer (was the Honey Brewer bee: 'bee is not cool yo') (bee Alchemist).
    OPEN: are the animals free or for sale (my offer: for sale, like Lion and Fox)?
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

## WHAT WE SELL (user, 2026-12-25)
- DECK with all store / money ideas (user asked, 2026-12-25; private): https://claude.ai/artifact/2g1RNmXFXND3G2if2osSzo. Keep it in step with this section.
- USER'S RULE: tokens are 'like services... you use it inside the game, and there is nothing to gain except the progress inside your game'; besides that
  'we're just gonna sell skins that they use inside the game that never have anything monetary in value that can be exchanged'.
- So: no cash-out, no trading, no selling on, of tokens, run items or skins. Skins are always sold as the exact one shown, never random.
- CLASHES with skins as normal cNFTs (those can be resold). Fits: a plain unlock tied to the wallet, or an NFT locked to its owner. Not decided yet.
- Not legal advice: paid rerolls are still 'pay for a random result' (Belgium is strict); read the store policy and ask someone qualified before selling them.
- TOKENS ARE NOT NFTs (user): reroll and resurrection tokens 'can just be inside the game'.
- NO LEADERBOARD (user: 'we don't need to make the leaderboard actually'); REMOVED 2026-12-26, QUESTS took its place. It was a SAMPLE board with made-up players.
- What this changes: nobody competes, so cheating only touches the cheater's own game, and sold tokens can be counted on the phone, WITHOUT a server.
  The price of that: bought tokens are lost if the app is deleted or the phone changes. Say so before buying; skins come back with the wallet.

## QUESTS PAGE = REPLACES THE LEADERBOARD (user, 2026-12-26): BUILT, see `docs/systems/quests.md`
- USER: 'Quest is okay.' Rewards: 'unlock progress for seekers skin', 'banners unlock', 'reroll tokens', 'skins, prolly need to make more free
  skin', 'ress token', 'All have progress'. Look: picked C (next reward big) of 3 (`docs/proposals/quests/`, db `quests1`).
- CONFIRMED (user: 'keep the floors'): Genesis skins by floors with that hero, 200 each.
- MY PICKS, not confirmed by the user: the other numbers; the Genesis Knight as a gift at once, the other 9 by floors (before: all 10 at once).
- OPEN: more free skins (offer: one more for each of the 7 heroes that have only 1 = 20 in all). An art job.

## REROLL TOKENS + SKIN PROGRESSION (user, 2026-12-25)
- USER'S IDEA: 'one token consume one reroll', 'reroll one time the items reward screen'; Seeker owners get them free, 'daily we can have like 5 times'
  (replaces the 'daily boost for one run'); monetization = 'reselling the reroll tokens to make their run way better'.
- CHANGED (user, same day): Seeker owners get 3 a day, not 5 ('3 daily is enough'). Everyone else can EARN rerolls: 'play enough games to unlock a
  free reroll if you don't buy it, or if you don't have the Seeker Genesis token'. DECIDED (user): 1 token per 50 floors cleared, added up over all runs, not per
  run played (else quick losses farm them); the save already counts `totalFloors`. Earned and bought ones keep; the 3 daily ones reset each day.
- PAID REROLLS stay in the plan (user: 'they are paying for the service to re-roll', not for the items). Shop words: 'shows 3 new item choices, once per
  reward screen', never 'win' / 'lucky'; rarity chances beside the button; policy + law check before selling is switched on.
- USER on skins: 'progression to unlock skin, like how many enemies you have to kill to unlock the next' = the free skins open by KILLS, one after the
  other. The save already counts kills per hero (`stats.heroRecords[id].kills`). Numbers: measure kills per run first, then propose.
- BUILT (2026-12-25): the free part of rerolls: earning, the REROLL button, the Seeker daily ones (off until the wallet check). See `docs/systems/tokens.md`.
  Measured (120 bot runs each, stopped at floor 80): 5 rerolls a run = average floor 55.9 > 58.7.
- MY PICKS, not confirmed by the user: boss rewards can be rerolled (same rarities), potion / book cards stay, at most 5 per run.
- BEFORE SELLING ANY: (1) it sells POWER, unlike skins: show it on shared runs. (2) Paying for a random result can count as a loot
  box: read the store policy and get advice on local rules, show the odds. (3) A phone-only count (and the phone's clock) can be edited: OK now
  that there is no leaderboard (see WHAT WE SELL). So: build the mechanic with free tokens first.
- BALANCE: rerolls make runs stronger: teach the smart player to use them and run curve.mjs before release.

## RESURRECTION TOKENS (user, 2026-12-25): BUILT, see `docs/systems/resurrection.md` (not sold yet)
- USER'S IDEA: 'after a game over... one more try, like a resurrection for go back to previous 5 floors'; it 'consumes token that we can sell' too.
  DECIDED: Genesis owners get it 'only 1 time a day, so they need to be mindful of their run when to use'; more = resurrection tokens sold in our store.
- Settled (offered by Claude, user: 'Build resurrection'): a true rewind with that floor's items, all 3 heroes back, once per run, a boss passed on the way is fought again.
- Selling it has the same 3 checks as reroll tokens, except that it is not a random result (so no loot-box question).

## WALLET ACCOUNT + cNFT IDEA (user, 2026-12-25; NOT agreed, talk first)
User: login with a wallet, a Seeker section on the profile, Solana help, decide what belongs to the account and what to the phone, and
'all of the skins can be turned into CNFTs'. Everything below is a suggestion, to go through with them.
- LOGIN: first screen = CONNECT WALLET or PLAY AS GUEST; guests can connect later on the profile. The game must stay fully playable
  without a wallet. Proof of login = the wallet signs a short message (free, no payment).
- PROFILE: today's page + a WALLET card (short address, DISCONNECT) + a SEEKER card (not found / ACTIVATE / ACTIVE, with the perks: Genesis
  skins, banner + badge, daily boost) + a '?' that opens the guides.
- GUIDES: what is a wallet, how to connect, what the Seeker perks are, what a cNFT skin is, 'we never ask for your secret words', wrong network / no
  internet, how to get your skins back on a new phone.
- ACCOUNT (wallet, seen on any phone): skins owned, Seeker perks. PHONE (the save): settings, tutorial, run in progress.
  TO DECIDE: name, banner, records, achievements, unlocked heroes. They follow the wallet only with a SERVER (or a backup file).
- cNFT = a cheap kind of NFT, made in large numbers (Metaplex Bubblegum, npm `@metaplex-foundation/mpl-bubblegum` 6.0.0). THINK FIRST, each to
  be checked in the official docs (developers.metaplex.com was not read):
  - SERVER: somebody must sign each mint, and that key can never be inside the app. So cNFTs probably end 'No server in version 1'.
  - FREE skins: the save can be edited on the phone, so anyone could claim them all without a server that checks runs.
    Suggested: free skins stay normal unlocks at first; only SOLD (and collab) skins become cNFTs.
  - GENESIS skins: a tradable one could be sold to people without a Seeker. Suggested: no NFT, just the token check
    each time (or one that cannot be moved, if that is possible).
  - TRADING: a player who sells the cNFT loses the skin, so the game must re-check the wallet and take it off.
  - Reading cNFTs needs a provider that supports them (the 'DAS' service), not every free one.
  - It touches money (minting costs, resale fees) = the KIV topic. Never promise value; read the store policy first.
- COSTS looked up 2026-12-25 (official pages): Cloudflare Workers free up to 100 000 requests a day, then from $5 a month; Helius (reads cNFTs) free
  with 2 lookups a second, then $49 a month; cNFT storage once: 0.34 SOL for 16 384, about 8.5 SOL for 1 million. User: 'not so sure
  yet, cant decide atm' = server and cNFTs are KIV; do the UI first.
- UI MOCK-UPS, ROUND 1 (2026-12-25, on the REVIEW PAGE, waiting for picks; answers in db `wallet1`): login A two buttons / B welcome window /
  C quiet corner; profile A two new boxes / B wallet tab / C adventurer pass; guest, signing, Seeker (found / active / none), help. Drawn with the
  game's own code (ROUND 2, user: 'seeker genesis logo is too big' = token half as wide; 'make it neater' = no box in a box, one column each for icons /
  words / buttons, a fact said once, help = '?' top right): `docs/proposals/wallet-ui/` (`mock.js`; `shoot.cjs` = pictures; `make-wallet-review.mjs` = the page). None is in the game.
- FIRST QUESTIONS (one at a time): 1. All skins as cNFTs, or only the sold ones first? 2. Is a small server OK (monthly cost)?
  3. Should records and unlocked heroes follow the wallet to a new phone? 4. What does the daily boost do?

## Steps (one per session, in this order)
1. DONE: **Looks worn in fights** (no crypto): WEAR / TAKE OFF, shown in camp, squad and fights (title-base.md 'WEARING').
2. **Android app, no wallet:** test app on a real phone: speed, sound, save, back button, offline.
   Needs `dl.google.com` allowed in the cloud environment.
3. **Connect wallet** (Settings > WALLET) on Solana's test network. Needs `api.devnet.solana.com` allowed.
4. **Seeker perk:** BUILT without the wallet (2026-12-25): page, badge, banner, Genesis skins, 3 rerolls a day (`docs/systems/seeker.md`). Resurrection too. Left: the real wallet check.
5. **Shop with SOL / SKR** on the test network: buy, restore, cancelled, no money, no internet, paid but the app closed.
6. **Skins:** the first 5 for sale are IN THE SHOP (2026-12-24), prices are placeholders (500 gems). Drawn in
   `scripts/art/skins/draw.mjs`, rules in docs/systems/art.md 'Hero skins'. USER RULE: never only a recolour.
   The Seeker set (10 heroes) is in too, locked. Next: the free types. Show new ones on the review page (CLAUDE.md, db `skins2`).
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
- Gamble Altar odds: DONE on 2026-12-24 (the sheet shows each bet's real chance).
- Publisher policy (https://legal.solanamobile.com/publisher-policy-web) was NOT read in full: blocked here. A search
  summary says the store terms forbid promoting tokens through the store: accept SKR, but do not advertise it in the listing.
- Taxes and local rules on crypto income: ask someone qualified.
- Keep the music credit (Title Theme, CC BY-SA 4.0) in CREDITS.

## Still open (user)
- The daily boost: DECIDED = reroll tokens, see 'REROLL TOKENS'.
- Which skins launch, and their prices.
- For each drawn skin: play-unlock, sold or Seeker? What does a player do to unlock the 3 play skins?
- Package name, website address.
