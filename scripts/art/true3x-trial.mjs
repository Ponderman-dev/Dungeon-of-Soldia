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

const slimePal = E.slime.parts.body.art.palette;   // 0 outline, 1 mid-light, 2 body, 3 shine, 4 shine, 5 eyes
const slime = { body: part(0, -4.5, [6.5, 9], slimePal, [
  '....00000....',
  '...0122200...',
  '..034222200..',
  '.01422222000.',
  '.01252225200.',
  '0122522252000',
  '0122222222000',
  '0000000000000',
  '.00000000000.',
]) };

const batPal = E.bat.parts.body.art.palette;        // 0 outline, 1 ear light, 2 face, 3 dark, 4 eyes, 5 fangs
const wingL = ['.00..', '03300', '03333', '03033', '00.00'];
const bat = {
  wingL: part(-5.5, -4.5, [5, 2], batPal, wingL),
  wingR: part(5.5, -4.5, [0, 2], batPal, mirror(wingL)),
  body: part(0, -4, [3.5, 4], batPal, [
    '0.....0',
    '0100020',
    '0222220',
    '3242423',
    '3222223',
    '0152530',
    '.03330.',
    '..000..',
  ]),
};

const spPal = E.spider.parts.body.art.palette;      // 0 outline/legs, 1 shine, 2 body, 3 light, 4 dark, 5 6 red, 7 fangs
const L1 = ['...000', '..00..', '.00...', '00....'];
const L3 = ['..000', '.00..', '00...', '0....'];
const L4 = ['.00', '00.'];
const spider = {
  legL1: part(-6, -6, [5, 0.5], spPal, L1), legL2: part(-6, -4, [5, 0.5], spPal, L1),
  legL3: part(-5.5, -2, [4, 0.5], spPal, L3), legL4: part(-3.5, -1, [2, 0.5], spPal, L4),
  legR1: part(6, -6, [1, 0.5], spPal, mirror(L1)), legR2: part(6, -4, [1, 0.5], spPal, mirror(L1)),
  legR3: part(5.5, -2, [1, 0.5], spPal, mirror(L3)), legR4: part(3.5, -1, [1, 0.5], spPal, mirror(L4)),
  body: part(0, -5.5, [4.5, 11], spPal, [
    '..00000..',
    '.0133220.',
    '013222240',
    '022222240',
    '022222240',
    '002222400',
    '.0022200.',
    '.0525250.',
    '.0122220.',
    '..07070..',
    '...000...',
  ]),
};

fs.mkdirSync(out, { recursive: true });
for (const [id, parts] of Object.entries({ slime, bat, spider })) {
  fs.writeFileSync(out + id + '.json', JSON.stringify({ id, zoom: 3, options: [{ label: 'True 3x', idea: 'Redrawn with fewer, bigger pixels: the same size on screen, pixels the same size as the Knight.', parts }] }, null, 1) + '\n');
  console.log('wrote', id);
}
