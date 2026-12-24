#!/usr/bin/env python3
"""Сборка презентации «Сократический старт» (PPTX, 16:9, 12 слайдов)."""

from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
OUT = ROOT / "presentation"
OUT.mkdir(exist_ok=True)

PAGES_URL = "https://antoxa20.github.io/socratic-start/"
REPO_URL = "https://github.com/AnToXa20/socratic-start"
VIDEO_NAME = "socratic-start-demo.mp4"

DARK = RGBColor(0x0C, 0x25, 0x30)
DARK_2 = RGBColor(0x13, 0x38, 0x46)
CREAM = RGBColor(0xF8, 0xEF, 0xDD)
CREAM_2 = RGBColor(0xFF, 0xFA, 0xEE)
INK = RGBColor(0x25, 0x3E, 0x47)
INK_SOFT = RGBColor(0x5E, 0x52, 0x41)
GOLD = RGBColor(0xD8, 0xB5, 0x6C)
GOLD_SOFT = RGBColor(0xEE, 0xD4, 0x99)
TERRA = RGBColor(0xB2, 0x57, 0x38)
TERRA_LIGHT = RGBColor(0xE3, 0xA3, 0x6D)
OLIVE = RGBColor(0x60, 0x72, 0x4A)
MUTED = RGBColor(0x86, 0x77, 0x60)
LINE = RGBColor(0xDD, 0xCB, 0xAA)
LIGHT_CARD = RGBColor(0xFF, 0xFB, 0xF0)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def new_slide(bg):
    slide = prs.slides.add_slide(BLANK)
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = bg
    return slide


def rect(slide, x, y, w, h, fill=None, line=None, radius=None, line_w=1.0):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius is not None else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if radius is not None:
        try:
            shape.adjustments[0] = radius
        except Exception:
            pass
    if fill is None:
        shape.fill.background()
    else:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    if line is None:
        shape.line.fill.background()
    else:
        shape.line.color.rgb = line
        shape.line.width = Pt(line_w)
    shape.shadow.inherit = False
    if shape.has_text_frame:
        shape.text_frame.text = ""
    return shape


def add_text(
    slide,
    x,
    y,
    w,
    h,
    paragraphs,
    size=14,
    color=INK,
    font="Segoe UI",
    bold=False,
    align=PP_ALIGN.LEFT,
    line_spacing=1.18,
    space_after=4,
    anchor=MSO_ANCHOR.TOP,
    italic=False,
):
    """paragraphs: list of str or list of runs; run = (text, dict overrides)."""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    tf.vertical_anchor = anchor

    for index, paragraph_data in enumerate(paragraphs):
        p = tf.paragraphs[0] if index == 0 else tf.add_paragraph()
        p.alignment = align
        if isinstance(paragraph_data, str):
            runs = [(paragraph_data, {})]
        elif isinstance(paragraph_data, tuple):
            runs = [paragraph_data]
        else:
            runs = paragraph_data
        p.space_after = Pt(space_after)
        p.line_spacing = line_spacing
        for run_text, overrides in runs:
            run = p.add_run()
            run.text = run_text
            f = run.font
            f.name = overrides.get("font", font)
            f.size = Pt(overrides.get("size", size))
            f.bold = overrides.get("bold", bold)
            f.italic = overrides.get("italic", italic)
            f.color.rgb = overrides.get("color", color)
    return box


def pic_fit(slide, path, x, y, w, h, border=None, align="center", valign="middle"):
    image_w, image_h = Image.open(path).size
    scale = min(w / image_w, h / image_h)
    actual_w, actual_h = image_w * scale, image_h * scale
    px = x + (w - actual_w) / 2 if align == "center" else x
    py = y + (h - actual_h) / 2 if valign == "middle" else y
    pic = slide.shapes.add_picture(str(path), Inches(px), Inches(py), Inches(actual_w), Inches(actual_h))
    if border is not None:
        pic.line.color.rgb = border
        pic.line.width = Pt(1.1)
    return pic


def kicker_title(slide, kicker, title, dark=False, title_size=31):
    add_text(
        slide,
        0.68,
        0.37,
        12.0,
        0.28,
        [kicker.upper()],
        size=10.2,
        color=GOLD if dark else RGBColor(0x8C, 0x6A, 0x3D),
        bold=True,
        line_spacing=1.0,
        space_after=0,
    )
    add_text(
        slide,
        0.65,
        0.66,
        12.05,
        0.82,
        [title],
        size=title_size,
        color=CREAM if dark else INK,
        font="Georgia",
        bold=True,
        line_spacing=1.04,
        space_after=0,
    )


def footer(slide, number, dark=False):
    color = RGBColor(0xC5, 0xB8, 0x9F) if dark else MUTED
    rect(
        slide,
        0.68,
        7.06,
        11.97,
        0.012,
        fill=RGBColor(0x34, 0x4F, 0x58) if dark else LINE,
    )
    add_text(
        slide,
        0.68,
        7.13,
        10.0,
        0.2,
        ["Сократический старт · Тощев А. О. · 254-334 · 2026"],
        size=8.2,
        color=color,
        line_spacing=1.0,
        space_after=0,
    )
    add_text(
        slide,
        12.05,
        7.13,
        0.6,
        0.2,
        [f"{number:02d}"],
        size=8.2,
        color=color,
        align=PP_ALIGN.RIGHT,
        line_spacing=1.0,
        space_after=0,
    )


