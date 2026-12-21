// NEW ENEMIES BATCH 3, ROUND 5 (session 78): the designs the user PICKED on the review page (hand-drawn in
// batch3-draw/hand.mjs -> docs/proposals/art-redraw/batch3-v5/<id>.json) get their clips and go into src/data/enemies.json.
// usage: node scripts/art/batch3-draw/hand.mjs && node scripts/art/batch3-apply.mjs [enemy id ...]
// Everyone is drawn at TRUE 3x (`minZoom: 3`, no artScale / drawScale). Clips: idle / walk / attack / hurt / stunned /
// death, + release_<move id> (and windup_<move id> when the move has a cast time). A pose: Y = the whole enemy shifts
// (art pixels, -Y = up), per part [angle, x, y, picture]. REST = all zeros. Never run enemy-anims / batch3-anims on these.
import fs from 'node:fs';
import { grid, cut, part, build, REST } from './anim-kit.mjs';

const FILE = new URL('../../src/data/enemies.json', import.meta.url);
const OPT = new URL('../../docs/proposals/art-redraw/batch3-v5/', import.meta.url);
const PICK = { rimeArcher: 'B3', bogHag: 'B3', coilCrawler: 'B', abyssSpawn: 'B', abyssMite: 'B', wyvernWhelp: 'A', voidEye: 'A2', stormCaller: 'A3',
  pitFiend: 'A4', stormWyvern: 'A2', soulLeech: 'C', fallenPaladin: 'A', frostRevenant: 'C', doomHerald: 'B', glassWeaver: 'A' };

// ---- helpers --------------------------------------------------------------------------------------------------------
// the whole enemy falls over on its side: every part turned `deg` around the feet (0, 0), lifted `up` so it lies ON the floor
function fall(parts, deg, up = 0) {
  const a = (deg * Math.PI) / 180, pose = { Y: -up };
  for (const [k, p] of Object.entries(parts)) {
    const ax = p.x - p.w / 2 + p.anchor[0], ay = p.y - p.h / 2 + p.anchor[1];
    pose[k] = [deg, ax * Math.cos(a) - ay * Math.sin(a) - ax, ax * Math.sin(a) + ay * Math.cos(a) - ay];
  }
  return pose;
}
// extra pictures of a part sinking straight into the floor (`n` pictures, `step` rows each): a melt / burrow
function sink(p, n, step) {
  const blank = '.'.repeat(p.w);
  p.frames = Array.from({ length: n }, (_, i) => { const k = Math.min(p.h, (i + 1) * step); return [...Array(k).fill(blank), ...p.art.rows.slice(0, p.h - k)]; });
  return n;
}
const moves = (def) => (def.abilities || []).map((a) => ({ id: a.id, cast: a.castMs || 0 }));

