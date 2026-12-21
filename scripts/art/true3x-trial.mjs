// TRUE 3x REDRAWS (session 77, user: every enemy should have the SAME pixel size as the heroes). The 15 fine-pixel
// (2x) enemies redrawn by hand at 3x. THE RULE the user approved on Slime / Bat / Spider ("okay this is good, finally"):
//  - true 3x pixels, about the size the enemy has on screen now (a few screen pixels bigger is fine, never 1.5x);
//  - keep what gives the old sprite its character (2x2 slime eyes + shine, the bat's wide face / tall ears / corner
//    fangs, separate spider legs) rather than shrinking it evenly: a plain small copy looked "ugly";
//  - same palettes, same part names as the game sprite; every part edge on a whole pixel (P() checks).
// Writes option files for the review page (TRIAL3X=<dir>); NOT in the game yet (clips still need converting).
// Usage: node scripts/art/true3x-trial.mjs
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const E = JSON.parse(fs.readFileSync(root + 'src/data/enemies.json', 'utf8'));
const out = root + 'docs/proposals/art-redraw/true3x/';
// a part from its LEFT edge and BOTTOM edge in art pixels (0 = the middle / the ground), whole numbers only
const P = (left, bottom, palette, rows, anchor) => {
  const w = rows[0].length, h = rows.length;
  for (const r of rows) if (r.length !== w) throw new Error('row width: ' + r);
  if (!Number.isInteger(left) || !Number.isInteger(bottom)) throw new Error('half pixel');
  return { x: left + w / 2, y: bottom - h / 2, w, h, anchor: anchor || [w / 2, h / 2], art: { palette, rows } };
};
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const pal = (id, part = 'body') => E[id].parts[part].art.palette;
const D = {};

// ---- SLIME (approved): 0 outline, 1 light edge, 2 body, 3 4 shine, 5 eyes
D.slime = { body: P(-7, 0, pal('slime'), [
  '.....0000.....',
  '...00122000...',
  '..0342222000..',
  '.014222222000.',
  '.012552255200.',
  '.012552255200.',
  '01222222222000',
  '01222222222000',
  '00000000000000',
  '.000000000000.',
], [7, 10]) };

// ---- BAT (approved): 0 outline, 1 ear light, 2 face, 3 dark, 4 eyes, 5 fangs
{ const p = pal('bat'), wingL = ['..00.', '.0330', '03333', '03333', '03033', '0.000'];
  D.bat = {
    wingL: P(-9, -2, p, wingL, [5, 2]), wingR: P(4, -2, p, mirror(wingL), [0, 2]),
    body: P(-4, 0, p, [
      '0......0',
      '01....20',
      '01000020',
      '02222220',
      '32422423',
      '32422423',
      '32222223',
      '01522530',
      '.033330.',
      '..0000..',
    ], [4, 5.5]),
  }; }

// ---- GIANT SPIDER (approved): 0 outline/legs, 1 shine, 2 body, 3 light, 4 dark, 5 6 red eyes, 7 fangs
{ const p = pal('spider'), LEG = ['...00', '..0..', '.0...', '0....'], L4 = ['..0', '.0.', '0..'];
  D.spider = {
    legL1: P(-9, -7, p, LEG, [4.5, 0.5]), legL2: P(-9, -4, p, LEG, [4.5, 0.5]), legL3: P(-9, -1, p, LEG, [4.5, 0.5]), legL4: P(-7, 0, p, L4, [2.5, 0.5]),
    legR1: P(5, -7, p, mirror(LEG), [0.5, 0.5]), legR2: P(5, -4, p, mirror(LEG), [0.5, 0.5]), legR3: P(5, -1, p, mirror(LEG), [0.5, 0.5]), legR4: P(5, 0, p, mirror(L4), [0.5, 0.5]),
    body: P(-4, 0, p, [
      '..00000..',
      '.0133220.',
      '013322240',
      '013222240',
      '022222240',
      '002222400',
      '.0022200.',
      '.0552550.',
      '.0652650.',
      '.0222220.',
      '..07070..',
    ], [4.5, 11]),
  }; }

