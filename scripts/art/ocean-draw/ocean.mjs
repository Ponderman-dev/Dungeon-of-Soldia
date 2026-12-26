// THE OCEAN ENEMIES (floors 120+, the Kraken's waters): looks to pick from, DRAWN BY HAND as rows of letters (one letter
// = one colour). User rules: no dark outline (an edge = a slightly darker shade of the part's own colour), no simple
// shapes, true 3x pixels, big and grand (end game), no holy.
// Usage: node scripts/art/ocean-draw/ocean.mjs   -> docs/proposals/art-redraw/ocean/looks.json (a list for LOOKS= of make-anim-review.mjs)
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url).pathname;
export const LETTERS = {
  '#': '1a1020', O: 'f4f2ea', // pupil / mouth, white
  t: '3f7d8c', y: '5fa3b0', u: 'a4dfe4', i: 'd2f2f0', // sea skin
  1: '34587e', 2: '4a7ba6', 3: '6ea3c8', 4: 'a0cbe0', // shark
  5: '46438a', 6: '5b59a8', 7: '7675c6', 8: 'a3a1e4', // deep-sea indigo
  j: '44786a', 9: '66a08a', 0: '94caae', // drowned skin
  w: 'b8ac90', e: 'efe6cf', // belly, bone
  V: 'a8326e', I: 'e0559a', Q: 'f79cc6', // pink
  D: '9a2c36', z: 'c8403a', Z: 'f07850', X: 'ffb48c', // coral
  G: 'b86a1e', g: 'f2b63c', h: 'ffe880', // gold
  x: '7a4e2e', c: 'a87a48', v: 'c9a77c', // wood, rope
  P: '55368c', p: '6a45ae', o: '8a60cc', l: 'b497e8', // purple
  N: '3a7040', K: '4f8f3a', L: '8cc24a', M: 'c8e87a', // kelp
  E: '2f4596', b: '3b5fc4', n: '6f9bea', m: '9ab8ea', // blue cloth
  q: '6a7290', a: '8e96ac', d: 'c4cad8', // steel
};
export const swap = (rows, pairs) => { const m = Object.fromEntries(pairs.split(' ').map((p) => [p[0], p[1]])); return rows.map((r) => [...r].map((c) => m[c] || c).join('')); };
export const flip = (rows) => { const w = Math.max(...rows.map((r) => r.length)); return rows.map((r) => [...r.padEnd(w, '.')].reverse().join('')); };
// the left half, typed up to the middle -> the whole picture; `pairs` = the shade the right half gets (light from the left)
export const M = (rows, pairs = '') => { const w = Math.max(...rows.map((r) => r.length)); const L = rows.map((r) => r.padStart(w, '.')); const R = flip(pairs ? swap(L, pairs) : L); return L.map((r, i) => r + R[i]); };
// a part from its LEFT and BOTTOM edge (0 = the middle / the ground); anchor in its own pixels
export const P = (left, bottom, rows, anchor) => {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length, palette = [];
  const out = rows.map((r) => [...r.padEnd(w, '.')].map((c) => { if (c === '.') return '.'; if (!LETTERS[c]) throw new Error('letter ' + c + ' in ' + r);
    let k = palette.indexOf('0x' + LETTERS[c]); if (k < 0) k = palette.push('0x' + LETTERS[c]) - 1; return k.toString(36); }).join(''));
  return { x: left + w / 2, y: bottom - h / 2, w, h, anchor: anchor || [w / 2, h], art: { palette, rows: out } };
};
export const C = (bottom, rows, anchor) => P(-Math.floor(Math.max(...rows.map((r) => r.length)) / 2), bottom, rows, anchor); // centred
const rep = (r, n) => Array(n).fill(r);
// blank columns `from`.. of rows a..b (the weapon hand is drawn with the weapon, so the body has none on that side)
export const wipe = (rows, a, b, from) => rows.map((r, i) => (i >= a && i <= b ? r.slice(0, from).padEnd(r.length, '.') : r));

