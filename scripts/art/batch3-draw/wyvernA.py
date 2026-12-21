import json, sys
sys.path.insert(0, 'scripts/art/batch3-draw')
from kit import Layer, render, to_part, ramp
W, H = 44, 32
Y = '#ffe94d'; YW = '#fff8c0'; T = '#f4f2ea'; K = '#1a1020'
M = {'hide': ramp('#4f86c6'), 'dark': ramp('#3a5f9e'), 'belly': ramp('#a8d0ec'), 'memb': ramp('#356a86'), 'membF': ramp('#3f6f8a'),
     'bone': ramp('#2f548f'), 'horn': ramp('#e6dcc0'), 'claw': ramp('#e6dcc0')}

def build():
    L = {n: Layer(W, H) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
    # FAR WING: raised up behind the neck, darker
    wf = L['wingFar']
    wf.poly([(22, 14), (25, 1), (33, 0), (31, 4), (34, 6), (29, 7), (30, 10), (26, 10), (24, 14)], 'membF')
    wf.stroke([(22, 14), (25, 1), (33, 0)], 1.1, 0.6, 'bone')
    # TAIL: thick at the rump, curling down and back, a lightning spade
    tl = L['tail']
    tl.stroke([(15, 21), (10, 24), (6, 27), (3, 26), (2, 23)], 2.6, 1.0, 'hide')
    tl.poly([(0, 20), (3, 19), (5, 21), (3, 24), (1, 23)], 'dark')
    # BODY: heavy chest, belly, hind leg + claws, small fore claw, back spikes
    b = L['body']
    b.ellipse(20, 20, 8.5, 5.5, 'hide')
    b.ellipse(22, 22.5, 6, 3, 'belly')
    b.stroke([(19, 23), (18, 27), (19, 29)], 2.2, 1.6, 'hide')
    b.stroke([(25, 23), (26, 26)], 1.3, 1.0, 'hide')
    for x, y in [(13, 15), (16, 14), (19, 14)]: b.poly([(x, y + 2), (x + 1, y - 1), (x + 3, y + 2)], 'dark')
    # NECK + HEAD: S-neck up to a long horned head, jaw open with teeth
    h = L['head']
    h.stroke([(25, 18), (28, 13), (29, 9)], 3.0, 2.4, 'hide')
    h.stroke([(26, 19), (29, 14)], 1.6, 1.4, 'belly')
    h.poly([(26, 6), (31, 3), (36, 4), (42, 6), (42, 8), (35, 9), (29, 10)], 'hide')            # skull + upper jaw
    h.poly([(30, 11), (36, 11), (41, 12), (40, 13), (33, 14), (29, 13)], 'hide')                  # lower jaw, open
    h.stroke([(28, 5), (24, 2), (21, 1)], 1.1, 0.5, 'horn'); h.stroke([(32, 3), (30, 1), (28, 0)], 0.9, 0.5, 'horn')  # swept-back horns
    for x, y in [(27, 9), (28, 11)]: h.poly([(x, y), (x - 3, y + 1), (x, y + 2)], 'dark')         # cheek spikes
    # WING NEAR: big, raised high, bony fingers, scalloped edge, lightning on the membrane
    wn = L['wingNear']
    wn.poly([(19, 17), (13, 2), (7, 0), (1, 2), (0, 7), (3, 7), (5, 12), (7, 10), (10, 15), (12, 13), (15, 18)], 'memb')
    wn.stroke([(19, 17), (13, 2)], 1.7, 1.2, 'hide')                   # the arm bone (leading edge)
    wn.stroke([(13, 2), (7, 0), (1, 2)], 1.1, 0.8, 'hide')
    for tip in [(0, 7), (5, 12), (10, 15)]: wn.stroke([(13, 3), tip], 0.9, 0.7, 'hide')   # fingers to each scallop point
    return L

def details(L):
    h, wn, b, tl = L['head'], L['wingNear'], L['body'], L['tail']
    h.erase([(x, 10) for x in range(31, 42)]); h.erase([(41, 11), (41, 9), (40, 10)])            # the open mouth
    for x in range(31, 41): h.dot(x, 10, K)
    for x in (32, 34, 36, 38): h.dot(x, 9, T); h.dot(x + 1, 11, T)                                   # teeth
    for x in range(33, 40, 2): h.dot(x, 10, Y)                                                       # lightning in the throat
    h.dot(34, 6, Y); h.dot(35, 6, YW); h.dot(34, 7, '#c8a020')                                       # the eye
    h.dot(41, 7, K)                                                                                  # nostril
    wn.line([(4, 4), (6, 6), (5, 7), (7, 9)], Y); wn.line([(9, 6), (10, 8), (9, 9), (11, 11)], Y)                                                     # lightning on the wing
    wn.dot(7, 0, '#e6dcc0'); wn.dot(12, 1, '#e6dcc0')                                                 # wing claws
    for x in (17, 19, 21): b.dot(x, 30, '#e6dcc0')                                                   # hind claws
    b.dot(26, 27, '#e6dcc0'); b.dot(27, 27, '#e6dcc0')
    tl.line([(1, 20), (3, 21), (2, 22), (4, 23)], Y)

L = build(); details(L)
ox, oy = -W / 2, -(H - 0)
ANCH = {'wingFar': (22, 14), 'tail': (15, 21), 'body': (20, 22), 'head': (25, 18), 'wingNear': (19, 17)}
parts = {n: to_part(render(L[n], M), ox, oy, ANCH[n]) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
json.dump({'label': 'A', 'idea': 'Classic storm wyvern rearing up: wings raised high, horned head, open jaw crackling with lightning.', 'parts': parts},
          open('scripts/art/batch3-draw/wyvA.json', 'w'))
print('ok')
