"""Builds every sprite, the valley map and the collision data for Shwimp Valley."""
import json, math, random, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from cats import frames, COATS

ROOT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets')
rnd = random.Random(1225)
K = '#381c13'; PINE = '#074c49'; CORAL = '#fb694e'; BUTTER = '#efa432'; CREAM = '#fff6e6'
SN1, SN2, SN3, SN4 = '#ffffff', '#e9f2fb', '#cfdff0', '#a9c3de'

def c(h, a=255):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (a,)

class S:
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def px(s, x, y, col):
        if 0 <= x < s.w and 0 <= y < s.h: s.im.putpixel((int(x), int(y)), c(col))
        return s
    def get(s, x, y): return s.im.getpixel((x, y)) if 0 <= x < s.w and 0 <= y < s.h else (0, 0, 0, 0)
    def rect(s, x, y, w, h, col, line=None):
        if w > 0 and h > 0: s.d.rectangle((x, y, x+w-1, y+h-1), fill=c(col) if col else None, outline=c(line) if line else None)
        return s
    def el(s, x, y, w, h, col, line=None): s.d.ellipse((x, y, x+w-1, y+h-1), fill=c(col), outline=c(line) if line else None); return s
    def poly(s, pts, col, line=None): s.d.polygon(pts, fill=c(col), outline=c(line) if line else None); return s
    def line(s, pts, col, w=1): s.d.line(pts, fill=c(col), width=w); return s
    def text(s, rows, x, y, pal):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in pal: s.px(x+i, y+j, pal[ch])
        return s
    def outline(s, col=K):
        src = s.im.copy(); g = src.load()
        for y in range(s.h):
            for x in range(s.w):
                if g[x, y][3] == 0 and any(0 <= x+a < s.w and 0 <= y+b < s.h and g[x+a, y+b][3] for a, b in ((1,0),(-1,0),(0,1),(0,-1))):
                    s.im.putpixel((x, y), c(col))
        return s
    def speck(s, frm, to, p):
        a, b = c(frm), c(to)
        for y in range(s.h):
            for x in range(s.w):
                if s.im.getpixel((x, y)) == a and rnd.random() < p: s.im.putpixel((x, y), b)
        return s
    def paste(s, o, x, y): s.im.alpha_composite(o.im if isinstance(o, S) else o, (x, y)); return s

A = {}   # atlas frames
def add(n, s): A[n] = s.im if isinstance(s, S) else s; return s

