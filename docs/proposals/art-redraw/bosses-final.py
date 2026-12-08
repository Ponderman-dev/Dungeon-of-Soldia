# ALL 9 BOSSES as picked by the user, on one sheet (and in one file: bosses-final-parts.json).
# python3 bosses-final.py <out.png>
import sys
from bosses1 import big_sheet
import importlib
import grukk4, frost5, twins, vesh2, morthul4, ignatius6, sela5, vharox10
eb = importlib.import_module('early-bosses')

S = {
    'GRUKK': ('floor 20', grukk4.shaded()),
    'BROOD MOTHER': ('floor 40', eb.brood()),
    'FROST WARDEN': ('floor 60, with his 3 shield plates', frost5.warden(True, True, True)),
    'RASK': ('floor 80', twins.rask()),
    'VESH': ('floor 80', vesh2.vesh()),
    'MORTHUL': ('floor 100', morthul4.morthul(False)),
    'IGNATIUS': ('floor 120', ignatius6.forge_knight()),
    'SELA': ('floor 140', sela5.witch()),
    'VHAROX': ('floor 160', vharox10.vharox()),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'bosses-final.png', S, 'ALL BOSSES: the picked designs', 'bosses-final-parts.json', Z=4, per=5, CW=270, RH=250)
