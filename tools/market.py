"""The night market: stall, travelers, prizes. Anything with the same name and size in art/new wins over what is drawn here."""
import os
from PIL import Image
import cats
from swap import ART, CARDS, fit, hard

K, W, CO, CO2, TE, TE2, BU, WD, WD2, WD3 = '#381c13', '#fff6e6', '#fb694e', '#d84d35', '#0b6a65', '#2f8d85', '#efa432', '#c98f5a', '#8a5a35', '#5a321f'

def stall(S):
    b = S(60, 58); b.rect(8, 16, 44, 26, '#33243f').rect(8, 16, 44, 5, '#241a30')
    for x in range(12, 50, 9): b.px(x, 24, '#ffe37a').px(x+4, 28, '#8a6fb0')
    f = S(60, 58)
    for x in (5, 52): f.rect(x, 14, 3, 42, WD2).rect(x, 14, 1, 42, WD)
    f.rect(3, 40, 54, 14, WD).rect(3, 40, 54, 3, '#e0b07c')
    for y in (46, 50): f.rect(3, y, 54, 1, WD2)
    f.poly([(20, 41), (39, 41), (39, 50), (29, 54), (20, 50)], TE).poly([(23, 41), (36, 41), (36, 48), (29, 51), (23, 48)], TE2)
    for x in (4, 47): f.el(x, 47, 10, 10, WD3).el(x+2, 49, 6, 6, WD).rect(x+4, 51, 2, 2, K)
    for i in range(10):  # striped awning with a scalloped edge
        x = 2+i*56//10; w = 2+(i+1)*56//10-x; col, dk = (CO, CO2) if i % 2 else (W, '#e3cfae'); f.rect(x, 3, w, 11, col).rect(x, 11, w, 3, dk).el(x, 11, w, 6, col)
    f.rect(2, 2, 56, 2, WD2); f.outline()
    for x in (11, 45): f.rect(x+1, 17, 1, 3, K).rect(x-1, 20, 5, 7, K).rect(x, 21, 3, 5, '#ffe37a').px(x+1, 23, '#fff6e6')
    return b, f

def lucky():
    cats.COATS['lucky'] = dict(B='#9a9dab', D='#6d7080', C='#eeeaf0', W='#4a4c5b', E='#ffd34a', P='#4a4c5b'); fr = cats.frames('lucky'); del cats.COATS['lucky']; out = []
    for k in ('sit', 'purr'):
        im = fr[k]; m = cats.rgba('#3a3c4a'); body = [cats.rgba(c) for c in ('#9a9dab', '#6d7080', '#eeeaf0')]
        for y, x0, x1 in ((11, 8, 13), (12, 7, 13), (13, 7, 12), (14, 7, 11)):  # the mask
            for x in list(range(x0, x1)) + [27-x for x in range(x0, x1)]:
                if im.getpixel((x, y)) in body: im.putpixel((x, y), m)
        for x0, xs in ((8, (9, 10)), (16, (17, 18))):  # smaller eyes than a cat's
            for y in range(10, 16):
                for x in range(8, 20):
                    if im.getpixel((x, y)) == cats.rgba('#ffd34a') and (y in (11, 14) or x in (9, 18)): im.putpixel((x, y), m)
        for x in range(9, 19): im.putpixel((x, 18), cats.rgba(CO))  # a scarf somebody lost
        for x, y in ((17, 19), (17, 20), (18, 19)): im.putpixel((x, y), cats.rgba(CO2))
        out.append(im)
    return out

def gerald(S):
    s = S(28, 24); G, G2, L = '#8b93ab', '#666d88', '#b4bbcc'
    s.poly([(20, 12), (27, 17), (26, 20), (18, 19)], G2).el(6, 9, 17, 13, G).el(7, 10, 9, 10, L).el(13, 11, 10, 8, G2).rect(15, 14, 7, 1, K).rect(16, 17, 6, 1, K)
    s.rect(8, 6, 7, 6, '#4fae7a').rect(8, 9, 7, 2, '#8a6fb0').rect(11, 8, 4, 1, '#3f8f86').el(6, 0, 10, 9, G).rect(8, 1, 4, 2, L)
    s.rect(9, 21, 2, 3, '#f2798a').rect(14, 21, 2, 3, '#f2798a').outline()
    s.rect(3, 4, 4, 2, '#55505e').rect(5, 3, 2, 1, W).rect(8, 3, 3, 3, '#ff9a3c').rect(9, 4, 1, 1, K); return s.im

