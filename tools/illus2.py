# -*- coding: utf-8 -*-
"""Part 2 of the illustration library: plants, sacks, liquids, tools, irrigation, packaging."""
import math
from style import (GREEN, GREEN_D, GREEN_M, OLIVE, GOLD, RED, RED_D, TERRA,
                   SALMON, BLUE, SAND, CREAM, INK)
from illus import REG, reg, B


# ------------------------------------------------------------------ plants
@reg('seedling')
def t_seedling(b, v=0):
    b.poly([(330, 620), (670, 620), (610, 900), (390, 900)], TERRA)
    b.rect(330, 600, 340, 50, (186, 74, 38))
    b.line([(500, 600), (500, 380)], GREEN_D, 18)
    b.leaf(410, 380, 180, 300, -38, GREEN_M)
    b.leaf(590, 380, 180, 300, 38, GREEN)
    b.leaf(500, 300, 130, 200, 0, GREEN_M)


@reg('sapling')
def t_sapling(b, v=0):
    b.poly([(350, 640), (650, 640), (600, 900), (400, 900)], SAND)
    b.line([(500, 640), (500, 330)], GREEN_D, 22)
    b.line([(500, 470), (400, 380)], GREEN_D, 14)
    b.line([(500, 430), (610, 350)], GREEN_D, 14)
    for (cx, cy, r, c) in [(380, 330, 130, GREEN), (620, 300, 150, GREEN_M), (500, 200, 160, GREEN)]:
        b.circle(cx, cy, r, c)
    for (cx, cy) in [(380, 300), (640, 330), (520, 180)]:
        b.circle(cx, cy, 34, RED)


@reg('potted_plant')
def t_potted(b, v=0):
    b.poly([(340, 620), (660, 620), (610, 900), (390, 900)], TERRA)
    b.rect(340, 600, 320, 46, (186, 74, 38))
    for a in range(0, 360, 45):
        b.leaf(500 + math.cos(math.radians(a)) * 120, 430 + math.sin(math.radians(a)) * 130,
               150, 340, a - 90, GREEN_M if a % 90 else GREEN)


@reg('succulent')
def t_succulent(b, v=0):
    b.poly([(360, 660), (640, 660), (600, 900), (400, 900)], SAND)
    for a in range(0, 360, 45):
        b.leaf(500 + math.cos(math.radians(a)) * 90, 560 + math.sin(math.radians(a)) * 90,
               110, 260, a - 90, (140, 172, 120))
    b.circle(500, 560, 70, (168, 196, 140))


@reg('vine')
def t_vine(b, v=0):
    b.line([(500, 900), (500, 300)], (120, 90, 60), 20)
    b.leaf(420, 400, 220, 300, -35, GREEN_M)
    b.leaf(590, 470, 220, 300, 35, GREEN)
    for (cx, cy) in [(360, 620), (430, 700), (330, 760), (450, 840)]:
        b.circle(cx, cy, 62, (110, 60, 110))
        b.circle(cx - 20, cy - 20, 18, (150, 100, 150))


@reg('flower')
def t_flower(b, v=0):
    for a in range(0, 360, 45):
        b.circle(500 + math.cos(math.radians(a)) * 150, 480 + math.sin(math.radians(a)) * 150, 105, RED)
    b.circle(500, 480, 105, RED_D)
    b.circle(500, 480, 60, GOLD)
    b.line([(500, 620), (500, 900)], GREEN, 18)
    b.leaf(420, 760, 160, 300, -35, GREEN_M)


@reg('palm')
def t_palm(b, v=0):
    b.rect(460, 560, 80, 340, (140, 104, 66))
    for ang in (-70, -45, -20, 20, 45, 70):
        b.leaf(500 + ang * 5, 430, 160, 520, ang, GREEN if ang % 2 else GREEN_M)
    b.circle(500, 520, 60, GREEN_D)


@reg('tree_fruit')
def t_tree(b, v=0):
    b.rect(465, 620, 70, 280, (140, 104, 66))
    b.circle(500, 470, 260, GREEN)
    b.circle(380, 540, 150, GREEN_M)
    b.circle(620, 530, 160, GREEN_M)
    for (cx, cy) in [(400, 430), (560, 400), (500, 560), (620, 470)]:
        b.circle(cx, cy, 42, GOLD)


