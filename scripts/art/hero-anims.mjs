// Writes the heroes' keyframe clips (`anims` in src/data/heroes.json). usage: node scripts/art/hero-anims.mjs
// The clips are described here as POSES at moments in time, and turned into the timeline's tracks (x / y / angle per
// part). They stay editable in the Character Studio afterwards (running this again overwrites the heroes listed below).
//
// A key is [time ms, ease to the next key, pose]. A pose:
//   L = the whole hero leans (degrees around the feet, + = forward), X / Y = the whole hero shifts (pixels, -Y = up),
//   C = crouch (everything but the body sinks C pixels),
//   h / w / s / o / b = extra for head / weapon / shield / offhand / body: [angle, x, y].
// The art looks RIGHT: +x = forward, a + angle turns a part clockwise (a sword tip goes forward and down).
import fs from 'node:fs';

const FILE = new URL('../../src/data/heroes.json', import.meta.url);
const CODE = { body: 'b', head: 'h', weapon: 'w', shield: 's', offhand: 'o' };
const round = (v) => Math.round(v * 100) / 100;

function build(def, { length, hitAt, keys }) {
  const tracks = {};
  for (const [name, p] of Object.entries(def.parts)) {
    const px = p.x - p.w / 2 + p.anchor[0], py = p.y - p.h / 2 + p.anchor[1]; // the part's turning point
    const t = { x: [], y: [], angle: [] };
    for (const [time, ease, pose] of keys) {
      const e = pose[CODE[name]] || [0, 0, 0];
      const th = ((pose.L || 0) * Math.PI) / 180;
      const lx = px * Math.cos(th) - py * Math.sin(th) - px, ly = px * Math.sin(th) + py * Math.cos(th) - py;
      const sink = name === 'body' ? 0 : (pose.C || 0) * (name === 'head' || name === 'weapon' ? 1 : 0.6);
      t.x.push({ t: time, v: round(lx + (pose.X || 0) + (e[1] || 0)), ease });
      t.y.push({ t: time, v: round(ly + (pose.Y || 0) + sink + (e[2] || 0)), ease });
      t.angle.push({ t: time, v: round((pose.L || 0) + (e[0] || 0)), ease });
    }
    for (const prop of Object.keys(t)) if (t[prop].every((k) => Math.abs(k.v) < 0.01)) delete t[prop];
    if (Object.keys(t).length) tracks[name] = t;
  }
  return hitAt ? { length, hitAt, tracks } : { length, tracks };
}

