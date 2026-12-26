"""The cellar under the castle: eight rooms made of boxes, and everything in them. Same rule as market.py: art/new wins."""
import os, random
from PIL import Image
from swap import ART, CARDS, fit, hard

K, W, CO, CO2, TE, TE2, BU, WD, WD2, WD3 = '#381c13', '#fff6e6', '#fb694e', '#d84d35', '#0b6a65', '#2f8d85', '#efa432', '#c98f5a', '#8a5a35', '#5a321f'
RW, RH = 18, 12
# '#' wall, 'x' stacked boxes, '~' the gap, '.' floor. The rest are things the game puts there: C crate, P paw plate, L lamp,
# S switch, B dust bunny, T treasure, k a pile of lost things, M milk, O the statue.
ROOMS = {
    'a': ['##################', '##################', '########..########', '#.....x..........#', '#.....x..........#', '#.....x.....B....#', '#.....x..........#', '#.....C..........#', '#.....x.....xx...#', '#.....x.....xx...#', '#.....x..........#', '##################'],
    'b': ['##################', '##################', '########..########', '#xx............xx#', '#x..............x#', '#................#', '........O.........', '..................', '#................#', '#x..............x#', '#xx............xx#', '########..########'],
    'c': ['##################', '##################', '########..########', '#...x......x.....#', '#.P.x..C...x..P..#', '#...x......x.....#', '#.C....x.....C....', '#......x..........', '#...x......x.....#', '#...x..P...x..C..#', '#...x......x.....#', '##################'],
    'd': ['##################', '##################', '##################', '#kk.x........x.k.#', '#...x...B....x...#', '#.....B....B.....#', '#.......T........#', '#..B..........B..#', '#...x........x...#', '#.k.x........x.kk#', '#...x........x...#', '########..########'],
    'e': ['##################', '##################', '########..########', '#L...x......x...L#', '#....x......x....#', '#xx..x......x..xx#', '..........B......#', '.................#', '#xx..x......x..xx#', '#....x..xx..x....#', '#L...x..xx..x...L#', '##################'],
    'f': ['##################', '##################', '##################', '#.......T........#', '#..S.............#', '#~~~~~~~~~~~~~~~~#', '#~~~~~~~~~~~~~~~~#', '#~~~~~~~~~~~~S~~~#', '#~~~~~~~~~~~~x~~~#', '#...........B....#', '#....B...........#', '########..########'],
    'g': ['##################', '##################', '########..########', '#M...............#', '#................#', '#................#', '#................#', '#................#', '#................#', '#................#', '#................#', '########..########'],
    'h': ['##################', '##################', '##################', '#................#', '#................#', '#...x........x...#', '#................#', '#................#', '#...x........x...#', '#................#', '#................#', '########..########'],
}

