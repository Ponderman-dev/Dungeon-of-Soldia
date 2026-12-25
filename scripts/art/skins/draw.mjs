// HERO SKINS, DRAWN BY HAND (user, 2026-12-24: 'i would rather not the new skin be only reskin' = new shapes, never just new
// colours). A skin redraws every part of a hero (head, body, weapon, shield) as rows of letters, one letter = one colour.
// The TURNING POINTS (JOINTS) are the hero's own, so all of the hero's animation clips work on the skin unchanged.
// Skins with `picked: true` (the user said yes) are what the game shows: this script writes their parts into the look with
// the same id in src/data/shop.json (name / price are edited there). `kept: true` = the user said yes, but it is not in
// the game yet (how free skins are unlocked is still open): it is off the review page and waits here. Not picked = only on the review page.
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
  N: '2c5a34', K: '4f8f3a', L: '8cc24a', n: 'c8e87a', // green
  P: '3a2468', p: '6a45ac', l: 'a884e0', // purple
  B: '24306e', b: '3b5fc4', m: '6f9bea', // blue
  T: '346878', v: '5fa3b0', i: 'bfe7e6', // teal glow
  k: '8a7d68', // cream's shade
  j: '4a2e80', J: '7a4fc0', M: '54427a', A: '7460a4', C: 'c88860', // the Rogue's and Mage's own purples, skin shade
  e: 'efe6cf', w: 'b8ac90', s: 'f2c9a0', // bone, skin
  1: '163443', 2: '1a4153', 3: '245a6c', 4: '397789', 5: '7cc3c9', 6: 'f2fdfb', 7: '6ff0d0', // GENESIS metal: outline (coloured, never near-black: user) .. glint, mint
};
const heroes = JSON.parse(fs.readFileSync(root + 'src/data/heroes.json', 'utf8'));
// Where each part of a hero turns, in character pixels (feet = 0, 0).
const joint = (p) => { const [ax, ay] = p.anchor || [p.w / 2, p.h / 2]; return [p.x - p.w / 2 + ax, p.y - p.h / 2 + ay]; };
// One part: its left and bottom edge in character pixels; it turns around the same point as the hero's own part.
// `out` moves the whole part (hand too) to the right, for a bigger weapon that would cover the face.
// KEEP IT SMALL: the hand must touch the body like the plain hero's (user: 'Why is the hand is too far?'; skins.test.mjs checks it). Face covered? Draw a forearm on the weapon.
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
const BOW = (top, hand) => [...top, hand, ...[...top].reverse()]; // a bow is the same above and below the hand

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

// A new top for a head: `top` replaces its first `drop` rows (`l` / `r` = empty columns added to the head to make room).
// (A closed curl with a mint bead looked like a one-eyed bird sitting on the head: keep curls open, no bead.)
const crown = (rows, top, drop, l = 0, r = 0) => [...top, ...rows.slice(drop).map((k) => '.'.repeat(l) + k + '.'.repeat(r))];
const HOOK = ['..........1111..', '........1155551.', '.......155411451', '......15541..141', '.....15541...11.']; // a long hat tip, bent over
// A cape behind the body, wider towards the ground: `l` / `r` = how far it reaches out left / right, `len` = rows long,
// `torn` = ragged hem (else a silver one). The body's left edge moves by -l.
function cape(rows, l, r, len, torn = false) {
  const bw = rows[0].length, w = bw + l + r, g = [];
  for (let y = 0; y < rows.length; y++) {
    const t = Math.min(1, y / (len - 2)), a = l - Math.round(l * t), b = w - 1 - (r - Math.round(r * t));
    g.push([...Array(w).keys()].map((x) => {
      if (y >= len || x < a || x > b) return '.';
      if (x === a || x === b || y === 0) return '1';
      if (y === len - 1) return torn ? (x % 4 < 2 ? '1' : '.') : (x < w * 0.6 ? 'd' : 'a');
      if (torn && y === len - 2 && x % 4 > 1) return '1';
      return x > l + 1 && x < l + bw - 2 ? '1' : x === a + 1 ? '5' : x === a + 2 ? '4' : '3'; // dark inside, so the legs stay clear
    }).join(''));
  }
  return lay(g, rows, l, 0);
}

