import { shapeOf, edgeLine } from '../systems/shieldFx.js';
import { drawZoom } from '../systems/drawZoom.js';
import Phaser from 'phaser';
import { CHAR_SCALE, SHOOT_MOTION, BLESS_MOTION, isWhiteFlash } from '../config.js';
import { partArt, artSize, partAnchor, artPixels, artKey } from '../systems/pixelArt.js';
import { samplePose, addPose } from '../systems/animClips.js';
import { iceColor, snapIce } from '../systems/statusFx.js';

// A character built from separate parts (body, head, weapon...), described by JSON data.
// Each part is a small pixel picture (`art`, drawn in the Character Studio) or, until it is drawn,
// a plain block. Position (0, 0) is the character's feet; negative y goes up.
//
// `this.parts[name]` is a light "pose" object (x, y, angle) that the tweens move; the part's image
// copies it every frame just before drawing (smooth animation; the pixels themselves stay crisp).
//
// KEYFRAME CLIPS (`def.anims`, made on the studio timeline) are added on top of that pose. Each action
// uses its clip when the character has one, else the built-in motion: idle, attack (swing), windup /
// skillAttack / skillSupport (skills), walk (while moving), hurt (when hit), death. Only the most
// important clip running plays: death > action (attack, skill, victory) > stunned > walk > idle; the hurt
// flinch is added on top of it.
export default class Character extends Phaser.GameObjects.Container {
  constructor(scene, x, y, def) {
    super(scene, x, y);
    this.def = def;
    this.parts = {};
    this.homeX = x;
    this.homeY = y;
    this.lunging = false;
    this.hopOffset = 0; // how far up the current walking hop has lifted it (so things can follow its feet)
    this.castLift = 0; // skill animation: how far it is lifted (+) or crouched (-), in pixels (the scene adds it)
    this.idleTweens = [];
    this.anims = def.anims || {};
    this.action = null; // { id, start, dur, hold } an attack or skill clip running
    this.hurtAt = null;
    this.deathAt = null;
    this.walking = false;
    this.idleStart = 0;
    this.idleFrozenAt = null;
    this.override = null; // studio: { clip, t } shows one clip at one time

    this.buildParts(def);

    this.setScale(drawZoom(def, CHAR_SCALE)); // bosses are drawn with finer pixels (drawScale 2); artScale: see battle/shared.js
    scene.add.existing(this);
    this.followPose = () => this.syncParts();
    this.homeScene = scene; // kept so destroy() can unhook even after Phaser clears this.scene
    scene.events.on('prerender', this.followPose);
    this.syncParts();
    this.playIdle();
  }

  // Makes the part images from `def.parts` (the constructor, and relook()).
  buildParts(def) {
    for (const [name, p] of Object.entries(def.parts)) {
      const art = partArt(p);
      const { w, h } = artSize(art);
      const [ax, ay] = partAnchor(p, art);
      // The pose: x / y = the turning point (anchor), in character pixels.
      const x = p.x - w / 2 + ax;
      const y = p.y - h / 2 + ay;
      const image = this.scene.add.image(x, y, '__DEFAULT');
      const alpha = def.alpha || 1; // see-through characters (Ghost)
      image.setAlpha(alpha);
      const part = {
        name, x, y, angle: 0, restX: x, restY: y, restAngle: 0,
        width: w, height: h, originX: ax / w, originY: ay / h,
        pixels: artPixels(art), anchor: [ax, ay], key: artKey(art), image,
        // PIXEL ANIMATION: the part's other pictures (same palette and size), picked by a clip's `frame` track.
        pictures: [art, ...(p.frames || []).map((rows) => ({ palette: art.palette, rows }))].map((a) => ({ pixels: artPixels(a), key: artKey(a) })), frame: 0,
        wash: null, look: null, shown: null, top0: p.y - h / 2, left0: p.x - w / 2,
        alpha, over: null, // the colour layer over this part (status tint / wash, see syncParts)
      };
      this.parts[name] = part;
      this.add(image);
    }
  }

  // Swaps the whole look for another def's (parts, clips, size) in place: the Animation Simulator's OLD / NEW button.
  relook(def) {
    const dir = Math.sign(this.scaleX) || 1;
    const weaponDir = (d) => (d.parts.weapon && d.parts.weapon.x < 0 ? -1 : 1);
    const looks = dir * weaponDir(this.def); // which way it looks on screen now
    for (const part of Object.values(this.parts)) { part.image.destroy(); if (part.over) part.over.destroy(); }
    this.parts = {};
    this.def = def;
    this.anims = def.anims || {};
    this.action = null;
    this.buildParts(def);
    const size = drawZoom(def, CHAR_SCALE);
    this.setScale(size * looks * weaponDir(def), size);
    this.syncParts();
  }

