// HERO SKINS, DRAWN BY HAND (user, 2026-12-24: 'i would rather not the new skin be only reskin' = new shapes, never just new
// colours). A skin redraws every part of a hero (head, body, weapon, shield) as rows of letters, one letter = one colour.
// The TURNING POINTS (JOINTS) are the hero's own, so all of the hero's animation clips work on the skin unchanged.
// Usage: node scripts/art/skins/draw.mjs  -> docs/proposals/skins/<id>.json { id, name, picked, hero, idea, parts } (picked = the user said yes)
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

// The Dragon Knight's body, sword and shield are liked; the HEAD must be a knight's helmet (round 3, the user:
// 'more knight helmet, like davion the dragon knight'; a dragon face, open jaws and a small steel helmet were refused).
const DRAGON = {
    body: [-12, 0, [
      'R......................R', 'RR....................RR', 'RzR..................RzR', 'RzzR................RzzR', 'RzDzR..............RzDzR', 'RzDzzR............RzzDzR',
      'RzDzDzR.SqqqqqqS.RzDzDzR', '.RDzDzRSaqqqqqqqSRzDzDR.', '..RRDzRSaqgggqqqSRzDRR..', '....RRRSaqghgqqqSRRR....', '........SqgggqqS........',
      '........GGGhhGGG........', '........RzzzzzDR........', '........RzzRRzDR........', '........Sqq..qqS........', '........SSSSSSSS........', '.........SS..SS.........']],
    weapon: [1, -4.5, [
      '....h....', '...yhy...', '..yhgoy..', '..yhgoy..', '.yhhgooy.', '.yohgoy..', '..yhgooy.', '.yohgoy..', '..yhgoy..', '..yhgoy..', 'R.yhgoy.R', 'RRRzzzRRR', '..SqqqS..', '...xcW...', '...xcW...', '....z....'], 4],
    shield: [-10, -1, ['.RRRRRRRR.', 'RZzzzzzzDR', 'RZzGGGGzDR', 'RzGhhhhGDR', 'RzGh##hGDR', 'RzGh##hGDR', 'RzGhhhhGDR', 'RzzGGGGDDR', '.RzzzzzDR.', '..RzzDDR..', '...RRRR...']],
};
const DRAGON_HEADS = [
  ['dragon_d', 'Dragon Knight 1', 'A closed steel knight helmet. The dragon is only its top: a red and gold dragon brow with teeth over the visor, and horns.', [-9, -9, [
    '.ew............ew.', '.eew..........eew.', '..eewRRRRRRRReew..', '..ReRZZZZzzzzRwR..', '..RRZZZzGGzzzDRR..', '..RZRRzzGgzzRRDR..', '..RZzhRzGgzRhzDR..', '..RzzzzGhggzzzDR..', '..RGGGGghggGGGGR..',
    '..RO#O#OgGO#O#OR..', '..Sd####da####aS..', '..Sd#hh#da#hh#aS..', '..Sddd##da##aaqS..', '...Sdd#dda#aaqS...', '...Sqdd#da#aqqS...', '....SqqddaaqqS....', '.....SSSSSSSS.....']]],
  ['dragon_e', 'Dragon Knight 2', 'All helmet: polished steel with gold trim, long gold horns sweeping up, a pointed gold nose guard and a red crest.', [-10, -9, [
    '.G................G.', '.GG......RR......GG.', '.GgG....RZzR....GgG.', '..GgG..SRZzRS..GgG..', '..GhgSSdRZzRaSSghG..', '...GhgdddZzaaaghG...', '...SGhgddggaaghGS...', '...SdGhggGGgghGaS...', '...Sd#GGgGGgGG#aS...',
    '...Sd###GhgG###aS...', '...Sd#hh#gG#hh#aS...', '...Sdd###gG###aaS...', '....SddR#gG#RaaS....', '....Sddd#gG#aaaS....', '.....SdddgGaaaS.....', '......SSqgGqSS......', '........SSSS........']]],
];

const SKINS = [
  ...DRAGON_HEADS.map(([id, name, idea, head]) => ({ id, name, hero: 'knight', idea, parts: { ...DRAGON, head } })),
  // FREE skins are SUBTLE (user: 'for the free skin I want like a subtle change, not an entirely new concept skin'): the same
  // hero with a few new pieces.
  { id: 'seeker_knight', name: 'Seeker Knight', hero: 'knight', idea: 'An example of a subtle free skin. Still your Knight, with a taller teal plume, a gold band on the helmet, a small teal cape and a teal gem on the shield and sword.', parts: {
    body: [-7, 0, [
      '...SrrrrrrS...', '..SarrrrrrST..', '..SdrrrrrrSvT.', '..SdrrrrrrSvT.', '...SrrrrrrSvvT', '...GGGgGGGGvvT', '...rrrrrrrrvvT', '...SaarraqSTvT', '...SaaSSaqS.T.', '..WWWWWWWW....', '....WW..WW....']],
    head: [-7, -10, [
      '.........TT...', '.......TTivT..', '...SSSTivvvT..', '..SddddTivTTT.', '.SddddddTTaSvT', 'SGgggggggggGGS', 'Sd##d##d##aqqS', 'Sd##d##d##aqqS', 'SddddddddaaaqS', 'SddqdqdaqaqqqS', '.SddddaaaaqqS.', '..SaaaaaqqqS..', '...SSSSSSSS...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SddaS.', 6), 'GggiggG', 'SaaxGG.', '..SxW..', '...W...']],
    shield: [-9, -1, ['.GGGGGG.', 'GggggggG', 'GgTTTTGG', 'GgTivTGG', 'GgTvvTGG', 'GgTTTgGG', '.GgTgGG.', '..GgGG..', '...GG...']] } },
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
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const s of skins) { fs.writeFileSync(`${root}docs/proposals/skins/${s.id}.json`, JSON.stringify(s) + '\n'); console.log(s.id); }
