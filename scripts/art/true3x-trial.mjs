// TRUE 3x TRIAL (session 77, user: every enemy should fit 3x pixels, "let's try A first"): the fine-pixel (2x)
// enemies redrawn by hand with fewer, bigger pixels so they are the SAME size on screen at 3x. Trial of 3.
// Writes option files (review page: TRIAL3X=<dir>). Usage: node scripts/art/true3x-trial.mjs
import fs from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const E = JSON.parse(fs.readFileSync(root + 'src/data/enemies.json', 'utf8'));
const out = root + 'docs/proposals/art-redraw/true3x/';
const part = (x, y, anchor, palette, rows) => {
  const w = rows[0].length; for (const r of rows) if (r.length !== w) throw new Error('row width: ' + r);
  return { x, y, w, h: rows.length, anchor, art: { palette, rows } };
};
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

// Round 2 (user: "add slight pixels so it does not look horrible"): true 3x, a LITTLE bigger on screen than now
// (about 15-20%), so there is room for the old details: 2x2 eyes, the shine, ears, separate legs.
const slimePal = E.slime.parts.body.art.palette;   // 0 outline, 1 light edge, 2 body, 3 shine, 4 shine, 5 eyes
const slime = { body: part(0, -5.5, [8, 11], slimePal, [
  '......0000......',
  '....00122000....',
  '...0122222200...',
  '..034222222000..',
  '.01422222220000.',
  '.01225522552000.',
  '.01225522552000.',
  '0122222222220000',
  '0122222222220000',
  '0000000000000000',
  '.00000000000000.',
]) };

const batPal = E.bat.parts.body.art.palette;        // 0 outline, 1 ear light, 2 face, 3 dark, 4 eyes, 5 fangs
// bat round 3 (user: the redraw lost the old bat's character): the OLD bat's own shapes kept, one size down:
// tall pointed ears, 1x2 eyes set wide, cheeks, two fangs, the swept wing with its scalloped lower edge.
const wingL = ['..00..', '.03300', '033333', '033333', '030333', '000303', '.0.000'];
const bat = {
  wingL: part(-7.5, -4.5, [6, 3], batPal, wingL),
  wingR: part(7.5, -4.5, [0, 3], batPal, mirror(wingL)),
  // user: 'make the bat face a bit wider': the old bat's 9-wide face (eyes set wide apart), one row shorter
  body: part(0, -5, [4.5, 5.5], batPal, [
    '.0.....0.',
    '010...020',
    '012000220',
    '022222220',
    '324222423',
    '324222423',
    '322222223',
    '015222530',
    '.0333330.',
    '..00000..',
  ]),
};

const spPal = E.spider.parts.body.art.palette;      // 0 outline/legs, 1 shine, 2 body, 3 light, 4 dark, 5 6 red, 7 fangs
const LEG = ['....00', '...0..', '..0...', '.0....', '0.....'];
const L4 = ['..0', '.0.', '0..'];
const spider = {
  legL1: part(-7.5, -8.5, [5.5, 0.5], spPal, LEG), legL2: part(-7.5, -5.5, [5.5, 0.5], spPal, LEG),
  legL3: part(-7.5, -2.5, [5.5, 0.5], spPal, LEG), legL4: part(-6, -1.5, [2.5, 0.5], spPal, L4),
  legR1: part(7.5, -8.5, [0.5, 0.5], spPal, mirror(LEG)), legR2: part(7.5, -5.5, [0.5, 0.5], spPal, mirror(LEG)),
  legR3: part(7.5, -2.5, [0.5, 0.5], spPal, mirror(LEG)), legR4: part(6, -1.5, [0.5, 0.5], spPal, mirror(L4)),
  body: part(0, -6, [4.5, 12], spPal, [
    '..00000..',
    '.0133220.',
    '013322240',
    '013222240',
    '022222240',
    '022222240',
    '002222400',
    '.0022200.',
    '.0552550.',
    '.0652650.',
    '.0222220.',
    '..07070..',
  ]),
};

fs.mkdirSync(out, { recursive: true });
for (const [id, parts] of Object.entries({ slime, bat, spider })) {
  fs.writeFileSync(out + id + '.json', JSON.stringify({ id, zoom: 3, options: [{ label: 'New 3x', idea: 'Redrawn with pixels the same size as the Knight, and a little bigger on screen than now so the details fit.', parts }] }, null, 1) + '\n');
  console.log('wrote', id);
}
