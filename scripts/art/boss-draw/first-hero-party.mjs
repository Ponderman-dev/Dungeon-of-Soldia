// THE FIRST HERO'S PARTY (floor 200, phase 2; user: 'for second phase, I want him to summon his party, an archer, a magician, and a rouge').
// Picked by the user: 'Fallen heroes' (solid, dark armor like his, glowing eyes, torn cloth with a rune, each their own cloth colour), size 85% of him ('maybe 85% him'): 35 pixels high, he is 41.
// Typed pixel by pixel in his grid: [x, y, rows], middle = x 23, soles = y 40. No dark outlines: an edge is a darker shade of its own part.
// Usage: node scripts/art/boss-draw/first-hero-party.mjs   -> docs/proposals/art-redraw/first-hero/party.json (review page: LOOKS=)
import fs from 'node:fs';
import { LAYERS } from './first-hero-looks.mjs';
import { RUNES } from './first-hero-art.mjs';

const STEEL = LAYERS.COLOURS;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a' }; return [46 - x - w + 1, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const LEG_S = [15, 30, ['..NNNNN', '..dabcd', '..dabcd', '..dabd.', '..dadd.', '..dabd.', '.dabbcd', '..dabcd', '..GgG..', '.dabcd.', 'ddabcd.']];
const legs = [LEG_S, flip(LEG_S)];

// ---- ARCHER: emerald hood with its tip fallen to one side, feathers, scarf over the mouth, a torn half cape, a war bow as tall as himself
const A = {
  cloth: { u: '4fc08c', r: '2f8f68', R: '247356', e: '1c5a48', Q: '15302c', t: 'a8ffd0', h: 'c9cfdc' },
  feathers: [27, 3, ['.......ee', '.....eute', '...eeutre', '..eurtre.', '.eurtre..', '.erRte...', '..eee....']],
  arrows: [9, 8, ['.t..t...', 'tuttut.t', 'tuttuttu', '.ut.utut', '.h..h.tu', '.hh.hh.h', '..h..h.h', '..GggggG', '..dnnnNd', '...dnnNd', '...dnNNd']],
  cape: [4, 19, ['......eeee', '....eeurrr', '...eurrrrr', '..eurrrrrr', '..errrrrrr', '.eurrrrrrr', '.errrrrrrR', 'eurrrrrrrR', 'errrrrrrRe', 'errrrRrrRe', 'errrrerRe.', 'eurRe.eRe.', 'erRe..ee..', 'eRe.......', '.e........']],
  torso: [18, 20, ['dabbbbbbbcd', 'dabGbbbbbcd', 'dbbgGbbbccd', '.dbbgGbbcd.', '.dcbbgGccd.', '..dcbbgGd..', '.NnddbgGdN.', 'GgggwwwgggG', '.GGgwwwgGG.']],
  skirt: [15, 28, ['...eurrrurrrrRe..', '..eurrrrurrrrRe..', '..errrRrurRrrrRe.', '..eurrRrrrRrrrRe.', '.eurrRerrrReRrrRe', '.errRe.errRe.erRe', '.erRe..eRre...eRe', '.eRe....eRe....ee', '.ee......e.......']],
  arm: [12, 24, ['NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']],
  pad: [11, 19, ['..dddd.', '.dabbcd', 'dababbc', 'dabbbcd', 'ddabcdd', '..ddd..']],
  bowArm: [28, 22, ['dnnnNd.....', '.dnnNdddd..', '..ddabbcabd', '....dddbdbd', '.......ddd.']],
  head: [15, 5, ['..ee.............', '..eureeee........', '..errurrreee.....', '...eurrrurrRee...', '..eurrrruerrrRe..', '..erruuueQeerrRe.', '.erruueQkQeerrRe.', '.erreeQkakQeerRe.', 'eurreQkkakkQerrRe', 'eurrkyykbkyykrrRe', 'errrkkykbkykkrrRe', 'errreQkkkkkQerrRe', '..erreerrreerRe..', '..errurrrrrrrRe..', '...eerurrrrRee...', '.....eeeeeee.....']],
};
// the bow: where its limb is, row by row from the tip to the grip (the lower half is the same, upside down); barbs of steel on the back
const LIMB = [2, 1, 1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 7, 6, 5, 4, 4];
const bow = (() => { const half = LIMB.map((x, i) => { const r = Array(12).fill('.'); if (i > 1) r[1] = 't'; const m = i > 14 ? 'GwG' : i === 13 || i === 5 ? 'GgG' : 'dac'; [...m].forEach((c, k) => { r[x + k] = c; }); if (i === 7 || i === 10) r[x + 3] = 'd'; if (i === 8) { r[x + 3] = 'a'; r[x + 4] = 'd'; } if (i === 11) r[x + 3] = 'a'; return r.join(''); }); return [33, 7, [...half, ...[...half].reverse()]]; })();
const archer = [A.arrows, A.cape, [5, 25, RUNES[0]], ...legs, bow, A.torso, A.skirt, A.arm, A.bowArm, A.pad, flip(A.pad), A.feathers, A.head];

