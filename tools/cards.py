"""Turns the Shwimp illustrations into chunky pixel cutscene cards + scrapbook images."""
import glob, os, sys
from PIL import Image, ImageChops, ImageDraw
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'cards'); os.makedirs(out, exist_ok=True)
SKIP = {'shrimpworks-review', 'shwimp-innocent', 'shrimpworks-heist', 'shwimp-enter'}
BG = {'who-me': '#cfe6e2', 'code-review': '#f9d9b8', 'nap': '#cdd3ee', 'boop': '#f9d3d3', 'watch': '#d5e8c8', 'hacker': '#bfe0dc', 'peeking': '#fde2a8', 'shrimp-heist': '#f9d9b8', 'shwimp': '#cfe6e2', 'keyboard-crime': '#f9d3d3'}
for f in sorted(glob.glob(src+'/*.webp')):
    group, _, name = os.path.basename(f)[:-5].split('_')
    im = Image.open(f).convert('RGBA')
    if name in SKIP: continue
    bg = Image.new('RGBA', (max(im.size),)*2, BG.get(name, '#fff1e0'))
    pad = int(bg.width*.04) if name in BG else 0
    a = im.resize((bg.width-2*pad, int(im.height*(bg.width-2*pad)/im.width)), Image.LANCZOS)
    bg.alpha_composite(a, (pad, max(0, (bg.height-a.height)//2))); bg = bg.convert('RGB')
    if name not in BG:  # match the art's own paper colour
        pass
    bg.resize((560, 560), Image.LANCZOS).save(f'{out}/{name}.webp', quality=80)
    bg.resize((168, 168), Image.BOX).quantize(56, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(f'{out}/{name}.png', optimize=True)
def face(f, box, name, bg):
    im = Image.open(f).convert('RGBA'); w, h = im.size; b = Image.new('RGBA', im.size, bg); b.alpha_composite(im)
    b.crop([int(box[0]*w), int(box[1]*h), int(box[2]*w), int(box[3]*h)]).convert('RGB').resize((64, 64), Image.BOX).quantize(40, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(f'{out}/face-{name}.png', optimize=True)
face(src+'/mascots_v1_shwimp.webp', (.02, .0, .98, .96), 'shwimp', '#cfe6e2')
face(src+'/catherine_v1_plaid-throne.webp', (.17, .12, .69, .64), 'catherine', '#fff1e0')
face(src+'/office_v1_by-appointment.webp', (.18, .12, .68, .62), 'catherine-ceo', '#fff1e0')
# title cat: cut along the paws so the baked-in lettering stays behind
im = Image.open(src+'/logos_v1_shwimp-enter.webp').convert('RGBA'); mask = Image.new('L', im.size, 0)
ImageDraw.Draw(mask).polygon([(0, 0), (1425, 0), (1425, 740), (1200, 740), (1070, 803), (1046, 829), (1025, 858), (1000, 870), (972, 860), (940, 872), (909, 858), (880, 862), (855, 834), (820, 822), (785, 822), (750, 841), (711, 832), (677, 838), (635, 839), (610, 806), (579, 793), (548, 806), (523, 836), (496, 835), (470, 860), (436, 853), (400, 865), (365, 848), (330, 846), (302, 821), (278, 772), (0, 772)], fill=255)
im.putalpha(ImageChops.multiply(im.getchannel('A'), mask)); cat = im.crop(im.getbbox()); cat.thumbnail((460, 460), Image.LANCZOS); cat.save(out+'/title-cat.webp', quality=88)