export const D = {};
// ================= 1. LANTERN JELLY (120+, small, in groups; flies): stings those who hit it =================
D.lanternJelly = ['Lantern Jelly (floor 120, small)', [
  ['A', 'Pink bell with a glowing lamp inside, frilly rim, two thick lacy arms and thin stingers.', {
    arms: C(0, ['I...uQ..QIIQ..Qu...I', 'I...uQ..QIIQ..Qu...I', '.I..Qu..IQQI..uQ..I.', '.I...Qu.QIIQ.uQ...I.', 'I...uQ..IQQI..Qu..I.', 'I..uQ...QIIQ..uQ...I', '.I..Qu...QI..uQ...I.', '....uQ..QI...Qu.....', '...u.....Q....u.....'], [10, 0]),
    bell: C(-8, M(['.....VVVV', '...VVQQQQ', '..VQOQIII', '.VQOQIIhh', '.VQQIIhhO', 'VQQIIhhOO', 'VQIIIhhOO', 'VQI##Ihhh', 'VQI##IIhh', 'VQIIIIIII', 'VIVIIVIIV', 'uVuVVuVVu', '.u.u..u..'], 'OI QI IV'.replace('OI ', '').replace(' IV', '')), [9, 13]) }],
  ['B', 'Wide sea-blue cap with yellow spots, a hanging lantern in the middle, sparks at the ends of its stingers.', {
    arms: C(0, ['t..y..u.yy.u..y..t', 't..y..u.yy.u..y..t', '.t..y.uyhhyu.y..t.', '.t..y.yhOOhy.y..t.', 't..y..yhOOhy..y..t', 't..y...yhhy...y.t.', '.t..y...yy...y..t.', '.h..y...uu...y..h.', 'hOh..h..yu..h..hOh', '.h..hOh..y.hOh..h.', '.....h......h.....'], [9, 0]),
    bell: C(-10, M(['......tttt', '...tttuuuu', '..tuiiuuuu', '.tuiuuhhuu', 'tuiuuuhhuu', 'tuuuuuuuuu', 'tuhhu##uuu', 'tyhhu##uuu', 'tyyuuuuuuu', '.tytyyytyy', '..t.ttt.tt'], 'iu'), [10, 11]) }],
]];

// ================= 2. DROWNED HARPOONER (120+): drags the back hero to the front =================
const harpoon = ['....d....', '...dda...', '...dda...', '..ddda...', '.dd.daa..', 'dd..d.aa.', 'd..OxO.a.', '...vOv...', '...OvO...', '...cxv...', '...cx.v..', '...cx..v.', '...cx..v.', '...cx.v..', '..jcxv...', '.j000j...', '.j099j...', '..jcx....', ...rep('...cx....', 9), '...x.....'];
D.harpooner = ['Drowned Harpooner (floor 120)', [
  ['A', 'Drowned captain: a big blue three-cornered hat with gold trim, a seaweed beard, long rotten coat with barnacles, a barbed harpoon on a rope.', {
    body: C(0, wipe(M(['...EEEEE', '.EEnbbgO', 'EnnbbEgO', 'EnbbbEge', 'EnbbbbEw', 'EbOdbbEw', 'EbdObbGG', 'EEbbbbGh', 'j00EbbGG', 'j09EbbEj', '.jEnbbEx', '.EnbbbEx', '.EbbbbEx', 'EnbbEbEx', 'EbEbE.xx', 'E.E..xxx'], 'nb'), 8, 10, 13)),
    head: C(-14, M(['......EEE', '....EEnnb', '...Ennbbb', 'g..Enbbbb', 'EgEnbbbOO', 'EnggbbO#O', '.EnbggbOO', '..EEbbggg', '...jEEEEE', '...j00000', '...j0##00', '..jj0#h00', '..j0900##', '...jKLKKL', '...KLKLKK', '...KKLKLL', '....KLKKL', '....L.KLK', '.......K.'], 'nb 09')),
    weapon: P(6, 0, harpoon, [4, 15.5]) }],
  ['B', 'Old fisherman: a yellow storm hat and long raincoat, only two cold eyes and a beard of seaweed, a starfish on his chest, a ship anchor as his hook.', {
    body: C(0, wipe(M(['...GGGGG', '.GGhhggg', 'Ghhggggz', 'Ghgggggz', 'GhgggzZZ', 'GhggggzZ', 'GggggzZz', 'GGgggzgg', 'j00GgggG', 'j09GgggG', '.jGhgggG', '.GhggggG', '.GhggggG', 'GhgggGgG', 'GggGgggG', '.GG.GGG.', '....xxx.'], 'hg 09'), 8, 10, 13)),
    head: C(-15, M(['.....GGGG', '...GGhhhh', '..Ghhhggg', '..Ghggggg', '.Ghhggggg', '.GhgggGGG', 'GhggGG###', 'GggG#####', 'GgG##uu##', '.GG##iu##', '..G######', '..jKLKLKL', '...KLKKLK', '...LKLKKL', '...K.LKLK', '......K.L'], 'hg iu')),
    weapon: P(4, 0, ['.....aa....', '....a..q...', '....a..q...', '.....aq....', '..dddaqqq..', '.....aq....', '.....cx....', '.....cx....', '.....cx....', '....vOvO...', '....OvOv...', '.....cx.v..', '.....cx..v.', '....jcx..v.', '...j000j.v.', '...j099jv..', '....jcx....', '.....cx....', '.d...cx...d', 'dd...dq..dq', 'dda..dq..aq', 'd.a..dq.a.q', '..da.dq.aq.', '..ddadqaaq.', '...ddddaq..', '.....dq....'], [6, 14.5]) }],
]];