# ------------------------------------------------------------------ sacks & liquids
@reg('sack')
def t_sack(b, v=0):
    b.poly([(292, 340), (708, 340), (762, 850), (238, 850)], SAND)
    b.poly([(292, 340), (708, 340), (708, 430), (292, 430)], (204, 190, 166))
    b.poly([(292, 340), (330, 300), (670, 300), (708, 340)], (216, 202, 178))
    for i in range(5):
        b.line([(330 + i * 85, 316), (330 + i * 85, 348)], (176, 162, 138), 7)
    b.line([(300, 440), (300, 840)], (198, 184, 160), 10)
    b.line([(700, 440), (700, 840)], (198, 184, 160), 10)
    b.rrect(348, 470, 304, 240, 14, CREAM)
    acc = (GREEN, GOLD, TERRA, BLUE)[v % 4]
    for i in range(3):
        b.rect(390, 512 + i * 62, 220, 18, acc if i == 0 else (206, 196, 178))
    b.circle(500, 770, 44, acc)


@reg('sack_big')
def t_sack_big(b, v=0):
    b.poly([(260, 300), (740, 300), (800, 880), (200, 880)], (206, 192, 168))
    b.rect(260, 270, 480, 60, (188, 172, 148))
    b.rrect(300, 430, 400, 320, 18, CREAM)
    acc = (GREEN, GOLD, TERRA, BLUE)[v % 4]
    for i in range(8):
        b.circle(360 + (i % 4) * 95, 520 + (i // 4) * 110, 18, acc if i % 3 else GOLD)


@reg('bottle')
def t_bottle(b, v=0):
    b.rrect(400, 320, 200, 120, 24, (60, 90, 60))
    b.rrect(370, 430, 260, 470, 60, (78, 110, 74))
    b.rrect(390, 560, 220, 300, 24, CREAM)
    acc = (GOLD, TERRA, GREEN, RED)[v % 4]
    b.rect(390, 560, 220, 60, acc)
    b.circle(500, 700, 52, GREEN)


@reg('jerrycan')
def t_jerrycan(b, v=0):
    b.rrect(320, 380, 360, 520, 40, (78, 110, 74))
    b.rect(430, 300, 100, 90, (60, 90, 60))
    b.rect(330, 430, 60, 120, (60, 90, 60))
    b.rrect(360, 560, 280, 280, 24, CREAM)
    b.rect(360, 560, 280, 54, (TERRA, GOLD, GREEN, RED)[v % 4])


@reg('granules')
def t_granules(b, v=0):
    b.pie(500, 700, 340, 200, 0, 180, SAND)
    b.ell(500, 700, 340, 70, (206, 190, 160))
    for i in range(14):
        a = i * 26
        b.circle(500 + math.cos(math.radians(a)) * (60 + (i % 4) * 55),
                 690 + math.sin(math.radians(a)) * (30 + (i % 3) * 30), 26,
                 GOLD if i % 3 else TERRA)


@reg('liquid_drum')
def t_drum(b, v=0):
    b.rrect(330, 360, 340, 540, 30, (78, 110, 74))
    b.rect(430, 300, 140, 70, (60, 90, 60))
    b.rrect(360, 470, 280, 250, 18, CREAM)
    b.rect(360, 470, 280, 40, GOLD)


# ------------------------------------------------------------------ tools
@reg('pruner')
def t_pruner(b, v=0):
    b.poly([(500, 545), (455, 175), (498, 158), (536, 545)], (186, 194, 204))
    b.poly([(500, 545), (546, 158), (590, 178), (532, 545)], (150, 158, 170))
    b.poly([(500, 545), (566, 606), (612, 838), (548, 852)], RED)
    b.poly([(500, 545), (434, 606), (388, 838), (452, 852)], RED_D)
    b.circle(500, 540, 48, (104, 112, 122))
    b.circle(500, 540, 16, CREAM)


@reg('saw')
def t_saw(b, v=0):
    b.poly([(300, 420), (700, 380), (720, 520), (300, 560)], (170, 178, 188))
    for i in range(9):
        b.poly([(310 + i * 45, 560), (335 + i * 45, 560), (322 + i * 45, 610)], (140, 148, 158))
    b.rrect(560, 380, 240, 150, 30, TERRA)


@reg('sickle')
def t_sickle(b, v=0):
    a, c = b.p(300, 300), b.p(900, 900)
    b.d.arc([a, c], 200, 340, fill=(170, 178, 188), width=int(40 * b.s))
    b.rrect(600, 620, 120, 260, 26, TERRA)


@reg('hoe')
def t_hoe(b, v=0):
    b.line([(430, 260), (700, 880)], (140, 104, 66), 26)
    b.poly([(360, 300), (500, 250), (520, 400), (380, 430)], (140, 148, 158))


@reg('shovel')
def t_shovel(b, v=0):
    b.line([(500, 200), (500, 640)], (140, 104, 66), 30)
    b.poly([(380, 640), (620, 640), (560, 880), (440, 880)], (170, 178, 188))
    b.rect(430, 160, 140, 60, (110, 118, 128))


@reg('fork')
def t_fork(b, v=0):
    b.line([(500, 200), (500, 620)], (140, 104, 66), 30)
    for i in range(4):
        b.poly([(410 + i * 60, 620), (440 + i * 60, 620), (430 + i * 60, 860), (420 + i * 60, 860)],
               (170, 178, 188))
    b.rect(430, 160, 140, 60, (110, 118, 128))


@reg('rake')
def t_rake(b, v=0):
    b.line([(500, 180), (500, 700)], (140, 104, 66), 26)
    b.rect(320, 700, 360, 40, (170, 178, 188))
    for i in range(7):
        b.rect(330 + i * 50, 740, 16, 110, (170, 178, 188))


@reg('toolset')
def t_toolset(b, v=0):
    b.rrect(220, 420, 560, 420, 40, TERRA)
    b.rrect(260, 460, 480, 340, 26, CREAM)
    b.line([(360, 380), (330, 560)], (140, 148, 158), 30)
    b.line([(520, 380), (520, 560)], (140, 148, 158), 30)
    b.line([(680, 380), (700, 560)], (140, 148, 158), 30)


@reg('wheelbarrow')
def t_wheelbarrow(b, v=0):
    b.poly([(280, 420), (720, 420), (640, 680), (360, 680)], (110, 118, 128))
    b.circle(340, 780, 110, INK)
    b.circle(340, 780, 50, (170, 178, 188))
    b.line([(660, 640), (860, 520)], (140, 104, 66), 24)


@reg('watering_can')
def t_can(b, v=0):
    b.rrect(340, 420, 320, 380, 30, GREEN_M)
    b.line([(660, 500), (830, 380)], GREEN_M, 34)
    b.circle(830, 380, 50, GREEN_M)
    b.d.arc([b.p(400, 330), b.p(620, 520)], 180, 360, fill=GREEN_D, width=int(28 * b.s))
    for i in range(4):
        b.line([(820 + i * 8, 400), (860 + i * 8, 460)], BLUE, 10)


@reg('mower')
def t_mower(b, v=0):
    b.rrect(280, 480, 440, 240, 40, RED)
    b.line([(700, 520), (860, 300)], (110, 118, 128), 26)
    b.circle(360, 760, 90, INK)
    b.circle(640, 760, 70, INK)
    b.rect(320, 560, 180, 80, CREAM)


@reg('ladder')
def t_ladder(b, v=0):
    for dx in (0, 260):
        b.line([(320 + dx, 880), (400 + dx, 220)], (170, 178, 188), 26)
    for i in range(4):
        b.line([(340 + i * 12, 800 - i * 190), (600 + i * 12, 800 - i * 190)], (170, 178, 188), 22)


@reg('scale')
def t_scale(b, v=0):
    b.rrect(300, 520, 400, 260, 24, (110, 118, 128))
    b.rrect(340, 560, 320, 120, 16, CREAM)
    b.rect(380, 600, 240, 40, GREEN_M)
    b.rrect(320, 420, 360, 90, 20, (140, 148, 158))


@reg('gloves')
def t_gloves(b, v=0):
    for dx in (0, 240):
        b.rrect(300 + dx, 380, 180, 420, 50, GOLD)
        for i in range(3):
            b.rrect(300 + dx + 10 + i * 55, 320, 50, 120, 24, GOLD)
    b.rect(300, 620, 420, 60, TERRA)


@reg('mask')
def t_mask(b, v=0):
    b.rrect(300, 400, 400, 380, 90, CREAM)
    b.rect(300, 520, 400, 40, SAND)
    b.line([(300, 500), (180, 420)], CREAM, 24)
    b.line([(700, 500), (820, 420)], CREAM, 24)


@reg('goggles')
def t_goggles(b, v=0):
    b.rrect(260, 420, 480, 220, 90, (170, 178, 188))
    b.rrect(300, 450, 180, 160, 60, BLUE)
    b.rrect(520, 450, 180, 160, 60, BLUE)
    b.line([(260, 500), (150, 440)], (110, 118, 128), 20)


@reg('twine')
def t_twine(b, v=0):
    b.circle(500, 620, 250, (200, 176, 120))
    b.circle(500, 620, 120, CREAM)
    for i in range(3):
        b.d.arc([b.p(280 + i * 12, 400 + i * 12), b.p(720 - i * 12, 840 - i * 12)],
                200, 340, fill=(170, 148, 96), width=int(10 * b.s))


@reg('stakes')
def t_stakes(b, v=0):
    for dx in (-140, 0, 140):
        b.line([(500 + dx, 900), (500 + dx * 1.4, 240)], (170, 148, 96), 22)
    b.line([(380, 560), (620, 560)], GREEN, 16)


@reg('trellis')
def t_trellis(b, v=0):
    for i in range(4):
        b.line([(320 + i * 120, 880), (320 + i * 120, 240)], GREEN_M, 18)
    for i in range(4):
        b.line([(300, 300 + i * 180), (700, 300 + i * 180)], GREEN_M, 18)


@reg('shade_net')
def t_shade(b, v=0):
    b.rect(200, 300, 600, 520, (78, 110, 74))
    for i in range(7):
        b.line([(200 + i * 90, 300), (200 + i * 90, 820)], (110, 145, 105), 10)
        b.line([(200, 300 + i * 75), (800, 300 + i * 75)], (110, 145, 105), 10)


@reg('greenhouse')
def t_greenhouse(b, v=0):
    b.poly([(280, 820), (280, 480), (500, 280), (720, 480), (720, 820)], (150, 190, 190))
    b.line([(280, 480), (720, 480)], GREEN_M, 18)
    b.line([(500, 280), (500, 820)], GREEN_M, 14)
    b.rect(420, 660, 160, 160, (196, 216, 210))


@reg('drier')
def t_drier(b, v=0):
    b.rrect(300, 300, 400, 560, 26, (140, 148, 158))
    for i in range(3):
        b.rect(320, 340 + i * 170, 360, 60, CREAM)
    b.rect(400, 240, 200, 70, (110, 118, 128))


@reg('basket')
def t_basket(b, v=0):
    b.poly([(300, 480), (700, 480), (640, 820), (360, 820)], (200, 150, 90))
    for i in range(5):
        b.line([(320 + i * 90, 480), (360 + i * 70, 820)], (170, 124, 72), 10)
    b.d.arc([b.p(380, 300), b.p(620, 560)], 180, 360, fill=(170, 124, 72), width=int(22 * b.s))


@reg('bucket')
def t_bucket(b, v=0):
    b.poly([(340, 420), (660, 420), (610, 860), (390, 860)], GREEN_M)
    b.rect(340, 400, 320, 40, GREEN_D)
    b.d.arc([b.p(360, 280), b.p(640, 480)], 180, 360, fill=GREEN_D, width=int(20 * b.s))


@reg('syringe')
def t_syringe(b, v=0):
    b.rrect(420, 400, 160, 420, 16, CREAM)
    b.rect(420, 400, 160, 30, (170, 178, 188))
    b.rect(470, 300, 60, 100, (170, 178, 188))
    b.line([(500, 820), (500, 900)], (170, 178, 188), 16)
    for i in range(4):
        b.rect(430, 460 + i * 80, 60, 12, GREEN)


@reg('sprayer')
def t_sprayer(b, v=0):
    b.rrect(360, 380, 280, 480, 50, (78, 110, 74))
    b.rrect(400, 280, 120, 100, 20, (60, 90, 60))
    b.line([(640, 420), (800, 340)], (60, 90, 60), 22)
    b.circle(800, 340, 34, (60, 90, 60))
    b.rrect(390, 560, 220, 240, 16, CREAM)


@reg('trigger_spray')
def t_triggerspray(b, v=0):
    b.rrect(420, 420, 180, 420, 40, (78, 110, 74))
    b.rrect(440, 340, 100, 100, 16, (60, 90, 60))
    b.line([(480, 340), (620, 280)], (60, 90, 60), 20)
    b.rrect(430, 540, 160, 240, 14, CREAM)


# ------------------------------------------------------------------ irrigation
@reg('hose_coil')
def t_hose(b, v=0):
    for i in range(3):
        r = 300 - i * 70
        b.d.arc([b.p(500 - r, 620 - r), b.p(500 + r, 620 + r)], 0, 360,
                fill=(78, 110, 74) if i % 2 else GREEN_D, width=int(56 * b.s))
    b.line([(760, 620), (880, 480)], (78, 110, 74), 40)


@reg('drip_tape')
def t_driptape(b, v=0):
    for i in range(3):
        b.d.arc([b.p(340 - i * 20, 480 - i * 20), b.p(660 + i * 20, 800 + i * 20)], 0, 360,
                fill=INK if i % 2 else (60, 60, 60), width=int(46 * b.s))
    for i in range(6):
        b.circle(380 + i * 48, 620, 12, CREAM)


@reg('emitter')
def t_emitter(b, v=0):
    for (cx, cy) in [(400, 480), (620, 640), (420, 780)]:
        b.rrect(cx - 80, cy - 70, 160, 140, 24, INK)
        b.circle(cx, cy, 34, CREAM)
        b.line([(cx - 80, cy), (cx - 170, cy)], INK, 20)


@reg('valve')
def t_valve(b, v=0):
    b.circle(500, 620, 150, TERRA)
    b.line([(500, 470), (500, 300)], TERRA, 40)
    b.rect(420, 260, 160, 60, TERRA)
    b.circle(500, 620, 60, CREAM)


@reg('filter')
def t_filter(b, v=0):
    b.rrect(400, 380, 200, 460, 40, CREAM)
    b.rect(400, 380, 200, 60, BLUE)
    for i in range(5):
        b.line([(430, 480 + i * 60), (570, 480 + i * 60)], SAND, 14)


@reg('pump')
def t_pump(b, v=0):
    b.rrect(300, 480, 400, 320, 30, (110, 118, 128))
    b.circle(500, 640, 110, CREAM)
    b.circle(500, 640, 50, (110, 118, 128))
    b.rect(460, 400, 80, 90, (140, 148, 158))
    b.line([(700, 560), (840, 520)], (110, 118, 128), 30)


@reg('timer')
def t_timer(b, v=0):
    b.rrect(340, 380, 320, 420, 40, CREAM)
    b.circle(500, 560, 110, GREEN_M)
    b.circle(500, 560, 50, CREAM)
    b.rect(380, 700, 240, 40, SAND)
    b.line([(500, 380), (500, 320)], (110, 118, 128), 24)


@reg('sprinkler')
def t_sprinkler(b, v=0):
    b.rrect(440, 600, 120, 240, 16, GREEN_M)
    b.ell(500, 560, 240, 90, TERRA)
    for i in range(5):
        b.line([(500, 480), (500 - 260 + i * 130, 260)], BLUE, 14)


@reg('spray_gun')
def t_spraygun(b, v=0):
    b.rrect(360, 420, 300, 160, 30, GOLD)
    b.line([(660, 480), (820, 480)], (110, 118, 128), 40)
    b.line([(420, 560), (380, 720)], (110, 118, 128), 34)
    b.circle(820, 480, 40, (110, 118, 128))


# ------------------------------------------------------------------ pots & trays
@reg('pot_plastic')
def t_pot(b, v=0):
    b.poly([(320, 480), (680, 480), (620, 880), (380, 880)], TERRA)
    b.rect(300, 450, 400, 60, (186, 74, 38))
    b.ell(500, 480, 180, 40, (140, 100, 70))


@reg('pot_clay')
def t_pot_clay(b, v=0):
    b.poly([(340, 480), (660, 480), (600, 860), (400, 860)], (186, 120, 90))
    b.rect(320, 450, 360, 60, (160, 100, 74))
    b.rect(420, 700, 160, 30, (160, 100, 74))


@reg('planter_box')
def t_planter(b, v=0):
    b.rrect(220, 520, 560, 340, 24, TERRA)
    b.rect(200, 480, 600, 60, (186, 74, 38))
    for i in range(3):
        b.leaf(330 + i * 170, 420, 150, 220, 0, GREEN_M if i % 2 else GREEN)


@reg('hanger')
def t_hanger(b, v=0):
    b.d.arc([b.p(380, 200), b.p(620, 440)], 180, 360, fill=(170, 124, 72), width=int(18 * b.s))
    b.poly([(340, 440), (660, 440), (610, 760), (390, 760)], CREAM)
    for i in range(3):
        b.leaf(400 + i * 100, 380, 130, 240, 0, GREEN_M if i % 2 else GREEN)


@reg('tray')
def t_tray(b, v=0):
    b.rrect(220, 440, 560, 380, 20, INK)
    for r in range(3):
        for c in range(4):
            b.rrect(250 + c * 130, 470 + r * 110, 100, 84, 10, (60, 60, 60))
            b.circle(300 + c * 130, 512 + r * 110, 24, GREEN_M)


@reg('jiffy')
def t_jiffy(b, v=0):
    for i in range(3):
        for k in range(2):
            b.circle(380 + k * 240, 500 + i * 180, 100, (150, 110, 70))
            b.circle(380 + k * 240, 500 + i * 180, 60, GREEN_M)


@reg('grow_bag')
def t_growbag(b, v=0):
    b.rrect(300, 400, 400, 460, 24, INK)
    b.rect(300, 400, 400, 60, (50, 50, 50))
    b.circle(500, 600, 100, GREEN_M)
    b.leaf(430, 480, 110, 180, -30, GREEN)


@reg('net')
def t_net(b, v=0):
    b.rect(220, 320, 560, 520, CREAM)
    for i in range(8):
        b.line([(220 + i * 80, 320), (220 + i * 80, 840)], GREEN_M, 8)
        b.line([(220, 320 + i * 74), (780, 320 + i * 74)], GREEN_M, 8)


@reg('hydroponic')
def t_hydro(b, v=0):
    b.rect(500, 340, 60, 560, (170, 178, 188))
    for i in range(3):
        b.circle(500, 400 + i * 180, 130, CREAM)
        b.circle(500, 400 + i * 180, 60, GREEN_M)


@reg('led_lamp')
def t_led(b, v=0):
    b.rrect(380, 300, 240, 200, 40, (240, 220, 140))
    b.rect(470, 500, 60, 100, (170, 178, 188))
    for i in range(3):
        b.line([(400 + i * 100, 560), (380 + i * 120, 760)], (240, 220, 140), 12)


@reg('fan')
def t_fan(b, v=0):
    b.circle(500, 560, 260, (170, 178, 188))
    for i in range(3):
        b.pie(500, 560, 230, 230, i * 120, i * 120 + 100, CREAM)
    b.circle(500, 560, 60, (110, 118, 128))


@reg('sensor')
def t_sensor(b, v=0):
    b.rrect(400, 300, 200, 460, 24, CREAM)
    b.rrect(430, 360, 140, 120, 14, GREEN_M)
    b.line([(500, 760), (500, 900)], (170, 178, 188), 24)
    for i in range(4):
        b.rect(440, 520 + i * 50, 120, 18, SAND)


# ------------------------------------------------------------------ packaging
@reg('carton')
def t_carton(b, v=0):
    b.poly([(280, 420), (720, 420), (720, 800), (280, 800)], (200, 150, 90))
    b.poly([(280, 420), (500, 340), (720, 420), (500, 500)], (224, 178, 116))
    b.poly([(500, 500), (720, 420), (720, 800), (500, 880)], (176, 128, 76))
    b.rect(330, 560, 120, 120, CREAM)


@reg('crate')
def t_crate(b, v=0):
    b.poly([(260, 460), (740, 460), (680, 820), (320, 820)], TERRA)
    for i in range(4):
        b.line([(280 + i * 10, 520 + i * 90), (720 - i * 10, 520 + i * 90)], (176, 70, 40), 22)
    b.rect(250, 430, 500, 40, (186, 74, 38))


@reg('mesh_bag')
def t_meshbag(b, v=0):
    b.rrect(340, 380, 320, 480, 80, (150, 190, 160))
    for i in range(6):
        b.line([(340 + i * 60, 400), (340 + i * 60, 840)], (110, 145, 115), 8)
        b.line([(360, 400 + i * 80), (640, 400 + i * 80)], (110, 145, 115), 8)
    for i in range(3):
        b.circle(430 + i * 70, 620, 44, GOLD)


@reg('sticker')
def t_sticker(b, v=0):
    b.circle(500, 600, 260, CREAM)
    b.d.arc([b.p(240, 340), b.p(760, 860)], 0, 360, fill=GREEN, width=int(20 * b.s))
    b.circle(500, 600, 120, GOLD)


@reg('tape')
def t_tape(b, v=0):
    b.circle(500, 600, 260, (200, 150, 90))
    b.circle(500, 600, 90, CREAM)
    b.line([(760, 600), (900, 560)], (200, 150, 90), 40)


@reg('foam_tray')
def t_foamtray(b, v=0):
    b.rrect(260, 440, 480, 340, 18, CREAM)
    for r in range(2):
        for c in range(3):
            b.rrect(300 + c * 150, 480 + r * 160, 120, 130, 10, SAND)


@reg('sealer')
def t_sealer(b, v=0):
    b.rrect(280, 480, 440, 200, 30, (110, 118, 128))
    b.rect(280, 460, 440, 40, (140, 148, 158))
    b.line([(720, 560), (860, 480)], (110, 118, 128), 26)


@reg('net_cover')
def t_netcover(b, v=0):
    b.rect(240, 300, 520, 560, (150, 190, 160))
    for i in range(7):
        b.line([(240 + i * 74, 300), (240 + i * 74, 860)], (110, 145, 115), 8)
        b.line([(240, 300 + i * 80), (760, 300 + i * 80)], (110, 145, 115), 8)


@reg('box_wood')
def t_woodbox(b, v=0):
    b.poly([(260, 460), (740, 460), (740, 800), (260, 800)], (150, 110, 70))
    for i in range(4):
        b.line([(260, 500 + i * 80), (740, 500 + i * 80)], (120, 86, 54), 12)
    b.rect(260, 430, 480, 40, (170, 126, 82))


@reg('green_wall')
def t_greenwall(b, v=0):
    b.rect(220, 320, 560, 520, (110, 145, 115))
    for i in range(5):
        b.circle(300 + i * 100, 420, 70, GREEN_M if i % 2 else GREEN)
        b.circle(350 + i * 100, 620, 70, GREEN if i % 2 else GREEN_M)


@reg('box_small')
def t_boxsmall(b, v=0):
    b.rrect(320, 420, 360, 380, 20, CREAM)
    b.rect(320, 420, 360, 70, GREEN_M)
    b.circle(500, 620, 90, GOLD)


@reg('apron')
def t_apron(b, v=0):
    b.poly([(360, 320), (640, 320), (700, 860), (300, 860)], GREEN_M)
    b.line([(380, 320), (330, 200)], GREEN_D, 18)
    b.line([(620, 320), (670, 200)], GREEN_D, 18)
    b.rrect(430, 560, 140, 180, 16, CREAM)


@reg('scale_kitchen')
def t_scale_kitchen(b, v=0):
    b.rrect(300, 520, 400, 220, 24, CREAM)
    b.rrect(340, 460, 320, 70, 14, SAND)
    b.rect(400, 600, 200, 60, GREEN_M)


@reg('timer_mech')
def t_timer_mech(b, v=0):
    b.circle(500, 560, 240, CREAM)
    b.circle(500, 560, 190, SAND)
    for i in range(12):
        a = math.radians(i * 30)
        b.line([(500 + math.cos(a) * 150, 560 + math.sin(a) * 150),
                (500 + math.cos(a) * 175, 560 + math.sin(a) * 175)], INK, 10)
    b.line([(500, 560), (500, 420)], INK, 16)
