// NEREZZA'S SMALL CREATURES (floor 180, user 2026-12-31: 'Try add 2 new small creatures'): THREE to choose two from, for the rows
// that come out of her portals. Typed by hand like the other ocean enemies (letters = ocean.mjs LETTERS), an edge = the part's own colour one
// step darker, few pictures (minions). Usage: node scripts/art/ocean-draw/feeders.mjs   -> docs/proposals/art-redraw/ocean/feeders.json
import fs from 'node:fs';
import { C, P, M, flip } from './ocean.mjs';
import { build } from '../anim-kit.mjs';

const more = (p, ...rows) => { // extra pictures of the same size and colours
  const pal = p.art.palette;
  p.frames = rows.map((r) => { const q = P(0, 0, r); if (q.w !== p.w || q.h !== p.h) throw new Error(`picture ${q.w}x${q.h}, not ${p.w}x${p.h}`);
    const map = q.art.palette.map((c) => { let k = pal.indexOf(c); if (k < 0) k = pal.push(c) - 1; return k.toString(36); });
    return q.art.rows.map((l) => [...l].map((c) => (c === '.' ? c : map[parseInt(c, 36)])).join('')); });
  return p;
};
const loop = (length, n, pose) => ({ length, keys: Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, 'ease', pose(Math.sin((i / n) * 2 * Math.PI), i % n)]) });