def bullet_list(slide, x, y, w, h, items, size=13.5, color=INK_SOFT, space_after=8, line_spacing=1.22, marker_color=None):
    """items: list of str or (lead, tail) or list of runs."""
    paragraphs = []
    for item in items:
        if isinstance(item, str):
            paragraphs.append([("✦  ", {"color": marker_color or TERRA, "bold": True}), (item, {"color": color})])
        elif isinstance(item, tuple):
            lead, tail = item
            paragraphs.append(
                [
                    ("✦  ", {"color": marker_color or TERRA, "bold": True}),
                    (lead, {"color": color, "bold": True}),
                    (tail, {"color": color}),
                ]
            )
        else:
            paragraphs.append(item)
    return add_text(slide, x, y, w, h, paragraphs, size=size, color=color, space_after=space_after, line_spacing=line_spacing)


def pill(slide, x, y, w, h, text, fill=DARK_2, text_color=GOLD_SOFT, border=GOLD, size=10.2):
    rect(slide, x, y, w, h, fill=fill, line=border, radius=0.5, line_w=0.8)
    add_text(slide, x + 0.1, y + 0.01, w - 0.2, h - 0.02, [text], size=size, color=text_color, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0, space_after=0)


def dark_card_text(slide, x, y, w, label, value, sub="", accent=GOLD):
    rect(slide, x, y, w, 0.92, fill=DARK_2, line=RGBColor(0x2E, 0x4E, 0x59), radius=0.13)
    add_text(slide, x + 0.18, y + 0.12, w - 0.3, 0.2, [label.upper()], size=8.2, color=RGBColor(0xC7, 0xB9, 0xA0), bold=True, line_spacing=1.0, space_after=0)
    add_text(slide, x + 0.18, y + 0.33, w - 0.3, 0.4, [value], size=25, color=accent, font="Georgia", bold=True, line_spacing=1.0, space_after=0)
    if sub:
        add_text(slide, x + 0.18, y + 0.69, w - 0.3, 0.18, [sub], size=8.4, color=RGBColor(0xC7, 0xB9, 0xA0), line_spacing=1.0, space_after=0)


# ===========================================================================
# 1. Титульный слайд
# ===========================================================================
s = new_slide(DARK)
# декоративные окружности
ov = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(9.55), Inches(-1.25), Inches(5.5), Inches(5.5))
ov.fill.background()
ov.line.color.rgb = RGBColor(0x2A, 0x4B, 0x55)
ov.line.width = Pt(1)
ov.shadow.inherit = False
ov2 = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(-1.9), Inches(4.7), Inches(4.3), Inches(4.3))
ov2.fill.background()
ov2.line.color.rgb = RGBColor(0x1E, 0x3F, 0x4A)
ov2.line.width = Pt(1)
ov2.shadow.inherit = False

add_text(s, 0.78, 0.78, 8.5, 0.3, ["ИТОГОВЫЙ ПРОЕКТ · РАЗРАБОТКА ИГРОВЫХ МОБИЛЬНЫХ ПРИЛОЖЕНИЙ"], size=10.3, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
add_text(s, 0.72, 1.2, 8.5, 0.9, ["Сократический"], size=57, color=CREAM, font="Georgia", bold=True, line_spacing=0.95, space_after=0)
add_text(s, 0.72, 2.03, 8.5, 1.15, ["старт"], size=78, color=TERRA_LIGHT, font="Georgia", bold=True, italic=True, line_spacing=0.95, space_after=0)
add_text(s, 0.78, 3.42, 8.2, 1.05, [
    "Интерактивный онбординг-квест",
    "для образовательной платформы «Сократиум»",
], size=20.5, color=RGBColor(0xE5, 0xE9, 0xE3), line_spacing=1.22, space_after=0)

pill(s, 0.78, 4.84, 1.55, 0.4, "3 миссии")
pill(s, 2.48, 4.84, 1.65, 0.4, "6 механик")
pill(s, 4.28, 4.84, 1.95, 0.4, "2–3 минуты")
pill(s, 6.38, 4.84, 1.55, 0.4, "2:07 видео")

rect(s, 0.78, 5.7, 0.06, 1.05, fill=GOLD)
add_text(s, 0.96, 5.7, 7.4, 0.32, ["Тощев Антон Олегович · группа 254-334 · 2026"], size=14, color=CREAM, bold=True, line_spacing=1.0, space_after=3)
add_text(s, 0.96, 6.08, 7.4, 0.55, ["Дисциплина «Разработка игровых мобильных приложений» · магистратура", "Учебный кейс: «Сократиум» — вымышленная платформа"], size=10.8, color=RGBColor(0xC4, 0xC9, 0xC0), line_spacing=1.45, space_after=0)

# телефон в рамке
rect(s, 10.03, 0.37, 3.0, 6.72, fill=DARK_2, line=GOLD, radius=0.11, line_w=1.4)
pic_fit(s, SHOTS / "07-start-mobile.png", 10.13, 0.5, 2.8, 6.13, border=None)
add_text(s, 10.03, 6.78, 3.0, 0.25, ["ПОРТРЕТНЫЙ СТАРТ · 390×844"], size=8, color=RGBColor(0xC9, 0xB7, 0x96), bold=True, align=PP_ALIGN.CENTER, line_spacing=1.0, space_after=0)

# ===========================================================================
# 2. Прикладная задача и аудитория
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "01 · Прикладная задача", "Онбординг, который ведёт к первому уроку", title_size=27)
add_text(s, 0.7, 1.62, 6.85, 0.95, [
    "«Сократиум» — школа учиться думать. Новый пользователь не готов читать методичку: онбординг-квест за 2–3 минуты показывает формат обучения на практике.",
], size=15.6, color=INK_SOFT, line_spacing=1.38, space_after=0)

