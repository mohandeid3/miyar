# -*- coding: utf-8 -*-
"""Miyar packet style system: palette, type, folk pattern vocabulary, icons."""
import os, re, math, random
from PIL import Image, ImageDraw, ImageFont

BRAND = '/downloads/brand/Miyar-Brand-Identity'
FDIR = BRAND + '/03-typography/'
LOGO = BRAND + '/01-logo/png/logo-mark-2000.png'

# palette sampled from the user's own packet (image-44265dd0.jpg)
CREAM = (242, 238, 229)
CREAM2 = (244, 239, 230)
INK = (35, 43, 30)
GREEN = (59, 76, 42)
GREEN_D = (46, 61, 33)
GREEN_M = (92, 130, 69)
OLIVE = (110, 127, 78)
GOLD = (230, 157, 54)
RED = (223, 50, 36)
RED_D = (187, 31, 42)
TERRA = (210, 89, 46)
SALMON = (240, 96, 72)
BLUE = (97, 166, 207)
SAND = (223, 211, 191)

F_BOLD = FDIR + 'IBMPlexSansArabic-Bold.ttf'
F_SEMI = FDIR + 'IBMPlexSansArabic-SemiBold.ttf'
F_MED = FDIR + 'IBMPlexSansArabic-Medium.ttf'
F_REG = FDIR + 'IBMPlexSansArabic-Regular.ttf'
F_RUQAA = FDIR + 'ArefRuqaa-Bold.ttf'

_fc = {}


def font(path, size):
    k = (path, size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]


_NUM = re.compile(r'([A-Za-z0-9][A-Za-z0-9.%+\-]*)')


def shape(txt):
    """wrap latin/number runs in isolates so digits keep their order in RTL text"""
    return _NUM.sub('\u2066\\1\u2069', txt)


def tw(txt, f):
    """advance width of shaped RTL text"""
    b = f.getbbox(shape(txt), direction='rtl', language='ar')
    return b[2] - b[0]


def text(d, xy, txt, f, fill, anchor='mm'):
    d.text(xy, shape(txt), font=f, fill=fill, anchor=anchor, direction='rtl', language='ar')


def fit(txt, path, max_w, size, min_size=10):
    while size > min_size and tw(txt, font(path, size)) > max_w:
        size -= 1
    return font(path, size)


def wrap(txt, f, max_w):
    """greedy Arabic word wrap using shaped widths"""
    words, lines, cur = txt.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if tw(t, f) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


_logo = {}


def logo(w):
    if w not in _logo:
        im = Image.open(LOGO).convert('RGBA')
        h = int(im.height * w / im.width)
        _logo[w] = im.resize((w, h), Image.LANCZOS)
    return _logo[w]


def paste_logo(im, cx, y, w):
    lg = logo(w)
    im.paste(lg, (int(cx - w / 2), int(y)), lg)
    return lg.height


# ---------------------------------------------------------------- pattern blocks
def _box(d, x, y, w, h, c):
    d.rectangle([x, y, x + w, y + h], fill=c)


def p_arcs(d, x, y, w, h, rng):
    """concentric arcs, quarter turn"""
    cx, cy = x, y + h
    R = max(w, h)
    n = 4
    for i in range(n):
        r = R * (1 - i * 0.22)
        d.arc([cx - r, cy - r, cx + r, cy + r], 270, 360, fill=GOLD, width=max(2, int(R * 0.055)))


def p_grid(d, x, y, w, h, rng):
    """outlined stepped grid of gold cells"""
    cw = w / 3.0
    rows = int(h // cw) + 1
    lw = max(2, int(cw * 0.07))
    for r in range(rows):
        for c in range(3):
            if r >= rows - 1 and c > 1:
                continue
            d.rectangle([x + c * cw, y + r * cw, x + (c + 1) * cw, y + (r + 1) * cw],
                        outline=GOLD, width=lw)


def p_leafpair(d, x, y, w, h, rng):
    """pointed leaf with a centre vein, two green tones"""
    leaf(d, x + w * .5, y + h * .5, w * .78, h * .96, 0, GREEN, vein=GREEN_D)
    leaf(d, x + w * .5, y + h * .5, w * .34, h * .80, 0, GREEN_M)


def p_halfcircle(d, x, y, w, h, rng):
    r = min(w, h) * 0.52
    c = rng.choice([TERRA, RED_D, GOLD, GREEN_M])
    d.pieslice([x + w * 0.5 - r, y + h * 0.55 - r, x + w * 0.5 + r, y + h * 0.55 + r],
               180, 360, fill=c)


def p_circlecircle(d, x, y, w, h, rng):
    r = min(w, h) * 0.46
    cx, cy = x + w * 0.5, y + h * 0.5
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=GOLD, width=max(3, int(r * 0.16)))
    r2 = r * 0.5
    d.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], fill=GOLD)