// ---- PEOPLE: body, head, weapon (+ cape behind) -----------------------------------------------------------------------
// kind: 'melee' (a big overhead swing), 'caster' (the staff is raised and thrust), 'bow' (draw and loose)
function person(parts, def, kind, arm = false) {
  const H = ({ Y = 0, ha = 0, hy = 0, wa = 0, wx = 0, wy = 0, ca = 0 } = {}) => ({ Y, body: [0, 0, 0], head: [ha, 0, hy], weapon: [wa, wx, wy], cape: [ca, 0, 0] });
  const raise = H({ Y: -1.5, hy: -1, ha: -6, wy: -6, wa: -14, ca: 3 });
  const attack = {
    // the weapon goes UP beside the head (never across the face), then chops down
    melee: { length: 540, hitAt: 310, keys: [[0, 'ease', REST], [180, 'easeOut', H({ Y: -1.5, ha: -6, hy: -1, wa: -14, wy: -6, ca: 4 })], [310, 'easeIn', H({ Y: 1, ha: 5, hy: 0.5, wa: 50, wy: 2, ca: -3 })], [410, 'ease', H({ wa: 22, wy: 1 })], [540, 'ease', REST]] },
    caster: { length: 460, hitAt: 210, keys: [[0, 'ease', REST], [210, 'easeOut', raise], [310, 'ease', H({ ha: 3, hy: 0.5, wa: 9, wy: 1 })], [460, 'ease', REST]] },
    bow: { length: 420, hitAt: 150, keys: [[0, 'ease', H({ wx: -1.5, wa: -8, ha: -4 })], [150, 'ease', H({ wx: 0.5, wa: 4, ha: 2 })], [420, 'ease', REST]] },
  }[kind];
  // `arm`: the weapon picture is a whole ARM hinged at the shoulder: it lifts out to the side and chops down
  if (arm) attack.keys = [[0, 'ease', REST], [190, 'easeOut', H({ Y: -1.5, ha: -6, hy: -1, wa: -48, wy: -1, ca: 4 })], [310, 'easeIn', H({ Y: 1, ha: 5, hy: 0.5, wa: 10, wy: 1 })], [410, 'ease', H({ wa: 4 })], [540, 'ease', REST]];
  const half = Math.max(...Object.values(parts).map((p) => p.w)) / 2;
  const anims = {
    idle: { length: 1600, keys: [[0, 'ease', REST], [800, 'ease', H({ hy: -0.6, wy: -0.5, wa: 2, ca: 1.5 })], [1600, 'ease', REST]] },
    walk: { length: 440, keys: [[0, 'ease', H({ ha: -3, wa: -4, ca: -2 })], [110, 'ease', H({ Y: -1 })], [220, 'ease', H({ ha: 3, wa: 4, ca: 2 })], [330, 'ease', H({ Y: -1 })], [440, 'ease', H({ ha: -3, wa: -4, ca: -2 })]] },
    attack,
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', H({ Y: 1, ha: 10, hy: 1, wa: 12, ca: -4 })], [260, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', H({ ha: 8, hy: 1, wa: 6 })], [450, 'ease', H({ ha: -8, hy: 1, wa: 10 })], [900, 'ease', H({ ha: 8, hy: 1, wa: 6 })]] },
    // it staggers back, then topples over on its side
    death: { length: 700, keys: [[0, 'ease', H({ Y: -1, ha: -10 })], [150, 'easeOut', H({ Y: -2, ha: -12, wa: -10 })], [480, 'easeIn', fall(parts, -80, half - 2)], [560, 'ease', fall(parts, -86, half - 1)], [700, 'ease', fall(parts, -88, half - 2)]] },
  };
  for (const m of moves(def)) {
    if (m.cast) anims[`windup_${m.id}`] = { length: m.cast, keys: [[0, 'ease', REST], [m.cast * 0.35, 'easeOut', raise], [m.cast * 0.7, 'ease', H({ Y: -2, hy: -1.5, ha: -8, wy: -7, wa: -18, ca: 4 })], [m.cast, 'ease', raise]] };
    anims[`release_${m.id}`] = { length: 600, keys: [[0, 'ease', m.cast ? raise : REST], [150, 'easeOut', H({ Y: -2, hy: -1, ha: -6, wy: -7, wa: -16, ca: 4 })], [330, 'ease', H({ Y: 0.5, ha: 4, wy: 1, wa: 10, ca: -2 })], [600, 'ease', REST]] };
  }
  return anims;
}

