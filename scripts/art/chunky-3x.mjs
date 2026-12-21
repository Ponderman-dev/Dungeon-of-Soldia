// ORC BRUTE + CAVE WORM AT TRUE 3x (session 78, user: 'both'): the two enemies still drawn with chunky 4x pixels
// (`artScale` 1.333), redrawn by hand with 4/3 as many pixels, so they are the SAME size on screen with the heroes'
// pixel size. Same palettes, same part names, same design (see `true3x-trial.mjs` for the rule: keep the character).
// The clips are kept: x / y offsets x 4/3 = the same motion on screen. Rules size (`bodyWidth`) untouched.
// Safe to re-run after editing a drawing (the clips are only scaled the first time, while `artScale` is still there).
// NEVER re-run `enemy-anims.mjs orcBrute worm` (it would put the 4x art back).   Usage: node scripts/art/chunky-3x.mjs
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const FILE = root + 'src/data/enemies.json';
const E = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const K = 4 / 3, r2 = (v) => Math.round(v * 100) / 100;
// a part from its LEFT and BOTTOM edge in art pixels (0 = the middle / the ground), whole numbers only
const P = (left, bottom, palette, rows, anchor) => {
  const w = rows[0].length, h = rows.length;
  for (const r of rows) { if (r.length !== w) throw new Error('row width: ' + r); for (const c of r) if (c !== '.' && !palette[parseInt(c, 36)]) throw new Error('colour ' + c + ' in ' + r); }
  return { x: left + w / 2, y: bottom - h / 2, w, h, anchor, art: { palette, rows } };
};
const pal = (id, part) => E[id].parts[part].art.palette;
const D = {};

// ---- ORC BRUTE. head: 0 1 3 red mohawk, 2 outline, 4 5 6 skin (light / mid / shade), 7 eyes, 8 tusks
//      body: 0 outline, 1 2 3 skin, 4 5 loincloth, 6 buckle.   weapon: 0 outline, 1 2 steel, 3 4 shaft, 5 6 7 the hand
D.orcBrute = {
  // user: the first try 'looks lean': the arms and legs had kept their pixel COUNT (3 wide), so at 3x they were thinner
  // than at 4x. Now arms 4 wide, legs 10 wide together, shoulders wider than his head: a brute again.
  body: P(-9, 0, pal('orcBrute', 'body'), [
    '.0000000000000000.',
    '011112222222333330',
    '011222222222333330',
    '012222222222333330',
    '012222222222333330',
    '012202222222203330',
    '012202222222203330',
    '012204444445503330',
    '013204446645503330',
    '013204444445503330',
    '.000.54444455.000.',
    '....0122552230....',
    '....0122552230....',
    '....0122002230....',
    '....5555555555....',
    '....5555..5555....',
  ], [9, 16]),
  head: P(-8, -15, pal('orcBrute', 'head'), [
    '......0000......',
    '.....011110.....',
    '...2203111022...',
    '..245511116662..',
    '.24555511566662.',
    '2245555555666622',
    '2445665556666662',
    '2445575555766662',
    '.24557555576662.',
    '.24557555576662.',
    '.24555555556662.',
    '.24855555586662.',
    '..285666666862..',
    '...2666666662...',
    '....22222222....',
  ], [8, 15]),
  weapon: P(4, -3, pal('orcBrute', 'weapon'), [
    '....0....',
    '...010...',
    '..01210..',
    '.0112210.',
    '011222210',
    '.0122220.',
    '..02220..',
    '...030...',
    '...434...',
    '...434...',
    '...434...',
    '..56675..',
    '..56775..',
    '...434...',
    '....4....',
  ], [4.5, 11.5]),
};