// ---- MAGICIAN: crimson, a bent torn hat over a steel mask, layered mantle, long split robe with a row of runes, a staff that holds a fire
const M = {
  cloth: { u: 'e8645a', r: 'b83a46', R: '962c40', e: '78243a', Q: '3a1626', t: 'ffc07a', z: 'd8502c', F: 'ff9a3c', f: 'ffd98a', W: 'fff4d8', n: '3a2c46', N: '2e2238' },
  hat: [10, 0, ['.............eee...........', '...........eeurRe..........', '..........eurreeRe.........', '.........eurRe..eRe........', '.........eurRe...ee........', '........eurrrRe............', '........eurrurrRe..........', '........eurrurrRRe.........', '........GgwgtgwgGG.........', '..ee.eeurrrrrrrrrRReee.ee..', '.eurrrrrrurrrrrrrrrrrRRrRe.', 'eurrRreeeeeeeeeeeeeeerrRRRe', 'eRRee.eQQkkkkkkkkkQQe.eeRRe', '.ee...eQkkdabbbcdkkQe...ee.', '......eQkdayybyycdkQe......', '......eQkdabykybcdkQe......', '.......eQkdabbbcdkQe.......', '.......eeQkdabcdkQee.......', '.........eeQdbdQee.........']],
  mantle: [10, 17, ['...eee...............eee...', '..eurree...........eeurRe..', '.eurrrrreGGGGGGGGGerrrrRRe.', '.errurrrrrGgwwwgGrrrrurrRe.', 'eurrurrrrrRGgtgGRrrrrurrRRe', 'errrrRReerrRGGGRrreerRrrRRe', 'eRRee....eeeeeeeee....eeRRe']],
  robe: [13, 23, ['.....errGnnnGrRe.....', '.....errGntnGrRe.....', '.....GgwggtggwgG.....', '....eurrGntnGrrRe....', '....eurrGtntGrrRe....', '...eurrrGntnGrrrRe...', '...eurrrGnnnGrurRe...', '...errurGntnGrurRe...', '..eurrurGtttGrurrRe..', '..erruRrGntnGrRurRe..', '..eurrRrGnnnGrRrrRe..', '.eurruRrGntnGrRurrRe.', '.errruRRGtntGRrurrRe.', '.eurRurRGntnGRrurRRe.', '.erreRrrNnNnNrRerrRe.', 'eurRe.erRe.eRre.erRRe', 'erRe...eRe..eRe...eRe', 'ee......e....e.....ee']],
  toes: [19, 39, ['dabd.dabd', 'dddd.dddd']],
  sleeve: [5, 22, ['.....eurrrRe', '....eurrrRe.', '...eurrurRe.', '..GgrrurRe..', '..eGgwrRe...', '.dabQGgwe...', '.dbdbdQGe...', '..ddd.eee...']],
  staffHead: [3, -3, ['.....F.....', '....zfF....', '.d..FWf..d.', 'dad.zFz.dad', '.dabdzdbad.', '..dabbbad..', '...GgwgG...', '....dad....']],
  fire: [35, 19, ['...z...', '...Fz..', '..zF...', '.zFfFz.', '.FfWfF.', '.zfWfz.', '..zFz..']],
};
const staff = [7, 5, Array.from({ length: 36 }, (_, i) => (i % 12 === 7 ? 'GwG' : i === 35 ? '.d.' : 'dac'))];
const mage = [M.toes, M.robe, staff, M.staffHead, M.sleeve, flip(M.sleeve), M.mantle, M.hat, M.fire];