  // Puts each part's image on its pose (position and turn), with the right picture.
  syncParts() {
    if (!this.scene) return; // destroyed
    const pose = this.clipPose();
    for (const part of Object.values(this.parts)) {
      const o = pose[part.name];
      const pic = part.pictures[(o && o.frame) || part.base || 0] || part.pictures[0]; // the clip's picture of this part (pixel animation)
      part.pixels = pic.pixels;
      part.key = pic.key;
      const key = this.texture(part);
      if (part.shown !== key) {
        part.image.setTexture(key);
        part.image.setOrigin(part.originX, part.originY); // turns around the anchor
        part.shown = key;
      }
    }
    const ready = this.readyOffset();
    const tint = this.flashing ? null : this.tintOver; // (a flash fills the parts with one colour: nothing over it)
    for (const part of Object.values(this.parts)) {
      const o = pose[part.name];
      const r = ready && part.name === 'weapon' ? ready : null;
      const img = part.image;
      img.x = part.x + (o ? o.x : 0) + (r ? r.x : 0);
      img.y = part.y + (o ? o.y : 0) + (r ? r.y : 0);
      img.angle = part.angle + (o ? o.angle : 0) + (r ? r.angle : 0);
      // The COLOUR LAYER: a copy of the part filled with the tint colour, drawn right over it and see-through by the
      // tint amount = the part mixed towards that colour, with no new picture made.
      let over = part.over;
      if (!tint || !img.visible) {
        if (over && over.visible) { over.setVisible(false); img.alpha = part.alpha; }
        continue;
      }
      if (!over) {
        over = part.over = this.scene.add.image(0, 0, part.shown).setTintMode(Phaser.TintModes.FILL);
        over.colorLayer = true; // (copies of the body skip it: shadow clones, afterimages)
        this.addAt(over, this.getIndex(img) + 1);
        part.overKey = part.shown;
        part.overTint = null;
      }
      if (part.overKey !== part.shown) { over.setTexture(part.shown); part.overKey = part.shown; }
      if (part.overTint !== tint.color) { over.setTint(tint.color); part.overTint = tint.color; }
      over.setOrigin(part.originX, part.originY);
      over.x = img.x; over.y = img.y; over.angle = img.angle;
      over.flipX = img.flipX;
      // See-through bodies (a Ghost, a fighter fading out): the part underneath thins out so the two layers together
      // are exactly the mixed colour at the body's own see-through amount.
      const whole = Math.min(1, part.alpha * this.alpha), left = 1 - whole * tint.alpha;
      img.alpha = this.alpha > 0 && left > 0 ? (whole * (1 - tint.alpha)) / left / this.alpha : 0;
      over.alpha = part.alpha * tint.alpha;
      if (!over.visible) over.setVisible(true);
    }
    if (this.climbing) this.climbStep();
  }

  // The status tint and the morale / shadow wash as ONE colour layer (see syncParts): mixing a pixel towards the tint and
  // then towards the wash is the same as one mix towards a blend of the two.
  mixTints() {
    const part = Object.values(this.parts)[0];
    const t = part && part.look && part.look.tint, w = part && part.wash;
    const a = t ? t[1] : 0, b = w ? w.amount : 0;
    const alpha = 1 - (1 - a) * (1 - b);
    if (!(alpha > 0)) { this.tintOver = null; return; }
    const ch = (c, s) => (c >> s) & 255;
    const m = (s) => Math.round(((t ? ch(t[0], s) * a * (1 - b) : 0) + (w ? ch(w.color, s) * b : 0)) / alpha);
    this.tintOver = { color: (m(16) << 16) | (m(8) << 8) | m(0), alpha };
  }

  // READY POSE (a counter's `readyLook`, the Warden's Shackles): while the next attack is the charged one, the weapon
  // turns `angle` degrees around its grip, floats `liftPx` up and `outPx` outward and bobs `bobPx` every `bobMs`; it eases in and out over
  // `easeMs`. spec null = back to normal.
  setWeaponReady(spec) {
    const on = !!spec;
    if (on === !!this.readyOn) return;
    if (on) this.readySpec = spec;
    this.readyFrom = this.readyAmount();
    this.readyAt = this.now();
    this.readyOn = on;
  }

