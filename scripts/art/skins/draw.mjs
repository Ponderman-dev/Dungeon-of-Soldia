// HERO SKINS, DRAWN BY HAND (user, 2026-12-24: 'i would rather not the new skin be only reskin' = new shapes, never just new
// colours). A skin redraws every part of a hero (head, body, weapon, shield) as rows of letters, one letter = one colour.
// The TURNING POINTS (JOINTS) are the hero's own, so all of the hero's animation clips work on the skin unchanged.
// Skins with `picked: true` (the user said yes) are what the game shows: this script writes their parts into the look with
// the same id in src/data/shop.json (name / price are edited there). Not picked = only on the review page.
// SEEKER GENESIS skins (user: 'entirely new skin that based on the genesis token looks', NOT added details): the token = a ball
// of dark polished metal in thick twisting bands, bright edges, black gaps. `SWIRL` = our sign for it.
// Usage: node scripts/art/skins/draw.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url).pathname;
const LETTERS = {
  '#': '1a1020', S: '3a2e4a', q: '5a6078', a: '8e96ac', d: 'c4cad8', O: 'f4f2ea', // black, steel, white
  r: '7a2030', D: 'a02c34', R: '5a1626', z: 'c8403a', Z: 'f07850', // red (R = outline)
  W: '4a2e22', x: '7a4e2e', c: 'a87a48', // wood
  G: 'b86a1e', g: 'f2b63c', h: 'ffe880', // gold
  y: '8a3c14', o: 'd8661c', u: 'f59a38', // orange (y = outline)
  N: '2c5a34', K: '4f8f3a', L: '8cc24a', // green
  P: '3a2468', p: '6a45ac', l: 'a884e0', // purple
  B: '24306e', b: '3b5fc4', m: '6f9bea', // blue
  T: '346878', v: '5fa3b0', i: 'bfe7e6', // teal glow
  e: 'efe6cf', w: 'b8ac90', s: 'f2c9a0', // bone, skin
  1: '1f4659', 2: '2a6077', 3: '3f8a9e', 4: '67b7c4', 5: 'b2ebe8', 6: 'f2fdfb', 7: '6ff0d0', // GENESIS metal: outline (coloured, never near-black: user) .. glint, mint
};
const heroes = JSON.parse(fs.readFileSync(root + 'src/data/heroes.json', 'utf8'));
// Where each part of a hero turns, in character pixels (feet = 0, 0).
const joint = (p) => { const [ax, ay] = p.anchor || [p.w / 2, p.h / 2]; return [p.x - p.w / 2 + ax, p.y - p.h / 2 + ay]; };
// One part: its left and bottom edge in character pixels; it turns around the same point as the hero's own part.
// `out` moves the whole part (hand too) to the right, for a bigger weapon that would cover the face.
function part(base, left, bottom, rows, out = 0) {
  const w = rows[0].length, h = rows.length, palette = [], [jx, jy] = joint(base);
  const art = rows.map((r, n) => {
    if (r.length !== w) throw new Error(`row ${n + 1} is ${r.length} wide, not ${w}: ${r}`);
    return [...r].map((c) => { if (c === '.') return '.'; if (!LETTERS[c]) throw new Error('no colour ' + c + ' in ' + r);
      let k = palette.indexOf('0x' + LETTERS[c]); if (k < 0) k = palette.push('0x' + LETTERS[c]) - 1; return k.toString(36); }).join('');
  });
  return { ...base, x: left + w / 2 + out, y: bottom - h / 2, w, h, anchor: [jx - left, jy - (bottom - h)], art: { palette, rows: art } };
}
const rep = (row, n) => Array(n).fill(row);

