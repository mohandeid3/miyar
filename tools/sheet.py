# -*- coding: utf-8 -*-
"""Build the 12-design preview contact sheet."""
import json
from PIL import Image, ImageDraw
import style as S
import content as C
import build as Bd

OUT = '/downloads/miyar-packets'
PNG = OUT + '/png'
CAT = '/downloads/Agri-Store-Catalog-400-Products-0ede8687.json'

PICK = ['AG-0001', 'AG-0010', 'AG-0042', 'AG-0085', 'AG-0104', 'AG-0117',
        'AG-0145', 'AG-0161', 'AG-0197', 'AG-0245', 'AG-0287', 'AG-0349']


def main():
    ps = {p['sku']: p for p in json.load(open(CAT))['products']}
    cols, rows = 4, 3
    tw, th = 470, 627
    pad, cap = 22, 92
    head = 150
    W = cols * tw + pad * (cols + 1)
    H = head + rows * (th + cap) + pad
    sheet = Image.new('RGB', (W, H), S.CREAM)
    d = ImageDraw.Draw(sheet)
    d.rectangle([0, 0, W, 12], fill=S.GOLD)
    S.paste_logo(sheet, W / 2, 18, 190)
    d = ImageDraw.Draw(sheet)
    S.text(d, (W / 2, 122), 'معيار — معاينة ١٢ تصميم من الكتالوج',
           S.font(S.F_SEMI, 34), S.GREEN)
    for i, sku in enumerate(PICK):
        p = ps[sku]
        c, r = i % cols, i // cols
        x = pad + c * (tw + pad)
        y = head + r * (th + cap)
        im = Image.open('%s/%s-front.png' % (PNG, sku)).convert('RGB')
        im = im.resize((tw, th), Image.LANCZOS)
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + tw, y + th], outline=(214, 204, 184), width=2)
        S.text(d, (x + tw - 6, y + th + 26), p['sku'], S.font(S.F_SEMI, 21), S.GOLD, anchor='rm')
        S.text(d, (x + tw - 6, y + th + 58), p['name'].split(' - ')[0],
               S.fit(p['name'].split(' - ')[0], S.F_REG, tw - 90, 22, 13), S.INK, anchor='rm')
        S.text(d, (x + 6, y + th + 26), Bd.container_for(p, Bd.illus_for(p)), S.font(S.F_REG, 18),
               S.OLIVE, anchor='lm')
    sheet.save(OUT + '/preview-12-designs.png', dpi=(200, 200))
    print('preview', sheet.size)


if __name__ == '__main__':
    main()
