# -*- coding: utf-8 -*-
"""Flat folk illustration library, drawn in a 1000x1000 unit box."""
import math
from style import (GREEN, GREEN_D, GREEN_M, OLIVE, GOLD, RED, RED_D, TERRA,
                   SALMON, BLUE, SAND, CREAM, INK)

REG = {}


class B:
    def __init__(self, d, x, y, w, h):
        self.d, self.x, self.y = d, x, y
        self.s = min(w, h) / 1000.0
        self.ox = x + (w - 1000 * self.s) / 2
        self.oy = y + (h - 1000 * self.s) / 2

    def p(self, ux, uy):
        return (self.ox + ux * self.s, self.oy + uy * self.s)

    def poly(self, pts, col):
        self.d.polygon([self.p(*q) for q in pts], fill=col)

    def rect(self, x, y, w, h, col):
        a, b = self.p(x, y), self.p(x + w, y + h)
        self.d.rectangle([a, b], fill=col)

    def rrect(self, x, y, w, h, r, col, outline=None, width=0):
        a, b = self.p(x, y), self.p(x + w, y + h)
        self.d.rounded_rectangle([a, b], radius=r * self.s, fill=col, outline=outline, width=width)

    def circle(self, cx, cy, r, col):
        a = self.p(cx - r, cy - r)
        b = self.p(cx + r, cy + r)
        self.d.ellipse([a, b], fill=col)

    def ell(self, cx, cy, rx, ry, col, a0=None, a1=None, width=0):
        a = self.p(cx - rx, cy - ry)
        b = self.p(cx + rx, cy + ry)
        if a0 is None:
            self.d.ellipse([a, b], fill=col)
        else:
            self.d.arc([a, b], a0, a1, fill=col, width=max(2, int(width * self.s)))

    def pie(self, cx, cy, rx, ry, a0, a1, col):
        a = self.p(cx - rx, cy - ry)
        b = self.p(cx + rx, cy + ry)
        self.d.pieslice([a, b], a0, a1, fill=col)

    def line(self, pts, col, w):
        self.d.line([self.p(*q) for q in pts], fill=col, width=max(2, int(w * self.s)),
                    joint='curve')

    def leaf(self, cx, cy, w, h, ang=0, col=GREEN, vein=None):
        pts_l, pts_r, n = [], [], 16
        for i in range(n + 1):
            t = i / n
            yy = cy - h / 2 + h * t
            wid = math.sin(math.pi * t) ** 0.7 * w / 2
            pts_l.append((cx - wid, yy))
            pts_r.append((cx + wid, yy))
        poly = pts_l + pts_r[::-1]
        if ang:
            a = math.radians(ang)
            poly = [((px - cx) * math.cos(a) - (py - cy) * math.sin(a) + cx,
                     (px - cx) * math.sin(a) + (py - cy) * math.cos(a) + cy) for px, py in poly]
        self.poly(poly, col)
        if vein:
            self.line([(cx, cy - h / 2 + h * .1), (cx, cy + h / 2 - h * .1)], vein, w * .07)


def reg(*names):
    def deco(fn):
        for n in names:
            REG[n] = fn
        return fn
    return deco


# ------------------------------------------------------------------ vegetables
def fruit(b, cx, cy, r, col, shade, light):
    b.circle(cx + r * .10, cy + r * .12, r, shade)
    b.circle(cx - r * .04, cy - r * .05, r * .98, col)
    b.ell(cx - r * .34, cy - r * .40, r * .26, r * .17, light)


@reg('tomato')
def t_tomato(b, v=0):
    fruit(b, 420, 590, 300, RED, RED_D, SALMON)
    fruit(b, 700, 630, 225, RED, RED_D, SALMON)
    for a in (-150, -118, -86, -54, -22):
        b.leaf(420 + math.cos(math.radians(a)) * 74, 300 + math.sin(math.radians(a)) * 58,
               58, 165, a + 90, GREEN)
    b.circle(420, 300, 46, GREEN_D)
    b.circle(800, 850, 152, SALMON)
    b.circle(800, 850, 122, RED)
    for i in range(6):
        a = i * 60 + 15
        b.circle(800 + math.cos(math.radians(a)) * 64, 850 + math.sin(math.radians(a)) * 64, 15, GOLD)


