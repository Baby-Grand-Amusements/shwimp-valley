"""Swaps hand-made art in from art/ (see docs/ART_BRIEF.md) and exports references of what is there now."""
import glob, os
from PIL import Image, ImageDraw
ART = os.path.join(os.path.dirname(__file__), '..', 'art')
CARDS = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'cards')

def fit(path, size):
    """Open a PNG that is `size`, or an exact enlargement of it. Returns None (and says why) if it is neither."""
    im = Image.open(path).convert('RGBA'); k = im.width // size[0]
    if k < 1 or im.size != (size[0]*k, size[1]*k):
        print(f'  SKIPPED {os.path.relpath(path, ART)}: is {im.width}x{im.height}, needs {size[0]}x{size[1]} or an exact multiple'); return None
    if k > 1: im = im.resize(size, Image.NEAREST)
    return im

def sprites(A):
    n = 0
    for p in sorted(glob.glob(f'{ART}/sprites/*.png')):
        k = os.path.basename(p)[:-4]
        if k not in A: print(f'  SKIPPED sprites/{k}.png: no sprite has that name'); continue
        im = fit(p, A[k].size)
        if im is None: continue
        # hard edges only: solid, clear, or the one soft-shadow level
        im.putalpha(im.getchannel('A').point(lambda a: 255 if a >= 128 else 80 if a >= 40 else 0)); A[k] = im; n += 1
    if n: print(f'  swapped in {n} sprites')

def hard(im): im.putalpha(im.getchannel('A').point(lambda a: 255 if a >= 128 else 80 if a >= 40 else 0)); return im

def with_stick(im, x0, x1, y):
    """A twig held crosswise in the mouth: a bright row, an outline under it, and a fork at the near end."""
    im = im.copy(); k, m, l = (56, 28, 19, 255), (184, 117, 65, 255), (222, 165, 98, 255); px = lambda x, y, c: 0 <= x < im.width and im.putpixel((x, y), c)
    for x in range(x0, x1+1): px(x, y, l if (x-x0) % 5 == 1 else m); px(x, y+1, k)
    for x in (x0, x0+1): px(x, y-1, k)
    px(x1+1, y, k); px(x0-1, y, k); px(x0+1, y+1, m); px(x0+2, y+2, m); px(x0+1, y+2, k); px(x0, y+1, k); px(x0+2, y+3, k); px(x0+3, y+2, k)
    return im