// ================= 3. REEF SHARK (130+): attacks faster for every hero under half health =================
const coralBlade = ['.....D...', '....DZD..', '.D..DZzD.', 'DZD.DXzD.', '.DZDDXzD.', '..DZZXzD.', '...DZXzDD', '....DXzZD', '....DXzD.', '.DD.DXzD.', '.DZDDXzD.', '..DZZXzDD', '...DZXzZD', '....DXzD.', '...DDXzDD', '..GgggggG', '....cxc..'];
D.reefShark = ['Reef Shark (floor 130)', [
  ['A', 'Shark warrior: tall back fin, pale jaw full of teeth, thick arms with fins, a kelp belt and a jagged blade of red coral.', {
    body: C(0, wipe(M(['....11111333', '..1144433eee', '.1443333eeee', '14433333eeee', '1433313eeeee', '1433313eeeew', '133331.3eeee', '1333311KKKKK', '11433.1LKLKL', '1.133.1K.LKK', '.13333.33KL3', '.1O3O31333.3', '..O.O.13331.', '......13331.', '.....143331.', '.....1O3O31.'], '43 LK ew'), 6, 12, 18)),
    head: C(-14, M(['.........1', '........14', '........13', '.......143', '......1433', '....114333', '...1443333', '..14433333', '..14333333', '.144hh#333', '.143h##333', '.133333322', '1433eeeeee', '13eeOwOwOw', '13e#O#O#O#', '13e#######', '.1eO#O#O#O', '.1eeOeOeOe', '..11eeeeee', '....111111'], '43 32'.split(' ')[0])),
    weapon: P(9, -7, [...coralBlade, '...13331.', '...13231.', '....xx...', '....G....'], [5, 17.5]) }],
  ['B', 'Hammerhead: a wide hammer-shaped head with an eye at each end, coral growing over its shoulders, a heavy club made of a spiked shell.', {
    body: C(0, wipe(M(['.....Z..11333', '.Z.ZDZ1144333', '.DZDZZZ433eee', '1DzZZZ3333eee', '1443ZD333eeee', '143333133eeee', '143333133eeew', '133331.13eeee', '1333311ggGggG', '11433.1GzGGzG', '1.133.1zz33zz', '.13333.1333z3', '.1O3O313333..', '..O.O.133331.', '.....1433331.', '.....1O3O331.'], '43 ew'), 7, 13, 20)),
    head: C(-14, M(['............1', '...........14', '..........143', '.........1433', '...11111.1433', '.114444411333', '1444333344433', '14h#333333333', '13##333333333', '1333322333333', '.133211332232', '..111..133333', '.......1eeeee', '......13eOeOe', '......13O#O#O', '......13#####', '......1eO#O#O', '.......1eeeee', '........11111'], '43')),
    weapon: P(10, -6, ['....e.....', '...xex....', '.e.xvx..e.', '.xexvcxex.', '..xvvccx..', '.xvvIvccx.', 'exvIIIccxe', '.xvvIvccx.', '.xvvvcccx.', 'eexvvccxe.', '..exvcx.e.', '...xvx....', '....cx....', '...13331..', '...13231..', '....cx....', '....cx....', '....G.....'], [5, 14]) }],
]];