@reg('cherry_tomato')
def t_cherry(b, v=0):
    for (cx, cy, r) in [(360, 640, 185), (640, 580, 165), (520, 850, 160), (770, 800, 125)]:
        fruit(b, cx, cy, r, RED, RED_D, SALMON)
        b.circle(cx, cy - r * .92, r * .22, GREEN)
    b.line([(520, 420), (520, 300), (620, 258)], GREEN_D, 16)
    b.leaf(470, 350, 200, 300, -30, GREEN_M)


@reg('cucumber', 'zucchini')
def t_cucumber(b, v=0):
    for i, (cx, cy, ang, ln) in enumerate([(470, 560, -18, 720), (640, 720, 12, 640)]):
        w = 190 - i * 30
        b.leaf(cx, cy, w, ln, ang, GREEN_M if i else GREEN)
        b.leaf(cx, cy, w * .55, ln * .8, ang, GREEN if i else GREEN_M)
    b.leaf(430, 350, 150, 240, -50, GREEN_D)


@reg('pepper_sweet')
def t_pepper(b, v=0):
    for i, (cx, cy, col) in enumerate([(400, 620, RED), (650, 640, GOLD), (530, 810, GREEN_M)]):
        b.rrect(cx - 150, cy - 210, 300, 420, 130, col)
        b.rect(cx - 150, cy - 40, 300, 120, tuple(max(0, c - 30) for c in col))
        b.circle(cx - 70, cy - 120, 34, CREAM)
        b.rect(cx - 40, cy - 260, 80, 70, GREEN_D)
    b.leaf(520, 300, 130, 200, 0, GREEN)


@reg('pepper_hot')
def t_chili(b, v=0):
    for i, (cx, ang, col) in enumerate([(380, -18, RED), (520, -4, RED_D), (660, 12, RED), (800, 26, TERRA)]):
        b.leaf(cx, 620, 130 - i * 10, 620, ang, col)
        b.leaf(cx, 330, 60, 150, ang + 20, GREEN)
    b.line([(380, 330), (860, 360)], GREEN, 18)


@reg('eggplant')
def t_eggplant(b, v=0):
    for i, (cx, cy, col) in enumerate([(430, 620, (74, 48, 92)), (690, 660, (58, 38, 76))]):
        b.ell(cx, cy, 175, 260, col)
        b.pie(cx, cy, 175, 260, 20, 160, (52, 33, 68))
        b.circle(cx - 70, cy - 110, 40, (128, 96, 150))
        b.poly([(cx - 80, cy - 240), (cx + 80, cy - 240), (cx, cy - 330)], GREEN)
        b.leaf(cx, cy - 300, 90, 190, 0, GREEN_M)


@reg('pumpkin')
def t_pumpkin(b, v=0):
    for dx, col in [(-230, TERRA), (0, GOLD), (230, TERRA)]:
        b.ell(500 + dx, 620, 190, 300, col)
    b.rect(470, 260, 60, 120, GREEN_D)
    b.leaf(600, 280, 220, 300, 30, GREEN)


@reg('cabbage')
def t_cabbage(b, v=0):
    b.circle(500, 600, 330, GREEN_M)
    b.circle(500, 600, 265, (150, 180, 120))
    b.circle(500, 600, 190, (190, 210, 160))
    for a in range(0, 360, 60):
        b.leaf(500 + math.cos(math.radians(a)) * 210, 600 + math.sin(math.radians(a)) * 210,
               140, 300, a - 90, GREEN)
    b.circle(500, 600, 80, (205, 220, 175))


@reg('cauliflower')
def t_cauliflower(b, v=0):
    for a in range(0, 360, 45):
        b.leaf(500 + math.cos(math.radians(a)) * 210, 640 + math.sin(math.radians(a)) * 190,
               170, 330, a - 90, GREEN)
    b.circle(500, 560, 250, CREAM)
    for (dx, dy, r) in [(-120, -40, 90), (120, -40, 90), (0, 60, 100), (0, -140, 85)]:
        b.circle(500 + dx, 560 + dy, r, (250, 246, 235))


@reg('broccoli')
def t_broccoli(b, v=0):
    b.rect(440, 560, 120, 300, GREEN_M)
    b.rrect(360, 620, 60, 160, 20, GREEN_M)
    for (dx, dy, r) in [(-160, 420, 140), (0, 380, 165), (170, 430, 135), (-80, 520, 130), (100, 530, 125)]:
        b.circle(500 + dx, dy, r, GREEN_D)
    b.circle(380, 330, 60, GREEN_M)
    b.circle(600, 400, 45, GREEN_M)


