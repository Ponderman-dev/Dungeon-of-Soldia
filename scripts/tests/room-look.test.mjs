// Room prop LOOK A (systems/roomLook.js, session 77): props and decorations lose their outer dark outline, inside dark
// lines turn into the floor's dark, colours stay, and decorations cast a 1-pixel shadow.
import fs from 'fs';
import { softenArt, softenDef, shadowCells } from '../../src/systems/roomLook.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const P = r('roomProps.json');
const LOOK = P.look;

const box = { palette: ['0x000000', '0xff0000'], rows: ['0000', '0110', '0010', '0000'] };
const s = softenArt(box, LOOK);
ok('the outer outline is gone', s.rows[0] === '....' && s.rows[3] === '....' && s.rows[1][0] === '.' && s.rows[1][3] === '.');
ok('the colours stay where they were', s.rows[1].slice(1, 3) === '11' && s.palette[1] === box.palette[1]);
ok('a dark line inside the picture becomes the soft floor dark', s.rows[2][1] === '2' && s.palette[2] === LOOK.softLine);
ok('art with no dark colour is left alone', softenArt({ palette: ['0xffffff'], rows: ['00'] }, LOOK).rows[0] === '00');
ok('a shadow cell under each bottom pixel', JSON.stringify(shadowCells(['11', '.1'])) === '[[0,1],[1,2]]');

// Every room prop and decoration, softened: no dark outline pixel left on its edge.
const darkEdge = (art) => {
  const lineMax = Number(LOOK.lineMax);
  const dark = (c) => { const n = Number(c); return Math.max((n >> 16) & 255, (n >> 8) & 255, n & 255) <= lineMax; };
  const at = (x, y) => (art.rows[y] && art.rows[y][x]) || '.';
  return art.rows.some((row, y) => [...row].some((c, x) => c !== '.' && dark(art.palette[parseInt(c, 36)]) && art.palette[parseInt(c, 36)] !== LOOK.softLine
    && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === '.')));
};
const bad = [];
for (const [name, def] of Object.entries(P)) if (def && def.parts) for (const [pn, p] of Object.entries(softenDef(def, LOOK).parts)) if (p.art && darkEdge(p.art)) bad.push(`${name}.${pn}`);
for (const [name, art] of Object.entries(P.decor.sprites)) if (darkEdge(softenArt(art, LOOK))) bad.push(name);
ok('every room prop and decoration ends up with no dark outline', !bad.length, bad.join());

// Room themes (session 77): every decoration a room lists exists; the Mimic room looks like the treasure room.
const missing = [];
for (const [kind, R] of Object.entries(P.decor.rooms)) for (const [name] of R.items || []) if (!P.decor.sprites[name]) missing.push(`${kind}:${name}`);
ok('every room decoration is a drawn sprite', !missing.length, missing.join());
ok('the Mimic room uses the treasure room look (a surprise)', P.decor.rooms.mimic && P.decor.rooms.mimic._same === 'treasure');
