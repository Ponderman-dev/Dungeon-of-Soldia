import { noteDeed } from '../systems/glossary.js';
import Phaser from 'phaser';
import { layerTexture } from '../entities/pixelLayer.js';
import { GAME_WIDTH, GAME_HEIGHT, UI } from '../config.js';
import Character from '../entities/Character.js';
import * as sfx from '../audio/sfx.js';
import * as music from '../audio/music.js';
import roomRules from '../data/rooms.json';
import roomProps from '../data/roomProps.json';
import bookData from '../data/skillBooks.json';
import rewardRules from '../data/rewards.json';
import rarities from '../data/rarities.json';
import tokenRules from '../data/tokens.json';
import { sceneFadeIn } from '../entities/uiKit.js';
import { squadCopy, keepTrail } from '../systems/resurrection.js';
import { itemDefs } from './battle/shared.js';
import { roomForFloor } from '../systems/rooms.js';
import { isEmptyFloor } from '../systems/dungeon.js';
import { flipWins, wheelStop } from '../systems/gamble.js';
import { softenArt, softenDef, shadowCells } from '../systems/roomLook.js';

// SPECIAL ROOMS (user's choice): from floor 4 about 1 floor in 4 is not a fight but a room (rooms.json):
// TREASURE (1-2 chests, each = a 1-of-3 item pick), MIMIC (one chest that jumps up and fights; its prize is
// rare/epic only), REST FOUNTAIN (heals 50% + a regen buff for the next 3 fights), SKILL DEALER (1 of 3 pages)
// and a SLIDE PUZZLE (PuzzleScene; solved = an item pick). The rules live in systems/rooms.js; these methods are
// mixed into BattleScene (like bossMethods into BattleState). When the room is done the door opens and the
// squad walks on as after a fight.

const PROP_Y = 360; // where the props stand (the enemies' line)
const LOSE_COLOR = 0x322c3c; // the Gamble wheel's dead slices (roomProps.json wheel palette 4)
const prizeColor = (bet) => Number(rarities[bet.rarity].color); // its win slices after a bet: the prize's rarity colour
const prizeCss = (bet) => '#' + prizeColor(bet).toString(16).padStart(6, '0');
// The wheel with its win slices (palette 3) in the prize's colour, made once per rarity.
const wheelDefs = {};
const wheelDef = (bet) => {
  if (wheelDefs[bet.rarity]) return wheelDefs[bet.rarity];
  const def = softDef('wheel'), w = def.parts.wheel;
  const palette = w.art.palette.map((c, i) => (i === 3 ? rarities[bet.rarity].color : c));
  return (wheelDefs[bet.rarity] = { ...def, parts: { ...def.parts, wheel: { ...w, art: { ...w.art, palette } } } });
};
const SHOUT_Y = 410; // the key, then the result word: right under the wheel
// LOOK A (systems/roomLook.js, roomProps.json `look`): props and decorations without their outer outline, made once.
const LOOK = roomProps.look;
const softDefs = {};
const softDef = (name) => (softDefs[name] = softDefs[name] || softenDef(roomProps[name], LOOK));
const softSprites = {};
const softSprite = (name) => (softSprites[name] = softSprites[name] || softenArt(roomProps.decor.sprites[name], LOOK));

// A flat oval glow made of `steps` solid rings (r = radius in art pixels), as a texture made once per look.
function glowTexture(scene, r, color, alpha, steps = 3) {
  const key = `room-glow-${r}-${color}-${alpha}`;
  if (scene.textures.exists(key)) return key;
  const w = r * 2 + 1, h = Math.max(3, Math.round(r * 1.1)) * 2 + 1, ry = (h - 1) / 2;
  const pixels = new Int32Array(w * h).fill(-1), alphas = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x - r) / r, (y - ry) / ry);
    if (d >= 1) continue;
    pixels[y * w + x] = color;
    alphas[y * w + x] = (alpha * (Math.floor((1 - d) * steps) + 1)) / steps;
  }
  return layerTexture(scene, key, { w, h, pixels, alpha: alphas });
}

