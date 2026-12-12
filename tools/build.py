# -*- coding: utf-8 -*-
"""Render Miyar product packets (front + back) for the whole catalog."""
import json, os, re, csv
from PIL import Image, ImageDraw
import style as S
import illus, illus2, illus3, illus4  # noqa: F401  (registers illustrators)
from illus import REG, B
import content as C

DPI = 300
W, H = 1063, 1417          # 9 x 12 cm at 300 dpi
OUT = '/downloads/miyar-packets'
PNG = OUT + '/png'
CATALOG = '/downloads/Agri-Store-Catalog-400-Products-0ede8687.json'

AR2LAT = {ord(c): str(i) for i, c in enumerate('٠١٢٣٤٥٦٧٨٩')}


def lat(s):
    return str(s).translate(AR2LAT)


def draw_name(p):
    return p['name'].split(' - ')[0].strip()


def unit_line(p):
    u = p['unit'].strip()
    m = re.search(r'([\d.]+)\s*(جم|كجم|لتر|مل)', u)
    if m:
        word = 'الوزن الصافي' if m.group(2) in ('جم', 'كجم') else 'الحجم الصافي'
        return '%s: %s %s' % (word, m.group(1), m.group(2))
    m = re.search(r'([\d]+)\s*(بذرة|بذور)', u)
    if m:
        return 'العدد: %s بذرة' % m.group(1)
    if u in ('قطعة', 'شتلة', 'زوج', 'طقم', 'لفة', 'بالة', 'عبوة'):
        return 'الوحدة: %s' % u
    return 'العبوة: %s' % u


def illus_for(p):
    name = p['name']
    words = set(name.replace('(', ' ').replace(')', ' ').split())
    for kw, ill in C.RULES:
        if len(kw) <= 4:
            if kw in words or ('ال' + kw) in words:
                return ill
        elif kw in name:
            return ill
    return C.CAT_DEFAULT[p['category']]


POTTY = ('pot_plastic', 'pot_clay', 'planter_box', 'hanger', 'tray', 'jiffy', 'grow_bag')


def container_for(p, ill):
    cat, unit = p['category'], p['unit']
    if cat == 'تربة وبيئات زراعة وأصص' and ill in POTTY:
        return 'tag'
    if cat in ('أسمدة ومغذيات', 'مبيدات ومكافحة آفات') and ('لتر' in unit or 'مل' in unit):
        return 'bottle'
    if cat == 'مبيدات ومكافحة آفات' and ('كيس' in unit or 'جم' in unit):
        return 'sack'
    return C.CONTAINER[cat]


# ---------------------------------------------------------------- frames
def frame_packet(d):
    d.rectangle([0, 0, W, 46], fill=S.GOLD)
    return (0, 52, W, H - 8)


def frame_sack(d):
    d.rectangle([0, 0, W, H], fill=S.CREAM2)
    d.polygon([(0, 74), (86, 106), (86, H - 44), (0, H - 12)], fill=(226, 218, 203))
    d.polygon([(W, 74), (W - 86, 106), (W - 86, H - 44), (W, H - 12)], fill=(226, 218, 203))
    d.rectangle([0, 0, W, 62], fill=(206, 192, 168))
    for i in range(9):
        d.line([(40 + i * 120, 16), (40 + i * 120, 46)], fill=(170, 156, 132), width=4)
    d.rectangle([0, 62, W, 72], fill=(188, 172, 148))
    return (96, 88, W - 96, H - 40)


def frame_bottle(d):
    d.rectangle([0, 0, W, H], fill=(58, 86, 56))
    d.rounded_rectangle([W / 2 - 118, 0, W / 2 + 118, 74], radius=16, fill=(44, 66, 42))
    d.polygon([(W / 2 - 200, 150), (W / 2 + 200, 150), (W / 2 + 260, 236), (W / 2 - 260, 236)],
              fill=(58, 86, 56))
    d.rounded_rectangle([58, 214, W - 58, H - 38], radius=36, fill=S.CREAM2)
    return (100, 256, W - 100, H - 80)


def frame_tag(d):
    d.rectangle([0, 0, W, H], fill=S.SAND)
    d.rounded_rectangle([40, 34, W - 40, H - 34], radius=46, fill=S.CREAM2)
    d.ellipse([W / 2 - 25, 58, W / 2 + 25, 108], fill=S.SAND)
    d.ellipse([W / 2 - 25, 58, W / 2 + 25, 108], outline=(198, 184, 162), width=4)
    d.line([(W / 2, 58), (W / 2 - 46, 4)], fill=(198, 184, 162), width=6)
    d.line([(W / 2, 58), (W / 2 + 46, 4)], fill=(198, 184, 162), width=6)
    return (86, 122, W - 86, H - 62)