// ================= 4. DEEP ANGLER (140+, swims in the air): blinds with its light, bites the weakest =================
D.deepAngler = ['Deep Angler (floor 140)', [
  ['A', 'From the side: a giant open jaw of needle teeth, a small angry eye, ragged fins, its light hanging on a long stalk in front of its face.', {
    tail: P(-22, -5, ['55......', '5755....', '58775...', '.587755.', '..587775', '...57777', '..567777', '.566775.', '5667555.', '56655...', '555.....'], [8, 5]),
    throat: P(0, -5, ['....DDDDDDDD....', '..DDDDDDDDDDDD..', '.DDDDDDDDDDD....', 'DDDDDDDDDDD.....', 'DDDDDDDDDD......', 'DDDDDDDDD.......'], [0, 6]),
    jaw: P(-6, 0, ['.......................O...', '.................O...O.O.O.', '...........O..O..O.O.O.O.O5', '5......O...O.OO..OOO.OOOO75', '75555..O.O.OOOOOOOOOOOOO765', '.577755OOOOO77777777777765.', '..56777777777777777777665..', '...556667777777777776655...', '......555566666666555......', '..........55555555.........'], [3, 3]),
    body: P(-16, -5, ['.........55..5..........', '......5.5785575.........', '.....575587577755.......', '.....5877777777775555...', '...5558888777777777775..', '..5888777777777777777755', '.588777777777775555777775', '.587777777777755hh577777775', '5877777777777775h##5777777775', '58777777777777755#57777777775', '577777677777777777777777775#5', '577776667777777777755555555.', '5777766677777777555#O#O.O.O.', '577777677777775###.O.O..O...', '56777777777775##...O........', '.5677777777775#.............', '.5667777777775..............', '..556677777775..............', '....55666775................', '......5555..................'], [8, 12]),
    fin: P(-12, -6, ['5555.....', '588855...', '.5888875.', '..5788885', '.5888875.', '588855...', '5555.....'], [6, 3]),
    lure: P(0, -19, ['...55555.....', '..577..755...', '.55......75..', '.5........5..', '57........75.', '57.......ghg.', '5.......ghOhg', '........hOOOh', '........ghOhg', '.........ghg.'], [1, 9]) }],
  ['B', 'From the front: a round monster that is almost all mouth, small glowing eyes, spiny fins, its light swinging right above its teeth.', {
    finL: P(-23, -8, ['5......5.', '55...558.', '.5755877.', '..587777.', '555877777', '587777777', '.55577777', '...566777', '..565566.', '.55..55..'], [9, 5]),
    finR: P(14, -8, flip(swap(['5......5.', '55...558.', '.5755877.', '..587777.', '555877777', '587777777', '.55577777', '...566777', '..565566.', '.55..55..'], '87 76')), [0, 5]),
    body: C(0, M(['...........5..55', '........5.558558', '.......5755887588', '......58888877777', '....55887777777777', '...588777777777777', '..5887755577777777', '..587755hh57777777', '.5877775h##5777777', '.58777775555777755', '587777777777755555', '587777555555O##O##', '58775O##O##O##O##O', '5775#O##O##O##O###', '5775#O##O#########', '57765#############', '57765##O##########', '577765#O##O##O####', '.57765#O#OO##O##O#', '.577665OOOOO#OO#OO', '..577665555OOOOOOO', '...577766665555555', '....55777777777777', '......555566666666', '..........55555555'], '87')),
    lure: P(-2, -22, ['....5555....', '...57..755..', '..57.....75.', '..5.......5.', '.57......ghg', '.5......ghOhg', '........hOOOh', '........ghOhg', '.........ghg'], [1, 8]) }],
]];