// ---- CAVE RAT: 0 outline, 1 light fur, 2 fur, 4 nose, 5 tail, 6 eye, 7 tail light, 8 tooth, 9 belly
{ const p = pal('rat');
  D.rat = {
    tail: P(-8, -2, p, ['.5.', '57.', '.55', '..5'], [3, 3]),
    // user: 'need ears': two round ears with a light inside, like the old rat
    body: P(-6, 0, p, [
      '.......0..0..',
      '......040040.',
      '..00012222220',
      '.011222262220',
      '0122222222224',
      '.22222222228.',
      '.9999999999..',
      '.00.00..00.0.',
    ], [6.5, 8]),
  }; }

// ---- FIRE IMP: 0 dark red, 1 red, 2 eyes, 3 fangs, 4 5 6 flame
{ const p = pal('fireImp');
  D.fireImp = {
    body: P(-5, 0, p, ['.01110.', '0111110', '.01.10.', '.00.00.'], [3.5, 4]),
    head: P(-6, -4, p, [
      '0.......0',
      '00.....00',
      '.0000000.',
      '011111100',
      '012111200',
      '012111200',
      '.0131310.',
    ], [4.5, 7]),
    flame: P(3, -3, pal('fireImp', 'flame'), ['.4.', '454', '565', '464', '.4.'], [1.5, 5]),
  }; }

// ---- FROST WISP: 0 navy, 1 blue, 2 pale edge, 3 white face, 4 light blue, 5 eyes
D.frostWisp = { body: P(-4, 0, pal('frostWisp'), [
  '...0.....',
  '..010..0.',
  '..0210010',
  '.02441110',
  '024444110',
  '023333310',
  '023535310',
  '023535310',
  '014333110',
  '.0144110.',
  '..01110..',
  '...000...',
], [4.5, 6]) };

// ---- PUFFSHROOM: 0 cap outline, 1 cap light, 2 cap, 3 spots, 4 stalk, 5 stalk shade, 6 brown outline, 7 stalk light, 8 eyes
{ const p = pal('puffshroom');
  D.puffshroom = {
    body: P(-4, 0, p, ['67444456', '67484856', '67484856', '67444456', '65555556', '.666666.'], [4, 6]),
    // user: 'bigger head': the cap is twice as wide as the stalk, like the old one
    head: P(-8, -5, pal('puffshroom', 'head'), [
      '.....000000.....',
      '...0012220000...',
      '..012223332000..',
      '.01333222220000.',
      '0123332222033000',
      '0122223222200000',
      '0000000000000000',
      '.0000......0000.',
    ], [8, 8]),
  }; }

// ---- ARMORED BEETLE: 0 navy, 1 dark, 2 blue shell, 3 grey head/horn, 4 5 shine, 6 shadow, 7 eye, 8 9 legs
{ const p = pal('beetle');
  D.beetle = {
    head: P(2, 0, pal('beetle', 'head'), [
      '......11',
      '.....133',
      '....1331',
      '..113331',
      '3333331.',
      '333733..',
      '33383...',
      '.366....',
      '.68.....',
    ], [1, 6]),
    body: P(-8, 0, p, [
      '....000....',
      '..0022200..',
      '.045220220.',
      '02222022220',
      '02222022220',
      '02222022220',
      '00000000000',
      '.33.33.33..',
      '.8..8..8...',
    ], [5.5, 9]),
  }; }

// ---- STORM SPRITE: 0 navy, 1 blue, 2 pale, 3 light blue, 4 white face, 6 eyes
// user: 'more spark like the old one': four spark crosses around the ball
// (the spark arms are colour 5: the game's flash pictures turn 5 into white, like the old sprite's sparks)
D.stormSprite = { body: P(-7, 0, pal('stormSprite'), [
  '.............5.',
  '.5...00000..545',
  '515.0233310..5.',
  '.5.023444310...',
  '...034646410...',
  '...034646410...',
  '...034444410.5.',
  '.5.013444110545',
  '545.0111110..5.',
  '.5...00000.....',
], [7.5, 5]) };

// ---- EGG SAC: 0 outline, 1 white, 2 shade, 3 purple veins, 5 red core, 6 web
D.egg_sac = { body: P(-6, 0, pal('egg_sac'), [
  '....0000....',
  '...011120...',
  '..01111120..',
  '.0113113120.',
  '.0131331120.',
  '.0113553120.',
  '.0131331120.',
  '.0211311120.',
  '..01111120..',
  '.0622112260.',
  '060.0000.060',
  '.0........0.',
], [6, 12]) };