def p_filledgrid(d, x, y, w, h, rng):
    """2x2 blocks in palette colours"""
    cols = [GREEN, GOLD, RED, TERRA, RED_D, OLIVE, GREEN_M]
    rng.shuffle(cols)
    cw, ch = w / 2.0, h / 2.0
    for r in range(2):
        for c in range(2):
            _box(d, x + c * cw, y + r * ch, cw, ch, cols[(r * 2 + c) % len(cols)])


def p_diagsplit(d, x, y, w, h, rng):
    a, b = rng.choice([(TERRA, RED), (RED_D, GOLD), (GREEN, GOLD), (GOLD, TERRA)])
    d.polygon([(x, y), (x + w, y), (x, y + h)], fill=a)
    d.polygon([(x + w, y), (x + w, y + h), (x, y + h)], fill=b)


def p_stripes(d, x, y, w, h, rng):
    n = 5
    bw = w / (n * 2 - 1)
    for i in range(n):
        d.rectangle([x + i * 2 * bw, y, x + (i * 2 + 1) * bw, y + h], fill=rng.choice([GOLD, RED, TERRA]))


def p_arch(d, x, y, w, h, rng):
    r = w * 0.5
    d.rectangle([x, y + h * 0.55, x + w, y + h], fill=GREEN_D)
    d.pieslice([x, y + h * 0.55 - r, x + w, y + h * 0.55 + r], 180, 360, fill=GOLD)


def p_diamond(d, x, y, w, h, rng):
    cx, cy = x + w * 0.5, y + h * 0.5
    s = min(w, h) * 0.42
    d.polygon([(cx, cy - s), (cx + s, cy), (cx, cy + s), (cx - s, cy)], fill=rng.choice([GOLD, RED, GREEN]))


def p_tri_corner(d, x, y, w, h, rng, flip=1):
    a, b = rng.choice([(GREEN, RED), (RED_D, GOLD), (GREEN, TERRA)])
    if flip > 0:
        d.polygon([(x, y), (x + w, y), (x, y + h)], fill=a)
        d.polygon([(x + w, y), (x + w, y + h * 0.55), (x + w * 0.45, y)], fill=b)
    else:
        d.polygon([(x + w, y), (x + w, y + h), (x, y)], fill=a)
        d.polygon([(x, y), (x + w * 0.55, y), (x, y + h * 0.55)], fill=b)


def p_dots(d, x, y, w, h, rng):
    r = min(w, h) * 0.075
    for r_ in range(3):
        for c in range(2):
            cx = x + w * (0.32 + c * 0.36)
            cy = y + h * (0.2 + r_ * 0.3)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=rng.choice([RED, GOLD, GREEN]))


def leaf(d, cx, cy, w, h, ang=0, col=GREEN, vein=None):
    """pointed leaf: two mirrored halves, drawn as a polygon"""
    pts_l, pts_r, n = [], [], 22
    for i in range(n + 1):
        t = i / n
        yy = cy - h / 2 + h * t
        wid = math.sin(math.pi * t) ** 0.75 * w / 2
        pts_l.append((cx - wid, yy))
        pts_r.append((cx + wid, yy))
    poly = pts_l + pts_r[::-1]
    if ang:
        a = math.radians(ang)
        poly = [((px - cx) * math.cos(a) - (py - cy) * math.sin(a) + cx,
                 (px - cx) * math.sin(a) + (py - cy) * math.cos(a) + cy) for px, py in poly]
    d.polygon(poly, fill=col)
    if vein:
        d.line([(cx, cy - h / 2 + h * .06), (cx, cy + h / 2 - h * .06)],
               fill=vein, width=max(2, int(w * .07)))


BLOCKS = [p_arcs, p_grid, p_leafpair, p_circlecircle, p_halfcircle, p_filledgrid,
          p_diagsplit, p_stripes, p_arch, p_diamond, p_dots, p_grid, p_arcs, p_leafpair]
WEIGHTS = [3, 3, 2, 3, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2]