// ================= 5. SIREN (150+): her song turns one hero against the squad =================
D.siren = ['Siren (floor 150)', [
  ['A', 'The Kraken\'s singer: long pink hair, fin ears, a pearl crown, a golden harp, her sea-green tail curled beside her.', {
    body: P(-13, 0, ['..........tuuuut........', '.........tuuuuuyt.......', '........tuIIuuIIyt......', '........uuIQIIQIyy......', '.......tu.VIuuIV........', '.......tu.tuuuyt........', '.......tutuuuuyt........', '........tghhhhggG.......', '.........K0LL0LKN.......', '........N0LLLLLKN.......', '........NLL0LL0LKN......', '........NLLLLLLLKN......', '........NLL0LL0LKN......', '.........NLLLLLLKN......', '.N......N0LL0LLKKN......', 'NLN...NNLLLLLLLKN.......', 'NMLNNN0LL0LL0LKN........', '.NMLLLLLLLLLLKN.........', 'NMMLLLL0LL0KKN..........', 'NLLNNKKKKKNNN...........', '.NN..NNNNN..............'], [13, 21]),
    head: C(-13, M(['........O', '....O..gh', '....g.ghg', '...ggggQg', '...VVGGGG', '..VQQIIII', '.VQQIIIII', '.VQIIIIuI', 'VQQIIIuuu', 'VQIIVuuuu', 'VQIVuVVuu', 'yVIVuPOuu', 'uyIVuuuuu', 'iuVVIuuuz', '.yVIVuuuu', '.VQIIVtuu', '.VQIIV.tt', '.VQIIV...', '.VQIV....', 'VQIIV....', 'VQIIV....', 'VQIV.....', '.VIIV....', '..VV.....'], 'QI iu').map((r) => r)),
    weapon: P(5, -10, ['..GG......', '.GhgG...GG', '.Gg.GGGGhG', '.Gg..ggghG', '.GgO.O.OgG', '.GgO.O.OG.', '.GgO.O.OG.', '.GgO.O.gG.', 'tuuO.OgG..', 'tuyGO.gG..', '..GggggG..', '...GGGG...'], [1.5, 9]) }],
  ['B', 'Deep-sea lady: long golden hair with a coral crown, a violet scaled tail coiled under her like a throne, singing through a big sea shell.', {
    body: P(-12, 0, ['.........tuuuut.........', '........tuuuuuyt........', '.......tulluullyt.......', '.......uuloouloyy.......', '......tu.Pouuop.........', '......tu.tuuuyt.........', '......tu.tuuuyt.........', '.......tPhghghgP........', '.......PlooloopP........', '......PlooolooopP.......', '......PooloooloopP......', '....PPPoooooooopPPP.....', '...PlllooloolooppooPP...', '..PlloooooooooopooooPP..', '..PooPPPPPPPPPPPPooopP..', '.PPlllllooooooooPPoopPP.', 'PlllooloolooloolooPPoopP', 'PloooooooooooooooooopopP', 'PooloolooloolooloopoppP.', '.PpppppppppppppppppPPP..', '..PPPPPPPPPPPPPPPPPP....'], [12, 21]),
    head: C(-14, M(['......D..D', '..D...Z.DZ', '..Z.D.ZDZZ', '..DZZDZZXZ', '...DZZZZZZ', '...GGDDDDD', '..Ghhggggg', '.Ghhgggggg', '.Ghgggghgg', '.Ghggghguu', 'GhgggGuuuu', 'GhggGuGGuu', 'yGggGuPOuu', 'uyggGuuuuu', 'iuGgGIuuuz', '.yGggGuuuz', '.GhggGtuuu', '.GhggG.ttt', 'GhgggG....', 'GhggG.....', 'GhggG.....', '.GggG.....', '.GhgG.....', '..GG......'], 'hg iu')),
    weapon: P(4, -13, ['.......XXX.', '.....XXeeeX', '...XXeeeIeX', '..XeevvIIIX', 'tuXevevIIvX', 'uuyeevevIeX', '.tuXevveveX', '...XXeeeeX.', '.....XXXX..'].map((r) => r.replace(/X/g, 'x')), [1, 5]) }],
]];