cards = [
    ("КОМУ", "Студенты и взрослые 16–30 лет, впервые на платформе; сомневаются, подойдёт ли им обучение.", TERRA),
    ("ЧТО", "Познакомить с принципами «Сомневайся → Исследуй → Действуй» и показать формат на практике.", OLIVE),
    ("ЦЕЛЬ", "Довести до записи на бесплатный вводный урок — понятного целевого действия.", RGBColor(0x3C, 0x74, 0x8B)),
]
for i, (label, body, color) in enumerate(cards):
    y = 2.78 + i * 0.96
    rect(s, 0.7, y, 6.85, 0.88, fill=LIGHT_CARD, line=LINE, radius=0.14)
    rect(s, 0.7, y + 0.1, 0.07, 0.68, fill=color, radius=None)
    add_text(s, 0.95, y + 0.13, 1.0, 0.24, [label], size=9.2, color=color, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, 0.95, y + 0.36, 6.38, 0.46, [body], size=11.8, color=INK, line_spacing=1.24, space_after=0)

add_text(s, 0.7, 5.86, 6.85, 0.5, [
    [("Метрики продукта:  ", {"bold": True, "color": INK}), ("completion rate · CTA conversion · средний счёт · repeat rate", {"color": MUTED})],
], size=11.2, line_spacing=1.3, space_after=0)
add_text(s, 0.7, 6.32, 6.85, 0.35, ["Демо-режим: заявка не отправляется на сервер, данные не собираются."], size=9.8, color=MUTED, line_spacing=1.25, space_after=0)

rect(s, 10.08, 0.98, 2.68, 5.88, fill=DARK_2, line=GOLD, radius=0.12, line_w=1.2)
pic_fit(s, SHOTS / "08-gameplay-mobile.png", 10.17, 1.06, 2.5, 5.66)
footer(s, 2)

# ===========================================================================
# 3. Концепция и игровой цикл
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "02 · Концепция и игровой цикл", "Три миссии — три печати — один приз")
missions = [
    ("01", "Сомневайся", "3 мысли", "Бейдж «Первый вопрос»", "Хороший вопрос сильнее готового ответа.", TERRA),
    ("02", "Исследуй", "6 мыслей", "Бейдж «Исследователь»", "Проверяйте идеи на прочность.", OLIVE),
    ("03", "Действуй", "догнать афинянина", "Бейдж «Диалог состоялся»", "Знание становится навыком в действии.", RGBColor(0x3C, 0x74, 0x8B)),
]
for i, (num, name, target, badge, takeaway, color) in enumerate(missions):
    x = 0.7 + i * 3.72
    rect(s, x, 1.62, 3.5, 2.2, fill=LIGHT_CARD, line=LINE, radius=0.11)
    add_text(s, x + 0.26, 1.82, 1.2, 0.55, [num], size=35, color=color, font="Georgia", bold=True, line_spacing=0.95, space_after=0)
    add_text(s, x + 0.26, 2.38, 2.95, 0.42, [name], size=23, color=INK, font="Georgia", bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.26, 2.86, 2.95, 0.28, [target.upper()], size=9.3, color=color, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.26, 3.18, 2.95, 0.54, [badge, takeaway], size=10.2, color=INK_SOFT, line_spacing=1.3, space_after=1)

# цикл
add_text(s, 0.7, 4.23, 11.95, 0.28, ["ИГРОВОЙ ЦИКЛ"], size=9.5, color=RGBColor(0x8C, 0x6A, 0x3D), bold=True, line_spacing=1.0, space_after=0)
steps = ["Старт", "Прыжок", "Мысль + очки + серия", "Прогресс и бейдж", "Финал: приз + CTA", "Повтор"]
for i, label in enumerate(steps):
    x = 0.7 + i * 2.01
    rect(s, x, 4.56, 1.78, 0.82, fill=DARK_2 if i in (0, 4) else LIGHT_CARD, line=GOLD if i in (0, 4) else LINE, radius=0.16)
    add_text(s, x + 0.12, 4.6, 1.54, 0.74, [label], size=10.1, color=GOLD_SOFT if i in (0, 4) else INK, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.1, space_after=0)
    if i < len(steps) - 1:
        add_text(s, x + 1.8, 4.79, 0.2, 0.3, ["→"], size=14, color=MUTED, align=PP_ALIGN.CENTER, line_spacing=1.0, space_after=0)