def marge(S):
    s = S(28, 24); H, H2, SK, SK2 = '#7d6a3a', '#a08a4c', '#8fb070', '#6d9058'
    s.el(9, 3, 18, 20, H).rect(8, 17, 20, 7, None)
    for y in range(18, 24):
        for x in range(28): s.im.putpixel((x, y), (0, 0, 0, 0))
    for x, y, w, h in ((14, 5, 6, 5), (10, 10, 5, 5), (17, 11, 5, 5), (22, 8, 4, 5)): s.rect(x, y, w, h, H2).rect(x, y, w, 1, '#c4ad68')
    s.rect(9, 17, 18, 2, '#5d4d28').rect(11, 19, 5, 4, SK2).rect(21, 19, 5, 4, SK2).rect(7, 13, 5, 6, SK).el(1, 6, 11, 10, SK).rect(3, 7, 6, 1, '#a9c78a').outline()
    s.rect(2, 9, 4, 4, '#e8f6ff', K).rect(7, 9, 4, 4, '#e8f6ff', K).px(6, 10, K).px(4, 11, K).px(9, 11, K).rect(3, 14, 4, 1, SK2).rect(2, 7, 3, 1, W).rect(8, 7, 3, 1, W); return s.im

def goods(S, A):
    g = {}
    s = S(16, 26); s.poly([(8, 1), (13, 11), (3, 11)], CO).rect(8, 5, 2, 1, CO2).rect(5, 11, 7, 4, '#f3c9a0').poly([(4, 13), (12, 13), (10, 20), (6, 20)], W).rect(3, 15, 2, 6, TE2).rect(12, 15, 2, 6, TE2).rect(4, 19, 9, 3, TE).rect(4, 22, 3, 2, WD3).rect(10, 22, 3, 2, WD3).outline(); s.px(6, 12, K).px(10, 12, K).rect(7, 13, 3, 1, '#ff9d86'); g['gnome'] = s
    for i in range(2):
        s = S(16, 26); s.rect(7, 9, 2, 16, WD); P = [((8, 8), (8, 1), (13, 3)), ((8, 8), (15, 8), (13, 13)), ((8, 8), (8, 15), (3, 13)), ((8, 8), (1, 8), (3, 3))] if i == 0 else [((8, 8), (12, 1), (15, 5)), ((8, 8), (15, 11), (11, 15)), ((8, 8), (4, 15), (1, 11)), ((8, 8), (1, 5), (5, 1))]
        for p, col in zip(P, (CO, BU, TE2, W)): s.poly(list(p), col)
        s.outline().rect(7, 7, 2, 2, W); g[f'pinwheel{i}'] = s
    s = S(28, 32); s.poly([(9, 2), (25, 0), (26, 13), (15, 15)], BU).poly([(12, 4), (23, 3), (23, 11), (16, 12)], '#c47a1f').rect(13, 14, 3, 6, '#c47a1f').el(3, 17, 22, 7, '#2b2036').el(11, 19, 6, 3, CO).rect(3, 21, 22, 9, WD2).rect(3, 21, 22, 2, WD).rect(8, 25, 12, 1, WD3).rect(25, 25, 2, 1, BU).outline(); g['gramophone'] = s
    s = S(16, 30); s.poly([(8, 1), (15, 9), (1, 9)], TE).rect(3, 9, 10, 11, WD).rect(6, 4, 4, 4, WD3).rect(7, 5, 2, 2, BU).el(4, 10, 8, 8, W).rect(5, 20, 1, 6, WD3).rect(10, 20, 1, 4, WD3).rect(4, 25, 3, 3, WD2).rect(9, 23, 3, 3, WD2).outline(); s.rect(7, 12, 1, 3, K).rect(8, 14, 2, 1, K); g['cuckoo'] = s
    s = S(32, 28); s.rect(2, 2, 28, 18, '#8fd3ea').rect(2, 2, 28, 3, '#d6f3fb').rect(2, 16, 28, 4, '#e8c795').rect(24, 9, 2, 8, '#4fae7a').rect(26, 11, 2, 6, '#2f8d85').rect(5, 12, 2, 5, '#4fae7a').rect(1, 20, 30, 7, WD).rect(1, 20, 30, 2, '#e0b07c').outline(); s.im.alpha_composite(A['shrimp'], (10, 5)); s.rect(27, 4, 1, 6, W); g['tank'] = s
    s = S(16, 28); s.el(2, 1, 13, 13, '#ffe9a0').el(7, 0, 10, 11, (0, 0, 0, 0) and None or '#33243f'); im = s.im
    for y in range(14):
        for x in range(16):
            if im.getpixel((x, y))[:3] == (51, 36, 63): im.putpixel((x, y), (0, 0, 0, 0))
    s.rect(7, 13, 2, 11, '#7d86a6').rect(4, 23, 8, 3, '#5d6584').outline().px(5, 6, W).px(5, 7, W); g['moonlamp'] = s
    s = S(24, 36); s.rect(3, 2, 18, 32, CO).rect(3, 2, 18, 6, BU).rect(5, 10, 14, 11, '#1d2b1a').rect(6, 11, 12, 9, '#9bbc0f').rect(8, 15, 2, 3, '#306230').rect(13, 13, 3, 3, '#306230').rect(2, 23, 20, 4, '#5d6584').rect(6, 22, 1, 3, K).rect(5, 21, 3, 2, '#ffe37a').rect(13, 24, 2, 1, W).rect(16, 24, 2, 1, '#ff9d86').rect(6, 29, 12, 3, CO2).outline(); s.rect(7, 4, 10, 2, W).px(9, 4, CO).px(12, 5, CO).px(15, 4, CO); g['arcade'] = s
    s = S(12, 13); s.poly([(6, 1), (9, 10), (2, 10)], '#ff8a3c').rect(4, 5, 4, 2, W).rect(1, 10, 10, 2, '#e0661f').outline(); g['hat_cone'] = s
    s = S(16, 9); s.el(1, 2, 14, 6, WD2).rect(4, 3, 8, 2, WD3).el(4, 0, 4, 4, '#cfe6f2').el(8, 0, 4, 4, W).line([(1, 6), (7, 4), (14, 6)], WD).line([(2, 4), (9, 7)], WD).outline(); g['hat_nest'] = s
    s = S(16, 9); s.el(1, 4, 14, 4, '#4fae7a').rect(3, 5, 5, 1, '#8fdc9a').poly([(8, 5), (5, 1), (8, 2), (11, 1)], '#ffb8d0').rect(7, 3, 2, 2, BU).outline(); g['hat_lily'] = s
    s = S(16, 16); s.el(2, 5, 12, 10, WD).rect(6, 3, 4, 3, WD).rect(5, 5, 6, 1, CO).rect(4, 1, 3, 2, WD).rect(9, 1, 3, 2, WD).outline().text(['.K.', 'K.K', '..K', '.K.', '...', '.K.'], 7, 7, {'K': K}); g['sack'] = s
    s = S(16, 14); s.rect(2, 6, 10, 7, W).rect(3, 7, 8, 2, '#9c6b3c').rect(12, 8, 2, 3, W).outline().px(12, 9, K).rect(5, 0, 1, 3, '#cfdff0').rect(8, 1, 1, 3, '#cfdff0'); g['tea'] = s
    return {k: v.im for k, v in g.items()}

def run(A, S):
    out = dict(zip(('stall', 'stallf'), (s.im for s in stall(S)))); out['lucky'], out['lucky1'] = lucky(); out['gerald'], out['marge'] = gerald(S), marge(S); out.update(goods(S, A))
    for k, im in out.items(): p = f'{ART}/new/{k}.png'; A[k] = hard((os.path.exists(p) and fit(p, im.size)) or im)
    for k in ('lucky', 'gerald', 'marge'):  # talking portraits: art/new/face-*.png if there is one, or a close-up of the sprite
        if os.path.exists(f'{ART}/new/face-{k}.png'): continue
        im = A[k].crop((2, 0, 26, 24)) if k == 'gerald' else A[k].crop((5, 5, 23, 23)) if k == 'lucky' else A[k].crop((0, 2, 22, 24)); z = 72//im.width; q = Image.new('RGBA', (im.width*z,)*2, '#5b4a86'); q.alpha_composite(im.resize(q.size, Image.NEAREST)); q.convert('RGB').save(f'{CARDS}/face-{k}.png', optimize=True)
