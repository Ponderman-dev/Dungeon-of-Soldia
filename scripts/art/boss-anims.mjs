// Builds a boss for the game from its picked picture: cuts the ONE-piece art (docs/proposals/art-redraw/
// bosses-final-parts.json) into moving PARTS, adds extra pixel pictures (`frames`: a blink, rage eyes...) and writes
// its clips (`anims`) into src/data/enemies.json. usage: node scripts/art/boss-anims.mjs [boss id ...]  (none = all below)
// Standing still, the boss looks exactly like the picked picture: the cuts only decide what can move.
//
// Clips are written as POSES, like the heroes (scripts/art/hero-anims.mjs). A key is [time ms, ease, pose]; a pose:
//   Y = the whole boss shifts (pixels, -Y = up), and per part name: [angle, x, y, picture].
// TOP-DOWN RULE: the heroes stand below or above him, so nothing leans or lunges sideways.
// Boss moves get their own clips: `windup_<ability id>` (stretched to the cast time, held) and `release_<ability id>`.
import { samplePose } from '../../src/systems/animClips.js';
import fs from 'node:fs';

const ART = new URL('../../docs/proposals/art-redraw/bosses-final-parts.json', import.meta.url);
const FILE = new URL('../../src/data/enemies.json', import.meta.url);
import { round, grid, cut, part, copy, paint, build, REST, tremble } from './anim-kit.mjs';
import { vharox } from './boss-draw/vharox-anims.mjs';