def drop(s, w, h=5):
    """soft ground shadow drawn under a sprite"""
    b = S(s.w, s.h); b.d.ellipse(((s.w-w)//2, s.h-h-1, (s.w-w)//2+w-1, s.h-2), fill=(70, 96, 140, 80)); b.paste(s, 0, 0); return b

# ---------------------------------------------------------------- shrimp & items
SHRIMP = ["...LL.......", "..L..KKKK...", "...KKOOOOK..", "..KOOCOOCOK.", ".KOEOCOOCOOK", ".KOOOKKKOCOK", "..KKK...KOOK", ".L..L.KKCOK.", "....KOKOOK..", "...KOOOKK...", "....KKOOK...", "......KK...."]
def shrimp(o='#ff8468', l='#ffd9bd', k=K): return S(12, 12).text(SHRIMP, 0, 0, {'K': k, 'O': o, 'C': l, 'E': K, 'L': o})
add('shrimp', shrimp()); add('gshrimp', shrimp('#ffc933', '#fff3b0', '#6e4310'))
s = S(14, 12); s.line([(2, 9), (11, 2)], '#8a5a35', 2).line([(6, 6), (5, 2)], '#8a5a35').line([(8, 5), (12, 7)], '#8a5a35').line([(3, 8), (11, 2)], '#b98555'); add('twig', s.outline())
s = S(14, 12); s.poly([(1, 5), (6, 2), (12, 4), (7, 8)], '#dba868').poly([(1, 5), (7, 8), (7, 10), (1, 7)], '#b98045').poly([(7, 8), (12, 4), (12, 6), (7, 10)], '#c9935a').line([(4, 3), (10, 6)], '#2f8d85'); add('card', s.outline())
for ch, g in {'E': ["111", "1..", "11.", "1..", "111"], 'N': ["1..1", "11.1", "1.11", "1..1", "1..1"], 'T': ["111", ".1.", ".1.", ".1.", ".1."], 'R': ["11.", "1.1", "11.", "1.1", "1.1"]}.items():
    s = S(13, 13); s.rect(1, 1, 11, 9, '#fff6e6').rect(1, 10, 11, 2, '#d8bfa0').rect(2, 2, 9, 7, '#fffdf8').text(g, 5, 3, {'1': K}); add('key'+ch, s.outline())
s = S(9, 8).text([".KK.KK..", "KRRKRRK.", "KRHRRRK.", "KRRRRRK.", ".KRRRK..", "..KRK...", "...K...."], 0, 0, {'K': K, 'R': '#fb5f58', 'H': '#ffc9c0'}); add('heart', s)
add('heart0', S(9, 8).text([".KK.KK..", "KRRKRRK.", "KRRRRRK.", "KRRRRRK.", ".KRRRK..", "..KRK...", "...K...."], 0, 0, {'K': K, 'R': '#c9b5a4'}))
add('zzz', S(10, 10).text(["WWWWWWWW", "WWWWWWWW", "....WWW.", "...WWW..", "..WWW...", ".WWW....", "WWWWWWWW", "WWWWWWWW"], 1, 1, {'W': '#ffffff'}).outline('#47608c'))
add('note', S(8, 9).text(["..WWW", "..W.W", "..W.W", "WWWWW", "WW.WW"], 1, 1, {'W': '#ffe28a'}).outline())
add('bang', S(6, 11).text(["WW", "WW", "WW", "WW", "..", "WW"], 2, 2, {'W': '#ffd54a'}).outline())
add('ask', S(8, 11).text([".WW.", "W..W", "...W", "..W.", "....", "..W."], 2, 2, {'W': '#ffd54a'}).outline())
add('spark', S(7, 7).text(["...W...", "...W...", "..WWW..", "WWWWWWW", "..WWW..", "...W...", "...W..."], 0, 0, {'W': '#fff3b8'}))
add('dot', S(2, 2).rect(0, 0, 2, 2, '#ffffff')); add('flake', S(3, 3).text([".W.", "WWW", ".W."], 0, 0, {'W': '#ffffff'}))
add('paw', S(5, 4).text(["P.P.P", ".....", ".PPP.", ".PPP."], 0, 0, {'P': '#9fb9d6'}))
add('cursor', S(18, 18).text(["WWWW..........WWWW", "W................W", "W................W"]+['.'*18]*12+["W................W", "W................W", "WWWW..........WWWW"], 0, 0, {'W': '#ffffff'}))

# ---------------------------------------------------------------- nature
def pine(w, h, snow=True, g=('#0f6b58', '#0b5249', '#084038', '#2b8f6b')):
    s = S(w+4, h+6); cx = (w+4)//2
    s.rect(cx-3, h-4, 6, 8, '#7a4a2c').rect(cx-3, h-4, 2, 8, '#9c6540')
    tiers = 4 if h > 34 else 3; top = 2; span = h-6
    for t in range(tiers-1, -1, -1):
        y0 = top + int(span*t/(tiers+.6)); y1 = top + int(span*(t+1.9)/(tiers+.6)); half = (w/2)*(.42+.58*(t+1)/tiers)
        for y in range(y0, min(y1, h-1)):
            f = (y-y0)/(y1-y0); r = half*f**.9
            for x in range(int(cx-r), int(cx+r)+1):
                jag = (x*5+t*3) % 4
                if y >= y1-1-jag*(1 if f > .7 else 0) and f > .7 and jag > 1: continue
                k = (x-cx)/(half+.1)
                col = g[0] if k < .15 else g[1]
                if k > .55 or f > .86: col = g[2]
                if k < -.35 and f < .7 and (x+y) % 3 == 0: col = g[3]
                if snow and f < .5+.12*math.sin(x*1.3+t) and k < .5: col = SN1 if k < .05 else SN3
                s.px(x, y, col)
    return drop(s.outline('#10312f'), w-4)
add('pine0', pine(30, 42)); add('pine1', pine(26, 34)); add('pine2', pine(34, 50)); add('pineS', pine(16, 20))
def bush(berry):
    s = S(20, 16); s.el(1, 5, 11, 9, '#0f6b58').el(8, 4, 11, 10, '#0f6b58').el(5, 2, 10, 9, '#17806a').el(6, 1, 8, 5, SN1).el(2, 4, 6, 4, SN2).el(13, 4, 5, 3, SN2)
    if berry:
        for x, y in ((5, 9), (10, 8), (14, 10), (8, 12), (12, 12)): s.rect(x, y, 2, 2, '#f0473f').px(x, y, '#ffb0a0')
    return drop(s.outline('#10312f'), 16)
add('bush', bush(1)); add('bush2', bush(0))
s = S(20, 16); s.el(2, 4, 15, 11, '#8b93a8').el(4, 5, 9, 7, '#a7afc2').el(4, 2, 12, 6, SN1).el(5, 5, 9, 3, SN3); add('rock', drop(s.outline('#30384f'), 16))
s = S(22, 14); s.el(1, 3, 6, 9, '#c99a6a').rect(4, 3, 14, 9, '#8a5a35').el(15, 3, 6, 9, '#8a5a35').rect(5, 2, 12, 3, SN1).el(2, 5, 3, 4, '#9c6540'); add('log', s.outline())
s = S(12, 14).rect(5, 1, 2, 12, '#8a5a35'); add('reed', S(12, 14).line([(3, 13), (2, 4)], '#b08a4a').line([(6, 13), (7, 2)], '#c79d55').line([(9, 13), (10, 5)], '#b08a4a').rect(1, 2, 2, 4, '#7a4a2c').rect(6, 0, 2, 4, '#7a4a2c').rect(9, 3, 2, 4, '#7a4a2c'))
s = S(24, 15); s.el(0, 0, 24, 15, '#ffffff').el(1, 1, 22, 13, '#7bbddc').el(2, 3, 20, 11, '#123a5c').el(4, 6, 15, 7, '#1b5076'); add('hole', s)
# shrimp trees
s = S(20, 14); s.el(3, 8, 14, 5, '#8f6040').el(5, 8, 9, 3, '#a9764f'); mound = s
def sprout(st):
    if st == 0:
        s = S(20, 20); s.paste(mound, 0, 6).line([(10, 14), (10, 8)], '#3f9b4f').el(5, 6, 5, 4, '#6cc65b').el(11, 5, 5, 4, '#8bdc6c').outline(); return s
    s = S(24, 28); s.paste(mound, 2, 14).rect(11, 14, 2, 8, '#8a5a35')
    s.el(5, 5, 14, 12, '#4aa655').el(6, 5, 9, 7, '#7bd066').el(14, 9, 5, 5, '#358a4c').outline(); return s
add('sprout0', sprout(0)); add('sprout1', sprout(1))
def stree(fruit, gold=False):
    s = S(36, 42); s.el(9, 34, 18, 6, '#8f6040').rect(16, 24, 5, 13, '#8a5a35').rect(16, 24, 2, 13, '#b07a4a')
    for x, y, w, h, col in ((3, 12, 17, 15, '#358a4c'), (16, 12, 17, 15, '#358a4c'), (7, 4, 22, 20, '#4aa655'), (4, 10, 13, 11, '#4aa655'), (19, 11, 12, 11, '#4aa655'), (9, 4, 14, 10, '#7bd066'), (5, 11, 7, 6, '#7bd066'), (11, 5, 7, 4, '#a9e684')): s.el(x, y, w, h, col)
    s.speck('#4aa655', '#5cb95e', .2).outline()
    if fruit:
        f = shrimp()
        for x, y in ((3, 13), (13, 6), (21, 14)): s.paste(f, x, y)
    return drop(s, 24)
add('stree', stree(0)); add('streeF', stree(1))

# ---------------------------------------------------------------- buildables
def box(cx=0, name=True):
    s = S(28, 24)
    s.poly([(1, 7), (6, 4), (11, 9), (5, 13)], '#c08a50').poly([(26, 7), (21, 4), (16, 9), (22, 13)], '#c08a50')
    s.rect(4, 8, 20, 14, '#d9a263').rect(4, 8, 20, 3, '#7c4f2c').rect(4, 19, 20, 3, '#c08a50').rect(12, 11, 4, 11, '#2f8d85').rect(12, 11, 1, 11, '#47aaa0')
    s.text([".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."], 6, 13, {'R': '#8a5a35'})
    s.rect(1, 6, 5, 2, SN1).rect(22, 6, 5, 2, SN1)
    return drop(s.outline(), 24)
add('box', box())
s = S(32, 34)  # shwimp's own box, deluxe
s.poly([(3, 16), (16, 4), (29, 16)], '#0b6a65').poly([(3, 16), (16, 4), (29, 16), (27, 17), (16, 8), (5, 17)], SN1).rect(5, 16, 22, 15, '#d9a263').rect(5, 28, 22, 3, '#c08a50').el(10, 17, 12, 14, '#5a321f').rect(10, 25, 12, 6, '#5a321f').el(12, 24, 8, 6, '#fb694e').rect(12, 28, 8, 3, '#fb694e')
s.outline(); s.paste(shrimp(), 10, 6); add('home', drop(s, 28))
s = S(26, 32)  # automated petting machine
s.rect(3, 22, 20, 8, '#a8b3c4').rect(3, 27, 20, 3, '#7e8aa0').el(9, 23, 6, 4, '#fb5f58').rect(5, 8, 3, 15, '#efa432').line([(6, 8), (14, 4)], '#efa432', 3).line([(14, 4), (19, 9)], '#c9802a', 3).el(4, 6, 5, 5, '#c9802a').el(12, 2, 5, 5, '#c9802a').rect(14, 8, 10, 2, '#fb694e').rect(13, 10, 12, 6, '#ffffff').rect(13, 16, 2, 3, '#ffffff').rect(16, 16, 2, 4, '#ffffff').rect(19, 16, 2, 4, '#ffffff').rect(22, 16, 3, 3, '#ffffff').rect(13, 14, 12, 1, '#dfe6f0')
add('petter', drop(s.outline(), 22))
s = S(16, 28); s.rect(7, 10, 2, 16, '#5b6478').rect(4, 2, 8, 9, '#ffe28a').rect(5, 3, 6, 7, '#fff6c8').rect(3, 1, 10, 2, '#5b6478').rect(3, 11, 10, 1, '#5b6478').rect(4, 0, 8, 1, SN1).rect(5, 25, 6, 2, '#5b6478'); add('lantern', drop(s.outline(), 12))
s = S(18, 28); s.rect(2, 24, 14, 3, '#b98045').rect(6, 6, 6, 18, '#e2c79a')
for y in range(6, 24, 2): s.rect(6, y, 6, 1, '#c4a270')
s.rect(3, 3, 12, 4, '#0b6a65').rect(3, 3, 12, 1, '#2f8d85').rect(3, 2, 12, 1, SN1); add('post', drop(s.outline(), 14))
s = S(22, 28)  # snow cat
s.poly([(4, 2), (9, 5), (4, 9)], SN2).poly([(18, 2), (13, 5), (18, 9)], SN3).el(3, 3, 16, 12, SN1).el(1, 13, 20, 14, SN1).el(10, 15, 10, 11, SN2).el(3, 4, 13, 9, '#ffffff').rect(3, 13, 16, 3, '#fb694e').rect(14, 15, 3, 5, '#fb694e').rect(7, 8, 2, 2, K).rect(13, 8, 2, 2, K).rect(10, 10, 2, 2, BUTTER).rect(10, 19, 2, 2, K).rect(10, 23, 2, 2, K)
add('snowcat', drop(s.outline('#5a749c'), 20))
s = S(14, 26); s.el(2, 1, 10, 11, '#ffffff').el(5, 4, 4, 5, '#000000'); s.rect(2, 6, 3, 18, '#ffffff'); 
for y in range(24):
    for x in range(14):
        if s.get(x, y)[3] and (x+y) // 3 % 2 == 0: s.px(x, y, '#f0473f')
for y in range(4, 9):
    for x in range(5, 9): s.im.putpixel((x, y), (0, 0, 0, 0))
s.d.rectangle((5, 8, 13, 25), fill=(0, 0, 0, 0)); s.rect(9, 6, 3, 4, '#ffffff').rect(9, 7, 3, 2, '#f0473f'); s.outline(); add('cane', s)
s = S(16, 14); s.el(2, 2, 11, 11, '#e07ab0').line([(3, 6), (10, 3)], '#f5a8cf').line([(4, 10), (12, 5)], '#f5a8cf').line([(7, 12), (12, 8)], '#b9558b').line([(4, 4), (9, 11)], '#b9558b').line([(11, 11), (15, 12)], '#e07ab0'); add('yarn', drop(s.outline(), 10, 3))
s = S(30, 24)  # campfire w/ cushions
s.el(3, 14, 24, 8, '#8b93a8').el(6, 15, 18, 5, '#4a3a3a').line([(8, 18), (22, 14)], '#8a5a35', 2).line([(8, 14), (22, 18)], '#9c6540', 2); s.outline(); add('fire', s)
for i, dx in enumerate((0, 1, -1)):
    s = S(16, 18); s.poly([(2, 14), (7+dx, 1), (10, 7), (12-dx, 4), (14, 14), (8, 17)], '#fb694e').poly([(4, 14), (7+dx, 5), (12, 14), (8, 16)], '#ffb03a').poly([(6, 14), (8-dx, 9), (10, 14), (8, 16)], '#fff0a0'); add(f'flame{i}', s)

def lights(s, pts, cols=('#ff5f58', '#ffd54a', '#5fd38a', '#6bb8ff')):
    for i, (x, y) in enumerate(pts): s.rect(x, y, 2, 2, cols[i % 4])

def xtree(w, h, star=True):
    p = pine(w, h, True).im; s = S(p.width, p.height+8); s.paste(p, 0, 8)
    cx = p.width//2
    for y in range(14, h-2, 2):
        for x in range(2, p.width-2):
            pass
    pts = []
    for t in range(5):
        y = 18+t*(h-24)//5; r = 4+(w//2-8)*(t+1)//5
        for i in range(-r, r+1, 6):
            yy = y+int(3*math.cos(i/r*1.5))+rnd.randint(0, 2)
            if s.get(cx+i, yy)[3] == 255: pts.append((cx+i, yy))
    lights(s, pts)
    if star:
        st = S(11, 11); st.text(["....W....", "....W....", "...WWW...", "WWWWWWWWW", ".WWWWWWW.", "..WWWWW..", "..WW.WW..", ".WW...WW."], 1, 1, {'W': '#ffd54a'}).outline('#a0621a'); s.paste(st, cx-5, 0)
    return s
t = xtree(56, 78); g = S(t.w+20, t.h+4); g.paste(t, 10, 0)
def gift(col, rib, w, h): s = S(w+2, h+2); s.rect(1, 3, w, h-2, col).rect(1, 3, w, 2, rib).rect(w//2, 3, 2, h-2, rib).rect(w//2-2, 1, 2, 2, rib).rect(w//2+2, 1, 2, 2, rib); return s.outline()
add('gift0', gift('#fb694e', '#fff6e6', 12, 11)); add('gift1', gift('#0b6a65', '#efa432', 14, 10)); add('gift2', gift('#efa432', '#fb5f58', 10, 9))
g.paste(A['gift0'], 14, g.h-15).paste(A['gift1'], 48, g.h-14).paste(A['gift2'], 40, g.h-12); add('xtree', g)

# ---------------------------------------------------------------- buildings
def hq():
    W, H = 132, 112; s = S(W, H)
    # walls
    s.rect(8, 54, 116, 54, '#c98f5a')
    for y in range(54, 108, 6): s.rect(8, y, 116, 1, '#9c6540').rect(8, y+1, 116, 1, '#dda872')
    s.rect(8, 100, 116, 8, '#8b93a8')
    for x in range(8, 124, 10): s.rect(x, 100, 1, 8, '#666f86')
    s.rect(8, 100, 116, 1, '#b5bccd')
    s.rect(8, 54, 4, 46, '#8a5a35').rect(120, 54, 4, 46, '#8a5a35')
    # roof
    s.poly([(2, 56), (22, 14), (110, 14), (130, 56)], '#0b6a65')
    for y in range(18, 56, 6):
        s.line([(22-(y-14)*20//42, y), (110+(y-14)*20//42, y)], '#075651')
        for x in range(4+(y % 12), 130, 12):
            if s.get(x, y+3) == c('#0b6a65'): s.line([(x, y), (x, y+5)], '#075651')
    # snow on roof
    for x in range(20, 113):
        d = int(16+4*math.sin(x*.21)+3*math.sin(x*.07+2))
        for y in range(11, d+8):
            if 21-(y-14)*20/42 <= x <= 111+(y-14)*20/42: s.px(x, y, SN1 if y < d+4 else SN3)
    for x in range(2, 131):
        d = int(3+1.6*math.sin(x*.5)+1.2*math.sin(x*.17)); s.rect(x, 54, 1, d, SN1 if x % 7 else SN3)
    # chimney
    s.rect(94, 2, 14, 20, '#b5563f').rect(92, 1, 18, 4, SN1)
    for y in range(6, 22, 4): s.rect(94, y, 14, 1, '#8c3f2f')
    # gable sign
    s.rect(33, 28, 66, 22, '#fff6e6').rect(33, 47, 66, 3, '#e3c9a4')
    # door
    s.rect(56, 72, 20, 36, '#fb694e').rect(56, 72, 20, 2, '#ff9a80').rect(58, 76, 16, 13, '#ffe28a').rect(65, 76, 2, 13, K).rect(58, 82, 16, 1, K).rect(71, 93, 2, 3, BUTTER).rect(53, 70, 3, 38, '#fff6e6').rect(76, 70, 3, 38, '#fff6e6').rect(53, 68, 26, 3, '#fff6e6')
    # wreath
    s.el(61, 88, 10, 10, '#17806a').el(64, 91, 4, 4, '#fb694e').rect(64, 96, 4, 2, '#f0473f')
    for x0 in (18, 92):
        s.rect(x0-1, 70, 24, 20, '#fff6e6').rect(x0+1, 72, 20, 16, '#ffe08a').rect(x0+1, 72, 20, 4, '#fff3bf').rect(x0+10, 72, 2, 16, '#fff6e6').rect(x0+1, 79, 20, 2, '#fff6e6').rect(x0-2, 90, 26, 4, '#8a5a35').rect(x0-1, 88, 24, 3, SN1)
    s.outline()
    s.rect(33, 28, 66, 22, None, K)
    # tiny lettering
    F = {'S': ["111", "1..", "111", "..1", "111"], 'H': ["1.1", "1.1", "111", "1.1", "1.1"], 'R': ["11.", "1.1", "11.", "1.1", "1.1"], 'I': ["1", "1", "1", "1", "1"], 'M': ["1...1", "11.11", "1.1.1", "1...1", "1...1"], 'P': ["111", "1.1", "111", "1..", "1.."], 'W': ["1...1", "1...1", "1.1.1", "11.11", "1...1"], 'O': ["111", "1.1", "1.1", "1.1", "111"], 'K': ["1.1", "1.1", "11.", "1.1", "1.1"]}
    x = 50
    for i, ch in enumerate('SHRIMPWORKS'):
        s.text(F[ch], x, 37, {'1': K if i < 6 else '#0b6a65'}); x += len(F[ch][0])+1
    s.paste(shrimp(), 35, 32)
    lights(s, [(x, 58+int(2*math.sin(x*.4))) for x in range(8, 126, 9)])
    return drop(s, 120, 7)
add('hq', hq())
def castle(done):
    W, H = 76, 92; s = S(W, H)
    def tower(x, y, w, h, flag):
        s.rect(x, y, w, h, '#d9a263').rect(x, y, 3, h, '#eebd80').rect(x+w-4, y, 4, h, '#c08a50')
        for i in range(x, x+w-2, 6): s.rect(i, y-4, 4, 4, '#d9a263').rect(i, y-5, 4, 2, SN1)
        s.rect(x+w//2-2, y, 3, h, '#2f8d85')
        s.el(x+w//2-4, y+7, 8, 8, '#5a321f').rect(x+w//2-4, y+11, 8, 6, '#5a321f')
        if flag: s.rect(x+w//2-1, y-20, 2, 16, '#8a5a35').poly([(x+w//2+1, y-20), (x+w//2+11, y-16), (x+w//2+1, y-12)], CORAL)
    if done:
        tower(4, 42, 18, 46, True); tower(54, 42, 18, 46, True); tower(26, 24, 24, 50, True)
        s.rect(18, 58, 40, 30, '#d9a263').rect(18, 58, 40, 3, SN1).rect(18, 84, 40, 4, '#c08a50')
        s.el(28, 64, 20, 22, '#5a321f').rect(28, 75, 20, 13, '#5a321f').rect(30, 82, 16, 6, '#fb694e')
        s.outline(); s.paste(shrimp(), 32, 50)
    else:
        for x, y in ((6, 74), (56, 74)): s.rect(x, y-20, 3, 34, '#8a5a35')
        s.rect(8, 58, 52, 18, '#fff6e6').rect(8, 72, 52, 4, '#e3c9a4').rect(8, 56, 52, 3, SN1); s.outline()
        s.rect(14, 64, 6, 5, '#d9a263', K).line([(24, 66), (32, 66)], '#4aa655', 2).poly([(30, 63), (34, 66), (30, 70)], '#4aa655')
        s.rect(38, 63, 14, 8, '#d9a263', K).rect(40, 59, 3, 5, '#d9a263', K).rect(47, 59, 3, 5, '#d9a263', K)
    return drop(s, 70, 6)
add('castle', castle(1)); add('castle0', castle(0))
s = S(18, 26); s.rect(8, 12, 3, 13, '#8a5a35').rect(2, 4, 14, 9, '#fb694e').rect(2, 4, 14, 3, '#ff9a80').rect(4, 8, 6, 2, K).rect(2, 2, 14, 3, SN1).rect(15, 5, 2, 5, BUTTER); add('mail', drop(s.outline(), 12, 4))
s = S(20, 20); s.rect(8, 11, 4, 8, '#8a5a35').rect(2, 3, 16, 9, '#c98f5a').rect(4, 6, 11, 1, '#7a4a2c').rect(4, 9, 8, 1, '#7a4a2c').rect(2, 2, 16, 2, SN1); add('sign', drop(s.outline(), 12, 4))
s = S(18, 18); s.rect(3, 4, 3, 13, '#9c6540').rect(12, 4, 3, 13, '#9c6540').rect(0, 7, 18, 3, '#b98045').rect(0, 12, 18, 2, '#b98045').rect(3, 3, 3, 2, SN1).rect(12, 3, 3, 2, SN1).rect(6, 6, 6, 1, SN1); add('fence', s.outline())
# capybara, unbothered
s = S(26, 18); s.el(2, 3, 14, 11, '#a8744a').el(9, 5, 16, 12, '#a8744a').rect(1, 7, 6, 6, '#8a5a35').rect(11, 2, 3, 3, '#7a4a2c').rect(7, 7, 3, 1, K).px(2, 8, K).rect(1, 11, 5, 1, '#5a321f').rect(3, 14, 22, 3, '#7fd0d6').rect(5, 13, 18, 1, '#c8f0f0').outline().rect(7, 0, 5, 3, '#ffa43a').px(9, 0, '#3f9b4f'); add('capy', s)

# ---------------------------------------------------------------- HQ furniture
def plaid(s, x, y, w, h):
    for j in range(y, y+h):
        for i in range(x, x+w):
            if s.get(i, j) == c('#f5c33b'):
                a = (i % 8) < 3; b = (j % 8) < 3; s.px(i, j, '#d99a20' if a and b else '#f8d97a' if a != b else '#fff0bd')
s = S(48, 52); s.el(18, 1, 12, 10, '#8a4a22').el(20, 3, 8, 8, '#f5c33b').el(6, 5, 36, 30, '#f5c33b').rect(6, 18, 36, 26, '#f5c33b').el(1, 22, 14, 14, '#f5c33b').rect(1, 29, 13, 18, '#f5c33b').el(33, 22, 14, 14, '#f5c33b').rect(34, 29, 13, 18, '#f5c33b')
plaid(s, 0, 0, 48, 52); s.outline(); s.rect(13, 34, 22, 8, '#fff0bd').rect(13, 42, 22, 5, '#d99a20'); s.rect(13, 33, 22, 1, K).rect(13, 42, 22, 1, '#a86f16').rect(14, 28, 1, 19, K).rect(33, 28, 1, 19, K); add('throne', s)
s = S(76, 34); s.rect(1, 6, 74, 8, '#a4532c').rect(1, 6, 74, 2, '#c97243').rect(4, 14, 68, 16, '#7c3a1f').rect(9, 17, 58, 9, '#8f4726', '#e0a83c').rect(3, 28, 6, 5, '#7c3a1f').rect(67, 28, 6, 5, '#7c3a1f').outline()
s.rect(30, 6, 14, 5, '#fffaf0', '#d8c7aa').line([(33, 8), (40, 8)], CORAL).rect(52, 1, 4, 9, '#e0a83c').el(47, 0, 14, 5, '#1f8a55'); s.rect(12, 6, 7, 3, '#e0a83c'); add('desk', s)
s = S(44, 28); s.rect(1, 12, 42, 5, '#b98045').rect(4, 17, 4, 10, '#8a5a35').rect(36, 17, 4, 10, '#8a5a35').rect(11, 1, 20, 12, '#0b5552').rect(13, 3, 16, 8, '#0a2f33').outline().text(["G...", ".G..", "G.GG"], 16, 5, {'G': '#8df0a8'}).rect(9, 13, 24, 2, '#dfe7ef'); add('laptop', s)
s = S(52, 60); s.rect(2, 8, 48, 50, '#b5563f')
for y in range(8, 58, 6):
    s.rect(2, y, 48, 1, '#8c3f2f')
    for x in range(2+(y//6 % 2)*5, 50, 10): s.rect(x, y, 1, 6, '#8c3f2f')
s.rect(0, 4, 52, 6, '#8a5a35').rect(0, 4, 52, 2, '#b98045').rect(12, 28, 28, 30, '#2a1712').rect(14, 53, 24, 4, '#8a5a35').outline()
for x, col in ((8, '#f0473f'), (22, '#0b6a65'), (36, '#efa432')): s.rect(x, 11, 5, 9, col).rect(x, 11, 5, 2, '#ffffff').rect(x+3, 18, 5, 4, col)
add('hearth', s)
add('xtreeS', xtree(30, 44))
s = S(26, 30); s.rect(3, 6, 20, 22, '#9c6540').rect(3, 6, 4, 22, '#b98045').rect(3, 11, 20, 2, '#efa432').rect(3, 22, 20, 2, '#efa432').el(3, 2, 20, 8, '#5a321f').outline(); add('barrel0', s)
s2 = S(26, 30); s2.paste(s, 0, 0)
for x, y in ((3, 0), (11, 1), (7, 3)): s2.paste(shrimp(), x, y)
add('barrel', s2)
s = S(30, 40); s.line([(6, 38), (13, 4)], '#8a5a35', 2).line([(24, 38), (17, 4)], '#8a5a35', 2).rect(2, 6, 26, 22, '#fffaf0', K).rect(2, 6, 26, 3, '#e0a83c', K).line([(6, 22), (12, 18), (17, 20), (23, 12)], '#4aa655', 1).paste(shrimp(), 5, 10); add('easel', s)
s = S(36, 44); s.rect(1, 1, 34, 42, '#8a5a35').rect(4, 4, 28, 11, '#5a321f').rect(4, 17, 28, 11, '#5a321f').rect(4, 30, 28, 10, '#5a321f')
for sh in range(3):
    x = 5
    while x < 28:
        w = rnd.choice((2, 3, 3, 4)); h = rnd.randint(7, 10); s.rect(x, 4+sh*13+11-h-(1 if sh == 2 else 0), w, h, rnd.choice(('#fb694e', '#0b6a65', '#efa432', '#7d6bb0', '#e9d3b0'))); x += w+(rnd.random() < .2)
add('shelf', s.outline())
s = S(26, 14); s.el(1, 2, 24, 11, '#7d8fd0').el(5, 3, 16, 7, '#c9d2f5'); add('cushion', s.outline())

# ---------------------------------------------------------------- hats (drawn over the head)
def hat(n, w, h, rowsz, pal): add('hat_'+n, S(w, h).text(rowsz, 0, 0, {'K': K, **pal}))
hat('santa', 16, 10, ["......KKKK......", "....KKRRRRKK....", "...KRRRRRRRKKK..", "..KRRRRRRRRRKWWK", "..KRRRRRRRRRKWWK", ".KKKKKKKKKKKKKK.", "KWWWWWWWWWWWWK..", "KWWWWWWWWWWWWK..", ".KKKKKKKKKKKK..."], {'R': '#f0473f', 'W': '#ffffff'})
A['hat_shrimp'] = shrimp().im
hat('crown', 12, 8, ["K....KK....K", "YK..KYYK..KY", "YYKKYYYYKKYY", "YYYYYRRYYYYY", "YYYYYRRYYYYY", "OOOOOOOOOOOO", "KKKKKKKKKKKK"], {'Y': '#ffd54a', 'O': '#d99a20', 'R': '#4fc06a'})
hat('top', 14, 11, ["...KKKKKKKK...", "...KBBBBBBK...", "...KBHBBBBK...", "...KBHBBBBK...", "...KBHBBBBK...", "...KRRRRRRK...", "...KRRRRRRK...", "KKKKBBBBBBKKKK", "KBBBBBBBBBBBBK", ".KKKKKKKKKKKK."], {'B': '#33303f', 'H': '#575366', 'R': '#fb694e'})
hat('antlers', 18, 11, ["K.K............K.K", "KBKK..........KKBK", "KBBK.K......K.KBBK", ".KBKKBK....KBKKBK.", ".KBBBBK....KBBBBK.", "..KKBBK....KBBKK..", "...KBK......KBK...", "...KBK......KBK...", "..KRRRKKKKKKRRRK..", "..KKKKKKKKKKKKKK.."], {'B': '#a8744a', 'R': '#f0473f'})
hat('bow', 14, 9, [".KKK......KKK.", "KPPPKKKKKKPPPK", "KPPPPKQQKPPPPK", "KPPPPKQQKPPPPK", "KPPPKKKKKKPPPK", ".KKK......KKK."], {'P': '#ff8fb8', 'Q': '#e0588f'})
hat('halo', 14, 5, ["..YYYYYYYYYY..", "YYY........YYY", "YY..........YY", "YYY........YYY", "..YYYYYYYYYY.."], {'Y': '#ffe98a'})
hat('elf', 16, 11, [".........KK.....", "........KYYK....", ".......KGYYK....", "......KGGKK.....", ".....KGGGK......", "....KGGGGGK.....", "...KGGGGGGGK....", "..KGGGGGGGGGK...", ".KRWRWRWRWRWRK..", ".KKKKKKKKKKKKK.."], {'G': '#2f9e5b', 'Y': '#ffd54a', 'R': '#f0473f', 'W': '#ffffff'})
hat('box', 18, 11, ["KKK............KKK", "KBBKK........KKBBK", ".KBBBKKKKKKKKBBBK.", "..KKBBBBTTBBBBKK..", "..KBBBBBTTBBBBBK..", "..KBBBBBTTBBBBBK..", "..KDDDDDTTDDDDDK..", "..KKKKKKKKKKKKKK.."], {'B': '#d9a263', 'D': '#c08a50', 'T': '#2f8d85'})

for n in COATS:
    for k, im in frames(n).items(): A[f'{n}_{k}'] = im

# ---------------------------------------------------------------- THE VALLEY
TW, TH = 60, 46
def vnoise(seed, cell):
    r = random.Random(seed); g = {}
    def at(x, y):
        if (x, y) not in g: g[x, y] = random.Random((x*73856093) ^ (y*19349663) ^ seed).random()
        return g[x, y]
    def f(x, y):
        X, Y = x/cell, y/cell; i, j = math.floor(X), math.floor(Y); u, v = X-i, Y-j; u = u*u*(3-2*u); v = v*v*(3-2*v)
        return (at(i, j)*(1-u)+at(i+1, j)*u)*(1-v)+(at(i, j+1)*(1-u)+at(i+1, j+1)*u)*v
    return f
n1, n2, n3 = vnoise(1, 22), vnoise(2, 7), vnoise(3, 11)
PATHS = [[(30, 12), (30, 23)], [(30, 16.5), (20, 17), (13, 21)], [(30, 22), (29, 30), (28, 38)], [(30, 22), (37, 26), (41, 29)], [(30, 16.5), (40, 15.5), (47, 11), (50, 8)], [(20, 17), (14, 13), (10.5, 11.5)], [(24, 15), (27, 15.5)]]
POND = (47, 30.5, 7.6, 5.4); SPRING = (8.5, 8.6, 2.9, 2.2)
def seg(px, py, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx-ax, by-ay; t = max(0, min(1, ((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy))); return math.hypot(px-ax-t*dx, py-ay-t*dy)
def pathd(x, y): return min(min(seg(x, y, p[i], p[i+1]) for i in range(len(p)-1)) for p in PATHS)
def ell(e, x, y): return math.hypot((x-e[0])/e[2], (y-e[1])/e[3])
def plaza(x, y): return math.hypot((x-31.5)/6.2, (y-15.6)/3.1)
g = Image.new('RGB', (TW*16, TH*16)); P = g.load()
bay = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
hexc = lambda h: c(h)[:3]
SNOW = [hexc(h) for h in ('#ffffff', '#f3f8fd', '#e6f0fa', '#d8e6f4')]
DIRT = [hexc(h) for h in ('#dfcdb4', '#d2bc9f', '#c3a888')]; ICE = [hexc(h) for h in ('#d6f3fa', '#b6e4f2', '#96d1e8', '#7bbddc')]; WARM = [hexc(h) for h in ('#a8ece6', '#7ed8d5', '#55bfc2')]
for y in range(TH*16):
    for x in range(TW*16):
        tx, ty = x/16, y/16; d = (bay[y % 4][x % 4]/16-.5)*.16; w = (n2(x, y)-.5)
        v = n1(x, y)+w*.25+d; col = SNOW[0 if v < .34 else 1 if v < .55 else 2 if v < .78 else 3]
        pd = min(pathd(tx, ty)-.78, (plaza(tx, ty)-1)*3.2)+w*.36
        if pd < 0: col = DIRT[0 if n3(x, y)+d < .42 else 1 if pd < -.16 else 2]
        elif pd < .1: col = hexc('#b9cbe2')
        e = ell(POND, tx, ty)+w*.07
        if e < 1:
            ic = n1(x+y*2, y*3)+w*.3+d+(e*.25); col = ICE[0 if ic < .34 else 1 if ic < .72 else 2]
            if (x+y*2) % 97 < 2 and n2(x, y) > .55: col = (255, 255, 255)
            if e > .955: col = hexc('#5c9fc6')
            elif e > .92: col = ICE[3]
        elif e < 1.03: col = SNOW[0]
        elif e < 1.065: col = hexc('#b9cbe2')
        e = ell(SPRING, tx, ty)+w*.12
        if e < 1: col = WARM[0 if n3(x, y*2)+d < .4 else 1 if e < .8 else 2]
        elif e < 1.2: col = hexc('#8b93a8') if (int(math.atan2(ty-SPRING[1], tx-SPRING[0])*7) + int(e*14)) % 3 else hexc('#a7afc2')
        elif e < 1.24: col = hexc('#6a7288')
        P[x, y] = col
# sparkles, tufts
for _ in range(420):
    x, y = rnd.randrange(TW*16-4), rnd.randrange(TH*16-4)
    if P[x, y] in SNOW[1:]: P[x, y] = (255, 255, 255); P[x+1, y] = (255, 255, 255)
for _ in range(170):
    x, y = rnd.randrange(8, TW*16-8), rnd.randrange(8, TH*16-8)
    if all(P[x+i, y+j] in SNOW for i in (-3, 0, 3) for j in (-3, 0, 2)):
        for i, h in ((-2, 2), (0, 4), (2, 3)):
            for j in range(h): P[x+i+(1 if j > 1 and i > 0 else 0), y-j] = hexc('#8fae8f' if j < h-1 else '#b9cfae')
solid = [[0]*TW for _ in range(TH)]; kind = [[0]*TW for _ in range(TH)]; props = []
for y in range(TH):
    for x in range(TW):
        if ell(POND, x+.5, y+.5) < .96: kind[y][x] = 2            # ice
        if ell(SPRING, x+.5, y+.5) < 1.12: solid[y][x] = 1; kind[y][x] = 3
        if min(pathd(x+.5, y+.5)-.8, (plaza(x+.5, y+.5)-1)*3) < 0: kind[y][x] = 1
def block(x, y, w, h):
    for j in range(y, y+h):
        for i in range(x, x+w): solid[j][i] = 1
def prop(n, tx, ty, b=None, **k):
    props.append(dict(f=n, x=round(tx*16), y=round(ty*16), **k))
    if b: block(*b)
prop('hq', 30, 12, (26, 8, 8, 4)); prop('xtree', 37, 17.6, (36, 16, 3, 1)); prop('home', 24, 15, (23, 14, 2, 1), id='home')
prop('mail', 27.5, 13.9, (27, 13, 1, 1), id='mail'); prop('castle0', 34.5, 26.6, (33, 25, 4, 1), id='castle')
prop('capy', 8.6, 9.2, id='capy')
SIGNS = [('farm', 16, 20), ('boxes', 26, 31), ('pond', 39, 27), ('woods', 45, 14), ('spring', 12, 13)]
for i, x, y in SIGNS: prop('sign', x+.5, y+.95, (x, y, 1, 1), id='sign_'+i)
for x in list(range(6, 15)): prop('fence', x+.5, 19, (x, 18, 1, 1))
for x in range(6, 20): prop('fence', x+.5, 31, (x, 30, 1, 1))
HOLES = [(44, 30), (49, 32)]
for x, y in HOLES: solid[y][x] = 1
KEYS = [('E', 28, 7), ('N', 55, 5), ('T', 54, 35), ('E', 5, 40), ('R', 4, 13)]
zones = [(24, 5, 12, 16), (33, 13, 9, 9), (6, 17, 15, 15), (22, 22, 17, 19), (35, 23, 21, 15), (4, 4, 11, 11)]
TRAILS = [[(28, 38), (16, 41), (5, 40)], [(50, 8), (55, 5)], [(47, 30), (54, 35)], [(10, 12), (4, 13)], [(30, 12), (24, 9), (28, 7)]]  # unmarked gaps in the trees
traild = lambda x, y: min(min(seg(x, y, t[i], t[i+1]) for i in range(len(t)-1)) for t in TRAILS)
keep = lambda x, y: (kind[y][x] != 0 or solid[y][x] or any(a <= x < a+w and b <= y < b+h for a, b, w, h in zones) or any(abs(x-k[1]) <= 1 and abs(y-k[2]) <= 1 for k in KEYS) or traild(x+.5, y+.5) < 1.3 or pathd(x+.5, y+.5) < 2.1 or min(pathd(x+.5, y+1.5), pathd(x+.5, y+2.5)) < 1.2)
nf = vnoise(9, 5)
tre = []; cells = [(x, y) for y in range(TH) for x in range(TW)]; rnd.shuffle(cells); taken = set()
for y in range(TH):
    for x in range(TW):
        if min(x, y, TW-1-x, TH-1-y) < 2: solid[y][x] = 1
for x, y in cells:
    edge = min(x, y, TW-1-x, TH-1-y)
    if (solid[y][x] and edge >= 2) or (keep(x, y) and edge >= 2): continue
    n = nf(x, y); near = 1 if edge < 3 or n > .72 else 2 if n > .5 else 4 if n > .3 else 9
    if near == 9 or any((x+i, y+j) in taken for i in range(-near, near+1) for j in range(-(near > 1)*(near-1), (near > 1)*(near-1)+1)): continue
    taken.add((x, y)); tre.append((x, y))
tre.sort(key=lambda t: (t[1], t[0]))
for x, y in tre:
    prop(rnd.choice(('pine0', 'pine0', 'pine1', 'pine2')), x+.5+rnd.uniform(-.2, .2), y+1+rnd.uniform(-.2, .1), (x, y, 1, 1), t=1)
for n, x, y in (('bush', 22, 12), ('bush2', 21, 13), ('bush', 35, 12), ('rock', 40, 24), ('rock', 54, 27), ('log', 20, 34), ('bush', 24, 40), ('rock', 5, 14), ('bush2', 41, 11), ('bush', 34, 37), ('rock', 37, 37), ('bush', 4, 22), ('bush', 21, 22), ('log', 52, 17), ('bush2', 25, 23), ('rock', 13, 6), ('bush', 14, 9)):
    if not solid[y][x]: prop(n, x+.5, y+.95, (x, y, 1, 1), id=n if n.startswith('bush') else None)
for x, y in ((39, 33), (40.4, 34), (54, 31), (53.5, 29), (44, 36), (50, 36)): prop('reed', x, y+.6)
# reachability
seen = {(30, 13)}; q = [(30, 13)]
while q:
    x, y = q.pop()
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x+a, y+b)
        if n not in seen and not solid[n[1]][n[0]]: seen.add(n); q.append(n)
for k in KEYS: assert (k[1], k[2]) in seen, k
for y in range(TH):
    for x in range(TW):
        if not solid[y][x] and (x, y) not in seen: solid[y][x] = 1

# ---------------------------------------------------------------- HQ interior
RW, RH = 18, 12
r = S(RW*16, RH*16)
r.rect(0, 0, RW*16, 48, '#e8c795')
for x in range(0, RW*16, 8): r.rect(x, 0, 1, 40, '#d6b07a')
r.rect(0, 0, RW*16, 6, '#0b6a65').rect(0, 6, RW*16, 1, K).rect(0, 38, RW*16, 8, '#0b6a65').rect(0, 38, RW*16, 1, '#2f8d85').rect(0, 46, RW*16, 2, K)
for y in range(48, RH*16, 8):
    r.rect(0, y, RW*16, 8, '#bd8250' if y//8 % 2 else '#c58a57').rect(0, y+7, RW*16, 1, '#9f6a3f')
    for x in range((y//8 % 3)*18, RW*16, 54): r.rect(x, y, 1, 7, '#9f6a3f')
r.el(80, 104, 128, 66, '#fb694e', K).el(86, 108, 116, 58, '#ffead2').el(92, 112, 104, 50, '#0b6a65').el(97, 115, 94, 44, '#12817a')
sh = shrimp('#ff9c80', '#ffe3c8').im.resize((36, 36), 0); r.im.alpha_composite(sh, (126, 119))
for x0 in (198,):
    r.rect(x0, 10, 30, 24, '#fff6e6', K).rect(x0+3, 13, 24, 18, '#33517e').rect(x0+3, 27, 24, 4, SN2).rect(x0+14, 13, 2, 18, '#fff6e6').rect(x0+3, 21, 24, 1, '#fff6e6')
lights(r, [(x, 8+int(3*abs(math.sin(x*.11)))) for x in range(4, RW*16-4, 11)])
r.rect(128, RH*16-10, 32, 10, '#0b6a65', K).rect(132, RH*16-7, 24, 1, '#ffead2')
rsolid = [[1 if y < 3 else 0 for x in range(RW)] for y in range(RH)]
rprops = []
def rp(n, x, y, b=None, **k):
    rprops.append(dict(f=n, x=round(x*16), y=round(y*16), **k))
    if b:
        for j in range(b[1], b[1]+b[3]):
            for i in range(b[0], b[0]+b[2]): rsolid[j][i] = 1
rp('throne', 9, 4.7, (8, 3, 2, 2), id='throne'); rp('desk', 9, 6.1, (7, 5, 4, 1), id='desk'); rp('hearth', 2.1, 3.3, (1, 3, 2, 1), id='hearth')
rp('laptop', 14.5, 4.6, (13, 3, 3, 1), id='laptop'); rp('shelf', 5.4, 3.3, (4, 3, 2, 1), id='shelf'); rp('barrel', 16.6, 7, (16, 6, 1, 1), id='barrel')
rp('xtreeS', 1.7, 10.6, (1, 10, 1, 1), id='rtree'); rp('easel', 12.2, 7.1, (12, 6, 1, 1), id='easel'); rp('cushion', 3.6, 6.8, id='cushion'); rp('cushion', 15.8, 10.5)

# ---------------------------------------------------------------- hand-made art (art/ folder) replaces the generated kind
import sys, swap, market, cellar
room = r.im.convert('RGB')
if '--reference' in sys.argv: swap.reference(A, g, room)
swap.sprites(A); swap.poses(A); market.run(A, S); cellar.run(A, S, ROOT); swap.pictures(); g = swap.backdrop('ground', g); room = swap.backdrop('room', room); swap.cards()

# ---------------------------------------------------------------- pack
items = sorted(A.items(), key=lambda t: (-t[1].height, -t[1].width)); W = 512; x = y = rowh = 0; pos = {}
for n, im in items:
    if x+im.width+2 > W: x = 0; y += rowh; rowh = 0
    pos[n] = (x+1, y+1); x += im.width+2; rowh = max(rowh, im.height+2)
at = Image.new('RGBA', (W, y+rowh), (0, 0, 0, 0))
for n, im in items: at.paste(im, pos[n])
at.save(f'{ROOT}/atlas.png', optimize=True); g.save(f'{ROOT}/ground.png', optimize=True); room.save(f'{ROOT}/room.png', optimize=True); swap.fit(f'{swap.ART}/new/ground-spring.png', g.size).convert('RGB').save(f'{ROOT}/ground-spring.png', optimize=True); swap.hall().save(f'{ROOT}/castle.png', optimize=True)
fr = {n: dict(frame=dict(x=pos[n][0], y=pos[n][1], w=im.width, h=im.height), rotated=False, trimmed=False, spriteSourceSize=dict(x=0, y=0, w=im.width, h=im.height), sourceSize=dict(w=im.width, h=im.height)) for n, im in A.items()}
rowstr = lambda m: [''.join(map(str, r)) for r in m]
json.dump(dict(atlas=dict(frames=fr, meta=dict(image='atlas.png', size=dict(w=at.width, h=at.height), scale='1')), map=dict(w=TW, h=TH, solid=rowstr(solid), kind=rowstr(kind), props=[{k: v for k, v in p.items() if v is not None} for p in props], holes=HOLES, deck=swap.DECK, keys=KEYS, room=dict(w=RW, h=RH, solid=rowstr(rsolid), props=rprops), cellar=cellar.ROOMS)), open(f'{ROOT}/world.json', 'w'), separators=(',', ':'))
print('atlas', at.size, 'frames', len(A), 'props', len(props))

import snaps  # restage the scrapbook snapshots with whatever art is in now