// ---- SPIDERLING: 0 outline/legs, 1 body, 2 light, 4 red eyes
// user: the first one 'looks like a dying spider' (front legs pointed UP, back legs lay flat): now every leg starts
// high on the body and arcs DOWN and out, like the old sprite and the big Spider
// session 78, user: 'it doesnt look that all 6 legs are balance' (legs 1 and 2 met at the tip and read as ONE loop, leg 1
// never reached the ground): now 3 clearly separate legs a side, nested arcs one empty pixel apart, every foot on the
// ground and evenly spaced (2 pixels from foot to foot). Each leg runs one pixel under the body so it never detaches.
{ const p = pal('spiderling'), L1 = ['...000', '..0...', '.0....', '0.....', '0.....', '0.....'], L2 = ['..00', '.0..', '0...', '0...'], L3 = ['.0', '0.'];
  D.spiderling = {
    legL1: P(-7, 0, p, L1, [5.5, 0.5]), legL2: P(-5, 0, p, L2, [3.5, 0.5]), legL3: P(-3, 0, p, L3, [1.5, 0.5]),
    legR1: P(2, 0, p, mirror(L1), [0.5, 0.5]), legR2: P(2, 0, p, mirror(L2), [0.5, 0.5]), legR3: P(2, 0, p, mirror(L3), [0.5, 0.5]),
    body: P(-2, 0, p, ['.000.', '01210', '01110', '.010.', '01110', '04140', '.000.'], [2.5, 7]),
  }; }

// ---- IMP SWARMLING: 0 dark red, 1 red, 2 eyes, 3 fangs
{ const p = pal('swarmling');
  D.swarmling = {
    // user: 'looks ugly compared to old': the old imp's wide round head (horns, dark brow, shaded side, 2 fangs)
    // round 3 (user: 'still not good enough', then picked this TALL-EYED version from a picture): the old imp copied feature by feature: 3-wide triangle horns, dark
    // brow band, tall eyes, two fangs INSIDE the face, the dark shaded right third, a body with the same shading
    body: P(-2, 0, p, ['0110', '0..0'], [2, 2]),
    head: P(-4, -2, pal('swarmling', 'head'), [
      '.0....0.',
      '00....00',
      '00000000',
      '01211200',
      '01211200',
      '01131300',
      '.011100.',
    ], [4, 7]),
  }; }

// ---- BONE RAT: 0 outline, 1 bone, 2 red eye, 3 4 nose, 5 feet
{ const p = pal('boneRat');
  D.boneRat = {
    tail: P(-9, -3, pal('boneRat', 'tail'), ['00..', '010.', '.010', '..00'], [4, 4]),
    body: P(-6, 0, p, [
      '.........00...',
      '...0000001100.',
      '..011111011210',
      '.0101010111113',
      '...0101010150.',
      '...0100100....',
      '...050.050....',
    ], [7, 7]),
  }; }

// ---- SHADE WISP: 0 purple outline, 1 purple, 2 dark face, 3 eyes
D.shadeWisp = { body: P(-4, 0, pal('shadeWisp'), [
  '..0......',
  '..010....',
  '.011100..',
  '011222110',
  '012323210',
  '012323210',
  '012222210',
  '001222100',
  '.0011100.',
  '..01100..',
  '...0000..',
  '.....000.',
  '......00.',
], [4.5, 6]) };

// ---- MUSHLING: 0 cap outline, 1 cap, 2 spot, 3 eyes, 4 stalk, 5 brown outline
{ const p = pal('mushling');
  D.mushling = {
    body: P(-3, 0, p, ['54445', '53435', '54445', '.555.'], [2.5, 4]),
    head: P(-5, -3, pal('mushling', 'head'), ['..00000..', '.0112100.', '012111100', '000000000', '.00...00.'], [4.5, 5]),
  }; }

fs.mkdirSync(out, { recursive: true });
for (const [id, parts] of Object.entries(D)) {
  for (const n of Object.keys(parts)) if (!E[id].parts[n]) throw new Error(id + ': no part ' + n);
  fs.writeFileSync(out + id + '.json', JSON.stringify({ id, zoom: 3, options: [{ label: 'New 3x', idea: 'Redrawn with pixels the same size as the Knight, at about the size it has now.', parts }] }, null, 1) + '\n');
}
console.log('wrote', Object.keys(D).length, 'enemies');