  readyAmount() {
    const sp = this.readySpec;
    if (!sp || this.readyAt === undefined) return 0;
    const t = Math.min(1, (this.now() - this.readyAt) / (sp.easeMs || 1));
    const e = t * t * (3 - 2 * t); // smooth start and stop
    return this.readyFrom + ((this.readyOn ? 1 : 0) - this.readyFrom) * e;
  }

  readyOffset() {
    const a = this.readyAmount();
    if (a <= 0) return null;
    const sp = this.readySpec;
    const bob = Math.sin((this.now() / (sp.bobMs || 700)) * Math.PI * 2) * (sp.bobPx || 0);
    return { angle: (sp.angle || 0) * a, x: (sp.outPx || 0) * a, y: (-(sp.liftPx || 0) + bob) * a };
  }

  // ---- keyframe clips ---------------------------------------------------------------------------

  // The offsets of the clip that is playing right now (see the top of this file).
  clipPose() {
    if (this.override) return samplePose(this.override.clip, this.override.t);
    const now = this.now();
    const A = this.anims;
    // A one-shot clip `dur` ms long: time inside the clip, or null when it is over.
    const shot = (id, start, dur, hold, back) => {
      const clip = A[id];
      if (!clip || start === null) return null;
      const p = (now - start) / Math.max(1, dur);
      if (p >= 1 && !hold) return null;
      return samplePose(clip, (back ? 1 - Math.min(1, p) : Math.min(1, p)) * clip.length);
    };
    if (this.deathAt !== null && A.death) return shot('death', this.deathAt, A.death.length, true);
    if (this.heldPose) return this.heldPose; // stuck inside an icicle (encase)
    // FROZEN (user, session 66: a frozen knight 'plays the stunned animation, he should not be moving'): it holds
    // the standing pose it froze in, dead still: no dizzy loop, no breathing, no flinch.
    if (this.frozen) return (this.frozenPose = this.frozenPose || (A.idle ? samplePose(A.idle, (((now - this.idleStart) % A.idle.length) + A.idle.length) % A.idle.length) : {}));
    this.frozenPose = null;
    // The flinch is ADDED to whatever it is doing (a tank hit all the time still shows its swings).
    const hurt = A.hurt && shot('hurt', this.hurtAt, A.hurt.length, false);
    return hurt ? addPose(this.basePose(now, shot), hurt) : this.basePose(now, shot);
  }

  basePose(now, shot) {
    const A = this.anims;
    if (this.action) {
      const pose = shot(this.action.clip, this.action.start, this.action.dur, this.action.hold, this.action.back);
      if (pose) return pose;
      this.action = null;
    }
    const loop = (clip, start) => samplePose(clip, (((now - start) % clip.length) + clip.length) % clip.length);
    if (this.stunned && A.stunned) return loop(A.stunned, 0);
    if (this.walking && A.walk) return loop(A.walk, 0);
    if (A.idle) return samplePose(A.idle, ((this.idleFrozenAt ?? now) - this.idleStart) % A.idle.length);
    return {};
  }

  // The clock clips run on. A scene can give its own (the studio's slow motion: scene.clipNow()).
  now() {
    return this.scene.clipNow ? this.scene.clipNow() : this.scene.time.now;
  }

  // Starts an action clip (if the character has it). dur = how long it should take (ms), stretched.
  playClip(id, dur, hold = false, exact = false) {
    if (!this.anims[id]) return false;
    const clip = exact ? id : this.pickClip(id); // exact: this very clip, not its `_2` turn
    this.action = { id, clip, start: this.now(), dur: dur ?? this.anims[clip].length, hold };
    return true;
  }

  // Morthul: he falls to DUST but is not gone yet: the death clip plays and holds its last pose (the heap on the floor).
  collapse() {
    return this.playClip('death', undefined, true);
  }

  // ...and comes back: the same clip backwards, faster.
  rise(ms) {
    if (!this.playClip('death', ms)) return false;
    this.action.back = true;
    return true;
  }

  // SECOND VERSIONS: a clip `<id>_2` takes turns with `<id>` (Morthul). A move's release follows the version its wind-up had.
  pickClip(id) {
    if (!this.anims[`${id}_2`]) return id;
    const [, step, move] = id.match(/^(windup|release)_(.+)$/) || [null, null, id];
    this.turns = this.turns || {};
    if (step !== 'release' || !this.anims[`windup_${move}`]) this.turns[move] = !this.turns[move];
    return this.turns[move] === false ? `${id}_2` : id;
  }

