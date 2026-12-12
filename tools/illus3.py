# -*- coding: utf-8 -*-
"""Part 3: clearer redraws that override weaker illustrations."""
import math
from style import (GREEN, GREEN_D, GREEN_M, OLIVE, GOLD, RED, RED_D, TERRA,
                   SALMON, BLUE, SAND, CREAM, INK)
from illus import REG, reg, B


def capsule(b, cx, cy, w, h, col):
    r = w / 2
    b.circle(cx, cy - h / 2 + r, r, col)
    b.circle(cx, cy + h / 2 - r, r, col)
    b.rect(cx - r, cy - h / 2 + r, w, h - w, col)


@reg('cucumber', 'zucchini')
def t_cucumber2(b, v=0):
    for (cx, cy, ln, w, c1, c2) in [(430, 560, 720, 210, GREEN_M, GREEN),
                                    (660, 700, 620, 175, GREEN, GREEN_D)]:
        capsule(b, cx, cy, w, ln, c1)
        for k in (-0.26, 0, 0.26):
            b.line([(cx + w * k, cy - ln * .34), (cx + w * k * 1.1, cy + ln * .34)], c2, 9)
        b.rect(cx - 16, cy - ln / 2 - 34, 32, 46, GREEN_D)
    b.leaf(350, 300, 170, 260, -50, GREEN_M)


@reg('bean_pod')
def t_bean2(b, v=0):
    for (cx, cy, ln) in [(400, 560, 700), (665, 660, 620)]:
        capsule(b, cx, cy, 190, ln, GREEN_M)
        for k in range(4):
            b.ell(cx, cy - ln * .30 + k * ln * .20, 62, 48, (162, 190, 128))
        b.poly([(cx - 40, cy - ln / 2 - 40), (cx + 40, cy - ln / 2 - 40), (cx, cy - ln / 2 + 40)], GREEN_D)
    b.leaf(330, 300, 160, 240, -40, GREEN)


@reg('broadbean')
def t_broadbean2(b, v=0):
    capsule(b, 500, 600, 340, 700, GREEN_M)
    for k in range(3):
        b.ell(500, 420 + k * 180, 118, 88, (176, 198, 140))
        b.circle(500, 420 + k * 180, 26, GREEN_D)
    b.poly([(430, 270), (570, 270), (500, 200)], GREEN_D)
    b.leaf(340, 380, 160, 250, -40, GREEN)


@reg('clover')
def t_clover2(b, v=0):
    for i, (cx, cy) in enumerate([(420, 520), (640, 560), (530, 800)]):
        for a in (0, 120, 240):
            b.leaf(cx + math.cos(math.radians(a - 90)) * 95, cy + math.sin(math.radians(a - 90)) * 95,
                   190, 210, a, GREEN_M if i % 2 else GREEN)
        b.circle(cx, cy, 34, GREEN_D)
    b.line([(530, 620), (530, 900)], GREEN_D, 14)


@reg('drip_tape')
def t_driptape2(b, v=0):
    for i in range(3):
        b.d.arc([b.p(300 - i * 26, 460 - i * 26), b.p(700 + i * 26, 820 + i * 26)], 0, 360,
                fill=INK, width=int(44 * b.s))
    for i in range(6):
        a = math.radians(i * 60 + 10)
        b.circle(500 + math.cos(a) * 240, 640 + math.sin(a) * 240, 20, CREAM)
    for i in range(3):
        b.circle(420 + i * 90, 900, 26, BLUE)
        b.poly([(420 + i * 90, 830), (446 + i * 90, 880), (394 + i * 90, 880)], BLUE)


@reg('emitter')
def t_emitter2(b, v=0):
    b.rect(120, 430, 760, 90, INK)
    b.rrect(380, 500, 240, 200, 30, INK)
    b.rect(430, 560, 140, 60, CREAM)
    b.poly([(500, 700), (546, 800), (454, 800)], BLUE)
    for x in (200, 700):
        b.circle(x, 475, 22, CREAM)