rect(s, 0.7, 5.72, 11.95, 0.012, fill=LINE)
add_text(s, 0.7, 5.92, 11.95, 0.45, [
    [("Активный забег — около 50 секунд; ", {"bold": True, "color": INK}), ("вся сессия с онбордингом, финалом и CTA — 2–3 минуты.", {"color": INK_SOFT})],
], size=14, line_spacing=1.25, space_after=0)
add_text(s, 0.7, 6.42, 11.95, 0.45, [
    "Игра конечна (три миссии), но переигрываема: рекорд и коллекция бейджей сохраняются в браузере.",
], size=11.8, color=MUTED, line_spacing=1.25, space_after=0)
footer(s, 3)

# ===========================================================================
# 4. Механики геймификации
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "03 · Геймификация", "Шесть механик вместо обязательных трёх")

rows = [
    ("1", "Очки и баллы", "+10 за прыжок, бонус за серию до +20, +50 за миссию, до +60 за скорость", "Награда за каждое действие"),
    ("2", "Уровни и прогресс-бар", "3 миссии; полоса «Мысли N / target»; в финале — «Диалог %»", "Видно, что осталось до шага"),
    ("3", "Достижения и бейджи", "6 бейджей; toast при открытии; коллекция на финальном экране", "Собрать коллекцию"),
    ("4", "Серии и стрики", "Серия растёт без падений; множитель очков; сброс при поражении", "Ритм и азарт «не разорвать цепочку»"),
    ("5", "Таймер и ограничение", "Общий таймер; бонус за скорость; бейдж «На скорости» до 60 с", "Темп и реиграбельность"),
    ("6", "Награды и бонусы", "Три печати → бесплатный вводный урок + гайд; промокод SOCRATES26", "Ценность завершения и переход к CTA"),
]
table_shape = s.shapes.add_table(7, 4, Inches(0.7), Inches(1.48), Inches(11.95), Inches(4.85))
table = table_shape.table
table.columns[0].width = Inches(0.55)
table.columns[1].width = Inches(2.55)
table.columns[2].width = Inches(5.0)
table.columns[3].width = Inches(3.85)

for c, title in enumerate(["№", "Механика", "Как реализована", "Зачем пользователю"]):
    cell = table.cell(0, c)
    cell.fill.solid()
    cell.fill.fore_color.rgb = DARK_2
    cell.margin_left = Inches(0.12)
    cell.margin_right = Inches(0.08)
    cell.margin_top = Inches(0.05)
    cell.margin_bottom = Inches(0.04)
    cell.text = ""
    p = cell.text_frame.paragraphs[0]
    run = p.add_run()
    run.text = title
    run.font.name = "Segoe UI"
    run.font.size = Pt(10.1)
    run.font.bold = True
    run.font.color.rgb = GOLD_SOFT
    p.alignment = PP_ALIGN.LEFT

for r, (num, name, how, why) in enumerate(rows, start=1):
    table.rows[r].height = Inches(0.73)
    values = [num, name, how, why]
    for c, value in enumerate(values):
        cell = table.cell(r, c)
        cell.fill.solid()
        cell.fill.fore_color.rgb = LIGHT_CARD if r % 2 == 1 else RGBColor(0xF7, 0xED, 0xDA)
        cell.margin_left = Inches(0.12)
        cell.margin_right = Inches(0.08)
        cell.margin_top = Inches(0.04)
        cell.margin_bottom = Inches(0.03)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.text = ""
        p = cell.text_frame.paragraphs[0]
        run = p.add_run()
        run.text = value
        run.font.name = "Segoe UI"
        run.font.size = Pt(11.4 if c > 0 else 12.5)
        if c == 0:
            run.font.color.rgb = TERRA
            run.font.bold = True
            run.font.size = Pt(15)
        elif c == 1:
            run.font.color.rgb = INK
            run.font.bold = True
        elif c == 2:
            run.font.color.rgb = INK_SOFT
        else:
            run.font.color.rgb = RGBColor(0x79, 0x60, 0x3D)
            run.font.bold = True
            run.font.size = Pt(10.8)
        p.line_spacing = 1.05
table.rows[0].height = Inches(0.44)

add_text(s, 0.7, 6.52, 11.95, 0.33, [
    [("Минимум по заданию — 3 механики; в проекте — 6.  ", {"bold": True, "color": INK}), ("Дополнительно: миссии, онбординг, финал, повтор.", {"color": INK_SOFT})],
], size=10.8, line_spacing=1.2, space_after=0)
footer(s, 4)

# ===========================================================================
# 5. Игровой процесс: три кадра
# ===========================================================================
s = new_slide(DARK)
kicker_title(s, "04 · Игровой процесс", "От мысли до приза", dark=True)
shots = [
    ("02-gameplay-desktop.png", "01 · ДЕЙСТВИЕ", "Прыжок → мысль → +10…+30 очков; серия растёт."),
    ("03-mission-desktop.png", "02 · РЕЗУЛЬТАТ", "Миссия → +50, бейдж «Первый вопрос», практический вывод."),
    ("05-result-desktop.png", "03 · НАГРАДА", "Финал: 1251 очко, 6/6 бейджей, приз и CTA."),
]
for i, (filename, label, body) in enumerate(shots):
    x = 0.67 + i * 4.02
    rect(s, x - 0.06, 1.48, 3.88, 3.08, fill=DARK_2, line=RGBColor(0x3A, 0x5C, 0x65), radius=0.08)
    pic_fit(s, SHOTS / filename, x + 0.02, 1.57, 3.72, 2.32)
    add_text(s, x + 0.08, 4.28, 3.55, 0.26, [label], size=9.6, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.08, 4.62, 3.55, 0.8, [body], size=12.8, color=CREAM, line_spacing=1.32, space_after=0)