  // The picture a part shows while no clip picks one (Frost Warden: an arm / the body without its broken plate).
  setPicture(name, n) {
    if (this.parts[name]) this.parts[name].base = n;
  }

  // A BOSS MOVE (bosses.js abilities): its own clips `windup_<id>` (stretched to the cast time, held) and `release_<id>`,
  // else the plain windup / skillAttack clips. A character without those clips does nothing here.
  moveWindUp(id, ms) {
    return this.playClip(`windup_${id}`, ms, true) || this.playClip('windup', ms, true);
  }

  moveRelease(id) {
    if (this.playClip(`release_${id}`) || this.playClip('skillAttack')) return true;
    if (this.action && this.action.id.startsWith('windup')) this.action = null;
    return false;
  }

  // Studio: show `clip` frozen at time t (null = back to normal).
  showClip(clip, t) {
    this.override = clip ? { clip, t } : null;
    this.syncParts();
  }

  // Took a hit: a short flinch (only with a hurt clip).
  hurt() {
    if (this.steady) return; // Ignatius changing stage: no hit breaks his clip
    if (this.anims.hurt && this.deathAt === null) this.hurtAt = this.now();
  }

  // Fell: plays the death clip and keeps its last pose (without one: just stops moving).
  // `down` = it already lies there (Morthul's heap when his crystal breaks): straight to the last pose.
  die(down = false) {
    this.freeze();
    this.action = null;
    if (this.anims.death) this.deathAt = this.now() - (down ? this.anims.death.length : 0);
  }

  // Walking (the battle tells it each frame): plays the walk clip on top of the hop.
  setWalking(on) {
    this.walking = on;
  }

  // Stunned (the battle tells it each frame): plays the stunned clip (dizzy loop). FROZEN = held dead still instead.
  setStunned(on, frozen = false) {
    this.stunned = on && !frozen;
    this.frozen = frozen;
  }

  // Frozen Demon Head: stuck inside an icicle, the character holds its current pose (no idle, no dizzy loop).
  encase(on) {
    this.heldPose = on ? this.clipPose() : null;
    for (const t of this.idleTweens) (on ? t.pause() : t.resume());
  }

  // A floor was won: the victory clip (if it has one).
  cheer() {
    this.playClip('victory');
  }

  // The texture of a part's picture, made once and shared: one per picture, per ice height (Freeze) and per elite
  // frame. Status tints and washes are NOT baked in (they were: one new picture per part, colour and strength, made in
  // the middle of a fight = dropped frames); they are a colour layer over the part (syncParts).
  texture(part) {
    const ice = part.look ? part.look.ice : 0;
    // The same picture as last frame, still on the part's image: no key to build.
    if (part.shown && part.madeKey === part.key && part.madeIce === ice && part.madeElite === this.elite && part.madeFrame === this.eliteFrame) return part.shown;
    const key = `px-${part.key}-${ice > 0 ? `i${Math.round(ice * 100)}` : ''}${this.elite ? `-e${this.elite.key}${this.eliteFrame}` : ''}`;
    const textures = this.scene.textures;
    if (!textures.exists(key)) {
      const iceCut = ice > 0 ? -ice * ((this.def.height || 24) + 2) : Infinity;
      const canvas = document.createElement('canvas');
      canvas.width = part.width;
      canvas.height = part.height;
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(part.width, part.height), d = img.data;
      part.pixels.forEach((row, y) =>
        row.forEach((c, x) => {
          if (c === null) return;
          if (this.elite) c = this.elite.color(c, Math.floor(part.left0 + x), Math.floor(part.top0 + y), this.eliteFrame, part.name); // an elite's body look (systems/eliteFx.js)
          if (part.top0 + y + 1 > iceCut) c = iceColor(c); // Freeze: ice climbs up from the feet
          const i = (y * part.width + x) * 4;
          d[i] = (c >> 16) & 255; d[i + 1] = (c >> 8) & 255; d[i + 2] = c & 255; d[i + 3] = 255;
        }),
      );
      ctx.putImageData(img, 0, 0);
      textures.addCanvas(key, canvas); // (one upload to the graphics card, with the pixels already in)
    }
    part.madeKey = part.key; part.madeIce = ice; part.madeElite = this.elite; part.madeFrame = this.eliteFrame;
    return key;
  }