// 1. PEARL CRAB: a small red crab that carries a shell with a pearl on its back. Front of the row.
function crab() {
  const legs = M(['.DD.......', 'DzD.......', 'D..DDzz...', '..DzD.DDz.', '..D...D.Dz']), legs2 = M(['..DD......', '.DzD......', '.D.DDzz...', '.DzD..DDz.', '..D....DDz']);
  const claw = ['.DD..D.', 'DZXDDZD', 'DZZD.ZD', 'DzZZZzD', '.DzzzD.', '..DzD..', '...DzD.'];
  const parts = {
    legs: more(C(0, legs, [10, 0]), legs2),
    shell: C(-8, M(['.....VV', '...VVQQ', '..VQOQI', '.VQOQVQ', '.VQQVQI', 'VQQIVQI', 'VQIIVII', 'VVVVVVV'], 'OQ'), [7, 8]),
    body: C(-2, M(['...DDzzzz', '.DDZZZZZZ', 'DZXXZZZZZ', 'DZXZOOZZZ', 'DZZZO#ZZZ', 'DzZZO#ZZX', '.DzzZZZDD', '..DDzzzzz', '....DDDDD'], 'Xz'), [9, 8]),
    clawL: P(-15, -5, claw, [5, 6]), clawR: P(8, -5, flip(claw), [1, 6]),
  };
  const walk = (len, k) => build(parts, loop(len, 4, (s, i) => ({ Y: i % 2 ? -k : 0, legs: [0, 0, i % 2 ? k : 0, i % 2], clawL: [-7 * s * k, 0, 0], clawR: [-7 * s * k, 0, 0], shell: [2 * s * k, 0, 0] })));
  return { parts, anims: { idle: walk(1200, 0.5), walk: walk(420, 1) } };
}
// 2. SPITTING SEAHORSE: stands up in the water, face to the player, a gold crest like a little crown. Back of the row, spits water.
function seahorse() {
  const body = ['....tuuuut....', '...tuihhuut...', '..tuihhhhuut..', '..tuuggggyut..', '..tuihhhhuyt..', '..tuuggggyyt..', '...tuhhhhyt...', '...tuuggyyt...', '....tuhhyt....', '....tuuyyt....', '.....tuyt.....', '.ttt.tuyt.....', 'tuuyttuyt.....', 'tyttyuyyt.....', 'tuyuyyyt......', '.tttttt.......'];
  const curl = [...body.slice(0, 10), '.....tuyt.....', '.....tuyt.ttt.', '.....tuyttyuut', '.....tuyuyttyt', '......tuyyyuyt', '.......tttttt.'];
  const fin = ['.GG..', 'GhhG.', 'GggGh', 'GhhgG', 'GgGgg', '.GG.G'];
  const parts = {
    finL: P(-9, -8, fin, [5, 3]), finR: P(4, -8, flip(fin), [0, 3]),
    body: more(C(0, body, [7, 8]), curl),
    head: C(-14, M(['......G', '..G..Gh', '..gG.Gg', '..GhGgg', '...tttt', '.Gtuiuu', 'GhtuuuuG'.slice(0, 7), 'GgOO#uu', '.GOO#uu', '..tuuuu', '...tuui', '....tui', '....tuu', '....tu#', '.....tt'], 'iu'), [7, 13]),
  };
  const swim = (len, k) => build(parts, loop(len, 4, (s, i) => ({ Y: -1.5 * k * s, body: [0, 0, 0, i > 1 ? 1 : 0], head: [3 * s * k, 0, 0], finL: [i % 2 ? 14 : -8, 0, 0], finR: [i % 2 ? -14 : 8, 0, 0] })));
  return { parts, fly: 10, anims: { idle: swim(1100, 0.7), walk: swim(560, 1.2) } };
}
// 3. PUFFER: a round little fish that swells up when it is angry.
function puffer() {
  const calm = ['...................', '...................', '.....G..G..G..G....', '....GgGGgGGgGGgG...', '...GgghhgggggggG...', '..GghhggcggcggggG..', '.GghggggggggggggGG.', '.Ggg.OOOgggOOO.ggG.', '.GggO##OgggO##OggG.', '.GggO##OgggO##OggG.', '.GggOOOOZZZOOOOggG.', '..GeeeeZ###ZeeeeG..', '..wOeeeeZZZeeeOew..', '...weeeeeeeeeeew...', '....wweeeeeeeww....', '......wwwwwww......', '...................', '...................'].map((r) => r.replace(/\.OOOgggOOO\./, 'gOOOgggOOOg'));
  const big = ['.......G...G.......', '...G..GgG.GgG..G...', '..GgGGgggGgggGGgG..', '...GgghhgggggggG...', '.GGghhhgcggcggggGG.', 'GggghggggggggggggG.', '.GgggggggggggggggG.', 'GggOOOOgggOOOOgggGG', 'GggO##OgggO##OggggG', 'GggO##OgggO##OgggGG', '.GgOOOOZZZOOOOgggG.', 'wweeeeZ###ZeeeeeeW.', '.weOeeeZZZeeeOeeww.', 'wweeeeeeeeeeeeeeeww', '.wweeeeeeeeeeeeew..', '...weeeeeeeeeeew...', '..w.wweeeeeeeww.w..', '......w..w..w......'].map((r) => r.replace('W', 'w'));
  const fin = ['.GG.', 'GZXG', 'GzZZ', 'GZXG', '.GG.'];
  const parts = {
    finL: P(-12, -7, fin, [4, 2]), finR: P(8, -7, flip(fin), [0, 2]),
    body: more(C(0, calm, [9, 9]), big),
  };
  const swim = (len, k) => build(parts, loop(len, 4, (s, i) => ({ Y: -1.5 * k * s, body: [2 * s, 0, 0, i === 1 ? 1 : 0], finL: [i % 2 ? 22 : -14, i === 1 ? -1 : 0, 0], finR: [i % 2 ? -22 : 14, i === 1 ? 1 : 0, 0] })));
  return { parts, fly: 14, anims: { idle: swim(1600, 0.8), walk: swim(720, 1.2) } };
}
const LIST = [['pearlCrab', '1', 'Pearl Crab', 'Walks in front and pinches. It carries a shell with a pearl. Small hits, but it stands in the way.', crab()],
  ['spitSeahorse', '2', 'Spitting Seahorse', 'Floats at the back of the row and spits water at your heroes from far away.', seahorse()],
  ['puffer', '3', 'Puffer', 'Swims at your heroes and swells up. When it dies it pops and hurts everyone close by, her creatures too.', puffer()]];
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/ocean/feeders.json', import.meta.url), JSON.stringify(LIST.map(([id, no, name, idea, d]) => ({ id, no, name, idea, fly: 0, ...d }))));
console.log(LIST.map((l) => l[2]).join(', '));