add_text(s, 0.7, 6.3, 11.95, 0.35, ["Кадры реального прохождения (seed 7, Chromium)."], size=10.2, color=RGBColor(0xB7, 0xAB, 0x94), line_spacing=1.2, space_after=0)
footer(s, 5, dark=True)

# ===========================================================================
# 6. Очки, серия, бейджи
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "05 · Экономика очков", "1251 очко, 39 прыжков, 6/6 бейджей")
rect(s, 0.7, 1.55, 8.7, 2.03, fill=DARK_2, line=RGBColor(0x2E, 0x4E, 0x59), radius=0.07)
rect(s, 0.7, 1.55, 0.08, 2.03, fill=GOLD)
formula = [
    [("ПРЫЖОК   ", {"color": GOLD, "bold": True, "size": 11}), ("10 + min(20, (серия − 1) × 2)", {"color": CREAM, "size": 15, "font": "Consolas"})],
    [("МИССИЯ   ", {"color": GOLD, "bold": True, "size": 11}), ("+50", {"color": CREAM, "size": 15, "font": "Consolas"})],
    [("СКОРОСТЬ ", {"color": GOLD, "bold": True, "size": 11}), ("min(60, max(0, (70 − время) × 2))", {"color": CREAM, "size": 15, "font": "Consolas"})],
    [("ИТОГ     ", {"color": GOLD, "bold": True, "size": 11}), ("прыжки + миссии + скорость", {"color": GOLD_SOFT, "size": 15, "font": "Consolas"})],
]
add_text(s, 0.98, 1.74, 8.15, 1.72, formula, size=15, color=CREAM, line_spacing=1.16, space_after=3)

add_text(s, 0.7, 3.78, 8.7, 0.52, [
    [("Контрольный забег:  ", {"bold": True, "color": INK}), ("1060 + 150 + 41 = 1251 · 39 прыжков · 49,7 с", {"color": TERRA, "bold": True})],
], size=14.3, line_spacing=1.2, space_after=0)

badges = [
    ("?", "Первый вопрос", "миссия 1"),
    ("⌕", "Исследователь", "миссия 2"),
    ("↔", "Диалог состоялся", "догнать афинянина"),
    ("5", "Серия 5", "5 прыжков без падений"),
    ("10", "Серия 10", "10 прыжков без падений"),
    ("↯", "На скорости", "быстрее 60 секунд"),
]
for i, (icon, title, cond) in enumerate(badges):
    col = i % 3
    row = i // 3
    x = 0.7 + col * 2.94
    y = 4.5 + row * 0.78
    rect(s, x, y, 2.77, 0.62, fill=LIGHT_CARD, line=LINE, radius=0.22)
    circle = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x + 0.08), Inches(y + 0.1), Inches(0.42), Inches(0.42))
    circle.fill.solid()
    circle.fill.fore_color.rgb = GOLD
    circle.line.fill.background()
    circle.shadow.inherit = False
    add_text(s, x + 0.08, y + 0.1, 0.42, 0.42, [icon], size=12.5, color=RGBColor(0x33, 0x23, 0x12), font="Georgia", bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.6, y + 0.08, 2.08, 0.24, [title], size=11.5, color=INK, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.6, y + 0.32, 2.08, 0.22, [cond], size=8.8, color=MUTED, line_spacing=1.0, space_after=0)

rect(s, 9.86, 0.93, 2.82, 5.92, fill=DARK_2, line=GOLD, radius=0.12, line_w=1.2)
pic_fit(s, SHOTS / "09-mission-mobile.png", 9.96, 1.02, 2.62, 5.68)
add_text(s, 0.7, 6.35, 8.7, 0.4, ["6 бейджей = 3 печати за миссии + 2 за серию + 1 за скорость. Коллекция сохраняется в localStorage."], size=10.5, color=MUTED, line_spacing=1.25, space_after=0)
footer(s, 6)

# ===========================================================================
# 7. Финальный экран и CTA
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "06 · Финал и CTA", "Финальный экран ведёт к первому уроку", title_size=29)
bullet_list(s, 0.7, 1.62, 4.35, 4.6, [
    ("Счёт, время, серия, рекорд. ", "Прозрачная расшифровка: прыжки и серии, миссии, скорость."),
    ("6 бейджей. ", "Полученные подсвечены, закрытые приглушены — видно, что ещё собрать."),
    ("Приз. ", "Бесплатный вводный урок + гайд «7 вопросов для учёбы»."),
    ("CTA-форма. ", "Email → «Записаться на урок» → подтверждение и промокод SOCRATES26."),
    ("Приватность. ", "Email не отправляется на сервер и не пишется в события или localStorage."),
], size=13.0, space_after=10, line_spacing=1.3)
rect(s, 0.7, 6.33, 4.3, 0.42, fill=RGBColor(0xF2, 0xE3, 0xC8), line=LINE, radius=0.25)
add_text(s, 0.86, 6.37, 4.0, 0.34, ["Демо-режим: реальная CRM/backend не подключена"], size=9.7, color=RGBColor(0x7D, 0x60, 0x3C), bold=True, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0, space_after=0)

