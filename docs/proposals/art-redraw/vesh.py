# VESH, round 2 (user: 'eyes not good, daggers longer and more daggers, mask needs changes'): longer hand daggers,
# 4 throwing knives on the thighs; four eye + mask versions. python3 vesh.py <out.png>
import sys
from bosses1 import big_sheet
from twins import VESH, finish, mirror, rows_of

BASE = rows_of(VESH)
MORE = {17: '..VvvvvVpopop', 18: '..VvFFvVplplp', 19: '..VvFFvVVlplp',              # throwing knives
        21: '...VlwvvVppp.', 22: '...VlwvVVppp.', 23: '....lwVvVppp.', 24: '....lwvvVppp.', 25: '....lwvVVppp.',
        26: '....lwvV.ppp.', 27: '....lw.V.ppp.', 28: '....l....ppp.'}                # long daggers


def vesh(face):
    rows = BASE[:]
    for k, v in MORE.items(): rows[k] = v
    for k, v in face.items(): rows[k] = v
    return finish(mirror('\n'.join(rows)))


S = {
    'a  SLITS IN SHADOW': ('no mask: only two cold slits in the dark', vesh({6: '......VvVpppp', 7: '......VvVeeep', 8: '......Vvppppp', 9: '.....VVvppppp', 10: '.....VvvVpppp', 11: '....VVvvvVppp', 12: '...VVvvvvvVpp'})),
    'b  STEEL MASK': ('slanted eyes, steel half-mask with vents', vesh({6: '......VvVeppp', 7: '......VvVpeep', 8: '......Vvsslll', 9: '.....VVvspsps', 10: '.....VvvVssss', 11: '....VVvvvVpds', 12: '...VVvvvvvVpp'})),
    'c  PURPLE VEIL': ('slits, a veil in her own purple, gold trim', vesh({6: '......VvVpppp', 7: '......VvVeeep', 8: '......Vvooooo', 9: '.....VVvvvvvv', 10: '.....VvvVvvvv', 11: '....VVvvvVVvv', 12: '...VVvvvvvVVv'})),
    'd  HUMAN EYES': ('skin round the eyes, yellow irises, high cloth mask', vesh({5: '......VvVUUUU', 6: '......VvVFekF', 7: '......Vvddddd'})),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vesh.png', S, 'VESH: eyes, mask, more + longer daggers', 'vesh-parts.json', Z=7, per=4, CW=250, RH=320)