// ---- GRUKK, the Goblin King -----------------------------------------------------------------------------------------
// Parts: body (mantle, belly, legs), head (horned skull helm + face), armL, armR (they hang from under the mantle and
// turn at the shoulder), weapon (the cleaver, held in the right hand: it follows that hand, see right()).
// The MOUTH and EYES are pixel pictures of the head, not parts (user: a separate jaw was 'a bit jarring'):
// 0 normal, 1 eyes shut, 2 RAGE (big burning eyes, heavy brow), 3 rage + snarl (mouth open), 4 rage + ROAR (mouth wide,
// tongue), 5 eyes shut + mouth open (hurt, stunned), 6 normal eyes + mouth open (a breath out).
function grukk(art) {
  const B = art.body, pal = B.art.palette;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows);
  const arm = (y, x, x0, x1) => y >= 24 && y <= 34 && x >= x0 && x <= x1 && '459'.includes(g[y][x]);
  const armLG = cut(g, (y, x) => arm(y, x, 3, 8));
  const armRG = cut(g, (y, x) => arm(y, x, 32, 38));
  // HEAVY ARMS (user: longer, with fists; then 'with hands like that his animation looks very girly'): thick brute
  // arms (8 wide), a leather wrist band and a big fist down at his knees. Drawn here over the cut-out arm pixels.
  ['.4555555', '44444444', '45995555', '45995555', '45995555', '45995555', '45995555', '45995555', '44555555', '.7888880', '.7000000', '45999554', '45959594', '45555554', '45555554', '.444444.'].forEach((t, k) => paint(armLG, 24 + k, 1, t.replace(/\./g, ' ')));
  ['44444444', '44444444', '55554444', '55554444', '55554444', '55554444', '55554444', '55554444', '55544444', '8800777.', '0007777.', '45554444', '45954544', '45554444', '45554444', '.444444.'].forEach((t, k) => paint(armRG, 24 + k, 32, t.replace(/\./g, ' ')));
  const headG = cut(g, (y, x) => y <= 15 || (y === 16 && x >= 12 && x <= 28) || (y >= 17 && y <= 19 && x >= 14 && x <= 27));
  // What was hidden: the fur mantle behind the head, the red cape behind the arms.
  paint(g, 16, 12, '77777777777777777');
  for (const y of [17, 18, 19]) paint(g, y, 14, '88888888888888');
  // THE CAPE IS RED (user: 'the cape was supposed to be red, and you made an incomplete extension of green on the
  // body'): his red cape hangs behind him from the shoulders to the floor, so it is what shows behind an arm that lifts
  // (purple lining on the left edge, the dark side on the right, like the bit of cape at his feet in the picked art).
  for (let y = 24; y <= 34; y++) { paint(g, y, 4, 'bcaaa'); paint(g, y, 32, 'aaddd7'); }
  const eyesShut = (h) => paint(h, 14, 16, '44      44'); // (a space = leave that pixel)
  const eyesRage = (h) => { paint(h, 13, 15, '3333    3333'); paint(h, 14, 15, '6226    6226'); return paint(h, 15, 16, '66      66'); };
  // ONE mouth (user: 'it opens his mouth and then there is a second open mouth with black insides, super confusing'):
  // the resting mouth is already top teeth over a dark line, so opening it = that SAME dark just gets taller and the
  // bottom teeth show (roar: taller still, with the tongue). Same colours as the resting mouth, no black hole below it.
  const snarl = (h) => { paint(h, 18, 14, '55777777777754'); paint(h, 19, 14, '55727277272754'); return paint(h, 20, 14, '44444444444444'); };
  const roar = (h) => { paint(h, 18, 14, '55777777777754'); paint(h, 19, 14, '55777666677754'); paint(h, 20, 14, '55727277272754'); return paint(h, 21, 14, '44444444444444'); };
  const SHUT = 1, RAGE = 2, SNARL = 3, ROAR = 4, OUCH = 5, BREATH = 6;
  const faces = [eyesShut(copy(headG)), eyesRage(copy(headG)), snarl(eyesRage(copy(headG))), roar(eyesRage(copy(headG))), snarl(eyesShut(copy(headG))), snarl(copy(headG))];
  // A SHORT HANDLE (user: 'make the handle short'): the picked cleaver with the middle of its handle taken out.
  const W0 = art.weapon, shortRows = [...W0.art.rows.slice(0, 18), W0.art.rows[24]];
  const W = { ...W0, h: shortRows.length, art: { ...W0.art, rows: shortRows } };
  const HAND = [15, -8], ARM = 13; // his right hand, and how far it hangs under the shoulder
  // THE CLEAVER LIES SIDEWAYS in his fist at rest (user: 'put the axe sideways instead of standing up'): the picked
  // picture is turned a quarter (blade pointing out to his side) and the end of the handle sits in the fist.
  const side = Array.from({ length: W.w }, (_, y) => Array.from({ length: W.h }, (_, x) => W.art.rows[W.h - 1 - x][y]).join(''));
  const SIDE = { ...W, w: W.h, h: W.w, art: { ...W.art, rows: side }, x: HAND[0] - 1 + W.h / 2, y: HAND[1] - 7 + W.w / 2, anchor: [1, 7] };
  const parts = {
    body: part(g, pal, ox, oy, [0, 0]),
    head: part(headG, pal, ox, oy, [0, oy + 17], faces),
    armL: part(armLG, pal, ox, oy, [ox + 5, oy + 24]),
    armR: part(armRG, pal, ox, oy, [ox + 36, oy + 24]),
    weapon: SIDE, // it turns in his hand
  };
  // The right arm turned `a` degrees (minus = lifted out and up) with the cleaver in its hand turned `w`.
  const right = (a, w = 0, lift = 0) => {
    const r = (a * Math.PI) / 180;
    return { armR: [a, 0, lift], weapon: [w, -ARM * Math.sin(r), ARM * Math.cos(r) - ARM + lift] };
  };
  // The same, for a pose where the cleaver is UP or swung (w counted from standing upright, blade up).
  const high = (a, w = 0, lift = 0) => right(a, w - 90, lift);
  // THE WIND-UP POSE. NO arms thrown up in the air (user: 'very girly', and a cleaver out of his hands 'looks like
  // magic'): he HUNCHES, head down and roaring, the cleaver hauled back over his right shoulder (it never leaves that
  // fist: right()), the other fist clenched low and held out from his body. Heavy, like a brute about to chop.
  const up = { Y: 1, head: [4, 0, 2.5, ROAR], armL: [30, 0, 0], ...high(-150, 24, -1) };
  const both = { Y: 1, head: [0, 0, 2, ROAR], armL: [34, 0, 0], ...high(-155, 12, -1) }; // the same, for the jump
  // HE FALLS OVER: the whole of him (not the dropped cleaver) tipped `deg` degrees around his feet, on top of `pose`.
  const fall = (deg, pose) => {
    const r = (deg * Math.PI) / 180, out = { ...pose };
    for (const [name, p] of Object.entries(parts)) {
      if (name === 'weapon') continue;
      const e = pose[name] || [0, 0, 0, 0];
      const ax = p.x - p.w / 2 + p.anchor[0], ay = p.y - p.h / 2 + p.anchor[1];
      const px = ax + (e[1] || 0), py = ay + (e[2] || 0);
      out[name] = [(e[0] || 0) + deg, px * Math.cos(r) - py * Math.sin(r) - ax, px * Math.sin(r) + py * Math.cos(r) - ay, e[3] || 0];
    }
    return out;
  };
  const anims = {
    // Slow, heavy breathing: his arms rise and sink with it, he breathes out through his teeth, and he blinks.
    idle: { length: 3200, keys: [
      [0, 'ease', REST],
      [800, 'ease', { head: [-1.5, 0, -1], armL: [4, 0, -0.8], ...right(-4, 3, -0.8) }],
      [1500, 'ease', { head: [0, 0, 0, BREATH], armL: [0, 0, 0], ...right(0, 0, 0) }],
      [1900, 'ease', { head: [0.5, 0, -0.3], armL: [1, 0, -0.2], ...right(-1, 1, -0.2) }],
      [2400, 'ease', { head: [1.5, 0, -1], armL: [4, 0, -0.8], ...right(-4, 4, -0.8) }],
      [2600, 'ease', { head: [1.2, 0, -0.9, SHUT], armL: [3.5, 0, -0.7], ...right(-3.5, 3.5, -0.7) }],
      [2740, 'ease', { head: [0.9, 0, -0.7], armL: [3, 0, -0.6], ...right(-3, 3, -0.6) }],
      [3200, 'ease', REST],
    ] },
    // A stomping walk: the head rocks and the arms swing against each other.
    walk: { length: 560, keys: [
      [0, 'ease', { head: [3, 0, 0], armL: [14, 0, 0], ...right(10, -6) }],
      [140, 'ease', { Y: -1.5, head: [0, 0, -0.8], armL: [0, 0, 0], ...right(0, 0) }],
      [280, 'ease', { head: [-3, 0, 0], armL: [-10, 0, 0], ...right(-14, 8) }],
      [420, 'ease', { Y: -1.5, head: [0, 0, -0.8], armL: [0, 0, 0], ...right(0, 0) }],
      [560, 'ease', { head: [3, 0, 0], armL: [14, 0, 0], ...right(10, -6) }],
    ] },
    // The arm whips the cleaver up, his eyes flare, and it comes down with a snarl (the hit); it hangs low after.
    attack: { length: 620, hitAt: 220, keys: [
      [0, 'ease', REST],
      [110, 'linear', { head: [-3, 0, -1.5, RAGE], armL: [14, 0, 0], ...high(-125, 10, -1) }],
      [220, 'ease', { Y: -1.5, head: [4, 0, 1, SNARL], armL: [-12, 0, 0.5], ...high(18, 96, 0.5) }],
      [340, 'ease', { head: [3, 0, 1, SNARL], armL: [-10, 0, 0.5], ...high(20, 104, 1) }],
      [620, 'back', REST],
    ] },
    // Hit: the head snaps back with the eyes shut, the arms jolt out.
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-7, -0.8, -1.5, OUCH], armL: [9, 0, -1], ...right(-9, 6, -1) }],
      [170, 'ease', { head: [3, 0.3, 0.5, OUCH], armL: [-4, 0, 0], ...right(4, -2) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the head lolls, eyes shut and mouth open, the arms hang and swing, the cleaver droops.
    stunned: { length: 1200, keys: [
      [0, 'ease', { head: [-8, -0.5, 1, OUCH], armL: [-6, 0, 1], ...right(-6, 30, 1) }],
      [600, 'ease', { head: [8, 0.5, 1, OUCH], armL: [8, 0, 1], ...right(8, 38, 1) }],
      [1200, 'ease', { head: [-8, -0.5, 1, OUCH], armL: [-6, 0, 1], ...right(-6, 30, 1) }],
    ] },
    // DEATH (user: 'should be longer'): the killing blow rocks him back; he sways; one last roar with both arms up,
    // shaking; then the arms fall, the cleaver drops out of his hand, his head sinks, and he FALLS OVER flat on his side (user).
    // (The scene's own white flash, squash and smoke come over the last 0.3 s.)
    death: { length: 2200, keys: [
      [0, 'ease', REST],
      [110, 'ease', { head: [-9, -0.8, -2, OUCH], armL: [12, 0, -1], ...right(-14, 10, -1) }],
      [380, 'ease', { head: [7, 0.5, 1.5, OUCH], armL: [-6, 0, 1], ...right(6, 24, 1) }],
      [560, 'ease', { head: [2, 0, 0.5, RAGE], armL: [10, 0, 0], ...right(-20, 10) }],
      [760, 'ease', { head: [-7, 0, -2.5, ROAR], armL: [28, 0, -1], ...high(-145, 2, -1) }],
      [860, 'ease', { head: [-5, 0.4, -2.2, ROAR], armL: [32, 0, -1], ...high(-150, 6, -1) }],
      [960, 'ease', { head: [-8, -0.4, -2.6, ROAR], armL: [26, 0, -1], ...high(-143, -2, -1) }],
      [1060, 'ease', { head: [-5, 0.4, -2.2, ROAR], armL: [32, 0, -1], ...high(-150, 6, -1) }],
      [1160, 'ease', { head: [-7, 0, -2.5, ROAR], armL: [26, 0, -1], ...high(-140, 4, -1) }],
      [1380, 'bounce', { head: [11, 0, 5, OUCH], armL: [-6, 0, 2.5], armR: [8, 0, 2.5], weapon: [6, 6, 5] }],
      [1500, 'linear', fall(-12, { Y: 0, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1600, 'linear', fall(-40, { Y: -5, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1700, 'linear', fall(-70, { Y: -11, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1780, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1860, 'ease', fall(-83, { Y: -17, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [1950, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, OUCH], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
      [2200, 'ease', fall(-90, { Y: -16, head: [14, 0, 3, SHUT], armL: [20, 0, 0], armR: [-30, 0, 0], weapon: [6, 6, 5] })],
    ] },
    // CLEAVER CHARGE (1.2 s warning): both arms go up, the cleaver high in his right hand, eyes burning; it is up
    // early and shakes there for the rest of the warning, so the tell is easy to see.
    windup_cleaver_charge: { length: 1200, keys: [
      [0, 'ease', REST],
      [200, 'ease', { head: [2, 0, 1.5, RAGE], armL: [16, 0, 0], ...high(-70, 6) }],
      ...tremble(450, 1200, up, 'weapon', 5, 8),
    ] },
    // ...and the chop: the cleaver arm comes down hard in front of him, the other fist with it; a long snarl, then back.
    release_cleaver_charge: { length: 900, keys: [
      [0, 'linear', up],
      [100, 'ease', { Y: -2, head: [3, 0, 3, ROAR], armL: [26, 0, 2], ...high(26, 112, 2) }],
      [450, 'ease', { head: [3, 0, 2.5, SNARL], armL: [22, 0, 2], ...high(24, 108, 2) }],
      [900, 'ease', REST],
    ] },
    // QUAKE JUMP (0.8 s, the scene lifts him into the air): both arms thrown up, the cleaver over his head, roaring.
    windup_quake_jump: { length: 800, keys: [
      [0, 'ease', REST],
      [260, 'ease', { head: [0, 0, 1, RAGE], armL: [18, 0, 0], ...high(-80, 4) }],
      ...tremble(480, 800, both, 'weapon', 4, 4),
    ] },
    // ...he lands at 120 ms: both arms and the cleaver slam down with him, bounce, and he rises out of the crouch.
    release_quake_jump: { length: 1000, keys: [
      [0, 'linear', both],
      [120, 'ease', { head: [0, 0, 5, ROAR], armL: [-14, 0, 3], ...high(22, 104, 3) }],
      [240, 'ease', { head: [0, 0, 1, ROAR], armL: [10, 0, 0], ...high(-10, 90, 0) }],
      [360, 'ease', { head: [0, 0, 3, SNARL], armL: [-10, 0, 2], ...high(18, 100, 2) }],
      [640, 'ease', { head: [-3, 0, 0, RAGE], armL: [0, 0, 0.5], ...high(8, 60, 0.5) }],
      [1000, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

// ---- THE BROOD MOTHER -----------------------------------------------------------------------------------------------
// Parts: abdomen (the big back, its markings can GLOW = picture 1), head (eyes + fangs are pixel pictures), three
// walking legs a side (legAL..legCR, hinged where they meet the body) and the two short front legs (pedL / pedR).
// Head pictures: 1 eyes shut, 2 red eyes, 3 red eyes + fangs spread open, 4 eyes shut + fangs open (hurt, dying).
// Leg poses are written once for both sides as [splay, x, y]: splay + = the foot swings OUT from her, - = curls IN.
function broodMother(art) {
  const B = art.body, pal = B.art.palette, W = B.w - 1;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows);
  const edge = (y) => (y <= 18 ? 18 : y <= 21 ? 19 : y <= 23 ? 20 : y === 24 ? 21 : y === 25 ? 20 : y === 26 ? 22 : 23);
  const isBody = (y, m) => y <= 27 && m >= edge(y);
  const isPed = (y, m) => y >= 33 && ((m >= 22 && m <= 24 && !(y === 33 && m === 24)) || (m === 25 && (y === 40 || y === 41)));
  const isHead = (y, m) => y >= 28 && m >= 23 && !isPed(y, m);
  const isA = (y, m) => y >= 12 && ((y <= 18 && m <= 17) || (y >= 19 && m < 11 - (y - 19) * 0.2));
  const isB = (y, m) => y >= 19 && !isA(y, m) && (y <= 25 ? !isBody(y, m) : m < 16.5 - (y - 27) * 0.15);
  const isC = (y, m) => y >= 26 && !isA(y, m) && !isB(y, m) && !isBody(y, m) && !isHead(y, m) && !isPed(y, m);
  const side = (test, left) => cut(g, (y, x) => (left ? x <= 32 : x > 32) && test(y, left ? x : W - x));
  const G = {};
  for (const [n, test] of [['ped', isPed], ['legA', isA], ['legB', isB], ['legC', isC]]) { G[n + 'L'] = side(test, true); G[n + 'R'] = side(test, false); }
  const headG = cut(g, (y, x) => isHead(y, Math.min(x, W - x)));
  // What was hidden: her back carries on a little behind the head (seen when the head dips).
  paint(g, 28, 27, '77222222277'); paint(g, 29, 28, '772222277'); paint(g, 30, 29, '7777777');
  const swap = (h, map) => h.map((r) => r.map((c) => map[c] || c));
  const open = (h) => {
    for (let y = 41; y <= 45; y++) paint(h, y, 26, '.............');
    paint(h, 41, 26, '09a0555550a90'); paint(h, 42, 26, 'a99a.444.a99a'); paint(h, 43, 26, '.a99a...a99a.'); paint(h, 44, 26, '..a9a...a9a..');
    return paint(h, 45, 26, '...a.....a...');
  };
  const SHUT = 1, RAGE = 2, OPEN = 3, OUCH = 4, GLOW = 1;
  const faces = [swap(copy(headG), { 8: '7' }), swap(copy(headG), { 8: '6' }), open(swap(copy(headG), { 8: '6' })), open(swap(copy(headG), { 8: '7' }))];
  const glow = copy(g);
  for (let y = 8; y <= 17; y++) glow[y] = glow[y].map((c) => ({ 4: '5', 5: '6', 6: '8' }[c] || c));
  const hip = { legA: [17, 17], legB: [19, 21], legC: [22, 28], ped: [23, 34] };
  const parts = {};
  for (const n of ['legA', 'legB', 'legC']) {
    parts[n + 'L'] = part(G[n + 'L'], pal, ox, oy, [ox + hip[n][0] + 0.5, oy + hip[n][1] + 0.5]);
    parts[n + 'R'] = part(G[n + 'R'], pal, ox, oy, [ox + W - hip[n][0] + 0.5, oy + hip[n][1] + 0.5]);
  }
  parts.abdomen = part(g, pal, ox, oy, [0, oy + 28], [glow]);
  parts.head = part(headG, pal, ox, oy, [0, oy + 28], faces);
  parts.pedL = part(G.pedL, pal, ox, oy, [ox + hip.ped[0] + 0.5, oy + hip.ped[1] + 0.5]);
  parts.pedR = part(G.pedR, pal, ox, oy, [ox + W - hip.ped[0] + 0.5, oy + hip.ped[1] + 0.5]);
  // A pose for both sides at once: { ab, head, A, B, C, ped } (+ AL / AR ... for one side only), Y = all of her.
  const P = (p) => {
    const out = { Y: p.Y || 0, abdomen: p.ab, head: p.head };
    for (const [k, n] of [['A', 'legA'], ['B', 'legB'], ['C', 'legC'], ['ped', 'ped']]) {
      const l = p[k + 'L'] || p[k] || [0, 0, 0], r = p[k + 'R'] || p[k] || [0, 0, 0];
      out[n + 'L'] = [l[0], l[1] || 0, l[2] || 0];
      out[n + 'R'] = [-r[0], -(r[1] || 0), r[2] || 0];
    }
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    return out;
  };
  const step = (a, b) => P({ ab: [a ? 1.5 : -1.5, 0, 0], AL: a, BL: b, CL: a, AR: b, BR: a, CR: b, pedL: [a[0] / 2, 0, a[2] / 2], pedR: [b[0] / 2, 0, b[2] / 2] });
  const UPLEG = [6, 0, -2.5], DOWNLEG = [-5, 0, 0];
  const eggs = P({ ab: [0, 0, -4, GLOW], head: [0, 0, 1, RAGE], A: [7], B: [6], C: [5], ped: [4] });
  const spit = P({ ab: [0, 0, -2, GLOW], head: [0, 0, -4, OPEN], A: [3], B: [3], C: [9, 0, -2], ped: [36, 0, -3] });
  const webs = P({ ab: [0, 0, -5, GLOW], head: [0, 0, 1, RAGE], A: [16, 0, -4], B: [12, 0, -2], C: [6], ped: [10] });
  const curled = (face) => P({ Y: 1, ab: [0, 0, 3], head: [0, 0, 3, face], A: [-30, 3, 1], B: [-34, 3, 1], C: [-36, 2, 1], ped: [-45, 1, 1] });
  const anims = {
    // She breathes: the back rises and sinks, the legs flex in turn, the front legs feel about, and she blinks.
    idle: { length: 2400, keys: [
      [0, 'ease', REST],
      [600, 'ease', P({ ab: [0, 0, -1.2], head: [0, 0, 0.5], A: [2, 0, -0.5], B: [-1.5], C: [1.5], ped: [4, 0, -0.5] })],
      [1200, 'ease', P({ ab: [0, 0, 0], head: [0, 0, 0], ped: [-3] })],
      [1500, 'ease', P({ ab: [0, 0, -0.6], head: [0, 0, 0.3, SHUT], A: [-1], B: [1.5], C: [-1], ped: [-1] })],
      [1620, 'ease', P({ ab: [0, 0, -0.8], head: [0, 0, 0.4], A: [-1.5], B: [2], C: [-1.5], ped: [2] })],
      [1800, 'ease', P({ ab: [0, 0, -1.2], head: [0, 0, 0.5], A: [-2], B: [2.5, 0, -0.5], C: [-1.5], ped: [5, 0, -0.5] })],
      [2400, 'ease', REST],
    ] },
    // A fast scuttle: the legs lift and swing in two alternating sets, the back waddles.
    walk: { length: 320, keys: [
      [0, 'ease', step(UPLEG, DOWNLEG)],
      [160, 'ease', step(DOWNLEG, UPLEG)],
      [320, 'ease', step(UPLEG, DOWNLEG)],
    ] },
    // The bite: she rears (head up, fangs wide, front legs spread) and drives the fangs down.
    attack: { length: 560, hitAt: 220, keys: [
      [0, 'ease', REST],
      [120, 'linear', P({ ab: [0, 0, 2], head: [0, 0, -3, OPEN], A: [4], B: [4], C: [10, 0, -2], ped: [32, 0, -3] })],
      [220, 'ease', P({ Y: 1, ab: [0, 0, -2], head: [0, 0, 3.5, RAGE], A: [-2], B: [-3], C: [-8, 0, 1], ped: [-18, 0, 3] })],
      [340, 'ease', P({ Y: 1, ab: [0, 0, -1.5], head: [0, 0, 3, RAGE], A: [-2], B: [-3], C: [-7, 0, 1], ped: [-16, 0, 3] })],
      [560, 'back', REST],
    ] },
    // Hit: every leg flinches in, the back jolts up, eyes shut.
    hurt: { length: 260, keys: [
      [0, 'ease', REST],
      [60, 'ease', P({ ab: [0, 0, -2.5], head: [0, 0, 1.5, SHUT], A: [-7], B: [-8], C: [-7], ped: [-12] })],
      [160, 'ease', P({ ab: [0, 0, 0.5], head: [0, 0, 0, SHUT], A: [3], B: [3], C: [2], ped: [4] })],
      [260, 'ease', REST],
    ] },
    // Stunned: sagged low, legs splayed and wobbling, eyes shut.
    stunned: { length: 1200, keys: [
      [0, 'ease', P({ Y: 2, ab: [-2, 0, 1], head: [4, 0, 1, SHUT], A: [9], B: [7], C: [9], ped: [12] })],
      [600, 'ease', P({ Y: 2, ab: [2, 0, 1], head: [-4, 0, 1, SHUT], A: [6], B: [10], C: [6], ped: [-4] })],
      [1200, 'ease', P({ Y: 2, ab: [-2, 0, 1], head: [4, 0, 1, SHUT], A: [9], B: [7], C: [9], ped: [12] })],
    ] },
    // DEATH: she recoils, rears up in a last shriek with her legs thrashing, then the legs CURL in under her like a
    // dead spider and she drops. (The scene's flash, squash and smoke come over the last 0.3 s.)
    death: { length: 2200, keys: [
      [0, 'ease', REST],
      [120, 'ease', P({ ab: [0, 0, -3], head: [0, 0, -2, OUCH], A: [10], B: [9], C: [10], ped: [20, 0, -2] })],
      [380, 'ease', P({ ab: [0, 0, 1], head: [0, 0, 1, OUCH], A: [-4], B: [-4], C: [-4], ped: [-8] })],
      [600, 'ease', P({ ab: [0, 0, 2], head: [0, 0, -4, OPEN], AL: [14, 0, -3], AR: [4], BL: [3], BR: [13, 0, -3], C: [14, 0, -3], ped: [40, 0, -4] })],
      [760, 'ease', P({ ab: [2, 0, 2], head: [0, 0, -4, OPEN], AL: [3], AR: [15, 0, -3], BL: [13, 0, -3], BR: [3], C: [9, 0, -2], ped: [30, 0, -3] })],
      [920, 'ease', P({ ab: [-2, 0, 2], head: [0, 0, -4, OPEN], AL: [14, 0, -3], AR: [4], BL: [3], BR: [13, 0, -3], C: [14, 0, -3], ped: [40, 0, -4] })],
      [1080, 'ease', P({ ab: [2, 0, 2], head: [0, 0, -4, OPEN], AL: [3], AR: [15, 0, -3], BL: [13, 0, -3], BR: [3], C: [9, 0, -2], ped: [30, 0, -3] })],
      [1300, 'ease', P({ Y: 1, ab: [0, 0, 1], head: [0, 0, 1, OUCH], A: [-10], B: [-12], C: [-14], ped: [-20] })],
      [1700, 'bounce', curled(OUCH)],
      [2200, 'ease', curled(SHUT)],
    ] },
    // LAY EGGS (0.6 s): her back swells up and shakes, markings glowing, legs braced wide...
    windup_lay_eggs: { length: 600, keys: [[0, 'ease', REST], ...tremble(250, 600, eggs, 'abdomen', 2.5, 6)] },
    // ...and it drops with a squelch as the egg sacs appear.
    release_lay_eggs: { length: 500, keys: [
      [0, 'linear', eggs],
      [100, 'ease', P({ Y: 1, ab: [0, 0, 3, GLOW], head: [0, 0, 1, RAGE], A: [-4], B: [-4], C: [-3] })],
      [260, 'ease', P({ ab: [0, 0, -1], head: [0, 0, 0] })],
      [500, 'ease', REST],
    ] },
    // WEB SPIT (0.8 s): she rears her head right back, fangs wide, front legs spread, and it shakes...
    windup_web_spit: { length: 800, keys: [[0, 'ease', REST], ...tremble(260, 800, spit, 'head', 3, 6)] },
    // ...then the head snaps forward as the web flies.
    release_web_spit: { length: 500, keys: [
      [0, 'linear', spit],
      [90, 'ease', P({ ab: [0, 0, -3], head: [0, 0, 4, OPEN], C: [-4], ped: [-10, 0, 2] })],
      [300, 'ease', P({ ab: [0, 0, -1], head: [0, 0, 2, RAGE], ped: [-4, 0, 1] })],
      [500, 'ease', REST],
    ] },
    // STICKY WEBS (0.8 s): she lifts her big outer legs high and wide, her back up and shaking...
    windup_sticky_webs: { length: 800, keys: [[0, 'ease', REST], ...tremble(280, 800, webs, 'abdomen', 2.5, 6)] },
    // ...and stamps them down, fangs open.
    release_sticky_webs: { length: 600, keys: [
      [0, 'linear', webs],
      [100, 'ease', P({ Y: 2, ab: [0, 0, 2, GLOW], head: [0, 0, 3, OPEN], A: [-6, 0, 2], B: [-5, 0, 2], C: [-4, 0, 1], ped: [-6] })],
      [300, 'ease', P({ Y: 1, ab: [0, 0, 1], head: [0, 0, 2, RAGE], A: [-3, 0, 1], B: [-3, 0, 1], C: [-2] })],
      [600, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

// ---- THE FROST WARDEN ----------------------------------------------------------------------------------------------
// Parts: body (chest, belt, legs), head (crowned helm; its EYES are pixel pictures: 1 dark, 2 flare, 3 blazing), armL /
// armR (spiked shoulder + arm + fist, turning at the shoulder). No weapon: he hits with his fists.
// HIS 3 ARMOUR PLATES ARE PART PICTURES (not drawn on top by the scene any more, so they move with him): picture 0 of
// each arm = with its blue ice shoulder plate, picture 1 = bare; body picture 0 = with the chest plate, 1 = bare.
// `plates.parts` in enemies.json lists them in break order (the scene shows picture 1 once that plate is gone).
// Arm poses: [out, x, y] with out + = the fist swings away from his body (written per arm, see arms()).
function frostWarden() {
  const src = JSON.parse(fs.readFileSync(new URL('../../docs/proposals/art-redraw/frost5-parts.json', import.meta.url), 'utf8'));
  const A = src['3 PLATES'].body, N = src['NO PLATES'].body, pal = A.art.palette, W = A.w - 1;
  const ox = A.x - A.w / 2, oy = A.y - A.h / 2;
  const split = (rows) => {
    const g = grid(rows);
    const armL = cut(g, (y, x) => x <= 14 && y >= 7 && y <= 36);
    const armR = cut(g, (y, x) => x >= W - 14 && y >= 7 && y <= 36);
    const head = cut(g, (y, x) => y <= 13 && x >= 19 && x <= W - 19);
    paint(g, 12, 21, '222222222222'); paint(g, 13, 21, '222222222222'); // his neck, behind the head
    return { g, armL, armR, head };
  };
  const on = split(A.art.rows), off = split(N.art.rows);
  const SHUT = 1, FLARE = 2, BLAZE = 3;
  const eyes = (r9, r10, r11) => { const h = copy(off.head); if (r9) paint(h, 9, 19, r9); paint(h, 10, 19, r10); if (r11) paint(h, 11, 19, r11); return h; };
  const faces = [eyes(null, '2266666666666622'), eyes(null, '2231136666311322'), eyes('2263366666633622', '2231116666111322', '2526336226336252')];
  const parts = {
    body: part(on.g, pal, ox, oy, [0, 0], [off.g]),
    head: part(off.head, pal, ox, oy, [0, oy + 14], faces),
    armL: part(on.armL, pal, ox, oy, [ox + 8.5, oy + 19], [off.armL]),
    armR: part(on.armR, pal, ox, oy, [ox + W - 7.5, oy + 19], [off.armR]),
  };
  const arms = (out, lift = 0, outR = out, liftR = lift) => ({ armL: [out, 0, lift], armR: [-outR, 0, liftR] });
  // He sinks `n` pixels (head and arms; the feet stay on the floor).
  const low = (n, p) => ({ ...p, head: [p.head[0], p.head[1], p.head[2] + n, p.head[3]], armL: [p.armL[0], p.armL[1], p.armL[2] + n], armR: [p.armR[0], p.armR[1], p.armR[2] + n] });
  const storm = { head: [0, 0, -2, BLAZE], ...arms(70, -2) };
  const slamUp = low(1, { head: [3, 0, 1, BLAZE], armL: [18, 0, 0], armR: [-125, 0, -3] });
  const crouch = low(3, { head: [0, 0, 0, BLAZE], ...arms(-12) });
  const bowed = low(3, { head: [0, 0, 1, SHUT], ...arms(-22, -1) });
  const dying = (face, d = 0) => low(2, { head: [8 + d, 0, 1, face], ...arms(-4 + d) });
  const anims = {
    // A slow, heavy breath; his eyes flare now and then, and he blinks.
    idle: { length: 3600, keys: [
      [0, 'ease', REST],
      [900, 'ease', { head: [0, 0, -1], ...arms(2, -0.8) }],
      [1700, 'ease', { head: [0, 0, 0, FLARE], ...arms(0) }],
      [2000, 'ease', { head: [0, 0, -0.3], ...arms(0.5, -0.2) }],
      [2600, 'ease', { head: [0, 0, -1], ...arms(2.5, -0.8) }],
      [2800, 'ease', { head: [0, 0, -0.9, SHUT], ...arms(2.2, -0.7) }],
      [2940, 'ease', { head: [0, 0, -0.7], ...arms(2, -0.6) }],
      [3600, 'ease', REST],
    ] },
    // A stomping walk: the arms swing against each other, the head rocks.
    walk: { length: 640, keys: [
      [0, 'ease', { head: [2, 0, 0], armL: [8, 0, 0], armR: [6, 0, 0] }],
      [160, 'ease', { Y: -1.5, head: [0, 0, -0.8], ...arms(0) }],
      [320, 'ease', { head: [-2, 0, 0], armL: [-6, 0, 0], armR: [-8, 0, 0] }],
      [480, 'ease', { Y: -1.5, head: [0, 0, -0.8], ...arms(0) }],
      [640, 'ease', { head: [2, 0, 0], armL: [8, 0, 0], armR: [6, 0, 0] }],
    ] },
    // The thump: the right fist cocks back high, the eyes flare, and it hammers down in front of him.
    attack: { length: 640, hitAt: 220, keys: [
      [0, 'ease', REST],
      [110, 'linear', { head: [-2, 0, -1, FLARE], armL: [8, 0, 0], armR: [-115, 0, -2] }],
      [220, 'ease', low(2, { head: [3, 0, 0, BLAZE], armL: [14, 0, -1], armR: [28, 0, 2] })],
      [360, 'ease', low(2, { head: [3, 0, 0, FLARE], armL: [12, 0, -1], armR: [26, 0, 2] })],
      [640, 'back', REST],
    ] },
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-5, -0.5, -1.5, SHUT], ...arms(9, -1) }],
      [170, 'ease', { head: [2, 0, 0.5, SHUT], ...arms(-2) }],
      [280, 'ease', REST],
    ] },
    // Stunned: sagged, eyes dark, the head lolls and the arms hang and sway.
    stunned: { length: 1200, keys: [
      [0, 'ease', low(1, { head: [-7, 0, 1, SHUT], armL: [-4, 0, 0], armR: [-4, 0, 0] })],
      [600, 'ease', low(1, { head: [7, 0, 1, SHUT], armL: [5, 0, 0], armR: [5, 0, 0] })],
      [1200, 'ease', low(1, { head: [-7, 0, 1, SHUT], armL: [-4, 0, 0], armR: [-4, 0, 0] })],
    ] },
    // DEATH: he staggers, his eyes flicker and go dark, he sags... and then he BREAKS APART: the arms crack off
    // and drop, and his head falls and rolls away. (The scene's flash, squash and smoke come over the last 0.3 s.)
    death: { length: 2300, keys: [
      [0, 'ease', REST],
      [120, 'ease', { head: [-6, 0, -2, SHUT], ...arms(12, -1) }],
      [400, 'ease', { head: [4, 0, 1, FLARE], ...arms(-3, 1) }],
      [600, 'ease', dying(BLAZE)],
      [700, 'ease', dying(SHUT, 1.5)],
      [800, 'ease', dying(BLAZE, -1.5)],
      [900, 'ease', dying(SHUT, 1.5)],
      [1000, 'ease', dying(FLARE, -1.5)],
      [1150, 'ease', dying(SHUT)],
      [1250, 'bounce', dying(SHUT)],
      [1550, 'ease', { head: [10, 0, 4, SHUT], armL: [48, -5, 13], armR: [-58, 6, 13] }],
      [1650, 'bounce', { head: [10, 0, 4, SHUT], armL: [48, -5, 13], armR: [-58, 6, 13] }],
      [2000, 'ease', { head: [115, 15, 25, SHUT], armL: [52, -6, 13], armR: [-62, 7, 13] }],
      [2300, 'ease', { head: [150, 20, 26, SHUT], armL: [52, -6, 13], armR: [-62, 7, 13] }],
    ] },
    // HAILSTORM (0.6 s): both arms thrown wide to his sides, head back, eyes blazing, shaking...
    windup_hailstorm: { length: 600, keys: [[0, 'ease', REST], ...tremble(220, 600, storm, 'head', 2.5, 6)] },
    // ...then he sweeps them shut in front of him and the wind goes.
    release_hailstorm: { length: 700, keys: [
      [0, 'linear', storm],
      [120, 'ease', low(1, { head: [0, 0, 1, BLAZE], ...arms(-18, 1) })],
      [400, 'ease', { head: [0, 0, 1, FLARE], ...arms(-10, 1) }],
      [700, 'ease', REST],
    ] },
    // ICE SLAM (0.6 s, the scene lifts him): the right fist hauled back high over his shoulder, shaking...
    windup_ice_slam: { length: 600, keys: [
      [0, 'ease', REST],
      [180, 'ease', { head: [2, 0, 1, FLARE], armL: [12, 0, 0], armR: [-60, 0, -1] }],
      ...tremble(340, 600, slamUp, 'armR', 5, 4),
    ] },
    // ...and hammered into the floor as he lands.
    release_ice_slam: { length: 800, keys: [
      [0, 'linear', slamUp],
      [110, 'ease', low(3, { head: [3, 0, 0, BLAZE], armL: [14, 0, -1], armR: [30, 0, 2] })],
      [400, 'ease', low(2, { head: [3, 0, 0, FLARE], armL: [12, 0, -1], armR: [26, 0, 2] })],
      [800, 'ease', REST],
    ] },
    // ICE SPIKES (0.9 s): he hunches right down with both fists pressed to the floor, eyes blazing, shaking...
    windup_ice_spikes: { length: 900, keys: [[0, 'ease', REST], ...tremble(300, 900, crouch, 'head', 2.5, 8)] },
    // ...and bursts up, arms flung out low, as the spikes start.
    release_ice_spikes: { length: 700, keys: [
      [0, 'linear', crouch],
      [120, 'ease', { Y: -1, head: [0, 0, -2, BLAZE], ...arms(45, -1) }],
      [400, 'ease', { head: [0, 0, -1, FLARE], ...arms(20) }],
      [700, 'ease', REST],
    ] },
    // FROZEN REST (0.6 s, then he channels inside the ice): he bows his head, eyes dark, arms drawn in.
    windup_ice_knights: { length: 600, keys: [[0, 'ease', REST], [350, 'ease', bowed], [600, 'ease', bowed]] },
    release_ice_knights: { length: 900, keys: [[0, 'ease', bowed], [600, 'ease', bowed], [900, 'ease', REST]] },
  };
  return { parts, anims };
}

// ---- shared: falling over ---------------------------------------------------------------------------------------------
// The whole boss tipped `deg` degrees around the feet, on top of `pose` (parts named in `skip` stay as posed).
const fallOver = (parts, skip = []) => (deg, pose) => {
  const r = (deg * Math.PI) / 180, out = { ...pose };
  for (const [name, p] of Object.entries(parts)) {
    if (skip.includes(name)) continue;
    const e = pose[name] || [0, 0, 0, 0];
    const ax = p.x - p.w / 2 + p.anchor[0], ay = p.y - p.h / 2 + p.anchor[1];
    const px = ax + (e[1] || 0), py = ay + (e[2] || 0);
    out[name] = [(e[0] || 0) + deg, px * Math.cos(r) - py * Math.sin(r) - ax, px * Math.sin(r) + py * Math.cos(r) - ay, e[3] || 0];
  }
  return out;
};

// ---- RASK, the Bandit King --------------------------------------------------------------------------------------------
// ONE-HANDED SPIKED MACE (user, round 3: the picked poleaxe was 'not great' upright in one hand and in two hands; 'a
// one handed axe or mace'). It lies sideways in his right fist, head out to his side (like Grukk's cleaver).
// THE CUT (user: 'you crop the hand / shoulder at the wrong place'): the steel shoulder plates stay on his body
// (`shoulders`, drawn over the arms); each ARM is everything under its plate: bare upper arm, bracer, fist.
// NO STICK ARMS (user: 'feels like a puppet'): a pose never turns an arm by itself. It says where the FIST goes
// (fist()), and the arm is laid from the shoulder joint to it, its top sliding under the plate.
// Parts (back to front): body (vest, belt, legs), weapon, armL, armR, shoulderL, shoulderR, head.
// THE PLATES FOLLOW THE ARMS (session 78, user: 'make his shoulders move with his hands, tastefully'): the two steel
// plates were ONE part that only bobbed with his body, so a lifted fist left its shoulder dead still. Now each plate
// is its own part, turning at its shoulder joint, and hands() gives it a SMALL share of its arm's move (plate()).
// Head pictures: 0 normal, 1 eyes shut, 2 RAGE (red eyes, heavy brow), 3 rage + snarl (mouth open), 4 rage + ROAR
// (mouth wide, tongue), 5 eyes shut + mouth open (hurt, stunned). ONE mouth: the same dark line just gets taller.
function rask(art) {
  const B = art.body, pal = B.art.palette, W = B.w;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows.map((r) => r.padEnd(W, '.')));
  cut(g, (y, x) => (y <= 9 && x >= 26) || (y === 10 && x >= 32)); // the picked poleaxe goes
  const sideL = cut(g, (y, x) => y >= 9 && y <= 28 && (x <= 7 || (x === 8 && y >= 12 && y <= 14)));
  cut(g, (y, x) => x >= 26 || (x === 25 && y >= 12 && y <= 14)); // the drawn right arm (the shaft ran over it): mirrored below
  const mirror = (gg) => gg.map((r) => r.map((_, x) => (33 - x >= 0 && 33 - x < W ? r[33 - x] : '.')));
  const armLG = cut(sideL, (y) => y >= 16); // the whole arm, from right under the shoulder plate
  const armRG = mirror(armLG);
  const plateR = mirror(sideL);
  for (const y of [12, 13, 14]) { g[y][8] = '2'; g[y][25] = '2'; } // his sides, behind the shoulders
  // the head: crown, face and beard (the beard hangs over his chest)
  const edge = { 10: 9, 11: 9, 12: 10, 13: 11, 14: 11 };
  const headG = cut(g, (y, x) => x >= 8 && x <= 25 && (y <= 9 || (edge[y] && x >= edge[y] && x <= 33 - edge[y])));
  for (let y = 10; y <= 14; y++) paint(g, y, 9, 'ggg22gccccg22ggg'); // his vest and chest, behind the beard
  paint(g, 10, 13, 'cccccccc'); paint(g, 11, 13, 'cccccccc'); // neck
  const SHUT = 1, RAGE = 2, SNARL = 3, ROAR = 4, OUCH = 5;
  const shut = (h) => { paint(h, 8, 12, 'cc'); return paint(h, 8, 20, 'cc'); };
  const rage = (h) => { paint(h, 7, 11, 'd222'); paint(h, 7, 19, '222d'); paint(h, 8, 11, '277222'); return paint(h, 8, 17, '222772'); };
  const snarl = (h) => paint(h, 12, 13, 'eeeeeeee');
  const roar = (h) => { snarl(h); return paint(h, 13, 14, 'e9999e'); };
  const faces = [shut(copy(headG)), rage(copy(headG)), snarl(rage(copy(headG))), roar(rage(copy(headG))), snarl(shut(copy(headG)))];
  // THE MACE, drawn here: a short wooden handle, a gold collar, a steel ball with spikes. It lies sideways (handle
  // left, head right) and turns at the spot his fist holds (HOLD).
  const maceG = Array.from({ length: 13 }, () => Array(24).fill('.'));
  ['..33333..', '.3866663.', '386666a63', '3886666a3', '388866663', '3f8886663', '3ff888663', '.3ff8883.', '..33333..'].forEach((t, k) => paint(maceG, 2 + k, 13, t.replace(/\./g, ' ')));
  paint(maceG, 0, 17, '3'); paint(maceG, 1, 16, '363'); paint(maceG, 11, 16, '3f3'); paint(maceG, 12, 17, '3'); // spikes: up, down...
  paint(maceG, 5, 22, '3'); paint(maceG, 6, 22, '63'); paint(maceG, 7, 22, '3'); // ...and out
  paint(maceG, 5, 0, '2222222222224'); paint(maceG, 6, 0, '5555555555554'); paint(maceG, 7, 0, '2222222222224'); // handle + gold collar
  // Grid points: the shoulder joints (S), where an arm part turns (its top, AY) and how far under that its fist is (ARM).
  const SL = [4.5, 13], SR = [28.5, 13], AY = 16, ARM = 10.5, FIST = [28.5, 26.5], HOLD = [3.5, 6.5];
  const parts = {
    body: part(g, pal, ox, oy, [0, 0]),
    weapon: part(maceG, pal, ox + FIST[0] - HOLD[0], oy + FIST[1] - HOLD[1], [ox + FIST[0], oy + FIST[1]]),
    armL: part(armLG, pal, ox, oy, [ox + SL[0], oy + AY]),
    armR: part(armRG, pal, ox, oy, [ox + SR[0], oy + AY]),
    shoulderL: part(sideL, pal, ox, oy, [ox + SL[0], oy + SL[1]]),
    shoulderR: part(plateR, pal, ox, oy, [ox + SR[0], oy + SR[1]]),
    head: part(headG, pal, ox, oy, [ox + 17, oy + 10], faces),
  };
  // A fist moved (dx, dy) from where it hangs: the arm is laid from its shoulder joint to the fist.
  const fist = (S, dx, dy, name) => {
    const d = [dx, AY + ARM + dy - S[1]], dist = Math.hypot(d[0], d[1]);
    if (dist > ARM + AY - S[1] + 1.5 || dist < 5) console.warn(`rask ${name} fist (${dx},${dy}): reach ${dist.toFixed(1)}`);
    return [(Math.atan2(-d[0], d[1]) * 180) / Math.PI, dx - (ARM * d[0]) / dist, AY + ARM + dy - (ARM * d[1]) / dist - AY];
  };
  // Left fist at (dx, dy) (dx + = in towards his belly); right fist at (rx, ry) (rx + = out to his side) with the
  // mace turned `w` in it (0 = sideways, head out; minus = the head comes UP beside his head; plus = down to the floor).
  // A plate's share of its arm's move: it tips a little the way the arm swings, shrugs up as the fist rises (never
  // more than 2 pixels, so it stays on his shoulder) and sinks a touch as the fist drops.
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const plate = ([turn], dx, dy) => [clamp(turn * 0.3, -9, 9), clamp(dx * 0.15, -1, 1), clamp(dy * 0.22, -2, 0.6)].map((v) => Math.round(v * 100) / 100);
  const hands = (dx = 0, dy = 0, rx = 0, ry = 0, w = 0) => {
    const armL = fist(SL, dx, dy, 'left'), armR = fist(SR, rx, ry, 'right');
    return { armL, armR, shoulderL: plate(armL, dx, dy), shoulderR: plate(armR, rx, ry), weapon: [w, rx, ry] };
  };
  const cocked = { Y: 2, head: [0, 0, 2.5, ROAR], ...hands(3, -3, 4, -8, -98) }; // low, the mace hauled back over his shoulder
  const lifted = { Y: -1, head: [0, 0, -1.5, RAGE], ...hands(1, -2, 3.5, -8.5, -96) }; // the mace up beside his head
  const smash = (y, w = 78) => ({ Y: y, head: [0, 0, y, SNARL], ...hands(2, -2.5, -1.5, -0.5, w) }); // ...and brought down in front of him
  const fall = fallOver(parts, ['weapon']);
  const down = { head: [10, 0, 3, OUCH], armL: [18, 0, 0], armR: [-24, 0, 0] }; // limp, as he goes over
  const dropped = [14, 3, 9.5]; // the mace, lying on the floor
  const anims = {
    // Heavy breathing: both fists rise and sink with it, the mace nods, a slow look left and right, a blink.
    idle: { length: 3200, keys: [
      [0, 'ease', REST],
      [800, 'ease', { head: [-1.5, 0, -0.8], ...hands(0, -0.9, 0, -0.9, -4) }],
      [1600, 'ease', { head: [0, 0, 0], ...hands(0, 0, 0, 0, 0) }],
      [2400, 'ease', { head: [1.5, 0, -0.8], ...hands(0, -0.9, 0, -0.9, -5) }],
      [2560, 'ease', { head: [1.3, 0, -0.7, SHUT], ...hands(0, -0.8, 0, -0.8, -4.5) }],
      [2700, 'ease', { head: [1, 0, -0.6], ...hands(0, -0.7, 0, -0.7, -4) }],
      [3200, 'ease', REST],
    ] },
    // A stomping walk: the head rocks, the fists pump up and down against each other, the mace swings with its fist.
    walk: { length: 560, keys: [
      [0, 'ease', { head: [2.5, 0, 0], ...hands(0.5, -2.5, 0, 0, 8) }],
      [140, 'ease', { Y: -1.5, head: [0, 0, -0.8], ...hands(0, -1, 0, -1, 0) }],
      [280, 'ease', { head: [-2.5, 0, 0], ...hands(0, 0, 0.5, -2.5, -10) }],
      [420, 'ease', { Y: -1.5, head: [0, 0, -0.8], ...hands(0, -1, 0, -1, 0) }],
      [560, 'ease', { head: [2.5, 0, 0], ...hands(0.5, -2.5, 0, 0, 8) }],
    ] },
    // The mace goes up beside his head, eyes red, and comes down in front of him with a snarl (the hit).
    attack: { length: 660, hitAt: 220, keys: [
      [0, 'ease', REST],
      [110, 'linear', lifted],
      [220, 'ease', smash(2)],
      [340, 'ease', smash(1.5, 84)],
      [660, 'back', REST],
    ] },
    // Hit: the head snaps back with the eyes shut, both fists jerk up (small: it is added on top of what he is doing).
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-6, -0.6, -1.5, OUCH], ...hands(-0.5, -1.8, 0.5, -1.8, -8) }],
      [170, 'ease', { head: [3, 0.3, 0.5, OUCH], ...hands(0, -0.3, 0, -0.3, 3) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the head lolls, eyes shut and mouth open, the mace hangs from his fist and swings.
    stunned: { length: 1200, keys: [
      [0, 'ease', { head: [-8, -0.5, 1, OUCH], ...hands(0, 0, 0, 0, 52) }],
      [600, 'ease', { head: [8, 0.5, 1, OUCH], ...hands(0.5, -0.5, 0, 0, 68) }],
      [1200, 'ease', { head: [-8, -0.5, 1, OUCH], ...hands(0, 0, 0, 0, 52) }],
    ] },
    // DEATH: the blow rocks him back; one last roar, the mace shaking up beside his head; then it slips out of his
    // fist and drops, his head sinks, and he goes over on his side.
    death: { length: 2200, keys: [
      [0, 'ease', REST],
      [110, 'ease', { head: [-8, -0.6, -2, OUCH], ...hands(-0.5, -2, 0.5, -2, -12) }],
      [380, 'ease', { head: [6, 0.4, 1.5, OUCH], ...hands(0, 0, 0, 0, 30) }],
      [600, 'ease', { head: [0, 0, -1, RAGE], ...hands(1, -1.5, 2, -4, -50) }],
      ...tremble(760, 1200, { Y: -1, head: [0, 0, -2.5, ROAR], ...hands(1, -2, 3.5, -8.5, -96) }, 'weapon', 5, 6),
      [1400, 'bounce', { head: [9, 0, 4, OUCH], armL: [-3, 0, 0], armR: [3, 0, 0], weapon: [50, 1, 4] }],
      [1520, 'linear', fall(-12, { ...down, weapon: [20, 2, 8] })],
      [1620, 'linear', fall(-40, { Y: -4, ...down, weapon: dropped })],
      [1720, 'linear', fall(-70, { Y: -9, ...down, weapon: dropped })],
      [1800, 'ease', fall(-90, { Y: -13, ...down, weapon: dropped })],
      [1880, 'ease', fall(-84, { Y: -14, ...down, weapon: dropped })],
      [1960, 'ease', fall(-90, { Y: -13, ...down, weapon: dropped })],
      [2200, 'ease', fall(-90, { Y: -13, ...down, head: [10, 0, 3, SHUT], weapon: dropped })],
    ] },
    // GANG CHARGE (2 s warning; the scene makes him LEAP to the top of the lane in the first 0.5 s): fists up for the
    // jump, he lands low, then hauls the mace back over his shoulder and shakes with it, roaring.
    windup_gang_charge: { length: 2000, keys: [
      [0, 'ease', REST],
      [200, 'ease', { Y: -1, head: [0, 0, -1.5, RAGE], ...hands(1, -3, 1, -3, -30) }],
      [500, 'ease', { Y: -1, head: [0, 0, -1, RAGE], ...hands(1, -2.5, 1, -2.5, -26) }],
      [620, 'ease', { Y: 4, head: [0, 0, 3, SNARL], ...hands(1, -1, 0, -1, 20) }],
      ...tremble(900, 2000, cocked, 'weapon', 4, 10),
    ] },
    // ...the dash (the scene runs him down the lane and off the screen in ~0.4 s, then he leaps back in ~0.7 s later):
    // the mace swung down ahead of him, pulled up again for the leap, smashed down on landing, and he stands.
    release_gang_charge: { length: 1500, keys: [
      [0, 'linear', cocked],
      [120, 'ease', { ...smash(3, 70), head: [0, 0, 3, ROAR] }],
      [380, 'ease', { ...smash(3, 76), head: [0, 0, 3, ROAR] }],
      [700, 'ease', lifted],
      [1080, 'ease', smash(4, 86)],
      [1500, 'back', REST],
    ] },
    // POWDER BANDIT! (0.4 s warning): the mace goes up beside his head...
    windup_powder_bandit: { length: 400, keys: [
      [0, 'ease', REST],
      ...tremble(180, 400, lifted, 'weapon', 4, 4),
    ] },
    // ...and he swings it down and roars: the call.
    release_powder_bandit: { length: 620, keys: [
      [0, 'linear', lifted],
      [80, 'ease', { ...smash(2, 60), head: [0, 0, 2, ROAR] }],
      [300, 'ease', { ...smash(1, 56), head: [0, 0, 1, ROAR] }],
      [620, 'back', REST],
    ] },
  };
  return { parts, anims };
}

// ---- VESH, the Bandit Queen -------------------------------------------------------------------------------------------
// Parts: body (the cloak, her dark clothes, boots; picture 1 = the cloak's hem blown longer), head (the hood with her
// eyes), clawL, clawR (a hand with its three long blades; they turn at the wrist, under the cloak's edge).
// Eye pictures of the head: 0 normal, 1 shut, 2 NARROW (a sly look), 3 FLARE (big slanted eyes), 4 BLAZE (the same in red).
// Claw poses: [out, x, y] with out + = the blades swing away from her body (written per hand, see claws()).
function vesh(art) {
  const B = art.body, pal = B.art.palette, W = B.w;
  const ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const g = grid(B.art.rows.map((r) => r.padEnd(W, '.')));
  const blade = (y, x) => y >= 18 && y <= 30 && !'01'.includes(g[y][x]);
  const clawL = cut(g, (y, x) => x <= 8 && blade(y, x));
  const clawR = cut(g, (y, x) => x >= 23 && blade(y, x));
  for (const y of [18, 19]) { paint(g, y, 7, '11'); paint(g, y, 23, '11'); } // her cloak, behind the hands
  paint(g, 20, 5, '0111'); paint(g, 20, 23, '1110');
  paint(g, 21, 7, '01'); paint(g, 21, 23, '10');
  const headG = cut(g, (y, x) => y <= 8 && x >= 9 && x <= 22);
  paint(g, 7, 10, '111111111111'); paint(g, 8, 10, '155555555551'); // the back of the hood / her collar, behind the head
  const long = copy(g); // the hem blown out: one pixel longer on both sides
  paint(long, 27, 8, '01'); paint(long, 28, 9, '0'); paint(long, 27, 22, '10'); paint(long, 28, 22, '0');
  const SHUT = 1, NARROW = 2, FLARE = 3, BLAZE = 4;
  const eyes = (r6, r7) => { const h = copy(headG); if (r6) paint(h, 6, 12, r6); return paint(h, 7, 12, r7); };
  const faces = [eyes(null, '00055000'), eyes(null, '56655665'), eyes('66555566', '66655666'), eyes('44555544', '46455464')];
  const parts = {
    body: part(g, pal, ox, oy, [0, 0], [long]),
    head: part(headG, pal, ox, oy, [0, oy + 9], faces),
    clawL: part(clawL, pal, ox, oy, [ox + 8, oy + 20]),
    clawR: part(clawR, pal, ox, oy, [ox + 24, oy + 20]),
  };
  const HEM = 1;
  const claws = (out, lift = 0, outR = out, liftR = lift, inX = 0) => ({ clawL: [out, inX, lift], clawR: [-outR, -inX, liftR] });
  // SMOKE & DAGGERS pose: she sinks into her cloak, the blades crossed in front of her, eyes burning red.
  const crossed = { Y: 1.5, body: [0, 0, 0, HEM], head: [0, 0, 1.5, BLAZE], ...claws(-58, -3, -58, -3, 3) };
  const beckon = { head: [0, 0, -1, FLARE], clawL: [138, -3, -3], clawR: [-4, 0, 0] }; // one claw raised beside her hood
  const fall = fallOver(parts);
  const limp = { head: [9, 0, 2, SHUT], ...claws(30, 1) };
  const anims = {
    // She barely moves: a slow breath, the blades flexing, the hem stirring, a blink, a sly narrow look.
    idle: { length: 3000, keys: [
      [0, 'ease', REST],
      [700, 'ease', { head: [0, 0, -0.7], ...claws(6, -0.5) }],
      [1100, 'ease', { body: [0, 0, 0, HEM], head: [0, 0, -0.5, NARROW], ...claws(8, -0.6, 2, -0.3) }],
      [1700, 'ease', { body: [0, 0, 0, HEM], head: [0, 0, 0, NARROW], ...claws(-3, 0, 5, 0) }],
      [1900, 'ease', { head: [0, 0, 0], ...claws(-4, 0) }],
      [2400, 'ease', { head: [0, 0, -0.7], ...claws(5, -0.5) }],
      [2540, 'ease', { head: [0, 0, -0.6, SHUT], ...claws(4, -0.4) }],
      [2680, 'ease', { head: [0, 0, -0.5], ...claws(3, -0.3) }],
      [3000, 'ease', REST],
    ] },
    // A quick gliding step: the cloak flaps, the blades trail behind her hands.
    walk: { length: 400, keys: [
      [0, 'ease', { head: [0, 0, 0], ...claws(10, 0, -4, 0) }],
      [100, 'ease', { Y: -1, body: [0, 0, 0, HEM], head: [0, 0, -0.5], ...claws(3, -0.5) }],
      [200, 'ease', { head: [0, 0, 0], ...claws(-4, 0, 10, 0) }],
      [300, 'ease', { Y: -1, body: [0, 0, 0, HEM], head: [0, 0, -0.5], ...claws(3, -0.5) }],
      [400, 'ease', { head: [0, 0, 0], ...claws(10, 0, -4, 0) }],
    ] },
    // A thrown blade (the shot leaves as this starts): one hand snaps out and down, eyes flaring; it draws back slowly.
    attack: { length: 460, keys: [
      [0, 'linear', { head: [0, 0, -1, FLARE], ...claws(70, -4, 4, 0) }],
      [80, 'ease', { Y: 1, head: [0, 0, 1, FLARE], ...claws(-35, 2, 10, 0, 0) }],
      [200, 'ease', { Y: 0.5, head: [0, 0, 0.5, NARROW], ...claws(-28, 1.5, 8, 0) }],
      [460, 'ease', REST],
    ] },
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-5, 0, -1.5, SHUT], ...claws(28, -1.5) }],
      [170, 'ease', { head: [2, 0, 0.5, SHUT], ...claws(-6, 0) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the hood lolls, eyes shut, the blades hang and swing.
    stunned: { length: 1200, keys: [
      [0, 'ease', { head: [-7, -0.4, 1, SHUT], ...claws(-8, 1, 12, 1) }],
      [600, 'ease', { head: [7, 0.4, 1, SHUT], ...claws(12, 1, -8, 1) }],
      [1200, 'ease', { head: [-7, -0.4, 1, SHUT], ...claws(-8, 1, 12, 1) }],
    ] },
    // DEATH: she jerks back, clutches herself with both claws, her eyes flare one last time and go out; the blades
    // drop open and she folds over on her side.
    death: { length: 2000, keys: [
      [0, 'ease', REST],
      [100, 'ease', { head: [-6, 0, -2, SHUT], ...claws(40, -2) }],
      [360, 'ease', { Y: 1, head: [4, 0, 1.5, SHUT], ...claws(-40, -2, -40, -2, 2) }],
      ...tremble(520, 1000, { Y: 1.5, body: [0, 0, 0, HEM], head: [0, 0, 1, BLAZE], ...claws(-52, -3, -52, -3, 3) }, 'head', 2.5, 6),
      [1150, 'ease', { Y: 2, head: [5, 0, 2.5, NARROW], ...claws(-20, 0, -20, 0, 1) }],
      [1320, 'bounce', { Y: 2.5, head: [9, 0, 4, SHUT], ...claws(30, 1.5) }],
      [1440, 'linear', fall(14, limp)],
      [1540, 'linear', fall(42, { Y: -4, ...limp })],
      [1640, 'linear', fall(72, { Y: -8, ...limp })],
      [1720, 'ease', fall(90, { Y: -11, ...limp })],
      [1800, 'ease', fall(85, { Y: -12, ...limp })],
      [1880, 'ease', fall(90, { Y: -11, ...limp })],
      [2000, 'ease', fall(90, { Y: -11, ...limp })],
    ] },
    // SMOKE & DAGGERS (0.7 s warning): the blades cross in front of her and shake, her eyes burn red...
    windup_smoke_daggers: { length: 700, keys: [
      [0, 'ease', REST],
      ...tremble(220, 700, crossed, 'clawL', 4, 6),
    ] },
    // ...and she flings both arms wide: the daggers fly.
    release_smoke_daggers: { length: 640, keys: [
      [0, 'linear', crossed],
      [80, 'ease', { Y: -1.5, body: [0, 0, 0, HEM], head: [0, 0, -1.5, BLAZE], ...claws(105, -3) }],
      [240, 'ease', { Y: -1, body: [0, 0, 0, HEM], head: [0, 0, -1, FLARE], ...claws(96, -2.5) }],
      [640, 'ease', REST],
    ] },
    // SHADOW KUNAI (no warning of her own: her shadow clones show it): she sinks into her cloak, blades crossed and
    // eyes red, holds it while the shadows aim, then snaps open as they throw.
    release_shadow_kunai: { length: 1500, keys: [
      [0, 'ease', REST],
      ...tremble(160, 1150, crossed, 'head', 1.5, 8),
      [1240, 'ease', { Y: -1.5, body: [0, 0, 0, HEM], head: [0, 0, -1.5, BLAZE], ...claws(80, -3) }],
      [1500, 'ease', REST],
    ] },
    // POWDER BANDIT! (0.4 s warning): one claw goes up beside her hood...
    windup_powder_bandit: { length: 400, keys: [
      [0, 'ease', REST],
      ...tremble(160, 400, beckon, 'clawL', 4, 4),
    ] },
    // ...and snaps down and forward: 'go'.
    release_powder_bandit: { length: 520, keys: [
      [0, 'linear', beckon],
      [80, 'ease', { Y: 1, head: [0, 0, 1, FLARE], ...claws(-30, 2, 8, 0) }],
      [260, 'ease', { Y: 0.5, head: [0, 0, 0.5, NARROW], ...claws(-24, 1.5, 6, 0) }],
      [520, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

// ---- MORTHUL, the Bone Archon ----------------------------------------------------------------------------------------
// A lich: he glides, he never stomps. Parts (back to front): body (robe + cape), armL (sleeve + bone hand), armR (the
// same sleeve, mirrored: in the picked picture the staff was drawn over it), weapon (the skull staff), gripR (his fingers,
// closed over the shaft), head (skull), crown (its own part, so it can fall off when he dies).
// The STAFF DRIVES THE RIGHT ARM (Rask's rule): poses say where a HAND goes, lay() turns the sleeve from the shoulder to it.
// Head pictures: 1 eyes gone out, 2 BLAZE (green fire fills the sockets), 3 blaze + mouth open, 4 out + mouth open.
// ONE mouth: the jaw drops and the same dark line gets taller. Staff pictures: 1 the orb and the little skull's eyes GLOW,
// 2 gone out. Body pictures: 1 / 2 hem blown left / right, 3 / 4 the empty robe sinking, 5 a heap of cloth on the floor.
function morthul(art) {
  const B = art.body, pal = B.art.palette, W = B.w, H = B.h;
  const ox = B.x - W / 2, oy = B.y - H / 2;
  const g = grid(B.art.rows.map((r) => r.padEnd(W, '.')));
  const hand = (y, x) => y >= 27 && y <= 29 && x >= 30 && x <= 36 && '789'.includes(g[y][x]);
  const gripG = cut(g, hand);
  const staffG = cut(g, (y, x) => ((y <= 5 && x >= 28) || (y === 6 && x >= 29) || (y > 6 && x >= 31)) && !'abe'.includes(g[y][x]));
  for (let y = 26; y <= 30; y++) paint(staffG, y, 33, '7d'); // the shaft inside his fist
  const crownG = cut(g, (y, x) => y <= 5 && x >= 11 && x <= 26);
  const headG = cut(g, (y, x) => y >= 6 && y <= 14 && x >= 11 && x <= 26 && !'04ab'.includes(g[y][x]));
  const armLG = cut(g, (y, x) => (y >= 15 && y <= 26 && x <= 9) || (y >= 27 && y <= 29 && x <= 7));
  // What was hidden: the dark inside of the hood behind the skull, and the cape behind the sleeves.
  for (let y = 7; y <= 14; y++) for (let x = 12; x <= 25; x++) if (g[y][x] === '.') g[y][x] = 'c';
  for (let y = 15; y <= 29; y++) for (let x = 7; x <= 9; x++) g[y][x] = x === 7 ? 'a' : 'b';
  const mirror = (from, to, y0, y1, x1) => { for (let y = y0; y <= y1; y++) for (let x = 0; x <= x1; x++) to[y][37 - x] = from[y][x]; };
  mirror(g, g, 5, H - 1, 12); // (his right side is the left one mirrored: the staff was drawn over it)
  const armRG = g.map((r) => r.map(() => '.'));
  mirror(armLG, armRG, 15, 29, 9);
  for (let y = 27; y <= 29; y++) for (let x = 30; x <= 36; x++) if ('789'.includes(armRG[y][x])) armRG[y][x] = '.'; // (the fingers are gripR)
  // the hem: its last rows blown to one side; the empty robe: rows taken out of it, so it sinks onto the floor
  const blown = (d) => g.map((r, y) => (y < 40 ? [...r] : r.map((_, x) => r[x - d * (y >= 43 ? 2 : 1)] || '.')));
  const sunk = (keep) => { const src = g.slice(5), n = Math.round(src.length * keep); return g.map((r, y) => (y < H - n ? r.map(() => '.') : [...src[Math.floor((y - (H - n)) / keep)]])); };
  const heap = g.map((r) => r.map(() => '.'));
  ['..............bbbb.....................', '...........bbbaaaabb...bbb.............', '.........bbaaeaaaaaabbbaaabb...........', '.......bbaaeaaabbaaa4fff4aaabb.........',
    '.....bbaaaaaabbaaaa4fggf4aaaaabbb......', '...bbaaeaaabbaaaaa4ffgff4abbaaeaabb....', '..baaeaaabbaaaaaa4ffggff4aabbaaaaaab...', '.baaaaabbaaaaaaa4fffgfff4aaaabbaaaaab..', '.abbbbbabbbbbbbb4ffffffff4bbbbabbbbba..'].forEach((t, k) => paint(heap, 37 + k, 0, t.padEnd(W, '.').replace(/\./g, ' ')));
  // seen from BEHIND (his whirl): the cape closed over everything, three long folds, and the back of his skull
  const back = g.map((row, y) => row.map((c, x) => (c === '.' || y < 7 || x < 10 || x > 27 ? c : [13, 18, 19, 24].includes(x) ? 'b' : 'a')));
  const skullBack = headG.map((row, y) => row.map((c, x) => (c === '.' || y > 9 ? '.' : x <= 12 || x >= 25 || y === 9 ? '8' : '9')));
  const put = (h, y, x, t) => paint(h, y, x, t);
  const out = (h) => { for (let y = 8; y <= 10; y++) for (let x = 12; x <= 25; x++) if (h[y][x] === '5') h[y][x] = 'c'; return h; };
  const blaze = (h) => { put(h, 7, 14, '5'); put(h, 7, 23, '5'); put(h, 8, 13, '635'); put(h, 8, 22, '536'); put(h, 9, 13, '5325'); put(h, 9, 21, '5235'); put(h, 10, 14, '656'); return put(h, 10, 21, '656'); };
  const open = (h) => { put(h, 14, 14, '7cccccccc7'); put(h, 15, 14, '7cccccccc7'); put(h, 16, 14, '78c9cc9c87'); return put(h, 17, 14, ' 78888887'); };
  const OUT = 1, BLAZE = 2, SCREAM = 3, GASP = 4, NAPE = 5;
  const faces = [out(copy(headG)), blaze(copy(headG)), open(blaze(copy(headG))), open(out(copy(headG))), skullBack];
  const GLOW = 1, DEAD = 2;
  const orb = (map, eye) => staffG.map((r, y) => r.map((c, x) => (y <= 6 && map[c] ? map[c] : eye && y >= 8 && y <= 12 && c === 'c' ? eye : c)));
  const staffs = [orb({ 1: '6', 6: '5', 5: '3', 3: '2' }, '6'), orb({ 6: '1', 5: '1', 3: '6' })];
  const SINK = 3, SUNK = 4, HEAP = 5, DIP = 6, BACK = 7;
  const JL = [8, 16], JR = [29, 16], HL = [4, 28], HR = [33, 28], NECK = [18.5, 14]; // joints and hands, in picture cells
  const at = ([x, y]) => [ox + x, oy + y];
  const none = (gg) => gg.map((r) => r.map(() => '.'));
  const parts = {
    body: part(g, pal, ox, oy, at([18.5, 46]), [blown(-1), blown(1), sunk(0.68), sunk(0.42), heap, sunk(0.84), back]),
    armL: part(armLG, pal, ox, oy, at(JL)),
    armR: part(armRG, pal, ox, oy, at(JR)),
    weapon: part(staffG, pal, ox, oy, at([33.5, 28]), staffs),
    gripR: part(gripG, pal, ox, oy, at([33.5, 28]), [none(gripG)]),
    head: part(headG, pal, ox, oy, at(NECK), faces),
    crown: part(crownG, pal, ox, oy, at(NECK)),
  };
  // A hand moved (dx, dy) from where it hangs: the sleeve is laid from its shoulder joint to it. What is left over (the
  // sleeve cannot stretch) shifts the whole sleeve a little under the collar.
  const lay = (J, F, dx, dy, name) => {
    const a = [F[0] - J[0], F[1] - J[1]], b = [a[0] + dx, a[1] + dy], la = Math.hypot(...a), lb = Math.hypot(...b);
    if (lb - la > 3.6 || la - lb > 5) // (a bent elbow hides in the wide sleeve)
      console.warn(`morthul ${name} hand (${dx},${dy}): reach ${lb.toFixed(1)} of ${la.toFixed(1)}`);
    let deg = ((Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) * 180) / Math.PI;
    if (deg > 180) deg -= 360; if (deg < -180) deg += 360;
    return [deg, b[0] * (1 - la / lb), b[1] * (1 - la / lb)];
  };
  const left = (dx = 0, dy = 0) => ({ armL: lay(JL, HL, dx, dy, 'left') });
  // The staff's grip moved (dx, dy), the staff leaning `w` degrees in it (+ = its top out, away from his face).
  const staff = (dx = 0, dy = 0, w = 0, pic = 0) => ({ armR: lay(JR, HR, dx, dy, 'right'), weapon: [w, dx, dy, pic], gripR: [w * 0.5, dx, dy] });
  const face = (a = 0, x = 0, y = 0, pic = 0) => ({ head: [a, x, y, pic], crown: [a, x, y] }); // the crown sits on the skull
  const robe = (pic) => ({ body: [0, 0, 0, pic] });
  // The crown on its own (dying): its middle at cell (x, y), turned `a`.
  const crownAt = (a, x, y) => {
    const p = parts.crown, r = (a * Math.PI) / 180, cx = p.w / 2 - p.anchor[0], cy = p.h / 2 - p.anchor[1];
    return { crown: [a, ox + x - (cx * Math.cos(r) - cy * Math.sin(r)) - at(NECK)[0], oy + y - (cx * Math.sin(r) + cy * Math.cos(r)) - at(NECK)[1]] };
  };
  // He sinks towards the floor: the robe folds under him, skull and sleeves go down with it; the staff stays planted and
  // his fist slides down the shaft. half = a little way (7 pixels), else low (13).
  const sink = (p, half = false) => {
    const d = half ? 7 : 13, down = (e = [0, 0, 0, 0]) => [e[0], e[1], e[2] + d, e[3] || 0];
    return { ...p, ...robe(half ? DIP : SINK), head: down(p.head), crown: down(p.crown), armL: down(p.armL), armR: down(p.armR), gripR: down(p.gripR) };
  };
  // His back to us: the staff hand is on the other side.
  const turned = (y) => ({ Y: y, ...robe(BACK), ...face(0, 0, 0, NAPE), weapon: [0, -29.5, 0, GLOW], gripR: [0, -29.5, 0] });
  const raised = { Y: -1, ...robe(2), ...face(0, 0, -1, BLAZE), ...left(-8, -7), ...staff(1.5, -6, 4, GLOW) }; // Raise Dead: staff lifted, palm out
  const drawIn = { ...robe(1), ...face(0, 0, 0.5, SCREAM), ...left(-7, -4), ...staff(0.5, -1.5, 3, GLOW) }; // Soul Drain: the open hand drags the soul in
  const hunch = { Y: 1, ...face(0, 0, 2.5, BLAZE), ...left(5, -2), ...staff(-1, -1, 0, GLOW) }; // Curse Wave: folded up over himself
  const fling = { Y: -1.5, ...robe(2), ...face(0, 0, -1.5, SCREAM), ...left(-9, -9), ...staff(4.5, -5, 14, GLOW) }; // ...and thrown open
  const low = sink({ ...face(0, 0, 1, BLAZE), ...left(-2, 0), ...staff(0, 0, 0, GLOW) }); // Raise Dead: down at the floor, hand on the ground
  const aloft = { Y: -8, ...robe(2), ...face(0, 0, -1, SCREAM), ...left(-9, -8), ...staff(2, -2, 12, GLOW) }; // Soul Drain: hanging in the air, hand out
  const clutch = { Y: -6.5, ...robe(1), ...face(0, 0, 1, BLAZE), ...left(5, -3), ...staff(0.5, -0.5, 4, GLOW) }; // ...the hand pulled in to his ribs
  const hunchLow = sink({ ...face(0, 0, 2, BLAZE), ...left(5, -2), ...staff(0, 0, 0, GLOW) }, true); // Curse Wave: folded up over himself
  const whirlOpen = { Y: -4, ...robe(2), ...face(0, 0, -1.5, SCREAM), ...left(-9, -9), ...staff(4.5, -5, 20, GLOW) }; // ...and thrown open
  const lying = { weapon: [90, -22, 16.5, DEAD], gripR: [0, 0, 0, 1] };
  const sleeves = (y, a) => ({ armL: [a, 0, y], armR: [-a, 0, y] });
  const anims = {
    // He hangs in the air, breathing out cold. One long loop with four moments: breathing with a blink; a SLOW LOOK to one
    // side and the other; the hand lifted to his ribs while he stares down into it; a SILENT LAUGH, jaw and shoulders rattling.
    idle: { length: 13200, keys: [
      [0, 'ease', REST],
      [850, 'ease', { Y: -1, ...robe(1), ...face(0, 0, -0.5), ...left(-1.2, -0.8), ...staff(0, -0.4) }],
      [1300, 'ease', { Y: -0.6, ...robe(1), ...face(-1.5, 0, -0.3), ...left(-1.8, -1), ...staff(0, -0.2, 0, GLOW) }],
      [1900, 'ease', { ...face(-1.5, 0, 0), ...left(0, 0), ...staff(0, 0, 0, GLOW) }],
      [2250, 'ease', { Y: -0.6, ...robe(2), ...face(0, 0, -0.3), ...left(-0.8, -0.5), ...staff(0, -0.2) }],
      [2700, 'ease', { Y: -1, ...robe(2), ...face(1.5, 0, -0.5, OUT), ...left(-1.2, -0.8), ...staff(0, -0.4) }],
      [2840, 'ease', { Y: -0.9, ...robe(2), ...face(1.4, 0, -0.4), ...left(-1, -0.7), ...staff(0, -0.4) }],
      [3400, 'ease', REST],
      [4100, 'ease', { Y: -1.5, ...robe(1), ...face(-5, -1.5, 0.3), ...left(-1, -0.6), ...staff(0, 0) }],
      [4800, 'ease', { Y: -2, ...robe(1), ...face(-6, -1.8, 0.4), ...left(-1.4, -0.8), ...staff(0, 0, 0, GLOW) }],
      [5600, 'ease', { Y: -1.5, ...robe(2), ...face(5, 1.5, 0.3), ...left(0.5, -0.3), ...staff(0, 0) }],
      [6200, 'ease', { Y: -2, ...robe(2), ...face(6, 1.8, 0.4), ...left(0.8, -0.4), ...staff(0.5, 0, 2) }],
      [6800, 'ease', REST],
      [7600, 'ease', { Y: -1, ...face(0, 0, 1.2), ...left(4.5, -3), ...staff(0, 0) }],
      [8200, 'ease', { Y: -2, ...robe(2), ...face(-3, 0, 1.4, OUT), ...left(5, -3.5), ...staff(0, 0) }],
      [8360, 'ease', { Y: -2.2, ...robe(2), ...face(-3, 0, 1.4, BLAZE), ...left(5, -3.5), ...staff(0, 0, 0, GLOW) }],
      [9000, 'ease', { Y: -3, ...robe(2), ...face(2, 0, -0.8, BLAZE), ...left(-3, -2), ...staff(1.5, -1, 9, GLOW) }],
      [9800, 'ease', REST],
      [10500, 'ease', { Y: -1.5, ...robe(1), ...face(-3, 0, -1), ...left(-2, -1), ...staff(0, 0) }],
      ...Array.from({ length: 14 }, (_, i) => [10700 + i * 100, 'ease', { Y: i % 2 ? -1 : -2.2, ...robe(1), ...face(i % 2 ? -3 : -5, 0, i % 2 ? -0.4 : -1.4, i % 2 ? BLAZE : SCREAM), ...left(-2, i % 2 ? -0.6 : -1.6), ...staff(0, 0, 0, GLOW) }]),
      [12200, 'ease', { Y: -1.5, ...robe(1), ...face(-1, 0, -0.5), ...left(-1, -0.6), ...staff(0, 0) }],
      [13200, 'ease', REST],
    ] },
    // He glides: no steps. He swoops up and down over the floor, the hem swinging, the free sleeve trailing, the staff
    // lifted on the rise and set down as he sinks.
    walk: { length: 900, keys: [
      [0, 'ease', { Y: -1, ...robe(1), ...face(2, 0, 0.5), ...left(-2, -0.5), ...staff(0, 0.6) }],
      [225, 'ease', { Y: -3, ...face(0, 0, 0), ...left(-4, -2), ...staff(0.5, -2, 4) }],
      [450, 'ease', { Y: -5, ...robe(2), ...face(-2, 0, -0.6), ...left(-5, -2.5), ...staff(1, -2.5, 8) }],
      [675, 'ease', { Y: -3, ...face(0, 0, 0), ...left(-1, -0.5), ...staff(0.5, -0.5, 4, GLOW) }],
      [900, 'ease', { Y: -1, ...robe(1), ...face(2, 0, 0.5), ...left(-2, -0.5), ...staff(0, 0.6) }],
    ] },
    // A dark bolt (the shot leaves as this starts): the staff is already up and glowing; it is stabbed down and he settles.
    attack: { length: 560, keys: [
      [0, 'linear', { Y: -1, ...face(0, 0, -1, BLAZE), ...left(-4, -2), ...staff(1, -5, 6, GLOW) }],
      [90, 'ease', { ...robe(2), ...face(0, 0, 1, SCREAM), ...left(-5, -2.5), ...staff(0, 0.8, 0, GLOW) }],
      [240, 'ease', { ...robe(2), ...face(0, 0, 0.8, BLAZE), ...left(-3.5, -1.5), ...staff(0, 0.6, 0, GLOW) }],
      [560, 'ease', REST],
    ] },
    // ...every other bolt (the shot leaves as this starts): the staff whips in from far out to his side and is stabbed down, and
    // he drops behind it; then he floats back up.
    attack_2: { length: 620, keys: [
      [0, 'linear', { Y: -4, ...robe(1), ...face(-3, 0, -1, BLAZE), ...left(3, -2), ...staff(4.5, -4.5, 30, GLOW) }],
      [90, 'linear', sink({ ...face(0, 0, 1, SCREAM), ...left(-6, -3), ...staff(0, 0, 0, GLOW) }, true)],
      [230, 'ease', sink({ ...face(0, 0, 0.6, BLAZE), ...left(-5, -2.5), ...staff(0, 0, 0, GLOW) }, true)],
      [330, 'ease', { Y: -1, ...robe(2), ...face(0, 0, 0, BLAZE), ...left(-2.5, -1), ...staff(0, 0) }],
      [620, 'ease', REST],
    ] },
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { ...face(-5, -0.5, -1.2, GASP), ...left(-1.8, -1.2), ...staff(0.6, -1, 3) }],
      [170, 'ease', { ...face(2, 0.2, 0.4, OUT), ...left(0.5, 0), ...staff(0, 0, -1) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the fire in his eyes and the orb is out; he hangs on the staff, skull lolling, jaw open.
    stunned: { length: 1400, keys: [
      [0, 'ease', { ...face(-7, -0.5, 1.5, GASP), ...left(1, 0), ...staff(0, 0, 3, DEAD) }],
      [700, 'ease', { ...face(7, 0.5, 1.5, GASP), ...left(-1.5, -0.3), ...staff(0.4, 0, 6, DEAD) }],
      [1400, 'ease', { ...face(-7, -0.5, 1.5, GASP), ...left(1, 0), ...staff(0, 0, 3, DEAD) }],
    ] },
    // DEATH: the blow rocks him; eyes and orb flare in one last scream; then the light goes out, the robe sinks EMPTY to
    // the floor, the staff tips over, the skull drops onto the heap and the crown bounces off it.
    death: { length: 2500, keys: [
      [0, 'ease', REST],
      [110, 'ease', { ...face(-7, -0.6, -1.8, GASP), ...left(-3, -2), ...staff(1, -1.5, 5) }],
      [380, 'ease', { ...robe(1), ...face(5, 0.4, 1, OUT), ...left(1, 0), ...staff(0, 0, 0, DEAD) }],
      ...tremble(560, 1150, { Y: -1.5, ...robe(2), ...face(0, 0, -2, SCREAM), ...left(-7, -5), ...staff(1.5, -4, 6, GLOW) }, 'weapon', 3, 8),
      [1270, 'ease', { ...robe(0), ...face(3, 0, 1, OUT), ...left(0, 0), ...staff(0.5, 0, 6, DEAD) }],
      [1420, 'linear', { ...robe(SINK), ...sleeves(9, 12), ...face(6, 0, 10, GASP), weapon: [14, 0, 1, DEAD], gripR: [0, 0, 0, 1] }],
      [1560, 'linear', { ...robe(SUNK), ...sleeves(18, 34), head: [10, 0, 19, GASP], ...crownAt(-14, 17, 18), weapon: [40, -8, 5, DEAD], gripR: [0, 0, 0, 1] }],
      [1700, 'ease', { ...robe(HEAP), ...sleeves(23, 68), head: [-8, -1, 25, OUT], ...crownAt(-40, 10, 24), ...lying, weapon: [74, -16, 12, DEAD] }],
      [1820, 'ease', { ...robe(HEAP), ...sleeves(24, 72), head: [-14, -2, 23.5, OUT], ...crownAt(-80, 5, 33), ...lying }],
      [1930, 'ease', { ...robe(HEAP), ...sleeves(24, 72), head: [-16, -2, 25, OUT], ...crownAt(-112, 2, 39), ...lying, weapon: [87, -22, 15.5, DEAD] }],
      [2030, 'ease', { ...robe(HEAP), ...sleeves(24, 72), head: [-16, -2, 25, OUT], ...crownAt(-100, 1, 37), ...lying }],
      [2150, 'ease', { ...robe(HEAP), ...sleeves(24, 72), head: [-16, -2, 25, OUT], ...crownAt(-105, 0, 39), ...lying }],
      [2500, 'ease', { ...robe(HEAP), ...sleeves(24, 72), head: [-16, -2, 25, OUT], ...crownAt(-105, 0, 39), ...lying }],
    ] },
    // RAISE DEAD (0.8 s warning): the staff is lifted, the orb and his eyes catch fire, the palm turns up...
    windup_raise_dead: { length: 800, keys: [
      [0, 'ease', REST],
      [160, 'ease', { ...face(0, 0, 1, BLAZE), ...left(-3, -1), ...staff(0, 0.6, 0, GLOW) }],
      ...tremble(360, 800, raised, 'weapon', 2.5, 6),
    ] },
    // ...he stamps its foot on the ground, and his open hand pulls the skeletons up out of it.
    release_raise_dead: { length: 1000, keys: [
      [0, 'linear', raised],
      [90, 'ease', { Y: 1, ...face(0, 0, 2, SCREAM), ...left(-3, 0), ...staff(0, 1, 0, GLOW) }],
      [260, 'ease', { Y: 0.5, ...robe(1), ...face(0, 0, 1.5, SCREAM), ...left(-4, -0.6), ...staff(0, 0.5, 0, GLOW) }],
      [620, 'ease', { Y: -1, ...robe(2), ...face(0, 0, -1, BLAZE), ...left(-9, -9), ...staff(0, 0, 0, GLOW) }],
      [1000, 'ease', REST],
    ] },
    // SOUL DRAIN (0.6 s warning): his free hand reaches out, fingers wide...
    windup_soul_drain: { length: 600, keys: [
      [0, 'ease', REST],
      [180, 'ease', { ...face(0, 0, 0.5, BLAZE), ...left(2, -1), ...staff(0, 0, 0, GLOW) }],
      ...tremble(340, 600, { ...face(0, 0, 0, BLAZE), ...left(-9, -7), ...staff(0.5, -1.5, 3, GLOW) }, 'armL', 3, 4),
    ] },
    // ...and for the 3 s of the drain it drags the life in, one pull per tick (0.5 s), jaw open, the orb beating with it.
    release_soul_drain: { length: 3300, keys: [
      [0, 'ease', { ...face(0, 0, 0, BLAZE), ...left(-9, -7), ...staff(0.5, -1.5, 3, GLOW) }],
      ...Array.from({ length: 6 }, (_, i) => [
        [100 + i * 500, 'ease', drawIn],
        [350 + i * 500, 'ease', { Y: -0.6, ...robe(2), ...face(0, 0, -0.6, SCREAM), ...left(-3.5, -1.6), ...staff(0.5, -2, 3) }],
      ]).flat(),
      [3000, 'ease', { ...face(0, 0, -0.5, BLAZE), ...left(-2, -1), ...staff(0, -0.5, 0, GLOW) }],
      [3300, 'ease', REST],
    ] },
    // CURSE WAVE (0.7 s warning): he folds up over himself, sleeve drawn across, shaking...
    windup_curse_wave: { length: 700, keys: [
      [0, 'ease', REST],
      ...tremble(260, 700, hunch, 'head', 1.5, 6),
    ] },
    // ...and throws his robe open: the curse rolls out over everyone.
    release_curse_wave: { length: 900, keys: [
      [0, 'linear', hunch],
      [110, 'ease', fling],
      [260, 'ease', { ...fling, ...robe(1) }],
      [420, 'ease', { ...fling, ...robe(2), ...face(0, 0, -1, BLAZE) }],
      [900, 'ease', REST],
    ] },
    // SECOND VERSIONS (user: 'all animation is good already but I kinda want a bit more'): `<clip>_2` = he takes turns
    // between the two (Character.pickClip).
    // RAISE DEAD, SECOND VERSION (0.8 s warning): he sinks down to the floor and lays his hand on it, eyes and orb on fire, shaking...
    windup_raise_dead_2: { length: 800, keys: [
      [0, 'linear', REST],
      [130, 'linear', sink({ ...face(0, 0, 0.5, BLAZE), ...left(-1, 0), ...staff(0, 0, 0, GLOW) }, true)],
      ...tremble(260, 800, low, 'head', 2, 8),
    ] },
    // ...and pulls the dead up out of it: he surges up off the ground, the hand dragging upwards, hangs there and settles.
    release_raise_dead_2: { length: 1100, keys: [
      [0, 'linear', low],
      [80, 'linear', sink({ ...face(0, 0, 0, SCREAM), ...left(-5, -2), ...staff(0, 0, 0, GLOW) }, true)],
      [160, 'ease', { Y: -2, ...robe(1), ...face(0, 0, -1, SCREAM), ...left(-7, -5), ...staff(0.5, -1.5, 2, GLOW) }],
      [360, 'ease', { Y: -9, ...robe(2), ...face(0, 0, -1.5, SCREAM), ...left(-9, -11), ...staff(1.5, -4, 5, GLOW) }],
      [650, 'ease', { Y: -8, ...robe(1), ...face(0, 0, -1, BLAZE), ...left(-9, -10), ...staff(1.5, -3.5, 5, GLOW) }],
      [1100, 'ease', REST],
    ] },
    // SOUL DRAIN, SECOND VERSION (0.6 s warning): he rises slowly into the air, his free hand reaching out...
    windup_soul_drain_2: { length: 600, keys: [
      [0, 'ease', REST],
      ...tremble(380, 600, aloft, 'armL', 3, 4),
    ] },
    // ...and hangs there for the 3 s of the drain, one pull per tick (0.5 s): the hand drags the life in to his ribs and
    // reaches out for more, the jaw opening with it; then he sinks back down.
    release_soul_drain_2: { length: 3400, keys: [
      [0, 'ease', aloft],
      ...Array.from({ length: 6 }, (_, i) => [[230 + i * 500, 'ease', clutch], [500 + i * 500, 'ease', i === 5 ? { ...aloft, Y: -5 } : aloft]]).flat(),
      [3400, 'ease', REST],
    ] },
    // CURSE WAVE, SECOND VERSION (0.7 s warning): he folds up over himself, sleeve drawn across, shaking...
    windup_curse_wave_2: { length: 700, keys: [
      [0, 'linear', REST],
      ...tremble(180, 700, hunchLow, 'head', 2, 8),
    ] },
    // ...WHIRLS round twice (front, back, front, back: his cape closes over him and opens again) and throws the robe open.
    release_curse_wave_2: { length: 1200, keys: [
      [0, 'hold', hunchLow],
      [70, 'hold', turned(-1)],
      [140, 'hold', { Y: -2, ...robe(1), ...face(0, 0, 0, BLAZE), ...left(-5, -3), ...staff(1, -1, 6, GLOW) }],
      [210, 'hold', turned(-3)],
      [280, 'linear', { ...whirlOpen, ...left(-6, -4), ...staff(2, -2, 10, GLOW) }],
      [350, 'ease', whirlOpen],
      [520, 'ease', { ...whirlOpen, Y: -5, ...robe(1) }],
      [700, 'ease', { ...whirlOpen, ...face(0, 0, -1, BLAZE) }],
      [1200, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

// ---- IGNATIUS, the Forge Heart -----------------------------------------------------------------------------------------
// A walking furnace: heavy, slow, everything he does is steam and iron. Parts (back to front): legL / legR (their tops
// are hidden behind his belly, so he can lift a foot or sink over them), body, fire (the furnace window), head (visor),
// armL / armR (forearm + burning fist on a PISTON hidden under the shoulder: the arm can push out up to 6 pixels),
// flameL / flameR (the fire on his chimneys), shoulderL / shoulderR (chimney + shoulder plate, a small share of the arm's move).
// Head pictures: 1 dark, 2 BLAZE, 3 dim. Fists: 1 white-hot, 2 gone out. HEAT: body and legs have pictures 1 seams glow,
// 2 seams burn bright (the scene sets them from his heat gauge, `heat.glow`), 3 cold iron (dead).
// FIRE LEVELS: a pose gives the window and the chimneys a level (0 burning, ROAR, LOW, NOFIRE); burn() turns the levels into
// pictures that flicker all the time.
function ignatius(art) {
  const B = art.body, pal = B.art.palette, W = B.w, H = B.h;
  const ox = B.x - W / 2, oy = B.y - H / 2;
  const g = grid(B.art.rows.map((r) => r.padEnd(W, '.')));
  const flip = (gg) => gg.map((r) => [...r].reverse());
  const isFire = (y, x) => y <= 3 && (x <= 11 || x >= 36);
  cut(g, isFire); // (the chimney fire is drawn below, taller)
  const headG = cut(g, (y, x) => y >= 4 && y <= 12 && x >= 15 && x <= 32);
  const shoulderG = cut(g, (y, x) => y <= 16 && x <= 11);
  // THE ARMPIT: the shoulder is a CLOSED round plate with its own outline (nothing of the chest turns with it)...
  ['...45555544.', '..4566665554', '.45665555554', '.45655555554', '456555555554', '456535555354', '455555555584', '.4888888884.'].forEach((t, k) => { shoulderG[9 + k].fill('.', 0, 12); paint(shoulderG, 9 + k, 0, t); });
  const armG = cut(g, (y, x) => y >= 17 && y <= 32 && x <= 10);
  cut(g, (y, x) => (y <= 12 && x >= 33) || (y <= 16 && x >= 37) || (y >= 17 && y <= 32 && x >= 37)); // his right side = the left one mirrored
  const legG = cut(g, (y, x) => y >= 32 && x <= 23);
  cut(g, (y, x) => y >= 32);
  // What was hidden: his neck and the top of his chest, the ends of the belly, the tops of the legs, the furnace's dark.
  paint(g, 10, 15, '488888888888888884'.slice(0, 18)); paint(g, 11, 12, '444888888888888888888444'); paint(g, 12, 11, '45555588888888888888555554'.slice(0, 26));
  // ...the chest has a straight side of its own under it, and one collar bar that runs in behind the plate.
  const sides = (y, x, t) => { paint(g, y, x, t); paint(g, y, W - x - t.length, [...t].reverse().join('')); };
  for (let y = 0; y <= 17; y++) for (let x = 0; x <= 11; x++) g[y][x] = g[y][W - 1 - x] = '.';
  sides(9, 7, '444444'); sides(10, 7, '55555544'); sides(11, 7, '55555555'); sides(12, 7, '88888888'); sides(13, 7, '444444');
  for (let y = 10; y <= 12; y++) sides(y, 7, '4'); // (the bar's end, seen when he falls apart)
  for (let y = 14; y <= 17; y++) sides(y, 12, '4');
  for (let y = 26; y <= 31; y++) paint(legG, y, 14, '4888884');
  const fireG = cut(g, (y, x) => y >= 19 && y <= 25 && x >= 17 && x <= 30);
  for (let y = 19; y <= 25; y++) for (let x = 17; x <= 30; x++) g[y][x] = fireG[y][x] === '7' ? '7' : 'a';
  // the piston: ribbed iron under the plate, seen when the fist is pushed out; a fist that is pulled UP slides into the
  // plate instead (its top rows are cut away, so nothing sticks out behind the shoulder: reach() below picks the picture)
  armG[17][10] = '4';
  const longG = copy(armG);
  paint(armG, 13, 3, '.4444.'); for (let y = 14; y <= 16; y++) paint(armG, y, 3, '488884');
  for (let y = 7; y <= 16; y++) paint(longG, y, 3, y % 2 ? '488884' : '456654');
  // swung out wide: a round arm top without the gold cuff, so no corner of it pokes out under the plate
  const wideG = copy(armG);
  ['...44444...', '..4555554..', '.456555554.', '.456555554.', '.456555554.', '.456555554.'].forEach((t, k) => { wideG[13 + k].fill('.', 0, 12); paint(wideG, 13 + k, 0, t); });
  const pulled = (n) => armG.map((row, y) => row.map((c) => (y < 14 + n ? '.' : y === 14 + n && c !== '.' ? '4' : c))); // (the cut edge gets an outline)
  const legRG = flip(legG), shoulderRG = flip(shoulderG);
  // ---- extra pictures
  const swap = (gg, map, where = () => true) => gg.map((r, y) => r.map((c, x) => (map[c] && where(y, x) ? map[c] : c)));
  const seams = (gg) => [swap(gg, { 8: '0' }), swap(gg, { 8: 'b', 7: '1', 3: '2' }), swap(gg, { 6: '5', 7: '8', 3: '8', 1: '8', b: '8', 0: '4' })];
  const visor = (map) => swap(headG, map, (y, x) => y >= 9 && y <= 12 && x >= 17 && x <= 30);
  const faces = [visor({ 2: 'a', 9: 'a', 3: 'a' }), visor({ 8: '1', 2: '9', 3: '2' }), visor({ 2: '7', 9: '3', 3: '0' })];
  const fists = (gg) => [swap(gg, { 3: '9', 1: '2', b: '3', 0: '1' }, (y) => y >= 28), swap(gg, { 3: '8', 1: '8', b: '5', 0: '4' }, (y) => y >= 28)];
  const PULL = [2, 4, 6, 8, 10], OUT = 3, SHORT = 5; // pictures: 0 / HOT / COLD, + OUT = piston showing (also white-hot), then per PULL step two: plain, white-hot
  const armPics = [...fists(armG), longG, fists(longG)[0], ...PULL.flatMap((n) => [pulled(n), fists(pulled(n))[0]]), wideG, fists(wideG)[0]], WIDE = SHORT + PULL.length * 2;
  const windows = [
    ['7aaaaaaaaaaaa7', 'aaaaaa1aaaaaaa', 'aaa1aa31a11aaa', 'a11311231321aa', '11322323222311', '13222992222231', 'b0bb0b0bb0bb0b'],
    ['7a1aa1a11a1aa7', '11311311311311', '13323233232331', '32222222222223', '22992299229922', '29999999999992', '1b11b1bb1b11b1'],
    ['71aa1aa1aa1aa7', '13a13113113a31', '33133233231333', '22322222222322', '92229922992229', '99999299299999', 'b11b1b11b1b11b'],
    ['7aaaaaaaaaaaa7', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaa0aaaaaa', 'aaa0aa0b0aa0aa', 'a00b00bb1b00b0', '0b00b0b00b0b00'],
    ['7aaaaaaaaaaaa7', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaa0aaaaaaaaa', 'aa0a0b0aa00aaa', '0b00b1b00bb00a', 'b00b00b0b00b0b'],
    ['7aaaaaaaaaaaa7', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaa8aaaa8aa8aa', '88a888a88a8888'],
  ].map((rows) => { const w = fireG.map((r) => r.map(() => '.')); rows.forEach((t, k) => paint(w, 19 + k, 17, t)); return w; });
  // chimney fire, 10 x 14: its foot is on the chimney's mouth (row 13 = the picked picture's row 3)
  const E = '..........', tall = (rows) => [...Array(14 - rows.length).fill(E), ...rows].map((r) => [...r]);
  const flames = [
    tall(['....0.....', '...010....', '..01210...', '..013210..']),
    tall(['.....0....', '....010...', '...01210..', '..012310..']),
    tall(['.....0....', '..0.010...', '....0110..', '.0.01210..', '..0112110.', '..0122210.', '.011232110', '.012332210', '.012392210', '.012932210', '.012993210', '.012993210', '..1299321.', '..1239321.']),
    tall(['...0......', '..010..0..', '..0110....', '..01210.0.', '.0112110..', '.0122210..', '0112321100', '.012233210', '.012293210', '.012239210', '.012399210', '.012399210', '..1239921.', '..1239321.']),
    tall(['....0.....', '...0b0....']), tall(['...0b0....']),
    tall(['....66....', '...6556...', '....56....', '..........', '...55.....', '..5665....', '...56.....']),
    tall(['...66.....', '....56....', '..........', '....66....', '...6556...', '....55....', '..........']),
  ];
  const ROAR = 1, LOW = 2, NOFIRE = 3;
  const WINDOW = [[0, 1], [2, 3], [4, 5], [6, 6]], CHIMNEY = [[0, 1], [2, 3], [4, 5], [6, 7]]; // level -> its two pictures
  const DARK = 1, BLAZE = 2, DIM = 3, HOT = 1, COLD = 2, IRON = 3;
  const JL = [5.5, 15], JR = [41.5, 15], REACH = 15, NECK = [23.5, 13];
  const at = ([x, y]) => [ox + x, oy + y];
  const parts = {
    legL: part(legG, pal, ox, oy, at([17, 45]), seams(legG)),
    legR: part(legRG, pal, ox, oy, at([30, 45]), seams(legRG)),
    body: part(g, pal, ox, oy, at([23.5, 31]), seams(g)),
    fire: part(fireG, pal, ox, oy, at([23.5, 31]), windows),
    head: part(headG, pal, ox, oy, at(NECK), faces),
    armL: part(armG, pal, ox, oy, at(JL), armPics),
    armR: part(flip(armG), pal, ox, oy, at(JR), armPics.map(flip)),
    flameL: part(flames[0], pal, ox + 2, oy - 10, at(JL), flames.slice(1)),
    flameR: part(flip(flames[0]), pal, ox + 36, oy - 10, at(JR), flames.slice(1).map(flip)),
    shoulderL: part(shoulderG, pal, ox, oy, at(JL)),
    shoulderR: part(shoulderRG, pal, ox, oy, at(JR)),
  };
  // IRON ARMOUR (`armor.parts`, in the order the pieces fall off): the furnace DOOR on his belly and two heavy shoulder
  // guards, in lighter steel than his body with brass rivets. Each rides on the part under it (finish() copies its moves).
  const steel = ['0x5e4c56', '0x8a7680', '0xa8949c', '0xc6b6bc', '0xb86a1e', '0xf07850', '0xf2b63c', '0x6c5862'];
  const DOOR = [
    '...0000000000000000...',
    '.00322222222222222300.',
    '0321111111111111111230',
    '0214111111111111114120',
    '0211755577555775551120',
    '0211566656656566651120',
    '0211777177717777171120',
    '0211555575557555771120',
    '0211665656665665651120',
    '0211777717777177771120',
    '0214111111111111114120',
    '0211111111111111111120',
    '.07111111111111111170.',
    '..000777777777777000..',
    '.....0000000000000....',
  ];
  const GUARD = [
    '....0..........',
    '...030...00....',
    '...0320.0320...',
    '..003220032200.',
    '.0322222222220.',
    '032221111112210',
    '032111111111120',
    '021141111114110',
    '021111111111170',
    '071111000111170',
    '.0777700007770.',
    '..0000....000..',
  ];
  const plate = (rows, x, y, pivot) => ({ x, y, w: rows[0].length, h: rows.length, art: { palette: steel, rows }, anchor: [pivot[0] - (x - rows[0].length / 2), pivot[1] - (y - rows.length / 2)] });
  parts.plateBody = plate(DOOR, 0, -23.5, at([23.5, 31]));
  parts.plateL = plate(GUARD, -19, -39, at(JL));
  parts.plateR = plate(GUARD.map((r) => [...r].reverse().join('')), 19, -39, at(JR));
  const RIDES = { plateBody: 'body', plateL: 'shoulderL', plateR: 'shoulderR' };
  const wear = (clip) => {
    for (const [name, on] of Object.entries(RIDES)) if (clip.tracks[on]) { const { frame, ...moves } = clip.tracks[on]; if (Object.keys(moves).length) clip.tracks[name] = structuredClone(moves); }
    return clip;
  };
  // ---- poses. A FIST goes to (dx, dy) from where it hangs (dx + = IN towards his belly, on both sides; dy + = pushed out
  // on the piston); the arm is laid from the shoulder to it and the plate follows a little.
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fist = (dx, dy, pic = 0) => {
    const v = [dx, REACH + dy], len = Math.hypot(...v), deg = (Math.atan2(-v[0], v[1]) * 180) / Math.PI;
    return { arm: [deg, dx - (REACH * v[0]) / len, dy + REACH - (REACH * v[1]) / len, pic], plate: [clamp(deg * 0.18, -9, 9), clamp(dx * 0.12, -1, 1), clamp(dy * 0.25, -2.5, 1)] };
  };
  const mir = ([a, x, y, pic = 0]) => [-a, -x, y, pic];
  // arms([dx, dy, picture] left, the same right, chimney level)
  const arms = (l = [0, 0], r = l, level = 0) => {
    const L = fist(...l), R = fist(...r);
    return { armL: L.arm, armR: mir(R.arm), shoulderL: L.plate, shoulderR: mir(R.plate), flameL: [...L.plate, level], flameR: [...mir(R.plate).slice(0, 3), level] };
  };
  const face = (a = 0, x = 0, y = 0, pic = 0) => ({ head: [a, x, y, pic] });
  const glow = (level) => ({ fire: [0, 0, 0, level] });
  const UPPER = ['body', 'fire', 'head', 'armL', 'armR', 'flameL', 'flameR', 'shoulderL', 'shoulderR'];
  // His weight sinks `n` pixels over his legs (minus = he heaves up); `x` = he shifts it to one side.
  const sit = (n, p, x = 0) => { const out = { ...p }; for (const k of UPPER) { const e = p[k] || [0, 0, 0, 0]; out[k] = [e[0], e[1] + x, e[2] + n, e[3] || 0]; } return out; };
  const foot = (l, r = 0) => ({ legL: [0, 0, -l], legR: [0, 0, -r] });

  const cocked = sit(2, { ...face(0, 0, 2, BLAZE), ...glow(ROAR), ...arms([1, -1], [-7, -13, HOT]) }); // Slag Hammer: the right fist hauled back, white-hot
  const loaded = sit(4, { ...face(0, 0, 2.5, BLAZE), ...glow(ROAR), ...arms([0, -7, HOT], [-1.5, 0]) }, -1); // ...2: the left piston pulled in
  const burst = sit(-2, { ...face(0, 0, -2.5, BLAZE), ...glow(ROAR), ...arms([-9, -4, HOT], [-9, -4, HOT], ROAR) }); // ERUPTION: flung open
  const geyser = sit(4, { ...face(0, 0, 3, BLAZE), ...glow(ROAR), ...arms([-3, 2.5, HOT], [-3, 2.5, HOT], ROAR) }); // ...2: braced on both fists, the chimneys blow
  const grab = sit(0, { ...face(0, 0, -2, BLAZE), ...glow(ROAR), ...arms([-9, -3], [-9, -3]) }); // INTO THE FURNACE: arms wide, the belly roaring
  const spent = sit(3, { ...face(3, 0, 2, DIM), ...glow(LOW), ...arms([0, 0.5], [0, 0.5], NOFIRE) }); // ...after it: smoke
  const dead = { legL: [0, 0, 0, IRON], legR: [0, 0, 0, IRON] };
  // death: the pieces on the floor. bodyAt: body + window sunk n and turned a; drop(): an arm / a plate by its offset.
  const wreck = (n, headPose, l, r) => ({ ...dead, body: [0, 0, n, IRON], fire: [0, 0, n, NOFIRE], head: headPose, ...l, ...r });
  const anims = {
    // One long loop: the bellows heave (he swells and sinks, the fire flickers all the time), a slow look to each side,
    // the right fist lifted and clenched white-hot while he looks at it, and a blow-off: he shudders and vents his chimneys.
    idle: { length: 11000, keys: [
      [0, 'ease', REST],
      [900, 'ease', sit(-1, { ...face(0, 0, -0.4), ...arms([-0.8, -0.6]) })],
      [1800, 'ease', sit(1, { ...face(0, 0, 0.5), ...arms([0.3, 0]) })],
      [2700, 'ease', sit(-1, { ...face(-2, -1.5, -0.4), ...arms([-0.8, -0.6]) })],
      [3600, 'ease', sit(1, { ...face(-2, -1.8, 0.4, BLAZE), ...arms([0.3, 0]) })],
      [4300, 'ease', sit(-1, { ...face(2, 1.5, -0.4), ...arms([-0.8, -0.6]) })],
      [5000, 'ease', REST],
      [5700, 'ease', sit(0.5, { ...face(3, 1, 0.8), ...arms([0, 0], [4, -5]) })],
      [6100, 'ease', sit(0.5, { ...face(4, 1.2, 1, BLAZE), ...glow(ROAR), ...arms([0, 0], [4.5, -5.5, HOT]) })],
      [6900, 'ease', sit(0, { ...face(4, 1.2, 1, BLAZE), ...glow(ROAR), ...arms([0, 0], [4, -5, HOT]) })],
      [7500, 'ease', REST],
      [8200, 'ease', sit(2.5, { ...face(0, 0, 1.5), ...arms([1.5, 0]) })],
      ...tremble(8400, 9000, sit(2.5, { ...face(0, 0, 1.5, DIM), ...glow(LOW), ...arms([1.5, 0], [1.5, 0], LOW) }), 'head', 2, 6),
      [9100, 'ease', sit(-2, { ...face(0, 0, -1.5, BLAZE), ...glow(ROAR), ...arms([-3, -1.5], [-3, -1.5], ROAR) })],
      [9700, 'ease', sit(-1, { ...face(0, 0, -0.8, BLAZE), ...glow(ROAR), ...arms([-2, -1], [-2, -1], ROAR) })],
      [10200, 'ease', sit(1, { ...face(0, 0, 0.5), ...arms([0, 0], [0, 0], NOFIRE) })],
      [11000, 'ease', REST],
    ] },
    // A stomping march: one foot is hauled up, his whole weight rolls onto the other and it crashes down.
    walk: { length: 960, keys: [
      [0, 'ease', sit(1.5, { ...foot(0, 0), ...face(0, 0, 0.6), ...arms([0, 0.5]) })],
      [240, 'linear', sit(-1, { ...foot(5, 0), ...face(2, 0, -0.4), ...arms([-1.5, 0], [1.5, -3]) }, 1.5)],
      [330, 'ease', sit(2, { ...foot(0, 0), ...face(0, 0, 1), ...arms([0, 0.8]) })],
      [480, 'ease', sit(1.5, { ...foot(0, 0), ...face(0, 0, 0.6), ...arms([0, 0.5]) })],
      [720, 'linear', sit(-1, { ...foot(0, 5), ...face(-2, 0, -0.4), ...arms([1.5, -3], [-1.5, 0]) }, -1.5)],
      [810, 'ease', sit(2, { ...foot(0, 0), ...face(0, 0, 1), ...arms([0, 0.8]) })],
      [960, 'ease', sit(1.5, { ...foot(0, 0), ...face(0, 0, 0.6), ...arms([0, 0.5]) })],
    ] },
    // The right fist is hauled back and pounded down in front of him (the hit).
    attack: { length: 720, hitAt: 240, keys: [
      [0, 'ease', REST],
      [130, 'linear', sit(-1, { ...face(0, 0, -1, BLAZE), ...arms([0.5, 0], [-4, -9]) }, 1)],
      [240, 'ease', sit(3, { ...face(0, 0, 1.5, BLAZE), ...glow(ROAR), ...arms([-1, -1], [3.5, 3.5, HOT]) })],
      [370, 'ease', sit(3, { ...face(0, 0, 1.2), ...glow(ROAR), ...arms([-1, -1], [3.5, 3]) })],
      [720, 'ease', REST],
    ] },
    // ...every other hit: the left piston is pulled in and SHOT out.
    attack_2: { length: 720, hitAt: 240, keys: [
      [0, 'ease', REST],
      [150, 'linear', sit(1, { ...face(0, 0, 0.8, BLAZE), ...arms([-1, -6, HOT], [-1, 0]) }, -1)],
      [240, 'ease', sit(0, { ...face(0, 0, -0.5, BLAZE), ...glow(ROAR), ...arms([1.5, 6, HOT], [-2, -2]) }, 1)],
      [330, 'ease', sit(0.5, { ...face(0, 0, 0), ...glow(ROAR), ...arms([1.5, 5.5, HOT], [-2, -2]) }, 1)],
      [480, 'ease', sit(0.5, { ...face(0, 0, 0.3), ...arms([0.5, 2], [-0.5, -0.5]) })],
      [720, 'ease', REST],
    ] },
    hurt: { length: 280, keys: [
      [0, 'ease', REST],
      [60, 'ease', { ...face(-5, 0, -1, DIM), ...arms([-1.5, -1]) }],
      [170, 'ease', { ...face(2, 0, 0.4, DIM), ...arms([0.3, 0]) }],
      [280, 'ease', REST],
    ] },
    // Stunned: the fire has sunk to embers, the chimneys smoke; he sags on his legs, the visor lolls, the fists swing.
    stunned: { length: 1500, keys: [
      [0, 'ease', sit(4, { ...face(-7, -0.5, 2, DARK), ...glow(LOW), ...arms([1.5, 0.5, COLD], [-1.5, 0.5, COLD], NOFIRE) })],
      [750, 'ease', sit(4, { ...face(7, 0.5, 2, DARK), ...glow(LOW), ...arms([-1.5, 0.5, COLD], [1.5, 0.5, COLD], NOFIRE) })],
      [1500, 'ease', sit(4, { ...face(-7, -0.5, 2, DARK), ...glow(LOW), ...arms([1.5, 0.5, COLD], [-1.5, 0.5, COLD], NOFIRE) })],
    ] },
    // DEATH: rocked by the blow; the furnace runs wild, he shakes, everything blazing; then it goes OUT, the iron turns cold
    // and he comes apart: the fists drop off their pistons, the hull crashes down over his legs, the visor falls and rolls.
    death: { length: 2800, keys: [
      [0, 'ease', REST],
      [120, 'ease', { ...face(-7, 0, -1.5, DIM), ...arms([-3, -2]) }],
      [400, 'ease', sit(3, { ...face(5, 0, 1.5, DARK), ...glow(LOW), ...arms([1, 0], [1, 0], NOFIRE) })],
      ...tremble(600, 1300, sit(-2, { ...face(0, 0, -2, BLAZE), ...glow(ROAR), ...arms([-6, -3, HOT], [-6, -3, HOT], ROAR) }), 'body', 1.5, 10),
      [1420, 'ease', sit(1, { ...dead, ...face(0, 0, 0.5, DARK), body: [0, 0, 0, IRON], ...glow(NOFIRE), ...arms([0, 0, COLD], [0, 0, COLD], NOFIRE) })],
      [1700, 'linear', sit(1, { ...dead, ...face(4, 0, 1, DARK), body: [0, 0, 0, IRON], ...glow(NOFIRE), ...arms([0, 0, COLD], [0, 0, COLD], NOFIRE) })],
      [1850, 'linear', wreck(4, [-6, 0, 7, DARK], { armL: [12, -2, 12, COLD], shoulderL: [-4, 0, 5], flameL: [-4, 0, 5, NOFIRE] }, { armR: [-12, 2, 12, COLD], shoulderR: [4, 0, 5], flameR: [4, 0, 5, NOFIRE] })],
      [1980, 'ease', wreck(13, [-16, -1, 19, DARK], { armL: [50, -4, 20, COLD], shoulderL: [-8, -1, 15], flameL: [-8, -1, 15, NOFIRE] }, { armR: [-50, 4, 20, COLD], shoulderR: [8, 1, 15], flameR: [8, 1, 15, NOFIRE] })],
      [2080, 'ease', wreck(11.5, [-30, -3, 31, DARK], { armL: [72, -3, 23.5, COLD], shoulderL: [-14, -2, 17], flameL: [-14, -2, 17, NOFIRE] }, { armR: [-72, 3, 23.5, COLD], shoulderR: [14, 2, 17], flameR: [14, 2, 17, NOFIRE] })],
      [2200, 'ease', wreck(13, [-34, -5, 28, DARK], { armL: [78, -3, 24.5, COLD], shoulderL: [-12, -2, 18], flameL: [-12, -2, 18, NOFIRE] }, { armR: [-78, 3, 24.5, COLD], shoulderR: [12, 2, 18], flameR: [12, 2, 18, NOFIRE] })],
      [2320, 'ease', wreck(13, [-26, -7, 31, DARK], { armL: [78, -3, 24.5, COLD], shoulderL: [-12, -2, 18], flameL: [-12, -2, 18, NOFIRE] }, { armR: [-78, 3, 24.5, COLD], shoulderR: [12, 2, 18], flameR: [12, 2, 18, NOFIRE] })],
      [2440, 'ease', wreck(13, [-22, -8, 31, DARK], { armL: [78, -3, 24.5, COLD], shoulderL: [-12, -2, 18], flameL: [-12, -2, 18, NOFIRE] }, { armR: [-78, 3, 24.5, COLD], shoulderR: [12, 2, 18], flameR: [12, 2, 18, NOFIRE] })],
      [2800, 'ease', wreck(13, [-22, -8, 31, DARK], { armL: [78, -3, 24.5, COLD], shoulderL: [-12, -2, 18], flameL: [-12, -2, 18, NOFIRE] }, { armR: [-78, 3, 24.5, COLD], shoulderR: [12, 2, 18], flameR: [12, 2, 18, NOFIRE] })],
    ] },
    // SLAG HAMMER (0.6 s warning): he hunches, the right fist hauled back beside his shoulder, white-hot and shaking...
    windup_slag_hammer: { length: 600, keys: [[0, 'ease', REST], ...tremble(240, 600, cocked, 'armR', 4, 6)] },
    // ...and hammers it down: the whole of him drops behind it, and he stays bent over the blow.
    release_slag_hammer: { length: 1000, keys: [
      [0, 'linear', cocked],
      [90, 'ease', sit(5, { ...face(0, 0, 2.5, BLAZE), ...glow(ROAR), ...arms([-3, -2], [4.5, 5, HOT], ROAR) })],
      [190, 'ease', sit(3.5, { ...face(0, 0, 1.5, BLAZE), ...glow(ROAR), ...arms([-2, -1.5], [4.5, 4, HOT], ROAR) })],
      [280, 'ease', sit(5, { ...face(0, 0, 2.2, BLAZE), ...glow(ROAR), ...arms([-2, -1], [4.5, 4.5, HOT]) })],
      [560, 'ease', sit(4, { ...face(0, 0, 1.5), ...arms([-1, 0], [4, 3.5]) })],
      [1000, 'ease', REST],
    ] },
    // SLAG HAMMER, second version: both the left piston and his weight are pulled in low, steam building...
    windup_slag_hammer_2: { length: 600, keys: [[0, 'ease', REST], ...tremble(260, 600, loaded, 'body', 1, 8)] },
    // ...and the fist is fired out three times, fast: left, right, left.
    release_slag_hammer_2: { length: 1050, keys: [
      [0, 'linear', loaded],
      [80, 'ease', sit(0, { ...face(0, 0, -0.5, BLAZE), ...glow(ROAR), ...arms([2, 6, HOT], [-1, -6, HOT], ROAR) }, 1.5)],
      [180, 'linear', sit(1, { ...face(0, 0, 0, BLAZE), ...glow(ROAR), ...arms([1.5, 4, HOT], [-1, -6, HOT]) }, 1)],
      [260, 'ease', sit(1, { ...face(0, 0, 0, BLAZE), ...glow(ROAR), ...arms([-1, -6, HOT], [2, 6, HOT], ROAR) }, -1.5)],
      [360, 'linear', sit(2, { ...face(0, 0, 0.5, BLAZE), ...glow(ROAR), ...arms([-1, -6, HOT], [1.5, 4, HOT]) }, -1)],
      [440, 'ease', sit(3, { ...face(0, 0, 1.5, BLAZE), ...glow(ROAR), ...arms([3, 6, HOT], [-2, -2], ROAR) }, 1.5)],
      [650, 'ease', sit(2.5, { ...face(0, 0, 1), ...arms([2.5, 4.5], [-1, -1]) }, 1)],
      [1050, 'ease', REST],
    ] },
    // STOKE (an UPGRADE: his heat gauge is full): a foot comes up and STAMPS, the fire roars up through him.
    release_stoke: { length: 900, keys: [
      [0, 'ease', REST],
      [130, 'linear', sit(-2, { ...foot(8, 0), ...face(3, 0, -1, BLAZE), ...arms([-3, -3], [-2, -1]) }, 2)],
      [210, 'ease', sit(4, { ...foot(0, 0), ...face(0, 0, 2, BLAZE), ...glow(ROAR), ...arms([-1, 2, HOT], [-1, 2, HOT], ROAR) })],
      [330, 'ease', sit(2, { ...face(0, 0, 0.8, BLAZE), ...glow(ROAR), ...arms([-1.5, 0.5, HOT], [-1.5, 0.5, HOT], ROAR) })],
      [430, 'ease', sit(3.5, { ...face(0, 0, 1.6), ...glow(ROAR), ...arms([-1, 1.5], [-1, 1.5]) })],
      [900, 'ease', REST],
    ] },
    // STOKE, second version: he squats and heats himself through: the furnace blazes, both fists held out wide over the floor.
    release_stoke_2: { length: 1150, keys: [
      [0, 'ease', REST],
      [140, 'ease', sit(5, { ...face(0, 0, -1.5, BLAZE), ...glow(ROAR), ...arms([-6, 0, HOT]) })],
      ...tremble(200, 700, sit(5, { ...face(0, 0, -2, BLAZE), ...glow(ROAR), ...arms([-7, -0.5, HOT]) }), 'body', 1, 8),
      [860, 'ease', sit(2, { ...face(0, 0, 0.5), ...glow(LOW), ...arms([-2, 0], [-2, 0], LOW) })],
      [1150, 'ease', REST],
    ] },
    // INTO THE FURNACE (0.9 s warning): the furnace roars wide open, both arms spread and shaking, reaching for a hero...
    windup_furnace: { length: 900, keys: [
      [0, 'ease', REST],
      [260, 'ease', sit(1, { ...face(0, 0, -1, BLAZE), ...glow(ROAR), ...arms([-6, -2], [-6, -2]) })],
      ...tremble(420, 900, grab, 'body', 1, 8),
    ] },
    // ...both fists clap shut in front of the belly: got him. He gulps, and the belly heaves round what is inside.
    release_furnace: { length: 1200, keys: [
      [0, 'linear', grab],
      [110, 'ease', sit(4, { ...face(0, 0, 3, BLAZE), ...glow(ROAR), ...arms([6, -1, HOT], [6, -1, HOT]) })],
      [420, 'ease', sit(3, { ...face(0, 0, 2.4, BLAZE), ...glow(ROAR), ...arms([5.5, -1.5], [5.5, -1.5]) })],
      [600, 'ease', sit(-1.5, { ...face(0, 0, -1.5), ...glow(ROAR), ...arms([1, 0]) })],
      [780, 'ease', sit(2, { ...face(0, 0, 1, BLAZE), ...glow(ROAR), ...arms([0.5, 0.5]) })],
      [1200, 'ease', REST],
    ] },
    // SLAG BOMBS: he hunches and coughs a white-hot lump out of his chimneys.
    release_slag_bombs: { length: 800, keys: [
      [0, 'ease', REST],
      [180, 'ease', sit(4, { ...face(0, 0, 2.5, DIM), ...glow(LOW), ...arms([2, 0], [2, 0], LOW) })],
      [280, 'ease', sit(-2, { ...face(0, 0, -2, BLAZE), ...glow(ROAR), ...arms([-3, -1], [-3, -1], ROAR) })],
      [460, 'ease', sit(-1, { ...face(0, 0, -1, BLAZE), ...glow(ROAR), ...arms([-2, -0.5], [-2, -0.5], ROAR) })],
      [800, 'ease', REST],
    ] },
    // ERUPTION (he turns fiery, then blue; it goes off at once): he bursts open, arms flung wide, columns of fire out of both
    // chimneys; it shakes him, then he sags, burnt out and smoking.
    release_eruption: { length: 1900, keys: [
      [0, 'linear', sit(3, { ...face(0, 0, 2, BLAZE), ...glow(ROAR), ...arms([3, -1, HOT], [3, -1, HOT], ROAR) })],
      [90, 'ease', burst],
      ...tremble(140, 900, burst, 'head', 3, 10),
      [1100, 'ease', spent],
      [1500, 'ease', sit(2, { ...face(-2, 0, 1.5, DIM), ...glow(LOW), ...arms([0, 0.3], [0, 0.3], NOFIRE) })],
      [1900, 'ease', REST],
    ] },
    // ERUPTION, second version: he drops onto both fists, braced like a cannon, and the chimneys blow in three blasts.
    release_eruption_2: { length: 1900, keys: [
      [0, 'linear', sit(-2, { ...face(0, 0, -1, BLAZE), ...glow(ROAR), ...arms([-3, -5, HOT], [-3, -5, HOT], ROAR) })],
      [90, 'linear', geyser],
      ...[0, 1, 2].flatMap((i) => [
        [170 + i * 260, 'ease', sit(5.5, geyser)],
        [230 + i * 260, 'ease', sit(0.5, { ...face(0, 0, 3, BLAZE), ...glow(ROAR), ...arms([-3, 5, HOT], [-3, 5, HOT], ROAR) })],
        [360 + i * 260, 'linear', geyser],
      ]),
      [1150, 'ease', spent],
      [1500, 'ease', sit(2, { ...face(2, 0, 1.5, DIM), ...glow(LOW), ...arms([0, 0.3], [0, 0.3], NOFIRE) })],
      [1900, 'ease', REST],
    ] },
  };
  // The fire never stands still: each clip's window and chimney LEVELS become two pictures that swap about every 110 ms.
  const burn = (clip, id) => {
    if (id === 'hurt') return clip; // (added on top of whatever burns at that moment)
    const n = Math.max(2, Math.round(clip.length / 220)) * 2, step = clip.length / n;
    for (const [names, pics] of [[['fire'], WINDOW], [['flameL', 'flameR'], CHIMNEY]]) for (const name of names) {
      const levels = ((clip.tracks[name] = clip.tracks[name] || {}).frame || [{ t: 0, v: 0 }]);
      const times = [...new Set([...levels.map((k) => k.t), ...Array.from({ length: n + 1 }, (_, i) => Math.round(i * step))])].sort((a, b) => a - b);
      const keys = times.map((t) => ({ t, v: pics[levels.filter((k) => k.t <= t).pop().v][Math.floor(t / step + 0.01) % 2], ease: 'hold' }));
      keys[keys.length - 1].v = keys[0].v === pics[levels[levels.length - 1].v][0] ? keys[0].v : keys[keys.length - 1].v; // (loops close)
      clip.tracks[name].frame = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v);
    }
    return clip;
  };
  // The arm's picture follows how far the fist really is from the shoulder at every moment (not only at the keys).
  const reach = (clip, id) => {
    if (id === 'hurt') return clip;
    for (const side of ['L', 'R']) {
      const T = clip.tracks['arm' + side]; if (!T) continue;
      const keys = [];
      for (let t = 0; t <= clip.length; t = t === clip.length ? t + 1 : Math.min(clip.length, t + 20)) {
        const ps = samplePose(clip, t), q = ps['arm' + side], sh = ps['shoulder' + side] || { x: 0, y: 0 }, rad = (q.angle * Math.PI) / 180;
        const out = Math.hypot(q.x - sh.x - Math.sin(rad) * REACH, q.y - sh.y + Math.cos(rad) * REACH) - REACH;
        const wide = Math.abs(q.angle - (sh.angle || 0)) > 13; // (swung wide: the gold cuff would poke out under the plate, round top instead)
        const heat = q.frame || 0, step = PULL.filter((n) => n - 1 <= -out).length;
        keys.push({ t, v: heat === COLD ? COLD : out > 1 ? heat + OUT : wide && step < 3 ? WIDE + heat : step ? SHORT + (step - 1) * 2 + heat : heat, ease: 'hold' });
      }
      T.frame = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v);
    }
    return clip;
  };
  return { parts, anims, finish: (clip, id) => wear(reach(burn(clip, id), id)), height: 46 };
}

// ---- SELA, the Mirror Witch ------------------------------------------------------------------------------------------
// A witch of glass who floats: her face is a MIRROR, seven spikes of glass stand round her head like a halo and four shards
// hang in the air beside her. Parts (back to front): spike1..7, shardL / shardR (+ chipL / chipR, the small ones), skirt,
// torso, armL / armR (a closed bell sleeve + claws, its top hidden under her hair), lockL / lockR (hair), head (crown, hair,
// mirror), frontL / frontR (the big shards again, empty pictures: they show while a shard passes IN FRONT of her).
// Body, arms and head move by poses; everything that FLOATS moves by a function of time (`floats`, one per clip), because
// circles and lagging bobs are not straight lines between keys: finish() samples them into tracks.
// Head pictures: 1 / 2 a gleam runs over the mirror, 3 BLAZE (dark mirror, burning eyes), 4 GREY, 5 CRACK (also her normal
// face below half health: `wornPictures`), 6 BROKEN. Arms: 1 claws spread, 2 claws alight. GLASS = the frozen moment before
// she bursts.
function sela(art) {
  const B = art.body, pal = B.art.palette, W = B.w, H = B.h, ox = B.x - W / 2, oy = B.y - H / 2;
  const g = grid(B.art.rows.map((r) => r.padEnd(W, '.')));
  const m = (x) => W - 1 - x, at = ([x, y]) => [ox + x, oy + y];
  const both = (inside) => [cut(g, inside), cut(g, (y, x) => inside(y, m(x)))];
  const cell = (y, x, set) => set.includes(g[y][x]);
  const empty = g.map((r) => r.map(() => '.'));
  // ---- cutting
  const [chipL, chipR] = both((y, x) => y >= 36 && x <= 10);
  const [shardL, shardR] = both((y, x) => y >= 16 && y <= 33 && x <= 9);
  const spike4 = cut(g, (y, x) => y <= 6 && x >= 28 && x <= 33);
  const [spike3, spike5] = both((y, x) => y <= 8 && x >= 22 && x <= 27);
  const [spike2, spike6] = both((y, x) => (y >= 6 && y <= 10 && x >= 16 && x <= 24) || (y === 11 && x <= 22));
  const [spike1, spike7] = both((y, x) => (y >= 12 && y <= 14 && x <= 20) || (y >= 15 && y <= 16 && x <= 21));
  const [armL, armR] = both((y, x) => (y === 25 && x <= 17) || (y === 26 && x <= 19) || (y >= 27 && y <= 39 && x <= (y >= 39 ? 17 : y >= 35 ? 18 : 20)));
  const isLock = (side) => (y, x) => y >= 21 && y <= 33 && side(x) >= 18 && side(x) <= 24 && cell(y, x, '0123');
  const lockL = cut(g, isLock((x) => x)), lockR = cut(g, isLock(m));
  const headG = cut(g, (y, x) => y >= 7 && y <= 24 && !cell(y, x, '78') && !(y === 24 && cell(y, x, '5')));
  const skirtG = cut(g, (y) => y >= 34);
  // ---- what was hidden (each on both sides)
  const duo = (a, b, y, x, t) => { paint(a, y, x, t); paint(b, y, W - x - t.length, [...t].reverse().join('')); };
  duo(headG, headG, 10, 24, '0'); duo(headG, headG, 15, 21, '0'); duo(headG, headG, 16, 21, '0');
  duo(armL, armR, 24, 18, '99'); duo(armL, armR, 25, 18, '59'); // the sleeve's closed top
  for (let y = 17; y <= 20; y++) duo(lockL, lockR, y, 21, '221');
  duo(lockL, lockR, 26, 19, '0'); duo(lockL, lockR, 27, 20, '0'); duo(lockL, lockR, 28, 20, '0'); // the hair's own outline over the sleeve
  for (let y = 19; y <= 22; y++) paint(g, y, 27, '99999999');
  for (let y = 23; y <= 24; y++) for (let x = 22; x <= m(22); x++) if (g[y][x] === '.') g[y][x] = y === 23 || x < 24 || x > m(24) ? '9' : '5';
  for (let y = 29; y <= 33; y++) g[y].forEach((c, x) => { if (c !== '.') skirtG[y][x] = c; }); // (the skirt goes on under the waist)
  // ---- pictures
  const swap = (gg, map, where = () => true) => gg.map((r, y) => r.map((c, x) => (map[c] && where(y, x) ? map[c] : c)));
  const HALF = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 6, 6, 6, 6, 5, 5, 4, 2]; // half the mirror's width per row
  const inMirror = (y, x) => HALF[y] && x > 30.5 - HALF[y] && x < 30.5 + HALF[y];
  const gleam = (from) => headG.map((r, y) => r.map((c, x) => (inMirror(y, x) && c !== '6' && x + y >= from && x + y <= from + 3 ? '2' : inMirror(y, x) && c === '2' ? '4' : c)));
  const clear = swap(headG, { 6: '4', 2: '4' }, inMirror);
  // (user: 'her eyes look like they have an iris': solid slits of light, nothing dark in or round them)
  const blaze = swap(clear, { 4: '9', 5: '9' }, inMirror);
  ['44        44', '4222    2224', ' 4222  2224 ', '   44  44   '].forEach((t, k) => paint(blaze, 16 + k, 25, t));
  const CRACKS = [[15, 32], [16, 32], [17, 31], [18, 31], [19, 30], [20, 30], [21, 29], [22, 29], [18, 33], [18, 34], [19, 35], [19, 28], [20, 27], [20, 26], [16, 30], [15, 29]];
  const crack = (gg, c = '0') => { const out = copy(gg); for (const [y, x] of CRACKS) out[y][x] = c; return out; };
  const grey = swap(headG, { 4: '1', 5: '3', 2: '1', 6: '0' }, inMirror);
  const broken = crack(grey);
  ['   66 6     ', '  666666 6  ', ' 6666666666 ', '  666666666 ', ' 66666666   ', '   6666666  ', '    66 66   '].forEach((t, k) => paint(broken, 15 + k, 25, t));
  const GL = { 5: '4', 9: '3', 4: '2', 8: '2', 7: '3', 6: '3', 0: '3' };
  // glass = everything turns to pale glass with dark cracks through it
  const glass = (gg) => swap(gg, GL).map((r, y) => r.map((c, x) => (c !== '.' && ((x * 2 + y * 3) % 23 === 0 || (x * 3 - y * 2 + 200) % 29 === 0) ? '9' : c)));
  const bits = (gg) => glass(gg).map((r, y) => r.map((c, x) => ((Math.floor((x + y) / 3) + Math.floor((x - y + 90) / 4)) % 3 === 0 ? '.' : c)));
  const pile = copy(empty);
  ['..............3......................3.........', '......3......323..........3.........323...3....', '.....323....32143...3....323...3...32143.323...', '..3.32143..3214443.323..32143.323.3214443243.3.', '.3233214433214444323243321444321433214444432323',
    '.3214321444321444432144432144443214443214443213'].forEach((t, k) => paint(pile, 44 + k, 7, t));
  const hem = (d) => skirtG.map((r, y) => (y < 44 ? r : r.map((c, x) => r[x - d] || '.')));
  const claws = (gg) => { const out = copy(gg); for (let y = 35; y <= 41; y++) { const t = ['0121210', '0102010', '0102010', '0202020', '010.010', '020.020', '.0...0.'][y - 35]; paint(out, y, gg === armL ? 12 : W - 19, t); } return out; }; // longer, straight (they stay clean when they turn)
  const alight = (gg) => swap(claws(gg), { 1: '4' }, (y) => y >= 35);
  // a shard turns on its upright axis: 0 as picked, 1 narrow, 2 edge-on, 3 alight, 4 gone
  const turned = (gg, k) => { const out = copy(empty); gg.forEach((r, y) => { const xs = r.map((c, x) => (c === '.' ? -1 : x)).filter((x) => x >= 0); if (!xs.length) return; const mid = 4.5 + (xs[0] > 30 ? 52 : 0), half = Math.max(0.5, ((xs[xs.length - 1] - xs[0]) / 2) * k);
    for (let x = Math.ceil(mid - half); x <= Math.floor(mid + half); x++) { const edge = x - 1 < mid - half || x + 1 > mid + half; out[y][x] = edge && half >= 1.5 ? '0' : k < 0.4 ? '2' : x < mid ? '2' : '1'; } }); return out; };
  const lit = (gg) => swap(gg, { 0: '4', 3: '4', 1: '2' });
  const shardPics = (gg) => [turned(gg, 0.6), turned(gg, 0.25), lit(gg), empty];
  const GLINT1 = 1, GLINT2 = 2, BLAZE = 3, GREY = 4, CRACK = 5, BROKEN = 6;
  const SPREAD = 1, ALIGHT = 2, GLASSARM = 3, NARROW = 1, EDGE = 2, LIT = 3, GONE = 4;
  const HEML = 1, HEMR = 2, GLASS = 3, BITS = 4, PILE = 5;
  const mid = (gg) => { let n = 0, sx = 0, sy = 0; gg.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') { n++; sx += x + 0.5; sy += y + 0.5; } })); return [sx / n, sy / n]; };
  const spikes = [spike1, spike2, spike3, spike4, spike5, spike6, spike7], SPIKES = spikes.map((_, i) => 'spike' + (i + 1));
  const HUB = [31, 18], NECK = [31, 23], JL = [18.5, 26], JR = [W - 18.5, 26], WAIST = [31, 32];
  const float = (gg, extra) => part(gg, pal, ox, oy, at(mid(gg)), extra);
  const parts = {};
  spikes.forEach((s, i) => { parts[SPIKES[i]] = float(s, [lit(s)]); });
  Object.assign(parts, {
    shardL: float(shardL, shardPics(shardL)), shardR: float(shardR, shardPics(shardR)), chipL: float(chipL, [lit(chipL)]), chipR: float(chipR, [lit(chipR)]),
    skirt: part(skirtG, pal, ox, oy, at(WAIST), [hem(-1), hem(1), glass(skirtG), bits(skirtG), pile]),
    torso: part(g, pal, ox, oy, at(WAIST), [glass(g), bits(g), empty]),
    armL: part(armL, pal, ox, oy, at(JL), [claws(armL), alight(armL), glass(armL)]), armR: part(armR, pal, ox, oy, at(JR), [claws(armR), alight(armR), glass(armR)]),
    lockL: part(lockL, pal, ox, oy, at([22, 20]), [glass(lockL), empty]), lockR: part(lockR, pal, ox, oy, at([W - 22, 20]), [glass(lockR), empty]),
    head: part(headG, pal, ox, oy, at(NECK), [gleam(38), gleam(48), blaze, grey, crack(headG), broken]),
    frontL: part(empty, pal, ox, oy, at(mid(shardL)), [shardL, lit(shardL)]), frontR: part(empty, pal, ox, oy, at(mid(shardR)), [shardR, lit(shardR)]),
  });
  // ---- poses: she([y], { face: [turn, x, y, picture], l / r: [arm lifted OUT by degrees, x (+ = out), y, picture], skirt: [turn, x, y, picture] })
  const she = (Y = 0, { face = [], l = [], r = l, skirt = [], hair = 0, torso = 0 } = {}) => {
    const [a = 0, x = 0, y = 0, pic = 0] = face, [la = 0, lx = 0, ly = 0, lp = 0] = l, [ra = 0, rx = 0, ry = 0, rp = 0] = r;
    return { Y, head: [a, x, y, pic], lockL: [a * 0.4 + hair, x * 0.8, y * 0.8], lockR: [a * 0.4 - hair, x * 0.8, y * 0.8],
      armL: [la, -lx, ly, lp], armR: [-ra, rx, ry, rp], skirt: [skirt[0] || 0, skirt[1] || 0, skirt[2] || 0, skirt[3] || 0], torso: [torso, 0, 0] };
  };
  // ---- floats: f(t ms) -> { out, spin, wave(i), lit, L / R: [x (+ = out), y, turn, picture], c: [x, y], ring: turns of the big shards round her }
  const clamp = (v) => Math.max(0, Math.min(1, v)), S = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
  const hill = (t, a, b, c, d) => S(t, a, b) * (1 - S(t, c, d)); // 0 -> 1 (a to b), stays, -> 0 (c to d)
  const TAU = Math.PI * 2, sin = (t, len, shift = 0) => Math.sin((t / len + shift) * TAU);
  const flip = (t, a, n = 1, ms = 420) => { const p = (t - a) / ms; if (p < 0 || p >= n) return 0; return [0, NARROW, EDGE, NARROW][Math.floor((p % 1) * 4)]; }; // n spins from time a
  const IDLE = 12000;
  const hum = (t, len, k = 1) => ({ wave: (i) => k * 0.7 * (sin(t, len, i / 7) - sin(0, len, i / 7)), L: [0, 1.4 * k * sin(t, len), 0], R: [0, -1.4 * k * sin(t, len), 0], c: [0, 1.2 * k * sin(t, len / 2)] });
  const floats = {
    idle: (t) => ({ ...hum(t, 3000), out: hill(t, 8600, 9100, 9500, 10200) * 3, spin: 0, lit: t > 8900 && t < 9600,
      L: [0, 1.4 * sin(t, 3000), 3 * sin(t, 6000), flip(t, 2200, 2) || flip(t, 9000, 1)], R: [0, -1.4 * sin(t, 3000), -3 * sin(t, 6000), flip(t, 6600, 2) || flip(t, 9000, 1)] }),
    walk: (t) => ({ spin: 3 * sin(t, 1200), wave: (i) => 0.6 * (sin(t, 1200, i / 7) - sin(0, 1200, i / 7)), L: [0, 2 * sin(t, 1200), 0], R: [0, -2 * sin(t, 1200), 0], c: [0, 2 * sin(t, 600)] }),
    // the left shard stabs forward, alight, and swings back
    attack: (t) => { const k = 1 - S(t, 160, 520); return { out: 1.5 * k, L: [-5 * k, 13 * k, -14 * k, k > 0.35 ? LIT : 0], R: [1 * k, -2 * k, 0], c: [k, -k] }; },
    // ...the halo snaps open and the right shard goes
    attack_2: (t) => { const k = 1 - S(t, 180, 560); return { out: 4.5 * k, lit: k > 0.45, R: [-5 * k, 13 * k, -14 * k, k > 0.35 ? LIT : 0], L: [k, -2 * k, 0], c: [2 * k, -k] }; },
    // her glass hangs loose: the halo sags out of its ring, the shards hang low and turn slowly
    stunned: (t) => ({ spin: 5 * sin(t, 1600), fall: 0.16, wave: (i) => 0.8 * sin(t, 1600, i * 0.37), L: [-1, 8 + sin(t, 1600), 12 * sin(t, 1600), NARROW], R: [-1, 8 - sin(t, 1600), -12 * sin(t, 1600), NARROW], c: [0, 5] }),
    windup_shatter: (t) => { const k = S(t, 0, 380), q = t > 380 ? (Math.floor(t / 50) % 2 ? 0.7 : -0.7) : 0; return { out: -2.5 * k, lit: t > 380, spin: q * 3, L: [-5 * k + q, -5 * k, 0, t > 380 ? LIT : 0], R: [-5 * k - q, -5 * k, 0, t > 380 ? LIT : 0], c: [-3 * k + q, -4 * k] }; },
    release_shatter: (t) => { const k = t < 90 ? -0.4 + (t / 90) * 1.4 : 1 - S(t, 330, 1000); return { out: k * (k < 0 ? 6 : 9), lit: t < 420, L: [9 * k, k < 0 ? 12 * k : -4 * k, 25 * k, t < 300 ? LIT : flip(t, 420, 1)], R: [9 * k, k < 0 ? 12 * k : -4 * k, 25 * k, t < 300 ? LIT : flip(t, 420, 1)], c: [6 * k, 3 * k] }; },
    // second version: everything is drawn in to her clasped hands...
    windup_shatter_2: (t) => { const k = S(t, 0, 420), q = t > 420 ? (Math.floor(t / 50) % 2 ? 0.6 : -0.6) : 0; return { out: -3 * k, spin: -25 * k + q * 2, lit: t > 600, L: [-9 * k + q, 7 * k, -20 * k, t > 600 ? LIT : 0], R: [-9 * k - q, 7 * k, -20 * k, t > 600 ? LIT : 0], c: [-7 * k, -3 * k] }; },
    // ...and let go: the halo whips round once like a wheel
    release_shatter_2: (t) => { const k = t < 80 ? -1 + t / 40 : 1 - S(t, 500, 1150); return { out: k < 0 ? 3 * k : 6 * k, spin: -25 + 385 * S(t, 0, 900), lit: t < 700, L: [9 * k, k < 0 ? -7 * k : -3 * k, 20 * k, t < 350 ? LIT : flip(t, 400, 1)], R: [9 * k, k < 0 ? -7 * k : -3 * k, 20 * k, t < 350 ? LIT : flip(t, 400, 1)], c: [7 * k, 3 * k] }; },
    // GLASS PRISON: both big shards rise over her...
    windup_glass_prison: (t) => { const k = S(t, 0, 280), q = t > 280 ? (Math.floor(t / 50) % 2 ? 0.6 : -0.6) : 0; return { out: 1.5 * k, L: [q, -10 * k, 0, t > 280 ? LIT : flip(t, 0, 1, 280)], R: [-q, -10 * k, 0, t > 280 ? LIT : flip(t, 0, 1, 280)], c: [k, -4 * k] }; },
    // ...and slam shut in front of her like the two halves of a cage
    release_glass_prison: (t) => { const k = S(t, 0, 130) * (1 - S(t, 480, 900)), u = 1 - S(t, 0, 130); const s = () => [-21.5 * k, -10 * u + 15 * k, 0, t < 480 ? LIT : flip(t, 540, 1, 300), k > 0.25]; return { out: 1.5 * u - 2 * k, lit: t > 110 && t < 380, L: s(), R: s(), c: [-2 * k, 2 * k - 4 * u] }; },
    windup_glass_prison_2: (t) => { const k = S(t, 0, 300), q = t > 300 ? (Math.floor(t / 50) % 2 ? 0.6 : -0.6) : 0; return { out: 3 * k + q, spin: 14 * k, lit: t > 300, L: [2 * k, 4 * k, 0, flip(t, 0, 2, 300)], R: [-3 * k + q, -14 * k, 20 * k, t > 300 ? LIT : 0], c: [k, 0] }; },
    release_glass_prison_2: (t) => { const k = S(t, 0, 120) * (1 - S(t, 420, 860)), u = 1 - S(t, 0, 120); return { out: 3 * u - 2.5 * k, spin: 14 * u - 14 * k, lit: t < 380, L: [2 * u, 4 * u, 0, flip(t, 200, 1)], R: [-3 * u - 14 * k, -14 * u + 20 * k, 20 * u - 20 * k, t < 420 ? LIT : 0, k > 0.25], c: [u, 0] }; },
    // MIRROR WARD: the big shards circle her once, passing in front and behind
    release_mirror_ward: (t) => ({ ring: S(t, 40, 1000), out: 2 * hill(t, 0, 200, 800, 1150), lit: t > 120 && t < 420, L: [0, 0, 0], R: [0, 0, 0], c: [2 * hill(t, 0, 200, 800, 1150), -3 * hill(t, 0, 300, 700, 1150)] }),
    // second version: the halo spins a full turn behind her, the shards spin where they hang
    release_mirror_ward_2: (t) => ({ spin: 360 * S(t, 0, 1000), out: 3 * hill(t, 0, 250, 800, 1150), lit: t > 250 && t < 750, L: [2 * hill(t, 0, 200, 800, 1150), 0, 0, flip(t, 60, 4, 260)], R: [2 * hill(t, 0, 200, 800, 1150), 0, 0, flip(t, 60, 4, 260)], c: [2 * hill(t, 0, 250, 800, 1150), 0] }),
    // MIRROR IMAGES: her glass flies out, spins fast and flashes as the glass heroes step out of it
    release_mirror: (t) => { const k = hill(t, 100, 380, 1000, 1600); return { out: 6 * k, spin: 360 * S(t, 250, 1500), lit: t > 380 && t < 900, L: [5 * k, -4 * k, 0, flip(t, 150, 5, 220)], R: [5 * k, -4 * k, 0, flip(t, 150, 5, 220)], c: [5 * k, 4 * k] }; },
    // DEATH: the halo shakes loose, hangs dead still, then everything drops and breaks on the floor
    death: (t) => { const q = t > 350 && t < 950 ? (Math.floor(t / 60) % 2 ? 1 : -1) : 0, up = S(t, 350, 950), d = clamp((t - 1600) / 420); const hop = t > 2020 ? Math.max(0, 2 * Math.sin(((t - 2020) / 260) * Math.PI)) * (t < 2280 ? 1 : 0) : 0;
      return { out: 3 * up + (t > 1560 ? 4 * S(t, 1560, 1660) : 0), spin: q * 4, lit: t > 950 && t < 1640, drop: d * d, hop, L: [2 * up + q, -2 * up, 0, t > 950 && t < 1640 ? LIT : 0], R: [2 * up - q, -2 * up, 0, t > 950 && t < 1640 ? LIT : 0], c: [up, 0] }; },
  };
  const CENTER = [31, 24], pivots = Object.fromEntries([...SPIKES.map((n, i) => [n, mid(spikes[i])]), ['shardL', mid(shardL)], ['shardR', mid(shardR)], ['chipL', mid(chipL)], ['chipR', mid(chipR)]]);
  const finish = (clip, id) => {
    const f = floats[id];
    if (!f) return clip;
    const step = id === 'idle' ? 105 : 40, tr = {};
    const put = (name, t, x, y, angle, frame) => { const T = (tr[name] = tr[name] || { x: [], y: [], angle: [], frame: [] }); T.x.push({ t, v: round(x), ease: 'linear' }); T.y.push({ t, v: round(y), ease: 'linear' }); T.angle.push({ t, v: round(angle), ease: 'linear' }); T.frame.push({ t, v: frame, ease: 'hold' }); };
    for (let t = 0; ; t = Math.min(clip.length, t + step)) {
      const o = { out: 0, spin: 0, wave: () => 0, L: [0, 0, 0], R: [0, 0, 0], c: [0, 0], ring: 0, drop: 0, hop: 0, fall: 0, ...f(t) };
      const Y = (samplePose(clip, t).torso || { y: 0 }).y * 0.6; // (her glass follows her a little)
      SPIKES.forEach((n, i) => {
        const [px, py] = pivots[n], dx = px - HUB[0], dy = py - HUB[1], len = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + (o.spin * Math.PI) / 180, r = len + o.out + o.wave(i);
        let x = Math.cos(a) * r - dx, y = Math.sin(a) * r - dy + Y, turn = o.spin;
        if (o.fall) { x += (i - 3) * 1.6; y += Math.abs(i - 3) * 9 * o.fall + 2; turn += (i - 3) * 22 * o.fall; }
        if (o.drop) { const k = o.drop; x += (i - 3) * 3.4 * k; y += (47.5 - py - y) * k - o.hop * (1 + (i % 3) * 0.6); turn += [70, -50, 95, 80, -95, 60, -70][i] * k; }
        put(n, t, x, y, turn, o.lit ? 1 : 0);
      });
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const n = 'shard' + side, [px, py] = pivots[n];
        let [x, y, turn, pic = 0, front = false] = o[side];
        x *= s; turn *= s; y += Y;
        if (o.ring && o.ring < 1) { // round her: a flat circle seen from above
          const a = (s < 0 ? Math.PI : 0) + o.ring * TAU, R = Math.abs(px - CENTER[0]);
          x = CENTER[0] + Math.cos(a) * R - px; y += Math.sin(a) * 9; front = Math.sin(a) > 0.02; pic = Math.abs(Math.cos(a)) < 0.6 ? LIT : 0;
        }
        if (o.drop) { x += s * 1.5 * o.drop; y += (44 - py - y) * o.drop - o.hop; turn += s * 78 * o.drop; }
        put(n, t, x, y, turn, front ? GONE : pic);
        put('front' + side, t, x, y, turn, front ? (pic === LIT ? 2 : 1) : 0);
        const c = 'chip' + side;
        put(c, t, o.c[0] * s + s * 2 * o.drop, o.c[1] + Y + (47 - pivots[c][1] - o.c[1] - Y) * o.drop - o.hop * 1.5, 0, o.lit ? 1 : 0);
      }
      if (t >= clip.length) break;
    }
    for (const [name, T] of Object.entries(tr)) {
      const out = {};
      for (const [prop, keys] of Object.entries(T)) {
        if (keys.every((k) => k.v === 0)) continue;
        // (only the keys that matter: a key the line between its neighbours nearly passes through is left out)
        const near = prop === 'angle' ? 1.5 : 0.3;
        const thin = (a, b) => { let far = 0, at0 = -1; for (let i = a + 1; i < b; i++) { const p = (keys[i].t - keys[a].t) / (keys[b].t - keys[a].t), d = Math.abs(keys[i].v - keys[a].v - (keys[b].v - keys[a].v) * p); if (d > far) { far = d; at0 = i; } } return far > near ? [...thin(a, at0), ...thin(at0, b)] : [keys[a]]; };
        out[prop] = prop === 'frame' ? keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v) : [...thin(0, keys.length - 1), keys[keys.length - 1]];
      }
      if (Object.keys(out).length) clip.tracks[name] = out; else delete clip.tracks[name];
    }
    return clip;
  };
  const REST0 = she();
  const lift = she(-3, { face: [0, 0, -1, BLAZE], l: [78, 0, -1, ALIGHT], hair: 5 }); // Shatter: arms out wide, claws alight
  const clasp = she(-4, { face: [0, 0, 2, 0], l: [-34, -2, 0, ALIGHT], skirt: [0, 0, 0] }); // ...2: hands clasped, head bowed
  const cage = she(-2, { face: [4, 0, -0.5, BLAZE], l: [104, 0, -2, ALIGHT], r: [104, 0, -2, ALIGHT], hair: 3 }); // Glass Prison: both hands high
  const point = she(-2, { face: [-5, 0, 0, BLAZE], l: [18, 0, 0, SPREAD], r: [128, 0, -2, ALIGHT], skirt: [2] }); // ...2: one hand high
  const glassy = { ...she(-3, { face: [-4, 0, -0.5, CRACK], l: [55, 0, 0, GLASSARM], skirt: [0, 0, 0, GLASS] }) };
  glassy.torso = [0, 0, 0, 1]; glassy.lockL = [2, 0, 0, 1]; glassy.lockR = [-2, 0, 0, 1];
  const fallen = (n, face, arm, skirt, torso) => ({ Y: 0, head: face, lockL: [0, 0, n, 2], lockR: [0, 0, n, 2], armL: [arm[0], -arm[1], arm[2], GLASSARM], armR: [-arm[0], arm[1], arm[2], GLASSARM], skirt, torso });
  const anims = {
    // She floats up and down; tilts her head at you; looks at her own claws; a gleam runs over her mirror; then her glass
    // opens and her eyes burn for a moment.
    idle: { length: IDLE, keys: [
      [0, 'ease', REST0],
      [1000, 'ease', she(-1.5, { l: [4], skirt: [0, 0, 0, HEML], hair: 1.5 })],
      [2000, 'ease', she(0, { l: [0] })],
      [3000, 'ease', she(-1.5, { face: [-9, 0, 0], l: [4], skirt: [1, 0, 0, HEMR], hair: 1.5 })],
      [3300, 'ease', she(-1.3, { face: [-10, 0, 0, GLINT1], l: [4], skirt: [1, 0, 0, HEMR], hair: 1.5 })],
      [3420, 'ease', she(-1.2, { face: [-10, 0, 0, GLINT2], l: [4], skirt: [1, 0, 0, HEMR] })],
      [3540, 'ease', she(-1, { face: [-9, 0, 0], l: [3], skirt: [1, 0, 0] })],
      [4300, 'ease', she(0, { l: [0] })],
      [5000, 'ease', she(-1.5, { face: [8, 0, 1], l: [3], r: [70, 0, -1, SPREAD], skirt: [-1, 0, 0, HEML] })],
      [5500, 'ease', she(-1.5, { face: [9, 0, 1], l: [3], r: [82, 0, -1, 0], skirt: [-1, 0, 0, HEML] })],
      [6000, 'ease', she(-1, { face: [9, 0, 1], l: [3], r: [72, 0, -1, SPREAD], skirt: [-1, 0, 0] })],
      [6700, 'ease', she(0, { l: [0] })],
      [7600, 'ease', she(-1.5, { l: [4], skirt: [0, 0, 0, HEMR], hair: 1.5 })],
      [8500, 'ease', she(0.5, { face: [0, 0, 1.5], l: [-10] })],
      [9000, 'ease', she(-3.5, { face: [0, 0, -1, BLAZE], l: [34, 0, 0, SPREAD], skirt: [0, 0, 0, HEML], hair: 5 })],
      [9600, 'ease', she(-3, { face: [0, 0, -0.5, BLAZE], l: [30, 0, 0, SPREAD], skirt: [0, 0, 0, HEMR], hair: 4 })],
      [10300, 'ease', she(0, { l: [0] })],
      [11100, 'ease', she(-1.2, { l: [3], skirt: [0, 0, 0, HEML], hair: 1 })],
      [IDLE, 'ease', REST0],
    ] },
    // She glides: up off the floor, the skirt and hair swinging behind.
    walk: { length: 1200, keys: [
      [0, 'ease', she(-2, { l: [14], skirt: [0, 0, 0, HEML] })],
      [300, 'ease', she(-4, { face: [2, 0.5, 0], l: [20], r: [12], skirt: [5, 0, 0, HEML], hair: 3 })],
      [600, 'ease', she(-2, { l: [14], skirt: [0, 0, 0, HEMR] })],
      [900, 'ease', she(-4, { face: [-2, -0.5, 0], l: [12], r: [20], skirt: [-5, 0, 0, HEMR], hair: 3 })],
      [1200, 'ease', she(-2, { l: [14], skirt: [0, 0, 0, HEML] })],
    ] },
    // (her bolt leaves at the start of the clip) The left hand cuts forward and the shard on that side stabs with it.
    attack: { length: 560, keys: [
      [0, 'ease', she(0, { face: [4, 0, 0.5, BLAZE], l: [30, 1, 0, ALIGHT], r: [10], skirt: [-2] })],
      [90, 'ease', she(0.5, { face: [-3, 0, 1.5, BLAZE], l: [-30, -2, 2, ALIGHT], r: [22], skirt: [2, 0, 0, HEMR] })],
      [230, 'ease', she(0.5, { face: [-2, 0, 1, BLAZE], l: [-26, -2, 1.5, ALIGHT], r: [20], skirt: [1.5, 0, 0, HEMR] })],
      [560, 'back', REST0],
    ] },
    // ...every other bolt: both hands open, the halo snaps wide, the right shard goes.
    attack_2: { length: 600, keys: [
      [0, 'ease', she(-1, { face: [0, 0, 1, BLAZE], l: [-22, -1, 0, ALIGHT], skirt: [0, 0, 0, HEML] })],
      [90, 'ease', she(-3, { face: [0, 0, -1.2, BLAZE], l: [58, 0, -0.5, ALIGHT], skirt: [0, 0, 0, HEMR], hair: 6 })],
      [250, 'ease', she(-2.5, { face: [0, 0, -0.8, BLAZE], l: [50, 0, -0.5, ALIGHT], skirt: [0, 0, 0, HEMR], hair: 4 })],
      [600, 'ease', REST0],
    ] },
    hurt: { length: 280, keys: [
      [0, 'ease', REST0],
      [60, 'ease', she(-1, { face: [-8, 0, -1], l: [14], skirt: [3] })],
      [170, 'ease', she(0, { face: [3, 0, 0.5], l: [-3], skirt: [-1] })],
      [280, 'ease', REST0],
    ] },
    stunned: { length: 1600, keys: [
      [0, 'ease', she(1, { face: [-10, 0, 1.5, GREY], l: [-4, 0, 1], skirt: [2] })],
      [800, 'ease', she(1, { face: [10, 0, 1.5, GREY], l: [4, 0, 1], skirt: [-2] })],
      [1600, 'ease', she(1, { face: [-10, 0, 1.5, GREY], l: [-4, 0, 1], skirt: [2] })],
    ] },
    // DEATH: the blow cracks her mirror; she shakes and claws at the air; then she turns to glass from head to hem, hangs
    // still for a breath, and BURSTS: the dress falls as splinters, the claws and the broken mirror drop onto the pile.
    death: { length: 3000, keys: [
      [0, 'ease', REST0],
      [110, 'ease', she(-1, { face: [-12, 0, -1, CRACK], l: [20, 0, 0, SPREAD], skirt: [4] })],
      [330, 'ease', she(0, { face: [6, 0, 2, CRACK], l: [-20, -1, 0, SPREAD], skirt: [-2] })],
      ...tremble(450, 900, she(-3, { face: [0, 0, -1, CRACK], l: [62, 0, 0, SPREAD], hair: 5 }), 'head', 5, 8),
      [950, 'hold', glassy], [1100, 'linear', glassy],
      ...tremble(1150, 1540, glassy, 'head', 1.5, 7),
      [1600, 'ease', fallen(0, [-4, 0, -4, CRACK], [70, 3, -4], [0, 0, -1, BITS], [0, 0, -3, 2])],
      [1960, 'linear', fallen(16, [10, 1, 21, BROKEN], [95, 5, 17], [0, 0, 0, PILE], [0, 0, 14, 3])],
      [2100, 'ease', fallen(16, [22, 3, 17, BROKEN], [82, 5, 15], [0, 0, 0, PILE], [0, 0, 14, 3])],
      [2260, 'ease', fallen(16, [30, 4, 22, BROKEN], [98, 5, 20], [0, 0, 0, PILE], [0, 0, 14, 3])],
      [2380, 'ease', fallen(16, [27, 4, 21.2, BROKEN], [96, 5, 19], [0, 0, 0, PILE], [0, 0, 14, 3])],
      [2500, 'ease', fallen(16, [30, 4, 22, BROKEN], [98, 5, 20], [0, 0, 0, PILE], [0, 0, 14, 3])],
      [3000, 'ease', fallen(16, [30, 4, 22, BROKEN], [98, 5, 20], [0, 0, 0, PILE], [0, 0, 14, 3])],
    ] },
    // SHATTER (0.9 s warning): she rises, arms wide, all her glass drawn in and shaking... and flings it all out.
    windup_shatter: { length: 900, keys: [[0, 'ease', REST0], ...tremble(380, 900, lift, 'head', 2, 9)] },
    release_shatter: { length: 1150, keys: [
      [0, 'linear', lift],
      [90, 'ease', she(1.5, { face: [0, 0, 2.5, BLAZE], l: [-26, -2, 2, ALIGHT], skirt: [0, 0, 0, HEML] })],
      [260, 'ease', she(1, { face: [0, 0, 2, BLAZE], l: [-22, -2, 1.5, ALIGHT], skirt: [0, 0, 0, HEMR] })],
      [600, 'ease', she(-0.5, { face: [0, 0, 0.5], l: [12, 0, 0, SPREAD], hair: 2 })],
      [1150, 'ease', REST0],
    ] },
    windup_shatter_2: { length: 900, keys: [[0, 'ease', REST0], ...tremble(420, 900, clasp, 'head', 1.5, 9)] },
    release_shatter_2: { length: 1250, keys: [
      [0, 'linear', clasp],
      [90, 'ease', she(-6, { face: [0, 0, -2, BLAZE], l: [112, 0, -2, ALIGHT], skirt: [0, 0, 0, HEML], hair: 9 })],
      [300, 'ease', she(-5, { face: [-3, 0, -1.5, BLAZE], l: [104, 0, -2, ALIGHT], skirt: [2, 0, 0, HEMR], hair: 7 })],
      [560, 'ease', she(-4, { face: [3, 0, -1, BLAZE], l: [92, 0, -1, ALIGHT], skirt: [-2, 0, 0, HEML], hair: 5 })],
      [850, 'ease', she(-1, { l: [25, 0, 0, SPREAD], hair: 2 })],
      [1250, 'ease', REST0],
    ] },
    // GLASS PRISON (0.6 s warning): both hands go up with the shards... and close; the shards slam shut in front of her.
    windup_glass_prison: { length: 600, keys: [[0, 'ease', REST0], ...tremble(280, 600, cage, 'head', 1.5, 6)] },
    release_glass_prison: { length: 1000, keys: [
      [0, 'linear', cage],
      [130, 'ease', she(1, { face: [0, 0, 2, BLAZE], l: [-32, -2, 2, ALIGHT], skirt: [0, 0, 0, HEML] })],
      [480, 'ease', she(0.5, { face: [-4, 0, 1.5, BLAZE], l: [-28, -2, 1.5, ALIGHT], skirt: [0, 0, 0, HEMR] })],
      [1000, 'ease', REST0],
    ] },
    // second version: one hand holds a shard high like a dagger... and brings it down.
    windup_glass_prison_2: { length: 600, keys: [[0, 'ease', REST0], ...tremble(300, 600, point, 'armR', 4, 6)] },
    release_glass_prison_2: { length: 950, keys: [
      [0, 'linear', point],
      [120, 'ease', she(1, { face: [5, 0, 1.5, BLAZE], l: [34, 0, 0, SPREAD], r: [-34, -2, 2.5, ALIGHT], skirt: [-3, 0, 0, HEML] })],
      [420, 'ease', she(0.5, { face: [4, 0, 1.2, BLAZE], l: [28, 0, 0, SPREAD], r: [-30, -2, 2, ALIGHT], skirt: [-2, 0, 0, HEMR] })],
      [950, 'ease', REST0],
    ] },
    // MIRROR WARD (no warning): she folds her arms, a gleam runs over the mirror, the big shards circle her once.
    release_mirror_ward: { length: 1200, keys: [
      [0, 'ease', REST0],
      [140, 'ease', she(-2, { face: [0, 0, 0.5, GLINT1], l: [-34, -2, 0, SPREAD], hair: 2 })],
      [260, 'ease', she(-2.3, { face: [0, 0, 0.5, GLINT2], l: [-34, -2, 0, SPREAD], hair: 2 })],
      [380, 'ease', she(-2.6, { face: [0, 0, 0.5, BLAZE], l: [-34, -2, 0, SPREAD], hair: 2, skirt: [2, 0, 0, HEML] })],
      [800, 'ease', she(-2.6, { face: [0, 0, 0.5, BLAZE], l: [-32, -2, 0, SPREAD], hair: 2, skirt: [-2, 0, 0, HEMR] })],
      [1200, 'ease', REST0],
    ] },
    release_mirror_ward_2: { length: 1200, keys: [
      [0, 'ease', REST0],
      [160, 'ease', she(-3, { face: [0, 0, -1, GLINT1], l: [64, 0, -0.5, SPREAD], hair: 5 })],
      [300, 'ease', she(-3.2, { face: [0, 0, -1, GLINT2], l: [68, 0, -0.5, ALIGHT], hair: 5, skirt: [2, 0, 0, HEML] })],
      [440, 'ease', she(-3.4, { face: [0, 0, -1, BLAZE], l: [68, 0, -0.5, ALIGHT], hair: 5, skirt: [2, 0, 0, HEML] })],
      [820, 'ease', she(-3, { face: [0, 0, -1, BLAZE], l: [62, 0, -0.5, ALIGHT], hair: 4, skirt: [-2, 0, 0, HEMR] })],
      [1200, 'ease', REST0],
    ] },
    // MIRROR IMAGES (the start of the fight and at half health): she opens wide, shivers between her own reflections.
    release_mirror: { length: 1700, keys: [
      [0, 'ease', REST0],
      [140, 'ease', she(1, { face: [0, 0, 2, 0], l: [-30, -2, 1, SPREAD] })],
      ...tremble(360, 1000, she(-5, { face: [0, 0, -1.5, BLAZE], l: [96, 0, -1.5, ALIGHT], hair: 7 }), 'head', 4, 10),
      [1250, 'ease', she(-3, { face: [0, 0, -0.5, GLINT1], l: [50, 0, 0, SPREAD], hair: 3 })],
      [1370, 'ease', she(-2, { face: [0, 0, 0, GLINT2], l: [34, 0, 0, SPREAD], hair: 2 })],
      [1700, 'ease', REST0],
    ] },
  };
  return { parts, anims, finish, height: 50 };
}

// ---- POWDER BANDIT (the twins' bomb runner; not a boss, built here because it belongs to their fight) -------------------
// The redrawn BANDIT (docs/proposals/art-redraw/enemies-shaded-parts.json) with a soot-dark hood instead of the red
// one, and a lit BOMB in its hand instead of the dagger. The bomb's picture 1 = the fuse spark flickered.
function powderBandit() {
  const src = JSON.parse(fs.readFileSync(new URL('../../docs/proposals/art-redraw/enemies-shaded-parts.json', import.meta.url), 'utf8')).bandit;
  const head = JSON.parse(JSON.stringify(src.head)), body = JSON.parse(JSON.stringify(src.body));
  head.art.palette = ['0x2a2630', '0x6a6878', '0x4a4854', ...head.art.palette.slice(3)]; // the hood: charcoal, powder-stained
  const bombPal = ['0x1a1020', '0x3a2e4a', '0x8e96ac', '0x7a4e2e', '0xffe880', '0xf07850'];
  const bomb = ['....4..', '...3...', '..000..', '.01110.', '0121110', '0111110', '.01110.', '..000..'];
  const bomb2 = ['..5..4.', '...35..', '..000..', '.01110.', '0121110', '0111110', '.01110.', '..000..'];
  const parts = {
    body, head,
    weapon: { x: 8, y: -11, w: 7, h: 8, art: { palette: bombPal, rows: bomb }, frames: [bomb2], anchor: [3.5, 8] },
  };
  for (const p of Object.values(parts)) delete p.idle;
  // the fuse flickers all the time: the bomb's picture swaps every `ms`
  const fuse = (length, ms, pose) => Array.from({ length: Math.round(length / ms) + 1 }, (_, i) => [i * ms, 'ease', pose(i * ms / length, i % 2)]);
  const anims = {
    // It bounces on the spot, the bomb held up and fizzing.
    idle: { length: 720, keys: fuse(720, 90, (q, f) => { const b = Math.sin(q * Math.PI * 2); return { Y: -0.6 + 0.6 * b, head: [0, 0, -0.4 * b], weapon: [4 * b, 0, -0.8 * b, f] }; }) },
    // A scurrying run: quick hops, the bomb swinging over its shoulder.
    walk: { length: 320, keys: fuse(320, 80, (q, f) => { const b = Math.sin(q * Math.PI * 2); return { Y: -1.5 * Math.abs(b), head: [3 * b, 0, 0], weapon: [-10 * b, 0, -1 - Math.abs(b), f] }; }) },
    hurt: { length: 240, keys: [
      [0, 'ease', REST],
      [60, 'ease', { head: [-8, -0.5, -1], weapon: [14, 0.5, -1, 1] }],
      [240, 'ease', REST],
    ] },
  };
  return { parts, anims };
}

const BOSSES = {
  grukk: ['GRUKK', grukk],
  brood_mother: ['BROOD MOTHER', broodMother, (def) => { delete def.drawScale; def.bodyWidth = 42; }],
  frost_warden: ['FROST WARDEN', frostWarden, (def) => { def.plates.parts = ['armL', 'armR', 'body']; }],
  // `bodyWidth`: how wide they count for standing room (the poleaxe and the claws do not count).
  // `enragedPictures`: the face each twin wears from the moment the other one falls (scene: the 'enrage' event)
  rask: ['RASK', rask, (def) => { def.enragedPictures = { head: 2 }; def.bodyWidth = 30; }],
  vesh: ['VESH', vesh, (def) => { def.enragedPictures = { head: 4 }; def.bodyWidth = 26; }],
  // (38 = the width of his old one-piece picture, so his fight does not change)
  morthul: ['MORTHUL', morthul, (def) => { def.bodyWidth = 38; }],
  // `heat.glow`: the parts whose seams light up with his heat gauge (scene: effects.js)
  ignatius: ['IGNATIUS', ignatius, (def) => { def.bodyWidth = 46; def.heat.glow = ['body', 'legL', 'legR']; def.armor.parts = ['plateBody', 'plateL', 'plateR']; }],
  // `wornPictures`: below half health her cracked mirror is her normal face (scene: effects.js)
  sela: ['SELA', sela, (def) => { def.bodyWidth = 33; def.wornPictures = { below: 50, parts: { head: 5 } }; }],
  // (drawn by its own scripts, boss-draw/vharox-*.mjs; 58 = the width of his old picture)
  vharox: ['VHAROX', vharox, (def) => { def.bodyWidth = 58; }],
  powder_bandit: ['BANDIT', powderBandit],
};

// A key between two keys of the same value says nothing: left out (the data file stays small).
const lean = (clip) => { for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || i === keys.length - 1 || k.v !== keys[i - 1].v || k.v !== keys[i + 1].v); return clip; };
const art = JSON.parse(fs.readFileSync(ART, 'utf8'));
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BOSSES);
for (const id of ids) {
  const [name, make, after] = BOSSES[id];
  const { parts, anims, finish = (c) => c, height } = make(art[name]); // (art[name] is undefined for the Powder Bandit: it reads its own file)
  const def = data[id];
  if (after) after(def); // (the new picture is bigger: no `drawScale` any more)
  def.parts = parts;
  def.height = height ?? Math.round(-Math.min(...Object.values(parts).map((p) => p.y - p.h / 2)));
  def.anims = Object.fromEntries(Object.entries(anims).map(([clip, c]) => [clip, lean(finish(build(parts, c), clip))]));
  console.log(id, Object.keys(parts).join(' '), '|', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
