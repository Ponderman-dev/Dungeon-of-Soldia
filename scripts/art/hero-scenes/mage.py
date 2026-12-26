# MAGE: the academy library the day she was expelled. Fire eats the left shelves, ice holds the right ones, the storm is at the window.
from kit import *
def draw(path):
    s = Scene({
        'stone': '15121f 201c2e 2d2840 3d3752 514a68 6d6684 928ba4', 'wood': '170f16 26171c 3a2222 53302a 714433 95603f bd8452',
        'red': '240f1b 3f1622 63202a 8a2f33 b2483f d06f55 eba27c', 'blue': '10142c 192247 243566 325089 4a74ab 74a0c8 aacbe0',
        'green': '0e1c22 15302f 1f4a3f 32684f 519065 82b17f b8d3a1', 'gold': '251720 44291f 6e4726 9c6d30 c99a42 e8c768 fbecab',
        'plum': '170f26 281a40 3f2860 5a3d83 7c5ba6 a686c6 d2bce2', 'page': '2b2430 4a3f48 716366 9a8a83 c1b19f dfd2ba f7eed6',
        'fire': '4a1424 8c2323 c83c22 ee6c25 fba238 ffd566 fff5c2', 'ice': '16284f 21457c 3271ac 52a0d2 86cbe9 bfe9f6 f2fdff',
        'sky': '0d1030 171b47 262a63 3b3f85 5a60a8 8f97d0 d8def8', 'bolt': '5a60a8 8f97d0 b8bfe8 d8def8 f1eec8 fdf6c0 ffffff',
        'rune': '2a1a4a 45297a 6a3fae 9460d8 bb8cf0 dcbcfa f7ecff'}, 3)
    rm = Room(37, 93, 114, 65, 66); shelf = 15
    books = ['red', 'blue', 'green', 'gold', 'plum', 'red', 'blue']
    for y in range(H):
        for x in range(W):
            k, a, b, z = rm.at(x, y)
            if k == 'back':   # dressed stone blocks, each a little different, a lit top edge and a dark joint
                r = int(b // 7); o = 6 if r % 2 else 0; c = int((a + o) // 12); fx, fy = (a + o) % 12, b % 7
                l = 1.9 + h2(c, r, 5) * .9 + noise(a, b, 3, 2) * .6 + (.7 if fy == 0 else 0) - (1.2 if fy == 6 or fx == 11 else 0)
                s.put(x, y, 'stone', l)
            elif k == 'floor':
                X = a - 65 + 200; Z = 11.5 / b; tx, tz = X / 9.4, (1 / b - 1) * 4.2; c, r = int(tx), int(tz); fx, fz = tx % 1, tz % 1
                l = 1.9 + h2(c, r, 9) * 1.0 + noise(x, y, 4, 4) * .8 - (1.1 if fx < .1 / z ** .3 or fz < .09 else 0) + (.5 if .09 <= fz < .2 else 0)
                s.put(x, y, 'stone', l)
            else:   # the bookcases: posts, boards, books of all sizes, some gaps, some leaning, one row lying flat
                side = 0 if k == 'left' else 1; u = a * 46; v = b + 60; row = int(v // shelf); fv = v % shelf
                post = u % 11.5
                if b > 111: s.put(x, y, 'wood', 2.6 + (1 if b < 112 else 0)); continue
                if post < 1.1: s.put(x, y, 'wood', 3.6 if post < .5 else 2.6); continue
                if fv > shelf - 1.7: s.put(x, y, 'wood', 4.2 if fv < shelf - 1 else 2.0); continue
                bay = int(u // 11.5); kind = h2(bay, row, side, 3); up = shelf - 1.7 - fv
                n = int(post * 1.02 / 1.0); hgt = 8 + h2(n, bay, row, side) * 4.4; m = books[int(h2(n, bay, row, side + 7) * 7)]
                if kind < .16:   # a pile lying flat, dark above it
                    n = int(up / 2.1); m = books[int(h2(n, bay, row, 11) * 7)]
                    if up < 6.3 and post > 2 + h2(n, bay, 5) * 1.5: s.put(x, y, m, 2.4 + (1 if up % 2.1 > 1.4 else 0) - (1 if up % 2.1 < .6 else 0)); continue
                    s.put(x, y, 'wood', .3); continue
                if h2(n, bay, row, side + 2) < .13 or up > hgt: s.put(x, y, 'wood', .4 + (.5 if up > 12 else 0)); continue
                fb = (post * 1.02) % 1; l = 2.5 + h2(n, row, bay) * .9 + (.9 if fb < .35 else -.7 if fb > .75 else 0)
                if abs(up - hgt * .75) < .55 or abs(up - 2.2) < .5: m, l = ('gold', 3.4) if h2(n, row, 4) > .45 else (m, l - 1)
                s.put(x, y, m, l)
    # carved ribs climbing the back corners into a pointed vault
    for y in range(0, 115):
        for d, l in ((0, 4), (1, 3.2), (2, 1.6)): s.put(37 + d, y, 'stone', l); s.put(92 - d, y, 'stone', l - .6)
    for i in range(29):
        t = i / 28; y = 26 - 26 * math.sin(t * 1.5)
        for d, l in ((0, 4), (1, 2.8), (2, 1.4)): s.put(38 + i, y + d, 'stone', l); s.put(92 - i, y + d, 'stone', l)
    # THE WINDOW: a gothic frame, the storm behind it
    cx, sill, spring, half = 65, 98, 44, 17
    def edge(y): return half if y >= spring else math.sqrt(max(0, (half * 2) ** 2 - ((spring - y) * 1.12) ** 2)) - half
    for y in range(14, sill + 1):
        e = edge(y)
        if e <= 0 and y < spring: continue
        for x in range(math.floor(cx - e - 3), math.ceil(cx + e + 4)):
            d = abs(x - cx)
            if d > e: s.put(x, y, 'stone', 4.4 if d < e + 1 else 3.3 if d < e + 2 else 2.0); continue
            cl = noise(x * .8, y * 1.7, 9, 21) * .65 + noise(x, y * 1.8, 4, 8) * .35
            s.put(x, y, 'sky', .6 + cl * 4.2 + max(0, 1.7 - abs(x - 70 + (y - 40) * .12) / 7) * (cl + .3), False)
    pts = [(74, 26), (70, 36), (73, 41), (66, 53), (70, 57), (62, 72), (65, 75), (58, 90)]
    for a, b in zip(pts, pts[1:]):
        for o, l in ((-1, 3), (1, 2)): s.line(a[0] + o, a[1], b[0] + o, b[1], 'bolt', l, False)
    for a, b in zip(pts, pts[1:]): s.line(*a, *b, 'bolt', 6, False)
    for q in ([(66, 53), (58, 60), (59, 64), (53, 71)], [(70, 57), (76, 66), (75, 70)]):
        for a, b in zip(q, q[1:]): s.line(*a, *b, 'bolt', 4.5, False)
    for y in range(20, sill):   # leading: two mullions, tracery and small diamond panes
        for x in range(48, 83):
            if abs(x - cx) > edge(y): continue
            if x in (59, 71) and y > 38: s.put(x, y, 'stone', 3.4)
            elif (y in (62, 80)): s.put(x, y, 'stone', 2.7)
            elif y > 38 and ((x + y) % 12 == 0 or (x - y) % 12 == 0) and s.lev[y, x] < 4: s.add(x, y, -1.3)
    for c, r in ((65, 34), (54, 45), (76, 45)):
        R = 7 if c == 65 else 5
        for i in range(64):
            t = i / 64 * math.tau; q = R * (.72 + .28 * abs(math.cos(2 * t))); X, Y = c + math.cos(t) * q, r + math.sin(t) * q
            if abs(X - cx) <= edge(Y): s.put(round(X), round(Y), 'stone', 3.6 if math.sin(t) < 0 else 2.6)
    for x in range(43, 88): s.put(x, sill + 1, 'stone', 5); s.put(x, sill + 2, 'stone', 3.4); s.put(x, sill + 3, 'stone', 1.2)
    # the window's light lying on the floor
    for y in range(116, 172):
        t = (y - 116) / 56; m = 65 - 2 * t; w = 15 + 15 * t
        for x in range(round(m - w), round(m + w)):
            f = (x - m) / w
            if abs(abs(f) - .34) > .035 and abs(t - .45) > .03: s.add(x, y, 1.0 * (1 - t * .75))
    # her circle, burnt into the stone, still glowing
    for i in range(720):
        t = i / 720 * math.tau
        for R, l in ((36, 4.4), (31, 3.2)): s.put(round(65 + math.cos(t) * R), round(166 + math.sin(t) * R * .36), 'rune', l + .8 * math.sin(t), False)
    for i in range(12):
        t = i / 12 * math.tau + .2; X, Y = 65 + math.cos(t) * 33.6, 166 + math.sin(t) * 12
        for dx, dy in [(0, 0), (1, 0), (0, -1), (-1, 1), (1, 1)][: 3 + i % 3]: s.put(round(X + dx), round(Y + dy), 'rune', 5, False)
    # fallen books and loose pages
    book = ['..aab....', '.aabbcc..', 'aabbccddd', 'ppbbccddd', '.pppddd..', '...pp....']
    for x, y, m, f in ((8, 181, 'blue', False), (101, 188, 'red', True), (28, 150, 'gold', True), (112, 168, 'plum', False), (45, 189, 'green', False)):
        s.rows(x, y, book, {'a': (m, 4.2), 'b': (m, 3.4), 'c': (m, 2.8), 'd': (m, 2), 'p': ('page', 4)}, True, f)
    opened = ['.ppp...ppp.', 'plppp.pplpp', 'pppllpllppp', '.mpppmpppm.', '..mmm.mmm..']
    s.rows(76, 185, opened, {'p': ('page', 4.6), 'l': ('page', 3), 'm': ('red', 2.6)}); s.rows(17, 164, opened, {'p': ('page', 4.6), 'l': ('page', 3), 'm': ('plum', 2.6)})
    pg = [['.pp.', 'pppq', '.qq.'], ['pp..', '.ppp', '..qq'], ['.p.', 'ppq', 'pqq'], ['ppp.', '.qpp']]
    for i, (x, y) in enumerate(((44, 72), (50, 106), (84, 60), (88, 104), (40, 30), (79, 14), (60, 10), (31, 122), (97, 126))): s.rows(x, y, pg[i % 4], {'p': ('page', 5), 'q': ('page', 3.4)})
    # FIRE on the left: along the foot of the shelves and out of the bays
    R = random.Random(8)
    for x in range(38):   # one body of fire: pale at the foot, tongues of its own height, dark gaps licking up
        t = 1 - x / 37; foot = 68 + 48 * (65 - x) / 28 + 2 * t; tall = (14 + 34 * t) * (.55 + .95 * noise(x, 0, 4.5, 3))
        for j in range(int(tall)):
            up = j / tall; X = x + 2.4 * math.sin(j * .22 + 1) * up + up * 2; heat = 6.3 - up * 4.6 - noise(x * 1.6, j * .6 + 40, 4, 12) * 2.6 * (.3 + up)
            if up > .55 and noise(x * 2, j, 3.2, 6) > .62: continue
            s.put(round(X), int(foot - j), 'fire', max(1, heat), False)
    for x, h, w in ((3, 58, 5), (12, 46, 4), (20, 40, 3.4), (28, 26, 2.6), (34, 18, 2)): s.flame(x, int(70 + 48 * (65 - x) / 28 - 6), h, w, 'fire', x, 3)
    for x, y, h, w in ((30, 88, 13, 2), (22, 74, 17, 3), (9, 82, 22, 4), (15, 50, 14, 2.6), (4, 45, 19, 3.6), (33, 60, 9, 1.6), (26, 40, 10, 2)): s.flame(x, y, h, w, 'fire', x, 2)
    for _ in range(46):
        x, y = R.gauss(26, 16), R.uniform(8, 140); s.put(x, y, 'fire', R.choice((3, 4, 5)), False)
    # ICE on the right: rime on the books, icicles under the boards, big shards from the floor
    for y in range(H):
        for x in range(93, W):
            k, a, b, z = rm.at(x, y)
            if k == 'right':
                fv = (b + 60) % shelf; f = noise(x, y, 8, 31) * .7 + noise(x, y, 3, 32) * .3 + (b - 60) / 190
                if fv > shelf - 2.6 and f > .32: s.put(x, y, 'ice', 5 if fv < shelf - 1.4 else 3.6)
                elif f > .56: s.put(x, y, 'ice', 1.6 + s.lev[y, x] * .55)
                if fv > shelf - 1 and h2(x, int((b + 60) // shelf)) > .6 and f > .3:
                    n = int(3 + h2(x, 3, int(b // shelf)) * 5 * z / 1.6)
                    for j in range(n): s.put(x, y + j, 'ice', 5 - j * 3 / n, False)
    for x, y, h, w, l in ((97, 125, 20, 2.4, 2), (103, 137, 32, 3.4, -3), (110, 143, 24, 3, 4), (116, 156, 44, 5, -4), (125, 166, 36, 5, 3), (109, 152, 14, 2.4, -4), (121, 172, 20, 3.4, -5), (128, 182, 26, 4, -3), (101, 134, 11, 2, 4), (94, 120, 9, 1.6, 2)): s.crystal(x, y, h, w, l)
    for _ in range(30):
        x, y = R.uniform(84, 128), R.uniform(12, 170); s.put(x, y, 'ice', R.choice((4, 5, 6)), False)
    s.lamp(14, 128, 74, 2.5, 'ff7a28', .5); s.lamp(12, 62, 46, 1.6, 'ff7a28', .45); s.lamp(118, 134, 54, 1.6, '58b4ea', .45); s.lamp(112, 70, 44, .8, '58b4ea', .35)
    s.lamp(68, 52, 44, 1.3, 'aab4ff', .3); s.lamp(65, 164, 44, 1.2, 'a56cf0', .35, 2.2)
    for y in range(0, 26):   # the vault is dark: BACK and the name stand there
        for x in range(W):
            if not s.glow[y, x]: s.add(x, y, -1.4 * (1 - y / 26))
    return s.render(path)
