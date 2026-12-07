# ART REDRAW: the first 4 heroes were picked before the 'weapons must look HELD' rule (samurai round). This file redraws
# only their WEAPON parts with a fist on the handle; heads and bodies are the picked ones, untouched.
import pilot
from pilot import part, styled
from knights2 import recolour

D36 = '0123456789abcdefghijklmnopqrstuvwxyz'
wpn = lambda rows, grip_px, hand: part(styled('C', rows), grip=hand, anchor=(grip_px[0] + 1.5, grip_px[1] + 1.5))

# KNIGHT: steel gauntlet on the sword handle
KNIGHT = dict(__import__('sun-mail').K['C Flat dark red'][1])
KNIGHT['weapon'] = wpn(['..l..'] + ['.lls.'] * 6 + ['ooooO', 'ssu..', '..u..'], (2, 8), (5.5, -8))

# BERSERKER: bare fist on the flail
BERSERKER = dict(__import__('berserker-bear').K['B Bear + flail'][1])
BERSERKER['weapon'] = wpn(['.s.s.', 'sssss', '.sss.', 'sssss', '.s.s.', '..d..', '..d..', '..u..', 'ffu..', '..U..'], (2, 8), (6.5, -7))

# ROGUE: a fist on each dagger
ROGUE = dict(__import__('rogue3').K['1 Purple twin'][1])
ROGUE['weapon'] = wpn(['..l.', '..ls', '..ls', '..ls', '..ls', '.ooO', 'ffu.'], (2, 6), (5.5, -7.5))
ROGUE['offhand'] = part(styled('C', ['.l..', '.ls.', '.ls.', '.ls.', '.ls.', 'ooO.', '.uff']), bottom=-3, cx=-5.0)

# ARCHER: a fist on the bow's grip (the string skips that row)
_a = __import__('archer-final').ARCHER
ARCHER = dict(_a)
_rows = ['.t..', '..u.', '...u', '...u', '...u', '.ffu', '...u', '...u', '...u', '..u.', '.t..']
_b = wpn(_rows, (3, 5), (7.5, -7)); _art = _b['art']
_art['palette'].append('0x%06x' % pilot.PAL['l']); _si = D36[len(_art['palette']) - 1]
_art['rows'] = [r if not 2 <= i <= 10 or i == 6 else r[:2] + _si + r[3:] for i, r in enumerate(_art['rows'])]
ARCHER['weapon'] = _b