pic_fit(s, SHOTS / "06-result-crop.png", 6.25, 1.25, 6.15, 5.1, border=None)
add_text(s, 5.2, 6.38, 7.6, 0.32, ["Реальный финальный экран после контрольного прохождения: 1251 очко, 6/6 бейджей."], size=9.8, color=MUTED, align=PP_ALIGN.CENTER, line_spacing=1.2, space_after=0)
footer(s, 7)

# ===========================================================================
# 8. Мобильный UX и адаптивность
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "07 · Мобильный опыт", "Сделано для телефона — работает на десктопе")
phones = [("07-start-mobile.png", "СТАРТ"), ("08-gameplay-mobile.png", "ГЕЙМПЛЕЙ"), ("11-result-clean-mobile.png", "ФИНАЛ")]
for i, (filename, label) in enumerate(phones):
    x = 0.62 + i * 2.55
    rect(s, x - 0.04, 1.46, 2.34, 5.12, fill=DARK_2, line=GOLD, radius=0.1, line_w=1.0)
    pic_fit(s, SHOTS / filename, x + 0.02, 1.52, 2.22, 4.92)
    add_text(s, x - 0.04, 6.66, 2.34, 0.24, [label], size=8.6, color=RGBColor(0x8C, 0x6A, 0x3D), bold=True, align=PP_ALIGN.CENTER, line_spacing=1.0, space_after=0)

add_text(s, 8.65, 1.42, 4.0, 0.32, ["320–1440 px · портрет и ландшафт"], size=12.2, color=TERRA, bold=True, line_spacing=1.0, space_after=0)
bullet_list(s, 8.65, 1.93, 4.1, 4.6, [
    ("Портрет: ", "сцена 0.86, HUD и прогресс над сценой, кнопка 104 px, тап по полю."),
    ("Мысли читаются: ", "шрифт 23 px, до 3 строк; все 26 мыслей проверены."),
    ("320×568: ", "шапка скрывается, HUD в одну строку, сцена и кнопка не перекрываются."),
    ("Ландшафт и десктоп 1440×900: ", "без горизонтального скролла."),
    ("Звук: ", "Web Audio, переключатель сохраняется."),
], size=12.3, space_after=8, line_spacing=1.28)
rect(s, 8.65, 6.05, 4.05, 0.34, fill=LIGHT_CARD, line=LINE, radius=0.2)
add_text(s, 8.77, 6.07, 3.82, 0.3, ["Проверено в Chrome и Edge · 390×844 и 320×568"], size=9.0, color=MUTED, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0, space_after=0)
footer(s, 8)

# ===========================================================================
# 9. Техническая реализация
# ===========================================================================
s = new_slide(DARK)
kicker_title(s, "08 · Реализация", "HTML, CSS и JS — без фреймворков и сети", dark=True)
blocks = [
    ("UI / UX", "HTML · CSS · SVG\nадаптив 320–1440", RGBColor(0x2A, 0x57, 0x65)),
    ("Игровое ядро", "физика · камера\n3 миссии · очки · серия", RGBColor(0x3A, 0x5B, 0x4C)),
    ("Контент", "26 мыслей · 6 бейджей\nSVG-персонажи", RGBColor(0x6B, 0x4E, 0x33)),
    ("Данные и звук", "localStorage · Web Audio\n0 сетевых запросов", RGBColor(0x3C, 0x4A, 0x62)),
]
for i, (title, body, color) in enumerate(blocks):
    x = 0.7 + i * 3.06
    rect(s, x, 1.58, 2.86, 1.32, fill=color, line=RGBColor(0x51, 0x69, 0x70), radius=0.1)
    add_text(s, x + 0.18, 1.72, 2.5, 0.3, [title], size=16.5, color=GOLD_SOFT, font="Georgia", bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.18, 2.08, 2.5, 0.67, body.split("\n"), size=10.8, color=CREAM, line_spacing=1.35, space_after=0)

bullet_list(s, 0.7, 3.35, 11.95, 2.55, [
    ("Собственный раннер → онбординг. ", "Сохранены физика, камера, генератор платформ, персонажи и 26 мыслей; добавлены миссии, очки, стрики, 6 бейджей, звук, приз и CTA."),
    ("localStorage: ", "рекорд, коллекция бейджей, настройка звука; события — в памяти и локально. Email в CTA не сохраняется."),
    ("22 автотеста Playwright: ", "механики, границы, мобильная геометрия, приватность, 22/22 в Chrome и Edge."),
    ("Публикация: ", "GitHub Pages; исходники, README, презентация и видео — в репозитории."),
], size=12.8, color=CREAM, marker_color=TERRA_LIGHT, space_after=8, line_spacing=1.28)

metrics = [("0", "внешних запросов"), ("0", "зависимостей"), ("26", "мыслей Сократа"), ("22", "автотеста")]
for i, (value, label) in enumerate(metrics):
    x = 0.7 + i * 3.06
    rect(s, x, 6.08, 2.86, 0.72, fill=DARK_2, line=RGBColor(0x2E, 0x4E, 0x59), radius=0.14)
    add_text(s, x + 0.16, 6.13, 0.8, 0.44, [value], size=24, color=GOLD, font="Georgia", bold=True, line_spacing=0.9, space_after=0)
    add_text(s, x + 0.8, 6.16, 1.94, 0.55, [label], size=9.4, color=RGBColor(0xD3, 0xD7, 0xCE), anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.2, space_after=0)