// ---- THE PIT FIEND: built like the boss Grukk: `armR` hangs from the shoulder, the cleaver (`weapon`) rides in its fist ---
function fiend(parts, def) {
  const A = parts.armR, W = parts.weapon;
  const sh = [A.x - A.w / 2 + A.anchor[0], A.y - A.h / 2 + A.anchor[1]], hand = [W.x - W.w / 2 + W.anchor[0], W.y - W.h / 2 + W.anchor[1]];
  const v = [hand[0] - sh[0], hand[1] - sh[1]]; // shoulder -> fist
  // aa = the arm's turn at the shoulder (minus = raised out to the side); the cleaver turns with it and stays in the fist
  const H = ({ Y = 0, ha = 0, hy = 0, aa = 0, ay = 0 } = {}) => { const r = (aa * Math.PI) / 180;
    return { Y, body: [0, 0, 0], head: [ha, 0, hy], armR: [aa, 0, ay], weapon: [aa, v[0] * Math.cos(r) - v[1] * Math.sin(r) - v[0], v[0] * Math.sin(r) + v[1] * Math.cos(r) - v[1] + ay] }; };
  // a swing from a0 to a1 degrees in small steps, so the cleaver stays in the fist all the way
  const sweep = (t0, t1, a0, a1, more, steps = 5) => Array.from({ length: steps }, (_, i) => { const k = (i + 1) / steps; return [t0 + (t1 - t0) * k, 'linear', H({ ...more, aa: a0 + (a1 - a0) * k })]; });
  const half = 10;
  return {
    idle: { length: 1600, keys: [[0, 'ease', REST], [800, 'ease', H({ hy: -0.6, aa: -3 })], [1600, 'ease', REST]] },
    walk: { length: 440, keys: [[0, 'ease', H({ ha: -3, aa: 6 })], [110, 'ease', H({ Y: -1 })], [220, 'ease', H({ ha: 3, aa: -6 })], [330, 'ease', H({ Y: -1 })], [440, 'ease', H({ ha: -3, aa: 6 })]] },
    // the arm swings up and out with the cleaver high beside the head, then chops down
    attack: { length: 580, hitAt: 320, keys: [[0, 'ease', REST], ...sweep(0, 190, 0, -112, { Y: -1.5, ha: -5, hy: -1 }), ...sweep(190, 320, -112, 22, { Y: 1, ha: 5, hy: 0.5 }), [420, 'ease', H({ aa: 16 })], [580, 'ease', REST]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', H({ Y: 1, ha: 10, hy: 1, aa: -16 })], [260, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', H({ ha: 8, hy: 1, aa: 5 })], [450, 'ease', H({ ha: -8, hy: 1, aa: -5 })], [900, 'ease', H({ ha: 8, hy: 1, aa: 5 })]] },
    death: { length: 700, keys: [[0, 'ease', H({ Y: -1, ha: -10 })], [150, 'easeOut', H({ Y: -2, ha: -12, aa: -20 })], [480, 'easeIn', fall(parts, -80, half - 2)], [560, 'ease', fall(parts, -86, half - 1)], [700, 'ease', fall(parts, -88, half - 2)]] },
  };
}

// ---- FLYERS: wings (name -> +1 / -1 = which way 'up' turns) + body ----------------------------------------------------
function flyer(parts, def, wings) {
  const f = (w, Y = 0, turn = 0, pic = 0) => ({ Y, body: [turn, 0, 0, pic], ...Object.fromEntries(Object.entries(wings).map(([k, s]) => [k, [w * s, 0, 0]])) });
  const drop = Math.round(((def.hover || 30) - 4) / 3); // how far it falls to the floor when it dies (art pixels at 3x)
  const anims = {
    idle: { length: 900, keys: [[0, 'ease', f(14, 1)], [450, 'ease', f(-26, -1.5)], [900, 'ease', f(14, 1)]] },
    walk: { length: 420, keys: [[0, 'ease', f(18, 1, 2)], [210, 'ease', f(-30, -2, -2)], [420, 'ease', f(18, 1, 2)]] },
    attack: { length: 500, hitAt: 300, keys: [[0, 'ease', f(0)], [180, 'easeOut', f(24, -3, -6)], [300, 'easeIn', f(-28, 2, 6)], [400, 'ease', f(-10, 0.5, 2)], [500, 'ease', f(0)]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', f(26, -1, 8)], [260, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', f(-14, 2, 6)], [500, 'ease', f(-22, 3, -6)], [1000, 'ease', f(-14, 2, 6)]] },
    death: { length: 900, keys: [[0, 'ease', f(20, -1, -6)], [260, 'ease', f(28, -2, -10)], [700, 'easeIn', f(36, drop, 20)], [780, 'ease', f(40, drop - 1.5, 22)], [900, 'ease', f(42, drop, 22)]] },
  };
  // a dive: wings folded tight, then one huge beat
  for (const m of moves(def)) anims[`release_${m.id}`] = { length: 620, keys: [[0, 'ease', f(40, -2, 6)], [200, 'easeOut', f(44, 2, 8)], [360, 'easeIn', f(-34, -1, -4)], [500, 'ease', f(-10, 0)], [620, 'ease', f(0)]] };
  return anims;
}