  // Gentle idle motion for each part, as described in the part's "idle" data.
  playIdle() {
    this.idleStart = this.now();
    this.idleFrozenAt = null;
    if (this.anims.idle) return; // the idle clip does it
    for (const [name, p] of Object.entries(this.def.parts)) {
      const idle = p.idle;
      if (!idle) continue;
      const block = this.parts[name];
      const tween = {
        targets: block,
        duration: idle.duration,
        delay: idle.delay || 0,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      };
      if (idle.dy) tween.y = block.y + idle.dy;
      if (idle.angle) tween.angle = idle.angle;
      this.idleTweens.push(this.scene.tweens.add(tween));
    }
  }

  // Turns the character to look left (-1) or right (1) by mirroring it. The art itself looks the way
  // its weapon points (weapon part on the right = looks right). Keeps the current size.
  face(dir) {
    const weapon = this.def.parts.weapon;
    const artDir = weapon && weapon.x < 0 ? -1 : 1;
    const size = Math.abs(this.scaleY);
    this.setScale(size * dir * artDir, size);
  }

  // ---- skill animation (different from a normal attack) ---------------------------------------
  // Wind-up: the hero crouches and raises its weapon high over `ms`.
  castWindUp(ms) {
    this.stopAttack();
    this.castReset();
    if (this.playClip('windup', ms, true)) return; // held at its end until the release
    const w = this.parts.weapon;
    this.castTweens = [this.scene.tweens.add({ targets: this, castLift: -4, duration: ms, ease: 'Quad.easeOut' })];
    if (w) this.castTweens.push(this.scene.tweens.add({ targets: w, angle: w.restAngle - 55, duration: ms, ease: 'Quad.easeOut' })); // cocked back
  }

  // The skill goes off. Attack skill: a big overhead slash with a leap forward. Support skill: it
  // jumps up with the weapon held high, then settles.
  castRelease(kind) {
    this.stopAttack();
    this.castReset(true);
    if (this.playClip(kind === 'attack' ? 'skillAttack' : 'skillSupport')) {
      // The clip starts from its own crouch / cocked pose: drop the built-in wind-up pose.
      if (this.parts.weapon) this.parts.weapon.angle = this.parts.weapon.restAngle;
      this.castLift = 0;
      return;
    }
    if (this.action && this.action.id === 'windup') this.action = null;
    const w = this.parts.weapon;
    const tw = this.scene.tweens;
    if (kind === 'attack') {
      this.castTweens = [
        tw.add({ targets: this, castLift: 8, duration: 90, yoyo: true, ease: 'Quad.easeOut' }),
      ];
      if (w) this.castTweens.push(tw.add({ targets: w, angle: w.restAngle + 105, duration: 110, ease: 'Quad.easeIn', yoyo: true, hold: 140, onComplete: () => (w.angle = w.restAngle) }));
    } else {
      this.castTweens = [
        tw.add({ targets: this, castLift: 18, duration: 160, yoyo: true, ease: 'Quad.easeOut' }),
      ];
      if (w) this.castTweens.push(tw.add({ targets: w, angle: w.restAngle, delay: 300, duration: 200, ease: 'Quad.easeInOut', onStart: () => (w.angle = w.restAngle - 25) })); // held up a little, then back
    }
  }

  // Wind-up interrupted (stun...) or over: back to the normal pose.
  castCancel() {
    this.castReset(true);
    if (this.action && /^(windup|release)_|^windup$/.test(this.action.id)) this.action = null; // (release: a cut channel, Soul Drain)
    const w = this.parts.weapon;
    if (w) this.scene.tweens.add({ targets: w, angle: w.restAngle, duration: 150 });
    this.scene.tweens.add({ targets: this, castLift: 0, duration: 150 });
  }

  // A skill cuts the normal attack short (user: the hero stops its swing and starts the skill at once).
  stopAttack() {
    if (this.action && this.action.id === 'attack') this.action = null;
    if (this.swingTween) {
      this.swingTween.stop();
      this.swingTween = null;
      if (this.parts.weapon) this.parts.weapon.angle = this.parts.weapon.restAngle;
    }
    if (this.lungeTween) {
      this.lungeTween.stop();
      this.lungeTween = null;
      this.lunging = false;
      this.x = this.homeX;
      this.y = this.homeY;
    }
  }

  castReset(keepWeapon = false) {
    for (const t of this.castTweens || []) t.stop();
    this.castTweens = [];
    if (!keepWeapon && this.swingTween) this.swingTween.stop();
  }