footer(s, 9, dark=True)

# ===========================================================================
# 10. Тестирование
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "09 · Тестирование", "22 автотеста · 44/44 успешных прогонов")
big = [("22 / 22", "Google Chrome", "полный набор"), ("22 / 22", "Microsoft Edge", "полный набор"), ("44 / 44", "всего прогонов", "0 падений")]
for i, (value, label, sub) in enumerate(big):
    x = 0.7 + i * 4.02
    rect(s, x, 1.5, 3.78, 1.12, fill=DARK_2 if i == 2 else LIGHT_CARD, line=GOLD if i == 2 else LINE, radius=0.12)
    add_text(s, x + 0.2, 1.6, 1.65, 0.62, [value], size=30, color=GOLD if i == 2 else TERRA, font="Georgia", bold=True, line_spacing=0.95, space_after=0)
    add_text(s, x + 1.78, 1.65, 1.85, 0.32, [label], size=11.4, color=CREAM if i == 2 else INK, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 1.78, 2.0, 1.85, 0.25, [sub], size=9.4, color=RGBColor(0xC7, 0xB9, 0xA0) if i == 2 else MUTED, line_spacing=1.0, space_after=0)

add_text(s, 0.7, 2.95, 6.4, 0.3, ["ЧТО ПОКРЫТО"], size=9.5, color=RGBColor(0x8C, 0x6A, 0x3D), bold=True, line_spacing=1.0, space_after=0)
bullet_list(s, 0.7, 3.3, 6.25, 3.1, [
    "Онбординг, старт, автобег и управление только прыжком",
    "Формула очков, серия, прогресс и все три миссии",
    "6 бейджей, победа, поражения, пауза, рестарт, меню",
    "Рекорд и коллекция после перезагрузки; звук и CTA-форма",
    "Портретный режим 390×844 и компактный 320×568",
    "Граница побега, 200 платформ, ноль внешних запросов",
], size=12.0, space_after=6, line_spacing=1.25)