def frame_box(d):
    d.rectangle([0, 0, W, H], fill=S.CREAM2)
    d.polygon([(0, 0), (W, 0), (W, 92), (W / 2, 128), (0, 92)], fill=(228, 220, 205))
    d.rectangle([0, 0, W, 50], fill=S.GOLD)
    d.line([(0, 92), (W / 2, 128), (W, 92)], fill=(198, 184, 162), width=5)
    d.polygon([(0, 128), (24, 148), (24, H - 26), (0, H)], fill=(230, 222, 208))
    return (112, 150, W - 112, H - 40)


FRAMES = {'packet': frame_packet, 'sack': frame_sack, 'bottle': frame_bottle,
          'tag': frame_tag, 'box': frame_box}


# ---------------------------------------------------------------- front
def variant(p):
    return sum(ord(c) for c in p['subcategory']) % 4


def render_front(p, ill, kind, seed):
    im = Image.new('RGB', (W, H), S.CREAM2)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = FRAMES[kind](d)
    cw = x1 - x0
    cx = (x0 + x1) / 2
    colw = int(cw * 0.165)
    inner_w = cw - 2 * colw - 24

    S.column(d, x0, y0 + 2, y1 - 150, colw, seed, side=1)
    S.column(d, x1 - colw, y0 + 2, y1 - 150, colw, seed + 977, side=-1)

    lw = min(inner_w, int(cw * 0.86))
    lh = S.paste_logo(im, cx, y0 + 10, lw)
    d = ImageDraw.Draw(im)

    ny = y0 + lh + 108
    nm = draw_name(p)
    f = S.fit(nm, S.F_BOLD, inner_w * 0.97, 96, 26)
    S.text(d, (cx, ny), nm, f, S.GREEN)
    S.text(d, (cx, ny + 62), C.BENEFIT[p['category']], S.font(S.F_REG, 29), S.INK)
    S.text(d, (cx, ny + 102), unit_line(p), S.font(S.F_REG, 29), S.INK)

    iy0 = ny + 146
    iy1 = y1 - 168
    b = B(d, x0 + colw * 0.5, iy0, cw - colw, iy1 - iy0)
    REG[ill](b, variant(p))

    sy = y1 - 78
    S.chevron(d, 4, sy - 50, 176, 100, flip=1)
    S.chevron(d, W - 180, sy - 50, 176, 100, flip=-1)
    for i, fn in enumerate((S.ico_sun, S.ico_drop, S.ico_sprout)):
        fn(d, cx - 124 + i * 124, sy, 40)
    return im