// ================= 6. CORAL TITAN (160+, strong, max 1): hides in its shell, then is open to hits =================
export const claw = ['....DD......', '..DDZZD..DD.', '.DZXZzD.DZzD', 'DZXZzD..DZzD', 'DZZzzD.OZzzD', 'DXZzO.OZZzzD', 'DZZzzOZZzzzD', 'DZZzzzzzzzzD', '.DZZZzzzzzD.', '..DZzzzzzD..', '...DDzzDD...', '...DZzD.....', '...DZzzD....', '....DZzzD...', '.....DDzzD..'];
export const limb = ['.....DDDD.....', '...DDZZzzD....', '..DZZzzzzzD...', '.DZZzDDDDzzD..', '.DZzD...DDzzD.', 'DZzzD.....DDD.', 'DZzD..DDDD....', 'DzzD.DZzzzD...', '.DzzDZzDDzzD..', '.DzzDZzD.DDD..', '..DzDzzD......', '..DzD.DzD.....', '...DD.DzD.....', '.......DD.....'];
D.coralTitan = ['Coral Titan (floor 160, big)', [
  ['A', 'Giant crab: a living reef grows on its back (pink and yellow coral, kelp, a little anemone), two huge claws, eyes on stalks.', {
    legsL: P(-22, 0, limb, [13, 3]),
    legsR: P(8, 0, flip(swap(limb, 'Zz')), [1, 3]),
    shell: C(-13, M(['.........I.......', '......I.IQI....g.', '.....IQ.IQI.g.ghg', '..I..IQIIQI.gggh.', '..IQ..IQQIL..ghg.', '...IQI.IQIL..ghgL', '.L..IQIIQLKg.ghKL', '.LK..IQQIKLgh.hKL', '..LK2VIQV2KKgghLK', '..2KL4VIV433ghgK3', '.24443VV443333333', '.24433333I3333443', '2443333IQI333O333', '24333333I333OdO33', '2433e333333333O33', '233eee3333333I333', '2333e3333333IQI33', '.2333333333333333', '.2222333333333333', '...22222222222222'], '43 QI hg LK')),
    body: C(-3, M(['.....DDDDDDDDDDD', '...DDZXXXZZZZZZZ', '..DZXXZZZZZZZZZZ', '.DZXZZZZZZZZZZZZ', '.DZZZOZZZZDDZZZZ', '.DZZZZZZZZZDDZZZ', '.DZOZZzzzzzzzzzz', '.DZZzzzzDDDDDDDD', '..DzzzzD##O##O##', '..DzzzD#O####O##', '...DzzDOOD#DOODO', '....DDzDODDDOODO', '......DDzzzDDzDD', '........DDDDDDDD'], 'XZ')),    eyes: C(-13, M(['DD.....', 'DZDD...', '.hhDD..', '.hh#h..', '.Gh#G..', '..GG...', '..DZ...', '..DZ...', '...DZ..', '...DZ..'], ''), [7, 10]),
    clawL: P(-28, -11, claw, [11, 14]), clawR: P(16, -11, flip(swap(claw, 'XZ')), [4, 14]) }],
  ['B', 'Giant hermit crab: it lives in a towering spiral sea shell crusted with coral and barnacles, one claw much bigger than the other.', {
    legsL: P(-20, 0, limb, [13, 3]),
    legsR: P(6, 0, flip(swap(limb, 'Zz')), [1, 3]),
    shell: P(-17, -9, ['.................xxx..............', '................xevx..............', '...............xeevx...I..........', '..............xeevvcx.IQI.........', '.............xxxxccx..IQI.I.......', '............xeeexxxx.I.IQIQI......', '...........xeeeevvcx.IQIQII.......', '.....g....xeeeevvvccx.IQQI........', '..g.ghg...xeevvvvcccx..IQI........', '.ghgghg..xxxxxvvccxxxx.VIV........', '..gghg..xeeeexxxxxxvccxVVV........', '...ghg.xeeeeeeevvvvvcccxx.........', '...ggGxeeeeeeevvvIvvvcccx.........', '....GxeeeOOeevvvIQIvvcccccx.......', '....xeeeOdqOevvvvIvvvvccccx..L....', '....xeeeOqqOvvvvvvvvvvccccxxL.....', '...xxxxxxOOvvvvvvvvvcccxxxxKL.....', '..xeeeeexxxxxxxxxxxxxxxxcccxKL....', '.xeeeeeeeeevvvvvvvvvvvvccccxKKL...', '.xeeeeIeevvvvvvvvvvOvvvvcccxLK....', 'xeeeeIQIvvvvvvvvvvOqOvvvccccxKL...', 'xeeeeeIvvvvvvvvvvvvOvvvvccccxK....', 'xeeeevvvvvvvxxxxxxxxvvvvccccx.....', 'xeeevvvvvxxxxxxxxxxxxxvvccccx.....', '.xeevvvvxxxxxxxxxxxxxxxvcccx......', '.xxevvvxxxxxxxxxxxxxxxxxccxx......', '..xxxxxxxxxxxxxxxxxxxxxxxxx.......'], [15, 27]),
    body: C(-3, M(['....DDDDDDDD', '..DDZXXZZZZZ', '.DZXXZZZZZZZ', '.DZZZZZDDZZZ', '.DZOZZZZDDZZ', '.DZZzzzzzzzz', '.DzzzzDDDDDD', '..DzzD##O##O', '..DzzD#O##O#', '...DzDOODOOD', '....DDzDDzDD', '......DDDDDD'], 'XZ')),    eyes: C(-13, M(['DD.....', 'DZDD...', '.hhDD..', '.hh#h..', '.Gh#G..', '..GG...', '..DZ...', '..DZ...', '...DZ..', '...DZ..'], ''), [7, 10]),
    clawL: P(-28, -9, ['.....DDD........', '...DDZZZD...DD..', '..DZXXZzD..DZzD.', '.DZXXZzD...DZzzD', 'DZXXZzzD..ODZzzD', 'DZXZzzO..OZZzzzD', 'DZXZzzDO.DZZzzzD', 'DZXZzzzOOZZzzzzD', 'DZZZzzzZZZzzzzzD', 'DZZZzOzzzzzOzzzD', '.DZZZzzzzzzzzzD.', '..DZZzzOzzzzDD..', '...DDzzzzzDD....', '.....DDzzzzD....', '.......DZzzzD...', '........DDDDD...'], [11, 15]),
    clawR: P(11, -10, flip(swap(claw.slice(0, 4).concat(claw.slice(5, 9), claw.slice(10)), 'XZ')), [4, 12]) }],
]];

const looks = Object.entries(D).map(([id, [name, options]]) => ({ id, name, note: 'ocean_' + id, zoom: 3, options: options.map(([label, idea, parts]) => ({ label, idea, parts })) }));
if (process.argv[1] === new URL(import.meta.url).pathname) {
  fs.writeFileSync(root + 'docs/proposals/art-redraw/ocean/looks.json', JSON.stringify(looks, null, 1) + '\n');
  console.log(looks.map((l) => l.id + ' ' + l.options.length).join(', '));
}