rect(s, 7.3, 2.93, 5.34, 3.55, fill=DARK_2, line=RGBColor(0x2E, 0x4E, 0x59), radius=0.09)
add_text(s, 7.55, 3.1, 4.8, 0.27, ["КОНТРОЛЬНЫЙ ЗАБЕГ"], size=9.2, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
add_text(s, 7.55, 3.4, 4.95, 0.72, ["49,7 с · 39 прыжков", "1251 очко · 6/6 бейджей"], size=15.4, color=CREAM, font="Georgia", bold=True, line_spacing=1.12, space_after=0)
add_text(s, 7.55, 4.08, 4.85, 0.95, ["Полный цикл: 3 миссии, 3 печати, финал с призом, CTA-форма. В мобильном прогоне — 49,95 с и 1250 очков."], size=10.4, color=RGBColor(0xD1, 0xD5, 0xCB), line_spacing=1.3, space_after=0)
add_text(s, 7.55, 5.05, 4.85, 0.25, ["НАЙДЕНО И ИСПРАВЛЕНО"], size=8.7, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
add_text(s, 7.55, 5.35, 4.9, 0.95, [
    "• преждевременный захват при замороженном афинянине",
    "• рекорд с нулевым временем; • undefined в тестовом окружении",
    "• перекрытие кнопки на 320×568; • выход заголовка на десктопе",
], size=9.6, color=RGBColor(0xCF, 0xD4, 0xCA), line_spacing=1.35, space_after=0)

add_text(s, 0.7, 6.72, 11.95, 0.28, ["Запуск: node tests/run-tests.cjs · результаты: tests/last-run.json и tests/edge-last-run.json"], size=9.0, color=MUTED, line_spacing=1.0, space_after=0)
footer(s, 10)

# ===========================================================================
# 11. Метрики и развитие
# ===========================================================================
s = new_slide(CREAM)
kicker_title(s, "10 · Метрики и развитие", "Что мерить после запуска")
funnel = ["Показ", "Старт", "Миссия 1", "Миссия 2", "Финал", "CTA", "Запись"]
for i, label in enumerate(funnel):
    x = 0.7 + i * 1.72
    color = DARK_2 if i in (0, 6) else (TERRA if i == 5 else LIGHT_CARD)
    line = GOLD if i in (0, 6) else (TERRA if i == 5 else LINE)
    text_color = GOLD_SOFT if i in (0, 6) else (CREAM if i == 5 else INK)
    rect(s, x, 1.52, 1.5, 0.62, fill=color, line=line, radius=0.16)
    add_text(s, x + 0.05, 1.55, 1.4, 0.56, [label], size=10.2, color=text_color, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0, space_after=0)
    if i < len(funnel) - 1:
        add_text(s, x + 1.52, 1.68, 0.2, 0.28, ["→"], size=12, color=MUTED, align=PP_ALIGN.CENTER, line_spacing=1.0, space_after=0)

metric_cards = [
    ("Completion rate", "доля дошедших до финала", "продуктовая ценность онбординга"),
    ("CTA conversion", "доля нажавших «Записаться»", "главная конверсионная метрика"),
    ("Средний счёт", "качество и глубина прохождения", "баланс сложности"),
    ("Repeat rate", "доля повторных забегов", "реиграбельность"),
    ("Badge coverage", "какие бейджи получают чаще", "баланс наград"),
    ("Среднее время", "длительность сессии", "комфорт темпа"),
]
for i, (title, value, note) in enumerate(metric_cards):
    col = i % 3
    row = i // 3
    x = 0.7 + col * 4.02
    y = 2.52 + row * 1.02
    rect(s, x, y, 3.78, 0.84, fill=LIGHT_CARD, line=LINE, radius=0.13)
    add_text(s, x + 0.19, y + 0.1, 3.4, 0.27, [title], size=12.3, color=INK, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.19, y + 0.36, 3.4, 0.24, [value], size=10.1, color=INK_SOFT, line_spacing=1.0, space_after=0)
    add_text(s, x + 0.19, y + 0.59, 3.4, 0.2, [note.upper()], size=7.6, color=TERRA, bold=True, line_spacing=1.0, space_after=0)

add_text(s, 0.7, 4.68, 5.7, 0.3, ["ПЛАН РАЗВИТИЯ"], size=9.5, color=RGBColor(0x8C, 0x6A, 0x3D), bold=True, line_spacing=1.0, space_after=0)
bullet_list(s, 0.7, 5.0, 5.65, 1.6, [
    "Backend/CRM для CTA-формы и согласия на обработку данных",
    "A/B-тест длины онбординга, порядка миссий и текста CTA",
    "Лидерборд, шаринг результата, сезонные миссии и достижения",
    "Android-оболочка (Capacitor/WebView) и продуктовая аналитика",
], size=10.8, space_after=3, line_spacing=1.22)

rect(s, 6.7, 4.68, 5.94, 1.82, fill=DARK_2, line=RGBColor(0x2E, 0x4E, 0x59), radius=0.09)
add_text(s, 6.95, 4.84, 5.45, 0.27, ["УЖЕ ЕСТЬ В ПРОТОТИПЕ"], size=9.0, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
add_text(s, 6.95, 5.17, 5.45, 1.15, [
    "→ события mission_complete, badge_unlocked, win, lose, lead_submit",
    "→ рекорд, коллекция бейджей и настройка звука в localStorage",
    "→ 6 механик, 3 миссии, финальный экран, CTA и промокод",
    "→ нулевые внешние запросы; email не пишется в события",
], size=10.4, color=RGBColor(0xD2, 0xD8, 0xCE), line_spacing=1.35, space_after=0)
footer(s, 11)

# ===========================================================================
# 12. Ссылки
# ===========================================================================
s = new_slide(DARK)
kicker_title(s, "11 · Ссылки", "Попробовать и посмотреть", dark=True, title_size=36)
links = [
    ("ИГРАТЬ", PAGES_URL),
    ("ИСХОДНЫЙ КОД", REPO_URL),
    ("ВИДЕО-ДЕМО", "video/socratic-start-demo.mp4 · 2:07, 1920×1080"),
    ("ПРЕЗЕНТАЦИЯ", "presentation/SocraticStart.pdf"),
]
for i, (label, value) in enumerate(links):
    y = 1.78 + i * 0.83
    add_text(s, 0.82, y, 1.65, 0.28, [label], size=9.0, color=GOLD, bold=True, line_spacing=1.0, space_after=0)
    add_text(s, 2.5, y - 0.05, 7.6, 0.4, [value], size=17.5 if i < 2 else 14.5, color=CREAM, font="Georgia" if i < 2 else "Segoe UI", bold=i < 2, line_spacing=1.1, space_after=0)
    rect(s, 0.82, y + 0.55, 8.75, 0.012, fill=RGBColor(0x2D, 0x48, 0x52))

add_text(s, 0.82, 5.27, 8.7, 0.75, [
    "«Сократиум» — вымышленная образовательная платформа.",
    "Учебный кейс подготовлен для итогового проекта по разработке игровых мобильных приложений.",
], size=11.8, color=RGBColor(0xC5, 0xCD, 0xC6), line_spacing=1.45, space_after=0)
add_text(s, 0.82, 6.27, 8.7, 0.55, [
    "Тощев Антон Олегович · группа 254-334 · 2026",
    "Спасибо за внимание — готов ответить на вопросы.",
], size=12.2, color=CREAM, line_spacing=1.45, space_after=0)

# QR
rect(s, 10.04, 1.78, 2.62, 3.22, fill=CREAM, line=GOLD, radius=0.08)
pic_fit(s, OUT / "qr-pages.png", 10.28, 1.96, 2.14, 2.14)
add_text(s, 10.06, 4.2, 2.58, 0.27, ["Наведи камеру — играть"], size=9.3, color=RGBColor(0x5A, 0x4A, 0x34), bold=True, align=PP_ALIGN.CENTER, line_spacing=1.0, space_after=0)
add_text(s, 10.02, 5.22, 2.68, 0.96, [
    "GitHub Pages",
    "antoxa20.github.io/",
    "socratic-start/",
], size=10.2, color=RGBColor(0xC8, 0xD0, 0xC9), align=PP_ALIGN.CENTER, line_spacing=1.4, space_after=0)
footer(s, 12, dark=True)

# ---------------------------------------------------------------------------
out = OUT / "SocraticStart.pptx"
prs.save(out)
print("saved", out, out.stat().st_size)
