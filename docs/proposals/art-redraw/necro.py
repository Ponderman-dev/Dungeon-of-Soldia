# ART REDRAW: NECROMAGE, 8 designs in style C (hero 8). Summoner of the dead: skulls, bone, green glow. Each design
# has its own outline and colours; several use purple / red instead of pure black so he shows on the dark floor.
# Run:  python3 docs/proposals/art-redraw/necro.py <out.png>   Writes the sheet + necro-parts.json.
import sys
from knights2 import sheet
from cleric import cl, staff

SKULL = staff(['.CCC.', 'ChChc', 'CCCCc', '.CCc.'], 'C')
GFLAME = staff(['..y..', '.yhy.', 'hyhyh', '.hgh.'], 'C')
LANT = staff(['.ddd.', 'dyhyd', 'dhhhd', '.ddd.'], 'C')
BONE = staff(['CC.CC', 'CCCCC', '.CCC.', '..C..'], 'C')
ROBE = ['.pppppk.', 'pppppppk', 'Cpppppkp', '.hhhhhg.', '.pppppk.', '.pppppk.', 'pppppppk', 'ppkppkpk']
K = {}
K['1 Skull hood'] = ('the closest to today', cl(
    ['...pppppp...', '..ppppppppk.', '.ppppppppppk', 'ppppppppppkk', 'ppkkkkkkkkkk', 'ppCCCCCCCckk', 'ppChhCChhckk',
     'ppChyCChyckk', '.pCCCkCCCck.', '.pkCkCkCkck.', '..kkkkkkkk..'], ROBE, SKULL))
K['2 Lich king'] = ('gold crown, purple robe', cl(
    ['.o..o..o..o.', '.ooooooooooO', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCkkCCCCkkcc', 'CChkCCCChkcc', 'CCCCCkkCCCcc',
     '.CCCCCCCCcc.', '.CkCkCkCkcc.', '..CCCCCCcc..'],
    ['.vvvvvV.', 'vvvvvvVv', 'CvvvvvVv', '.oooooO.', '.vvvvvV.', '.vvvvvV.', 'vvvvvvVV', 'vvVvvVvV'], SKULL))
K['3 Pale raven'] = ('black hair, pale face', cl(
    ['...pppppp...', '..ppppppppk.', '.ppppppppppk', 'ppppppppppkk', 'ppCCCCCCCCkk', 'ppChkCChkckk', 'ppCCCCCCCckk',
     'ppkCCCCCckkk', 'ppk......kkk'],
    ['pkpkpkpk', 'pppppppk', 'Cpppppkp', '.pppppk.', '.VVVVVV.', '.pppppk.', 'pppppppk', 'ppkppkpk'], GFLAME))
K['4 Green flame'] = ('skull wrapped in green fire', cl(
    ['...h..y.h...', '..hh.yh.hh..', '.hhyhhhhyhg.', 'hhCCCCCCCChg', 'hCCCCCCCCCcg', 'hCkkCCCCkkcg', 'hCkkCCCCkkcg',
     '.CCCCkkCCCc.', '.CkCkCkCkcc.', '..CCCCCCcc..'], ROBE, GFLAME))
K['5 Grave keeper'] = ('wide hat, green lantern', cl(
    ['....pppp....', '...ppppppk..', '...ppppppk..', 'pppppppppppk', '.kCCCCCCCCk.', '.kChkCChkck.', '.dddddddddp.',
     '.dddddddddp.', '..dddddddp..'],
    ['.pppppk.', 'pppppppk', 'Cpppppkp', '.pppppk.', '.uuuouU.', '.pppppk.', 'pppppppk', '.kk..kk.'], LANT))
K['6 Bone lord'] = ('horned skull, bone armour', cl(
    ['c..........c', 'cc........cc', '.cCCCCCCCCc.', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCkkCCCCkkcc', 'CChkCCCChkcc',
     '.CCCCkkCCcc.', '..CkCkCkcc..', '...pppppk...'],
    ['CCppppCc', 'pCCCCCck', 'Cpppppkp', '.CCCCCc.', '.pppppk.', '.pppppk.', 'pppppppk', 'ppkppkpk'], BONE))
K['7 Young necro'] = ('white hair, pale, purple scarf', cl(
    ['..l.ll.ll...', '.llllllllls.', 'llllllllllss', 'llllllllllss', 'llCCCCCCCCss', 'llChkCChkcss', '.lCCCCCCCcs.',
     '.VVVVVVVVVk.', '..VVVVVVVk..'], ROBE, SKULL))
K['8 Red cultist'] = ('red hood, shadow face', cl(
    ['...MMMMMM...', '..MMMMMMMMk.', '.MMMMMMMMMMk', 'MMMMMMMMMMkk', 'MMkkkkkkkkkk', 'MMkkkkkkkkkk', 'MMkhhkkhhkkk',
     'MMkkkkkkkkkk', '.MkkkkkkkMk.', '..MMMMMMMk..'],
    ['.MMMMMk.', 'MMMMMMkM', 'CMMMMMkM', '.CCCCCc.', '.MMMMMk.', '.MMMMMk.', 'MMMMMMkk', 'MMkMMkMk'], BONE))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'necro.png', K, 'NECROMAGE: 8 designs', 'necro-parts.json')