// ---- clips every hero shares (o = that hero's numbers) ----------------------------------------------------------
const REST = {};
function common(o) {
  const I = o.idleMs, W = o.walkMs;
  return {
    // Breathing: the chest rises, the head follows a beat later, the weapon hand drifts.
    idle: { length: I, keys: [
      [0, 'ease', REST],
      [I * 0.25, 'ease', { b: [0, 0, -0.5], h: [0, 0, -0.3], w: [o.sway * 0.5, 0, -0.5], s: [0, 0, -0.2], o: [-o.sway * 0.15, 0, -0.3] }],
      [I * 0.5, 'ease', { b: [0, 0, -1], h: [-1.5, 0, -1.3], w: [o.sway, 0, -1], s: [-2, 0, -0.8], o: [-o.sway * 0.3, 0, -0.8] }],
      [I * 0.65, 'ease', { b: [0, 0, -0.7], h: [-1, 0, -1.6], w: [o.sway * 0.8, 0, -0.9], s: [-2, 0, -1], o: [-o.sway * 0.25, 0, -1] }],
      [I, 'ease', REST],
    ] },
    // Two steps per loop: leaning in, the head nods, the arms swing against each other.
    walk: { length: W, keys: [
      [0, 'ease', { h: [3, 0, 0], w: [-o.armSwing, -0.5, 0], s: [0, 0.8, 0], o: [o.armSwing * 0.3, 0.3, 0] }],
      [W * 0.25, 'ease', { b: [0, 0, -1], h: [-2, 0, -1.4], w: [0, 0, -1], s: [0, 0, -1], o: [0, 0, -1] }],
      [W * 0.5, 'ease', { h: [3, 0, 0], w: [o.armSwing, 0.5, 0], s: [0, -0.8, 0], o: [-o.armSwing * 0.3, -0.3, 0] }],
      [W * 0.75, 'ease', { b: [0, 0, -1], h: [-2, 0, -1.4], w: [0, 0, -1], s: [0, 0, -1], o: [0, 0, -1] }],
      [W, 'ease', { h: [3, 0, 0], w: [-o.armSwing, -0.5, 0], s: [0, 0.8, 0], o: [o.armSwing * 0.3, 0.3, 0] }],
    ] },
    // A flinch: knocked down into itself, the head jolts, then it springs back up. Added on top of what it is doing.
    hurt: { length: 260, keys: [
      [0, 'ease', REST],
      [55, 'ease', { C: 1.6, h: [-9, -0.6, 0], w: [-6, 0.6, 0], s: [8, -0.6, 0], o: [8, -0.6, 0] }],
      [150, 'ease', { Y: -0.8, h: [4, 0.3, -0.3], w: [4, 0, -0.5] }],
      [260, 'ease', REST],
    ] },
    // Dizzy: swaying on its feet, the head lolls a beat behind, the weapon hangs low.
    stunned: { length: 1000, keys: [
      [0, 'ease', { L: -4, h: [9, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-8, 0, 1] }],
      [250, 'ease', { L: 0, h: [-5, 0, 0.8], w: [32, 0, 1.3], s: [-12, 0, 1.2], o: [-10, 0, 1.2] }],
      [500, 'ease', { L: 4, h: [-10, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-8, 0, 1] }],
      [750, 'ease', { L: 0, h: [5, 0, 0.8], w: [32, 0, 1.3], s: [-12, 0, 1.2], o: [-10, 0, 1.2] }],
      [1000, 'ease', { L: -4, h: [9, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-8, 0, 1] }],
    ] },
    // Going limp (the game itself tips the hero over): the head drops back, the weapon slips out of the hand.
    death: { length: 600, keys: [
      [0, 'ease', REST],
      [130, 'ease', { h: [-16, -1, 0], w: [25, 1, 0], s: [-15, -0.5, 0], o: [-10, -0.5, 0] }],
      [600, 'bounce', { h: [-9, -0.5, 0.5], w: [85, 4, 2], s: [-40, -2, 1.5], o: [-35, -1.5, 1.5] }],
    ] },
    // Won: a dip, a hop with the weapon thrown up, a soft landing, one more pump of the weapon.
    victory: { length: 1000, keys: [
      [0, 'ease', REST],
      [130, 'ease', { C: 1.2, L: -2, w: [10, 0, 0] }],
      [300, 'ease', { Y: -5, h: [-8, 0, -0.5], w: [o.cheer, 0.5, -5], s: [-12, 0, -1.5], o: [-o.cheer * 0.3, 0, -1.5] }],
      [470, 'ease', { C: 1, w: [o.cheer * 0.5, 0.3, -2], h: [3, 0, 0] }],
      [600, 'ease', { h: [-5, 0, -0.5], w: [o.cheer, 0.5, -5.5], s: [-8, 0, -1], o: [-o.cheer * 0.3, 0, -1.5] }],
      [760, 'ease', { h: [-5, 0, -0.5], w: [o.cheer * 0.9, 0.5, -5], s: [-8, 0, -1], o: [-o.cheer * 0.3, 0, -1.5] }],
      [1000, 'ease', REST],
    ] },
  };
}