# ---------------------------------------------------------------- back
def render_back(p, ill, kind, seed):
    im = Image.new('RGB', (W, H), S.CREAM2)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = FRAMES[kind](d)
    cw = x1 - x0
    cx = (x0 + x1) / 2
    cat = p['category']

    lh = S.paste_logo(im, cx, y0 + 8, int(cw * 0.34))
    d = ImageDraw.Draw(im)

    by = y0 + lh + 22
    d.rounded_rectangle([x0 + 4, by, x1 - 4, by + 88], radius=14, fill=S.GREEN)
    nm = draw_name(p)
    S.text(d, (cx, by + 44), nm, S.fit(nm, S.F_SEMI, cw - 70, 40, 18), S.CREAM2)

    chip = 236
    REG[ill](B(d, x0 + 6, by + 116, chip, chip), variant(p))

    head = C.HEAD[cat]
    S.text(d, (x1 - 6, by + 130), head, S.font(S.F_BOLD, 33), S.GREEN, anchor='rm')
    d.line([(x0 + chip + 34, by + 156), (x1 - 8, by + 156)], fill=S.GOLD, width=4)

    fst = S.font(S.F_REG, 24)
    yy = by + 180
    tw = cw - chip - 96
    for i, st in enumerate(C.STEPS[cat]):
        lines = S.wrap(st, fst, tw)
        d.ellipse([x1 - 44, yy - 2, x1 - 2, yy + 40], fill=S.GOLD)
        S.text(d, (x1 - 23, yy + 19), str(i + 1), S.font(S.F_BOLD, 24), S.CREAM2)
        for ln in lines:
            S.text(d, (x1 - 58, yy + 16), ln, fst, S.INK, anchor='rm')
            yy += 33
        yy += 14
    steps_end = max(yy, by + 116 + chip) + 26

    # specs
    labels = C.SPEC_LABELS[cat]
    if cat in ('بذور خضروات', 'بذور أعلاف ومحاصيل حقلية'):
        crop = next((k for k in C.CROP if k in p['name']), None)
        depth, space, germ = C.CROP.get(crop, ('1 سم', '20 سم', '7-10 أيام'))
        vals = (depth, space, germ, 'مصر: سبتمبر-أكتوبر / فبراير-مارس')
    elif cat == 'شتلات ونباتات':
        age = re.search(r'سن\s*(\d+)', p['name'])
        vals = ('سن %s يوم' % age.group(1) if age else 'شتلة جاهزة',
                'فور الوصول', 'شمس كاملة إلى نصف ظل', 'مصر: سبتمبر-أكتوبر / فبراير-مارس')
    else:
        vals = C.SPEC_VALUES[cat]

    rowh = 52
    need_specs = 4 * rowh + 18
    desc = p['description'].strip()
    fd = S.font(S.F_REG, 23)
    dlines = S.wrap(desc, fd, cw - 60)
    need_desc = 74 + len(dlines) * 34
    budget = (y1 - 186) - (steps_end + 10)
    show_desc = True
    if budget < need_specs + 40 + need_desc:
        show_desc = False
        if budget < need_specs + 20:
            rowh = max(40, int((budget - 30) / 4))
            need_specs = 4 * rowh + 18
    sy = steps_end + 10
    d.rounded_rectangle([x0 + 4, sy, x1 - 4, sy + need_specs], radius=12, fill=(246, 243, 236))
    for i in range(4):
        ry = sy + 10 + i * rowh
        S.text(d, (x1 - 26, ry + 17), labels[i], S.font(S.F_SEMI, 23), S.GREEN, anchor='rm')
        S.text(d, (x0 + 30, ry + 17), lat(vals[i]), S.font(S.F_REG, 23), S.INK, anchor='lm')
        if i < 3:
            d.line([(x0 + 26, ry + rowh - 8), (x1 - 26, ry + rowh - 8)], fill=(228, 220, 205), width=2)

    if show_desc:
        dy = sy + need_specs + 40
        d.rounded_rectangle([x0 + 4, dy, x1 - 4, dy + need_desc], radius=12,
                            outline=(226, 218, 203), width=3)
        S.text(d, (x1 - 26, dy + 28), 'عن المنتج', S.font(S.F_SEMI, 22), S.GOLD, anchor='rm')
        for i, ln in enumerate(dlines):
            S.text(d, (x1 - 26, dy + 68 + i * 34), ln, fd, S.INK, anchor='rm')

    S.row_band(d, x0 + 4, x1 - 4, y1 - 176, 60, seed + 31)

    fy = y1 - 96
    d.rounded_rectangle([x0 + 4, fy, x0 + 240, fy + 56], radius=12, fill=S.GREEN)
    S.text(d, (x0 + 122, fy + 28), p['sku'], S.font(S.F_SEMI, 25), S.CREAM2)
    S.text(d, (x1 - 8, fy + 4), 'معيار · منتجات زراعية وزراعة منزلية',
           S.font(S.F_REG, 23), S.INK, anchor='rm')
    S.text(d, (x1 - 8, fy + 34), 'العبوة: ' + p['unit'], S.font(S.F_REG, 23), S.INK, anchor='rm')
    return im


def main(limit=None):
    os.makedirs(PNG, exist_ok=True)
    prods = json.load(open(CATALOG))['products']
    if limit:
        prods = prods[:limit]
    rows = []
    for p in prods:
        ill = illus_for(p)
        kind = container_for(p, ill)
        seed = p['id'] * 7919
        fp = '%s/%s-front.png' % (PNG, p['sku'])
        bp = '%s/%s-back.png' % (PNG, p['sku'])
        if not (os.path.exists(fp) and os.path.exists(bp)):
            render_front(p, ill, kind, seed).save(fp, dpi=(DPI, DPI))
            render_back(p, ill, kind, seed).save(bp, dpi=(DPI, DPI))
        rows.append((p['sku'], p['name'], p['category'], kind, ill))
    if not limit:
        with open(OUT + '/mapping.csv', 'w', newline='', encoding='utf-8') as fh:
            wr = csv.writer(fh)
            wr.writerow(['sku', 'name', 'category', 'container', 'illustration'])
            wr.writerows(rows)
    print('rendered', len(rows), 'products')


if __name__ == '__main__':
    main()