// ---- CAVE WORM: 0 outline, 1 light, 2 ring, 3 body, 4 eye, 5 teeth, 6 7 8 the dirt mound.
// Drawn head first, then the body arch over its top (the neck), then the mound over the tail.
{ const p = pal('worm', 'body'), b = (n) => '3'.repeat(n);
  D.worm = {
    // user: the first try's head 'looks bad' (small mouth, a square 2x2 eye): back to the old head's shape, a wide open
    // maw across the whole front with a row of teeth above and below (they interlock) and the tall narrow eye.
    head: P(2, 0, p, [
      '...3333333...',
      '..333333333..',
      '.33333333333.',
      '0333433333330',
      '0333433333330',
      '0333430505050',
      '0333300000000',
      '0333300000000',
      '0333305050500',
      '.033333333330',
      '..0333333330.',
      '...00000000..',
    ], [6, 3]),
    body: P(-13, -2, p, [
      '...........0000000.........',
      '........000111111100.......',
      '......0011333323333100.....',
      '.....013332333323333310....',
      '....01' + b(17) + '0...',
      '...01' + b(19) + '0..',
      '..01' + b(21) + '0.',
      '..01' + b(7) + '00000' + b(9) + '0.',
      '..01' + b(6) + '00....0' + b(8) + '0.',
      '.01333330..................',
      '.0132330...................',
      '0133330....................',
      '0132330....................',
      '0133330....................',
      // the tail goes on DOWN into the hole, hidden behind the mound (user: 'when it attack it detaches from the ground':
      // the body rears up to 4 pixels and its tail used to end 1 pixel under the mound's top). Not all the way to the
      // floor: it also ducks 2 pixels, and must not poke out under the mound. The mound is 1 pixel taller for the same reason.
      '0133330....................',
      '0132330....................',
    ], [13, 17]),
    mound: P(-15, 0, p, [
      '....66667.......',
      '..786666667.....',
      '..7866666666677.',
      '.77777777777777.',
      '7777777777777777',
      '.77777777777777.',
    ], [15, 6]),
  }; }

// ---- CAVE WORM BURROW (user: 'make a new animation of it go underground when he is teleporting') ----
// Pixel animation: 8 extra pictures of the body and the head, each 2 pixels lower with whatever is under the floor cut
// away, so the worm really sinks INTO the ground (a part that just slid down would show under the floor line).
// Clips `windup_worm_burrow` (it sinks, the mound stays) and `release_worm_burrow` (it shoots back out, overshoots,
// settles): named after its ability like every move clip (anim-clips.test.mjs checks the names); the scene plays
// them on the rules' `burrow` / `surface` events (bossView.js).
const SINK = 8;
{ const sunk = (part, k) => { const n = Math.min(part.h, 2 * k); return [...Array(n).fill('.'.repeat(part.w)), ...part.art.rows.slice(0, part.h - n)]; };
  for (const n of ['body', 'head']) D.worm[n].frames = Array.from({ length: SINK }, (_, i) => sunk(D.worm[n], i + 1)); }
const wormClips = () => {
  const hold = (keys) => keys.map(([t, v]) => ({ t, v, ease: 'hold' })), ease = (keys) => keys.map(([t, v]) => ({ t, v, ease: 'ease' }));
  const down = hold(Array.from({ length: SINK + 1 }, (_, k) => [k === 0 ? 0 : 40 + 35 * k, k]));
  const up = hold(Array.from({ length: SINK + 1 }, (_, k) => [20 * k, SINK - k]));
  const pop = ease([[0, 0], [160, -3], [280, 0.67], [420, 0]]);
  return {
    windup_worm_burrow: { length: 320, tracks: { body: { frame: down }, head: { frame: down } } }, // no head turn while it is cut at the floor: a turned picture pokes out under the line
    release_worm_burrow: { length: 420, tracks: { body: { frame: up, y: pop }, head: { frame: up, y: pop, angle: ease([[0, 0], [160, 0], [240, -10], [420, 0]]) } } }, // the head only rears once it is fully out
  };
};

for (const [id, parts] of Object.entries(D)) {
  const def = E[id];
  for (const n of Object.keys(def.parts)) if (!parts[n]) throw new Error(`${id}: part ${n} missing`);
  if (def.artScale) for (const c of Object.values(def.anims)) for (const t of Object.values(c.tracks)) for (const prop of ['x', 'y']) if (t[prop]) t[prop] = t[prop].map((k) => ({ ...k, v: r2(k.v * K) }));
  def.parts = Object.fromEntries(Object.keys(def.parts).map((n) => [n, parts[n]])); // the old draw order
  // the same height ON SCREEN as before (old height x 4/3, not the new drawing's own): formation.js spaces the enemy
  // rows by height x zoom, so this keeps every start position, and with it every fight, exactly as it was
  if (def.artScale) def.height = r2(def.height * K);
  delete def.artScale;
  if (id === 'worm') { delete def.anims.burrow; delete def.anims.surface; Object.assign(def.anims, wormClips()); }
  def.minZoom = 3;
  console.log(id, '| height', def.height, '| bodyWidth', def.bodyWidth);
}
fs.writeFileSync(FILE, JSON.stringify(E, null, 2) + '\n');