// A held pose that trembles a little (the end of a wind-up): keys from `from` ms to `to` ms.
function tremble(from, to, pose, amount) {
  const keys = [];
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const w = pose.w || [0, 0, 0];
    const d = i === steps ? 0 : (i % 2 ? amount : -amount);
    keys.push([Math.round(from + ((to - from) * i) / steps), 'ease', { ...pose, w: [w[0] + d, w[1], w[2]] }]);
  }
  return keys;
}

// TOP-DOWN RULE (user, session 66: the first try 'fits a sidescroller'): the enemy is usually ABOVE or below the hero,
// so attacks and skills never lean or lunge sideways (no L, no X). The hero stays upright: crouch, hop, weapon arc.
// The scene itself moves the hero toward its target (melee step-in, skill jab / recoil / leap).

// ---- KNIGHT: sword and shield. Heavy, planted; the shield leads his skill (Defense Bash). -------------------------
function knight() {
  const braced = { C: 1.8, h: [-2, 0, 0], w: [16, 1, 1], s: [0, 4, -1.5] };
  return {
    ...common({ idleMs: 1800, walkMs: 440, sway: 5, armSwing: 9, cheer: -10 }),
    // He dips with the sword lifted, chops it down as he rises (the hit), the blade hangs low, back on guard.
    attack: { length: 520, hitAt: 220, keys: [
      [0, 'ease', REST],
      [100, 'linear', { C: 1, h: [-3, 0, 0], w: [-24, 0, -4], s: [0, 0, -0.5] }],
      [220, 'ease', { Y: -1.5, h: [3, 0, 0], w: [88, 1, 0], s: [0, 0, -1] }],
      [310, 'ease', { C: 0.8, h: [2, 0, 0], w: [96, 1, 0.5], s: [0, 0, 0.3] }],
      [520, 'back', REST],
    ] },
    // DEFENSE BASH (user: 'Knight skill is the shield bash'): the SHIELD does it, the sword stays out of the way.
    // He sinks low and pulls the shield in front of his chest, sword lowered behind it.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(260, 500, braced, 2)] },
    // He drives up off his feet and punches the shield out, holds it there, then brings it back to his side.
    skillAttack: { length: 500, keys: [
      [0, 'linear', braced],
      [90, 'ease', { Y: -3.5, h: [3, 0, 0], w: [22, 1, 1], s: [0, 5, -6.5] }],
      [170, 'ease', { Y: -1, h: [2, 0, 0], w: [22, 1, 1], s: [0, 5, -5] }],
      [300, 'ease', { C: 0.8, h: [1, 0, 0], w: [18, 1, 1], s: [0, 4.5, -3.5] }],
      [500, 'back', REST],
    ] },
    // Sword straight up like a banner, shield to his chest, then he stamps down.
    skillSupport: { length: 560, keys: [
      [0, 'ease', braced],
      [150, 'ease', { Y: -3, h: [-7, 0, -0.5], w: [-4, 0.5, -6.5], s: [0, 2, -3] }],
      [330, 'ease', { C: 1, h: [2, 0, 0], w: [-4, 0.5, -6], s: [0, 2, -2.5] }],
      [420, 'ease', { h: [-3, 0, 0], w: [-4, 0.5, -5], s: [0, 1.5, -2] }],
      [560, 'ease', REST],
    ] },
  };
}

