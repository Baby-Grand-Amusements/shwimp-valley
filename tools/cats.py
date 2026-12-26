"""Hand-typed pixel cats. One set of templates, many coats."""
from PIL import Image

HEAD_D = """
..KK........KK..
.KBBK......KBBK.
.KPPBKKKKKKBPPK.
.KPPBDBDDBDBPPK.
KBBBBDBDDBDBBBBK
KBBEEEDBBDEEEBBK
KDBEKEBBBBEKEBDK
KBBEKEBBBBEKEBBK
KDBEEECNNCEEEBDK
KBBBCCCCCCCCBBBK
.KBCCCCMMCCCCBK.
..KKCCCCCCCCKK..
"""
HEAD_U = """
..KK........KK..
.KBBK......KBBK.
.KBBBKKKKKKBBBK.
.KBBBDBDDBDBBBK.
KBBBBDBDDBDBBBBK
KBBBBDBDDBDBBBBK
KDBBBBBDDBBBBBDK
KBBBBBBDDBBBBBBK
KDDBBBBDDBBBBDDK
KBBBBBBBBBBBBBBK
.KBBBBBDDBBBBBK.
..KKKKKKKKKKKK..
"""
BODY_D = ["""
..KBBCCCCCCBBK..
..KBBBCCCCBBBK..
..KBBKCCCCKBBK..
..KWWKKKKKKWWK..
...KK......KK...
""", """
..KBBCCCCCCBBK..
..KBBBCCCCBBBK..
..KWWKCCCCKBBK..
...KK.KKKKKWWK..
...........KK...
""", """
..KBBCCCCCCBBK..
..KBBBCCCCBBBK..
..KBBKCCCCKWWK..
..KWWKKKKK.KK...
...KK...........
"""]
BODY_U = ["""
..KBBBDDDDBBBK..
..KBBBBBBBBBBK..
..KBBBDDDDBBBK..
..KWWKKKKKKWWK..
...KK......KK...
""", """
..KBBBDDDDBBBK..
..KBBBBBBBBBBK..
..KWWBDDDDBBBK..
...KKKKKKKKWWK..
...........KK...
""", """
..KBBBDDDDBBBK..
..KBBBBBBBBBBK..
..KBBBDDDDBWWK..
..KWWKKKKKKKK...
...KK...........
"""]
SIT = """
..KBBCCCCCCBBK..
..KBBCCCCCCBBK..
.KBBBCCCCCCBBBK.
.KBBKWWKKWWKBBK.
..KKKKKKKKKKKK..
"""
TAIL_D = """
.KKK..
KDDDK.
KDKKDK
.K.KBK
..KBBK
..KDK.
.KDDK.
KBBK..
"""
TAIL_U = """
.KK.
KDDK
KDDK
KBBK
KBBK
KDDK
KBBK
KDDK
"""
HEAD_S = """
...K.....KK..
..KBK...KPPK.
..KBBKKKKPPBK
.KBBDBDBDBPBK
.KBBDBDBDBBBK
KBEEBBBBBBDDK
KBKEBBBBBBBBK
NCKEBBBBBDDDK
KCCCCBBBBBBBK
KMCCCCBBBBBK.
.KCCCCCBBKK..
..KKKKKKK....
"""
SIDE = ["""
.........KKKKKKKKKK....
.......KKBDBBDBBDBBK...
......KBBBDBBDBBDBBBK..
......KBBBDBBDBBDBBBK..
......KBBBBBBBBBBBBBK..
......KBBKCCCCCCKBBBK..
......KBBKKKKKKKKKBBK..
......KWWK......KWWK...
.......KK........KK....
""", """
.........KKKKKKKKKK....
.......KKBDBBDBBDBBK...
......KBBBDBBDBBDBBBK..
......KBBBDBBDBBDBBBK..
......KBBBBBBBBBBBBBK..
.....KBBKCCCCCCCCKBBBK.
.....KBKKBBKKKKBBKKBBK.
....KWWK.KWWKKWWK..KWWK
.....KK...KK..KK....KK.
""", """
.........KKKKKKKKKK....
.......KKBDBBDBBDBBK...
......KBBBDBBDBBDBBBK..
......KBBBDBBDBBDBBBK..
......KBBBBBBBBBBBBBK..
......KBBBKCCCCKBBBBK..
.......KBBBKKKKKBBBK...
.......KWWWK..KWWWK....
........KKK....KKK.....
"""]
TAIL_S = """
.KKK.
KDDDK
KDDDK
.KBBK
.KBBK
.KDDK
KDDK.
KBBK.
KBBK.
"""
SLEEP = """
...K......K..............
..KPK....KPK...KKKKK.....
..KPBKKKKBPKKKKBDBBDKK...
.KBBDBDDBDBBKBDBBDBBDBK..
.KBBDBDDBDBBKBDBBDBBDBBK.
KDBBBBBBBBBBDKBDBBDBBDBK.
KBBKKBBBBKKBBKBDBBDBBDBBK
KDBBBKNNKBBBDKDBBDBBDBBDK
.KBBCCCCCCBBKDBBDBBDBBDBK
.KKKCCCCCCKKDDBBDDBBDDBBK
KDDBBDDBBDDBBDDBBDDBBDDK.
.KKKKKKKKKKKKKKKKKKKKKK..
"""

