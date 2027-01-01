# Heroes

Counters (D3), hero passives, Hero kits v2.
Moved out of CLAUDE.md (2026-10-17). Keep this file up to date when the system changes.

- **"Every Nth attack" counters (D3):** a hero def can have a `counter` (`id, label, color, every` (4), `scope` 'self' | 'squad', `effect` 'empower' | 'heal', `firedLabel`, `strike {damageMultiplier, damageType}`, `apply` [status specs], `forceProcs`, `heal {percentMaxHp, attackMultiplier}`); handled in `BattleState.countBeats()` / `landAttack()`. It counts BASIC attacks that land (not skills, not item hits, not minions): scope 'self' = the holder's own attacks (Mage Spellweaver, Cleric), 'squad' = the attacks of every living hero together (Bard Rhythm). A dead holder counts nothing; the count is kept for the whole run (not reset between floors). On the 4th: EMPOWER = that attack also gets a free extra hit (`strike`) and debuffs (`apply`) on its target, `forceProcs` makes every on-hit item proc of the attacker go off for sure (the Mage); HEAL = the attack heals the lowest-health-% ally instead of hitting (percent of THEIR max health + attackMultiplier x the Cleric's attack), triggers no on-hit items, and if nobody is hurt it hits normally and the counter stays charged until somebody is. Shown ON THE HERO, no text: after the (N-1)th attack the holder's weapon shines with a pulsing orb in the counter colour (`Character.setGlow()`, set in `drawChips()` from `counterCount`), and when the Nth goes off (`beat` event with `fired` and `target`) the attacker flashes in that colour and a big burst (two rings, 8 rays, sparks, small shake) hits the target (around the attacker for a heal beat). No popup text for beats. No hero has a counter yet (they come in phase E). Tests: `counters.test.mjs`.
- **Heroes, one by one (phase E).** A hero def can have `passive: { name, description, procs: [...] }` (procs roll like item procs on his own attacks; `BattleState.refreshStats()` adds them with itemId `passive_<id>`), `counter` (D3) and `spawner` (D4). Skill targets: `enemy`, `allEnemies`, `self`, `squad` (every living hero AND minion); a skill can `cleanse: N` (each target loses N debuffs, a whole kind each, oldest first; debuffs = `debuff: true` in statuses.json). Old test skills Shield Bash and Guard stay in skills.json; mechanic tests use them through `noPerks()` in `scripts/tests/util.mjs` (which also strips perks and passives), real heroes are tested in their own file.
  - **HERO KITS v2 (user approved the proposal, built):** the first kits (E1-E10) are frozen in `scripts/tests/fixtures/heroes-v1-kits.json`; old mechanic tests use them via `kitsV1()` (util.mjs); the old skills (Ground Pound, Rally Cry, Fan of Knives, Rain of Arrows, War Cry, Crescendo, Ballad of Rest...) stay in skills.json for those tests. The real heroes now (tests `heroes-v2.test.mjs`; every number in the hero's `passive` / the skill in JSON):
    - **Knight** INTERCEPT (`passive.intercept`): an ally dropping under 35% is GUARDED for 3s (status `guarded`), the Knight takes 50% of every enemy hit on them (his thorns/Spite Mail reflect those), 8s cooldown (`tryIntercept()/interceptHit()`). SHIELD BASH (`knight_bash`: 140% + 1.5s stun). CHALLENGE (support, target allEnemies with `area` circle at the CASTER 150px: taunt 3s + `selfApply` +30 defense).
    - **Berserker** RAGE (`passive.rage`): his basic hits (+8, crits x2, lifesteal heals +8) and hits taken (+10) fill a 100 bar; full = FRENZY (buff +50% attack speed, 15% lifesteal, 6s; `gainRage()/frenzied()`), Bloodrage stays; during Frenzy every hit counts as the same target for Brawler's Streak. SAVAGE LEAP + `landSplash` (60% to enemies within 80px). BLOOD PACT (`selfCostPercent` 15, squad buff `special: lifesteal` 12% 6s; minions ignore special mods).
    - **Rogue** COMBO (`passive.combo` max 5, `hero.combo {uid, points}`, `addCombo()`): his landed basic hits on the SAME enemy, Quick Gloves double hits and debuff ITEM procs add points; Opportunist kept without the debuff-chance bonus. EVISCERATE (`finisher`: 60% + 60%/point; at 5: sure crit, `applyAtMax` Bleed, all on-hit items forced). SMOKE BOMB kept.
    - **Archer** STEADY AIM (not hit for 1.5s, was 3s) + `pierce` (`everyShot`: EVERY basic shot also hits the closest other enemy within 140px for 60%; was Marked enemies only). HEADSHOT (300% ranged, `ignoresArmor`, `bonusVs` mark x2, `triggersOnHit` = on-hit items + Fire Arrows go off). HUNTER'S MARK kept.
    - **Samurai** IAIDO (`passive.iaido`): every 3rd enemy hit on him is parried; any parried / blocked / dodged hit (not a Blind miss) is answered with a 120% counter-cut if the attacker is in reach (`counterCut()`, on-hit items roll). No more bleed proc. WIND CUTTER + FOCUS STANCE kept.
    - **Mage** REACTIONS (`passive.reactions`, while the Mage lives): any hero-side fire/ice/electric hit (items too) leaves an `element` status (4s); a different element reacts and uses it up: fire+ice STEAM (Blind 3s), ice+electric SHATTER (+50% on that hit), fire+electric OVERLOAD (60% fire to enemies within 110px) (`reaction()`, `reaction` event). Spellweaver counter removed. Rotation + Arcane Ward kept.
    - **Cleric** unchanged. **Necromancer**: a skeleton every 5-6s, cap 5, 2 at floor start (was 8-10s, cap 4, 1). **Alchemist**: Flask Barrage flasks splash 50% within 70px (`random.splash`); Mystery Brew throws 3 flasks (was 2) and healing flasks go to the most hurt heroes (`random.healsMostHurt`).
    - **Bard** SONGS (`passive.songs`, `hero.song` 'march' | 'ballad'): MARCH = squad +15% attack speed (`statUpkeep()`), BALLAD = squad +0.6% health/s (`songRegen()`); Conductor's Baton scales them. DISCORD (area circle 120 at the target: 40% + CHARM 2.5s = the enemy attacks the nearest OTHER enemy, `pickTarget()`; status `charm`, control + debuff). CHANGE SONG (`songSwitch`: toggles, burst = Ballad heal 8% / March +30% attack speed 3s). Rhythm counter removed.
    - Scene: `drawHeroHud()` = Rage bar under the Berserker's health bar (gold in Frenzy), combo pips under the Rogue's target, a note right of the Bard's bar (gold March / green Ballad); popups Intercept!, Steam!/Shatter!/Overload!, March!/Ballad!, Counter!, Frenzy!, Pierce!. Cast effects `shieldBash`, `challenge`, `bloodPact`, `eviscerate`, `changeSong` in skillFx.js. New status icons: guarded, charm, element.
  - New skill pieces (all data-driven in skills.json): `channel`, `random`, `rotation`, `debuffedMultiplier`, `bonusVs`, `doubleIf`, `healShare`, `heal`, `splash`, `chain`, `onKill`, `leap`, `projectile` kinds (knife, rain, note, crescent, fireball, darkbolt, holybolt), `target` 'lowestAlly', support skills can target an `enemy`.
  - **HERO KITS v3 (docs/hero-kits-v3.md, being built one hero at a time; tests `heroes-v3.test.mjs`, real data):**
    - **Alchemist** MAD BOMBER (built session 6): LOBBED SHOTS (`passive.lobbed`, replaces Catalyst): his basic attack is a
      flask (`lobbedShot()`): poisons the target (`apply`, poison only) and splashes `splashMultiplier` 40% on enemies within
      `splashRadius` 70px, poisoning them too; `attackSpeedPercent` -25 via `statUpkeep()`. Scene `lobFlask()` draws the
      green flask lob instead of an arrow. Skills `alch_barrage` (Flask Barrage, 5 POISON flasks only, 150% + poison each, splash 65% of that within 70px (was 90% / 50%, user 2026-12-22); user: no random debuffs) and `alch_brew` (Mystery Brew,
      4 flasks, 9s, heal 30%); the old `flask_barrage` / `mystery_brew` / `catalyst()` stay for the v1 fixture tests. FLASKS ONE BY ONE (user): `random.intervalMs` 250 = the first flask flies at once, the next every 0.25s (`hero.casting.flasks`, `tickCasting()` -> `throwFlask()`); the hero is busy until the last one, a stun stops the rest (like a channel), no Echo. Without `intervalMs` all flasks go at once (old skills). Sound cue `flaskBreak` (Kenney glass, pitch 1.6) when a flask lands, skill flasks and his basic lobs.
      review.mjs 3 all: avg floor 24.3 (last) -> 28.8 (5th of 10); after poison-only Barrage 27.1 (7th, within noise).
    - **SAMURAI / ARCHER (session 75, hero check):** new skill field `perLevel: { percent, max }` (skills.js `skillHit()`: +percent% damage per hero level,
      at most +max%). Wind Cutter 250% -> 180% +4% per level up to +40% (back to ~250% at level 11; he was ~1.5x the next hero on floors 1-10: 386 -> 338
      damage per floor there). Arrow Rain +5% per level, no limit (its share fell to ~5% deep); Archer attack 17 -> 19 (per floor 206 / 520 / 1310 -> 218 / 777 / 2146).
    - **CLERIC BATTLE HEALER (session 75, hero check, user's picks):** `grace.healPerLevelPercent` 4 = her own heals (Grace, Holy Nova) +4% per level
      (`clericHealScale()`); `grace.overhealBuff` = a heal of hers the hero did not need BLESSES them (+15% attack 5s, `clericHeal()`), and Grace no longer
      waits when nobody is hurt: it blesses the strongest attacker. Holy Nova = damage FROM the heal (`damageMultiplier` 0, `healSharePercent` 200).
      Attack 11 -> 14, growth 8 -> 10%. 120 smart runs, damage per floor (floors 1-10 / 11-25 / 26-45 / 46+): 75 / 143 / 182 / 167 -> 116 / 249 / 372 / 493
      (about half a damage hero early; her blessing on others is not counted). Tests at the end of `heroes-v3.test.mjs`.
    - **WARDEN JAILER (session 75, hero check, user's picks):** `passive.jailer`: +`damagePercent` 50 on every hit of his against an enemy with one of
      `statuses` (stun, freeze, chill, rooted, weaken, fear; in `strike()`); `lostControl` = control time of HIS that an enemy does not serve (a boss's
      `statusDurationScale`, or a break-free resist) hits it for `attackPerSecond` 1 x attack per lost second (`jailerLost()` in statuses.js, popup 'Punish!';
      stun / freeze / rooted / fear only, not chill). Attack growth 8 -> 10% per level. 120 smart runs, damage per floor (floors 1-10 / 11-25 / 26-45):
      128 / 317 / 728 -> 154 / 408 / 937. Still the lowest early by design (a control tank). Tests in `warden.test.mjs`.
    - **NECROMAGE LEGION v5 (session 75, hero check, user's design):** his passive keeps only 2 skeletons (`spawner.cap` 2, back 5-6s after one falls)
      that are a stronger KIND from set levels (`spawner.upgrades`: level 5 `skeleton_warrior`, level 10 `skeleton_knight`; picked in `spawnMinion()`,
      so they change at the next raise). Death Coil / Necro Crown still raise NORMAL skeletons (own cap). `legion.attackPerMinionPercent` 10 = his attack
      per minion of his alive (`statUpkeep()`); `legion.minionItemMultiplier` 1.2 = booster items he holds and the minions of his items are 20% stronger
      (caps are rounded down, never a part of a minion). Bone Sacrifice takes every minion of `family` skeleton. Why: a skeleton had 6 attack +3% per level,
      so the army did nothing deep. 120 smart runs, damage per floor (floors 1-10 / 11-25 / 26-45 / 46+): 191 / 486 / 886 / 1067 -> 236 / 775 / 1408 / 1924.
      HERO CHECK (session 75, user: 'some heroes hit too low'; he was the weakest attacker, 163 damage / floor on floors 1-10 vs 200-420):
      attack 15 -> 22 (slow kept, hits hurt more), `lobbed.splashOnHit` = on-hit items roll on every splashed enemy (like Volley arrows),
      `lobbed.poisonPerLevelPercent` 4 = ALL his poison +4% per level (statuses.js). 120 smart runs: per floor 163 / 401 / 625 / 987 -> 215 / 632 / 1169 / 1351 (floors 1-10 / 11-25 / 26-45 / 46+).
    - **WARDEN (replaces the Bard, user's pick "Jailer"; hero id `warden`; it was `bard` until 2026-12-25, `systems/oldIds.js` turns the old id into the new one in saves, run codes and Studio designs):** melee
      tank who protects by locking enemies down (NO taunt, NO reflect: that is the Knight). SHACKLES = a `counter`
      (`passive.counter`, every 4th landed basic hit, `effect: empower` with no strike): ROOTED 1.5s + Weaken -35% 4s.
      ROOTED (new status, control + debuff, icon in statusIcons.json): can't walk (`move()` skips it), still attacks what
      is in reach. CHAIN HOOK (`chain_hook`, target `farthestEnemy` = `farthestFoe()`: the tapped/ordered enemy, else the
      farthest one): 160% + stun 2s (user), 8s cooldown + `pull {gapPx, ms}` (`pullTo()`: the knockback slide towards him; bosses are never
      pulled; `pull` event). LOCKDOWN (`lockdown`, area circle at the caster 150, 10s): Weaken -30% + 2 Chill, 4s. Perk IRON
      GRIP (special `controlDuration` %, squad-wide): control statuses the heroes put on ENEMIES last longer
      (`applyStatus()`). Hero page `heavyChains` (Chain Hook stun +1s) replaced `massCharm`. Old Bard kit frozen in
      `scripts/tests/fixtures/bard-v3-kit.json` (`bardV3()` in util.mjs); its code (songs, lute, hymn, charm) stays.
      Stats 140 health / 18 attack / 10 defense / 8 resist. TUNED (review.mjs 4 all x2): first try ~24.9 (last) ->
      ~29.0 (mean ~29.9, middle of the pack). Tests `warden.test.mjs`. Menu colour iron grey 0x9aa0ac. KIV (user): his shop skin is still the Bard's "Jester" (shop.json), redo it when the shop is worked on. LOOK (first draft, drawn in code, user can refine in the Studio): hooded jailer, iron shoulders, leather jerkin with
      a chain across it, gold keys at the belt; WEAPON = a chain hook held UP like a sword (user: 'up from the start'),
      point facing out, drawn with 2-px lines (1-px lines lose pixels when the weapon turns). Height 24. SHACKLES CHARGED (3rd hit landed): no glow; the counter's `readyLook` (liftPx 13,
      outPx 1.5, bob 1px, no turn; user: 'like he is extending his arm') makes the hook rise high, ready (`Character.setWeaponReady()`, set in hud.js `drawChips()`). Skill effects still borrowed (Chain Hook = shieldBash, Lockdown = challenge).
    - **Bard** (OLD, replaced by the Warden) BATTLE HYMN (built session 6): `passive.hymn.squadItemMultiplier` 1.35 = squad items (items.json `type: 'squad'`:
      War Banner, Jolly Banner, Spotter's Lens, Last Stand Banner) x1.35 while he lives (`squadItemMult()` -> 7th arg of
      `computeHeroStats()`, which multiplies those items' effect factor: proc chances, specials, Last Stand shield/attack).
      LUTE (`passive.lute`): every `everyMs` 10s of a floor's fight (`hero.floor.lute`, `tickLute()`) a random boost for the
      squad for 5s: Attack +20% / Speed +20% / Defense+Resist +30% / Regen 1.5%/s (`lute` event: name popup + ring per hero).
      SONGS v3 (`songs.first` + `durationMs` 5000): no song at the start; Change Song plays March, then Ballad, in turn, each
      for 5s (`hero.nextSong`, `songLeft`, `tickSong()`; `song` event with song null when it stops). MARCH also makes squad
      ITEM procs `procChancePercent` 25% likelier (`marchProcs()` in `rollProcs`, not passive procs); BALLAD makes item heals
      `healPercent` 25% stronger (`balladHeal()` inside `regenAura().factor`, the same factor the Cleric's aura uses).
      DISCORD cooldown 13 -> 8s. review.mjs 3 all (x2): avg floor ~25 -> 27.1 / 25.8.
    - **Archer** VOLLEY GUNNER (built session 6): Steady Aim + pierce REMOVED from her (the `steadyAim` code stays, unused by
      real heroes). VOLLEY (`passive.volley`, `volley()` at the end of landAttack): every `every` 4th basic shot also fires at
      `arrows`-1 = 2 other enemies (nearest to her target), +`perQuiver` 1 per Quiver of Plenty; each arrow is a full strike
      that rolls her on-hit items; count `hero.volleyCount` kept for the run. ARROW RAIN (`arrow_rain`, replaces
      Headshot; `headshot` stays in skills.json): channel 6 waves of 60% every 333ms on a circle 110 that follows her target,
      cooldown 10s, `waveOnHit` = every wave rolls her on-hit items on each enemy hit (in `fireWave()`).
      Balance: review.mjs 3 all avg floor ~25 (old kit) -> ~24.3, still LAST; her share of squad damage 46% -> ~29% (lost
      the 60% pierce on every shot and Steady Aim). Tried: volley 4 arrows, every 3rd, rain 70%: little change in review
      (runs end at the floor-20 boss, where volley has no 2nd target). User: leave her as is for now (try in game first). Then user: attack speed a bit higher -> base attackEfficiency 100 -> 115: avg floor ~24.3 -> ~25.3.
    - **Mage** ELEMENTALIST (built session 6): ELEMENT CYCLE (`passive.elementCycle` ['fire','ice','electric'],
      `cycleElement()` after each basic strike): `hero.hitType` = the element of her NEXT basic shot (landAttack + the
      scene's arrow look read it), so her own attacks react every 2nd shot; REACTIONS kept as they were (`passive.reactions`).
      ROTATION + CHARMS (`mage_rotation`; old `elemental_rotation` stays): `charm: { item, damagePercent, splashPercent,
      radiusPercent, jumps }` per copy the MAGE holds (`charmed()` inside `currentSpell()`): Kindling = Fireball +30% (and
      splash), Frost Charm = Nova +25% damage and radius, Storm Charm = +2 Chain jumps; Chain Lightning now has
      `chainJumps` 4 (was: through ALL enemies). ARCANE WARD + TEAM ELEMENTS (`mage_ward`, `teamElements.durationMs` 5000):
      `state.teamElementsMs`; while it runs every squad hit without an element leaves a random one (in `reaction()`).
      review.mjs 3 all (x2): avg floor ~26 -> 26.8 / 26.9 (mid-pack).
    - **Knight** IRON WALL (built session 6): INTERCEPT REMOVED from him (code stays). GRUDGE (`passive.grudge`,
      `addGrudge()` on every thorns / Spite Mail / Mirror Buckler reflect): +1 charge per reflected hit up to `maxStacks` 20;
      his next skill with `grudgeCharged` is +`perReflectPercent` 10% per charge, then charges reset (`grudge` events; scene:
      orange bar under his health bar, gold when full). DEFENSE BASH (`defense_bash`, old `knight_bash` stays): damage
      multiplier 1 + `defenseMultiplier` 3 x defense / attack (in `skillHit()`), 1.5s stun, 9s. CHALLENGE unchanged.
      CHALLENGE BUFF (user, 2026-11-28, after a floor-40 Brood Mother loss where the Knight took no more hits than the
      Cleric): radius 150 -> 200px, taunt AND its +30 defense 3s -> 4.5s (13s cooldown kept). review.mjs 3 all: knight
      29.0 -> 29.6 avg floor (cleric still 1st 31.9), overall mean 28.2 -> 28.1, Brood Mother won 35/57 -> 40/59.
      review.mjs 3 all (x2): avg floor ~29 -> 29.4 / 29.2 (unchanged, 3rd-4th).
    - **Berserker** BRAWLER (built session 6): RAGE / Frenzy / Bloodrage REMOVED from him (code stays). BLOODTHIRST
      (`passive.bloodthirst`, `tickBloodthirst()`): below `belowPercent` 50% health `hero.thirst` = +`attackPercent` 40% attack
      (statUpkeep) and lifesteal x`lifestealMultiplier` 2 (afterHit); LINGERS `lingerMs` 3s after he heals back above.
      SAVAGE LEAP v3 (`brawl_leap`, old `savage_leap` stays): 350% to the target + `landSplash` 350% within 90px,
      `procBoost` 2 = every enemy hit rolls his on-hit items at x2 chance (`rollProcs` ctx.chanceMult). BLOOD FEAST
      (`blood_feast`, replaces Blood Pact): himself +50% lifesteal for 4s, 12s cooldown. Cast effects: skillFx.json maps the
      new ids (defense_bash, mage_rotation:FN, mage_ward, brawl_leap, blood_feast) to the old recipes.
      review.mjs 3 all (x2): avg floor ~30 (2nd-3rd) -> 27.9 / 27.9 (mid-pack).
    - **Rogue** COMBO STRIKER (built session 6): COMBO + Opportunist REMOVED from him (code stays, `eviscerate` stays).
      DIRTY FIGHTING: `passive.procs` 15% onAttack Bleed (silent) + `passive.dirtyFighting.missPercent` 20: an enemy he
      has debuffed (`enemy.debuffedBy` Set of hero uids, filled in `applyStatus` for any debuff from a hero) misses 20% of
      its attacks on HIM only (`extraMissPercent` opt -> computeDamage's blind roll). MULTISTRIKE (`multistrike`): a
      ONE-ENEMY channel (skill `target: 'enemy'` + `channel` = every wave hits `ch.aimUid`, the next target if it died):
      5 waves of 50% every 120ms, `waveApply` Bleed, `waveOnHit` = on-hit items each hit; 7s cooldown. Smoke Bomb kept.
      review.mjs 3 all (x2): avg floor ~30 -> 28.9 / 31.7 (still 2nd).
      ROGUE TONE-DOWN (2026-11-24, user picked 'B'): he was 1st (~33-34) because DODGE stacks, not damage (switch-off
      test: perk -8, own evasion -8, Smoke Bomb -6.5, miss passive -5 floors; crit/bleed ~0). Shadow Step perk +10 -> +5
      evasion (growth 0.25 -> 0.125), Smoke Bomb squad +30 -> +20 evasion, Dirty Fighting missPercent 20 -> 10.
      review.mjs 4 all: rogue 32.8 (1st) -> 29.6 (4th; cleric 30.9, samurai 30.1, knight 29.7). Archer still last (~24).
    - **Samurai** ONE-STRIKE MASTER (built session 6; USER KEPT the wide Wind Cutter slash instead of the design's one perfect
      cut): IAIDO v3 (`passive.iaido`): every 3rd hit parried; parried/blocked/dodged hits get a 120% counter-cut with
      `counterCrit` = sure crit (his crit damage), on-hit items roll once (not twice); `evasionFlat` +10 (statUpkeep).
      WIND CUTTER v3 (`wind_cutter3`, old `wind_cutter` stays): band slash 250%, `sureCrit` (skillHit +100 crit), no Armor
      Break, `killCooldownCutPercent` 60 = a kill cuts the cooldown (popup 'Perfect Cut!'). COUNTER STANCE (`counter_stance`,
      replaces Focus Stance): 4s `parry` only (no next-attack crit); while it is on, counterCut() ignores reach and throws
      the hit back (crescent projectile when far). review.mjs 3 all (x2): avg floor ~27 -> 30.0 / 29.8 (3rd-4th).
    - **Cleric** HOLY BATTLE-HEALER (built session 6): MENDING (base regen aura + every-4th-attack heal counter) REMOVED.
      GRACE (`passive.grace` + `regenAura` with base 0 / heal items +25%): every `everyMs` 5s of a fight (`hero.floor.grace`,
      `tickGrace()`) she heals the most hurt hero (8% + 1x attack, x aura factor; waits charged if nobody is hurt);
      LOOK (session 40): the Grace `flask` event has `grace: true`, BattleScene calls `ch.bless()` = her `bless` clip if drawn, else hop + staff raised high + short gold glow (`BLESS_MOTION` in config.js; skipped during a skill wind-up), then the gold mote flies.
      `clericHeal()`: a heal on SOMEONE ELSE gives HER `selfBuff` +20% attack +20% attack speed 4s. HOLY NOVA (`holy_nova`,
      `holyNova()`): heals the most hurt hero (12% + 1x attack, x aura factor) and every enemy within 110px of THAT hero
      takes holy damage = 60% + 25% of the heal (no on-hit items); `wave` event draws the zone; cast effect `holyNova`
      (skillFx.js, golden ring). SANCTUARY (`sanctuary`, replaces Divine Shield): most hurt hero gets a 25% shield + 3%/s
      regenBoost for 5s. review.mjs 3 all (x2): avg floor ~34 -> 35.2 / 34.7 (still TOP).
      TONE-DOWN (user picked 'Light' of 4 tested options): heal items +25% -> +10% (`regenAura.healMultiplierPercent`),
      Grace every 5s -> 7s, Holy Nova heal 12% -> 10%: avg floor -> 32.4 / 32.8 (still 1st, rogue ~31). Tested and NOT
      chosen (avg floor): no heal-item bonus 33.2; Grace 8s 33.0; self buff +10% 34.8; health 85 34.4; weaker Sanctuary
      34.3; no bonus + Grace 8s 30.9; that + Holy Nova 8% 30.3. Her healing carries squads; Sanctuary/self buff barely matter.
      Then user: make her FRAGILE: health 100 -> 80 (growth 4 -> 3%), attack 14 -> 11, defense 5 -> 2: avg floor -> 27.9 / 26.6
      (mid-pack; squads with her die earlier, so every hero's average dropped ~1).
    - **Necromancer** (shown name NECROMAGE since session 47; id stays `necromancer`) LEGION MASTER (built session 6): LEGION (`passive.legion` + the old `spawner`): his skeletons get
      +`perLevelPercent` 3% health/attack per Necromancer level (`refreshMinionStats`); squad minion boosters he holds
      (Bone Charm, Whistle, Grave Dust, Necro Crown cap) count x`minionItemMultiplier` 2 (`minionBoost`); every minion that
      dies gives each living Necromancer a Soul up to `maxSouls` 10 (`gainSoul()` in `minionDied`; purple bar under his
      health bar). DEATH COIL v3 (`death_coil3`): 250%, `soulBonusPercent` 20 = +20% per Soul, spends all; a kill still
      raises a skeleton. (User, later: `onKill.withinMs` 2500 = the hit MARKS a survivor (`unit.raiseMark`) and it also raises a skeleton if it dies
      within 2.5s, whoever kills it; `atVictim` = the skeleton rises WHERE THE ENEMY DIED, not next to him; `raiseOnKill()` in minions.js, once per enemy.) BONE SACRIFICE (`bone_sacrifice`, replaces Bone Ward; cast effect = boneWard): all his skeletons
      die (killUnit: Grave Dust explodes them, each is a Soul), every living hero gets a shield of 5% + 6% per skeleton
      for 6s. review.mjs 3 all (x2): avg floor ~28 -> 27.3 / 27.0 (mid-pack).
    - ALL 10 v3 KITS BUILT (session 6). Last review (x2): rogue ~31.4, samurai ~28.4, cleric ~28.4, knight ~27.7,
      necromancer ~27.2, berserker ~26.8, mage ~26.6, alchemist ~25.4, bard ~25, archer ~23.5; mean floor ~27.
  - **HERO PASSIVES v4 (user, 2026-12-18: "some passives are too complex"; tests `heroes-v3.test.mjs`, real data).** Old v3
    passives frozen in `scripts/tests/fixtures/heroes-v3-passives.json` (`passivesV3()` in util.mjs, used by
    `heroes-v2.test.mjs`); their engine code stays. Rogue, Samurai, Berserker, Archer, Warden, Alchemist unchanged.
    - **Mage ARCANE POWER** (`passive.arcanePower {attackPercent 15, maxStacks 5}`, 10 -> 15 tested 32.0 -> 31.5 (no real change: short fights build few stacks); user KEPT 15 ("later floors she will dominate": longer fights = more stacks); user, after Splash Surge tested weak:
      'a reward from casting skills'): every skill she casts (attack or support) adds a stack, `hero.floor.arcane`, read by
      `statUpkeep()` (+10% attack each, max +50%); shown as a purple icon with the stack number by her status icons (`arcane` in statusIcons.json; was the popup 'Arcane xN!'); the stacks end with the floor (BattleState
      spawnEnemies refreshes her stats). REPLACES Element Cycle + Reactions: her shots are plain fire now. Arcane Ward
      lost Team Elements (shield + resist only). SPLASH SURGE (first v4 try: next 3 attacks splash 50%) was built,
      tested weak (mage 30.8) and removed.
    - **Knight GRUDGE** (`grudge {fromHitsTaken, perStackPercent 5, maxStacks 20}`): every enemy hit that LANDS on him
      (not dodged) is a charge (`addGrudge(target, events, 'hit')` in strike()); reflects no longer count (they used to be
      the only source, so without reflect items it did nothing). Next Defense Bash +5% per charge, max +100%.
    - **Cleric GRACE**: the self-buff after healing others is gone (heal items +10% and the 7s heal stay).
    - **Necromage LEGION**: skeletons + Souls only. The level growth moved onto the minion (`holderLevelPercent` 3 on the
      skeleton in minions.json, read by `refreshMinionStats()`, same strength); minion items no longer count x2 for him.
    - Balance (review.mjs 4 all, before -> after): mean floor 34.6 -> 33.3; mage 35.3 -> 30.8 with Splash Surge (9th of 10) -> 32.0 with Arcane Power (8th; same run: samurai 37.1, cleric 36.3, knight 35.0, mean 33.6), cleric
      37.2 -> 34.1, necromancer 36.2 -> 34.0, knight 36.9 -> 36.5. Not tuned further yet.