const SKINS = [
  // FREE SET 1 (unlocked by playing). User: 'a different kind of armor but the same level. not feeling too glorious not feeling to
  // gimmicky' = another ordinary outfit, own colour kept, as clean and strong a shape as the hero's own. Round 1 (bucket helm + mail,
  // headband + brown hair, deep hood) refused: 'no for all of these, but u get the direction right'. Round 2 = two options each.
  // Heads FACE THE PLAYER like the hero's own (user: 'looks to right facing'): keep eyes / slits where the hero has them.
  { id: 'free_knight_a', name: 'Plate Knight', hero: 'knight', kept: true, idea: 'An open-faced war helm, now smaller, with a narrower T-shaped gap, calm steel shading (one light side, one dark side). A thick red brush over the top and down the back, blue cloth, a tall blue and white shield, a long sword.', parts: {
    body: [-6, 0, ['.SSSSSSSSSS.', 'SddSddaaSaaS', 'SddSddaaSaaS', 'SaaSddaaSaaS', '.SSSddaaSSS.', '..WxxggxxW..', '..bbbBbbBB..', '..bbbBbbBB..', '..SdaSSdaS..', '..SdaSSdaS..', '..SSSSSSSS..']],
    head: [-9, -10, ['..rrrrrrr......', '.rzzzzzzzr.....', 'rzzzzzzzzDr....', 'rDrrrrrrzzDr...', 'rr..SSSSrzDrS..', '...SdddddrDaaS.', '..SddddddaaaaqS', '..SddddddaaaaqS', '..Sd###dd###aqS', '..Sd###da###aqS', '..Sddd#da#aaaqS', '..Sdddd##aaaaqS', '..Sdddd##aaaqS.', '...Sddd##aaSS..', '....SSS..SSS...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SddaS.', 8), 'qdaaaqq', 'SaaxWS.', '..xW...', '...W...'], 1],
    shield: [-10, -0.5, ['.aaaaaaq.', 'abbbbbbBq', 'abbbbbOBq', 'abbbbOOBq', 'abbbOObBq', 'abbOObbBq', '.aOObbBq.', '.aObbBBq.', '..abBBq..', '...aBq...', '....q....']] } },
  { id: 'free_knight_b', name: 'Shieldbearer', hero: 'knight', kept: true, idea: 'A different shield: a tall wooden tower shield with steel edges and a red band across it. Pointed steel cap with a nose guard, a mail collar, a quilted BLUE coat.', parts: {
    body: [-5, 0, ['.BBBBBBBB.', 'BbbBbbBbBB', 'BbbBbbBbBB', 'BbbBbbBbBB', 'sbbBbbBbBs', '.WxxggxxW.', '.BbbBbBbB.', '.BbbBbBbB.', '..WxWWxW..', '.WWWWWWWW.', '..WW..WW..']],
    head: [-7, -10, ['......SS......', '.....SddS.....', '....SdddaS....', '...SddddaaS...', '..SdddddaaqS..', '.SddddddaaaqS.', '.SqqqqqqqqqqS.', '.SasssddsssqS.', '.Sqs#sdds#saS.', '.Sas#sdds#sqS.', '.SqaqaqaqaqaS.', '..SqaqaqaqqS..', '...SSSSSSSS...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SddaS.', 6), 'GggggGG', 'SaaxWS.', '..xW...', '...W...']],
    shield: [-11, 0.5, ['.aaaaaaaa.', 'axcxWxcxWa', 'axcxWxcxWa', 'arzzzzzzra', 'arzzddzzra', 'arzdaadzra', 'arzzaazzra', 'arzzzzzzra', 'axcxWxcxWa', 'axcxWxcxWa', 'axcxWxcxWa', '.qqqqqqqq.']] } },
  { id: 'free_rogue_a', name: 'Night Blade', hero: 'rogue', kept: true, idea: 'Pushed further: a dark grey suit and head wrap instead of purple, a purple headband knotted at the back, a red mask and flying scarf, purple leg wraps, and a longer straight blade.', parts: {
    body: [-5, 0, ['..SSSSSS..', '.SqqqqqSS.', 'SqzqqqqrSS', '#SqzqqrSS#', 'sSqqzrqSSs', '.RzzggrrR.', '.SqqqSSSS.', '.Sqq..SSS.', '.jJj..jjj.', '.jjj..jjj.', '.##...##..']],
    head: [-11, -6, ['.......SSSSSSS....', '.....SSqqqqqSSS...', '....SqqqqqqqSSSSS.', '....SqqqqqqqSSSSSS', '.jj.SqqqqqqSSSSSSS', 'jJjjJJJJJJJJJjjjjj', 'jj..SqssssssssCCSS', 'j...Sqss#sss#sCCSS', '....Sqss#sss#sCCSS', '....RzzzzzzzrrrrRR', '....RRRRRRRRRRRR..', '..RRzzzzzzzzzrrR..', '.RzzrrrrrrrrrrrR..', 'RzzrRRRRRRRRRRR...', 'RzrR..............', 'RrR...............', '.R................']],
    weapon: [1, -6, ['....SS', '...SdS', '..SdaS', ...rep('..SdaS', 8), '.rrrr.', 'sssjs.', '..jj..'], 1] } },
  { id: 'free_rogue_b', name: 'Highwayman', hero: 'rogue', kept: true, idea: 'No purple left in his clothes: a wide brown leather hat with a green band, a green mask and sash, a long brown coat over a white shirt, tall boots, and a longer thin blade.', parts: {
    body: [-6, 0, ['..WWWWWWWW..', '.WxxWOOWWWW.', '.WxxWOOWWWW.', 'WxxxWOOWWWWW', 'sxxxWOOWWWWs', '.NKKKggNNNN.', '.WxxW##WWWW.', '.WxxW##WWWW.', 'Wxxx#..#WWWW', '..SSS..SSS..', '..SSS..SSS..']],
    head: [-9, -10, ['......WWWWWW......', '.....WxxxxxWW.....', '.....WxxxxxxWW....', '....WxxxxxxxWW....', '....KKKKKKKKNNN...', '.WWWxxxxxxxxxWWWW.', 'WxxxxxxxxxxWWWWWWW', '.WWWWWWWWWWWWWWWW.', '...WsssssssssCW...', '...Wss#sss#ssCW...', '...Wss#sss#ssCW...', '...NKKKKKKNNNNN...', '....NKKKKNNNNN....', '.....NNNNNNNN.....']],
    weapon: [1, -6, ['...S..', '..SdS.', ...rep('..SdaS', 8), '.qaaaq', 'ssxs..', '..WW..'], 1] } },
  { id: 'free_mage_a', name: 'Scholar', hero: 'mage', kept: true, idea: 'All blue now: a soft puffy scholar cap with a yellow band and a tassel, and a blue robe with an orange stripe, a wide blue shoulder cape with an orange fringe. No beard and no bare face: a tall blue collar with yellow lines, orange eyes, and grey hair at the sides.', parts: {
    body: [-7, 0, ['....bbbbBB....', '..bbbbbbBBBB..', '.bbbbbbbBBBBB.', 'bbbbbbbbBBBBBB', 'GuGuGuGuGuGuGG', '.sBBbbuuBB##s.', '...BbbuuBB#...', '..BbbBuuBBB#..', '..BbbBuuBBB#..', '..GGGGGGGGGG..']],
    head: [-10, -6, ['.......bbbbbbB......', '....bbbbbbbbbbBBB...', '..bbbbbbbbbbbbBBBB..', '.gbbbbbbbbbbbBBBBBB.', '.g.bbbbbbbbbBBBBBB..', '.g..ggggggggGGGG....', 'ggg.ggggggggGGGG....', 'uuu.da########aq....', 'u.u.da#uu##uu#aq....', '...gg##########GG...', '...bbggggggGGGGBB...', '...bbbbbbgGBBBBBB...', '....bbbbbgGBBBBB....', '....bggggggGGGGB....', '.....bbbbgGBBBB.....']],
    weapon: [2, 1, ['...PPPP...', '..PllllP..', 'W.PlOOlP.W', 'WxPlOlpPxW', 'WxPllppPxW', 'WxxPPPPxxW', '.WWxxxxWW.', '...WxxW...', '...sxWs...', ...rep('....xW....', 6)], 1] } },
  { id: 'free_mage_b', name: 'Elder', hero: 'mage', kept: true, idea: 'A clear head this time: a bald old man with grey hair at the sides, bushy white eyebrows and a big beard. A CREAM robe with purple collar, belt and hem, and a staff topped with a long cut crystal.', parts: {
    body: [-6, 0, ['MM.MMMMMM.##', 'MAMeeeewwM##', 'MeeeeewwwwkM', '.eeeeewwwwk.', 'sseeeewwwkss', '..MAAMMMMM..', '..eeewwwwk..', '..eeewwwwk..', '.eeeewwwwwk.', '.MAAAMMMMMM.']],
    head: [-7, -6, ['....CCCCCC....', '..CCssssssCC..', '.CsssssssssCC.', '.CsssssssssCC.', 'SdsssssssssCaS', 'SdOOOsssOOOCaS', 'Sdss#ssss#sCaS', 'Sdss#ssss#sCaS', 'SdddddCCdddaaS', 'SddddddddddaaS', '.SdddddddddaS.', '.SddddddddaaS.', '..SddddddaaS..', '...SddddaaS...', '....SddaS.....', '.....SSS......']],
    weapon: [2, 1, ['....P....', '...PlP...', '..PlOlP..', '..PlllP..', '..PllpP..', '...PpP...', '..WPPPW..', '..WxxxW..', '..sWxWs..', ...rep('...WxW...', 6)], 2] } },
  // ROUND 2 for the seven heroes. User on the 14 below: 'most of these new skin i wouldnt pick because its super mundane design. But i
  // like samurai house guard'. So the recipe = the House Guard's: a WARRIOR in one full matching armour set, a bold colour with a
  // little gold, a helmet / mask with a shape you know at once, a bigger weapon. Never a townsman with a job.
  { id: 'free_berserker_c', name: 'Iron Boar', hero: 'berserker', idea: 'A dark iron boar helm: a steel snout with two ivory tusks growing up from under it, and a spiky RED mane. A round steel plate on each shoulder with the arm under it, over red war cloth, and a big axe with a spike on the back.', parts: {
    body: [-8, 0, ['................', '...SSSSSSSSSS...', '.SSSSrzzDDrSSSS.', 'SddaSrzzDDrSdaqS', 'SdaaSrzzDDrSaaqS', '.SSSWxxggxWWSSS.', '.ssCrzzDzDDrssC.', '.ss.rzzDzDDr.sC.', '....SqS..SqS....', '...SqqS..SqSS...', '...SSSS..SSSS...']],
    head: [-8, -9, ['......z.........', '...z..zz..z.....', '...zz.zZz.zz....', '....zzzZzzzD.z..', '.....zzZzzDDDD..', '..SqqqzZzDSSSS..', '.SqqqqqzDSSSSSS.', '.SqqqqqzDSSSSSS.', '.GgggggggGGGGGG.', '.Sq#ss#sss#C#SS.', '.Sqess#sss#CeSS.', '.SeeSaaaaaaSeeS.', '.SeeSa#aa#aSewS.', '.SqeeSaaaaSewSS.', '..SqeeSSSSewSS..', '....SSSSSSSS....']],
    weapon: [6, -4.5, ['..x.SSS.', 'S.xSddaS', 'SSxdddaS', 'SaxdddaS', 'SSxdddaS', 'S.xSddaS', '..x.SdaS', '..x..SS.', '..x.....', '.sxs....', '.sxC....', '..x.....', '..G.....']] } },
  { id: 'free_archer_c', name: 'Skytalon', hero: 'archer', idea: 'A deep BLUE hood that IS the hawk: its eyes, a gold beak over the forehead and feathers swept back, with the Archer\'s own face under it. A cape of blue feathers with white tips, and a gold and blue bow shaped like wings.', parts: {
    body: [-6, 0, ['..BBBBBBBB..', '.BbmbggbBmB.', 'BbmbbggBBmBB', 'BmbBbggBBBmB', 'sOBObggBOBOs', '..WWxggxWW..', '..BbbbBBBB..', '..BbbbBBBB..', '..xxW..xWW..', '..WWW..WWW..']],
    head: [-8, -9, ['bb...BBBBBB.....', '.bbbBbbbbbBBB...', 'mbbbbbbbbbbBBB..', '.bbb#ObbbO#BBBB.', 'mbbbbbghgbbBBBB.', '.bbBBBgggBBBBBB.', '.bBssssGssssCBB.', '.bBsss#sss#sCBB.', '.bBsss#sss#sCBB.', '.bBsssssssssCBB.', '..bBssssssCCBB..', '..BbbbbbbBBBBB..', '...BBBBBBBBBB...']],
    weapon: [2, 0.5, BOW(['.gg....', 'GbgG...', '..dbB..', '..d.bB.', '..d.bBO', '..d..bB', '..d..bB'], 'ssdssgs'), 2] } },
  { id: 'free_necromage_c', name: 'Bone Lord', hero: 'necromancer', kept: true, idea: 'The same skull and green hair with two great ram horns, armour made of ribs and bone shoulders over a deep PURPLE robe, a green sash, and a scythe.', parts: {
    body: [-6, 0, ['.PPPPPPPPPP.', 'keePeeewPeek', 'kewPpeePPewk', '.ePeeeeewPe.', '..PppeePPP..', '..PeeeeewP..', '..KLLLLLKN..', '..PppPpPPP..', '.PppPppPPPP.', '.PP.PPP.PPP.']],
    head: [-10, -9, ['.........L..L.......', '..kkk...LnLLnL...kkk', '.keeekkLnnLLnKkkeeek', 'keewkeeeLLLLKeeekwek', 'kew..kkeeeeeewkk..ek', 'kew..keeeeeeeewk..ek', 'keek.k##eeee##wk.kek', '.kk..k##eeee##wk.kk.', '.....keee##eewwk....', '......ke#e#e#ewk....', '......keeeeeewk.....', '.......kkkkkkk......']],
    weapon: [2, 1, ['..SSSSSSS...', '.SddddddaSS.', '..SxSSSdddaS', '...x...SSdaS', '...x.....SaS', '...x......S.', '..KLK.......', '...x........', '..exe.......', ...rep('...x........', 6)], 2] } },
  { id: 'free_cleric_c', name: 'Thornrose', hero: 'cleric', idea: 'A crown of tall thorns with a RED rose in place of the antlers, a dark green thorn collar and armour with roses on the shoulders, and a thorny staff with one big rose.', parts: {
    body: [-6, 0, ['..NNNNNNNN..', '.zZNKKKNNzD.', 'zhzNKzKNNzhD', 'DzDNKKKNNDzD', '.s.GgggGG.s.', '..NKzKzNNN..', '..NKzKzNNN..', '.NKKzKzKNNN.', '.NKzKKKzNNN.', 'zzzDzzDzDDDD']],
    head: [-8, -9, ['..N...N..N...N..', '.NK..NK..KN..KN.', '.NKN.NKzzKN.NKN.', '..NKKKzZhzKKKN..', '..NNKNKzzKNKNN..', '.SdddddddddddaS.', '.SddssssssssaaS.', '.Sddss#sss#CaaS.', '.Sddss#sss#CaaS.', '.SddsssssssCaaS.', '.SddNNNNNNNNaaS.', '.SddKNKNKNKNaaS.', '..SS.NNNNNN.SS..']],
    weapon: [2, 1, ['...rrr....', '..rzzzr...', '.rzZzzDr..', '.rzzhzDr..', '.rzzzDDr..', '..rDDDr...', '.L..K..L..', '..KKK.K...', '...sKs....', '....KK....', '....K.....', '...KK.....', '....K.....', '....KK....', '....K.....']] } },
  { id: 'free_warden_c', name: 'Dreadgate', hero: 'bard', idea: 'His cage helmet as a castle gate: dark iron with spikes on top, gold band, thick bars and two ORANGE eyes glowing behind them. Iron plate over orange cloth with a chain across the chest, and a heavier hook with a spike on the back.', parts: {
    body: [-7, 0, ['..SSSSSSSSSS..', '.SaaSouuoSaqS.', 'SdaqSouuoSaqqS', 'SaqSaqaqaqSqqS', 'SSSSoaouoySSSS', '.ss.WxggxW.sC.', '...youuooyy...', '...youuooyy...', '...SqS..SqS...', '..SSSS..SSSS..']],
    head: [-8, -9, ['.a...a...a...a..', '.aS..aS..aS..aS.', 'SqqqqqqqqqqSSSSS', 'GgggggggggGGGGGG', 'Sq#a##a##a##a#SS', 'Sq#auua##auua#SS', 'Sq#a##a##a##a#SS', 'SqaaaaaaaaaaaaSS', 'Sq#a##a##a##a#SS', 'Sq#a##a##a##a#SS', '.SqqqqqqqSSSSSS.', '..S.SS.SS.SS.S..']],
    weapon: [2, 0, ['.....SSSSS.', '....SddddaS', '...SdaSSdaS', '.SSSdS..SdS', 'SdddaS..SdS', '.SSSdS.SdaS', '...SdS..SS.', '...SdS.....', '...sus.....', '...sos.....', '....uG.....', '....xW.....', '....xW.....', '....WW.....'], 1] } },
  { id: 'free_alchemist_c', name: 'Viper', hero: 'alchemist', idea: 'A wide GREEN cobra hood with white fangs, a black face with two shiny YELLOW eyes, a purple collar, green scale armour with a yellow belly, and a round flask of purple venom.', parts: {
    body: [-5, 0, ['..NNNNNN..', '.NKhhhKNN.', 'NLKghgKNNN', 'sLKhhgKNNs', '.PpPhhPpP.', '.NKghgNNN.', '.NKhhgNNN.', '.NKN..NNN.', '.PpP..PPP.', '..PP..PP..']],
    head: [-8, -9, ['.....NNNNNN.....', '...NNLLLKKNNN...', '..NLLLLKKKKNNN..', '..NN#LLKKK#NNN..', '.NLLLLLKKKKKKNN.', '.NLNONNNNNNONNN.', 'NLKNO######ONKNN', 'NLKN#Oh##Oh#NKNN', 'NLKN#gg##gg#NKNN', 'NhKN########NKNN', 'NLKNP######PNKNN', '.NhKNpPpPPPNKNN.', '..NNNNNNNNNNNN..']],
    weapon: [2, 2, ['...GG...', '..sggs..', '..SdaS..', '..SdaS..', '.SdllpS.', 'SdlOlppS', 'SllllppS', 'SllpppPS', '.SppPPS.', '..SSSS..'], 1] } },
  // FREE SET 1, the other seven heroes, same rules: clearly different headgear + main colours + weapon shape, two or three calm
  // tones, facing the player, ordinary gear, nothing that looks like another game's character (a red cap + moustache + blue shirt = Mario) or a
  // pointed cloth hood with eye holes.
  { id: 'free_berserker_a', name: 'Raider', hero: 'berserker', idea: 'An iron cap with short horns, a big orange beard in two braids, a fur collar over a BLUE tunic, and a one-sided axe.', parts: {
    body: [-6, 0, ['.eeeewwwwwk.', 'eewewewwwkkk', 'ssBbbbbbBBsC', 'ssBbbbbbBBCC', '.sBbbbbbBBC.', '.WxxxggxxxW.', '..BbbbbBBB..', '..BbbbBBBB..', '..qqq..qqq..', '.Wxxx..xxWW.', '..WWW..WWW..']],
    head: [-7, -8, ['e............e', 'ew..SSSSSS..we', 'eewSddddaaSewk', '.eSddddddaaSk.', '..SddddddaaS..', '.SqqgqqqqgqqS.', '.yssssssssCCy.', '.yoss#sss#Coy.', '.yoss#sss#Coy.', '.yooossssoooy.', '.yuoooooooooy.', '..yuooooooyy..', '..yuooyooyy...', '...yoy.yoy....', '...gyg.gyg....']],
    weapon: [4, -4.5, ['..W.SSS.', '..xSddaS', '..xdddaS', '..xdddaS', '..xSddaS', '..x.SdaS', '..x..SS.', '..x.....', '.sxs....', 'ssxC....', '..x.....', '..W.....']] } },
  { id: 'free_berserker_b', name: 'Pit Fighter', hero: 'berserker', idea: 'No hood: a shaved head with a dark topknot, red paint on the cheeks, one steel shoulder plate on a bare chest, GREEN trousers, and a heavy steel hammer.', parts: {
    body: [-6, 0, ['.SSSSCCCCC..', 'SdddaSssssC.', 'SddaaSssssCC', '.SSSSsssCssC', '.sssssssCCC.', '.WxxxggxxxW.', '..KKKKNNNN..', '..KKKKNNNN..', '..KKN..NNN..', '.Wxxx..xxWW.', '..WWW..WWW..']],
    head: [-7, -9, ['.....SSSS.....', '....SqqSSS....', '.....SqSS.....', '......rr......', '...ssssssCC...', '..ssssssssCC..', '.CssssssssCCC.', '.Csss#sss#CCC.', '.Csss#sss#CCC.', '.CzzzssszzDCC.', '.CssssssssCCC.', '..CsWWWWsCCC..', '...CssssCCC...', '....CCCCCC....']],
    weapon: [2, -4.5, ['SSSSSSSSS', 'SdddddaaS', 'SdddddaaS', 'SddddaaaS', 'SSSSSSSSS', ...rep('....x....', 3), '...sxs...', '...sxC...', '....x....', '....W....'], 1] } },
  { id: 'free_archer_a', name: 'Hunter', hero: 'archer', idea: 'A RED hunting hat with a white feather over brown hair, a leather vest on a cream shirt, green trousers, and a curved bow.', parts: {
    body: [-4, 0, ['.WxeexW.', 'WxxeexWW', 'WxxeexWW', 'ssxxxWWs', '.WWggWW.', '.WxxxWW.', '.KKKNNN.', '.KKNNNN.', '.xxWWxW.', '.WW..WW.']],
    head: [-7, -9, ['.........OO...', '.......OOdO...', '....RRRROdO...', '..RRzzzzOdRR..', '.RzzzzzzzrrrR.', 'RzzzzzzzrrrrrR', 'RRRRRRRRRRRRRR', '.WxxsssssCxxW.', '.Wxss#sss#CxW.', '.Wxss#sss#CxW.', '.WxssssssCCxW.', '..WsssssssCW..', '...CCCCCCCC...']],
    weapon: [2, 1.5, BOW(['.WW....', 'WcxW...', '..dxW..', '..d.xW.', '..d.xW.', '..d..xW', '..d..xW', '..d..xW'], 'ssdsszs')] } },
  { id: 'free_archer_b', name: 'Watchman', hero: 'archer', idea: 'A steel helmet with a wide brim, a green scarf up to the chin, a quilted YELLOW coat, and a tall plain longbow with steel tips.', parts: {
    body: [-4, 0, ['.GGGGGG.', 'GgGggGGG', 'GgGggGGG', 'sgGggGGs', '.WWxxWW.', '.gGggGG.', '.gGggGG.', '.NKKNNN.', '.xxWWxW.', '.WW..WW.']],
    head: [-7, -9, ['.....SSSS.....', '...SSddaaSS...', '..SddddddaaS..', '..SddddddaaS..', '.SqqqqqqqqqqS.', 'SddddddddaaaaS', '.SSSSSSSSSSSS.', '.Nsss#sss#sCN.', '.Nsss#sss#sCN.', '.NKssssssCCKN.', '.NKKKKKKKKNNN.', '..NKKKKKKNNN..', '...NNNNNNNN...']],
    weapon: [3, 2.5, BOW(['.a....', '.xW...', '.dxW..', '.d.xW.', '.d.xW.', '.d..xW', '.d..xW', '.d..xW', '.d..xW'], 'sdssNs')] } },
  { id: 'free_samurai_a', name: 'Ronin', hero: 'samurai', idea: 'No straw hat: black hair tied up, a red headband with loose ends, a CREAM jacket over wide blue trousers, and a long sword with a red grip.', parts: {
    body: [-5, 0, ['.eewssewk.', 'eeeewswwwk', 'eeeeewwwwk', 'seeeewwwks', '.BbbbbBBB.', '.BbbBbBBB.', '.BbbBbBBB.', 'BbbbBbBBBB', '..cc..cx..', '..WW..WW..']],
    head: [-10, -9, ['........SqSS.....', '.........SS......', '......SSSSSSSS...', '.....SqqqSSSSSS..', '....SqqSSSSSSSSS.', 'rr..rzzzzzzzzDDr.', '.rzrSqssssssssSS.', 'rzr.Sqss#sss#CSS.', 'rr..Sqss#sss#CSS.', '....SsssssssssCS.', '.....SsssssssCS..', '......CCCCCCCC...']],
    weapon: [3, -4, ['....S.', ...rep('...SOS', 3), '..SOdS', ...rep('..SOS.', 4), '.SOdS.', ...rep('.SOS..', 3), '.qqqq.', 'srrs..', '.szr..', '..z...']] } },
  { id: 'free_samurai_b', name: 'House Guard', hero: 'samurai', kept: true, idea: 'A round RED lacquered helmet with side guards and a plain gold brim, an iron half mask with his one white eye above it, red plate over blue cloth, and a broader sword.', parts: {
    body: [-5, 0, ['rrrrrrrrrr', 'rzzDrrzDDr', 'rBzzzDDDBr', 'sBgGgGgGBs', '.BzzzDDDB.', '.WxxggxxW.', '.rzDrrzDr.', '.rzDrrzDr.', '.Bbb..bBB.', '..WW..WW..']],
    head: [-8, -9, ['.......gG.......', '.....rrrrrr.....', '...rrzzzDDDrr...', '..rzzzzDDDDDDr..', '..rzzzzDDDDDDr..', '.GgggggggGGGGGG.', 'rr############rr', 'rzr#######O##rDr', 'rzrqqqqqqqSSSrDr', 'rr.qaqaqaqSSS.rr', '...SqqqqqSSSS...', '....SSSSSSSS....']],
    weapon: [3, -4, ['.....SS', '....SOS', '...SOdS', '...SOdS', ...rep('..SOdS.', 8), 'GggggG.', '..bs...', '.sBb...', '..bs...', '..B....']] } },
  { id: 'free_cleric_a', name: 'Herbalist', hero: 'cleric', idea: 'No antlers: a green headscarf over brown braids, a BROWN dress with a cream apron, and a staff with a big bundle of herbs tied on top.', parts: {
    body: [-5, 0, ['..WWWWWW..', '.WxxxxxWW.', 'WxxeeewxWW', 'sxxeeewxWs', '.WggggGGW.', '.WeeeewkW.', '.xeeeewkW.', 'xxeeeewkWW', 'xxeeeewkWW', 'WWWWWWWWWW']],
    head: [-7, -8, ['.....NNNN.....', '...NNKKKKNN...', '..NKKLKKKNNN..', '.NKLKKKLKKNNN.', '.NKKKKKKKKKNN.', '.NLLLLLLLKKKN.', '.WxssssssssxW.', '.Wxss#sss#CxW.', '.Wxss#sss#CxW.', '.WxssssssCCxW.', 'WxxWsssssCWxxW', 'WxW.CCCCC..WxW', '.L..........L.', '.W..........W.']],
    weapon: [2, 1, ['..NKN...', '.NKLKN..', 'NKLLKKN.', '.NKLKN..', 'NKLKKKN.', '.NKKKN..', '..zrz...', '...x....', '..sxs...', ...rep('...x....', 6)], 1] } },
  { id: 'free_cleric_b', name: 'Pilgrim', hero: 'cleric', idea: 'A deep TEAL travelling hood with a pale edge, silver hair showing under it, a teal robe with a cream front and rope belt, and a walking staff with a small lantern.', parts: {
    body: [-5, 0, ['..TTTTTT..', '.TvvvTTTT.', 'TvveewTTTT', 'svveewTTTs', '.cccccccc.', '.TveewTTT.', '.TveewTTT.', 'TvveewTTTT', 'TvveewTTTT', 'iiiiiiiwww']],
    head: [-7, -9, ['.....TTTT.....', '...TTvvvvTT...', '..TvvvvvTTTT..', '.TvvvvvvTTTTT.', '.TviiiiiiiwTT.', 'TviddddddaaiTT', 'TvidssssssaiTT', 'Tviss#sss#CiTT', 'Tviss#sss#CiTT', 'TvissssssCCiTT', '.TviiiiiiiiTT.', '.TvvvvvvTTTTT.', '..TTTTTTTTTT..']],
    weapon: [2, 1, ['..WWWWW.', '..Wx..W.', '..Wx.GGG', '...x.GhG', '...x.GgG', '...x.GGG', '...x....', '...x....', '..sxs...', ...rep('...x....', 6)], 1] } },
  { id: 'free_necromage_a', name: 'Gravedigger', hero: 'necromancer', idea: 'The same skull under a battered grey tall hat with a green band, a green scarf, a long BROWN coat, and a shovel for a staff.', parts: {
    body: [-5, 0, ['..WWWWWW..', '.KLLLLKKN.', 'WxxKLWxxWW', 'exxSSSxWWe', '.WxxggxxW.', '.WxxSSxWW.', '.WxxSSxWW.', 'WxxSSSSxWW', 'WxWSSSSWWW', '..WW..WW..']],
    head: [-7, -9, ['...SSSSSSSS...', '...SqqqqSSS...', '...SqqqqSSS...', '...SqqqqSSS...', '...KLLLLKKN...', 'SSSSSSSSSSSSSS', 'SqqqqqqqSSSSSS', '.KLeeeeeewwKN.', '.Ke##eeee##wN.', '.Ke##eeee##wN.', '..keeeeeeewk..', '...e#e#e#ewk..', '...eeeeeewk...', '....kkkkkk....']],
    weapon: [2, 1, ['...S....', '..SdS...', '.SddaS..', '.SddaS..', '.SddaS..', '.SqqqS..', '...x....', '...x....', '..exe...', ...rep('...x....', 5), '..WWW...'], 1] } },
  { id: 'free_necromage_b', name: 'Crypt Monk', hero: 'necromancer', idea: 'The same skull and green hair inside a deep PURPLE hood, a purple robe with two bone-coloured bands and a green sash, and a staff with a small skull and a green flame.', parts: {
    body: [-5, 0, ['..PPPPPP..', '.PpeppePP.', 'PppeppePPP', 'eppeppePPe', '.KLLLLKKN.', '.PpeppePP.', '.PpeppePP.', 'PppeppePPP', 'PppLppLPPP', 'PPPPPPPPPP']],
    head: [-7, -9, ['......PP......', '....PPppPP....', '...PpppppPP...', '..PpppppPPPP..', '.PpllllllpPPP.', '.PpLKLLKLKKPP.', 'Ppe##eeee##wPP', 'Ppe##eeee##wPP', 'PpeeeeeeeewwPP', '.Ppe#e#e#ewPP.', '.PppeeeeewPPP.', '..PPPPPPPPPP..']],
    weapon: [2, 1, ['...L....', '..LnL...', '..KLK...', '.eeeew..', '.e#e#w..', '.eeeew..', '..eew...', '...x....', '..exe...', ...rep('...x....', 6)], 1] } },
  { id: 'free_warden_a', name: 'Gatekeeper', hero: 'bard', idea: 'A closed steel pot helmet with two slits and two bronze bands in place of the cage, a heavy GREEN coat, and a thicker steel hook with a red grip.', parts: {
    body: [-6, 0, ['..NNNNNNNN..', '.NKKKKKNNNN.', 'NKKNKKKNNNNN', 'sNKNKKKNNNNs', 'ssNNKKKNNNss', '.WxxxggxxxW.', '..NKKKNNNN..', '..NKKNNNNN..', '..WWW..WWW..', '..WWW..WWW..']],
    head: [-7, -9, ['..SSSSSSSSSS..', '.SddddddaaaaS.', 'SddddddddaaaaS', 'GgggggggggGGGG', 'SddddddddaaaaS', 'Sd####dd####aS', 'Sd####dd####aS', 'SddddddddaaaaS', 'SddddddddaaaaS', 'GgggggggggGGGG', '.SaaaaaaaqqqS.', '..SSSSSSSSSS..']],
    weapon: [3, 0, ['....SSSSS.', '...SddddaS', '..SdaSSdaS', '..SdS..SdS', '..SdS..SdS', '..SdS.SdaS', '..SdS..SS.', '..SdS.....', '.szzs.....', '.szDs.....', '..zD......', '..xW......', '..xW......', '..WW......'], 1] } },
  { id: 'free_warden_b', name: 'Dungeon Keeper', hero: 'bard', idea: 'A round RED cloth hood with a leather strap and an open slot for the eyes, bare arms, a grey shirt under a long leather apron with keys on the belt, and a three-pointed hook.', parts: {
    body: [-6, 0, ['..qqqqqSSS..', '.qWxxxxxWSS.', 'ssWxxxxxWsCC', 'sssWxxxxWWCC', 'ssCWxxxxWCsC', '.SSSSggSSSS.', '..WxxxxxgW..', '..WxxxxWgW..', '..WWWWWWWW..', '..SSS..SSS..']],
    head: [-7, -9, ['...RRRRRRRR...', '..RzzzzDDDRR..', '.RzzzzzDDDDRR.', '.WxxxxxxxxWWW.', '.RzzzzzDDDDDR.', '.RzssssssssDR.', '.Rzss#sss#sDR.', '.Rzss#sss#sDR.', '.RzzzzzDDDDDR.', '.RzzzzzDDDDDR.', '..RzzzDDDDDR..', '.RRzzDDDDRRRR.', '..RRRRRRRRRR..']],
    weapon: [2, 0, ['.....S.....', '....SdS....', 'SS..SdS..SS', 'SdS.SdS.SdS', 'SdaSSdSSdaS', '.SdaadddaS.', '..SSSdSSS..', '....xWx....', '...sxWs....', '...sxWs....', ...rep('....xW.....', 3), '....WW.....'], 1] } },
  { id: 'free_alchemist_a', name: 'Apothecary', hero: 'alchemist', idea: 'A soft GREEN cap with a gold band, round gold spectacles in place of the goggles, a white moustache, a green coat, and a tall bottle of red medicine.', parts: {
    body: [-5, 0, ['..NNNNNN..', '.NKeeewNN.', 'NKKeewKNNN', 'sKKeewKNNs', '.WxxggxxW.', '.NKeewNNN.', '.NKeewNNN.', 'NKKN..NNNN', '.xxW..xWW.', '..WW..WW..']],
    head: [-7, -9, ['....NNNNNN....', '..NNKKKKKNNN..', '.NKKKKKKKKNNN.', 'NKKKKKKKKNNNNN', '.ggggggggGGGG.', '.WxssssssssxW.', '.WggggsggggGW.', '.Wgm#gggm#GCW.', '.WggggsggggCW.', '.WxssssssCCxW.', '..WsOOOOsCCW..', '...CCCCCCCC...']],
    weapon: [2, 2, ['...xx...', '..sddS..', '..sdaS..', '..SdaS..', '.SdzzzS.', 'SdzZzzDS', 'SzzzzzDS', 'SzzzZDDS', '.SzzDDS.', '..SSSS..'], 1] } },
  { id: 'free_alchemist_b', name: 'Brewer', hero: 'alchemist', idea: 'A TEAL striped headcloth with the goggles pushed up on the forehead, a big orange moustache, a cream shirt under a leather apron, and a round copper flask.', parts: {
    body: [-5, 0, ['..eeewww..', '.eexxxxwk.', 'eeeWxxWwwk', 'ssexxxxwss', '.WWggggWW.', '.WxxxxxWW.', '.WxWxxWxW.', '.WxxxxxWW.', '.qqS..SSS.', '..WW..WW..']],
    head: [-7, -9, ['...TTTTTTTT...', '..TvviiivTTT..', '.TvvvvvvvTTTT.', '.TiiiiiiiivTT.', '.SgmmggmmgGSS.', '.SgmbggmbgGSS.', '.CssssssssCCC.', '.Csss#sss#CCC.', '.Csss#sss#CCC.', '..syyooooyyC..', '.yooouyyuoooy.', '..yy.CCCC.yy..']],
    weapon: [2, 1, ['...GG...', '..sggs..', '...gG...', '.GgggGG.', 'GghgggGG', 'GgLLLLGG', 'GgLnLKGG', 'GgggggGG', '.GGGGGG.'], 1] } },
  // SEEKER GENESIS SET. User rules, learned over four rounds: more than a few added details, but it must stay THE HERO in this
  // game: refused = robots with a light sword ('did u forget what game are we in?') and whole new people ('i wouldnt even call it
  // a skin, it's an entirely new character!'). The hero's own shape, face and weapon stay; the WHOLE outfit is one design in the
  // token's twisted metal ('do the design wholely instead of like covered on some parts'), outline coloured, not dark.
  { id: 'genesis_knight', name: 'Genesis Knight', hero: 'knight', picked: true, idea: 'Your Knight in a full suit of Genesis metal: a tall plume sweeping back, a long cape with a silver hem, a broad sword, and the token\'s swirl on his shield.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '1443d44da221', '144344433221', '.1134433211.', '..14433221..', '..ddddddaa..', '..14143121..', '..14133121..', '..143..231..', '.1443..2331.', '.1111..1111.'], 4, 0, 11)],
    head: [-10, -10, crown([
      '.........111..', '.......115551.', '......1554111.', '...11115431...', '..15555413331.', '.1555541443321', '15555414444321', '14444144444321', 'ddddddddddaaa1', '14##4##4##3321', '14##4##4##3321', '14444444433321', '14141414133221', '.144444433221.', '..1333333221..', '...11111111...'], ['.....111111......', '...1155555511....', '.11554444444331..', '1554411111443311.', '1541.....1144331.', '1541...11114431..', '.11..11443331....'], 4, 3)],
    weapon: [1, -5.5, ['....S....', '...SdS...', '..SddaS..', ...rep('..Sd5aS..', 8), '155d5a441', '1.S575S.1', '...131...', '...131...', '....5....'], 3],
    shield: [-11, -1, lay(['.ddddddddd.', ...rep('d222222222a', 8), '.a2222222a.', '..a22222a..', '...aaaaa...'], SWIRL, 2, 2)] } },
  { id: 'genesis_rogue', name: 'Genesis Rogue', hero: 'rogue', picked: true, idea: 'Your Rogue in one full outfit: a banded hood that ends in a curl, matching mask and tunic, a ragged cloak flying behind him, and a curved dagger.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 's12225521s', '.12255221.', '.dddd5aaa.', '.12552221.', '.15522221.', '.122..221.', '.133..331.', '.111..111.'], 4, 0, 9, true)],
    head: [-7, -9, [
      '........111...', '......115551..', '.....1554131..', '....15541431..', '...1554144321.', '..155414444321', '.1554144444321', '15541111111321', '141ss#sss#c131', '141ss#sss#c131', '14122222221131', '.112222222211.', '..dddddddaaa..', '...11111111...']],
    weapon: [1, -6, ['.SS....', 'SddS...', '.SddS..', '..SddS.', '..S5daS', '..S5daS', '..S5daS', '..S5daS', '.155541', 's57ds..', '.s31...'], 1] } },
  { id: 'genesis_mage', name: 'Genesis Mage', hero: 'mage', picked: true, idea: 'Your Mage in one full robe: the bent hat has a long tip that hooks over, a wide cape hangs from his shoulders, and two metal claws hold the token on his silver staff.', parts: {
    body: [-10, 0, cape(['...111111...', '..12222221..', '.1222225221.', 's1222255221s', '.1dddd5aaa1.', '.1222552221.', '.1225522221.', '122552222221', 'dddddddaaaaa', '.1111111111.'], 4, 0, 10)],
    head: [-7, -6, crown([
      '.........111..', '.......115551.', '......1554131.', '.....15541431.', '....155414431.', '...1554144321.', '..155414444321', '.1554144444321', '.dddddddddaaa.', '15555555444331', '.1##uu##uu##1.', '.11ddddddda11.', '..1ddddddaa1..', '...dddddaaq...', '...dddddaaq...', '....ddddaa....', '.....ddaa.....', '......qq......'], HOOK, 3, 0, 2)],
    weapon: [1, 1, [...lay(['...........', '...........', '1.........1', '51.......15', '51.......15', '51.......15', '151.....151', '1551...1551', '.155515551.', '..1155511..'], BALL(), 1, 0), '....1d1....', '....da5....', '...sdas....', ...rep('....da5....', 5)], 2] } },
  { id: 'genesis_berserker', name: 'Genesis Berserker', hero: 'berserker', picked: true, idea: 'Your Berserker: a metal bear helm with silver jaws and curling horns, a bright strap across his bare chest, a ragged cape, and a huge double axe.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '1sss55sssss1', 's1sss55sss1s', '.1sssc55cs1.', '.ddddd5aaaa.', '..14433221..', '..14332341..', '..1ss11sc1..', '.1443..2331.', '.1111..1111.'], 4, 0, 10, true)],
    head: [-10, -10, lay(['.111............111.', '15551..........15551', '151451........154151', '1.1451........1541.1', '.1551..........1551.', '15541..........14551', '15441..........14451', '.14441........14441.', '..1111........1111..', ...rep('....................', 6)], ['..11......11..', '.1551....1551.', '15441111114431', '15555541444321', '15555414444321', '155#5414#44321', '14455414433321', '14dss#sss#cd21', '144ss#sss#c321', '144ddddddda321', '.14d#d#d#da21.', '..1ddddddda1..', '....111111....'], 3, 2)],
    weapon: [1, -4.5, ['.SS.....SS.', 'SddS.5.SddS', 'SdddS5SdddS', 'Sd5da5da5aS', 'Sd5da7da5aS', 'SddaS5SdaaS', 'SdaS.4.SaaS', '.SS..4..SS.', ...rep('.....3.....', 2), '..sss3s....', '....s4s....', '.....3.....', '.....5.....'], 3] } },
  { id: 'genesis_archer', name: 'Genesis Archer', hero: 'archer', picked: true, idea: 'Your Archer: a banded hood with a long bright feather, a short cape with a silver hem, and a tall bow whose tips curl like the token.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 's122255221', '.1dddaaa1.', '.12255221.', '.12552221.', '.133..331.', '.133..331.', '.111..111.'], 4, 0, 8)],
    head: [-10, -9, crown([
      '.........111..', '.......115551.', '....11115411..', '...1555413321.', '..155541443321', '.1555414444321', '15554144444321', '1555ssssss4321', '155ss#sss#c321', '155ss#sss#c321', '.15ssssssc321.', '..15sssssc21..', '...dddddaaa...', '....111111....'], ['.111..............', '15551.............', '.1d5551...........', '..1d55551...111...', '...11d5555115551..', '.....11dd5541411..'], 2, 3, 1)],
    weapon: [2, 1.5, ['..1111..', '.155541.', '15411441', '141..141', '.1..1431', '..d1431.', '..d.1541', '..d..141', '..d..141', '..ds3ss.', '..d..131', '..d..131', '..d.1431', '..d1431.', '.1..1431', '131..131', '13311331', '.133331.', '..1111..'], 0] } },
  { id: 'genesis_samurai', name: 'Genesis Samurai', hero: 'samurai', picked: true, idea: 'Your Samurai: a wide metal hat with a silver crescent, one white eye in the shadow, a ragged cloak, and a broader long blade.', parts: {
    body: [-9, 0, cape(['.11111111.', '1222225521', '1222255221', 's12255221s', '.1ddd5aa1.', '.12255221.', '.12552221.', '.122..221.', '.133..331.', '.111..111.'], 4, 0, 9, true)],
    head: [-7, -9, crown([
      '.........11...', '.......1551...', '.....155441...', '....15541431..', '..155541444331', '15555414444321', 'dddddddddddaaa', '.1##########1.', '.1######O###1.', '.133333333221.', '.122222222221.', '..1222222221..', '...11111111...'], ['.11........11.', '1d1........1d1', '1dd1..11..1dd1', '.1dd115511dd1.', '..1ddd55ddd1..'], 4)],
    weapon: [3, -4, ['.....SS', '....SOS', '...SOdS', '...SOdS', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '1555541', '.3ss41.', '..413..', '..151..']] } },
  { id: 'genesis_cleric', name: 'Genesis Cleric', hero: 'cleric', picked: true, idea: 'Your Cleric: tall branching antlers of Genesis metal, long silver hair, a pale robe with a long cape, and a staff that ends in a big curl.', parts: {
    body: [-9, 0, cape(['..111111..', '.15555541.', '1555553341', 's15533554s', '.1ddddaa1.', '.15533541.', '.15335541.', '1555555441', 'ddddddaaaa', '.11111111.'], 4, 0, 10)],
    head: [-8, -9, ['.1.............1.', '151.1.......1.151', '1511511...11511.1'.slice(0, 14) + '151', '.1555151.1515551.', '..11551.7.15511..', '...15541d14551...', '..15ddddd7dddd51.'.slice(0, 15) + '1.', '..SdddddddddaS...', '.SddddddddddaaS..', '.SddssssssssaaS..', '.Sddss#sss#caaS..', '.Sddss#sss#caaS..', '.SddassssscaaaS..', '.Sdda555544aaaS..', '.SddaS....SaaaS..', '..SSS......SSS...']],
    weapon: [2, 1, ['...11111..', '..1555541.', '.155111441', '1541.1.141', '141.171141', '141.155141', '1441.11441', '.1431.111.', '..1431....', ...rep('...da.....', 3), 'sssdas....', ...rep('...da.....', 6)], 3] } },
  { id: 'genesis_necromage', name: 'Genesis Necromage', hero: 'necromancer', picked: true, idea: 'Your Necromage: the same skull under tall curling metal hair, a ragged cape, a full robe with the bright swirl, and a horned staff with a big mint flame.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 'e12225521e', '.1ddd5aa1.', '.12255221.', '.12552221.', '1255222221', 'ddddddaaaa', '.11111111.'], 4, 0, 10, true)],
    head: [-9, -9, ['.111....11....111.', '15551..1551..15551', '151451.15541.14151', '1.1451.15541.141.1', '..14551155411441..', '..155411554154431.', '..15441155414441..', '..144eeeeeeee431..', '..14eeeeeeeeew31..', '..14e##eeee##w31..', '..14e##eeee##w31..', '...1eeee##eeew1...', '...1e#e#e#e#ww1...', '....1eeeeeeww1....', '.....dddddaaa.....']],
    weapon: [1, 1, ['.....7.....', '1...777...1', '51..777..15', '51.77677.15', '541.767.145', '1541.7.1431', '.154414431.', '..1155311..', '....1d1....', ...rep('....da.....', 2), '.eeedae....', ...rep('....da.....', 6)], 3] } },
  { id: 'genesis_warden', name: 'Genesis Warden', hero: 'bard', picked: true, idea: 'Your Warden: the barred jail helmet in wide Genesis bands, a ragged jailer\'s cape, and a much larger hook.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '144344433221', 's1143443311s', 'ss1ddd5aa1ss', '.1114433111.', '..14432231..', '..143..231..', '.1443..2331.', '.1111..1111.'], 4, 0, 10, true)],
    head: [-7, -9, [
      '.........111..', '.......115551.', '...1111155411.', '..155554144321', '.1555541444321', 'dddddddddddaaa', ...rep('15#4#4#4#4#321', 4), 'dddddddddddaaa', '.144444433321.', '..11ssssc311..', '....222222....']],
    weapon: [3, 0, ['.....11111..', '....1555541.', '...155111441', '...151...141', '...151..1141', '...151.15541', '...151..111.', '...1541.....', '...1551.....', '..3s51......', '.3ss31......', '..3331......', '...131......', '...131......', '...131......', '...151......', '....1.......'], 1] } },
  { id: 'genesis_alchemist', name: 'Genesis Alchemist', hero: 'alchemist', picked: true, idea: 'Your Alchemist: a banded cap that ends in a curl, silver goggles, a long coat with a silver hem, and a bigger flask of glowing mint.', parts: {
    body: [-8, 0, cape(['..111111..', '.15522551.', '1552222551', 's15277251s', '.1ddd5aa1.', '.14422441.', '.14422441.', '.122..221.', '.133..331.', '.111..111.'], 3, 0, 9)],
    head: [-7, -9, [
      '.........111..', '.......115551.', '....11155411..', '..155541443321', '.1555414444321', '15554144444321', '1ddddddddddda1', '1dOmmmmmmmmda1', '1dmmmmmmmmmda1', '.WxssssssscxW.', '..WssOOOOscx..', '...sssssscx...', '....111111....']],
    weapon: [2, 2, ['...1d1...', '..sdaas..', '...dOa...', '..1dOa1..', '.1dO77a1.', '1dO7577a1', '1O7577731', '1d7755731', '.1777731.', '..11111..'], 1] } },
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
    weapon: [1, -5, ['....SO..', '...SOdS.', '...SOdS.', ...rep('..SOdS..', 4), '.GgggG..', '..szs...', '..xzx...', '...z....'], 1] } },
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
  return { id: s.id, name: s.name, picked: !!s.picked, kept: !!s.kept, hero: s.hero, idea: s.idea, parts };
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