// ---- ROGUE: black leather and amber, a hood drawn low over a steel mask, long scarf tails flying behind, two curved knives held upside down
const R = {
  cloth: { u: 'f0b64a', r: 'cc8a2e', R: 'a86a28', e: '864e26', Q: '34221e', t: 'fff0a8', g: 'c4cad8', G: '7f88a2', w: 'eef0ff', n: '3f4056', N: '323346' },
  tail: [-6, 15, ['ee..................', 'eurree..............', '.eurrrreeee...eeeee.', '.errrrrrrrreeeerrrrr', '..errrrrrrrurrrrrrrr', '.eurrrrrRrrrruurrrRe', '.errrrrReRRrrrrrRRe.', 'eurrrRe..eeRRRRee...', 'eRRee......eeee.....', 'ee..................']],
  tail2: [0, 22, ['........eeeeee', 'ee...eeeurrrRe', 'eurreeurrrRRe.', '.errrrrRRee...', 'eurRRReee.....', 'eRee..........', 'e.............']],
  torso: [18, 21, ['dnGnnnnnGNd', 'dnngGnGgNNd', '.dnngGgNNd.', '.dnnGwGNNd.', '..dngGgNd..', 'GgggwwwgggG', '.dgdnnNdgd.', '.dgdnnNdgd.', '..d.nnN.d..']],
  cloth1: [17, 28, ['....errRe....', '....ertRe....', '....errRe....', '....ertRe....', '....errRe....', '....erRRe....', '.....eRe.....', '......e......']],
  arm: [11, 20, ['...d.....', '..dad.dd.', '.ddabdabd', '.dabbbccd', '..ddabcd.', '..dnnNd..', '.dabcd...', '.dabcd...', 'dabbcd...', 'ddabcd...', '.dbdbd...', '..ddd....']],
  knife: [5, 29, ['.......GG..', '.....GgwG..', '....dayGG..', '...dayb....', '..dayb.....', '..dayb.....', '..dabd.....', '.dabd......', '.dad.......', '.d.........']],
  scarf: [14, 18, ['..eeurrrrrrrrrRee..', '.eurruurrrrrrrrrRe.', '.errrruuurrrrrRRRe.', '..eeRRrrrrrrRRRee..', '....eeeeeeeeeee....']],
  head: [15, 4, ['........e........', '.......eue.......', '......eurRe......', '.....eurrrRe.....', '....eurrurrRe....', '...eurrrurrrRe...', '..eurrrrurrrrRe..', '.eurrreeueerrrRe.', '.erreeQQeQQeerRe.', 'eurreQkkkkkQerrRe', 'erreyykkkkkyyerRe', '.ereQkyykyykQeRe.', '.erreakkkkkcerRe.', '..erabbdbdbcdRe..', '...eedabdbcdee...', '.....eeeeeee.....']],
};
const rogue = [R.tail2, R.tail, [-4, 17, RUNES[2]], ...legs, R.torso, R.cloth1, R.arm, flip(R.arm), R.knife, flip(R.knife), R.scarf, R.head];

export const PARTY = { archer: { layers: archer, cloth: A.cloth }, mage: { layers: mage, cloth: M.cloth }, rogue: { layers: rogue, cloth: R.cloth } };
// one picture of all the layers as a review page part, soles on 0
export function picture({ layers, cloth }) {
  const ink = { ...STEEL, ...cloth }, m = new Map(); for (const [x, y, rows] of layers) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { if (!ink[c]) throw new Error('no colour ' + c); if (y + j < 41 || !m) m.set(`${x + i},${y + j}`, c); } }));
  const xs = [...m.keys()].map((k) => +k.split(',')[0]), ys = [...m.keys()].map((k) => +k.split(',')[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const letters = [...new Set(m.values())], w = x1 - x0 + 1, h = y1 - y0 + 1;
  const rows = Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { const c = m.get(`${x0 + i},${y0 + j}`); return c ? letters.indexOf(c).toString(36) : '.'; }).join(''));
  return { x: x0 + w / 2 - 23.5, y: y0 + h / 2 - 41, w, h, art: { px: 1, palette: letters.map((c) => '0x' + ink[c]), rows } };
}
if (process.argv[1]?.endsWith('first-hero-party.mjs')) {
  const text = { archer: ['Archer', 'Emerald hood with feathers, scarf over the mouth, torn half cape with a rune, a war bow as tall as he is.'], mage: ['Magician', 'Crimson. Bent, torn hat over a steel mask, long robe with a row of runes, a staff with a burning crystal, fire in the other hand.'], rogue: ['Rogue', 'Black leather and amber. Hood low over a steel mask, long scarf tails with a rune, two curved knives held upside down.'] };
  const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/anims.json')).parts; for (const [k, q] of Object.entries(him)) { delete q.frames; // his box holds room for his slashes: keep only what is drawn
    const xs = [], ys = []; q.art.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { xs.push(i); ys.push(j); } })); if (!xs.length) { delete him[k]; continue; }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); q.x += (x0 + x1 + 1 - q.w) / 2; q.y += (y0 + y1 + 1 - q.h) / 2; q.w = x1 - x0 + 1; q.h = y1 - y0 + 1; q.art.rows = q.art.rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)); }
  fs.writeFileSync('docs/proposals/art-redraw/first-hero/party.json', JSON.stringify({ id: 'first_hero_party', name: 'His fallen party', zoom: 3, per: 2, bare: true, verdict: true, options: [{ label: 'The First Hero', idea: 'As he is now, for size.', parts: him }].concat(Object.entries(PARTY).map(([id, p]) => ({ label: text[id][0], idea: text[id][1], parts: { body: picture(p) } }))) }));
}