  // An ELITE's body look (systems/eliteFx.js): look = { key, color(c, gx, gy, frame, partName) } recolours every pixel,
  // baked per frame; setEliteFrame() steps through the frames (each frame's pictures are made once and shared).
  setEliteLook(look) {
    this.elite = look;
    this.eliteFrame = 0;
    this.syncParts();
  }

  setEliteFrame(f) {
    if (!this.elite || f === this.eliteFrame) return;
    this.eliteFrame = f;
    this.syncParts();
  }

  // A faint colour wash over the whole character (morale): every part is mixed `amount` (0 to 1)
  // of the way towards `color`. amount 0 = the normal colours.
  setWash(color, amount) {
    for (const part of Object.values(this.parts)) part.wash = amount > 0 ? { color, amount } : null;
    this.mixTints();
    this.syncParts();
  }

  // Comes up out of the floor: head first, what is still under its feet line is cut off (syncParts).
  climb(ms) { this.climbing = { start: this.now(), ms }; this.syncParts(); }

  climbStep() {
    const c = this.climbing, q = Math.min(1, (this.now() - c.start) / c.ms), down = ((this.def.height || 24) + 2) * (1 - q) * (1 - q);
    for (const part of Object.values(this.parts)) for (const img of [part.image, part.over]) {
      if (!img) continue;
      if (q >= 1) { img.setCrop(); continue; }
      const top = img.y - part.originY * part.height + down;
      img.y += down;
      img.setCrop(0, 0, part.width, Math.max(0, Math.min(part.height, -top)));
    }
    if (q >= 1) this.climbing = null;
  }

  // The lit edge of the figure as it stands right now (a shield's line, systems/shieldFx.js): { line, ox, oy } in its own pixels,
  // mirrored when it faces left;
  // `on` + gx / gy = its filled cells (not mirrored), for systems/silhouette.js. Worked out again only when a part has moved.
  edgeLine() {
    const parts = Object.values(this.parts).filter((p) => p.image.visible), flip = this.scaleX < 0;
    const key = `${flip}` + parts.map((p) => `|${p.key},${Math.round(p.image.x * 2)},${Math.round(p.image.y * 2)},${Math.round(p.image.angle / 4)}`).join('');
    const made = (this.edges = this.edges || new Map());
    if (made.has(key)) return made.get(key);
    const first = this.parts.body || parts[0], frac = (v) => v - Math.floor(v), gx = frac(first.restX - first.anchor[0]), gy = frac(first.restY - first.anchor[1]); // the grid its pixels sit on
    const on = shapeOf(parts.map((p) => ({ pixels: p.pixels, x: p.image.x, y: p.image.y, ax: p.anchor[0], ay: p.anchor[1], angle: p.image.angle })), gx, gy);
    if (made.size > 40) made.clear();
    const out = { on, gx, gy, line: edgeLine(on, flip), ox: flip ? -gx : gx, oy: gy };
    made.set(key, out);
    return out;
  }

  // What its statuses do to the whole sprite: tint = [colour, amount] (mixed over every pixel) and
  // ice = 0..1 (Freeze: how far up from the feet the sprite has turned to ice). See systems/statusFx.js.
  setStatusLook(tint, ice = 0) {
    // Tint strength in 10% steps: every step is its own cached texture per part, finer steps only made more of them.
    if (tint) { const amount = Math.round(tint[1] * 10) / 10; tint = amount > 0 ? [tint[0], amount] : null; }
    ice = snapIce(ice, this.def.height || 24); // snapped to the pixel rows it covers (fewer cached pictures, same look)
    const look = tint || ice > 0 ? { tint, ice } : null;
    const sig = look ? `${tint ? tint.join('-') : ''}-${ice}` : '';
    if (sig === this.lookSig) return;
    this.lookSig = sig;
    for (const part of Object.values(this.parts)) part.look = look;
    this.mixTints();
    this.syncParts();
  }