// The token as a sign: one clear swirl of bright metal (a shaded ball turned into noise this small), and as a ball on a staff.
const SWIRL = ['.55555.', '5.....5', '5.555.5', '5.5.5.5', '5.5...5', '..5...5', '...555.'];
const BALL = () => lay(['..11111..', '.1222221.', ...rep('122222221', 5), '.1222221.', '..11111..'], SWIRL, 1, 1);
// Lays `top` over `rows` with its corner at (x, y); '.' = see-through. `pad` = empty [left, right, above, below] added first.
function lay(rows, top, x, y, pad = [0, 0, 0, 0]) {
  const w = rows[0].length + pad[0] + pad[1], empty = '.'.repeat(w);
  const g = [...Array(pad[2]).fill(empty), ...rows.map((k) => '.'.repeat(pad[0]) + k + '.'.repeat(pad[1])), ...Array(pad[3]).fill(empty)].map((k) => [...k]);
  top.forEach((k, j) => [...k].forEach((ch, i) => { if (ch !== '.') g[y + j][x + i] = ch; }));
  return g.map((k) => k.join(''));
}

const SKINS = [
  // SEEKER GENESIS SET. User rules, learned over four rounds: more than a few added details, but it must stay THE HERO in this
  // game: refused = robots with a light sword ('did u forget what game are we in?') and whole new people ('i wouldnt even call it
  // a skin, it's an entirely new character!'). The hero's own shape, face and weapon stay; the WHOLE outfit is one design in the
  // token's twisted metal ('do the design wholely instead of like covered on some parts'), outline coloured, not dark.
  { id: 'genesis_k2', name: 'Genesis Knight', hero: 'knight', idea: 'Your Knight in one full suit of Genesis metal: a helmet wound in wide bands that end in a curl, matching armour, silver trim, and the token\'s swirl on his shield.', parts: {
    body: [-6, 0, ['.1111111111.', '155414431321', '1443d44da221', '144344433221', '.1134433211.', '..14433221..', '..ddddddaa..', '..14143121..', '..14133121..', '..143..231..', '.1443..2331.', '.1111..1111.']],
    head: [-7, -10, [
      '.........111..', '.......115551.', '......1554111.', '...11115431...', '..15555413331.', '.1555541443321', '15555414444321', '14444144444321', 'ddddddddddaaa1', '14##4##4##3321', '14##4##4##3321', '14444444433321', '14141414133221', '.144444433221.', '..1333333221..', '...11111111...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SdaaS.', 7), '4555443', '.S4d3S.', '..131..', '...5...'], 2],
    shield: [-11, -1, lay(['.ddddddddd.', ...rep('d222222222a', 8), '.a2222222a.', '..a22222a..', '...aaaaa...'], SWIRL, 2, 2)] } },
  { id: 'genesis_r2', name: 'Genesis Rogue', hero: 'rogue', idea: 'Your Rogue in one full outfit: the hood is wound in wide metal bands that end in a curl, with a matching mask and tunic, silver collar and belt, and a bright sash that swirls around him.', parts: {
    body: [-5, 0, ['..111111..', '.12222221.', '1222225521', 's12225521s', '.12255221.', '.dddd5aaa.', '.12552221.', '.15522221.', '.122..221.', '.133..331.', '.111..111.']],
    head: [-7, -9, [
      '........111...', '......115551..', '.....1554131..', '....15541431..', '...1554144321.', '..155414444321', '.1554144444321', '15541111111321', '141ss#sss#c131', '141ss#sss#c131', '14122222221131', '.112222222211.', '..dddddddaaa..', '...11111111...']],
    weapon: [1, -6, ['...S..', '..SdS.', ...rep('..SdaS', 5), '.45543', 's5dds.', '.s31..'], 1] } },
  { id: 'genesis_m2', name: 'Genesis Mage', hero: 'mage', idea: 'Your Mage in one full robe: his bent hat is wound in wide metal bands, the robe carries the same bright swirl, all with silver trim, and the token sits on top of a silver staff.', parts: {
    body: [-6, 0, ['...111111...', '..12222221..', '.1222225221.', 's1222255221s', '.1dddd5aaa1.', '.1222552221.', '.1225522221.', '122552222221', 'dddddddaaaaa', '.1111111111.']],
    head: [-7, -6, [
      '.........111..', '.......115551.', '......1554131.', '.....15541431.', '....155414431.', '...1554144321.', '..155414444321', '.1554144444321', '.dddddddddaaa.', '15555555444331', '.1##uu##uu##1.', '.11ddddddda11.', '..1ddddddaa1..', '...dddddaaq...', '...dddddaaq...', '....ddddaa....', '.....ddaa.....', '......qq......']],
    weapon: [2, 1, [...BALL(), '...1da1..', '....da...', '...sdas..', ...rep('....da...', 5)], 3] } },
  // Its head = a knight's helmet (the user: 'more knight helmet, like davion the dragon knight'; dragon faces were refused).
  { id: 'dragon_knight', name: 'Dragon Knight', hero: 'knight', picked: true, idea: 'Polished steel helmet with long gold horns and a red crest, folded dragon wings, a flame sword and a dragon-eye shield.', parts: {
    head: [-10, -9, [
    '.G................G.', '.GG......RR......GG.', '.GgG....RZzR....GgG.', '..GgG..SRZzRS..GgG..', '..GhgSSdRZzRaSSghG..', '...GhgdddZzaaaghG...', '...SGhgddggaaghGS...', '...SdGhggGGgghGaS...', '...Sd#GGgGGgGG#aS...',
    '...Sd###GhgG###aS...', '...Sd#hh#gG#hh#aS...', '...Sdd###gG###aaS...', '....SddR#gG#RaaS....', '....Sddd#gG#aaaS....', '.....SdddgGaaaS.....', '......SSqgGqSS......', '........SSSS........']],
    body: [-12, 0, [
      'R......................R', 'RR....................RR', 'RzR..................RzR', 'RzzR................RzzR', 'RzDzR..............RzDzR', 'RzDzzR............RzzDzR',
      'RzDzDzR.SqqqqqqS.RzDzDzR', '.RDzDzRSaqqqqqqqSRzDzDR.', '..RRDzRSaqgggqqqSRzDRR..', '....RRRSaqghgqqqSRRR....', '........SqgggqqS........',
      '........GGGhhGGG........', '........RzzzzzDR........', '........RzzRRzDR........', '........Sqq..qqS........', '........SSSSSSSS........', '.........SS..SS.........']],
    weapon: [1, -4.5, [
      '....h....', '...yhy...', '..yhgoy..', '..yhgoy..', '.yhhgooy.', '.yohgoy..', '..yhgooy.', '.yohgoy..', '..yhgoy..', '..yhgoy..', 'R.yhgoy.R', 'RRRzzzRRR', '..SqqqS..', '...xcW...', '...xcW...', '....z....'], 4],
    shield: [-10, -1, ['.RRRRRRRR.', 'RZzzzzzzDR', 'RZzGGGGzDR', 'RzGhhhhGDR', 'RzGh##hGDR', 'RzGh##hGDR', 'RzGhhhhGDR', 'RzzGGGGDDR', '.RzzzzzDR.', '..RzzDDR..', '...RRRR...']] } },
  { id: 'pumpkin_necromage', picked: true, name: 'Pumpkin Reaper', hero: 'necromancer', idea: 'The pumpkin moves to the Necromage: a glowing jack-o-lantern head, a long ragged purple robe, and the scythe in place of the staff.', parts: {
    body: [-7, 0, [
      '...PPPPPPPP...', '..PpllpppppP..', '.PplNKLLKNppP.', '.PpppNKKNpppP.', 'sPpppppppppPPs', '.PGGGGhhGGGGP.', 'PpppPpppppPppP', 'PlppPpppppPppP', 'PpPpPppPppPpPP', 'PP.PPPP.PPP.PP']],
    head: [-9, -8, [
      '.........NN.......', '........NLK.......', '....yyyyNKKyyyy...', '..yyuuuyuuuyuooyy.', '.yuhuuyuuuuuyuooy.', '.yuuuuyuuuuuyuooy.', 'yuu##uuuuuu##uuooy', 'yu##hh#uuu##hh#ooy', 'yu#####uuu#####ooy',
      'yuuuuuuy#yuuuuuooy', 'yu#uu#uu#uu#uu#ooy', '.y#h##hh##h##h#oy.', '.yu##h###h###uooy.', '..yyuu#####uuoyy..', '....yyyyyyyyyy....']],
    weapon: [3, -2.5, [
      '..SSSSSS....', '.SddddddSS..', 'SxWaaadddaS.', '.xWSSSaaddaS', '.xW...SSaddS', '.xW.....SadS', '.xW......SaS', '.xWK......SS', '.xKL........', '.xWK........', ...rep('.xW.........', 2), 'SqqS........', ...rep('.xW.........', 5)], 2] } },
  { id: 'lion_knight', picked: true, name: 'Lion Knight', hero: 'knight', idea: 'A golden lion helmet with a big mane, a royal blue cape, a war hammer and a tall lion shield.', parts: {
    body: [-7, 0, [
      '...GGGGGGGG...', '..GhgggggggG..', '.GhgBBbbBBgGx.', 'BbBBbbhhbBBbBB', 'BbBBbhggbBBbBB', 'BbBGGghhgGGbBB', 'BbBBbbbbbBBbBB', 'BbB.GgGGgG.bBB', 'BbB.GgG.gG.bBB', '.B.GGGG.GGGGB.', '....GG..GG....']],
    head: [-10, -8, [
      '......xx.xx.xx......', '...xx.xGxxGxxGx.xx..', '..xGGxGuGGuGGuGxGx..', '.xGuuGGhgggggGGuuGx.', '.xGuGghhggggggGGuGx.', 'xGuGgghgggggggGGuuGx', 'xGuGgWWWgggWWWgGuuGx', 'xGuGg#m#ggg#m#gGuuGx', 'xGuGgg#ggggg#ggGuuGx',
      '.xGuGggeeWWeegGuuGx.', 'xGuuGgeeeWeeegGuuGx.', 'xGuuGGeW#W#WeGGuuGx.', '.xGuuGGeOeOeGGuuGx..', '..xGuuGGeeeGGuuGx...', '...xGGuuGGGuuGGx....', '....xxGGuuuGGxx.....', '......xxxxxxx.......']],
    weapon: [0, -3.5, ['..GGGGGGG..', '.GhgggggGx.', 'GhggbmbggGx', 'GhggmObggGx', 'GhggbbbggGx', '.GggggggGx.', '..GGGxGGG..', ...rep('....xcW....', 6), '...SqqqS...', ...rep('....xcW....', 3), '....GgG....'], 4],
    shield: [-10, 0, ['GGGGGGGGGG', 'GhggggggGx', 'GgBBbbBBGx', 'GgBhbbhBGx', 'GgBbhhbBGx', 'GgBhhhhBGx', 'GgBbhhbBGx', 'GgBBhhBBGx', '.GgBbbBGx.', '..GgBBGx..', '...GGGx...']] } },
  { id: 'fox_rogue', picked: true, name: 'Fox Trickster', hero: 'rogue', idea: 'A white fox mask with big ears, a fluffy fox tail, a blue robe with a red sash and a curved blade.', parts: {
    body: [-14, 0, [
      '..OO................', '.OOOOy..............', 'OOOOuuy....BBBBBB...', 'yOOuuuoy..BbbzzbbB..', 'yuuuuuoy..BbbzhbbB..', '.yuuuuoy..BbbbbbbB..', '.yuuuuuoy.BzzhhzzB..', '..yuuuuooyBbbzzbbB..', '...yuuuuooBbbzbbbB..', '....yyuuuuyBbbbbbB..', '.....yyyyy.BbBBbB...', '...........WxWWxW...', '...........WW..WW...']],
    head: [-8, -9, [
      '..yy........yy..', '.yuuy......yuuy.', '.yu#uy....yu#uy.', '.yu##uyyyyu##uy.', '.yuuuuuuuuuuuoy.', 'yuuOOuuuuuOOuooy', 'yuOOOOzuuzOOOOoy', 'yuOzzOOzzOOzzOoy', 'yuO##OOOOOO##Ooy', 'yuOOOOOOOOOOOOoy', '.yuOOOO##OOOOoy.', '..yuOOzOOzOOoy..', '...yyuOOOOoyy...', '.....yyyyyy.....']],
    weapon: [1, -5, ['....SO..', '...SOdS.', '...SOdS.', ...rep('..SOdS..', 4), '.GgggG..', '..szs...', '..xzx...', '...z....'], 3] } },
  { id: 'mushroom_mage', picked: true, name: 'Mushroom Sage', hero: 'mage', idea: 'A huge red mushroom cap with glowing eyes under it, a long white beard, a mossy robe and a glowing mushroom staff.', parts: {
    body: [-6, 0, ['..NNNNNNNN..', '.NLKKKKKKNN.', 'NLKKKKKKKKNN', 'sNKKKKKKKKNs', '.NcccGhGccN.', '.NKKKcxKKNN.', 'NLKKKKKKKKNN', 'NLKOOKKKKKNN', 'NKKOOKKNKKNN', 'NNNNNNNNNNNN']],
    head: [-11, -5, [
      '........RRRRRR........', '.....RRRZZOOzzRRR.....', '...RRZZZZOOOOzzzzRR...', '..RZZOOZZOOOOzzzzzzR..', '.RZZOOOOZZOOzzzOOzzzR.', 'RZZzOOOOzzzzzzOOOOzzDR', 'RZzzzOOzzzzOOzzOOzzzDR', 'RzOOzzzzzzOOOOzzzzzDDR', 'RDOOzzzzzzzOOzzzzDDDDR', '.RRDDDDDDDDDDDDDDDDRR.',
      '...wweWeWeWeWeWeWww...', '....w############w....', '....w###hh###hh##w....', '....we##hh###hh#ew....', '.....eeOOOOOOOOdw.....', '......dOOOOOOOdw......', '.......dOOOOOdw.......', '........dOOOdw........', '.........ddd..........']],
    weapon: [1, 1, ['...TTT...', '..TiivT..', '.TiivvvT.', '.TTTTTTT.', '...eew...', '..WxcW...', '...xcW...', '..WcxW...', '...xcW...', '..sscs...', ...rep('...xcW...', 5), '....W....'], 3] } },
];

export const skins = SKINS.map((s) => {
  const base = heroes.find((h) => h.id === s.hero).parts, parts = {};
  for (const n of Object.keys(base)) { try { parts[n] = part(base[n], ...s.parts[n]); } catch (e) { throw new Error(`${s.id} ${n}: ${e.message}`); } }
  return { id: s.id, name: s.name, picked: !!s.picked, hero: s.hero, idea: s.idea, parts };
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = root + 'src/data/shop.json', shop = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const s of skins.filter((k) => k.picked)) {
    const look = shop.looks.find((l) => l.id === s.id);
    if (!look) { console.log('not in shop.json yet:', s.id); continue; }
    look.parts = s.parts;
    console.log('drawn into shop.json:', s.id);
  }
  // One look per line, so shop.json stays easy to read.
  const text = fs.readFileSync(file, 'utf8'), from = text.indexOf('  "looks": ['), to = text.indexOf('\n  ],', from);
  fs.writeFileSync(file, text.slice(0, from) + '  "looks": [\n' + shop.looks.map((l) => '    ' + JSON.stringify(l)).join(',\n') + text.slice(to));
}