def column(d, x, y0, y1, w, seed, side=1):
    """vertical stack of folk blocks down one edge of the panel"""
    rng = random.Random(seed)
    y = y0
    first = True
    while y < y1 - 60:
        hgt = rng.choice([w * .95, w * 1.2, w * .8, w * 1.45, w * .62])
        if y + hgt > y1:
            hgt = y1 - y
        if hgt < w * .45:
            break
        ww = w if rng.random() < .55 else w * .72
        xx = x if side > 0 else x + (w - ww)
        if first:
            p_tri_corner(d, xx, y, ww, min(hgt, ww * 1.05), rng, flip=side)
        else:
            fn = rng.choices(BLOCKS, WEIGHTS)[0]
            fn(d, xx, y, ww, hgt, rng)
        y += hgt + rng.choice([14, 18, 24, 30])
        first = False


def row_band(d, x0, x1, y, h, seed):
    """horizontal folk band, used as a footer decoration"""
    rng = random.Random(seed)
    x = x0
    while x < x1 - 30:
        w = rng.choice([h * 1.1, h * 1.6, h * .9])
        if x + w > x1:
            w = x1 - x
        if w < h * .4:
            break
        fn = rng.choices([p_diagsplit, p_filledgrid, p_leafpair, p_circlecircle, p_arch,
                          p_diamond, p_stripes], [2, 2, 2, 2, 1, 1, 1])[0]
        fn(d, x, y, w, h, rng)
        x += w + rng.choice([0, 10, 16])


# ---------------------------------------------------------------- icons
def ico_sun(d, cx, cy, r, col=GOLD):
    d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], fill=col)
    for i in range(8):
        a = math.radians(i * 45 + 22.5)
        x1, y1 = cx + math.cos(a) * r * .72, cy + math.sin(a) * r * .72
        x2, y2 = cx + math.cos(a) * r * 1.0, cy + math.sin(a) * r * 1.0
        d.line([x1, y1, x2, y2], fill=col, width=max(3, int(r * .16)))


def ico_drop(d, cx, cy, r, col=BLUE):
    d.polygon([(cx, cy - r), (cx + r * .62, cy + r * .18), (cx + r * .5, cy + r * .62),
               (cx, cy + r * .82), (cx - r * .5, cy + r * .62), (cx - r * .62, cy + r * .18)], fill=col)
    d.ellipse([cx - r * .3, cy + r * .1, cx + r * .02, cy + r * .5], fill=(255, 255, 255, 70))


def ico_sprout(d, cx, cy, r):
    d.pieslice([cx - r * .78, cy + r * .12, cx + r * .78, cy + r * 1.1], 0, 180, fill=TERRA)
    d.line([(cx, cy + r * .25), (cx, cy - r * .35)], fill=GREEN_D, width=max(2, int(r * .16)))
    leaf(d, cx - r * .40, cy - r * .30, r * .70, r * .95, -40, GREEN)
    leaf(d, cx + r * .40, cy - r * .30, r * .70, r * .95, 40, GREEN_M)


def ico_leafpair(d, cx, cy, r, c1=GREEN, c2=RED):
    leaf(d, cx - r * .22, cy, r * .55, r * .95, -25, c1)
    leaf(d, cx + r * .22, cy, r * .55, r * .95, 25, c2)


def chevron(d, x, y, w, h, flip=1):
    """folk motif used at the ends of the icon strip"""
    s = h
    if flip > 0:
        d.polygon([(x, y), (x + s, y), (x, y + h)], fill=TERRA)
        d.polygon([(x + s, y), (x + s, y + h), (x, y + h)], fill=RED_D)
        leaf(d, x + s + 24, y + h * .30, s * .50, s * .60, -28, GREEN_M)
        leaf(d, x + s + 24, y + h * .72, s * .50, s * .60, 28, GREEN)
        d.polygon([(x + s + 66, y + h * .10), (x + s + 66, y + h * .90), (x + s + 8, y + h * .5)], fill=GOLD)
    else:
        d.polygon([(x + w, y), (x + w - s, y), (x + w, y + h)], fill=TERRA)
        d.polygon([(x + w - s, y), (x + w - s, y + h), (x + w, y + h)], fill=RED_D)
        leaf(d, x + w - s - 24, y + h * .30, s * .50, s * .60, 28, GREEN_M)
        leaf(d, x + w - s - 24, y + h * .72, s * .50, s * .60, -28, GREEN)
        d.polygon([(x + w - s - 66, y + h * .10), (x + w - s - 66, y + h * .90), (x + w - s - 8, y + h * .5)], fill=GOLD)