  // A shine on the weapon (an "every Nth attack" is charged): a pulsing glow in `color`, or none (null).
  setGlow(color) {
    if (!color) {
      if (this.glow) { this.glowTween.stop(); this.glow.destroy(); this.glow = null; this.scene.events.off('update', this.glowFollow); }
      this.glowColor = null;
      return;
    }
    if (this.glow && this.glowColor === color) return;
    this.setGlow(null);
    const w = this.parts.weapon || Object.values(this.parts)[0];
    const size = Math.max(w.width, w.height) * 0.22 + 2;
    this.glowColor = color;
    const mid = () => w.y + (0.5 - (w.originY ?? 0.5)) * w.height; // the weapon's middle (it can turn around a handle)
    this.glow = this.scene.add.container(w.x, mid());
    this.glow.add([this.scene.add.circle(0, 0, size, color, 0.6), this.scene.add.circle(0, 0, size * 0.4, 0xffffff, 0.7)]);
    this.glow.list.forEach((c) => c.setBlendMode(Phaser.BlendModes.ADD));
    this.add(this.glow);
    this.glowTween = this.scene.tweens.add({ targets: this.glow, scale: { from: 0.8, to: 1.5 }, alpha: { from: 0.55, to: 1 }, duration: 240, yoyo: true, repeat: -1 });
    // the glow follows the weapon as it swings
    this.glowFollow = () => { if (this.glow) { this.glow.x = w.x; this.glow.y = mid(); } };
    this.scene.events.on('update', this.glowFollow);
  }

  // Stops the idle animation (the character holds its current pose). Used when a hero dies.
  freeze() {
    if (this.idleFrozenAt === null) this.idleFrozenAt = this.now(); // the idle clip holds too
    for (const t of this.idleTweens) t.stop();
    this.idleTweens = [];
  }

  destroy(fromScene) {
    this.homeScene.events.off('prerender', this.followPose);
    if (this.glowFollow) this.homeScene.events.off('update', this.glowFollow);
    for (const t of this.idleTweens) t.remove();
    super.destroy(fromScene);
  }

  // Quick jab towards a point and back.
  lunge(toX, toY) {
    // Only from its home spot (not while running or standing at an enemy).
    if (this.lunging || this.moveTween || this.x !== this.homeX || this.y !== this.homeY) return;
    this.lunging = true;
    const dx = toX - this.homeX;
    const dy = toY - this.homeY;
    const len = Math.hypot(dx, dy) || 1;
    this.lungeTween = this.scene.tweens.add({
      targets: this,
      x: this.homeX + (dx / len) * 26,
      y: this.homeY + (dy / len) * 26,
      duration: 90,
      yoyo: true,
      onComplete: () => {
        this.x = this.homeX;
        this.y = this.homeY;
        this.lunging = false;
        this.lungeTween = null;
      },
    });
  }

  // Moves to (x, y) in `duration` ms, then calls onDone. Any move already running is stopped first.
  moveTo(x, y, duration, opts = {}) {
    this.chase(() => ({ x, y }), duration, opts);
  }