// ---- THE STORM WYVERN: its wings BEAT in drawn pictures (0 up, 1 level, 2 down), they do not turn --------------------
function beater(parts, def) {
  const f = (pic, Y = 0, turn = 0) => ({ Y, body: [turn, 0, 0], wingNear: [0, 0, 0, pic], wingFar: [0, 0, 0, pic] });
  const drop = Math.round(((def.hover || 30) - 4) / 3);
  const loop = (ms, lift) => ({ length: ms, keys: [[0, 'ease', f(0, lift * 0.6)], [ms * 0.25, 'ease', f(1, 0)], [ms * 0.5, 'ease', f(2, -lift)], [ms * 0.75, 'ease', f(1, 0)], [ms, 'ease', f(0, lift * 0.6)]] });
  const anims = {
    idle: loop(840, 1.5), walk: loop(520, 2),
    // wings up and the head back, then one hard beat down as it bites
    attack: { length: 520, hitAt: 310, keys: [[0, 'ease', f(1)], [180, 'easeOut', f(0, -3, -6)], [310, 'easeIn', f(2, 2, 6)], [410, 'ease', f(1, 0.5, 2)], [520, 'ease', f(1)]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', f(0, -1, 8)], [260, 'ease', REST]] },
    stunned: { length: 1000, keys: [[0, 'ease', f(1, 2, 6)], [500, 'ease', f(2, 3, -6)], [1000, 'ease', f(1, 2, 6)]] },
    death: { length: 900, keys: [[0, 'ease', f(0, -1, -6)], [260, 'ease', f(0, -2, -10)], [700, 'easeIn', f(0, drop, 20)], [780, 'ease', f(1, drop - 1.5, 22)], [900, 'ease', f(1, drop, 22)]] },
  };
  // the swoop: wings held high for the dive, then one huge beat
  for (const m of moves(def)) anims[`release_${m.id}`] = { length: 620, keys: [[0, 'ease', f(0, -2, 6)], [200, 'easeOut', f(0, 2, 8)], [360, 'easeIn', f(2, -1, -4)], [500, 'ease', f(1)], [620, 'ease', f(0)]] };
  return anims;
}

// ---- ONE-PIECE creatures (blobs, the Coil Crawler, the Void Eye): the body bobs, hops and melts into the floor -------
function lump(parts, def, { hop = 3, quick = false, float = false } = {}) {
  const n = float ? 0 : sink(parts.body, 6, Math.ceil(parts.body.h / 6));
  const b = (Y = 0, turn = 0, pic = 0) => ({ Y, body: [turn, 0, 0, pic] });
  const drop = Math.round(((def.hover || 30) - 4) / 3);
  return {
    idle: float ? { length: 1800, keys: [[0, 'ease', b(1)], [900, 'ease', b(-1.5)], [1800, 'ease', b(1)]] }
      : { length: 1400, keys: [[0, 'ease', b()], [700, 'ease', b(-0.7)], [1400, 'ease', b()]] },
    walk: quick ? { length: 160, keys: [[0, 'hold', b(-1)], [80, 'hold', b(0)], [160, 'hold', b(-1)]] }
      : { length: 420, keys: [[0, 'ease', b()], [150, 'easeOut', b(-hop, float ? 3 : 0)], [330, 'easeIn', b(0, float ? -3 : 0)], [420, 'ease', b()]] },
    attack: { length: 480, hitAt: 300, keys: [[0, 'ease', b()], [190, 'easeOut', b(-hop - 2, -5)], [300, 'easeIn', b(1, 4)], [390, 'ease', b(-0.5)], [480, 'ease', b()]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', b(1, 9)], [260, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', b(0.5, 5)], [450, 'ease', b(0.5, -5)], [900, 'ease', b(0.5, 5)]] },
    death: float ? { length: 800, keys: [[0, 'ease', b(-1, -8)], [200, 'ease', b(-2, -14)], [640, 'easeIn', b(drop, 30)], [720, 'ease', b(drop - 1, 34)], [800, 'ease', b(drop, 36)]] }
      : { length: 720, keys: [[0, 'ease', b(0, -6)], [60, 'ease', b(0, 6)], [120, 'ease', b(0, -6)], [180, 'ease', b()], ...Array.from({ length: n }, (_, i) => [240 + i * 80, 'ease', b(0, 0, i + 1)])] },
  };
}

// ---- GLASS WEAVER: the side legs are cut off the one picture so they can step; the raised front legs stay on the body
function weaver(parts, def) {
  const B = parts.body, pal = B.art.palette, ox = B.x - B.w / 2, oy = B.y - B.h / 2, g = grid(B.art.rows);
  const L = cut(g, (y, x) => x <= 4 && y >= 8), R = cut(g, (y, x) => x >= B.w - 5 && y >= 8);
  const P = { legL: part(L, pal, ox, oy, [ox + 5, oy + 9]), legR: part(R, pal, ox, oy, [ox + B.w - 5, oy + 9]), body: part(g, pal, ox, oy, [0, 0]) };
  const s = (Y = 0, l = 0, r = 0, turn = 0) => ({ Y, body: [turn, 0, 0], legL: [0, 0, l - Y], legR: [0, 0, r - Y] }); // the feet stay on the floor
  const anims = {
    idle: { length: 1500, keys: [[0, 'ease', s()], [750, 'ease', s(-0.8)], [1500, 'ease', s()]] },
    walk: { length: 220, keys: [[0, 'hold', s(-0.5, -1, 0)], [110, 'hold', s(0, 0, -1)], [220, 'hold', s(-0.5, -1, 0)]] },
    // it rears up on its back legs and slams its fangs down
    attack: { length: 480, hitAt: 290, keys: [[0, 'ease', s()], [190, 'easeOut', s(-3, -1, -1)], [290, 'easeIn', s(1.5)], [380, 'ease', s(-0.5)], [480, 'ease', s()]] },
    hurt: { length: 260, keys: [[0, 'ease', REST], [60, 'ease', s(1, 0, 0, 5)], [260, 'ease', REST]] },
    stunned: { length: 900, keys: [[0, 'ease', s(0.5, -1, 0, 3)], [450, 'ease', s(0.5, 0, -1, -3)], [900, 'ease', s(0.5, -1, 0, 3)]] },
    // it flips over on its back
    death: { length: 700, keys: [[0, 'ease', s(-1)], [150, 'easeOut', s(-3)], [480, 'easeIn', fall(P, 170, B.h - 2)], [560, 'ease', fall(P, 178, B.h - 1)], [700, 'ease', fall(P, 180, B.h - 2)]] },
  };
  return { parts: P, anims };
}

const KIND = {
  rimeArcher: (p, d) => person(p, d, 'bow'), bogHag: (p, d) => person(p, d, 'caster'), stormCaller: (p, d) => person(p, d, 'caster'), doomHerald: (p, d) => person(p, d, 'caster'),
  fallenPaladin: (p, d) => person(p, d, 'melee'), frostRevenant: (p, d) => person(p, d, 'melee'), pitFiend: (p, d) => fiend(p, d),
  abyssSpawn: (p, d) => lump(p, d), abyssMite: (p, d) => lump(p, d, { hop: 2 }), coilCrawler: (p, d) => lump(p, d, { hop: 1, quick: true }), voidEye: (p, d) => lump(p, d, { hop: 2, float: true }),
  wyvernWhelp: (p, d) => flyer(p, d, { wingNear: 1, wingFar: 0.8 }), stormWyvern: (p, d) => beater(p, d), soulLeech: (p, d) => flyer(p, d, { wingL: 1, wingR: -1 }),
};

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const asked = process.argv.slice(2);
for (const [id, label] of Object.entries(PICK)) {
  if (asked.length && !asked.includes(id)) continue;
  const opt = JSON.parse(fs.readFileSync(new URL(id + '.json', OPT), 'utf8')).options.find((o) => o.label === label);
  if (!opt) throw new Error(`${id}: option ${label} is not in batch3-v5 (check SHOW in hand.mjs)`);
  const def = data[id];
  let parts = JSON.parse(JSON.stringify(opt.parts)), anims;
  if (id === 'glassWeaver') ({ parts, anims } = weaver(parts, def)); else anims = KIND[id](parts, def);
  def.parts = parts;
  def.anims = Object.fromEntries(Object.entries(anims).map(([k, c]) => [k, build(parts, c)]));
  def.height = Math.round(Math.max(...Object.values(parts).map((p) => p.h / 2 - p.y)));
  def.minZoom = 3; delete def.artScale; delete def.drawScale;
  console.log(id, label, 'height', def.height, 'clips', Object.keys(def.anims).join(' '));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
