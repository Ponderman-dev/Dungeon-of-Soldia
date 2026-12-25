// THE FIRST HERO'S PARTY (floor 200, phase 2; user: 'for second phase, I want him to summon his party, an archer, a magician, and a rouge').
// Picked by the user: 'Fallen heroes' (solid, dark armor like his, glowing eyes, torn cloth with a rune, each their own cloth colour), size: round 1 = 85% of him, round 2 'a tad smaller' = 33 pixels high (80%), he is 41.
// Typed pixel by pixel in his grid: [x, y, rows], middle = x 23, soles = y 40. No dark outlines: an edge is a darker shade of its own part.
// Usage: node scripts/art/boss-draw/first-hero-party.mjs   -> docs/proposals/art-redraw/first-hero/party.json (review page: LOOKS=)
import fs from 'node:fs';
import { LAYERS } from './first-hero-looks.mjs';
import { RUNES } from './first-hero-art.mjs';

const STEEL = LAYERS.COLOURS;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a' }; return [46 - x - w + 1, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const LEG_S = [16, 31, ['..NNNNN', '..dabcd', '..dabcd', '..dadd.', '..dabd.', '.dabbcd', '..dabcd', '..GgG..', '.dabcd.', 'ddabcd.']];
const legs = [LEG_S, flip(LEG_S)];

// THE COLOURS (user, round 2: 'maybe all follow his color scheme but dull a bit, and have dark aura since they are dead. also they maybe need to be tad
// smaller'): his blue, violet and gold, all a bit duller. The archer wears his blue, the magician his violet, the rogue the shade between.
const DEAD = { Q: '231d3a', t: '8f93cf', w: 'd9c584', g: 'bf9544', G: '8d6233', y: 'e07a52', S: '473c5e', s: '352b4a', o: '6d5596' };

// ---- ARCHER: a low hood, a feather, scarf over the mouth, a torn half cape, a war bow as tall as himself
const A = {
  cloth: { ...DEAD, u: '62689f', r: '474c80', R: '3a3b6d', e: '352a5e', h: '9a9fb4' },
  feathers: [27, 6, ['......ee', '....eute', '..eeutre', '.eurtre.', '.erRte..', '..eee...']],
  arrows: [10, 11, ['.t..t...', 'tuttut.t', 'tuttuttu', '.ut.utut', '.h..h.tu', '..h..h.h', '..GggggG', '..dnnnNd', '...dnnNd', '...dnNNd']],
  cape: [5, 21, ['......eeee', '....eeurrr', '...eurrrrr', '..eurrrrrr', '.eurrrrrrr', '.errrrrrrR', 'eurrrrrrrR', 'errrrrrrRe', 'errrrRrrRe', 'errrrerRe.', 'eurRe.eRe.', 'eRe...ee..', '.e........']],
  torso: [19, 22, ['dabbbbbcd', 'dabGbbbcd', 'dbbgGbbcd', '.dbbgGcd.', '.dcbbgGd.', 'NnddbgGdN', 'GggwwwggG', '.GGgwgGG.']],
  skirt: [16, 29, ['...eurrurrRe...', '..eurrrurrrRe..', '..errrRurRrrRe.', '.eurrRerrReRrRe', '.errRe.eRre.eRe', '.erRe...eRe.eRe', '.eRe.....e...ee', '.ee............']],
  arm: [13, 25, ['NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dbdbd', '.ddd.']],
  pad: [12, 20, ['..dddd.', '.dabbcd', 'dababbc', 'dabbbcd', 'ddabcdd', '..ddd..']],
  bowArm: [27, 22, ['dnnnNd.....', '.dnnNdddd..', '..ddabbcabd', '....dddbdbd', '.......ddd.']],
  head: [16, 8, ['......eee......', '....eeurree....', '...eurrurrRe...', '..eurrrrurrRe..', '.eurrrruerrRe..', '.erruuueQeerRe.', '.errueQkQeerRe.', 'eurreQkakQerrRe', 'eurkyykbkyykrRe', 'errkkykbkykkrRe', 'errreQkkkQerrRe', '.erreerrreerRe.', '..errurrrrrRe..', '...eeerrrRee...', '.....eeeee.....']],
};
// the bow: where its limb is, row by row from the tip to the grip (the lower half is the same, upside down); barbs of steel on the back
const LIMB = [2, 1, 1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 6, 5, 4, 4];
const bow = (() => { const half = LIMB.map((x, i) => { const r = Array(12).fill('.'); if (i > 1) r[1] = 't'; const m = i > 13 ? 'GwG' : i === 12 || i === 5 ? 'GgG' : 'dac'; [...m].forEach((c, k) => { r[x + k] = c; }); if (i === 7 || i === 10) r[x + 3] = 'd'; if (i === 8) { r[x + 3] = 'a'; r[x + 4] = 'd'; } if (i === 11) r[x + 3] = 'a'; return r.join(''); }); return [32, 9, [...half, ...[...half].reverse()]]; })();
const archer = [A.arrows, A.cape, [6, 25, RUNES[0]], ...legs, bow, A.torso, A.skirt, A.arm, A.bowArm, A.pad, flip(A.pad), A.feathers, A.head];