@reg('okra')
def t_okra(b, v=0):
    for i, (cx, cy, ang) in enumerate([(380, 560, -22), (520, 620, -6), (660, 660, 12), (800, 690, 28)]):
        b.leaf(cx, cy, 150, 560, ang, GREEN_M)
        b.leaf(cx, cy - 40, 90, 400, ang, GREEN)
        b.poly([(cx - 70, cy - 290), (cx + 70, cy - 290), (cx, cy - 370)], GREEN_D)
    b.line([(330, 300), (830, 350)], GREEN, 16)


@reg('bean_pod')
def t_bean(b, v=0):
    for i, (cx, ang) in enumerate([(400, -14), (620, 4), (820, 22)]):
        b.leaf(cx, 600, 200, 700, ang, GREEN_M if i % 2 else GREEN)
        for k in range(4):
            yy = 600 - 240 + k * 160
            b.circle(cx, yy, 42, GREEN_D)
    b.leaf(500, 300, 160, 260, -40, GREEN)


@reg('broadbean')
def t_broadbean(b, v=0):
    b.leaf(500, 620, 420, 720, 0, GREEN_M)
    for i in range(3):
        for k in range(3):
            b.circle(400 + k * 110, 460 + i * 150, 52, (176, 190, 130))
    b.leaf(500, 240, 200, 240, 0, GREEN)


@reg('peas')
def t_peas(b, v=0):
    for i, (cx, ang) in enumerate([(420, -12), (660, 10)]):
        b.leaf(cx, 600, 230, 620, ang, GREEN)
        for k in range(5):
            b.circle(cx, 380 + k * 115, 46, (150, 185, 110))
    b.line([(420, 300), (700, 320)], GREEN_D, 14)


@reg('lettuce', 'leafy')
def t_lettuce(b, v=0):
    for a in range(0, 360, 40):
        b.leaf(500 + math.cos(math.radians(a)) * 200, 620 + math.sin(math.radians(a)) * 180,
               190, 400, a - 90, GREEN_M if a % 80 else GREEN)
    b.circle(500, 620, 190, (168, 196, 128))
    b.circle(500, 620, 110, (196, 216, 160))


@reg('herb_bunch')
def t_herbs(b, v=0):
    for i, ang in enumerate([-30, -10, 10, 30]):
        cx = 500 + (i - 1.5) * 90
        b.line([(cx, 880), (cx + ang * 6, 420)], GREEN_D, 14)
        for k in range(3):
            b.leaf(cx + ang * 4, 440 + k * 120, 130, 210, ang + (18 if k % 2 else -18),
                   GREEN_M if k % 2 else GREEN)
    b.rrect(380, 780, 240, 150, 40, TERRA)


@reg('leek')
def t_leek(b, v=0):
    for i, cx in enumerate([400, 520, 640]):
        b.leaf(cx, 560, 120, 640, (i - 1) * 10, GREEN_M if i % 2 else GREEN)
        b.rect(cx - 40, 760, 80, 160, CREAM)
    b.line([(380, 800), (660, 800)], GREEN, 10)


@reg('onion')
def t_onion(b, v=0):
    b.ell(500, 640, 300, 280, TERRA)
    b.pie(500, 640, 300, 280, 30, 150, (186, 74, 38))
    for dx in (-90, 0, 90):
        b.line([(500 + dx, 400), (500 + dx * 1.5, 330)], GREEN_D, 14)
    b.ell(430, 560, 70, 40, (232, 150, 100))


@reg('carrot')
def t_carrot(b, v=0):
    b.poly([(360, 300), (640, 300), (520, 900)], TERRA)
    for k in range(5):
        b.line([(400 + k * 5, 420 + k * 110), (600 - k * 5, 420 + k * 110)], (186, 74, 38), 8)
    for ang in (-40, -15, 15, 40):
        b.leaf(500 + ang * 3, 260, 110, 320, ang, GREEN)


@reg('radish')
def t_radish(b, v=0):
    b.ell(500, 680, 230, 250, RED)
    b.pie(500, 680, 230, 250, 0, 180, (236, 236, 228))
    b.line([(500, 430), (500, 350)], GREEN_D, 12)
    for ang in (-30, 0, 30):
        b.leaf(500 + ang * 2, 300, 100, 220, ang, GREEN)


@reg('beet')
def t_beet(b, v=0):
    b.poly([(320, 620), (680, 620), (560, 900), (440, 900)], RED_D)
    b.ell(500, 600, 190, 160, RED_D)
    b.line([(500, 440), (500, 300)], GREEN_D, 16)
    for ang in (-45, -15, 15, 45):
        b.leaf(500 + ang * 3, 300, 120, 300, ang, GREEN_M)


