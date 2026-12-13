# Vehicle textures for Stacks City v23: colour atlas (RGBA), roughness/metal (ORM), lights (emissive) and the paint ramp.
# Everything here is drawn in code for the game. Layout rules kept from v20: in the atlas, v>=.75 with u in [.125,.25) is
# headlamp glass and u in [.25,.375) is tail lamp glass (the player's car splits its lamps by these ranges).
import os
OUT = os.environ.get('OUT', 'out')
import json, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
random.seed(23)
import os
FI = os.environ.get('INTER_DIR', 'fonts/inter') + '/inter-latin-%d-normal.woff'   # Inter from @fontsource/inter (OFL)
def font(sz, bn=True, w=700): return ImageFont.truetype(FI % w, sz, layout_engine=ImageFont.Layout.RAQM)
S = 1024
col = Image.new('RGBA', (S, S), (0, 0, 0, 255)); orm = Image.new('RGB', (S, S), (255, 140, 20)); emi = Image.new('RGB', (S, S), (0, 0, 0))
dc, do, de = ImageDraw.Draw(col), ImageDraw.Draw(orm), ImageDraw.Draw(emi)
SW, PN = {}, {}
def mat(r, rough, metal): do.rectangle(r, fill=(255, int(rough * 255), int(metal * 255)))
# ---- solid swatches: 16 px cells in the first 64 rows ----
cells = [(x, y) for y in range(0, 64, 16) for x in range(0, S, 16)]
def sw(name, c, rough=.55, metal=.0, e=None):
    x, y = cells.pop(0); r = [x, y, x + 15, y + 15]
    dc.rectangle(r, fill=c + (255,)); mat(r, rough, metal)
    if e: de.rectangle(r, fill=e)
    SW[name] = [x + 4, y + 4, x + 12, y + 12]
for s in [('white', (232, 232, 228), .45), ('gloss', (12, 13, 15), .12, .2), ('black', (22, 23, 25), .5, .05), ('matte', (30, 31, 33), .82, 0),
          ('rubber', (24, 24, 26), .9, 0), ('chrome', (225, 228, 232), .08, 1), ('alu', (178, 182, 188), .28, .95), ('alud', (70, 73, 78), .32, .9),
          ('steel', (130, 134, 138), .45, .8), ('dsteel', (52, 54, 58), .6, .6), ('chassis', (28, 29, 31), .75, .3), ('mirror', (180, 192, 200), .03, 1),
          ('interior', (34, 34, 36), .85, 0), ('seat', (44, 44, 46), .9, 0), ('seatb', (150, 132, 108), .85, 0), ('dash', (26, 26, 28), .7, 0),
          ('caliper', (150, 26, 28), .4, .2), ('caliperg', (90, 92, 96), .45, .5), ('disc', (120, 118, 116), .5, .8), ('amber', (240, 140, 20), .15, .1, (255, 150, 30)),
          ('reflR', (140, 14, 14), .2, .1, (90, 6, 4)), ('reverse', (235, 235, 235), .1, .1), ('yellow', (236, 186, 40), .4, .05), ('wood', (112, 72, 40), .8, 0),
          ('skin1', (164, 112, 78), .65, 0), ('skin2', (112, 74, 50), .65, 0), ('skin3', (196, 146, 108), .65, 0), ('hair', (20, 18, 16), .8, 0),
          ('shirt1', (222, 216, 200), .9, 0), ('shirt2', (64, 104, 146), .9, 0), ('shirt3', (150, 58, 48), .9, 0), ('shirt4', (84, 120, 70), .9, 0),
          ('jacket', (38, 42, 50), .8, 0), ('trouser', (48, 50, 56), .9, 0), ('lungi', (40, 80, 120), .9, 0), ('sari1', (190, 40, 90), .9, 0), ('sari2', (230, 150, 30), .9, 0),
          ('helmr', (176, 28, 30), .2, .1), ('helmw', (232, 232, 228), .2, .1), ('helmb', (24, 24, 28), .2, .15), ('visor', (20, 24, 30), .05, .6),
          ('red', (196, 30, 34), .4, .1), ('blue', (34, 70, 170), .4, .1), ('green', (36, 122, 70), .45, .1), ('dgreen', (18, 58, 34), .6, .1),
          ('orange', (238, 118, 28), .4, .1), ('pink', (226, 58, 138), .4, .1), ('teal', (16, 148, 146), .4, .1), ('cream', (232, 222, 196), .5, 0),
          ('canvas', (52, 56, 48), .92, 0), ('tarp', (70, 96, 60), .9, 0), ('mud', (60, 52, 44), .95, 0), ('road', (60, 60, 62), .9, 0),
          ('headI', (250, 250, 246), .05, .1, (255, 250, 236)), ('tailI', (170, 16, 14), .1, .1, (255, 30, 18)), ('lampoff', (200, 200, 196), .06, .3),
          ('blueL', (40, 70, 200), .15, .1, (40, 90, 255)), ('redL', (200, 20, 20), .15, .1, (255, 30, 20)), ('bamboo', (176, 140, 80), .8, 0)]:
    sw(*s)