  // Walks towards a spot that may move (getSpot() is asked every frame, e.g. a target that is itself
  // walking), arriving after `duration` ms, then calls onDone.
  // opts.ease: 'Linear' by default (constant speed, not floaty). opts.hop: { height, length } makes it
  // hop with every step like the door walk. opts.onUpdate runs every frame (to keep bars attached).
  chase(getSpot, duration, { onDone, onUpdate, ease = 'Linear', hop = null } = {}) {
    this.stopMove();
    const fromX = this.x;
    const fromY = this.y;
    const first = getSpot();
    const steps = hop ? Math.hypot(first.x - fromX, first.y - fromY) / hop.length : 0;
    this.walking = true;
    this.moveTween = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: Math.max(1, duration),
      ease,
      onUpdate: (tween) => {
        const p = tween.getValue();
        const spot = getSpot();
        this.x = fromX + (spot.x - fromX) * p;
        // Each step is one little hop: up and down, landing exactly at the end.
        this.hopOffset = hop ? Math.abs(Math.sin(p * steps * Math.PI)) * hop.height : 0;
        this.y = fromY + (spot.y - fromY) * p - this.hopOffset;
        if (onUpdate) onUpdate();
      },
      onComplete: () => {
        const spot = getSpot();
        this.x = spot.x;
        this.y = spot.y;
        this.hopOffset = 0;
        this.moveTween = null;
        this.walking = false;
        if (onDone) onDone();
      },
    });
  }

  // Stops a run (moveTo) or a jab (lunge) where it is.
  stopMove() {
    if (this.moveTween) this.moveTween.stop();
    this.moveTween = null;
    if (this.lungeTween) this.lungeTween.stop();
    this.lungeTween = null;
    this.lunging = false;
    this.walking = false;
    this.y += this.hopOffset; // stopped mid-hop: land
    this.hopOffset = 0;
  }

  // Swings the weapon part (if there is one) down and back up again.
  swing(duration, exact = false) {
    // An attack clip with a "hit" marker (`hitAt`) is stretched so the marker lands as the hit lands
    // (the part after it plays as follow-through); without one the whole clip fits the swing time.
    // (each version by its own marker: Vharox's second bite closes later than his first).
    if (this.anims.attack) {
      const id = exact ? 'attack' : this.pickClip('attack'), atk = this.anims[id];
      this.action = { id: 'attack', clip: id, start: this.now(), dur: atk.hitAt ? (duration * atk.length) / atk.hitAt : duration, hold: false };
      return;
    }
    const weapon = this.parts.weapon;
    if (!weapon) return;
    if (this.swingTween) this.swingTween.stop();
    const start = weapon.angle;
    this.swingTween = this.scene.tweens.add({
      targets: weapon,
      angle: start + 75,
      duration: duration / 2,
      yoyo: true,
      ease: 'Quad.easeIn',
      onComplete: () => {
        weapon.angle = start;
        this.swingTween = null;
      },
    });
  }

  // A shooter's attack (bow, staff, lute, flask...): plays the attack clip if it has one, else the weapon
  // kicks up and the whole body leans back a little, then both settle. Moves only the parts, so it works
  // wherever the character stands (the old jab only played from its home spot).
  shoot() {
    const M = SHOOT_MOTION;
    if (this.playClip('attack', this.anims.attack ? this.anims.attack.length : 0)) return; // its own clip starts as the shot leaves
    this.stopAttack();
    const weapon = this.parts.weapon;
    const w = this.def.parts.weapon;
    const back = w && w.x < 0 ? 1 : -1; // the art looks the way its weapon points; "back" is the other way
    const parts = Object.values(this.parts);
    const set = (p) => {
      for (const part of parts) part.x = part.restX + back * M.lean * p;
      if (weapon) weapon.angle = weapon.restAngle - M.kick * p;
    };
    const out = (k) => 1 - (1 - k) * (1 - k); // fast start
    const inOut = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
    this.swingTween = this.scene.tweens.addCounter({
      from: 0, to: M.up + M.back, duration: M.up + M.back, // quick kick out, slower settle back
      onUpdate: (t) => {
        const ms = t.getValue();
        set(ms < M.up ? out(ms / M.up) : 1 - inOut((ms - M.up) / M.back));
      },
      onComplete: () => { set(0); this.swingTween = null; },
      onStop: () => set(0),
    });
  }

  // A blessing (the Cleric's Grace heal): her `bless` clip if she has one, else a small hop with the staff raised
  // high, held, then lowered, and a short gold glow. Skipped while a skill is winding up (that pose wins).
  bless() {
    const M = BLESS_MOTION;
    if (this.action && this.action.id === 'windup') return;
    if ((this.castTweens || []).some((t) => t.isPlaying())) return;
    this.flash(M.glow, M.glowMs);
    if (this.playClip('bless', M.up + M.hold + M.down)) return;
    this.stopAttack();
    const w = this.parts.weapon;
    const tw = this.scene.tweens;
    this.castTweens = [tw.add({ targets: this, castLift: M.lift, duration: M.up, hold: M.hold, yoyo: true, ease: 'Quad.easeOut' })];
    if (w) {
      this.castTweens.push(tw.add({
        targets: w, angle: w.restAngle - M.raise, duration: M.up, hold: M.hold, ease: 'Quad.easeOut',
        yoyo: true, onComplete: () => (w.angle = w.restAngle),
      }));
    }
  }

  // Lights up all parts in one colour for a moment (white = a normal hit).
  flash(color = 0xffffff, ms = 80) {
    if (this.steady) return;
    if (isWhiteFlash(color)) return; // no white flashes on a body (config.js)
    for (const part of Object.values(this.parts)) part.image.setTint(color).setTintMode(Phaser.TintModes.FILL);
    this.flashing = true;
    this.scene.time.delayedCall(ms, () => {
      if (!this.active) return;
      this.flashing = false;
      for (const part of Object.values(this.parts)) part.image.clearTint();
    });
  }
}

// A HEAD-ONLY portrait (game over hero cards, skill book rows): a Character with every part but the head hidden,
// placed so the head's middle sits on (cx, cy).
export function headPortrait(scene, def, cx, cy, scale) {
  const head = def.parts.head || Object.values(def.parts)[0];
  const ch = new Character(scene, cx - head.x * scale, cy - head.y * scale, def).setScale(scale);
  const keep = ch.parts.head || Object.values(ch.parts)[0];
  for (const part of Object.values(ch.parts)) if (part !== keep) part.image.setVisible(false);
  return ch;
}