// ---- ARCHER: a bow. Light on her feet; every shot bounces her. ------------------------------------------------------
function archer() {
  const drawn = { C: 1.4, h: [-4, 0, 0], w: [-8, -1, -2.5] };
  return {
    ...common({ idleMs: 1500, walkMs: 380, sway: 3, armSwing: 6, cheer: -8 }),
    // The arrow is already loose: the bow kicks up, she drops with the recoil, then settles to nock the next.
    attack: { length: 420, keys: [
      [0, 'ease', { w: [-6, 0, -1.5] }],
      [60, 'ease', { C: 1.2, h: [-4, 0, 0], w: [10, 0.5, -3] }],
      [190, 'ease', { Y: -0.8, h: [2, 0, 0], w: [14, 0, 0.5] }],
      [420, 'ease', REST],
    ] },
    // She sinks low, the bow lifted and drawn.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(280, 500, drawn, 2)] },
    // The big shot throws her off her feet for a moment.
    skillAttack: { length: 460, keys: [
      [0, 'linear', drawn],
      [60, 'ease', { C: 2, h: [5, 0, 0], w: [16, 1, -4] }],
      [170, 'ease', { Y: -3.5, h: [-7, 0, -0.5], w: [-6, 0, -3] }],
      [300, 'ease', { C: 1, h: [3, 0, 0], w: [8, 0, 0.5] }],
      [460, 'ease', REST],
    ] },
    // A hop, the bow held high over her head.
    skillSupport: { length: 540, keys: [
      [0, 'ease', drawn],
      [160, 'ease', { Y: -4.5, h: [-8, 0, -0.5], w: [-6, 0.5, -7.5] }],
      [330, 'ease', { C: 1, h: [3, 0, 0], w: [-4, 0.5, -6] }],
      [540, 'ease', REST],
    ] },
  };
}

// ---- MAGE: a staff with an orb. He barely moves his feet: the staff does the work, and he floats when he casts. ----
function mage() {
  const gathering = { Y: -2, h: [-5, 0, -0.3], w: [-8, 0.5, -5] };
  return {
    ...common({ idleMs: 1900, walkMs: 460, sway: 4, armSwing: 5, cheer: -8 }),
    // The bolt is away: the staff has flicked up, snaps down, and comes to rest.
    attack: { length: 460, keys: [
      [0, 'ease', { w: [-8, 0, -3.5], h: [-3, 0, 0] }],
      [70, 'ease', { C: 0.8, h: [3, 0, 0], w: [24, 1, -1] }],
      [200, 'ease', { h: [-2, 0, 0], w: [-5, 0, -1.5] }],
      [460, 'ease', REST],
    ] },
    // He lifts off the floor, the staff rising as the spell gathers.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(260, 500, gathering, 4)] },
    // He rises a little more, then drops and brings the staff down hard.
    skillAttack: { length: 480, keys: [
      [0, 'ease', gathering],
      [90, 'linear', { Y: -3.5, h: [-7, 0, -0.5], w: [-14, 0.5, -6.5] }],
      [190, 'ease', { C: 1.5, h: [5, 0, 0], w: [48, 1.5, 0] }],
      [300, 'ease', { C: 0.8, h: [3, 0, 0], w: [40, 1.5, 0] }],
      [480, 'ease', REST],
    ] },
    // He rises higher, the staff straight up, and sinks back down slowly.
    skillSupport: { length: 600, keys: [
      [0, 'ease', gathering],
      [170, 'ease', { Y: -5, h: [-8, 0, -0.5], w: [-2, 0.5, -7] }],
      [360, 'ease', { Y: -4, h: [-5, 0, -0.3], w: [-2, 0.5, -6.5] }],
      [600, 'ease', REST],
    ] },
  };
}

