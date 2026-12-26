"""Scrapbook snapshots, staged from the game's own sprites. Runs after art.py, so new art shows up in them too."""
import json, os
from PIL import Image, ImageDraw
A = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets'); F = json.load(open(f'{A}/world.json'))['atlas']['frames']
AT = Image.open(f'{A}/atlas.png').convert('RGBA'); GR = Image.open(f'{A}/ground.png').convert('RGBA'); SP = Image.open(f'{A}/ground-spring.png').convert('RGBA'); N = 56

def spr(n, flip=False, rot=0):
    q = F[n]['frame']; im = AT.crop((q['x'], q['y'], q['x']+q['w'], q['y']+q['h']))
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im.rotate(rot, Image.NEAREST, expand=True) if rot else im

class Snap:
    def __init__(s, gx, gy, g=GR): s.im = g.crop((gx, gy, gx+N, gy+N)); s.d = ImageDraw.Draw(s.im)
    def put(s, n, x, y, **k):  # x, y = bottom centre
        im = spr(n, **k); s.im.alpha_composite(Image.new('RGBA', s.im.size), (0, 0)); layer = Image.new('RGBA', s.im.size); layer.paste(im, (x-im.width//2, y-im.height)); s.im.alpha_composite(layer); return s
    def cat(s, n, x, y, hat=None, **k):  # x, y = where the paws are
        sh = Image.new('RGBA', s.im.size); ImageDraw.Draw(sh).ellipse((x-8, y-2, x+7, y+2), fill=(70, 96, 140, 80)); s.im.alpha_composite(sh); s.put(n, x, y+2, **k)
        if hat: s.put('hat_'+hat, x+(0 if '_s' not in n or n.endswith('sit') else 6 if k.get('flip') else -6), y-11)
        return s
    def night(s, lights, a=.6):
        d = Image.new('RGBA', s.im.size, (20, 28, 74, int(255*a))); p = d.load()
        for y in range(N):
            for x in range(N):
                for lx, ly, r in lights:
                    k = ((x-lx)**2+(y-ly)**2)**.5/r
                    if k < 1: c = p[x, y]; p[x, y] = c[:3]+(min(c[3], int(255*a*(0 if k < .5 else .35 if k < .75 else .65))),)
        s.im.alpha_composite(d); return s
    def px(s, c, *pts): [s.im.putpixel(q, tuple(int(c[i:i+2], 16) for i in (1, 3, 5))+(255,)) for q in pts]; return s
    def line(s, c, *box): s.d.line(box, fill=c); return s
    def save(s, n):
        im = s.im.convert('RGB'); q = lambda k: im.resize((N*k, N*k), Image.NEAREST)
        q(3).save(f'{A}/cards/snap-{n}.png', optimize=True); q(10).save(f'{A}/cards/snap-{n}.webp', lossless=True)

SNOW, POND = (300, 440), (690, 470)
def run():
    s = Snap(*POND).put('hole', 40, 40).cat('shwimp_purr', 40, 24).cat('biscuit_sit', 16, 42).put('spark', 30, 20)
    s.d.polygon([(13, 38), (17, 35), (21, 37), (18, 41)], fill='#6cbf4f', outline='#2f6b2a'); s.save('biscuit')
    Snap(*SNOW).put('pineS', 46, 26).cat('shwimp_sit', 16, 40).cat('mochi_purr', 38, 41).put('heart', 27, 20).put('sprout1', 6, 27).save('mochi')
    Snap(*SNOW).put('snowcat', 40, 26, rot=90).put('cane', 13, 20, rot=-90).put('lantern', 39, 50, rot=90).cat('pickles_purr', 13, 45).put('card', 28, 33).save('pickles')
    Snap(*SNOW).put('pine0', 28, 38).cat('beans_sit', 13, 46, 'top').cat('shwimp_sit', 42, 47).put('twig', 28, 52).put('twig', 25, 49).save('beans')
    s = Snap(*SNOW).put('fire', 28, 24).put('flame1', 28, 19).cat('waffles_purr', 28, 42).cat('void_u0', 11, 52).cat('shwimp_u0', 45, 52).night([(28, 17, 30), (28, 36, 18)]); s.put('note', 14, 24).put('note', 44, 20).put('note', 38, 12).save('waffles')
    s = Snap(*SNOW).cat('void_z0', 18, 38).cat('shwimp_z1', 38, 42).night([(29, 34, 24)], .66); s.put('zzz', 14, 20).px('#fff0bd', (6, 6), (20, 4), (33, 9), (46, 5), (51, 14), (9, 16)).put('spark', 42, 14).save('void')
    s = Snap(*SNOW); [s.put('fence', x, 32) for x in (10, 28, 46)]; s.cat('reginald_sit', 26, 47, 'crown').cat('shwimp_s0', 46, 50); s.line('#8a5a35', 13, 48, 13, 28).line('#c98f5a', 14, 47, 14, 29).line('#8a5a35', 10, 41, 17, 41).save('reginald')
    s = Snap(*SNOW).cat('nugget_purr', 30, 34).put('box', 28, 46)
    for x in (19, 37): s.d.ellipse((x-4, 41, x+4, 49), fill='#381c13'); s.d.ellipse((x-2, 43, x+2, 47), fill='#a9b4c6')
    s.d.rectangle((39, 36, 42, 39), fill='#ffd34a', outline='#381c13'); [s.line('#b9cbe2', 2, y, 9, y) for y in (30, 36, 42)]; s.put('ask', 48, 22).put('bang', 53, 22).save('nugget')
    s = Snap(560, 236)
    for n, x, y in (('beans', 9, 19), ('waffles', 21, 18), ('void', 34, 18), ('reginald', 46, 19), ('biscuit', 11, 35), ('mochi', 28, 34), ('pickles', 44, 35), ('catherine', 43, 52)): s.cat(n+('_purr' if n in ('mochi', 'waffles') else '_sit'), x, y, 'santa' if n == 'catherine' else None)
    s.cat('nugget_purr', 11, 52).cat('shwimp_sit', 27, 52, 'santa').save('family')
    s = Snap(*SNOW).put('box3', 34, 44).cat('biscuit_z0', 34, 27); s.put('box3f', 34, 44).cat('shwimp_sit', 12, 50).put('heart', 12, 26).put('zzz', 50, 12).save('home')
    s = Snap(*SNOW); s.im = Image.open(f'{A}/castle.png').convert('RGBA').crop((116, 20, 116+N, 20+N)); s.put('banner', 7, 18).put('banner', 49, 18).put('cthrone', 28, 38).cat('shwimp_sit', 28, 26, 'crown').cat('waffles_u0', 12, 53).cat('nugget_u0', 28, 54).cat('reginald_u0', 44, 53).put('heart', 10, 27).save('castle')
    s = Snap(396, 300)
    for n, x, y in (('waffles_u0', 8, 46), ('biscuit_u0', 48, 46), ('mochi_purr', 51, 56), ('nugget_z0', 9, 55)): s.cat(n, x, y)
    s.cat('shwimp_u0', 23, 53, 'party').cat('catherine_u0', 35, 53).night([(28, 52, 38)], .8); s.put('firework3', 28, 37).put('firework1', 4, 32).put('firework1', 53, 26); s.px('#ffe37a', (10, 22), (46, 3), (3, 3)).px('#ff8f80', (50, 20), (8, 3)).save('newyear')
    s = Snap(250, 330, SP).put('pine1-g', 8, 26).put('pine1-g', 50, 24).put('pine0-g', 28, 20); s.im.alpha_composite(spr('picnic').crop((0, 0, 56, 26)), (0, 30))
    for n, x, y in (('biscuit_purr', 12, 33), ('nugget_sit', 45, 33), ('mochi_z0', 47, 53)): s.cat(n, x, y)
    s.cat('shwimp_sit', 18, 51, 'flower').cat('catherine_purr', 29, 32).put('butterfly0', 30, 12).put('flower0', 3, 54).save('picnic'); print('snapshots', 13)
if __name__ == '__main__': run()
else: run()