K = '#381c13'
COATS = {
    'shwimp':   dict(B='#b07a50', D='#5a321f', C='#ffe9cb', W='#c08a5e', E='#c9e265', P='#ff9c8f'),
    'catherine':dict(B='#8d8790', D='#4c4852', C='#fffaf0', W='#ffffff', E='#c9dc5c', P='#ff9c9c'),
    'biscuit':  dict(B='#f2a04a', D='#cf6f27', C='#fff0d0', W='#fff0d0', E='#7fce62', P='#ffb0a0'),
    'void':     dict(B='#37343f', D='#2a2731', C='#4a4654', W='#37343f', E='#ffd34a', P='#7d5a6c', K='#15121a'),
    'mochi':    dict(B='#fdf8f0', D='#ece2da', C='#ffffff', W='#ffffff', E='#67b9f0', P='#ffb8b8', K='#5b4650'),
    'pickles':  dict(B='#fdf6ea', D='#fdf6ea', C='#ffffff', W='#ffffff', E='#8fd06a', P='#ffb0a0'),
    'beans':    dict(B='#3b3a48', D='#3b3a48', C='#ffffff', W='#ffffff', E='#a5d85a', P='#e79a9a', K='#17151f'),
    'waffles':  dict(B='#f4e3c6', D='#e6cfa9', C='#6e4a3c', W='#6e4a3c', E='#5cc0ff', P='#8a5f50'),
    'reginald': dict(B='#a9b4c6', D='#8e9ab0', C='#d9e1ec', W='#c3ccdb', E='#f2a83b', P='#f2b0b0', K='#2f3448'),
    'nugget':   dict(B='#ffd08a', D='#f2ae58', C='#fff6e0', W='#fff6e0', E='#6fc7a0', P='#ffb8a8'),
}
BASE = dict(N='#ff7f6b', M='#381c13', K=K)
FW, FH = 28, 24

def rows(t): return [r for r in t.strip('\n').split('\n')]

def rgba(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,)

def put(im, t, ox, oy, pal, name):
    for y, r in enumerate(rows(t)):
        for x, ch in enumerate(r):
            if ch in '. ': continue
            c = pal[ch]
            X, Y = ox + x, oy + y
            if name == 'pickles' and ch in 'BD':
                if (X * 7 + Y * 3) // 17 % 3 == 0: c = '#ef9440'
                elif (X * 5 - Y * 4) // 19 % 3 == 1: c = '#453740'
            if 0 <= X < FW and 0 <= Y < FH: im.putpixel((X, Y), rgba(c))

def new(): return Image.new('RGBA', (FW, FH), (0, 0, 0, 0))

def frames(name):
    pal = {**BASE, **COATS[name]}
    pal['M'] = pal['K']
    out = {}
    for i in range(3):
        bob = 1 if i else 0
        im = new()
        put(im, TAIL_D, 18, 11 - bob, pal, name)
        put(im, BODY_D[i], 6, 18, pal, name)
        put(im, HEAD_D, 6, 6 + bob, pal, name)
        out[f'd{i}'] = im
        im = new()
        put(im, BODY_U[i], 6, 18, pal, name)
        put(im, HEAD_U, 6, 6 + bob, pal, name)
        put(im, TAIL_U, 12 + (0, 1, -1)[i], 14, pal, name)
        out[f'u{i}'] = im
        im = new()
        put(im, TAIL_S, 21, 6 + bob, pal, name)
        put(im, SIDE[i], 3, 14, pal, name)
        put(im, HEAD_S, 1, 5 + bob, pal, name)
        out[f's{i}'] = im
    im = new(); put(im, TAIL_D, 19, 14, pal, name); put(im, SIT, 6, 18, pal, name); put(im, HEAD_D, 6, 6, pal, name); out['sit'] = im
    # blink / smug closed-eye sit
    im2 = im.copy()
    for x0 in (9, 16):
        for y in range(11, 15):
            for x in range(x0, x0 + 3): im2.putpixel((x, y), rgba(pal['B']))
        for (x, y) in [(x0 - 1, 13), (x0, 12), (x0 + 1, 12), (x0 + 2, 13)]: im2.putpixel((x, y), rgba(pal['K']))
    out['purr'] = im2
    im = new(); put(im, SLEEP, 1, 11, pal, name); out['z0'] = im
    im = new(); put(im, SLEEP, 1, 11, pal, name)
    # breathing: raise the back one pixel
    a = im.crop((13, 11, 28, 18)); im.paste(a, (13, 10)); out['z1'] = im
    if name == 'catherine':
        for k in ('sit',):
            im = out[k]
            for x in (8, 9, 10, 11, 12, 15, 16, 17, 18, 19): im.putpixel((x, 11), rgba(pal['K']))
    return out
