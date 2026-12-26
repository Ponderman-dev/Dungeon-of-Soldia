// THE OCEAN ENEMIES, ROUND 2: the user's picks (jelly B, harpooner B, shark B, angler A, siren A, titan B), 'reduce details
// like 15%': same shapes and sizes, fewer specks, dots, teeth and checks. Letters and helpers: ocean.mjs.
// Usage: node scripts/art/ocean-draw/ocean2.mjs  -> docs/proposals/art-redraw/ocean/looks2.json (A = simpler, B = as picked) + how much calmer each is
import fs from 'node:fs';
import { D, M, P, C, flip, swap, wipe, claw, limb } from './ocean.mjs';
const root = new URL('../../../', import.meta.url).pathname;
const picked = (id, L) => D[id][1].find((o) => o[0] === L)[2];

export const FINAL = {
  lanternJelly: { arms: C(0, ['t..y....yy....y..t', 't..y....yy....y..t', '.t..y...hh...y..t.', '.t..y..hhhh..y..t.', 't..y..hhOOhh..y..t', 't..y..hhOOhh..y..t', '.t..y..hhhh..y..t.', '.t..y...hh...y..t.', '.h..y...uu...y..h.', 'hOh.y...uu...y.hOh', '.h..h........h..h.'], [9, 0]),
    bell: C(-10, M(['......tttt', '...tttuuuu', '..tuiiuuuu', '.tuiuuhhuu', 'tuiuuuhhuu', 'tuuuuuuuuu', 'tuuuu##uuu', 'tyuuu##uuu', 'tyyuuuuuuu', '.tyytyyyty', '..tt.ttt.t'], 'iu'), [10, 11]) },

  harpooner: { body: C(0, wipe(M(['...GGGGG', '.GGhhggg', 'GhhggggZ', 'GhggZZZZ', 'GhgggZZZ', 'GhgggZZg', 'GgggZZgG', 'GGgggggG', 'j00GgggG', 'j09GgggG', '.jGhgggG', '.GhggggG', '.GhggggG', 'GhgggggG', 'GggggggG', '.GGGGGG.', '....xxx.'], 'hg 09'), 8, 10, 13)),
    head: C(-15, M(['.....GGGG', '...GGhhhh', '..Ghhhggg', '..Ghggggg', '.Ghhggggg', '.GhgggGGG', 'GhggGG###', 'GggG#####', 'GgG##uu##', '.GG##iu##', '..G######', '..jKLLKLL', '...KLLKLL', '...KKLLKL', '....KLLKL', '.....KK.K'], 'hg iu')),
    weapon: P(4, 0, ['.....aa....', '....a..q...', '....a..q...', '.....aq....', '..dddaqqq..', '.....aq....', '.....cx....', '.....cx....', '.....cx....', '....vvvv...', '....vvvv...', '.....cx....', '.....cx....', '....jcx....', '...j000j...', '...j099j...', '....jcx....', '.....cx....', '.d...cx...d', 'dd...dq..dq', 'dd...dq..dq', 'd.d..dq.q.q', '..dd.dq.qq.', '..ddddqqqq.', '...ddddqq..', '.....dq....'], [6, 14.5]) },

  reefShark: { body: C(0, wipe(M(['........11333', '..DD..1144333', '.DZZZZD433eee', 'DZZZZD3333eee', '14433D333eeee', '143333133eeee', '143333133eeee', '133331.13eeee', '1333311gggggg', '11433.1GGGGGG', '1.133.1zzzzzz', '.13333.1333zz', '.1O3O313333..', '..O.O.133331.', '.....1433331.', '.....1O3O331.'], '43 ew'), 7, 13, 20)),
    head: C(-14, M(['............1', '...........14', '..........143', '.........1433', '...11111.1433', '.114444411333', '1444333333333', '14h#333333333', '13##333333333', '1333333333333', '.133311333333', '..111..133333', '.......1eeeee', '......13eeeee', '......13#O##O', '......13#####', '......1eO##O#', '.......1eeeee', '........11111'], '43')),
    weapon: P(10, -6, ['....e.....', '....xx....', '...xvcx...', '..xvvccx..', 'exvvvcccxe', '.xvvIIccx.', '.xvvIIccx.', 'exvvvcccxe', '..xvvccx..', '...xvcx...', '....xx....', '....cx....', '....cx....', '...13331..', '...13231..', '....cx....', '....cx....', '....G.....'], [5, 14]) },

  deepAngler: { ...picked('deepAngler', 'A'),
    jaw: P(-6, 0, ['.......................O...', '........O.....O.....O..O...', '........O.....O.....O..O..5', '5......OOO...OOO...OOOOOO75', '75555..77777777777777777765', '.5777557777777777777777765.', '..56777777777777777777665..', '...556667777777777776655...', '......555566666666555......', '..........55555555.........'], [3, 3]),
    body: P(-16, -5, ['..........55............', '........55875...........', '......55887775..........', '.....5888777777755......', '...5558888777777777775..', '..5888777777777777777755', '.588777777777775555777775', '.587777777777755hh577777775', '5877777777777775h##5777777775', '58777777777777755#57777777775', '577777777777777777777777775#5', '577777777777777777755555555.', '5777777777777777555#O##O..O.', '577777777777775###..O..O..O.', '56777777777775##............', '.5677777777775#.............', '.5667777777775..............', '..556677777775..............', '....55666775................', '......5555..................'], [8, 12]),
    fin: P(-12, -6, ['5555.....', '588855...', '.5888775.', '..5888775', '.5888775.', '588855...', '5555.....'], [6, 3]),
    lure: P(0, -19, ['...55555.....', '..555..555...', '.55......55..', '.5........5..', '55........55.', '55.......ghg.', '5.......ghOhg', '........hOOOh', '........ghOhg', '.........ghg.'], [1, 9]) },

  siren: { body: P(-13, 0, ['..........tuuuut........', '.........tuuuuuyt.......', '........tuQIuuQIyt......', '........uuIIVVIIyy......', '.......tu.tuuuyt........', '.......tu.tuuuyt........', '.......tutuuuuyt........', '........tghhhhggG.......', '.........KLLLLLKN.......', '........NLLLLLLKN.......', '........NLL0LL0LKN......', '........NLLLLLLLKN......', '........NLLLLLLLKN......', '.........NLLLLLLKN......', '.N......NLL0LLLKKN......', 'NLN...NNLLLLLLLKN.......', 'NMLNNNLLLLLLLLKN........', '.NMLLLLLLLLLLKN.........', 'NMMLLLL0LLLKKN..........', 'NLLNNKKKKKNNN...........', '.NN..NNNNN..............'], [13, 21]),
    head: C(-13, M(['........O', '.......gh', '...g..ghg', '...gggggg', '...VVGGGG', '..VQQIIII', '.VQQIIIII', '.VQIIIIII', 'VQQIIIuuu', 'VQIIVuuuu', 'VQIVuVVuu', 'yVIVuPOuu', 'uyIVuuuuu', 'iuVVuuuuz', '.yVIVuuuu', '.VQIIVtuu', '.VQIIV.tt', '.VQIIV...', '.VQIV....', 'VQIIV....', 'VQIIV....', 'VQIV.....', '.VIIV....', '..VV.....'], 'QI iu')),
    weapon: P(5, -10, ['..GG......', '.GhgG...GG', '.Gg.GGGGgG', '.Gg..ggggG', '.GgO..O.gG', '.GgO..O.G.', '.GgO..O.G.', '.GgO..OgG.', 'tuuO..gG..', 'tuyGO.gG..', '..GggggG..', '...GGGG...'], [1.5, 9]) },

  coralTitan: { ...picked('coralTitan', 'B'),
    shell: P(-17, -9, ['.................xxx..............', '................xevx..............', '...............xeevx...I..........', '..............xeevvcx..I..........', '.............xxxxccx..III.I.......', '............xeeexxxx..QIIII.......', '...........xeeeevvcx..QIII........', '..........xeeeevvvccx..QI.........', '..g.g.....xeevvvvcccx..QI.........', '..ggg....xxxxxvvccxxxx.VV.........', '...gg...xeeeexxxxxxvccxVV.........', '...gg..xeeeeeeevvvvvcccxx.........', '...gGGxeeeeeeevvvvvvvcccx.........', '....GxeeeeeeevvvvvvvvcccccxI......', '....xeeeeeeevvvvvvvvvvccccxI......', '....xeeeeeevvvvvvvvvvvccccxx......', '...xxxxxxevvvvvvvvvvcccxxxx.......', '..xeeeeexxxxxxxxxxxxxxxxcccx......', '.xeeeeeeeeevvvvvvvvvvvvccccx......', '.xeeeeeeevvvvvvvvvvvvvvvcccx......', 'xeeeeeevvvvvvvvvvvvvvvvvccccx.....', 'xeeeeevvvvvvvvvvvvvvvvvvccccx.....', 'xeeeevvvvvvvxxxxxxxxvvvvccccx.....', 'xeeevvvvvxxxxxxxxxxxxxvvccccx.....', '.xeevvvvxxxxxxxxxxxxxxxvcccx......', '.xxevvvxxxxxxxxxxxxxxxxxccxx......', '..xxxxxxxxxxxxxxxxxxxxxxxxx.......'].map((r) => r.replace(/xI\./, 'x..')), [15, 27]),
    body: C(-3, M(['....DDDDDDDD', '..DDZXXZZZZZ', '.DZXXZZZZZZZ', '.DZZZZZDDZZZ', '.DZZZZZZDDZZ', '.DZZzzzzzzzz', '.DzzzzDDDDDD', '..DzzD##O##O', '..DzzD#O##O#', '...DzDOODOOD', '....DDzDDDDD', '......DDDDDD'], 'XZ')),
    clawL: P(-28, -9, ['.....DDD........', '...DDZZZD...DD..', '..DZXXZzD..DZzD.', '.DZXXZzD...DZzzD', 'DZXXZzzD...DZzzD', 'DZXZzzO..OZZzzzD', 'DZXZzzD..DZZzzzD', 'DZXZzzzOOZZzzzzD', 'DZZZzzzZZZzzzzzD', 'DZZZzzzzzzzzzzzD', '.DZZZzzzzzzzzzD.', '..DZZzzzzzzzDD..', '...DDzzzzzDD....', '.....DDzzzzD....', '.......DZzzzD...', '........DDDDD...'], [11, 15]) },
};

// how busy a drawing is: neighbouring pixels of different colours, per part
const busy = (parts) => Object.values(parts).reduce((s, p) => { const R = p.art.rows; R.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; for (const n of [r[x + 1], R[y + 1]?.[x]]) if (n && n !== '.' && n !== c) s++; })); return s; }, 0);
const PICK = { lanternJelly: 'B', harpooner: 'B', reefShark: 'B', deepAngler: 'A', siren: 'A', coralTitan: 'B' };
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const list = Object.entries(FINAL).map(([id, parts]) => { const old = picked(id, PICK[id]);
    console.log(id, busy(old), '->', busy(parts), Math.round((1 - busy(parts) / busy(old)) * 100) + '% calmer');
    return { id, name: D[id][0], note: 'ocean2_' + id, zoom: 3, options: [{ label: 'A', idea: 'Simpler: fewer small details.', parts }, { label: 'B', idea: 'As you picked it.', parts: old }] }; });
  fs.writeFileSync(root + 'docs/proposals/art-redraw/ocean/looks2.json', JSON.stringify(list, null, 1) + '\n');
}
