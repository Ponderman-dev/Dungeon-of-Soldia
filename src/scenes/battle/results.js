// Part of BattleScene (mixed into its prototype at the bottom of ../BattleScene.js; `this` is the scene).
// After the fight: win, hero speech lines, the reward sheet, giving items / pages, loss and the defeat window (docs/systems/rewards.md).
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../../config.js';
import { drawWindow, drawBox, uiText, uiButton } from '../../entities/uiKit.js';
import allHeroDefs from '../../data/heroes.json';
import combatRules from '../../data/combat.json';
import rarities from '../../data/rarities.json';
import rewardRules from '../../data/rewards.json';
import * as sfx from '../../audio/sfx.js';
import dialogue from '../../data/dialogue.json';
import { pickSpeech, clearSpeech } from '../../systems/dialogue.js';
import { rollChoices } from '../../systems/rewards.js';
import bookData from '../../data/skillBooks.json';
import { maybeAddBook, bossNumber } from '../../systems/books.js';
import { loadProgress, saveProgress, recordRun, unlockedIds, checkpointRun, clearPendingRun } from '../../systems/progress.js';
import { endTutorialRun, tutorialOn } from '../../systems/tutorial.js';
import { newRunStats, finishRun } from '../../systems/runStats.js';
import { packRun } from '../../systems/runShare.js';
import { version } from '../../../package.json';
import profileData from '../../data/profile.json';
import achievementData from '../../data/achievements.json';
import questData from '../../data/quests.json';
import shopData from '../../data/shop.json';
import { rollDaily, settleQuests } from '../../systems/quests.js';
import { checkAchievements, achievementList } from '../../systems/achievements.js';
import { mergeSeen } from '../../systems/glossary.js';
import unlocks from '../../data/unlocks.json';
import tokenRules from '../../data/tokens.json';
import { rerollCards, bankFloors, spendToken } from '../../systems/tokens.js';
import { resurrectOffer } from '../../systems/resurrection.js';
import { resurrectButton, resurrectShow } from './resurrectShow.js';
import defeatData from '../../data/defeat.json';
import { T, itemDefs, BANNER_Y, charScale, DEPTH } from './shared.js';
import { SIM, simWon, nextSimSquad } from '../demoMode.js';
import { headHeight } from '../../systems/looks.js';

