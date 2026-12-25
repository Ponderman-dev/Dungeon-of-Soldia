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
// (the purple shoulder is small: user 'can we make shoulder smaller')
export const MANTLE = [8, 13, [
  '...........................',
  '...........................',
  '......P...GG...............',
  '....PqP.PqwwG........eGe...',
  '...PqPpqPqGgGeeeeeeeeGree..',
  '..PpqqPpqPGGGrrrrrrrrgrrre.',
  '..PpvpqPpqPGwGtrtrtrrGrtre.',
  '..PpvvpqPpPGwgrtrttrgrrttte',
  '...PPvvvpqPGwGggrrrggGrrtre',
  '.....PPPPPPGwgGGggwgGRRRRee',
  '...........GwG..GGGG.eeeee.',
  '...........GwG.............',
  '...........GgG.............',
  '............G..............']];
export const TORSO = [17, 20, [ // the belt sits high (y 26): long legs, not squatting
  'ddddddddddddd',
  'dbbbbbbbbbbcd',
  'dbabbbbbbbccd',
  '.dcbbbbbbccd.',
  '..dcbbbbccd..',
  '..NnddbddnN..',
  '.GgggwwwgggG.',
  '.GGGGgwgGGGG.',
  '.....ddd.....',
  '......d......']];
// HIS LEGS (user, round 3: 'good animation but i need the legs not looking like robot'): every pose of a leg is typed by hand: thigh, knee plate, calf,
// ankle, boot. This is the leg on the LEFT of the screen (hip at x 14-22, y 30); the other one is its mirror, lit from the same side.
export const LEG_AT = [14, 28];
export const LEG = { // straight under his hips, the knee comes towards us and not out to the side (user: 'like he's squatting')
  tall2: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...dabbcd', '...dabcd.', '...daabd.', '...dabcd.', '..dabbcd.', '..dabbcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  tall1: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...dabbcd', '...dabcd.', '...daabd.', '...dabcd.', '..dabbcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  stand: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...dabcd.', '...daabd.', '...dabcd.', '..dabbcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  bend1: ['...NNNNN.', '...dabbcd', '...dabbcd', '..daabbcd', '..daabcd.', '...dddd..', '...dabcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  bend2: ['...NNNNN.', '...dabbcd', '...dabbcd', '..daabbcd', '..daabcd.', '...dddd..', '...dabcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  bend3: ['...NNNNN.', '...dabbcd', '..daabbcd', '..daabbcd', '...dddd..', '...dabcd.', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  bend4: ['...NNNNN.', '...dabbcd', '..daabbcd', '..daabbcd', '...dddd..', '...dabcd.', '...GggG..', '..dabbcd.', '.ddaabcd.'],
  kneel: ['...NNNNN.', '..dabbbcd', '..dabbbcd', '.daabbbcd', '.daaabbcd', '.daabbccd', '..dbbccd.', '...dddd..'],
  kneel2: ['...NNNNN.', '..dabbbcd', '.daabbbcd', '.daaabbcd', '.daabbccd', '..dbbccd.', '...dddd..'],
  land: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...dabbcd', '...daabd.', '...dabcd.', '...dabbcd', '...dabbcd', '...dabcd.', '...dabcd.', '...GggG..', '...dabbcd', '...dabbcd', '...dddddd'],
  under: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...dabcd.', '...daabd.', '...dabcd.', '..dabbcd.', '..dabbcd.', '...dabcd.', '...GggG..', '..dabbcd.', '..dddddd.'],
  toe: ['...NNNNN.', '...dabbcd', '...dabbcd', '...dabbcd', '...daabd.', '...dabcd.', '...dbbcd.', '...dbccd.', '...dbccd.', '...GgGG..', '...dbcd..', '...dddd..'],
  lift: ['...NNNNN.', '...dabbcd', '...dabbcd', '..daabbcd', '..daabcd.', '...dddd..', '...dbccd.', '...GgGG..', '...dbcd..', '....dd...'],
  knee: ['...NNNNN.', '...dabbcd', '..daabbcd', '..daaabcd', '..daabbcd', '...ddddd.', '...dbccd.', '...dbccd.', '...GgGG..', '...dbcd..', '...dddd..'],
  reach: ['...NNNNN.', '...dabbcd', '...dabbcd', '..daabbcd', '..daabcd.', '...dddd..', '...dabcd.', '...dabcd.', '...dabcd.', '...GggG..', '..dabbcd.', '..dabbcd.', '...dddd..'],
};
// an arm hanging down: gold ring, mail, forearm plates, gauntlet
export const ARM = { L: [13, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']],
  R: [29, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']] };
export const SWORD = [...Array.from({ length: 10 }, (_, i) => [11 - (i >> 1), 35 + i, ['dabycd']]), [6, 45, ['dabyd']], [6, 46, ['dabd']], [5, 47, ['ddd']],
  [9, 32, ['GGG..........', 'GwgGGG.......', '.GGgwwgGGG...', '....GGgwwgGG.', '........GGGGG']]];
// the same sword held straight, under his fist (middle of the fist = the middle column, 2 rows above): same width, same length
export const SWORD_STRAIGHT = ['GwwgwwwwwgwwG', 'GGGGGGGGGGGGG', ...Array(10).fill('....daycd....'), '....dabcd....', '....dabd.....', '.....dd......'];
export const RUNES = [['..t..', 't.t.t', '.ttt.', '..t..', '.t.t.', 't...t'], ['t.t.t', '.ttt.', '..t..', '.ttt.', 't...t'], ['t...t', '.t.t.', 't.t.t', '..t..', 't.t.t', '.t.t.']];

// the torn cloth hanging from his belt over the thighs (user picked it: 'B' of four leg designs)
export const SKIRT = [16, 28, ['..errrrrrrrRe..', '..errrrtrrrRe..', '.errrrtttrrrRe.', '.errrrrtrrrrRe.', '.errrRrrrRrrRe.', '.errRRrrrRRrRe.', 'errrRerrreRrrRe', 'erRRe.eRe.errRe', 'eeee...e...eeee']];
// his free arm across the chest to the hilt beside his hood (two hands on the sword); [x of the fist's left edge, y]
export const CROSS = [9, 16, [
  '.ddd.ddd.dd.........',
  'dbabdaaddaanNN......',
  'dabbdbbdbbbnnnNNN...',
  'dbbcdccdccbnnnnnnNN.',
  '.ddd.ddd.ddNNnnnnnnN',
  '............NNNNnnnN',
  '................NNN.']];