def poses(A):
    """Extra poses from art/new: Shwimp in action, and the strays at work."""
    n = 0; cats = [k[:-3] for k in A if k.endswith('_d0') and k[:-3] not in ('shwimp', 'catherine')]; size = A['shwimp_d0'].size
    for p in sorted(glob.glob(f'{ART}/new/shwimp_*.png') + [f'{ART}/new/{c}_{j}.png' for c in cats for j in ('fish', 'farm', 'carry0', 'carry1', 'carry2')]):
        im = os.path.exists(p) and fit(p, size)
        if im: A[os.path.basename(p)[:-4]] = hard(im); n += 1
    for c in cats:
        for i in range(3):
            A.setdefault(f'{c}_carry{i}', with_stick(A[f'{c}_s{i}'], 0, 8, 16)); A[f'{c}_dcarry{i}'] = with_stick(A[f'{c}_d{i}'], 5, 19, 16 + (i > 0))
    # Bigger boxes come in two layers so a cat can sleep in the middle: the whole thing, and just the front wall.
    wall = A['box'].getchannel('A').point(lambda a: 255 if a == 255 else 0)
    for b, s in (('box2', (28, 28)), ('box3', (32, 36))):
        p = f'{ART}/new/{b}.png'; im = os.path.exists(p) and fit(p, s)
        if not im: im = Image.new('RGBA', s); im.alpha_composite(A['box'], ((s[0]-28)//2, s[1]-24))
        A[b] = hard(im); f = Image.new('RGBA', s); at = ((s[0]-28)//2, s[1]-24); f.paste(im.crop((*at, at[0]+28, s[1])), at, wall); A[b+'f'] = f
    # castle furniture, plus the front half of the ball pit so cats can sink into it
    for b, s in dict(banner=(16, 32), ballpit=(48, 28), tower=(28, 44), blanket=(28, 16), tunnel=(36, 20), bowl=(16, 12), lightpole=(16, 32), statue=(24, 36), trophy=(14, 18), cthrone=(40, 44)).items():
        p = f'{ART}/new/{b}.png'; A[b] = hard((os.path.exists(p) and fit(p, s)) or Image.new('RGBA', s, '#d9a05f'))
    im = A['ballpit']; f = Image.new('RGBA', im.size); lo = im.crop((0, 15, 48, 28)); lo.putalpha(lo.getchannel('A').point(lambda a: 255 if a == 255 else 0)); f.paste(lo, (0, 15)); A['ballpitf'] = f
    party(A); spring(A)
    print(f'  added {n} poses')

def draw(rows, pal):
    im = Image.new('RGBA', (len(rows[0]), len(rows)))
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != '.': h = pal[c]; im.putpixel((x, y), tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,))
    return im

def party(A):
    """New Year: firework frames from art/new, and a rocket, a box of them and a party hat."""
    pal = dict(K='#381c13', R='#fb694e', H='#ff9d86', W='#fff6e6', T='#1f7a6c', S='#b87541', Y='#ffd34a')
    A['rocket'] = draw(['...K...', '..KHK..', '.KHRRK.', '.KHRRK.', '.KWWWK.', '.KHRRK.', '.KWWWK.', '.KHRRK.', 'KTKKKTK', 'KK.S.KK', '...S...', '...S...', '...S...'], pal)
    A['hat_party'] = draw(['....KK....', '...KYYK...', '....KK....', '...KRHK...', '...KTTK...', '..KRRHHK..', '..KWWWWK..', '.KTTTTTTK.', '.KRRRRHHK.', 'KYYYYYYYYK', '.KKKKKKKK.'], pal)
    box = A['box']; im = Image.new('RGBA', (28, 30)); im.alpha_composite(box, (0, 6))
    for x, y in ((6, 3), (15, 2), (11, 0)): im.alpha_composite(A['rocket'], (x, y))
    im.alpha_composite(box.crop((0, 12, 28, 24)), (0, 18)); A['rockets'] = im
    for i in range(5):
        p = f'{ART}/new/firework{i}.png'; A[f'firework{i}'] = hard((os.path.exists(p) and fit(p, (48, 48))) or Image.new('RGBA', (48, 48)))

# The dock that replaces walking on the ice: every tile you can stand on. The two holes in it are where the shrimp are.
DECK = [(x, 30) for x in range(39, 47) if x != 44] + [(x, 31) for x in range(39, 51)] + [(48, 32), (50, 32)]

def spring(A):
    """The same props without snow (art/new/*-g.png), plus the dock, a flower bud, the picnic blanket and a flower crown."""
    for p in sorted(glob.glob(f'{ART}/new/*-g.png')):
        n = os.path.basename(p)[:-4]; im = n[:-2] in A and fit(p, A[n[:-2]].size)
        if im: A[n] = hard(im)
    if 'lightpole-g' in A: A['lightpole'] = A.pop('lightpole-g')  # only ever used indoors
    if 'box3-g' in A:
        im = A['box3-g']; f = Image.new('RGBA', im.size); f.paste(im.crop((2, 12, 30, 36)), (2, 12), A['box'].getchannel('A').point(lambda a: 255 if a == 255 else 0)); A['box3f-g'] = f
    for i in range(3): A[f'flower{i}'] = one(f'flower{i}', (12, 12))
    for i in range(2): A[f'butterfly{i}'] = one(f'butterfly{i}', (9, 8))
    G = dict(K='#381c13', D='#1f7a6c', L='#4fae7a', P='#ffb0a0', R='#fb694e', Y='#ffd34a', W='#fff6e6')
    A['bud'] = draw(['............', '............', '............', '............', '.....KK.....', '....KPPK....', '....KDDK....', '.KK..KK..KK.', 'KLLK.KD.KLLK', '.KDLKKDKLDK.', '..KKDDDDKK..', '....KKKK....'], G)
    A['hat_flower'] = draw(['...K...KK...K...', '..KWK.KRRK.KPK..', '.KWYWKRYYRKPYPK.', 'KDKWKDKRRKDKPKDK', '.KDDDDDKKDDDDDK.', '..KKKKK..KKKKK..'], G)
    # dock: boards running north to south, a dark front edge, and posts going down into the water
    x0, y0 = min(x for x, _ in DECK), min(y for _, y in DECK); w, h = max(x for x, _ in DECK)-x0+1, max(y for _, y in DECK)-y0+1; im = Image.new('RGBA', (w*16, h*16+7)); on = lambda x, y: (x, y) in DECK
    k, a, b, c, e = (56, 28, 19, 255), (201, 143, 90, 255), (217, 162, 99, 255), (138, 90, 53, 255), (90, 50, 31, 255)
    for tx, ty in DECK:
        X, Y = (tx-x0)*16, (ty-y0)*16
        for j in range(16):
            for i in range(16): im.putpixel((X+i, Y+j), c if i % 4 == 3 else e if (j == (tx*5+i//4*7) % 13+1 and i % 4 == 1) else b if i % 4 == 0 else a)
        if not on(tx, ty-1): [im.putpixel((X+i, Y), k) for i in range(16)]
        if not on(tx-1, ty): [im.putpixel((X, Y+j), k) for j in range(16)]
        if not on(tx+1, ty): [im.putpixel((X+15, Y+j), k) for j in range(16)]
        if not on(tx, ty+1):
            for i in range(16):
                im.putpixel((X+i, Y+15), k)
                for j in range(3): im.putpixel((X+i, Y+16+j), e)
                im.putpixel((X+i, Y+19), k)
            for i in range(6, 10):
                for j in range(20, 23): im.putpixel((X+i, Y+j), k if i in (6, 9) or j == 22 else c)
    A['deck'] = im
    # picnic blanket seen from slightly above, with lunch on it
    q = Image.new('RGBA', (68, 40))
    for y in range(40):
        for x in range(68):
            edge = x in (0, 67) or y in (0, 39); s = (x//6+y//6) % 2; q.putpixel((x, y), k if edge else (255, 246, 230, 255) if x in (1, 66) or y in (1, 38) else (251, 105, 78, 255) if s else (255, 226, 205, 255))
    for n, x, y in (('bowl', 26, 12), ('shrimp', 9, 7), ('shrimp', 46, 8), ('shrimp', 14, 23), ('shrimp', 43, 24), ('flower1', 30, 25), ('gshrimp', 55, 16)): q.alpha_composite(A[n], (x, y))
    A['picnic'] = q

def one(n, s): p = f'{ART}/new/{n}.png'; return hard((os.path.exists(p) and fit(p, s)) or Image.new('RGBA', s))

def hall():
    p = f'{ART}/new/castle-room.png'; return ((os.path.exists(p) and fit(p, (288, 192))) or Image.new('RGBA', (288, 192), '#d9a05f')).convert('RGB')

def pictures():
    """Portraits, title logo and tab icon from art/new."""
    for p in sorted(glob.glob(f'{ART}/new/face-*.png')) + [f'{ART}/new/icon.png']:
        if os.path.exists(p): Image.open(p).convert('RGB').resize((64, 64), Image.BOX).quantize(40, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(f'{CARDS}/{os.path.basename(p)}', optimize=True)
    if os.path.exists(f'{ART}/new/logo.png'): hard(Image.open(f'{ART}/new/logo.png').convert('RGBA')).save(f'{CARDS}/logo.png', optimize=True)

def backdrop(name, im):
    p = f'{ART}/{name}.png'
    if not os.path.exists(p): return im
    new = fit(p, im.size)
    if new is None: return im
    print(f'  swapped in {name}'); return new.convert('RGB')

def cards():
    for p in sorted(glob.glob(f'{ART}/cards/*.png')):
        k = os.path.basename(p)[:-4]; face = k.startswith('face-')
        if not os.path.exists(f'{CARDS}/{k}.png'): print(f'  SKIPPED cards/{k}.png: no card has that name'); continue
        im = Image.open(p).convert('RGBA')
        if im.width != im.height: print(f'  SKIPPED cards/{k}.png: must be square'); continue
        bg = Image.new('RGBA', im.size, '#fff1e0'); bg.alpha_composite(im); im = bg.convert('RGB'); s = 64 if face else 168
        if not face: im.resize((560, 560), Image.LANCZOS).save(f'{CARDS}/{k}.webp', quality=80)
        (im if im.width == s else im.resize((s, s), Image.BOX)).quantize(56, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(f'{CARDS}/{k}.png', optimize=True); print(f'  swapped in card {k}')

def reference(A, ground, room):
    """Current art: every sprite at 1x, plus enlarged labelled sheets to look at."""
    R = f'{ART}/reference'; os.makedirs(f'{R}/sprites', exist_ok=True)
    for k, im in A.items(): im.save(f'{R}/sprites/{k}.png')
    ground.convert('RGB').save(f'{R}/ground.png'); room.convert('RGB').save(f'{R}/room.png')
    poses = ['d0', 'd1', 'd2', 'u0', 'u1', 'u2', 's0', 's1', 's2', 'sit', 'purr', 'z0', 'z1']; cats = [k[:-3] for k in A if k.endswith('_d0')]
    def sheet(cells, z, W, path):
        x = y = 8; row = 0; place = []
        for k, im in cells:
            w = max(im.width*z, len(k)*6+4); h = im.height*z+14
            if x+w > W: x = 8; y += row+10; row = 0
            place.append((k, im, x, y)); x += w+10; row = max(row, h)
        s = Image.new('RGB', (W, y+row+8), '#8fb0c4'); d = ImageDraw.Draw(s)
        for k, im, x, y in place: b = im.resize((im.width*z, im.height*z), Image.NEAREST); s.paste(b, (x, y), b); d.text((x, y+b.height+1), k, fill='#10312f')
        s.save(path, optimize=True)
    sheet([(f'{c}_{p}', A[f'{c}_{p}']) for c in cats for p in poses], 4, 13*122+8, f'{R}/sheet-cats.png')
    sheet(sorted([(k, im) for k, im in A.items() if k.rsplit('_', 1)[0] not in cats], key=lambda t: -t[1].height), 4, 1600, f'{R}/sheet-props.png')