// ---- MAGICIAN: a bent torn hat over a steel mask, layered mantle, long split robe with a row of runes, a staff that holds a cold violet fire
const M = {
  cloth: { ...DEAD, u: '8a63ab', r: '67478a', R: '543b75', e: '3f2b5c', t: 'b3a3e0', z: '6248a4', F: '9478d6', f: 'c4b4f0', W: 'ece8ff', n: '353050', N: '2a2640' },
  hat: [11, 3, ['............eee..........', '..........eeurRe.........', '.........eurreeRe........', '........eurRe..eRe.......', '.......eurrrRe...........', '.......eurrurrRe.........', '.......eurrurrRRe........', '.......GgwgtgwgGG........', '.ee.eeurrrrrrrrrrRee.ee..', '.eurrrrrurrrrrrrrrrRRrRe.', 'eurrReeeeeeeeeeeeeeerrRRe', 'eRRe.eQkkkkkkkkkkkQe.eRRe', '.ee..eQkdabbbbbcdkQe..ee.', '.....eQkdyybbbyydkQe.....', '.....eQkdaybbbycdkQe.....', '......eQkdabbbcdkQe......', '.......eeQkdbdkQee.......']],
  mantle: [12, 18, ['..eee.............eee..', '.eurree.........eeurRe.', '.errurreGGGGGGGerrurRe.', 'eurrurrrGgwwwgGrrrurRRe', 'errrRReerRGgGRreerRrRRe', 'eRRee...eeeeeee...eeRRe']],
  robe: [14, 24, ['....errGnnnGrRe....', '....errGntnGrRe....', '....GgwggtggwgG....', '...eurrGntnGrrRe...', '...eurrGtntGrrRe...', '..eurrrGnnnGrrrRe..', '..errurGntnGrurRe..', '..errurGtttGrurRe..', '..erruRGntnGRurRe..', '.eurrrRGnnnGRrrrRe.', '.eurruRGntnGRurrRe.', '.errruRGtntGRurrRe.', '.eurRurGntnGrurRRe.', '.erreRrNnNnNrRerRe.', 'eurRe.eRe.eRe.erRRe', 'erRe..eRe.eRe..eRRe', 'ee.....e...e....ee.']],
  toes: [20, 39, ['dad.dac', 'ddd.ddd']],
  sleeve: [7, 23, ['....eurrrRe', '...eurrrRe.', '..eurrurRe.', '.GgrrurRe..', '.eGgwrRe...', 'dabQGgwe...', 'dbdbdQGe...', '.ddd.eee...']],
  staffHead: [4, 1, ['.....F.....', '....zfF....', '.d..FWf..d.', 'dad.zFz.dad', '.dabdzdbad.', '..dabbbad..', '...GgwgG...', '....dad....']],
  fire: [34, 20, ['...z...', '...Fz..', '..zF...', '.zFfFz.', '.FfWfF.', '.zfWfz.', '..zFz..']],
};
const staff = [8, 9, Array.from({ length: 32 }, (_, i) => (i % 11 === 6 ? 'GwG' : i === 31 ? '.d.' : 'dac'))];
const mage = [M.toes, M.robe, staff, M.staffHead, M.sleeve, flip(M.sleeve), M.mantle, M.hat, M.fire];