// ---- BERSERKER: a heavy mace. Wild and loose; everything is bigger than it needs to be. ----------------------------
function berserker() {
  const coiled = { C: 2.2, h: [5, 0, 0], w: [-14, 0, -5] };
  return {
    ...common({ idleMs: 1200, walkMs: 380, sway: 8, armSwing: 14, cheer: -14 }),
    // A big wind back and a wild swing that drags him up off his heels, the mace hanging low after.
    attack: { length: 560, hitAt: 220, keys: [
      [0, 'ease', REST],
      [100, 'linear', { C: 1.4, h: [-5, 0, 0], w: [-30, 0, -5] }],
      [220, 'ease', { Y: -2.5, h: [6, 0, 0], w: [108, 1.5, 0.5] }],
      [320, 'ease', { C: 1.2, h: [5, 0, 0.3], w: [122, 1.5, 1.5] }],
      [560, 'back', REST],
    ] },
    // He coils right down, the mace shaking over his head.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(240, 500, coiled, 7)] },
    // SAVAGE LEAP (the scene throws him up and at the enemy; it lands at 260 ms): mace high through the air, smashed
    // down on landing, held in the crater, then he straightens.
    skillAttack: { length: 760, keys: [
      [0, 'ease', coiled],
      [110, 'ease', { h: [-9, 0, -0.5], w: [-32, 0, -7.5] }],
      [200, 'linear', { h: [-9, 0, -0.5], w: [-36, 0, -7.5] }],
      [265, 'ease', { C: 2.2, h: [7, 0, 0], w: [118, 2, 1.5] }],
      [520, 'ease', { C: 1.8, h: [6, 0, 0], w: [114, 2, 1.5] }],
      [760, 'back', REST],
    ] },
    // BLOOD FEAST: a roar. Head thrown back, the mace pumped in the air twice.
    skillSupport: { length: 640, keys: [
      [0, 'ease', coiled],
      [140, 'ease', { Y: -2.5, h: [-14, 0, -1], w: [-10, 0.5, -7.5] }],
      [260, 'ease', { h: [-12, 0, -0.5], w: [-2, 0.5, -4.5] }],
      [370, 'ease', { Y: -1.5, h: [-14, 0, -1], w: [-12, 0.5, -7.5] }],
      [480, 'ease', { C: 0.8, h: [-6, 0, 0], w: [-4, 0.3, -3] }],
      [640, 'ease', REST],
    ] },
  };
}

// ---- ROGUE: two daggers. Quick and low. The RIGHT dagger does the work; the left one stays tucked at his side as a
// guard and barely moves (user: with both swinging he 'feels whacky, always flapping').
function rogue() {
  const low = { C: 2, h: [3, 0, 0], w: [-6, -0.5, -1.5], o: [5, 0.5, -0.5] };
  const back = { C: 1.6, h: [-3, 0, 0], w: [4, -0.8, -1], o: [5, 0.5, -0.5] }; // the dagger drawn back
  const stab = (c, a) => ({ C: c, h: [4, 0, 0], w: [a, 2.2, -1.5], o: [5, 0.5, -0.8] }); // the dagger driven out
  return {
    ...common({ idleMs: 1100, walkMs: 320, sway: 3, armSwing: 5, cheer: -10 }),
    // One short, fast stab (the hit) and straight back to guard.
    attack: { length: 400, hitAt: 220, keys: [
      [0, 'ease', REST],
      [120, 'linear', { C: 1, h: [-3, 0, 0], w: [-8, -0.8, -2], o: [4, 0.3, -0.5] }],
      [220, 'ease', { Y: -1, h: [4, 0, 0], w: [64, 2, -1], o: [5, 0.5, -0.8] }],
      [290, 'ease', { C: 0.5, h: [2, 0, 0], w: [58, 1.8, -0.8], o: [4, 0.3, -0.5] }],
      [400, 'ease', REST],
    ] },
    // He drops low, the dagger held close.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(260, 500, low, 2)] },
    // MULTISTRIKE: five stabs with the same hand, in and out, too fast to stand back up between them.
    skillAttack: { length: 600, keys: [
      [0, 'linear', low],
      [60, 'linear', stab(1.2, 58)], [105, 'linear', back],
      [160, 'linear', stab(1, 66)], [205, 'linear', back],
      [260, 'linear', stab(1.2, 56)], [305, 'linear', back],
      [360, 'linear', stab(1, 68)], [405, 'linear', back],
      [460, 'ease', { Y: -1.5, h: [5, 0, 0], w: [78, 2.5, -1.5], o: [5, 0.5, -0.8] }],
      [600, 'ease', REST],
    ] },
    // SMOKE BOMB: a hop, his right hand high, and he throws it at his own feet.
    skillSupport: { length: 520, keys: [
      [0, 'ease', low],
      [140, 'ease', { Y: -4, h: [-7, 0, -0.5], w: [-8, 0.5, -6.5], o: [4, 0.3, -1] }],
      [250, 'ease', { C: 2, h: [6, 0, 0], w: [70, 1, 1], o: [5, 0.5, 0] }],
      [350, 'ease', { C: 1.4, h: [3, 0, 0], w: [54, 1, 0.5], o: [4, 0.3, 0] }],
      [520, 'ease', REST],
    ] },
  };
}

