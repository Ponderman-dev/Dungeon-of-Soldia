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

// Round 4 (user: "now try to reduce size, tastefully"): true 3x, back to about the size they have now
// (slime 42x30 screen px vs 40x26 now, bat 54x27 vs 46x22, spider 57x33 vs 54x34), keeping what made round 3 work:
// 2x2 slime eyes + shine, the bat's wide face with tall eyes and corner fangs, 4 separate spider legs a side.
const slimePal = E.slime.parts.body.art.palette;   // 0 outline, 1 light edge, 2 body, 3 shine, 4 shine, 5 eyes
const slime = { body: part(0, -5, [7, 10], slimePal, [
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
]) };

const batPal = E.bat.parts.body.art.palette;        // 0 outline, 1 ear light, 2 face, 3 dark, 4 eyes, 5 fangs
const wingL = ['..00.', '.0330', '03333', '03333', '03033', '0.000'];
const bat = {
  wingL: part(-6.5, -5, [5, 2], batPal, wingL),
  wingR: part(6.5, -5, [0, 2], batPal, mirror(wingL)),
  body: part(0, -5, [4, 5.5], batPal, [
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
  ]),
};

const spPal = E.spider.parts.body.art.palette;      // 0 outline/legs, 1 shine, 2 body, 3 light, 4 dark, 5 6 red, 7 fangs
const LEG = ['...00', '..0..', '.0...', '0....'];
const L4 = ['..0', '.0.', '0..'];
const spider = {
  legL1: part(-7, -9, [4.5, 0.5], spPal, LEG), legL2: part(-7, -6, [4.5, 0.5], spPal, LEG),
  legL3: part(-7, -3, [4.5, 0.5], spPal, LEG), legL4: part(-6, -1.5, [2.5, 0.5], spPal, L4),
  legR1: part(7, -9, [0.5, 0.5], spPal, mirror(LEG)), legR2: part(7, -6, [0.5, 0.5], spPal, mirror(LEG)),
  legR3: part(7, -3, [0.5, 0.5], spPal, mirror(LEG)), legR4: part(6, -1.5, [0.5, 0.5], spPal, mirror(L4)),
  body: part(0, -5.5, [4.5, 11], spPal, [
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
  ]),
};

fs.mkdirSync(out, { recursive: true });
for (const [id, parts] of Object.entries({ slime, bat, spider })) {
  fs.writeFileSync(out + id + '.json', JSON.stringify({ id, zoom: 3, options: [{ label: 'New 3x', idea: 'Redrawn with pixels the same size as the Knight, at about the size it has now.', parts }] }, null, 1) + '\n');
  console.log('wrote', id);
}
