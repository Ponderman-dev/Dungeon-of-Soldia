// THE FIRST HERO at 3/4 of the picked look (user: 'actually, i need the boss to scale 75% smaller'): the look of first-hero-looks.mjs SKETCH2 'big'
// TYPED AGAIN, pixel by pixel, at 41 pixels high (about 1.5x a hero), so his pixels are as big as everybody's. [x, y, rows]; his middle = x 23, soles = y 40.
export const HEAD = [14, 0, [
  '........eee........',
  '........euRe.......',
  '.......eurrRe......',
  '......eureerRe.....',
  '.....eueQQQerRe....',
  '....eureQaQerrRe...',
  '...eurreabcerrrRe..',
  '..etrreQabcQertrRe.',
  '.ertrkeQabcQektrRe.',
  '.etrrkkQdbdQkkrtRe.',
  'ertrrkyykbkyykrrtRe',
  'errrrdkkykykkdrrrRe',
  '.errrabkkkkkcdrrRe.',
  '.eerrabbkkkbcdrRRe.',
  '..errdabbkbbcderRe.',
  '...errdabkbcdrRRe..',
  '....eeeddkddeeee...']];
export const MANTLE = [8, 13, [
  '.....P.....................',
  '...P.PqP.P.................',
  '..PqPPqqPqGG...............',
  '.PpqqPpqPqwwG........eGe...',
  '.PppqqPpqPGgGeeeeeeeeGree..',
  'PpvppqPpqPGGGrrrrrrrrgrrre.',
  'PpvvppqPpqPGwGtrtrtrrGrtre.',
  'PpvvvvpqPpPGwgrtrttrgrrttte',
  '.PPPvvvvpqPGwGggrrrggGrrtre',
  '....PPPPvvPGwgGGggwgGRRRRee',
  '........PPPGwG..GGGG.eeeee.',
  '...........GwG.............',
  '...........GgG.............',
  '............G..............']];
export const TORSO = [17, 20, [
  'ddddddddddddd',
  'dbbbbbbbbbbcd',
  'dbabbbbbbbccd',
  'dbabbbbbbbccd',
  '.dbabbbbbccd.',
  '.dcbbbbbbccd.',
  '..dcbbbbccd..',
  '..NnddbddnN..',
  '.GgggwwwgggG.',
  '.GGGGgwgGGGG.',
  '..dbbdddbcd..',
  '..dbb...bcd..']];
// HIS LEGS (user, round 3: 'good animation but i need the legs not looking like robot'): every pose of a leg is typed by hand: thigh, knee plate, calf,
// ankle, boot. This is the leg on the LEFT of the screen (hip at x 14-22, y 30); the other one is its mirror, lit from the same side.
export const LEG_AT = [14, 30];
export const LEG = {
  tall2: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..dabbbcd', '..dabbcd.', '..daabd..', '..dbbcd..', '.dabbcd..', '.dabbcd..', '..dabcd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  tall1: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..dabbcd.', '..daabd..', '..dbbcd..', '.dabbcd..', '.dabbcd..', '..dabcd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  stand: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..dabbcd.', '..daabd..', '.dabbcd..', '.dabbcd..', '..dabcd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  // knees bend: they come out and towards us, the shin goes under them
  bend1: ['...NNNNNN', '..dabbbcd', '.dabbbcd.', '.daabcd..', '.dddddd..', '..dabcd..', '..dabcd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  bend2: ['...NNNNNN', '..dabbbcd', '.daabbcd.', '.daabbd..', '.dddddd..', '..dabcd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  bend3: ['...NNNNNN', '.dabbbbcd', 'daaabbcd.', 'daabbbd..', '.dddddd..', '..GggG...', '.dabbd...', 'ddaabcd..'],
  bend4: ['...NNNNNN', '.daabbbcd', 'daaabbcd.', 'dabbbcd..', '.dddGgG..', '.dabbd...', 'ddaabcd..'],
  // kneeling: thigh and knee plate on the ground in front, the shin is behind him
  kneel: ['..NNNNNNN', '.dabbbbcd', 'daaabbbcd', 'daabbbccd', '.dbbbccd.', '..ddddd..'],
  kneel2: ['..NNNNNNN', 'daabbbbcd', 'daabbbccd', '.dbbbccd.', '..ddddd..'],
  // walking towards us: lands in front (long, the boot seen from the front) / under him / left behind on its toe / picked up / knee high, foot hanging / reaching out
  land: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..dabbbcd', '...daabcd', '...dabbd.', '...dabbcd', '...dabbcd', '...dabcd.', '...GggG..', '..dabbbcd', '..dabbbcd', '..ddddddd'],
  under: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..dabbcd.', '..daabd..', '..dabbcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '..dddddd.'],
  toe: ['...NNNNNN', '..dabbbcd', '..dabbbcd', '..daabcd.', '..dabbd..', '..dbbccd.', '...dbccd.', '...GgGG..', '...dbcd..', '...dddd..'],
  lift: ['...NNNNNN', '..dabbbcd', '.daabbbcd', '.daabbcd.', '..ddddd..', '...dbccd.', '...GgGG..', '...dbcd..', '....dd...'],
  knee: ['...NNNNNN', '.daabbbcd', 'daaabbbcd', 'daabbbcd.', '.dbbbcd..', '..ddddd..', '..dbccd..', '..GgGG...', '..dbcd...', '..ddd....'],
  reach: ['...NNNNNN', '..dabbbcd', '.daabbbcd', '.daabbcd.', '..daabd..', '..dabbcd.', '..dabcd..', '..GggGG..', '.daabbcd.', '.dabbbcd.', '..ddddd..'],
};
// an arm hanging down: gold ring, mail, forearm plates, gauntlet
export const ARM = { L: [13, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']],
  R: [29, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']] };
export const SWORD = [...Array.from({ length: 10 }, (_, i) => [11 - (i >> 1), 35 + i, ['dabycd']]), [6, 45, ['dabyd']], [6, 46, ['dabd']], [5, 47, ['ddd']],
  [9, 32, ['GGG..........', 'GwgGGG.......', '.GGgwwgGGG...', '....GGgwwgGG.', '........GGGGG']]];
// the same sword held straight, under his fist (middle of the fist = the middle column, 2 rows above): same width, same length
export const SWORD_STRAIGHT = ['GwwgwwwwwgwwG', 'GGGGGGGGGGGGG', ...Array(10).fill('....daycd....'), '....dabcd....', '....dabd.....', '.....dd......'];
export const RUNES = [['..t..', 't.t.t', '.ttt.', '..t..', '.t.t.', 't...t'], ['t.t.t', '.ttt.', '..t..', '.ttt.', 't...t'], ['t...t', '.t.t.', 't.t.t', '..t..', 't.t.t', '.t.t.']];