// ---- SAMURAI: a long katana. Still, then sudden: he waits, cuts in one frame, and holds the finish. ------------------
function samurai() {
  const poised = { C: 1.6, h: [3, 0, 0], w: [-8, -0.5, 1] };
  return {
    ...common({ idleMs: 2100, walkMs: 420, sway: 2, armSwing: 5, cheer: -8 }),
    // IAIDO: almost nothing, then the cut is simply there (the hit); he holds the blade out before bringing it back.
    attack: { length: 560, hitAt: 220, keys: [
      [0, 'ease', REST],
      [150, 'linear', { C: 1, h: [-2, 0, 0], w: [-12, 0, -1.5] }],
      [220, 'ease', { C: 0.6, h: [3, 0, 0], w: [112, 2, 0] }],
      [360, 'ease', { C: 0.6, h: [3, 0, 0], w: [116, 2, 0.3] }],
      [560, 'ease', REST],
    ] },
    // He sinks, perfectly still, hand on the blade.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(300, 500, poised, 0.6)] },
    // WIND CUTTER: one wide sweep across the whole row, from far back to far forward, held long.
    skillAttack: { length: 600, keys: [
      [0, 'linear', poised],
      [50, 'linear', { C: 1.6, h: [-4, 0, 0], w: [-34, -0.5, -3] }],
      [120, 'ease', { C: 0.8, h: [5, 0, 0], w: [128, 2.5, 0.5] }],
      [380, 'ease', { C: 0.8, h: [4, 0, 0], w: [132, 2.5, 0.8] }],
      [600, 'ease', REST],
    ] },
    // COUNTER STANCE: the blade comes up on guard in front of him and stays there.
    skillSupport: { length: 620, keys: [
      [0, 'ease', poised],
      [130, 'ease', { C: 1.2, h: [-2, 0, 0], w: [14, -1.5, -3.5] }],
      [420, 'ease', { C: 1, h: [-2, 0, 0], w: [12, -1.5, -3.2] }],
      [620, 'ease', REST],
    ] },
  };
}

// ---- CLERIC: a holy staff. Gentle and upright; she lifts things rather than swinging them. -------------------------
function cleric() {
  const praying = { Y: -0.8, h: [6, 0, 0.6], w: [-3, -0.5, -3.5] };
  return {
    ...common({ idleMs: 1900, walkMs: 440, sway: 3, armSwing: 5, cheer: -6 }),
    // The light is away: the staff has dipped toward the enemy and lifts back.
    attack: { length: 460, keys: [
      [0, 'ease', { w: [-5, 0, -3], h: [-2, 0, 0] }],
      [80, 'ease', { C: 0.6, h: [3, 0, 0], w: [16, 0.5, -1] }],
      [220, 'ease', { h: [-1, 0, 0], w: [-3, 0, -1.2] }],
      [460, 'ease', REST],
    ] },
    // On her toes, head bowed, the staff lifted in both hands.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(280, 500, praying, 1.5)] },
    // HOLY NOVA: head up, the staff thrust straight to the sky, then lowered.
    skillAttack: { length: 560, keys: [
      [0, 'ease', praying],
      [120, 'ease', { Y: -3, h: [-9, 0, -0.5], w: [-2, 0.5, -7.5] }],
      [300, 'ease', { Y: -2, h: [-7, 0, -0.3], w: [-2, 0.5, -7] }],
      [560, 'ease', REST],
    ] },
    // SANCTUARY: she lifts the staff and plants it firmly on the floor.
    skillSupport: { length: 600, keys: [
      [0, 'ease', praying],
      [150, 'ease', { Y: -1.5, h: [-5, 0, -0.3], w: [0, 0, -5.5] }],
      [260, 'ease', { C: 1.3, h: [4, 0, 0], w: [0, 0, 1.5] }],
      [400, 'ease', { C: 0.8, h: [2, 0, 0], w: [0, 0, 1.2] }],
      [600, 'ease', REST],
    ] },
  };
}