def carton(s, r, x, y, w, h, top=True):
    """one box in a wall, seen from the front"""
    a, b, d = r.choice((('#b98045', '#a26c38', '#d2a064'), ('#ad763f', '#966233', '#c79257'), ('#c08a50', '#a87440', '#dcae74')))
    s.rect(x, y, w, h, a, K).rect(x+1, y+1, w-2, 2, d).rect(x+1, y+h-4, w-2, 3, b)
    if r.random() < .75: s.rect(x+w//2-2, y+1, 4, h-2, '#d9b98a').rect(x+w//2-2, y+h-4, 4, 3, '#bd9c6c')
    q = r.random()
    if q < .16: s.rect(x+3, y+7, 6, 5, W).rect(x+4, y+8, 4, 1, CO).rect(x+4, y+10, 3, 1, '#a89a88')   # an address label
    elif q < .3: s.rect(x+w-8, y+h//2, 5, 2, WD3)                                                     # a hand hole
    elif q < .42: s.poly([(x+5, y+8), (x+8, y+5), (x+11, y+8)], WD3).rect(x+7, y+8, 3, 4, WD3)          # this side up
    elif q < .5: s.el(x+4, y+9, 5, 4, WD3).px(x+3, y+7, WD3).px(x+6, y+6, WD3).px(x+9, y+7, WD3)       # a paw print

def lid(s, r, x, y):
    """a box seen from above"""
    a = r.choice(('#7d5232', '#74492c', '#865a38')); s.rect(x, y, 16, 16, a, '#4a2c1c').rect(x+1, y+1, 14, 1, '#9a6b45')
    if r.random() < .5: s.rect(x+6, y+1, 4, 14, '#a98a62')
    else: s.rect(x+1, y+6, 14, 4, '#a98a62')

def room(S, name, rows, r):
    s = S(RW*16, RH*16); at = lambda x, y: rows[y][x] if 0 <= x < RW and 0 <= y < RH else '#'
    for y in range(2, RH):
        for x in range(RW):
            X, Y, c = x*16, y*16, at(x, y)
            if c == '~':
                s.rect(X, Y, 16, 16, '#150c1a')
                if r.random() < .16: s.px(X+r.randint(2, 13), Y+r.randint(4, 13), r.choice(('#5b4a86', '#8a6a3a', '#6d7080')))
                if at(x, y-1) != '~': s.rect(X, Y, 16, 5, '#4a2c1c').rect(X, Y+5, 16, 2, '#2c1a1c').rect(X+r.randint(2, 11), Y, 2, 4, '#5f3a26')
            elif c != '#':
                a = '#6a4a38' if (x//2+y//2) % 2 else '#644535'; s.rect(X, Y, 16, 16, a)
                if x % 2 == 0: s.rect(X, Y, 1, 16, '#57392b')
                if y % 2 == 0: s.rect(X, Y, 16, 1, '#57392b')
                for _ in range(2): s.rect(X+r.randint(2, 11), Y+r.randint(2, 13), r.randint(1, 3), 1, '#735140')
                if r.random() < .05: s.rect(X+3, Y+6, 9, 3, '#80624a')
                elif r.random() < .05: s.el(X+6, Y+8, 5, 4, '#523427').px(X+5, Y+6, '#523427').px(X+8, Y+5, '#523427').px(X+11, Y+6, '#523427')
    door = lambda x, y: at(x, y) != '#'
    for x in range(RW):
        if not door(x, 11): lid(s, r, x*16, 176)
    for y in range(3, 11):
        for x in (0, 17):
            if not door(x, y): lid(s, r, x*16, y*16)
    y = 0
    for h, off in ((23, 0), (24, 14)):                                                                # two courses of boxes along the back
        x = -off
        while x < RW*16:
            w = r.choice((26, 30, 34)); carton(s, r, x, y, w, h); x += w-1
        y += h-1
    s.rect(0, 45, RW*16, 1, K).rect(0, 46, RW*16, 2, '#2c1a1c')
    for x in range(RW*16):
        if s.get(x, 48)[3] and at(x//16, 3) != '#': s.px(x, 46, '#2c1a1c').px(x, 47, '#2c1a1c').px(x, 48, '#4a3026').px(x, 49, '#553a2c')
    if at(8, 2) != '#': s.rect(124, 10, 40, 38, K).rect(127, 13, 34, 35, '#241524').rect(127, 40, 34, 8, '#4a3026').rect(122, 8, 44, 5, WD).rect(122, 8, 44, 1, '#e0b07c').rect(122, 13, 44, 1, K).rect(124, 13, 3, 35, WD2).rect(161, 13, 3, 35, WD2)
    for y in range(3, 11):                                                                             # stacks standing in the room
        for x in range(1, 17):
            if at(x, y) != 'x': continue
            X, Y = x*16, y*16; s.rect(X, Y-6, 16, 12, '#c98f5a', K).rect(X+1, Y-5, 14, 1, '#e0b07c').rect(X+6, Y-5, 4, 10, '#d9b98a').rect(X, Y+5, 16, 11, '#9a683a', K).rect(X+6, Y+6, 4, 9, '#b08c5e')
            if at(x, y+1) not in 'x#': s.rect(X, Y+16, 16, 2, '#3f281f')
    for y in range(6, 8):                                                                              # side doors
        for x, w in ((0, 5), (17, 5)):
            if door(x, y): s.rect(x*16 if x == 0 else x*16+16-w, y*16, w, 16, '#241524')
    if at(8, 11) != '#': s.rect(126, 187, 36, 5, '#241524').rect(124, 176, 3, 16, K).rect(161, 176, 3, 16, K)
    if name == 'a':                                                                                    # the way back up
        s.rect(28, 0, 24, 47, '#241524').rect(28, 0, 1, 47, K).rect(51, 0, 1, 47, K).rect(32, 0, 3, 56, WD).rect(45, 0, 3, 56, WD).rect(32, 0, 1, 56, '#e0b07c').rect(45, 0, 1, 56, '#e0b07c')
        for y in range(5, 54, 8): s.rect(33, y, 14, 3, WD2).rect(33, y, 14, 1, WD)
    if name == 'h':                                                                                    # eleven years of very clean floor
        for y in range(3, 11):
            for x in range(1, 17):
                if at(x, y) == '.' and (x+y) % 2: s.rect(x*16+3, y*16+3, 10, 1, '#7d5c48').rect(x*16+3, y*16+5, 6, 1, '#7d5c48')
        s.rect(8, 58, 12, 26, '#5d6584', K).rect(10, 61, 8, 9, '#a9b4c6').rect(12, 74, 4, 4, '#8df0a8')
    if name == 'g':
        for x, y, c in ((40, 62, '#7d8fd0'), (232, 62, CO), (150, 60, BU)): s.el(x, y, 24, 11, c, K).el(x+4, y+2, 15, 5, W)
    return s

def vac(S, eye, tilt=0):
    s = S(34, 28); s.el(1, 8, 32, 19, '#5d6584').rect(1, 13, 32, 5, '#5d6584').el(1, 3, 32, 20, '#a9b4c6').el(4, 5, 26, 14, '#c9d2e2').el(12, 6, 10, 5, CO2).el(12, 5, 10, 5, CO).rect(14, 6, 4, 1, '#ffb0a0')
    s.rect(8, 15, 18, 8, '#1d2b2a').rect(2, 18, 3, 4, WD).rect(29, 18, 3, 4, WD).outline()
    e = {'calm': ((11, 17, 3, 3), (20, 17, 3, 3)), 'mad': ((10, 17, 5, 2), (19, 17, 5, 2), (13, 19, 2, 1), (19, 19, 2, 1)), 'glad': ((10, 18, 1, 2), (11, 17, 2, 1), (13, 18, 1, 2), (20, 18, 1, 2), (21, 17, 2, 1), (23, 18, 1, 2)), 'off': ((10, 19, 4, 1), (20, 19, 4, 1))}
    col = {'calm': '#8df0a8', 'mad': '#ff6a55', 'glad': '#8df0a8', 'off': '#5f8a78'}
    if eye == 'dizzy':
        for x in (10, 20): s.line([(x, 17), (x+3, 20)], '#ffe37a').line([(x+3, 17), (x, 20)], '#ffe37a')
    else:
        for q in e[eye]: s.rect(*q, col[eye])
    return s

def bunny(S, k):
    s = S(16, 15); y = 2 if k else 0; g, h, d = '#b7b2c4', '#d9d5e2', '#8f899f'
    s.rect(4, 1+y, 2, 5, g).rect(9, 1+y, 2, 5, g).px(5, 2+y, '#f0b8c4').px(9, 2+y, '#f0b8c4').el(2, 4+y, 12, 10-y, g).el(4, 5+y, 6, 4, h)
    for p in ((1, 9), (14, 8), (2, 6), (13, 12), (3, 13), (12, 5)): s.px(p[0], min(13, p[1]+y//2), d)
    s.outline('#5d566e').rect(5, 8+y, 1, 2, K).rect(10, 8+y, 1, 2, K).px(7, 10+y, '#f0798a').px(8, 10+y, '#f0798a'); return s

def things(S, A):
    g = {f'vac_{k}': vac(S, k) for k in ('calm', 'mad', 'glad', 'off', 'dizzy')}; g['bun0'], g['bun1'] = bunny(S, 0), bunny(S, 1)
    s = S(16, 22); s.rect(0, 0, 16, 11, '#e2a55e', K).rect(1, 1, 14, 1, '#f6cf96').rect(6, 1, 4, 9, CO).rect(0, 10, 16, 12, '#c07c3e', K).rect(6, 11, 4, 10, CO2).el(5, 14, 6, 5, W).px(4, 13, W).px(7, 12, W).px(8, 12, W).px(11, 13, W); g['crate'] = s
    for i, (c, d) in enumerate((('#8f7a9e', '#5d4b6e'), ('#8df0a8', '#2f8d85'))):
        s = S(16, 16); s.el(1, 2, 14, 13, d, K).el(5, 7, 6, 5, c).rect(3, 5, 2, 3, c).rect(6, 3, 2, 3, c).rect(9, 3, 2, 3, c).rect(12, 5, 1, 3, c); g[f'plate{i}'] = s
    s = S(14, 14); s.rect(1, 5, 12, 8, '#a9b4c6').rect(1, 8, 12, 3, CO).rect(4, 9, 5, 1, W).el(1, 3, 12, 5, '#7d86a6').el(3, 4, 8, 3, '#fff0bd').rect(6, 2, 1, 3, K).outline(); g['tin'] = s
    for i in range(2):
        s = S(18, 24); s.rect(7, 13, 4, 9, '#7d86a6').rect(4, 21, 10, 2, '#5d6584').el(1, 1, 16, 14, TE if i else W).el(3, 3, 12, 10, '#8df0a8' if i else CO).el(6, 5, 6, 6, W).el(8, 7, 2, 2, TE if i else CO2).outline(); g[f'swi{i}'] = s
    s = S(34, 38)
    for x in range(1, 33, 8): s.rect(x, 1, 7, 36, WD, K).rect(x+1, 2, 2, 34, '#e0b07c').rect(x+5, 2, 1, 34, WD2)
    for y in (9, 26): s.rect(0, y, 34, 4, WD3).rect(0, y, 34, 1, WD2)
    g['gate'] = s; t = S(34, 18); t.im.alpha_composite(s.im.crop((0, 20, 34, 38))); g['gates'] = t
    s = S(16, 18); s.el(3, 0, 10, 12, None or '#7d86a6').el(5, 2, 6, 9, '#241524').rect(1, 7, 14, 10, BU).rect(1, 7, 14, 2, '#ffd98a').rect(5, 10, 6, 3, K).poly([(11, 11), (13, 9), (13, 13)], K).outline(); g['padlock'] = s
    s = S(18, 10); s.el(6, 1, 9, 7, BU).poly([(14, 4), (17, 1), (17, 7)], BU).rect(1, 4, 6, 2, '#ffd98a').rect(1, 6, 1, 2, '#ffd98a').rect(4, 6, 1, 2, '#ffd98a').outline().px(9, 3, K); g['fishkey'] = s
    for i in range(2):
        s = S(24, 22); s.rect(2, 9, 20, 12, '#c98f5a').rect(2, 18, 20, 3, '#a8703a').rect(10, 9, 4, 12, TE)
        if i: s.poly([(2, 9), (0, 3), (8, 6), (10, 9)], '#dcae74').poly([(21, 9), (23, 3), (15, 6), (13, 9)], '#dcae74').rect(4, 9, 16, 3, '#33201a')
        else: s.rect(1, 6, 22, 5, '#dcae74').rect(1, 6, 22, 1, '#f0cfa0').rect(10, 6, 4, 5, TE2).el(6, 2, 6, 5, TE2).el(12, 2, 6, 5, TE2).rect(11, 4, 2, 3, W)
        g[f'chest{i}'] = s.outline()
    s = S(32, 32); s.rect(0, 0, 32, 32, WD2, K)
    for y in range(1, 31, 8): s.rect(1, y, 30, 6, WD).rect(1, y, 30, 1, '#e0b07c').rect(1, y+6, 30, 2, WD3)
    g['bridge'] = s; t = S(32, 32); t.im.alpha_composite(s.im); g['bridge'] = t
    s = S(32, 16); s.rect(0, 0, 32, 16, WD2, K).rect(1, 1, 30, 1, WD)
    for x in (8, 16, 24): s.rect(x, 1, 1, 14, WD3)
    s.rect(13, 9, 6, 3, '#7d86a6', K); g['hatch0'] = s; s = S(32, 16); s.rect(0, 0, 32, 16, WD2, K).rect(2, 2, 28, 12, '#150c1a').rect(6, 2, 2, 12, WD).rect(18, 2, 2, 12, WD).rect(7, 5, 12, 2, WD).rect(7, 10, 12, 2, WD); g['hatch1'] = s
    s = S(26, 16); s.el(1, 7, 24, 8, '#7d6bb0').rect(3, 4, 5, 8, CO).rect(3, 9, 9, 3, CO).rect(12, 2, 4, 8, TE2).rect(12, 8, 8, 3, TE2).rect(12, 2, 4, 2, W).rect(17, 5, 7, 6, W).rect(18, 6, 5, 1, CO).rect(18, 8, 5, 1, CO).rect(7, 12, 6, 2, BU).outline(); g['socks'] = s
    s = S(12, 14); s.rect(0, 0, 12, 14, W, K).rect(2, 3, 8, 1, '#8b7a6c').rect(2, 5, 7, 1, '#8b7a6c').rect(2, 7, 8, 1, '#8b7a6c').rect(2, 9, 5, 1, '#8b7a6c').rect(5, 0, 2, 2, CO); g['notice'] = s
    s = S(14, 13); s.im.alpha_composite(bunny(S, 1).im.crop((1, 2, 15, 15))); g['hat_lint'] = s
    return {k: v.im for k, v in g.items()}

def run(A, S, root):
    for k, im in things(S, A).items(): p = f'{ART}/new/{k}.png'; A[k] = hard((os.path.exists(p) and fit(p, im.size)) or im)
    sheet = Image.new('RGB', (RW*16*4, RH*16*2))
    for i, (n, rows) in enumerate(ROOMS.items()):
        assert len(rows) == RH and all(len(q) == RW for q in rows), n; p = f'{ART}/new/cellar-{n}.png'
        im = fit(p, (RW*16, RH*16)).convert('RGB') if os.path.exists(p) else room(S, n, rows, random.Random(n)).im.convert('RGB'); sheet.paste(im, (i % 4*RW*16, i//4*RH*16))
    sheet.save(f'{root}/cellar.png', optimize=True)
    if not os.path.exists(f'{ART}/new/face-gregory.png'):
        im = A['vac_calm'].crop((5, 5, 29, 28)); q = Image.new('RGBA', (72, 72), '#5b4a86'); q.alpha_composite(im.resize((72, 69), Image.NEAREST), (0, 2)); q.convert('RGB').save(f'{CARDS}/face-gregory.png', optimize=True)