export const roomMethods = {
  // Which room (or null = a fight) floor n is. Never two rooms in a row.
  roomKindFor(n) {
    if (isEmptyFloor(this.dungeon, n)) return null; // the road after the Kraken
    const prev = this.layer && this.layer.room ? this.layer.room.kind : null;
    if (this.testRoom && this.testRoom.floor === n && this.testRoom.kind) return this.testRoom.kind === 'fight' ? null : this.testRoom.kind; // TEST tools
    // Dev server only: ?room=treasure makes every odd floor that room (browser checks).
    const forced = import.meta.env.DEV && new URLSearchParams(location.search).get('room');
    if (forced && roomRules.kinds[forced]) return n % 2 ? forced : null;
    if (import.meta.env.VITE_DEMO) return null; // the demo pages: fights only
    const tut = this.tutorialRoom(n); // HOW TO PLAY run: floor 4 is always a special room (tutorial.json rules.room)
    if (tut && roomRules.kinds[tut]) return tut;
    // The random roll is kept per floor: the reward screen asks early (to make the right floor picture), the walk asks again.
    if (this.rolledRoom && this.rolledRoom.floor === n) return this.rolledRoom.kind;
    const kind = roomForFloor(roomRules, this.dungeon, n, prev);
    this.rolledRoom = { floor: n, kind };
    return kind;
  },

  // After the heroes walked in: a fight, or the room's props wake up.
  beginFloor() {
    keepTrail(this.trail, squadCopy(this.state, this.floor, this.director), tokenRules.resurrect.floorsBack); // for a resurrection
    const go = () => (this.layer.room ? this.startRoom() : this.startFighting());
    // The first floor of a run: a hero says something as the fight starts (purely for show, BattleScene.sayLine; the
    // fight does not wait for it).
    const first = !this.saidStart;
    this.saidStart = true;
    if (this.risen) sceneFadeIn(this); // back from a resurrection: out of its black screen
    this.risen = false;
    if (this.layer.empty) return this.crossEmptyFloor(() => this.nextFloor());
    this.enterHeroes(() => {
      if (first) this.sayLine('start');
      go();
    });
  },

  // The props of a room, drawn on its floor (container). Returns the room: { kind, rules, props: [{ ch, x, arrow }] }.
  buildRoom(kind, container) {
    const rules = roomRules.kinds[kind];
    const room = { kind, rules, props: [], busy: false };
    const xs =
      kind === 'treasure' ? (Math.random() < rules.twoChestChance ? [GAME_WIDTH / 3, (GAME_WIDTH * 2) / 3] : [GAME_WIDTH / 2]) : [rules.x ?? GAME_WIDTH / 2];
    const def = { treasure: 'chest', mimic: 'chest', fountain: 'fountain', dealer: 'dealer', puzzle: 'tablet', merchant: 'merchant', altar: 'wheel' }[kind];
    this.decorateRoom(kind, container); // under the props
    for (const x of xs) {
      const look = softDef(def);
      // its soft shadow on the floor, the width of its body (look A)
      const body = look.parts.body, scale = look.drawScale ?? 3;
      if (body) container.add(this.add.rectangle(x, PROP_Y, Math.round(body.w * scale), scale, 0x000000, LOOK.shadowAlpha).setOrigin(0.5, 0));
      const ch = new Character(this, x, PROP_Y, look);
      container.add(ch);
      const prop = { ch, x, done: false };
      // the Gamble Altar's wheel turns slowly until the bet
      if (kind === 'altar') prop.idleSpin = this.tweens.add({ targets: ch.parts.wheel, angle: 360, duration: rules.idleTurnMs, repeat: -1 });
      room.props.push(prop);
    }
    return room;
  },

  // Room decorations (roomProps.json `decor`): pixel sprites, soft pulsing lights, puddles and drifting fireflies,
  // all on the room's floor container (they slide away with it).
  decorateRoom(kind, container) {
    const D = roomProps.decor;
    let R = D && D.rooms[kind];
    if (R && R._same) R = D.rooms[R._same]; // the Mimic room looks exactly like a treasure room
    if (!R) return;
    const g = this.add.graphics();
    container.add(g);
    // Puddles: pixel ellipses on the floor's pixel grid (a wet dark rim, water, a glint).
    const p = D.px;
    for (const [x, y, w, h] of R.puddles || []) {
      const rx = Math.max(2, Math.round(w / 2 / p)), ry = Math.max(1, Math.round(h / 2 / p));
      const cx = Math.round(x / p), cy = Math.round(y / p);
      for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) {
        const d = (i / (rx + 0.5)) ** 2 + (j / (ry + 0.5)) ** 2;
        const rim = (i / (rx + 1.5)) ** 2 + (j / (ry + 1.5)) ** 2;
        if (d <= 1) g.fillStyle(j === 0 && i < 0 && i > -rx ? 0x8fc8ff : 0x2f5f98, 0.9).fillRect((cx + i) * p, (cy + j) * p, p, p);
        else if (rim <= 1) g.fillStyle(0x16304e, 0.9).fillRect((cx + i) * p, (cy + j) * p, p, p);
      }
    }
    for (const [name, x, y] of R.items || []) {
      const art = softSprite(name); // look A
      const w = art.rows[0].length;
      const top = y - art.rows.length * p;
      const left = Math.round(x - (w * p) / 2);
      g.fillStyle(0x000000, LOOK.shadowAlpha);
      for (const [k, r] of shadowCells(art.rows)) g.fillRect(left + k * p, top + r * p, p, p);
      art.rows.forEach((row, r) => [...row].forEach((c, k) => {
        if (c === '.') return;
        g.fillStyle(Number(art.palette[parseInt(c, 36)]), 1).fillRect(left + k * p, top + r * p, p, p);
      }));
    }
    for (const [x, y, radius, color, alpha] of R.glows || []) {
      // A few solid rings of light on the pixel grid (like the torches), brighter towards the middle.
      const glow = this.add.image(x, y, glowTexture(this, Math.max(2, Math.round(radius / p)), Number(color), alpha)).setScale(p);
      glow.setAlpha(0.7);
      container.add(glow);
      this.tweens.add({ targets: glow, alpha: 1, scale: 1.12, duration: 600 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const [x0, y0, x1, y1] = R.area || [0, 0, GAME_WIDTH, GAME_HEIGHT];
    for (let i = 0; i < (R.fireflies || 0); i++) {
      const fx = x0 + Math.random() * (x1 - x0);
      const fy = y0 + Math.random() * (y1 - y0);
      const f = this.add.rectangle(fx, fy, 2, 2, Number(R.fireflyColor), 0.9);
      const halo = this.add.circle(fx, fy, 5, Number(R.fireflyColor), 0.15);
      container.add([halo, f]);
      const dx = (Math.random() * 2 - 1) * 30;
      const dy = (Math.random() * 2 - 1) * 20;
      const ms = 2200 + Math.random() * 2000;
      this.tweens.add({ targets: [f, halo], x: fx + dx, y: fy + dy, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: [f, halo], alpha: 0.1, duration: 500 + Math.random() * 700, yoyo: true, repeat: -1, delay: Math.random() * 1000 });
    }
  },

  // The room is ready: its name and a hint show, a small gold arrow bobs over everything that can be tapped.
  startRoom() {
    if (this.mode === 'lost') return; // GIVE UP during the walk-in (see startFighting)
    this.mode = 'room';
    this.showSlots(true);
    this.tutorialAt('roomStart'); // HOW TO PLAY tips (first run)
    const room = this.layer.room;
    this.banner.setText(room.rules.name);
    // The hint: plain outlined words, NO box (user, session 70: the bevelled box read as a button to press; the thing
    // to tap is the prop under the gold arrow).
    const hint = this.add.text(GAME_WIDTH / 2, 557, room.rules.hint, { fontFamily: UI.font, fontSize: '8px', color: UI.text, align: 'center', lineSpacing: 4, stroke: '#000000', strokeThickness: 4, wordWrap: { width: GAME_WIDTH - 64, useAdvancedWrap: true } }).setOrigin(0.5).setDepth(20);
    const box = this.add.graphics().setDepth(19).fillStyle(0x000000, 0.45).fillRect(GAME_WIDTH / 2 - hint.width / 2 - 10, 556 - hint.height / 2 - 6, hint.width + 20, hint.height + 12);
    this.roomHint = this.add.container(0, 0, [box, hint]).setDepth(20);
    for (const prop of room.props) {
      const { ch } = prop;
      const def = ch.def;
      const h = def.height;
      const w = 22;
      ch.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h - 4, w, h + 8), Phaser.Geom.Rectangle.Contains);
      ch.on('pointerdown', () => this.tapProp(prop));
      const top = PROP_Y - h * (def.drawScale ?? 3) - 22;
      prop.arrow = this.add.triangle(prop.x, top, 0, 0, 20, 0, 10, 14, 0xf2b632).setStrokeStyle(2, 0x000000).setDepth(20);
      this.tweens.add({ targets: prop.arrow, y: top - 10, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  },

  // A prop was tapped: what happens depends on the room.
  tapProp(prop) {
    const room = this.layer.room;
    if (this.mode !== 'room' || room.busy || prop.done) return;
    room.busy = true;
    prop.done = true;
    if (prop.arrow) prop.arrow.destroy();
    if (this.roomHint) this.roomHint.setVisible(false);
    this.banner.setText('');
    sfx.play('tap');
    const after = () => {
      room.busy = false;
      if (room.props.every((p) => p.done)) this.leaveRoom();
    };
    // (the dealer stands left of the path, so he stays put after the visit: user)
    ({ treasure: () => this.openChest(prop, () => this.vanishProp(prop, after)), mimic: () => this.wakeMimic(prop), fountain: () => this.drinkFountain(prop), dealer: () => this.visitDealer(after), merchant: () => this.visitMerchant(after), altar: () => this.visitAltar(prop, after), puzzle: () => this.startPuzzle(() => this.vanishProp(prop, after)) })[room.kind]();
  },

  // A used prop (an emptied chest, the solved tablet) sinks into the floor in a puff, so the squad does not walk
  // through it on the way to the door.
  vanishProp(prop, after) {
    const ch = prop.ch;
    this.puff(prop.x, PROP_Y - 12, 0x8a7a9a, 8);
    this.tweens.add({ targets: ch, scaleY: 0.05, alpha: 0, duration: 320, ease: 'Back.easeIn', onComplete: () => ch.destroy() });
    this.time.delayedCall(360, after);
  },

  // A normal item pick (1 of 3) on a sheet, then `after`.
  itemPick(banner, after, odds = null, bump = 0) {
    const choices = this.rollItems(odds, bump);
    if (!choices.length) return after();
    this.openRewardSheet(choices, after, banner, [odds, bump]);
  },

  // The lid swings open, gold sparkles, then the item pick.
  openChest(prop, after) {
    const lid = prop.ch.parts.head;
    this.tweens.add({ targets: lid, angle: -110, duration: 260, ease: 'Back.easeOut' });
    sfx.play('chestOpen');
    this.time.delayedCall(200, () => this.puff(prop.x, PROP_Y - 50, 0xf2c544, 10));
    this.time.delayedCall(520, () => this.itemPick('TREASURE CHEST', after));
  },

  // The chest shakes... and it is a Mimic. It becomes an enemy and the fight starts; the prize comes after the win.
  wakeMimic(prop) {
    const ch = prop.ch;
    this.tweens.add({ targets: ch, x: ch.x + 5, duration: 50, yoyo: true, repeat: 7 });
    sfx.play('bossWarn');
    this.time.delayedCall(820, () => {
      ch.destroy();
      const [unit] = this.state.spawnEnemies([this.layer.room.rules.enemy], this.floor);
      this.showEnemySpawn(unit, 0x5e3a1a);
      this.popText(this.views.get(unit.uid), 'Mimic!', '#ff5a5a', true);
      sfx.play('bossMove');
      this.layer.room.fought = true;
      this.startFighting(); // the win goes through onWin like any fight; showReward gives the Mimic's prize
    });
  },

  // The squad drinks: every living hero heals and is blessed (regen for the next fights).
  drinkFountain(prop) {
    const rules = this.layer.room.rules;
    noteDeed(this.seenBuf, 'fountains'); // the Cleric's goal (unlocks.json)
    sfx.play('fountain');
    this.tweens.add({ targets: prop.ch, alpha: 0.6, duration: 160, yoyo: true, repeat: 2 });
    for (const { unit, amount } of this.state.healHeroes(rules.healPercent)) {
      const v = this.views.get(unit.uid);
      this.setBar(v);
      if (Math.round(amount) > 0) this.popText(v, `+${Math.round(amount)}`, '#6dff8f', true);
      this.addMoment('heal', v);
    }
    this.state.bless(rules.regenPercentPerSec, rules.fights);
    this.banner.setText(`Blessed!\nRegen for the next ${rules.fights} fights`);
    this.time.delayedCall(1400, () => {
      this.banner.setText('');
      this.layer.room.busy = false;
      this.leaveRoom();
    });
  },

  // The dealer opens a book of 4 pages (skillBooks.json contents.dealer: 1 stat + 3 modifier, user session 59).
  visitDealer(after) {
    if (!this.state.heroes.some((h) => h.alive)) return after();
    this.openRewardSheet([bookData.cards.dealer], after, 'THE SKILL DEALER');
  },

  // The Merchant sheet (MerchantScene: one trade + one swap, session 77). A trade gives back a random item: it goes on
  // the reward sheet (pick who gets it), then the Merchant opens again for the swap (if it is still free).
  visitMerchant(after, done = {}) {
    this.scene.launch('Merchant', {
      state: this.state,
      itemDefs,
      rewardRules,
      traded: !!done.traded,
      swapped: !!done.swapped,
      onChange: () => this.state.heroes.forEach((h) => { const v = this.views.get(h.uid); if (v) this.drawDots(v); }),
      onDone: (res) => {
        const ms = this.scene.get('Merchant');
        const swapped = !!(ms && ms.swapped);
        this.scene.stop('Merchant');
        this.scene.resume();
        if (!res.item) return after();
        if (swapped) return this.openRewardSheet([res.item], after, 'MERCHANT');
        this.openRewardSheet([res.item], () => this.visitMerchant(after, { traded: true }), 'MERCHANT');
      },
    });
    this.scene.pause();
  },

  // The Gamble Altar (GambleScene: pick a bet, session 77). The flip is decided first (systems/gamble.js), then the
  // wheel spins and stops on a star (win: pick 1 of 3 items of the bet's rarity) or a skull (lose: EVERY living hero loses
  // the bet's share of max health, never dies). Walking away ends the visit too.
  visitAltar(prop, after) {
    const rules = this.layer.room.rules;
    this.scene.launch('Gamble', {
      onDone: ({ bet } = {}) => {
        this.scene.stop('Gamble');
        this.scene.resume();
        if (!bet) return after();
        const win = flipWins(bet);
        if (prop.idleSpin) prop.idleSpin.remove();
        const from = ((prop.ch.parts.wheel.angle % 360) + 360) % 360;
        prop.ch.relook(wheelDef(bet)); // the win slices take the colour of the prize
        const wheel = prop.ch.parts.wheel;
        wheel.angle = from;
        sfx.play('puzzleSlide');
        const key = this.wheelKey(bet);
        this.tweens.add({
          targets: wheel,
          angle: from + rules.spinTurns * 360 + ((wheelStop(win, rules) - from + 360) % 360),
          duration: rules.spinMs,
          ease: 'Cubic.easeOut',
          onComplete: () => {
            key.destroy();
            this.wheelResult(prop, bet, win);
            if (win) this.altarWin(prop, bet, after); else this.altarLose(prop, bet, after);
          },
        });
      },
    });
    this.scene.pause();
  },

  // While the wheel spins: which colour is which, under it (user: 'make it obvious whether we win or not').
  wheelKey(bet) {
    const c = this.add.container(0, 0).setDepth(20);
    [['WIN', prizeColor(bet), prizeCss(bet), -74], ['LOSE', LOSE_COLOR, UI.red, 22]].forEach(([word, fill, css, dx]) => {
      const x = GAME_WIDTH / 2 + dx, y = SHOUT_Y;
      const box = this.add.graphics().fillStyle(0xe6dcc6, 1).fillRect(x - 2, y - 9, 18, 18).fillStyle(fill, 1).fillRect(x, y - 7, 14, 14);
      const t = this.add.text(x + 22, y, word, { fontFamily: UI.font, fontSize: '16px', color: css, stroke: '#000000', strokeThickness: 4 }).setOrigin(0, 0.5);
      c.add([box, t]);
    });
    return c;
  },

  // The wheel has stopped. Win: it flashes, a ring in the prize's colour and a spray of coins. Lose: it goes dark.
  wheelResult(prop, bet, win) {
    if (!win) return prop.ch.setWash(0x000000, 0.6);
    const color = prizeColor(bet);
    prop.ch.flash(0xffffff, 110);
    for (let i = 0; i < 16; i++) {
      const coin = this.add.rectangle(prop.x, PROP_Y - 29 * 3, 6, 6, i % 3 ? 0xffd75a : 0xfff3b0).setStrokeStyle(1, 0x7a4a12).setDepth(24);
      const dx = (i - 7.5) * 11, up = 60 + (i % 4) * 16, y0 = coin.y;
      this.tweens.addCounter({ from: 0, to: 1, duration: 760 + (i % 3) * 90,
        onUpdate: (tw) => { const q = tw.getValue(); coin.setPosition(Math.round(prop.x + dx * q), Math.round(y0 - Math.sin(q * Math.PI) * up + 84 * q * q)); },
        onComplete: () => coin.destroy() });
    }
    for (let i = 0; i < 2; i++) {
      const ring = this.add.circle(prop.x, PROP_Y - 29 * 3, 52).setStrokeStyle(6, color).setDepth(24);
      this.tweens.add({ targets: ring, scale: 1.6, alpha: 0, delay: i * 160, duration: 520, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
    }
  },

  // A big word over the room for a moment (the wheel's result).
  roomShout(str, color) {
    const t = this.add.text(GAME_WIDTH / 2, SHOUT_Y, str, { fontFamily: UI.font, fontSize: '24px', color, stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setDepth(25).setScale(0.6);
    this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, y: t.y - 20, delay: 1100, duration: 400, onComplete: () => t.destroy() });
  },

  altarWin(prop, bet, after) {
    this.roomShout('YOU WIN!', prizeCss(bet));
    sfx.play('puzzleSolved');
    this.puff(prop.x, PROP_Y - 60, prizeColor(bet), 12);
    this.time.delayedCall(1000, () => {
      const roll = [null, 0, Array(rewardRules.choices).fill(bet.rarity)], choices = this.rollItems(...roll);
      if (!choices.length) return after();
      this.openRewardSheet(choices, after, 'THE WHEEL PAYS OUT', roll);
    });
  },

  altarLose(prop, bet, after) {
    this.roomShout('YOU LOSE', UI.red);
    sfx.play('bossWarn');
    this.cameras.main.shake(260, 0.006);
    for (const { unit, amount } of this.state.betLoss(bet.losePercent)) {
      const v = this.views.get(unit.uid);
      if (v) { this.setBar(v); this.popText(v, `-${amount}`, UI.red, true); }
    }
    this.time.delayedCall(1300, after);
  },

  // The puzzle sheet (PuzzleScene: one of the 5 kept puzzles, harder deeper down); solved = an item pick, given
  // up or failed = nothing. A wrong chest in Mimic Shuffle bites one hero (`mimicBiteHealthPercent`, never kills).
  startPuzzle(after) {
    const rules = this.layer.room.rules;
    const forced = import.meta.env.DEV && new URLSearchParams(location.search).get('puzzle'); // dev: ?puzzle=<kind>
    this.scene.launch('Puzzle', {
      floor: this.floor,
      kind: forced && rules.puzzles.includes(forced) ? forced : null,
      onDone: (solved, info = {}) => {
        this.scene.stop('Puzzle');
        this.scene.resume();
        if (info.bite) {
          const hit = this.state.trapDamage(rules.mimicBiteHealthPercent);
          const v = hit && this.views.get(hit.unit.uid);
          if (v) { this.setBar(v); this.popText(v, `-${hit.amount}`, UI.red, true); }
        }
        if (solved) this.itemPick('PUZZLE SOLVED', after);
        else after();
      },
    });
    this.scene.pause();
  },

  // The room is done: the door opens and the squad walks on.
  leaveRoom() {
    this.mode = 'won';
    if (this.roomHint) this.roomHint.destroy();
    this.roomHint = null;
    this.layer.setDoorOpen(true);
    this.time.delayedCall(700, () => this.goToNextFloor());
  },

  // Through the door to the next floor (after a won fight or a finished room).
  goToNextFloor() {
    if (this.mode === 'lost') return; // GIVE UP during the reward / room hand-over: nobody walks on behind the defeat screen
    this.bankFloor();
    this.showSlots(false);
    if (this.dungeon.bosses && this.dungeon.bosses[this.floor + 1]) music.play('bossWait'); // the song fades out as the squad walks into the door to a boss (user, session 59)
    this.heroesWalkToDoor(() => this.nextFloor());
  },

  // Everyone has left the screen: the floor slides and the next one begins.
  nextFloor() {
    this.removeFallenHeroes();
    this.slideToNextFloor(() => this.beginFloor());
  },
};
