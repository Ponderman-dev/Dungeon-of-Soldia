# ART REDRAW: the FINAL picks, one hero at a time (user goes 'one by one'). Run it to rewrite final-parts.json
# (game format, ready to apply later) and final.png. Nothing in src/data is touched.
#   python3 docs/proposals/art-redraw/final.py
# USER TASTE so far (knight round): wants MANY very different options per hero, each with its own colours; no cross
# emblems; a shield must read apart from the body (own part, own outline, other colour); flat colour, no
# 'unnecessary detail' (the chainmail ring pattern was dropped for one flat tone).
import json, os
from knights2 import sheet

FINAL = {}
# KNIGHT = 'Sun Knight': slitted helm + red feather, flat dark red shirt, gold belt, sword, red kite shield (own part).
FINAL['knight'] = ('picked', __import__('sun-mail').K['C Flat dark red'][1])
# BERSERKER = bear-head hood + iron muzzle, wide bare body, red wraps, iron boots, flail (mix B).
FINAL['berserker'] = ('picked', __import__('berserker-bear').K['B Bear + flail'][1])
# ROGUE = 'Purple twin': pointed purple hood, dark mask, cloak, TWO daggers (the second = part 'offhand').
# Rogue taste: costumes (fox, jester, pirate) were 'too different', small hood tweaks 'too samey': aim BETWEEN.
FINAL['rogue'] = ('picked', __import__('rogue3').K['1 Purple twin'][1])
# ARCHER = green hood + white feather, green tunic, DARKER green cape, bow held in front. Green stays her main colour.
FINAL['archer'] = ('picked', __import__('archer-final').ARCHER)
# SAMURAI = 'Blue Ronin': straw hat pulled low (one glinting eye), blue hat ribbon, blue scarf + kimono, LONG katana
# with a fist on the handle. User: weapons must look HELD (hand on the handle), not floating beside the body.
FINAL['samurai'] = ('picked', __import__('samurai-final').SAMURAI)
# MAGE = 'Storm Caller': pointed BLACK hood, orange eyes + trim (palette G 'Ember'), long grey beard over the robe,
# purple ORB staff (H). Mage taste: 'try change more' = bolder than small tweaks was right for him.
FINAL['mage'] = ('picked', (lambda m: m.storm(m.ORB, dict(N=0x3a2e4a, e=0xf8a040)))(__import__('mage-storm')))
# CLERIC = 'Forest Healer': small antlers + flower crown, long SILVER hair (hair 3), green top, white dress, leaf staff.
FINAL['cleric'] = ('picked', __import__('cleric-hair').K['3 Silver long'][1])
# NECROMAGE = 'Green Flame': bare skull wrapped in green fire, ASH GREY robe (KEEP the black shadow + black edge: the
# softer versions were tried and the user said 'before is still better'), green flame staff, bone fist.
FINAL['necromancer'] = ('picked', __import__('necro-flame').K['H Ash grey'][1])
# WARDEN (id 'bard') = 'Cage Helm': iron cage helmet, BLACK between the bars, no eyes, wide leather body, BIG steel hook.
FINAL['bard'] = ('picked', __import__('warden-cage').WARDEN)

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    sheet(os.path.join(here, 'final.png'), FINAL, 'FINAL PICKS so far', 'final-parts.json')
