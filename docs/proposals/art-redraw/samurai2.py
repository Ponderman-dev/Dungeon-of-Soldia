# ART REDRAW: SAMURAI round 2: 8 NEW designs, each with a DIFFERENT MAIN COLOUR (user: 'do new variation and use
# different main color'). He keeps the katana.
# Run:  python3 docs/proposals/art-redraw/samurai2.py <out.png>   Writes the sheet + samurai2-parts.json.
import sys
from knights2 import sheet, recolour
from samurai import sam, ARMOUR, KATANA


def tint(h, swap):  # recolour the clothes only, never the katana
    r = recolour(h, swap); r['weapon'] = h['weapon']; return r


CONE = ['.....tt.....', '...tttttt...', '..ttttttttu.', '.ttttttttttu', 'tttttttttttu', '.kkkkkkkkkk.', '.pfwkffwkFk.',
        '.pfffffffFk.', '..fffffffF..', '...fffffF...']
K = {}
K['1 Blue ronin'] = ('flat straw hat, blue scarf', sam(
    ['.....tt.....', '...tttttt...', 'tttttttttttu', '.kkkkkkkkkk.', '.pfwkffwkFk.', '.BBBBBBBBBN.', '.BBBBBBBBBN.', '..BBBBBBBN..'],
    ['BBBBBBNB', 'BBBBBBNB', 'fBBBBBNf', '.wwwwwl.', '.BBBBBN.', '.BBBBBN.', '.BB..BN.', '.tt..tu.']))
K['2 White ghost'] = ('white hair, red sash', sam(
    ['...wwwwww...', '..wwwwwwwwl.', '.wwwwwwwwwll', 'wwwwwwwwwwll', 'wwffffffffll', 'wwffkfffkFll', 'wwfffffffFll',
     'wwlfffffFlll', 'wwl......lll', 'wwl......lll'],
    ['wwwwwwlw', 'wwwwwwlw', 'fwwwwwlf', '.RRRoRM.', '.wwwwwl.', '.wwwwwl.', '.ww..wl.', '.tt..tu.']))
K['3 Black shogun'] = ('black armour, gold trim', sam(
    ['.....oo.....', '.....oo.....', '....oooo....', '..ppppppppk.', '.ppppppppppk', 'ooooooooooOO', 'ppffffffffkk',
     'ppfwkffwkFkk', 'ppfffffffFkk', 'pkkfffffFkkk', '...fffffF...'],
    ['ppppppkp', 'oooooooO', 'fpppppkf', '.pppppk.', '.ooooOO.', '.pppppk.', '.pp..pk.', '.kk..kk.']))
K['4 Purple calm'] = ('hair bun, purple robe', sam(
    ['.....pp.....', '....pppp.o..', '..ppppppppk.', '.pppppppppkk', 'ppppppppppkk', 'ppffffffffkk', 'ppfkkffkkFkk',
     '.pfffffffFk.', '..fffffffF..', '...fffffF...'],
    ['vvvvvvVv', 'vvvvvvVv', 'fvvvvvVf', '.ooooOO.', '.vvvvvV.', '.vvvvvV.', 'vvvvvvVV', '.tt..tu.']))
K['5 Teal wave'] = ('teal bandana + coat', tint(sam(
    ['...gggggg...', '..ggggggggG.', '.ggggggggggG', 'ggggggggggGG', 'ppffffffffkG', 'ppfwkffwkFkG', '.pfffffffFGG',
     '..fffffffFGG', '...fffffF...'],
    ['gwwwwwlg', 'gwwwwwlg', 'fgwwwlgf', '.ppoppk.', '.gggggG.', '.gg..gG.', '.gg..gG.', '.tt..tu.']), dict(g=0x2f9a98, G=0x1e5a60)))
K['6 Orange tiger'] = ('orange, steel half mask', tint(sam(
    ['.....pp.....', '....pppp....', '..pppppppp..', '.pppppppppk.', 'ppppppppppkk', 'ppffffffffkk', 'ppfwkffwkFkk',
     'ppssssssssdk', '.pssdsdsddk.', '..ssssssdd..'], ARMOUR), dict(R=0xf08a30, M=0xa85018)))
K['7 Steel lord'] = ('grey full helmet, blue cords', sam(
    ['.b........b.', '.bb......bb.', '..ssssssssd.', '.sssssssssdd', 'ssssssssssdd', 'sskkkkkkkkdd', 'sskwwkkwwkdd',
     'ssssssssssdd', 'ssssssssdddd', '.BBBBBBBBBN.', '..ssssssdd..'],
    ['ssssssds', 'ssssssds', 'lsssssdl', '.BBBBBN.', '.sssssd.', '.ss..sd.', '.ss..sd.', '.kk..kk.']))
K['8 Green traveller'] = ('cone hat, straw cape, green', sam(CONE,
    ['tttttttu', 'tttttttu', 'ftttttuf', 'tttttttu', '.gggggG.', '.gggggG.', '.gg..gG.', '.tt..tu.']))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'samurai2.png', K, 'SAMURAI: 8 new designs, each a different main colour', 'samurai2-parts.json')