# ---- panels ----
def panel(name, x, y, w, h, draw, rough=.5, metal=0, lit=None, alpha=None):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 255)); d = ImageDraw.Draw(im); draw(d, w, h, im); col.paste(im, (x, y))
    if callable(rough): rough(do, x, y, w, h)
    else: mat([x, y, x + w - 1, y + h - 1], rough, metal)
    if lit: le = Image.new('RGB', (w, h), (0, 0, 0)); lit(ImageDraw.Draw(le), w, h, im); emi.paste(le, (x, y))
    PN[name] = [x + 1, y + 1, x + w - 1, y + h - 1]
def rr(d, b, r, **k): d.rounded_rectangle(b, r, **k)
def mixed(d, cx, cy, parts, sz, fill, gap=10):   # Bangla and Latin runs side by side (each font has only its own script)
    fs = [font(sz, bn) for _, bn in parts]; ws = [d.textlength(t, font=f) for (t, _), f in zip(parts, fs)]
    x = cx - (sum(ws) + gap * (len(parts) - 1)) / 2
    for (t, _), f, w in zip(parts, fs, ws): d.text((x, cy), t, font=f, fill=fill, anchor='lm'); x += w + gap
# tyre tread: blocks and grooves; u runs round the tyre, v across the tread
def tread(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(30, 30, 32, 255))
    for x in range(0, w, 16):
        for k, (a, b) in enumerate([(4, 18), (22, 30), (34, 42), (46, 60)]):
            o = 5 if k % 2 else 0; d.polygon([(x + o, a), (x + 12 + o, a), (x + 10 + o, b), (x - 2 + o, b)], fill=(40, 40, 42, 255))
    for y in (19, 32, 44): d.rectangle([0, y, w, y + 1], fill=(10, 10, 11, 255))
panel('tread', 0, 64, 256, 64, tread, .92, 0)
# tyre sidewall: a plain ring with moulded bands
def side(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(28, 28, 30, 255))
    for y in range(0, h, 6): d.rectangle([0, y, w, y], fill=(34, 34, 36, 255))
panel('sidewall', 256, 64, 64, 64, side, .85, 0)
def disc(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(70, 70, 72, 255)); c = w / 2
    d.ellipse([2, 2, w - 3, h - 3], fill=(142, 140, 138, 255)); d.ellipse([c - 14, c - 14, c + 14, c + 14], fill=(70, 70, 72, 255))
    for k in range(18):
        a = k * math.pi * 2 / 18; d.ellipse([c + math.cos(a) * 22 - 1.5, c + math.sin(a) * 22 - 1.5, c + math.cos(a) * 22 + 1.5, c + math.sin(a) * 22 + 1.5], fill=(40, 40, 42, 255))
