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
      [I * 0.25, 'ease', { b: [0, 0, -0.5], h: [0, 0, -0.3], w: [o.sway * 0.5, 0, -0.5], s: [0, 0, -0.2], o: [-o.sway * 0.4, 0, -0.3] }],
      [I * 0.5, 'ease', { b: [0, 0, -1], h: [-1.5, 0, -1.3], w: [o.sway, 0, -1], s: [-2, 0, -0.8], o: [-o.sway, 0, -0.8] }],
      [I * 0.65, 'ease', { b: [0, 0, -0.7], h: [-1, 0, -1.6], w: [o.sway * 0.8, 0, -0.9], s: [-2, 0, -1], o: [-o.sway * 0.8, 0, -1] }],
      [I, 'ease', REST],
    ] },
    // Two steps per loop: leaning in, the head nods, the arms swing against each other.
    walk: { length: W, keys: [
      [0, 'ease', { h: [3, 0, 0], w: [-o.armSwing, -0.5, 0], s: [0, 0.8, 0], o: [o.armSwing, 0.6, 0] }],
      [W * 0.25, 'ease', { b: [0, 0, -1], h: [-2, 0, -1.4], w: [0, 0, -1], s: [0, 0, -1], o: [0, 0, -1] }],
      [W * 0.5, 'ease', { h: [3, 0, 0], w: [o.armSwing, 0.5, 0], s: [0, -0.8, 0], o: [-o.armSwing, -0.6, 0] }],
      [W * 0.75, 'ease', { b: [0, 0, -1], h: [-2, 0, -1.4], w: [0, 0, -1], s: [0, 0, -1], o: [0, 0, -1] }],
      [W, 'ease', { h: [3, 0, 0], w: [-o.armSwing, -0.5, 0], s: [0, 0.8, 0], o: [o.armSwing, 0.6, 0] }],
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
      [0, 'ease', { L: -4, h: [9, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-24, 0, 1] }],
      [250, 'ease', { L: 0, h: [-5, 0, 0.8], w: [32, 0, 1.3], s: [-12, 0, 1.2], o: [-28, 0, 1.2] }],
      [500, 'ease', { L: 4, h: [-10, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-24, 0, 1] }],
      [750, 'ease', { L: 0, h: [5, 0, 0.8], w: [32, 0, 1.3], s: [-12, 0, 1.2], o: [-28, 0, 1.2] }],
      [1000, 'ease', { L: -4, h: [9, 0, 0.5], w: [28, 0, 1], s: [-10, 0, 1], o: [-24, 0, 1] }],
    ] },
    // Going limp (the game itself tips the hero over): the head drops back, the weapon slips out of the hand.
    death: { length: 600, keys: [
      [0, 'ease', REST],
      [130, 'ease', { h: [-16, -1, 0], w: [25, 1, 0], s: [-15, -0.5, 0], o: [-20, -0.5, 0] }],
      [600, 'bounce', { h: [-9, -0.5, 0.5], w: [85, 4, 2], s: [-40, -2, 1.5], o: [-75, -3, 2] }],
    ] },
    // Won: a dip, a hop with the weapon thrown up, a soft landing, one more pump of the weapon.
    victory: { length: 1000, keys: [
      [0, 'ease', REST],
      [130, 'ease', { C: 1.2, L: -2, w: [10, 0, 0] }],
      [300, 'ease', { Y: -5, h: [-8, 0, -0.5], w: [o.cheer, 0.5, -5], s: [-12, 0, -1.5], o: [-o.cheer * 0.6, 0, -3] }],
      [470, 'ease', { C: 1, w: [o.cheer * 0.5, 0.3, -2], h: [3, 0, 0] }],
      [600, 'ease', { h: [-5, 0, -0.5], w: [o.cheer, 0.5, -5.5], s: [-8, 0, -1], o: [-o.cheer * 0.6, 0, -3.5] }],
      [760, 'ease', { h: [-5, 0, -0.5], w: [o.cheer * 0.9, 0.5, -5], s: [-8, 0, -1], o: [-o.cheer * 0.5, 0, -3] }],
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

const HEROES = { knight, archer, mage };

const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
for (const def of list) {
  const make = HEROES[def.id];
  if (!make) continue;
  def.anims = Object.fromEntries(Object.entries(make()).map(([id, clip]) => [id, build(def, { ...clip, keys: clip.keys.map(([t, e, p]) => [Math.round(t), e, p]) })]));
  console.log(def.id, Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(list, null, 2) + '\n');