export const resultsMethods = {
  onWin() {
    this.mode = 'won';
    sfx.play('floorClear');
    for (const e of this.state.endFloor()) this.showEvent(e); // weak minions vanish with the floor
    for (const g of [this.castBars, this.bossCastBars]) if (g) g.clear(); // a wind-up still going is dropped
    for (const h of this.state.heroes) this.layerHero(this.views.get(h.uid), false);
    if (this.tauntLines) this.tauntLines.clear();
    this.drawBossHud(); // mode is 'won': the boss bar goes away
    this.focusMarker.setVisible(false);
    this.banner.setY(T.clearBannerY).setText(`Floor ${this.floor}\ncleared!`); // two lines (user): one line ran off the screen on floor 10+
    this.layer.setDoorOpen(true);

    this.state.clearStatuses();
    const saved = loadProgress(); // the Glossary keeps what this floor showed, even if the run is left half-way
    // ...and the RUN SO FAR is kept too (progress.js checkpointRun): if the game is closed before the run ends, it is
    // recorded as having reached the next floor (best floor, kills, play time, hero records). Not on the simulator page.
    if (!SIM) {
      const soFar = finishRun(this.runStats || newRunStats(this.state.heroes), this.state.heroes, { floor: this.reached(this.floor + 1), at: this.floor + 1, kills: this.state.kills || 0, ms: this.runClock.ms(), bestBefore: saved.stats.bestFloor, bossFloors: [] });
      checkpointRun(saved, { code: soFar.code, share: packRun(soFar, version), floor: soFar.floor, kills: soFar.kills, ms: soFar.ms, bosses: soFar.bosses.map((b) => b.id), items: soFar.itemCount, heroes: soFar.heroes.map((h) => h.id), heroStats: soFar.heroes });
    }
    saveProgress(mergeSeen(saved, this.seenBuf, { enemies: this.state.enemies, heroes: this.state.heroes }));
    for (const h of this.state.heroes) {
      const v = this.views.get(h.uid);
      v.lookAt = null;
      if (h.alive) v.ch.face(1); // look the normal way again
      if (h.alive) {
        v.ch.setStunned(false);
        v.ch.cheer(); // victory clip (if it has one)
      }
      if (h.alive) this.runHome(v); // anyone still out at an enemy walks back before the door walk
      this.drawChips(v);
    }
    for (const m of this.state.minions) {
      const mv = this.views.get(m.uid);
      if (m.greater && m.alive && mv) {
        mv.lookAt = null;
        mv.ch.face(1);
        this.runHome(mv); // a greater minion walks back to its waiting spot too
      }
    }
    // A hero says something about the floor (before the win heal: a close call reads the health it ended with).
    const someoneFell = this.livingHeroViews().length < (this.aliveAtStart ?? 0);
    const bossFloor = !!(this.dungeon.bosses && this.dungeon.bosses[this.floor]);
    const said = clearSpeech(dialogue, this.state.heroes, { bossFloor, someoneFell });
    this.sayLine(said.kind, said.heroes); // never waited for: the bubble goes away just after the reward screen opens
    for (const { unit, amount } of this.state.winHeal(combatRules.winHealPercent)) {
      const v = this.views.get(unit.uid);
      this.setBar(v);
      if (Math.round(amount) > 0) this.popText(v, `+${Math.round(amount)}`, '#6dff8f');
    }

    const dying = Math.max(0, (this.dyingUntil || 0) - this.time.now); // a boss's long death plays out first
    this.dyingUntil = 0;
    this.time.delayedCall(Math.max(T.clearPauseMs, dying + 300), () => {
      if (this.mode !== 'won') return; // GIVE UP (pause) just after the win: the run has ended, no reward sheet over the defeat screen
      this.banner.setText('').setY(BANNER_Y);
      // The simulator page: no reward, on to the same floor again; after a few floors (or a fallen hero) the next squad.
      if (SIM) return simWon(this.state.heroes.every((h) => h.alive)) ? this.goToNextFloor() : this.scene.restart();
      this.showReward(() => this.goToNextFloor());
    });
  },

  // A speech bubble over a living hero (purely for show; lines in data/dialogue.json, picked by systems/dialogue.js).
  // kind = 'start' | 'clear' | 'boss' | 'fallen' | 'hurt' | 'close'; `heroes` = who may speak (default: the squad).
  // Returns how long the bubble stays (ms), 0 = no bubble.
  sayLine(kind, heroes = this.state.heroes) {
    const s = pickSpeech(dialogue, heroes, kind, Math.random, this.speechMemory);
    const v = s && this.views.get(s.uid);
    if (!v) return 0;
    if (this.speech) this.speech.c.destroy();
    const R = dialogue.rules;
    const t = uiText(this, 0, 0, s.text, R.sizePx, R.textColor, { align: 'center', wordWrap: { width: R.maxWidthPx - 2 * R.padPx } }).setOrigin(0.5, 1);
    const w = Math.ceil((t.width + 2 * R.padPx) / 2) * 2, h = Math.ceil((t.height + 2 * R.padPx) / 2) * 2;
    t.setPosition(0, -R.tailPx - R.padPx + 2);
    const box = drawWindow(this.add.graphics(), -w / 2, -R.tailPx - h, w, h, { fill: R.fill, line: R.line, plain: true }); // off-white bubble, dark line (user, session 41): never themed
    const tail = this.add.graphics();
    const c = this.add.container(0, 0, [box, tail, t]).setDepth(DEPTH.popup + 3).setScale(0.6).setAlpha(0);
    this.speech = { c, v, box, tail, w };
    this.placeSpeech();
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: R.inMs, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, alpha: 0, delay: R.inMs + R.holdMs, duration: R.outMs, onComplete: () => c.destroy() });
    return R.inMs + R.holdMs + R.outMs;
  },

  // The squad casts a skill: the bubble goes away at once (user: it covered busy fights; a quiet floor keeps it).
  dropSpeech() {
    if (!this.speech) return;
    this.tweens.killTweensOf(this.speech.c);
    this.speech.c.destroy();
    this.speech = null;
  },

  // Keeps the speech bubble over its hero's head (heroes walk home after a win) and inside the screen; the tail
  // always points at the hero.
  placeSpeech() {
    const S = this.speech;
    if (!S || !S.c.active) return;
    const R = dialogue.rules, ch = S.v.ch;
    const headY = ch.y + (ch.hopOffset || 0) - headHeight(S.v.unit.def) * charScale(S.v.unit.def) - R.abovePx;
    const x = Math.round(Phaser.Math.Clamp(ch.x, S.w / 2 + 6, GAME_WIDTH - S.w / 2 - 6));
    S.c.setPosition(x, Math.round(headY));
    // The tail: a small stepped point under the window, pointing at the hero (moves along the bottom when clamped).
    const dx = Math.round(Phaser.Math.Clamp(ch.x - x, -S.w / 2 + 10, S.w / 2 - 10) / 2) * 2;
    if (S.tailDx === dx) return;
    S.tailDx = dx;
    S.tail.clear();
    for (let r = 0; r < R.tailPx + 2; r += 2) {
      const half = R.tailPx + 2 - r;
      S.tail.fillStyle(R.line, 1).fillRect(dx - half, -R.tailPx - 2 + r, half * 2, 2);
      if (half > 2) S.tail.fillStyle(R.fill, 1).fillRect(dx - half + 2, -R.tailPx - 2 + r, half * 2 - 4, 2);
    }
  },

  // Shows the reward screen. When it is done, the hero gets the item and `next` runs.
  showReward(next, tipsDone = false) {
    // HOW TO PLAY: the tutorial's last tip comes before the reward screen (first run, floor 5).
    if (!tipsDone && this.tutorialAt('clear', () => this.showReward(next, true))) return;
    // A beaten Mimic (special room) gives a rare/epic pick instead of the normal reward.
    const room = this.layer.room;
    if (room && room.kind === 'mimic') return this.itemPick('MIMIC DEFEATED', next, room.rules.rewardOdds);
    // A cleared Monster House: a pick from the epic pool with a small legendary chance (an elite there still bumps a card).
    if (this.state.monsterHouse) return this.itemPick('MONSTER HOUSE CLEARED', next, this.dungeon.director.monsterHouse.rewardOdds, this.state.floorHadElite ? combatRules.elites.rewardBump : 0);
    const bossFloor = !!(this.dungeon.bosses && this.dungeon.bosses[this.floor]) && this.state.heroes.some((h) => h.alive);
    // A BOSS floor: set rarities (rewards.json bossRarities: 2 epic + 1 legendary), no potion or book card.
    const roll = bossFloor ? [null, 0, rewardRules.bossRarities] : [null, this.state.floorHadElite ? combatRules.elites.rewardBump : 0]; // an elite: one card a rarity higher
    let choices = this.rollItems(...roll);
    if (!bossFloor) choices = maybeAddBook(choices, bookData, this.state.heroes, bookData.bookChancePerScreen); // a skill book card, about 1 in 15 screens
    // After a BOSS the squad also gets a free golden book (3 modifier pages), after the item reward.
    const afterNormal = bossFloor ? () => this.openRewardSheet([{ ...bookData.cards.golden, bossNo: bossNumber(this.dungeon, this.floor) }], next, 'BOSS DEFEATED: A GOLDEN BOOK') : next; // bossNo: the prize grows with every boss
    if (!choices.length) return afterNormal();
    this.openRewardSheet(choices, afterNormal, null, roll);
  },

  // 3 item cards for a reward sheet (odds = optional rarity odds instead of the floor's).
  // again = a reroll: { exclude: the old cards' ids, count } (no potion roll).
  rollItems(odds = null, bump = 0, rarities = null, again = null) {
    return rollChoices({ itemDefs, rules: rewardRules, floor: this.floor, count: again ? again.count : rewardRules.choices, exclude: again ? again.exclude : [], heroes: this.state.heroes, potionChance: odds || rarities || again ? 0 : rewardRules.potionChance, offered: (this.state.offeredOnce = this.state.offeredOnce || new Set()), odds, bump, rarities });
  },

  // The reward sheet with these cards; `next` runs after the pick has been applied. `roll` = the rollItems arguments the
  // item cards came from: with it the sheet has the REROLL button (systems/tokens.js); without = no reroll (books, trades).
  openRewardSheet(choices, next, banner = null, roll = null) {
    // A speech bubble goes away just after the reward screen pops up (user: never seen after the reward). The battle is
    // paused under the reward screen, so the reward screen's clock removes it.
    const bubble = this.speech && this.speech.c.active ? this.speech : null;
    if (bubble) this.scene.get('Reward').events.once('create', (rs) => rs.time.delayedCall(dialogue.rules.goneAfterRewardMs, () => bubble.c.destroy()));
    // The next floor's picture is made now, once the cards have landed and the sheet stands still (it used to be made
    // as the squad walked through the door: a long frame just as the camera slid; stutter fix, session 51).
    const nextFloor = this.floor + 1;
    this.scene.get('Reward').events.once('create', (rs) => rs.time.delayedCall(rewardRules.prepareNextFloorMs, () => { if (this.dungeon) this.floorKey(nextFloor, !!this.roomKindFor(nextFloor)); }));
    this.scene.launch('Reward', {
      state: this.state,
      choices,
      floor: this.floor,
      banner,
      reroll: roll && ((cards) => rerollCards(cards, (exclude, count) => this.rollItems(roll[0], roll[1], roll[2], { exclude, count }))),
      onDone: (itemId, heroUid, book) => {
        this.scene.stop('Reward');
        this.scene.resume();
        if (book) this.applyPage(heroUid, book);
        else this.applyReward(itemId, heroUid);
        this.time.delayedCall(700, next); // a moment to see the new dot
      },
    });
    this.scene.pause();
  },

  // One more floor cleared (fights and rooms): every 50 give a reroll token (tokens.json). Not on the simulator page.
  bankFloor() {
    if (SIM || this.floor < this.fellAt) return; // floors walked again after a resurrection are not counted twice
    const saved = loadProgress(), got = bankFloors(saved, tokenRules);
    saveProgress(saved);
    if (got) this.gainText(this.livingHeroViews()[0], `+${got} Reroll token${got > 1 ? 's' : ''}`, UI.gold);
  },

  // A skill book page goes on the chosen skill (BattleState.addPage); the hero shows it.
  applyPage(heroUid, { page, index, replace }) {
    const res = this.state.addPage(heroUid, index, page, replace);
    const v = this.views.get(heroUid);
    if (res.ok && v) {
      this.gainText(v, page.name, '#c8a0ff');
      v.ch.flash(0xc8a0ff, 200);
    }
  },

  // Applies the chosen reward: a potion heals every living hero; an item goes to the chosen hero.
  applyReward(itemId, heroUid) {
    const item = itemDefs[itemId];
    if (item.kind !== 'potion') return this.giveItem(itemId, heroUid);
    for (const { unit, amount } of this.state.healHeroes(item.healPercent)) {
      const v = this.views.get(unit.uid);
      this.setBar(v);
      if (Math.round(amount) > 0) this.popText(v, `+${Math.round(amount)}`, '#6dff8f', true);
    }
  },

  giveItem(itemId, heroUid) {
    this.state.giveItem(heroUid, itemId);
    const item = itemDefs[itemId];
    this.drawAllBars();
    const view = this.views.get(heroUid);
    this.drawDots(view);
    this.iconPop(view, itemId);
    this.gainText(view, item.name, `#${Number(rarities[item.rarity].color).toString(16).padStart(6, '0')}`);
  },

  // The deepest floor this run got to (after a resurrection it fights on some floors higher up).
  reached(floor = this.floor) {
    return Math.max(floor, this.fellAt || 0);
  },

  // The squad fell (or gave up: then there is no resurrection). The run is recorded when it is really over (endRun).
  onLoss({ gaveUp = false } = {}) {
    this.mode = 'lost';
    for (const h of this.state.heroes) this.layerHero(this.views.get(h.uid), false); // GIVE UP: they still stand
    sfx.play('defeat');
    this.drawBossHud();
    this.banner.setText('');
    if (SIM) return void this.time.delayedCall(defeatData.simRestartMs, () => { nextSimSquad(); this.scene.restart(); }); // the simulator page: it just starts over
    this.lostMs = this.runClock.ms(); // the time on the defeat screen does not count
    const saved = loadProgress();
    const offer = gaveUp || tutorialOn(saved) ? null : resurrectOffer(saved, tokenRules, this.trail, { floor: this.floor, used: this.resurrections });
    if (!offer) this.endRun(gaveUp);
    this.showDefeat(() => { if (offer) this.endRun(); this.scene.start('GameOver', this.runResult); }, offer);
  },

  // A token is spent and the scene starts again as the same run, some floors back (BattleScene.create reads `resurrect`).
  resurrect() {
    const saved = loadProgress();
    if (!spendToken(saved, tokenRules, 'resurrect')) return false;
    saveProgress(mergeSeen(saved, this.seenBuf, { enemies: this.state.enemies, heroes: this.state.heroes }));
    this.registry.set('resurrect', {
      copy: this.trail[0], fellAt: this.reached(), used: this.resurrections + 1, kills: this.state.kills || 0, ms: this.lostMs,
      rerollsUsed: this.state.rerollsUsed || 0, runStats: this.runStats, openAtStart: this.openAtStart,
    });
    resurrectShow(this, { from: this.floor, to: this.trail[0].floor, ui: this.defeatUi, dim: this.defeatDim }, () => this.scene.restart());
    return true;
  },

  // The run is over: it goes into the save, and `runResult` is what the game-over page shows.
  endRun(gaveUp = false) {
    // Save the run (floor reached, enemies defeated) and see which heroes it unlocked.
    const progress = clearPendingRun(loadProgress()); // the run ends here: its checkpoint is replaced by the real result
    const bestBefore = progress.stats.bestFloor;
    rollDaily(progress, questData, shopData.looks, unlockedIds(allHeroDefs, progress, unlocks)); // played past midnight: this run counts for the new day
    const summary = finishRun(this.runStats || newRunStats(this.state.heroes), this.state.heroes, {
      floor: this.reached(), at: this.floor, kills: this.state.kills || 0, ms: this.lostMs, bestBefore, bossFloors: Object.keys(this.dungeon.bosses || {}),
    });
    summary.share = packRun(summary, version); // the whole run as one text, kept in the save (Profile > RUNS shows it)
    recordRun(progress, { code: summary.code, share: summary.share, floor: summary.floor, kills: this.state.kills || 0, ms: summary.ms, bosses: summary.bosses.map((b) => b.id), items: summary.itemCount, heroes: summary.heroes.map((h) => h.id), heroStats: summary.heroes });
    // Achievements (achievements.json): kept in the save; the run's new ones ride along in the summary.
    mergeSeen(progress, this.seenBuf, { enemies: this.state.enemies, heroes: this.state.heroes });
    const newly = unlockedIds(allHeroDefs, progress, unlocks).filter((id) => !this.openAtStart.includes(id)); // goals fill up mid-run too: compared with the START of the run
    summary.achievements = checkAchievements(progress, achievementList(achievementData), { summary, itemDefs, gaveUp, heroesUnlocked: unlockedIds(allHeroDefs, { ...progress, unlockAll: false }, unlocks).length }); // the test toggle does not count
    settleQuests(progress, questData, shopData.looks, { banners: profileData.banners, earned: summary.achievements }); // skins and tokens earned (the camp's QUESTS button shows a dot)
    endTutorialRun(progress); // HOW TO PLAY runs on the first run only (user): a lost run ends it too
    saveProgress(progress);
    this.runResult = { summary, lastRun: { floor: summary.floor, kills: this.state.kills || 0, newly } };
  },

  // The defeat screen (user): the screen dims first, then SQUAD DEFEATED pops in, then how far the squad got and a
  // random line on how it ended (naming the enemy that landed the last blow), then a Back button. Data: defeat.json.
  // offer = { floor, left }: RESURRECT stands above it (systems/resurrection.js) and the button ends the run.
  showDefeat(onBack, offer = null) {
    const D = defeatData;
    const top = 1000; // above everything (flying enemies sit high too)
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, D.dimColor).setOrigin(0).setAlpha(0).setDepth(top).setInteractive(); // also blocks taps on the fight
    this.tweens.add({ targets: dim, alpha: D.dimAlpha, duration: D.dimMs });
    const title = uiText(this, GAME_WIDTH / 2, D.titleY, 'SQUAD\nDEFEATED', D.titlePx, UI.red, { align: 'center', lineSpacing: 20 })
      .setOrigin(0.5).setDepth(top + 1).setAlpha(0);
    if (title.width > GAME_WIDTH - 16) title.setScale((GAME_WIDTH - 16) / title.width);
    const end = title.scale;
    this.time.delayedCall(D.titleDelayMs, () => {
      title.setScale(end * 2.6);
      this.tweens.add({ targets: title, scale: end, alpha: 1, duration: 260, ease: 'Back.easeOut' });
      this.time.delayedCall(200, () => this.cameras.main.shake(220, 0.006));
    });
    const name = this.lastKiller;
    const pool = name ? D.withKiller : D.noKiller;
    const line = pool[Math.floor(Math.random() * pool.length)]
      .replace(/\ba \{enemy\}/, `${/^[aeiou]/i.test(name || '') ? 'an' : 'a'} {enemy}`)
      .replace(/\{enemy\}/g, name || '');
    const story = uiText(this, GAME_WIDTH / 2, D.storyY, `${D.story.replace('{floor}', this.reached())} before ${line}`, 'normal', UI.text, {
      align: 'center', lineSpacing: 8, wordWrap: { width: GAME_WIDTH - 80 },
    }).setOrigin(0.5, 0).setDepth(top + 1).setAlpha(0);
    this.time.delayedCall(D.storyDelayMs, () => this.tweens.add({ targets: story, alpha: 1, y: { from: story.y + 12, to: story.y }, duration: 400 }));
    this.time.delayedCall(D.buttonDelayMs, () => {
      // The one choice here: a flat box with a gold line and gold words (the same look as RESUME on the pause window).
      const O = D.offer, B = offer ? { w: O.endW, h: O.endH } : D.buttonBox, x = (GAME_WIDTH - B.w) / 2;
      const oy = Math.max(O.y, story.y + story.height + 20); // a long story pushes the buttons down
      const y = offer ? oy + O.endDy : Math.max(story.y + story.height + 40, B.y);
      const parts = [
        drawBox(this.add.graphics(), x, y, B.w, B.h, { sel: !offer }),
        uiText(this, GAME_WIDTH / 2, y + B.h / 2, offer ? O.end : D.button, offer ? 'small' : 'normal', offer ? UI.text : UI.gold).setOrigin(0.5),
      ];
      let chosen = false; // one choice only
      if (offer) parts.push(
        ...resurrectButton(this, oy, offer, () => { if (!chosen) chosen = this.resurrect(); }),
      );
      parts.forEach((o) => o.setDepth(top + 2).setAlpha(0));
      const zone = this.add.zone(x, y, B.w, B.h).setOrigin(0).setDepth(top + 3).setInteractive({ useHandCursor: true });
      zone.onPress(() => { if (chosen) return; chosen = true; sfx.play('tap'); onBack(); });
      this.tweens.add({ targets: parts, alpha: 1, duration: 300 });
      this.defeatDim = dim;
      this.defeatUi = [title, story, ...parts];
    });
  },
};
