# MINION REDRAW, PHOENIX round 5: body J is picked ('J but don't like the wings'). Same body, four different wings.
# Parts: body + wingL.
# python3 minions8e.py <out.png>
import sys
from bosses1 import big_sheet
from minions8d import bird, J

W1 = '''
rr
rreo
.rooe
.rroooe
..roooooe
..rroooooe
...rooooo
....oooo
'''
W2 = '''
rrr
.rroee
..rrooooee
...rroooooee
....rroooooo
......oooooo
'''
W3 = '''
R......rr
RR.....roe
RRr...rooe
.RRr.roooe
.RRrroooooe
..Rroooooo
...ooooooo
....ooooo
'''
W4 = '''
.ooooo
oooooooo
rooooooe
rrooooe
.rrooe
..rre
'''

S = {'J1  one wing up': ('a single clean wing, pale front edge', bird(J, W1, 2, -4)),
     'J2  swept back': ('long low wing, swept back', bird(J, W2, 0, -2)),
     'J3  two wings': ('near wing yellow, far wing red behind it', bird(J, W3, 1, -4)),
     'J4  wing down': ('the wing on its down-stroke, in front of the body', bird(J, W4, 4, 4))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions8e.png', S, 'PHOENIX J: four wings', 'minions8e-parts.json', Z=8, per=4, CW=250, RH=260)
