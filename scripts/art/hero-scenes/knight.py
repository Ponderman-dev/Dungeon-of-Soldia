# KNIGHT: Soldia's gate on the night it fell. Something looks back from the stair inside; the city's colours still hang.
from kit import *
def draw(path):
    s = Scene({
        'wall': '171a2c 23273c 32384f 454c64 5e667c 7f8798 a9afb8', 'far': '141a34 1a2342 212c50 2a3860 354671 435684 56699a',
        'sky': '141736 1f2149 332c5e 553a70 85507a ba6f78 e9a37a', 'moon': '8a87a8 aaa6bd c8c4cc e2dcd2 f3ecd6 fdf8e4 ffffff', 'path': '1a1a2a 28273a 39374a 4d495a 665f6c 847b80 a89d98',
        'dark': '090a16 0f1020 16172b 1f2138 2b2e48 3a3e5a 4d5270', 'iron': '1c2030 2c3346 414b61 5e6b80 8492a2 b3bfc6 e4ebe8', 'blue': '121b40 1a2b5e 24407f 335ba0 4d7dbd 7ba6d6 b4d2ec',
        'gold': '3a2320 5e3a28 8c5c2c bd8636 e3b24a f6d777 fff2b8', 'wood': '1c141a 2e1f22 46302a 634434 855f43 a98058 cda67a', 'fire': '4a1424 8c2323 c83c22 ee6c25 fba238 ffd566 fff5c2',
        'red': '2a1020 4a1826 74232c a23338 c94f46 e67c5e f6b08a', 'grass': '131f26 1c302c 294636 3b6143 568052 7ea066 b0c284', 'eye': '5a1010 8c1a14 c43020 f0562c ff8c3c ffc060 fff0a0'}, 5)
    R = random.Random(12); base = 116
    # dusk over a burning city: cloud bands, a moon, far roofs
    for y in range(120):
        for x in range(W):
            t = y / 78; c = noise(x * .55, y * 2.1, 11, 3) * .7 + noise(x, y * 2, 4, 4) * .3
            s.put(x, y, 'sky', max(0, .3 + t * 4.2 + (c - .5) * 2.6), False)
    for _ in range(34):
        x, y = R.randrange(W), R.randrange(34); s.put(x, y, 'moon', R.choice((1, 2, 4)), False)
    for y in range(8, 32):
        for x in range(53, 79):
            d = math.hypot(x - 65, y - 20)
            if d < 10.5: s.put(x, y, 'moon', 4.6 - d * .1 - (1.6 if noise(x, y, 4, 9) > .6 else 0) - max(0, x + y - 90) * .12, False)
    for x0, w, top, kind in ((34, 9, 58, 1), (45, 6, 66, 0), (82, 7, 54, 1), (90, 9, 64, 0), (0, 8, 60, 1), (120, 10, 62, 0)):   # roofs behind the wall
        for x in range(x0, x0 + w):
            tip = top - (w / 2 - abs(x - x0 - w / 2 + .5)) * (2.2 if kind else 1)
            for y in range(int(tip), 100): s.put(x, y, 'far', 1.6 + (1 if x < x0 + w / 2 else 0) - (y - top) * .02, False)
        s.put(x0 + w // 2, top + 6, 'fire', 4, False)
    def stones(x, y, u, v, l, seed, bw=11, bh=7):   # one wall pixel: block (u, v) with its own tone, worn face, lit top, dark joint
        r = int(v // bh); u += (r % 2) * bw / 2; c = int(u // bw); fu, fv = u % bw, v % bh
        l += h2(c, r, seed) * 1.0 + (noise(u, v, 3, seed) - .5) * 1.1 + (.75 if fv < 1 else 0) + (.3 if fu < 1 else 0)
        if fv >= bh - 1 or fu >= bw - 1: l -= 1.5
        if h2(c, r, seed + 1) > .88 and noise(u, v, 2, 8) > .5: l -= 1
        s.put(x, y, 'wall', l)
    # the wall between the towers, with its walk on top
    for x in range(24, 107):
        merlon = ((x - 24) % 12) < 8; top = 48 if merlon else 54
        for y in range(top, base + 1): stones(x, y, x, y - 48, 1.9 + (.9 if y == top else 0) - (1.2 if 57 <= y < 59 else 0) + (.8 if y == 56 else 0), 2)
    # THE GATE: a deep arch of wedge stones, the dark behind it, the stair going down
    cx, spring, hw = 65, 82, 21
    for y in range(52, base + 1):
        for x in range(36, 95):
            d = math.hypot(x - cx, (y - spring) * 1.05) if y < spring else abs(x - cx)
            if d <= hw:   # inside: side walls catch a little red from below, steps sink into the floor
                deep = d / hw; l = .3 + max(0, deep - .72) * 7 * (.6 if x > cx else 1)
                s.put(x, y, 'dark', l)
            elif d <= hw + 7:
                if y < spring:
                    a = math.degrees(math.atan2(spring - y, x - cx)); n = int(a // 12); f = a % 12
                    s.put(x, y, 'wall', 3.1 + h2(n, 4) * .9 + (1 if d > hw + 6 else 0) - (1.5 if f < 1.6 else 0) + (.5 if d < hw + 1.4 else 0) + (.6 if x < cx else 0) + (noise(x, y, 3, 6) - .5))
                else:
                    r = (y - spring) // 8; f = (y - spring) % 8; s.put(x, y, 'wall', 3.1 + h2(r, x > cx, 4) * .9 - (1.5 if f == 7 else 0) + (.7 if f == 0 else 0) + (.5 if d < hw + 1.4 else 0) + (noise(x, y, 3, 6) - .5))
    for i in range(7):   # steps, each lower and narrower
        y = base - i * 3 - 1; w = 20 - i * 1.3
        for x in range(round(cx - w), round(cx + w) + 1):
            s.put(x, y, 'dark', 4.6 - i * .55 + (h2(x // 5, i) - .5)); s.put(x, y + 1, 'dark', 2.6 - i * .3); s.put(x, y + 2, 'dark', 1.4 - i * .2)
    for x, y, k in ((57, 88, 2), (72, 84, 2), (64, 92, 1), (50, 95, 1), (79, 94, 1), (66, 80, 1), (55, 78, 1), (76, 76, 1)):   # what came up the stair
        for dx in (0, k + 2):
            for a in range(k): s.put(x + dx + a, y, 'eye', 5 - (a == 0 and dx == 0), False)
            s.put(x + dx + (0 if dx else k - 1), y + 1, 'eye', 2.6, False)
    # the portcullis: jammed halfway, bars bent outwards where they broke through
    for i, x in enumerate(range(47, 86, 6)):
        end = 88 + [0, 3, -9, -14, -6, 2, 1][i]; bend = [0, 0, -4, 3, 5, 0, 0][i]
        for y in range(62, end):
            t = max(0, (y - 70) / 18); X = round(x + bend * t * t)
            if math.hypot(X - cx, (y - spring) * 1.05) < hw or y >= spring: s.put(X, y, 'iron', 4.4); s.put(X + 1, y, 'iron', 2)
        X = round(x + bend * max(0, (end - 70) / 18) ** 2); s.put(X, end, 'iron', 5); s.put(X, end + 1, 'iron', 5.6)
    for y in (68, 76):
        for x in range(45, 86):
            if math.hypot(x - cx, (y - spring) * 1.05) < hw and not (y == 76 and 57 < x < 74): s.put(x, y, 'iron', 4); s.put(x, y + 1, 'iron', 1.8)
    # keystone: the city's sun
    s.rows(60, 51, ['..aabbb..', '.aabbbbc.', '.abGGGbc.', '.aGgggGc.', '.aGgGgGc.', '.aGgggGc.', '.abGGGbc.', '..bbbbc..', '...bbc...'], {'a': ('wall', 5), 'b': ('wall', 4), 'c': ('wall', 2.6), 'G': ('gold', 3.4), 'g': ('gold', 5)})
    # two round towers; the right one is torn open at the top
    def tower(c, r, top, seed, broken):
        for x in range(c - r, c + r + 1):
            n = (x - c) / r; light = 3.0 - 2.7 * (n * .75 + .25) ** 2 - n * .7; u = math.degrees(math.asin(max(-1, min(1, n)))) * .42; drop = (1 - math.sqrt(max(0, 1 - n * n))) * 3
            cut = top + (0 if not broken else max(0, noise(x, 3, 5, 7) * 22 + (x - c) * .9 + 2))
            for y in range(int(cut), base + 5):
                if y > base + 4 - drop: continue
                stones(x, y, u + 40, y + drop * 1.6 - top, light + (1 if y < cut + 1 else 0), seed, 9, 7)
        if broken: return
        for x in range(c - r - 3, c + r + 4):   # the jutting crown with its teeth and small arches
            n = (x - c) / (r + 3); u = math.degrees(math.asin(max(-1, min(1, n)))); light = 3.6 - 2.4 * (n * .75 + .25) ** 2 - n * .8; tooth = (u + 90) % 36 < 23
            for y in range(top - 14 if tooth else top - 8, top + 4):
                if y > top and (u + 90) % 18 > 10 and y > top + 1: s.put(x, y, 'wall', .4); continue
                s.put(x, y, 'wall', light + (1 if y in (top - 14, top - 8) else 0) - (1.4 if y == top - 3 else 0) + h2(int(u // 14), y // 5, 3) * .8)
    tower(16, 17, 44, 11, False); tower(114, 17, 36, 13, True)
    for c in (16, 113):   # arrow slits
        for y in range(62, 74): s.put(c, y, 'dark', 0); s.put(c + 1, y, 'dark', 0); s.put(c + 2, y, 'wall', 4.4)
        for x in range(c - 2, c + 4): s.put(x, 67, 'dark', 0)
    # Soldia's banners: cloth folds, a gold sun, the right one torn and burnt
    for c, torn in ((27, 0), (103, 1)):
        for x in range(c - 8, c + 9): s.put(x, 74, 'wood', 4.6); s.put(x, 75, 'wood', 2.4)
        s.put(c - 9, 74, 'gold', 5); s.put(c + 9, 74, 'gold', 4)
        for x in range(c - 6, c + 7):
            end = 106 - abs(x - c) * .9 if not torn else 100 - noise(x, 1, 2.2, 5) * 20 - (x - c) * .8
            for y in range(76, int(end)):
                X = round(x + math.sin(y * .16 + torn) * (y - 76) * .035); fold = math.sin((x - c) * 1.05 + y * .05) * .9
                edge = abs(x - c) == 6 or y > end - 2; m, l = ('gold', 3.4 + fold) if edge and not torn else ('blue', 3 + fold - (1.6 if torn and y > end - 3 else 0))
                d = math.hypot(x - c, (y - 88)); a = math.atan2(y - 88, x - c)
                if d < 2.4 or (d < 5.2 and math.cos(a * 8) > .35 and d > 3): m, l = 'gold', 4.2 + fold * .6
                s.put(X, y, m, l)
    # the road: worn cobbles, running from the gate towards us
    vy = 72
    for y in range(base + 1, H):
        z = (y - vy) / (base - vy); row = (1 - 1 / z) * 22; r = int(row); fr = row % 1
        for x in range(W):
            if y <= base + 4 and s.mat[y, x] == s.names.index('wall'): continue
            X = (x - 65) / z / 6.2 + (r % 2) * .5 + 50 + (h2(r, 7) - .5) * .3; c = int(X); fx = X % 1
            road = 1 - max(0, abs(x - 65) / z - 24) / 9; e = min(fx, 1 - fx) * 6.2 * z; g = min(fr, 1 - fr) * 2 * z
            l = 2.3 + h2(c, r, 6) * 1.2 + (noise(x, y, 3, 5) - .5) + (.9 if fr < .3 and e > 1 else 0) - (1.5 if e < .8 or fr > .84 else 0)
            if road < noise(x, y, 6, 14) * 1.05: s.put(x, y, 'grass', 1.5 + noise(x, y * 1.6, 3, 15) * 2.4 + (1 if h2(x, y) > .93 else 0))
            else: s.put(x, y, 'path', l)
    for _ in range(90):   # tufts
        y = R.randrange(122, 199); z = (y - vy) / (base - vy); x = 65 + R.choice((-1, 1)) * R.uniform(25, 40) * z
        for i in (-1, 0, 1): s.line(x + i, y, x + i * 2, y - R.randrange(2, 5), 'grass', 3.2 + (i < 0))
    # rubble under the broken tower
    for x, y, w, q in ((101, 124, 7, 5), (108, 121, 6, 4), (117, 127, 10, 7), (106, 131, 5, 4), (124, 136, 8, 6), (96, 129, 4, 3), (112, 137, 5, 4), (84, 121, 4, 3), (6, 128, 6, 4), (120, 119, 7, 5)):
        s.poly([(x - w, y), (x - w * .8, y - q * .7), (x - w * .1, y - q), (x + w * .5, y - q * .85), (x + w * .1, y - q * .3), (x - w * .1, y)], 'wall', 4.3); s.poly([(x - w * .1, y), (x + w * .1, y - q * .3), (x + w * .5, y - q * .85), (x + w, y - q * .3), (x + w * .8, y)], 'wall', 2)
        s.line(x - w * .7, y - q * .75, x + w * .3, y - q, 'wall', 5.4)
    # what the last stand left: swords in the ground, a split shield, arrows, a helmet
    sword = ['..g..', '..w..', '..w..', 'gGGGg', '..Bs.', '..Bs.', '..Bs.', '..Bs.', '..Bs.', '..Bs.', '..Bs.', '..Bs.', '...s.']; key = {'g': ('gold', 5), 'G': ('gold', 3.6), 'w': ('wood', 3.6), 'B': ('iron', 5.6), 's': ('iron', 3)}
    s.rows(22, 137, sword, key); s.rows(107, 146, sword, key); s.rows(35, 124, sword[:10], key)
    s.rows(5, 150, ['.gbbbbbg..', 'gBBbbbbbg.', 'gBbbggbbbg', 'gBbgYYgbbg', 'gBbgYYgb..', 'gBbbggb.bg', '.gBbbb.bbg', '.gBbb.bbg.', '..gb.bbg..', '...g.gg...'], {'g': ('gold', 3.8), 'Y': ('gold', 5.4), 'B': ('blue', 4.4), 'b': ('blue', 3)})
    s.rows(112, 172, ['....rr....', '..iiIIr...', '.iIIIIii..', 'iIIIIiiis.', 'iddIddisss', 'iIIIIiiss.', '.iIdIiis..', '..iiis....'], {'i': ('iron', 3.4), 'I': ('iron', 5), 's': ('iron', 2), 'd': ('dark', 0), 'r': ('red', 4)})
    for x, y, l in ((30, 168, 1), (92, 180, -1), (16, 186, 1), (100, 160, -1), (40, 192, 1)):
        s.line(x, y, x + 5 * l, y - 9, 'wood', 4.6); s.line(x + 5 * l, y - 9, x + 6 * l, y - 12, 'red', 4); s.put(x + 5 * l - 1, y - 10, 'red', 3); s.put(x + 6 * l + 1, y - 10, 'red', 5)
    # braziers either side of the gate
    for x in (38, 92):
        s.rows(x - 5, 108, ['iIIIIIIIIIi', '.iIIIIIIis.', '..iIIIIis..', '....Iis....', '....Iis....', '....Iis....', '...iIIis...', '..iI...is..'], {'i': ('iron', 3), 'I': ('iron', 4.2), 's': ('iron', 1.8)})
        s.flame(x - 2, 108, 11, 2.2, 'fire', x, -1); s.flame(x + 2, 108, 12, 2.2, 'fire', x + 3, 1); s.flame(x, 109, 17, 3.2, 'fire', x + 1, 1)
        s.lamp(x, 100, 44, 2.6, 'ff8a30', .42)
    for _ in range(40):
        x, y = R.gauss(R.choice((38, 92)), 8), R.uniform(40, 100); s.put(x, y, 'fire', R.choice((3, 4, 5)), False)
    s.lamp(65, 112, 24, .9, 'd02a20', .4); s.lamp(65, 20, 60, .9, 'b8b4e0', .15); s.lamp(65, 168, 46, .8, 'ffb060', .16, 2)
    return s.render(path)
