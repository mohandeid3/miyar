# -*- coding: utf-8 -*-
"""Part 4: irrigation and cutting-tool redraws."""
import math
from style import GREEN, GREEN_D, GREEN_M, GOLD, RED, RED_D, TERRA, SALMON, BLUE, SAND, CREAM, INK
from illus import REG, reg, B


@reg('drip_tape')
def t_driptape3(b, v=0):
    b.rrect(90, 540, 700, 96, 14, INK)
    for i in range(5):
        b.rrect(150 + i * 130, 570, 60, 20, 8, CREAM)
    for i in range(3):
        r = 120 - i * 34
        b.d.arc([b.p(790 - r, 588 - r), b.p(790 + r, 588 + r)], 270, 90,
                fill=INK, width=int(30 * b.s))
    for i in range(4):
        b.poly([(200 + i * 150, 700), (232 + i * 150, 760), (168 + i * 150, 760)], BLUE)


@reg('emitter')
def t_emitter3(b, v=0):
    b.rrect(90, 400, 820, 84, 40, INK)
    b.rrect(430, 470, 140, 170, 22, GREEN)
    b.rect(452, 510, 96, 50, CREAM)
    b.poly([(500, 660), (548, 762), (452, 762)], BLUE)
    for x in (200, 800):
        b.circle(x, 442, 18, CREAM)


@reg('sickle')
def t_sickle3(b, v=0):
    b.circle(500, 540, 270, (178, 186, 196))
    b.circle(566, 484, 250, CREAM)
    b.line([(300, 760), (250, 900)], (150, 110, 70), 40)
    b.circle(300, 760, 26, (150, 110, 70))