// ---- NECROMANCER: a skull staff. Hunched and twitchy; he never leaves the floor. -----------------------------------
function necromancer() {
  const hunched = { C: 2, h: [8, 0, 0.5], w: [-8, 0, -4] };
  return {
    ...common({ idleMs: 2200, walkMs: 480, sway: 6, armSwing: 6, cheer: -8 }),
    // The bolt is away: the skull has jabbed at the enemy, his head following it, and draws back.
    attack: { length: 480, keys: [
      [0, 'ease', { w: [-6, 0, -2.5] }],
      [70, 'ease', { C: 0.8, h: [6, 0.3, 0], w: [30, 1.5, -1] }],
      [220, 'ease', { h: [-3, 0, 0], w: [-6, 0, -1] }],
      [480, 'ease', REST],
    ] },
    // He folds over the staff, the skull rattling.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(240, 500, hunched, 6)] },
    // DEATH COIL: the staff snaps up and is whipped down at the enemy.
    skillAttack: { length: 520, keys: [
      [0, 'ease', hunched],
      [90, 'linear', { C: 0.5, h: [-8, 0, -0.3], w: [-16, 0.5, -6.5] }],
      [180, 'ease', { C: 1.8, h: [7, 0.3, 0], w: [54, 2, 0] }],
      [320, 'ease', { C: 1.4, h: [5, 0, 0], w: [46, 2, 0] }],
      [520, 'ease', REST],
    ] },
    // BONE SACRIFICE: head thrown back, the staff held up to call them in, then struck on the floor.
    skillSupport: { length: 640, keys: [
      [0, 'ease', hunched],
      [150, 'ease', { h: [-13, 0, -0.8], w: [-3, 0.5, -7] }],
      [330, 'ease', { h: [-11, 0, -0.5], w: [-3, 0.5, -6.5] }],
      [420, 'ease', { C: 1.6, h: [5, 0, 0], w: [0, 0, 1.5] }],
      [640, 'ease', REST],
    ] },
  };
}

// ---- BARD (the warden with the hook and chain): solid and patient; the hook swings, catches and YANKS. ---------------
function warden() {
  const swung = { C: 1.4, h: [-3, 0, 0], w: [95, 1, -1] }; // the hook out at his side, away from his face
  return {
    ...common({ idleMs: 1700, walkMs: 440, sway: 5, armSwing: 9, cheer: -10 }),
    // The hook comes over (the hit) and is yanked straight back.
    attack: { length: 540, hitAt: 220, keys: [
      [0, 'ease', REST],
      [100, 'linear', { C: 0.8, h: [-3, 0, 0], w: [-22, 0, -3.5] }],
      [220, 'ease', { Y: -1.2, h: [4, 0, 0], w: [84, 1.5, 0] }],
      [330, 'ease', { C: 1.2, h: [-4, 0, 0], w: [48, -1, 1] }],
      [540, 'ease', REST],
    ] },
    // He swings the hook at his side like a pendulum, wider each time.
    windup: { length: 500, keys: [
      [0, 'ease', REST],
      [130, 'ease', { C: 1, h: [-2, 0, 0], w: [70, 1, -1] }],
      [230, 'ease', { C: 1.2, h: [-3, 0, 0], w: [30, 0.5, -1] }],
      [330, 'ease', { C: 1.4, h: [-3, 0, 0], w: [105, 1, -1] }],
      [420, 'ease', { C: 1.4, h: [-3, 0, 0], w: [40, 0.5, -1] }],
      [500, 'ease', swung],
    ] },
    // CHAIN HOOK: the throw, then he hauls back on the chain with his whole body.
    skillAttack: { length: 620, keys: [
      [0, 'linear', swung],
      [80, 'ease', { Y: -1.5, h: [5, 0, 0], w: [78, 2, -2] }],
      [230, 'ease', { h: [4, 0, 0], w: [82, 2, -1.5] }],
      [340, 'ease', { C: 2, h: [-7, 0, 0], w: [24, -1.5, 1] }],
      [450, 'ease', { C: 1.4, h: [-4, 0, 0], w: [16, -1, 0.5] }],
      [620, 'ease', REST],
    ] },
    // LOCKDOWN: the hook goes up and is driven into the floor.
    skillSupport: { length: 600, keys: [
      [0, 'ease', swung],
      [130, 'ease', { Y: -3, h: [-7, 0, -0.5], w: [-10, 0.5, -7] }],
      [230, 'ease', { C: 2, h: [6, 0, 0], w: [96, 1.5, 1.5] }],
      [400, 'ease', { C: 1.5, h: [4, 0, 0], w: [92, 1.5, 1.5] }],
      [600, 'ease', REST],
    ] },
  };
}

