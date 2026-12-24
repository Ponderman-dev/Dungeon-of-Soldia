// HERO SKINS, DRAWN BY HAND (user, 2026-12-24: 'i would rather not the new skin be only reskin' = new shapes, never just new
// colours). A skin redraws every part of a hero (head, body, weapon, shield) as rows of letters, one letter = one colour.
// The TURNING POINTS (JOINTS) are the hero's own, so all of the hero's animation clips work on the skin unchanged.
// Skins with `picked: true` (the user said yes) are what the game shows: this script writes their parts into the look with
// the same id in src/data/shop.json (name / price are edited there). Not picked = only on the review page.
// SEEKER GENESIS skins (user: 'entirely new skin that based on the genesis token looks', NOT added details): the token = a ball
// of dark polished metal in thick twisting bands, bright edges, black gaps. `orb()` draws that ball at any size.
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
  1: '0c1a24', 2: '1d3d4c', 3: '34667a', 4: '5b9bae', 5: 'a5dbe4', 6: 'effdfb', 7: '6ff0d0', // GENESIS metal: black gap .. glint, mint light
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

// The token: a ball `d` pixels wide, three metal bands twisting into the middle, lit from the top left. `rim` = a two-letter metal rim (a shield).
function orb(d, rim = '') {
  const c = (d - 1) / 2, R = d / 2;
  return Array.from({ length: d }, (_, y) => Array.from({ length: d }, (_, x) => {
    const u = (x - c) / R, v = (y - c) / R, q = Math.hypot(u, v);
    if (q > 0.98) return '.';
    if (rim && q > 0.8) return u + v < 0.2 ? rim[0] : rim[1];
    if (q > 0.86) return u + v < -0.75 ? '3' : '1'; // the edge, a soft light on the top left
    const t = (((Math.atan2(v, u) / (2 * Math.PI)) * 3 + q * 1.25) % 1 + 1) % 1, lit = -(u + v) / 2;
    let tone = t < 0.2 ? 1 : t < 0.38 ? 5 : t < 0.62 ? 4 : t < 0.84 ? 3 : 2;
    if (tone > 1 && lit < -0.25) tone -= 1;
    if (tone === 5 && lit > 0.2) tone = 6;
    return String(tone);
  }).join(''));
}
// Lays `top` over `rows` with its corner at (x, y); '.' = see-through. `pad` = empty [left, right, above, below] added first.
function lay(rows, top, x, y, pad = [0, 0, 0, 0]) {
  const w = rows[0].length + pad[0] + pad[1], empty = '.'.repeat(w);
  const g = [...Array(pad[2]).fill(empty), ...rows.map((k) => '.'.repeat(pad[0]) + k + '.'.repeat(pad[1])), ...Array(pad[3]).fill(empty)].map((k) => [...k]);
  top.forEach((k, j) => [...k].forEach((ch, i) => { if (ch !== '.') g[y + j][x + i] = ch; }));
  return g.map((k) => k.join(''));
}

const SKINS = [
  // SEEKER GENESIS SET. User rules, learned over three refused rounds: more than a few added details, but it must stay THE HERO in this
  // game: refused = robots with a light sword ('did u forget what game are we in?') and whole new people ('i wouldnt even call it
  // a skin, it's an entirely new character!'). So: the hero's own shape, face, weapon and one of their own colours stay; the
  // gear is re-forged in the token's twisted metal.
  { id: 'genesis_k', name: 'Genesis Knight', hero: 'knight', idea: 'Still your Knight: the same round helmet with its eye slits, red tabard, sword and red shield. The armour is re-forged from twisted Genesis metal, the plume is a metal curl, and the shield carries the token.', parts: {
    body: [-6, 0, ['.1111111111.', '155433223321', '144rrrrrr221', '.14rrrrrr21.', '..1rrrrrr1..', '..GGGgGGGG..', '..1rrrrrr1..', '..154rr321..', '..143..221..', '.1111..1111.', '..111..111..']],
    head: [-7, -10, [
      '.........111..', '.......115651.', '......1554111.', '...11114431...', '..15544331331.', '.1554331133221', '15433115433221', '15555554444321', '15##5##4##4321', '15##5##4##4321', '15555444443321', '14414143413221', '.144433311221.', '..1333222221..', '...11111111...']],
    weapon: [2, -5.5, ['...1...', '..1d1..', ...rep('.1daa1.', 7), '3451543', '.15731.', '..1x1..', '...W...'], 1],
    shield: [-10, -1, lay(['.gggggggG.', 'gzzzzzzzrG', ...rep('gzzzzzzrrG', 6), '.GzzzzrrG.', '..GzzrrG..', '...GGGG...'], orb(7), 1, 1)] } },
  { id: 'genesis_r', name: 'Genesis Rogue', hero: 'rogue', idea: 'Still your Rogue: the same pointed hood, eyes and purple mask, with his dagger. The hood is wound from bands of Genesis metal that end in a curl, with a metal collar and shoulder guards.', parts: {
    body: [-5, 0, ['..111111..', '.15433221.', '1541pp3221', 's141pp311s', '.131pp321.', '.11xgGW11.', '.11544311.', '.1PP11PP1.', '.1PP##PP1.', '.########.', '..##..##..']],
    head: [-7, -9, [
      '........111...', '......115651..', '.....1554131..', '....15443111..', '...1554331321.', '..155433113321', '.1543311554321', '15431111111321', '141ss#sss#c131', '141ss#sss#c131', '141PpppppPP131', '.13PPPPPPPP31.', '..1554332211..', '...11111111...']],
    weapon: [1, -6, ['...1..', '..1d1.', ...rep('..1da1', 5), '.35543', 's57xs.', '.sx1..'], 1] } },
  { id: 'genesis_m', name: 'Genesis Mage', hero: 'mage', idea: 'Still your Mage: the same bent hat, orange eyes, grey beard and orange belt. The hat and robe are wound in Genesis metal bands, and the crystal on his staff is now the token.', parts: {
    body: [-6, 0, ['...111111...', '..15443321..', '.1543113321.', 's1415543211s', '.11uuuuuu11.', '.1554332221.', '.1431154321.', '115431154321', 'Guuuuuuuuugg', '.GGGGGGGGGG.']],
    head: [-7, -6, [
      '.........111..', '.......115651.', '......1554131.', '.....15443111.', '....155433131.', '...1543311321.', '..154331154321', '.1543115543321', '11111111111111', '.11#uu##uu#11.', '.11ddddddda11.', '..1ddddddaa1..', '...dddddaaq...', '...dddddaaq...', '....ddddaa....', '.....ddaa.....', '......qq......']],
    weapon: [2, 1, [...orb(8), '.WxccxW.', '...xW...', '..sxWs..', ...rep('...xW...', 5)], 2] } },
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