// ---- ROGUE: black leather, a hood drawn low over a steel mask, long scarf tails flying behind, two curved knives held upside down
const R = {
  cloth: { ...DEAD, u: '7770ae', r: '565088', R: '474174', e: '382c60', n: '3f4056', N: '323346' },
  tail: [-4, 17, ['ee..................', 'eurree..............', '.eurrrreeee...eeeee.', '.errrrrrrrreeeerrrrr', '..errrrrrrrurrrrrrrr', '.eurrrrrRrrrruurrrRe', '.errrrrReRRrrrrrRRe.', 'eurrrRe..eeRRRRee...', 'eRRee......eeee.....', 'ee..................']],
  tail2: [2, 24, ['........eeeeee', 'ee...eeeurrrRe', 'eurreeurrrRRe.', '.errrrrRRee...', 'eurRRReee.....', 'eRee..........', 'e.............']],
  torso: [19, 23, ['dnGnnnGNd', 'dnnGnGNNd', '.dngGgNd.', '.dnnGNNd.', 'GggwwwggG', '.dgdnNgd.', '.dgdnNgd.', '..d.n.d..']],
  cloth1: [18, 29, ['...errRe...', '...ertRe...', '...errRe...', '...ertRe...', '...errRe...', '...erRRe...', '....eRe....', '.....e.....']],
  arm: [12, 21, ['...d.....', '..dad.dd.', '.ddabdabd', '.dabbbccd', '..ddabcd.', '..dnnNd..', '.dabcd...', 'dabbcd...', 'ddabcd...', '.dbdbd...', '..ddd....']],
  knife: [6, 29, ['.......GG..', '.....GgwG..', '....dayGG..', '...dayb....', '..dayb.....', '..dabd.....', '.dabd......', '.dad.......', '.d.........']],
  scarf: [15, 20, ['..eeurrrrrrrRee..', '.eurruurrrrrrrRe.', '.errrruuurrrRRRe.', '..eeRRrrrrRRRee..', '....eeeeeeeee....']],
  head: [16, 8, ['.......e.......', '......eue......', '.....eurRe.....', '....eurrrRe....', '...eurrurrRe...', '..eurrrurrrRe..', '.eurrrrurrrrRe.', '.eurreeueerrRe.', '.ereeQQeQQeeRe.', 'eurreQkkkQerrRe', 'ereyykkkkkyyeRe', '.eReQyykyyQeRe.', '.erreakkkcerRe.', '..erabdbdbcRe..', '...eedabdcee...']],
};
const rogue = [R.tail2, R.tail, [-2, 19, RUNES[2]], ...legs, R.torso, R.cloth1, R.arm, flip(R.arm), R.knife, flip(R.knife), R.scarf, R.head];