// ---- ALCHEMIST: a flask. Fidgety; he tosses underarm and shakes whatever he is about to throw. ----------------------
function alchemist() {
  const shaking = { C: 1, h: [4, 0, 0], w: [0, 0, -4] };
  return {
    ...common({ idleMs: 1400, walkMs: 380, sway: 7, armSwing: 10, cheer: -14 }),
    // The flask is in the air: his arm has flicked up, and drops to fetch the next.
    attack: { length: 440, keys: [
      [0, 'ease', { Y: -0.8, w: [-26, 0.5, -6], h: [-4, 0, 0] }],
      [80, 'ease', { Y: -1.5, h: [-6, 0, -0.3], w: [-38, 1, -7.5] }],
      [220, 'ease', { C: 0.8, h: [3, 0, 0], w: [8, 0, 0.5] }],
      [440, 'ease', REST],
    ] },
    // He shakes the flask hard, bouncing on his feet.
    windup: { length: 500, keys: [[0, 'ease', REST], ...tremble(200, 500, shaking, 14)] },
    // FLASK BARRAGE: five quick tosses, one after another.
    skillAttack: { length: 680, keys: [
      [0, 'linear', shaking],
      ...[0, 1, 2, 3, 4].flatMap((i) => [
        [60 + i * 110, 'linear', { Y: -1.5, h: [-5, 0, -0.3], w: [-36, 1, -7.5] }],
        [115 + i * 110, 'linear', { C: 0.8, h: [2, 0, 0], w: [6, 0, -1] }],
      ]),
      [680, 'ease', REST],
    ] },
    // MYSTERY BREW: a hop, the flask held high and tipped out over the squad.
    skillSupport: { length: 600, keys: [
      [0, 'ease', shaking],
      [150, 'ease', { Y: -4, h: [-8, 0, -0.5], w: [-20, 0.5, -8] }],
      [280, 'ease', { Y: -1, h: [-6, 0, -0.3], w: [-72, 1, -8.5] }],
      [420, 'ease', { C: 0.8, h: [2, 0, 0], w: [-60, 1, -7] }],
      [600, 'ease', REST],
    ] },
  };
}

const HEROES = { knight, berserker, rogue, archer, samurai, mage, cleric, necromancer, warden, alchemist };

const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
for (const def of list) {
  const make = HEROES[def.id];
  if (!make) continue;
  def.anims = Object.fromEntries(Object.entries(make()).map(([id, clip]) => [id, build(def, { ...clip, keys: clip.keys.map(([t, e, p]) => [Math.round(t), e, p]) })]));
  console.log(def.id, Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(list, null, 2) + '\n');