@reg('filter')
def t_filter2(b, v=0):
    b.rrect(360, 320, 280, 560, 26, CREAM)
    b.rect(360, 320, 280, 70, BLUE)
    b.rect(360, 810, 280, 70, BLUE)
    for i in range(6):
        b.line([(390, 430 + i * 60), (610, 430 + i * 60)], SAND, 10)
    for i in range(4):
        b.line([(410 + i * 60, 400), (410 + i * 60, 800)], SAND, 8)


@reg('mask')
def t_mask2(b, v=0):
    b.rrect(320, 400, 360, 340, 80, SAND)
    for i in range(3):
        b.line([(330, 470 + i * 80), (670, 470 + i * 80)], (200, 186, 162), 8)
    b.line([(330, 480), (170, 410)], (198, 184, 162), 26)
    b.line([(670, 480), (830, 410)], (198, 184, 162), 26)
    b.rect(320, 400, 360, 30, (204, 190, 166))


@reg('sickle')
def t_sickle2(b, v=0):
    a, c = b.p(240, 300), b.p(860, 900)
    b.d.arc([a, c], 190, 330, fill=(178, 186, 196), width=int(46 * b.s))
    b.d.arc([b.p(300, 360), b.p(800, 840)], 190, 330, fill=CREAM, width=int(20 * b.s))
    b.line([(690, 690), (740, 900)], (150, 110, 70), 34)


@reg('spray_gun')
def t_spraygun2(b, v=0):
    b.rrect(300, 400, 340, 130, 40, GOLD)
    b.line([(640, 465), (820, 465)], (110, 118, 128), 40)
    b.circle(830, 465, 34, (110, 118, 128))
    b.line([(380, 530), (330, 720)], (110, 118, 128), 40)
    b.rrect(420, 520, 120, 90, 18, GOLD)
    b.line([(500, 300), (500, 400)], (110, 118, 128), 26)
    for i in range(3):
        b.circle(880 + i * 30, 400 - i * 20, 12, BLUE)


@reg('hydroponic')
def t_hydro2(b, v=0):
    b.rect(460, 300, 80, 620, (170, 178, 188))
    for i in range(4):
        y = 340 + i * 160
        b.ell(500, y, 210, 60, CREAM)
        b.ell(500, y - 8, 170, 40, (210, 220, 205))
        for a in (-1, 0, 1):
            b.leaf(500 + a * 80, y - 70, 90, 150, a * 30, GREEN_M if a else GREEN)
    b.ell(500, 920, 150, 40, (170, 178, 188))


@reg('led_lamp')
def t_led2(b, v=0):
    b.circle(500, 500, 200, (246, 214, 120))
    b.circle(500, 500, 130, (250, 236, 180))
    b.rrect(430, 690, 140, 130, 14, (170, 178, 188))
    for i in range(3):
        b.line([(430, 720 + i * 34), (570, 720 + i * 34)], (140, 148, 158), 8)
    for a in (-40, -20, 0, 20, 40):
        r = math.radians(a)
        b.line([(500 + math.sin(r) * 230, 500 - math.cos(r) * 230),
                (500 + math.sin(r) * 320, 500 - math.cos(r) * 320)], (246, 214, 120), 16)


@reg('box_small')
def t_boxsmall2(b, v=0):
    b.poly([(320, 420), (680, 420), (680, 800), (320, 800)], (222, 206, 182))
    b.poly([(320, 420), (500, 350), (680, 420), (500, 480)], (236, 222, 200))
    b.rect(320, 620, 360, 40, GREEN_M)
    b.rect(420, 520, 160, 80, CREAM)


@reg('foam_tray')
def t_foamtray2(b, v=0):
    b.rrect(240, 430, 520, 360, 18, (238, 232, 218))
    for r in range(2):
        for c in range(3):
            b.rrect(290 + c * 160, 470 + r * 170, 130, 140, 10, SAND)
            b.circle(355 + c * 160, 540 + r * 170, 26, GREEN_M)


@reg('goggles')
def t_goggles2(b, v=0):
    b.rrect(240, 410, 520, 240, 100, (120, 128, 140))
    b.rrect(290, 450, 190, 160, 70, BLUE)
    b.rrect(520, 450, 190, 160, 70, BLUE)
    b.line([(240, 500), (140, 440)], (120, 128, 140), 26)
    b.line([(760, 500), (860, 440)], (120, 128, 140), 26)
