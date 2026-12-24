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

// The token: a ball `d` pixels wide, three metal bands twisting into the middle, lit from the top left. `core` = mint light inside.
function orb(d, core = false) {
  const c = (d - 1) / 2, R = d / 2;
  return Array.from({ length: d }, (_, y) => Array.from({ length: d }, (_, x) => {
    const u = (x - c) / R, v = (y - c) / R, q = Math.hypot(u, v);
    if (q > 0.98) return '.';
    if (q > 0.86) return u + v < -0.75 ? '3' : '1'; // the edge, a soft light on the top left
    if (core && q < 0.24) return '7';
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
  { id: 'genesis_knight', name: 'Genesis Knight', hero: 'knight', idea: 'His head and shield ARE the token: a ball of twisting metal, with a dark visor and mint eyes. Curved metal armour and a sword of light.', parts: {
    body: [-8, 0, [
      '...1111111111...', '.11544332233111.', '1554315443215431', '1543214332115321', '1432113772113221', '.111.1377321.111', '....15433221....', '....11544211....', '...1543113321...', '...1432..1321...', '...1543..1432...', '..11111..11111..']],
    head: [-8, -10, lay(lay(orb(16), ['.111111111111.', '11777111177711', '11177111177111', '.111111111111.'], 1, 11, [0, 0, 4, 0]),
      ['..........1111', '.......1115651', '.....11544431.', '...115433211..', '..15433211....'], 2, 0)],
    weapon: [1, -4.5, ['....7....', '...767...', ...rep('..76657..', 8), '1.76657.1', '151343141', '.1144311.', '...141...', '...131...', '....7....'], 4],
    shield: [-12, 0, orb(13, true)] } },
  { id: 'genesis_rogue', name: 'Genesis Shade', hero: 'rogue', idea: 'A hood twisted out of metal ribbon, ending in a curl. Nothing inside but two mint eyes. A long ribbon flows behind, and the dagger is a crescent of light.', parts: {
    body: [-14, 0, [
      '..........11111111..', '.11......1543322331.', '15611...15431122321.', '1444411115431773211.', '.11433344331377321..', '...1122333111544311.', '......1111.15433211.', '..........154322331.', '..........143115431.', '..........132115321.', '...........11..11...']],
    head: [-9, -9, [
      '...........111...', '.........115651..', '.......11544131..', '......1544311.1..', '.....154433211...', '....15433112331..', '...1543311544321.', '...1432115433321.', '..15431111111321.', '..14311111111131.', '..14317711771131.', '..13311771177131.', '..13321111111231.', '...133222222331..', '....1155443311...']],
    weapon: [1, -5, ['....7...', '..767...', '.7667...', '.7667...', '.76657..', '..7665..', '..17661.', '.1543321', '...141..', '...131..', '....1...'], 3] } },
  { id: 'genesis_mage', name: 'Genesis Oracle', hero: 'mage', idea: 'A tall hat of metal bands winding up like a shell, a face of pure shadow with mint eyes, and a staff that holds a small token with a glowing heart.', parts: {
    body: [-7, 0, ['...11111111...', '..1554332211..', '.154311154321.', '15431177113321', '14321137711321', '.131543322131.', '..1543113321..', '.155431154321.', '15443211543321', '11111111111111']],
    head: [-10, -5, [
      '..........1111......', '........1156511.....', '.......154431.1.....', '......15443321......', '.....1111543321.....', '....155443111321....', '....144332221111....', '...11111554433221...', '..1554433221111321..', '..1433322111544321..', '.111111115544332211.', '16554433322211111221', '11111111111111111111',
      '...11111111111111...', '...11177111177111...', '...11177111177111...', '...15111111111131...', '...15431111113321...', '....154332233211....', '.....1154433211.....']],
    weapon: [-0.5, 1, [...orb(10, true), '.1.1441.1.', '.15144131.', '..154431..', ...rep('...1541...', 2), '..715417..', ...rep('...1541...', 6), '....11....'], 8] } },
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