@reg('watermelon')
def t_watermelon(b, v=0):
    b.pie(500, 620, 340, 340, 180, 360, GREEN)
    b.pie(500, 620, 340, 340, 180, 360, GREEN_D)
    b.pie(500, 600, 290, 290, 180, 360, CREAM)
    b.pie(500, 590, 250, 250, 180, 360, SALMON)
    b.pie(500, 585, 210, 210, 180, 360, RED)
    for i in range(5):
        a = 200 + i * 35
        b.circle(500 + math.cos(math.radians(a)) * 130, 585 + math.sin(math.radians(a)) * 130, 14, INK)


@reg('melon')
def t_melon(b, v=0):
    b.circle(500, 600, 310, (200, 190, 120))
    for i in range(5):
        b.ell(500 + (i - 2) * 110, 600, 26, 300, (150, 145, 80))
    b.circle(400, 500, 60, (230, 225, 170))


@reg('corn')
def t_corn(b, v=0):
    b.ell(500, 600, 150, 330, GOLD)
    for r in range(5):
        for c in range(3):
            b.circle(440 + c * 60, 400 + r * 100, 22, (246, 190, 90))
    for ang in (-30, 30):
        b.leaf(500 + ang * 3, 640, 200, 520, ang, GREEN)
    b.poly([(470, 250), (530, 250), (500, 180)], GREEN_D)


@reg('wheat', 'grains')
def t_wheat(b, v=0):
    for i, cx in enumerate([420, 500, 580]):
        b.line([(cx, 900), (cx, 420)], GREEN_M, 12)
        for k in range(5):
            yy = 420 + k * 70
            b.leaf(cx - 42, yy, 80, 150, -32, GOLD)
            b.leaf(cx + 42, yy, 80, 150, 32, GOLD)
        b.leaf(cx, 350, 60, 150, 0, GOLD)


@reg('clover')
def t_clover(b, v=0):
    for i, (cx, cy) in enumerate([(400, 520), (620, 560), (500, 780)]):
        for a in range(0, 360, 90):
            b.leaf(cx + math.cos(math.radians(a)) * 80, cy + math.sin(math.radians(a)) * 80,
                   170, 200, a - 90, GREEN_M if i % 2 else GREEN)
        b.circle(cx, cy, 40, GREEN_D)


@reg('sorghum')
def t_sorghum(b, v=0):
    for i, cx in enumerate([440, 520, 600]):
        b.line([(cx, 900), (cx, 480)], GREEN_M, 12)
        for k in range(6):
            b.circle(cx + (k % 2 - .5) * 40, 480 - k * 55, 34, (168, 92, 60))
    b.leaf(480, 620, 200, 320, -35, GREEN)


@reg('sunflower')
def t_sunflower(b, v=0):
    for a in range(0, 360, 30):
        b.leaf(500 + math.cos(math.radians(a)) * 210, 520 + math.sin(math.radians(a)) * 210,
               130, 260, a - 90, GOLD)
    b.circle(500, 520, 150, (120, 76, 44))
    b.line([(500, 700), (500, 940)], GREEN, 20)
    b.leaf(380, 800, 180, 320, -40, GREEN)


@reg('peanut')
def t_peanut(b, v=0):
    for i, (cx, cy) in enumerate([(430, 560), (620, 720), (560, 400)]):
        b.circle(cx - 45, cy, 90, (206, 172, 120))
        b.circle(cx + 45, cy + 10, 95, (196, 160, 110))
        b.circle(cx - 45, cy - 30, 30, (226, 196, 150))


@reg('sesame')
def t_sesame(b, v=0):
    b.ell(500, 640, 260, 240, (196, 176, 120))
    b.ell(500, 620, 200, 180, CREAM)
    for i in range(12):
        a = i * 30
        b.circle(500 + math.cos(math.radians(a)) * 140, 620 + math.sin(math.radians(a)) * 120, 18, (168, 148, 96))


@reg('seeds_bowl')
def t_seeds_bowl(b, v=0):
    b.pie(500, 620, 300, 220, 0, 180, SAND)
    b.ell(500, 620, 300, 90, (206, 190, 160))
    for i in range(9):
        a = i * 40
        b.ell(500 + math.cos(math.radians(a)) * 150, 600 + math.sin(math.radians(a)) * 50, 40, 26,
              GOLD if i % 2 else TERRA)