panel('disc', 320, 64, 64, 64, disc, .45, .8)
# grilles
def honey(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(8, 8, 9, 255))
    for j in range(0, h + 8, 7):
        for i in range(0, w + 8, 10):
            o = 5 if (j // 7) % 2 else 0; d.polygon([(i + o, j), (i + o + 4, j - 2), (i + o + 8, j), (i + o + 8, j + 4), (i + o + 4, j + 6), (i + o, j + 4)], outline=(48, 50, 54, 255))
    rr(d, [0, 0, w - 1, h - 1], 10, outline=(190, 194, 198, 255), width=3)
def honeyR(do, x, y, w, h):
    do.rectangle([x, y, x + w - 1, y + h - 1], fill=(255, 150, 40))
    do.rounded_rectangle([x, y, x + w - 1, y + h - 1], 10, outline=(255, 30, 255), width=3)
panel('grilleH', 384, 64, 128, 64, honey, honeyR)
def slats(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(10, 10, 11, 255))
    for y in range(5, h - 4, 9): d.rectangle([3, y, w - 4, y + 3], fill=(170, 174, 178, 255)); d.rectangle([3, y + 3, w - 4, y + 4], fill=(70, 72, 76, 255))
    rr(d, [0, 0, w - 1, h - 1], 8, outline=(210, 212, 216, 255), width=4)
panel('grilleS', 512, 64, 128, 64, slats, .2, .85)
def mesh(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(14, 14, 15, 255))
    for k in range(-h, w, 5): d.line([(k, 0), (k + h, h)], fill=(40, 42, 44, 255)); d.line([(k + h, 0), (k, h)], fill=(40, 42, 44, 255))
panel('intake', 640, 64, 128, 64, mesh, .7, .1)
def truckg(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(20, 20, 22, 255))
    for x in range(6, w - 4, 8): d.rectangle([x, 6, x + 3, h - 7], fill=(160, 164, 170, 255))
    d.rectangle([0, 0, w - 1, h - 1], outline=(200, 204, 210, 255), width=5)
panel('grilleT', 768, 64, 128, 64, truckg, .25, .8)
def vents(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(26, 27, 29, 255))
    for y in range(3, h, 6): d.rectangle([2, y, w - 3, y + 2], fill=(8, 8, 9, 255))
panel('vents', 896, 64, 128, 64, vents, .7, .1)
# number plates: the city's own design, white with a blue band and black letters
def plate(code):
    def f(d, w, h, im):
        rr(d, [0, 0, w - 1, h - 1], 5, fill=(246, 246, 242, 255), outline=(30, 30, 34, 255), width=2)
        d.rectangle([3, 3, 22, h - 4], fill=(30, 70, 170, 255)); d.text((12.5, h / 2), 'SC', font=font(11), fill=(250, 250, 250, 255), anchor='mm')
        d.text((w / 2 + 11, h / 2 + 1), code, font=font(25, w=800), fill=(18, 18, 20, 255), anchor='mm')
    return f
for i, c in enumerate(['KX 284', 'ME 731', 'TR 506', 'NV 192', 'LU 648']): panel('plate%d' % i, i * 128, 128, 128, 64, plate(c), .35, .1)
# liveries (painted bands stuck on the sides): police, ambulance, fire service, taxi, city bus
def band(c1, c2, txt, txb, stripe=None):
    def f(d, w, h, im):
        d.rectangle([0, 0, w, h], fill=c1 + (255,)); d.rectangle([0, 0, w, 6], fill=c2 + (255,)); d.rectangle([0, h - 7, w, h], fill=c2 + (255,))
        if stripe:
            for x in range(-h, w, 28): d.polygon([(x, h - 7), (x + 14, h - 7), (x + 14 + h // 3, 6), (x + h // 3, 6)], fill=stripe + (255,))
        d.text((w / 2, h / 2), txt, font=font(34, w=800), fill=c2 + (255,), anchor='mm')
    return f
panel('livPolice', 640, 128, 384, 64, band((24, 50, 130), (245, 245, 240), 'POLICE', ''), .35, .05)
panel('livAmb', 0, 192, 384, 64, band((200, 28, 30), (250, 250, 246), 'AMBULANCE', ''), .35, .05)
panel('livFire', 384, 192, 384, 64, band((250, 250, 246), (190, 24, 22), 'FIRE RESCUE', '', (240, 190, 30)), .35, .05)
def checker(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(20, 20, 20, 255))
    for x in range(0, w, 16):
        for y in range(0, h, 16):
            if (x // 16 + y // 16) % 2: d.rectangle([x, y, x + 15, y + 15], fill=(240, 240, 236, 255))
panel('livTaxi', 768, 192, 256, 32, checker, .4, 0)
def busband(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(240, 196, 40, 255)); d.rectangle([0, h - 8, w, h], fill=(200, 40, 30, 255))
    mixed(d, w / 2, h / 2 - 3, [('CITY', False), ('TRANSIT', False)], 32, (160, 24, 20, 255), 30)
panel('livBus', 0, 256, 512, 64, busband, .35, .05)
# v35 bus operators, all made up for the game: one side band each, read along the lower body
def livMer(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(242, 243, 240, 255)); d.rectangle([0, h - 10, w, h], fill=(36, 40, 48, 255))
    for k in range(3): d.polygon([(18 + k * 14, 14), (28 + k * 14, 14), (40 + k * 14, h / 2), (28 + k * 14, h - 16), (18 + k * 14, h - 16), (30 + k * 14, h / 2)], fill=(36, 40, 48, 255))
    d.text((92, h / 2 - 4), 'MERIDIAN', font=font(30, w=800), fill=(36, 40, 48, 255), anchor='lm'); d.text((262, h / 2 - 4), 'TRANSIT', font=font(30, w=400), fill=(36, 40, 48, 255), anchor='lm')
    d.text((w - 16, h / 2 - 4), 'electric', font=font(18, w=500), fill=(90, 96, 108, 255), anchor='rm')
panel('livMer', 0, 480, 512, 64, livMer, .35, .05)
def livHar(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(16, 38, 70, 255))
    for k, c in enumerate([(70, 170, 220), (240, 240, 236)]):
        pts = [(x, h - 14 - k * 7 + 4 * __import__('math').sin(x / 22 + k)) for x in range(0, w + 4, 4)]; d.line(pts, fill=c + (255,), width=3)
    d.text((22, h / 2 - 8), 'HARBOURLINK', font=font(30, w=800), fill=(245, 245, 240, 255), anchor='lm'); d.text((w - 18, h / 2 - 8), 'coast and airport', font=font(18, w=500), fill=(140, 200, 235, 255), anchor='rm')
panel('livHar', 512, 480, 512, 64, livHar, .35, .05)
def livOld(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(236, 226, 200, 255)); d.rectangle([0, 3, w, 6], fill=(150, 110, 40, 255)); d.rectangle([0, h - 7, w, h - 4], fill=(150, 110, 40, 255))
    d.text((w / 2, h / 2), 'OLD TOWN OMNIBUS CO.', font=font(30, w=700), fill=(110, 26, 32, 255), anchor='mm')
panel('livOld', 0, 544, 512, 64, livOld, .4, .05)
def livGlide(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(28, 32, 38, 255))
    for x in range(10, 70, 9): d.ellipse([x, h / 2 - 3, x + 6, h / 2 + 3], fill=(60, 220, 210, 255))
    d.text((84, h / 2), 'CAMPUS GLIDE', font=font(30, w=700), fill=(236, 240, 242, 255), anchor='lm'); d.text((w - 16, h / 2), 'driverless', font=font(18, w=500), fill=(60, 220, 210, 255), anchor='rm')
def livGlideL(d, w, h, im):
    for x in range(10, 70, 9): d.ellipse([x, h / 2 - 3, x + 6, h / 2 + 3], fill=(40, 200, 190))
panel('livGlide', 512, 544, 512, 64, livGlide, .35, .05, livGlideL)
def dest(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(8, 8, 8, 255)); mixed(d, w / 2, h / 2, [('42', False), ('CENTRAL', False)], 22, (255, 170, 40, 255), 14)
def destL(d, w, h, im): mixed(d, w / 2, h / 2, [('42', False), ('CENTRAL', False)], 22, (255, 160, 30), 14)
panel('dest', 512, 256, 256, 32, dest, .3, .1, destL)
def taxis(d, w, h, im):
    rr(d, [0, 0, w - 1, h - 1], 6, fill=(250, 210, 60, 255)); mixed(d, w / 2, h / 2, [('TAXI', False)], 22, (20, 20, 20, 255), 8)
def taxisL(d, w, h, im): d.rectangle([0, 0, w, h], fill=(200, 160, 40)); mixed(d, w / 2, h / 2, [('TAXI', False)], 22, (30, 20, 0), 8)
panel('taxiSign', 768, 256, 128, 32, taxis, .3, .05, taxisL)
# freight box sides: clean fleet graphics, made up for the game
def freight(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(238, 238, 234, 255)); d.rectangle([0, h - 30, w, h - 18], fill=(20, 120, 200, 255)); d.rectangle([0, h - 16, w, h - 12], fill=(250, 160, 30, 255))
    d.text((24, h / 2 - 12), 'NORTHLINE', font=font(46, w=800), fill=(24, 30, 40, 255), anchor='lm'); d.text((330, h / 2 - 10), 'FREIGHT', font=font(30, w=600), fill=(20, 120, 200, 255), anchor='lm')
panel('freight', 512, 288, 512, 128, freight, .45, .05)
def fabric(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(46, 46, 48, 255))
    for y in range(0, h, 8): d.rectangle([0, y, w, y + 3], fill=(38, 38, 40, 255))
panel('fabric', 224, 320, 64, 64, fabric, .95, 0)
def spokes(d, w, h, im):   # a spoked wheel, see-through between the spokes
    d.rectangle([0, 0, w, h], fill=(0, 0, 0, 0)); c = w / 2
    for k in range(36):
        a = k * math.pi * 2 / 36; o = .14 * (1 if k % 2 else -1); d.line([(c + math.cos(a + o) * 9, c + math.sin(a + o) * 9), (c + math.cos(a) * (c - 7), c + math.sin(a) * (c - 7))], fill=(200, 202, 206, 255), width=1)
    d.ellipse([c - 11, c - 11, c + 11, c + 11], fill=(170, 172, 176, 255)); d.ellipse([3, 3, w - 4, h - 4], outline=(185, 188, 192, 255), width=5)
panel('spokes', 416, 320, 128, 128, spokes, .3, .85)
def dashp(d, w, h, im):
    d.rectangle([0, 0, w, h], fill=(24, 24, 26, 255)); d.ellipse([10, 8, 50, 48], outline=(200, 200, 200, 255), width=2); d.ellipse([60, 8, 100, 48], outline=(200, 200, 200, 255), width=2)
    rr(d, [108, 10, 150, 46], 4, fill=(20, 40, 60, 255))
panel('dashP', 544, 416, 160, 56, dashp, .6, 0)
# ---- lamps: headlamp glass (u .125-.25), tail lamp glass (u .25-.375), both in the bottom quarter ----
def headA(d, w, h, im):   # modern: two projectors, chrome bowl, LED daytime strip along the top
    rr(d, [0, 0, w - 1, h - 1], 12, fill=(40, 42, 46, 255)); d.rectangle([4, 8, w - 5, h - 9], fill=(70, 74, 80, 255))
    for cx in (40, 82):
        d.ellipse([cx - 15, h / 2 - 14, cx + 15, h / 2 + 16], fill=(190, 194, 200, 255)); d.ellipse([cx - 9, h / 2 - 8, cx + 9, h / 2 + 10], fill=(232, 238, 246, 255)); d.ellipse([cx - 4, h / 2 - 3, cx + 4, h / 2 + 5], fill=(250, 252, 255, 255))
    d.polygon([(6, 6), (w - 8, 6), (w - 14, 12), (12, 12)], fill=(250, 250, 255, 255)); d.rectangle([104, 18, w - 6, h - 16], fill=(230, 150, 40, 255))
def headAL(d, w, h, im):
    for cx in (40, 82): d.ellipse([cx - 10, h / 2 - 9, cx + 10, h / 2 + 11], fill=(255, 250, 236))
    d.polygon([(6, 6), (w - 8, 6), (w - 14, 12), (12, 12)], fill=(255, 255, 255))
def headB(d, w, h, im):   # square multi-reflector
    rr(d, [0, 0, w - 1, h - 1], 6, fill=(150, 156, 164, 255))
    for i in range(0, 92, 8):
        for j in range(6, h - 6, 8): d.rectangle([6 + i, j, 12 + i, j + 6], fill=(200 + (i + j) % 40, 206 + (i * 3) % 30, 214, 255))
    d.ellipse([36, h / 2 - 14, 64, h / 2 + 14], fill=(240, 244, 250, 255)); d.rectangle([100, 8, w - 6, h - 9], fill=(232, 148, 40, 255))
def headBL(d, w, h, im): d.ellipse([38, h / 2 - 12, 62, h / 2 + 12], fill=(255, 246, 230)); d.rectangle([8, 8, 96, 12], fill=(120, 116, 110))
def headC(d, w, h, im):   # round sealed beam, as on trucks, buses and three-wheelers
    d.rectangle([0, 0, w, h], fill=(160, 164, 170, 255)); d.ellipse([w / 2 - 30, 2, w / 2 + 30, h - 3], fill=(210, 214, 220, 255))
    for k in range(-30, 31, 6): d.line([(w / 2 + k, 6), (w / 2 + k, h - 7)], fill=(235, 238, 244, 255))
    d.ellipse([w / 2 - 9, h / 2 - 9, w / 2 + 9, h / 2 + 9], fill=(250, 252, 255, 255))
def headCL(d, w, h, im): d.ellipse([w / 2 - 22, 10, w / 2 + 22, h - 11], fill=(255, 244, 224))
def headD(d, w, h, im):   # thin LED blade of a sports car
    d.rectangle([0, 0, w, h], fill=(20, 22, 26, 255)); d.polygon([(4, 20), (w - 6, 10), (w - 6, 18), (4, 28)], fill=(250, 252, 255, 255))
    for cx in (44, 70, 96): d.rectangle([cx - 8, 34, cx + 8, 48], fill=(200, 210, 224, 255))
def headDL(d, w, h, im): d.polygon([(4, 20), (w - 6, 10), (w - 6, 18), (4, 28)], fill=(255, 255, 255)); [d.rectangle([cx - 6, 36, cx + 6, 46], fill=(255, 248, 236)) for cx in (44, 70, 96)]
for i, (f, fl) in enumerate([(headA, headAL), (headB, headBL), (headC, headCL), (headD, headDL)]): panel('head' + 'ABCD'[i], 128, 768 + i * 64, 128, 64, f, .04, .2, fl)
def tailA(d, w, h, im):   # LED bar and blocks
    rr(d, [0, 0, w - 1, h - 1], 8, fill=(110, 12, 12, 255)); d.rectangle([4, 10, w - 5, 16], fill=(240, 40, 34, 255))
    for x in range(10, w - 10, 14): d.rectangle([x, 26, x + 9, 40], fill=(200, 24, 20, 255))
    d.rectangle([w - 40, 44, w - 8, 54], fill=(236, 236, 236, 255)); d.rectangle([8, 44, 40, 54], fill=(240, 140, 20, 255))
def tailAL(d, w, h, im):
    d.rectangle([4, 10, w - 5, 16], fill=(255, 40, 30))
    for x in range(10, w - 10, 14): d.rectangle([x, 26, x + 9, 40], fill=(200, 20, 12))
def tailB(d, w, h, im):   # tall cluster with rings
    d.rectangle([0, 0, w, h], fill=(120, 14, 14, 255))
    for cx in (30, 64, 98): d.ellipse([cx - 14, h / 2 - 14, cx + 14, h / 2 + 14], fill=(210, 30, 26, 255), outline=(250, 70, 60, 255), width=3)
    d.rectangle([0, h - 12, w, h], fill=(230, 230, 230, 255))
def tailBL(d, w, h, im): [d.ellipse([cx - 14, h / 2 - 14, cx + 14, h / 2 + 14], outline=(255, 40, 30), width=5) for cx in (30, 64, 98)]
def tailC(d, w, h, im):   # truck block: red, amber, white
    d.rectangle([0, 0, w, h], fill=(30, 30, 32, 255)); d.rectangle([4, 4, 44, h - 5], fill=(240, 130, 20, 255)); d.rectangle([46, 4, 90, h - 5], fill=(200, 22, 18, 255)); d.rectangle([92, 4, w - 5, h - 5], fill=(236, 236, 236, 255))
def tailCL(d, w, h, im): d.rectangle([46, 4, 90, h - 5], fill=(255, 30, 20))
def tailD(d, w, h, im):   # round, for three-wheelers and bikes
    d.rectangle([0, 0, w, h], fill=(60, 10, 10, 255)); d.ellipse([w / 2 - 26, 4, w / 2 + 26, h - 5], fill=(220, 30, 24, 255)); d.ellipse([w / 2 - 12, h / 2 - 12, w / 2 + 12, h / 2 + 12], fill=(250, 70, 60, 255))
def tailDL(d, w, h, im): d.ellipse([w / 2 - 24, 6, w / 2 + 24, h - 7], fill=(255, 34, 22))
for i, (f, fl) in enumerate([(tailA, tailAL), (tailB, tailBL), (tailC, tailCL), (tailD, tailDL)]): panel('tail' + 'ABCD'[i], 256, 768 + i * 64, 128, 64, f, .05, .1, fl)
col.save(OUT + '/atlas.png'); orm.save(OUT + '/orm.png'); emi.save(OUT + '/lights.png')
# ---- paint shading: a grey ramp (u = brightness) for baked shade and panel lines, and the rickshaw hood pattern ----
P = Image.new('L', (256, 256), 255); dp = ImageDraw.Draw(P)
for x in range(256): dp.line([(x, 0), (x, 31)], fill=x)
for y in range(64, 192, 16): dp.rectangle([0, y, 127, y + 3], fill=150); dp.rectangle([0, y + 7, 127, y + 8], fill=205)
for x in range(0, 128, 16):
    for y in range(64, 192, 16): dp.polygon([(x + 8, y + 5), (x + 12, y + 10), (x + 8, y + 15), (x + 4, y + 10)], fill=175)
P.save(OUT + '/paint.png')
json.dump({'sw': SW, 'panel': PN, 'size': S, 'ramp': [0, 0, 256, 32], 'hood': [0, 64, 128, 192], 'psize': 256}, open(OUT + '/atlas.json', 'w'))
print(len(SW), 'swatches', len(PN), 'panels')