// ---- THE DARK AURA: tongues of black smoke that lick up from behind them, and flecks that come loose. Loose and moving, never a line round the body
// (no dark outlines). Each tongue: [foot x, foot y, lean, length, width]; k = picture 0..AURA-1 of a loop.
export const AURA = 10;
const TONGUES = [[9, 42, -4, 19, 2.6], [14, 43, -7, 12, 2.2], [32, 43, 7, 13, 2.2], [38, 42, 4, 21, 2.6], [11, 31, -5, 17, 2.4], [36, 30, 5, 18, 2.4], [15, 21, -5, 17, 2.8], [31, 21, 6, 16, 2.8], [19, 12, -2, 13, 2.8], [27, 12, 3, 15, 2.8]];
const aura = (k) => { const outer = new Map(), inner = new Map(), rnd = (n) => { const v = Math.sin(n * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
  TONGUES.forEach(([x, y, lean, len, w], i) => { const ph = (k / AURA + rnd(i)) * Math.PI * 2, L = len * (0.82 + 0.18 * Math.sin(ph));
    for (let q = 0; q <= L; q += 0.5) { const u = q / L, cx = x + lean * u ** 1.4 + Math.sin(u * 6 - ph) * (0.6 + 2 * u), half = (w * Math.min(1, 0.45 + u * 3) * (1 - u) ** 0.7 * (0.86 + 0.14 * Math.sin(u * 9 - ph * 2)));
      for (let d = -half; d <= half; d += 0.5) { const key = `${Math.round(cx + d)},${Math.round(y - q)}`; outer.set(key, 'S'); if (Math.abs(d) < half - 1.1 && u < 0.6) inner.set(key, 's'); } } });
  // a thin pool of it round their feet, its edge crawling
  for (let y = 36; y < 46; y++) for (let x = 2; x < 45; x++) { const a = Math.atan2((y - 40.5) * 3.6, x - 23), d = Math.hypot(x - 23, (y - 40.5) * 3.9) / (15.5 + Math.sin(a * 5 + (k / AURA) * Math.PI * 2) * 1.6 + Math.sin(a * 3 - (k / AURA) * Math.PI * 2) * 1.4); if (d < 1) outer.set(`${x},${y}`, 'S'); if (d < 0.72) inner.set(`${x},${y}`, 's'); }
  for (let i = 0; i < 14; i++) { const u = (k / AURA + rnd(i + 30)) % 1, side = i % 2 ? 1 : -1, x = 23 + side * (9 + rnd(i + 60) * 9 + u * 3), y = 34 - rnd(i + 90) * 26 - u * 13; const c = i % 3 ? 'S' : 'o'; outer.set(`${Math.round(x)},${Math.round(y)}`, c); if (u < 0.5) outer.set(`${Math.round(x)},${Math.round(y) + 1}`, c); }
  return new Map([...outer, ...inner]); };

export const PARTY = { archer: { layers: archer, cloth: A.cloth }, mage: { layers: mage, cloth: M.cloth }, rogue: { layers: rogue, cloth: R.cloth } };
// one picture of all the layers as a review page part, soles on 0 (smoke = the aura's picture behind them)
export function picture({ layers, cloth }, smoke = null) {
  const ink = { ...STEEL, ...cloth }, m = new Map([...(smoke === null ? [] : aura(smoke))].filter(([q]) => +q.split(',')[1] < 46));
  for (const [x, y, rows] of layers) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { if (!ink[c]) throw new Error('no colour ' + c); if (y + j < 41) m.set(`${x + i},${y + j}`, c); } }));
  const xs = [...m.keys()].map((k) => +k.split(',')[0]), ys = [...m.keys()].map((k) => +k.split(',')[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const letters = [...new Set(m.values())], w = x1 - x0 + 1, h = y1 - y0 + 1;
  const rows = Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { const c = m.get(`${x0 + i},${y0 + j}`); return c ? letters.indexOf(c).toString(36) : '.'; }).join(''));
  return { x: x0 + w / 2 - 23.5, y: y0 + h / 2 - 41, w, h, art: { px: 1, palette: letters.map((c) => '0x' + ink[c]), rows } };
}
if (process.argv[1]?.endsWith('first-hero-party.mjs')) {
  const text = { archer: ['Archer', 'His blue, duller. Hood with a feather, scarf over the mouth, torn half cape with a rune, a big war bow.'], mage: ['Magician', 'His violet, duller. Bent, torn hat over a steel mask, long robe with a row of runes, cold violet fire on the staff and in the other hand.'], rogue: ['Rogue', 'Between the two. Black leather, hood low over a steel mask, long scarf tails with a rune, two curved knives held upside down.'] };
  const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/anims.json')).parts; for (const [k, q] of Object.entries(him)) { delete q.frames; // his box holds room for his slashes: keep only what is drawn
    const xs = [], ys = []; q.art.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { xs.push(i); ys.push(j); } })); if (!xs.length) { delete him[k]; continue; }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); q.x += (x0 + x1 + 1 - q.w) / 2; q.y += (y0 + y1 + 1 - q.h) / 2; q.w = x1 - x0 + 1; q.h = y1 - y0 + 1; q.art.rows = q.art.rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)); }
  fs.writeFileSync('docs/proposals/art-redraw/first-hero/party.json', JSON.stringify({ id: 'first_hero_party', name: 'His fallen party', zoom: 3, per: 2, bare: true, verdict: true, options: [{ label: 'The First Hero', idea: 'As he is now, for size.', parts: him }].concat(Object.entries(PARTY).map(([id, p]) => ({ label: text[id][0], idea: text[id][1], parts: { body: picture(p, 0) }, film: { ms: 110, pics: Array.from({ length: AURA }, (_, k) => ({ body: picture(p, k) })) } }))) }));
}
