"""Export Project Kabuto as a PowerPoint deck.

The 3D stage cannot live inside a PPTX. What does transfer:
- one slide per scene, in the same order
- a fade, push, or wipe between slides (the scroll was a slow crossfade)
- click-to-reveal on the CAD parts and the seven build steps, matching the live deck
- staggered fades for the ornament list, the test parts, the proof photos, and the two physics beats

Run: python3 scripts/export_pptx.py
"""

from __future__ import annotations

from pathlib import Path

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Project-Kabuto.pptx"
ASSETS = ROOT / "public" / "assets"

INK = RGBColor(0x07, 0x08, 0x0B)
CARD = RGBColor(0x13, 0x16, 0x1D)
RAISED = RGBColor(0x1C, 0x20, 0x28)
GOLD = RGBColor(0xD0, 0xA1, 0x4B)
GOLD_DIM = RGBColor(0x8A, 0x6E, 0x32)
RED = RGBColor(0xC8, 0x30, 0x3F)
TEXT = RGBColor(0xEF, 0xE4, 0xCC)
MUTED = RGBColor(0x9A, 0xA0, 0xA8)
CYAN = RGBColor(0x7F, 0xC4, 0xCF)
GREEN = RGBColor(0x8F, 0xC4, 0x9A)
LINE = RGBColor(0x2C, 0x31, 0x3A)

W = Inches(13.333)
H = Inches(7.5)


def _spid(shape) -> str:
    return shape._element.find(".//" + qn("p:cNvPr")).get("id")


class Ids:
    def __init__(self) -> None:
        self.n = 0

    def next(self) -> str:
        self.n += 1
        return str(self.n)


def _fade_par(ids: Ids, spid: str, node_type: str, delay_ms: int, dur_ms: int = 480):
    """One entrance fade. node_type: withEffect (on arrive), afterEffect, or clickEffect."""
    par = etree.Element(qn("p:par"))
    c1 = etree.SubElement(par, qn("p:cTn"))
    c1.set("id", ids.next())
    c1.set("fill", "hold")
    st = etree.SubElement(c1, qn("p:stCondLst"))
    etree.SubElement(st, qn("p:cond")).set("delay", "0")
    ch1 = etree.SubElement(c1, qn("p:childTnLst"))
    par2 = etree.SubElement(ch1, qn("p:par"))
    c2 = etree.SubElement(par2, qn("p:cTn"))
    c2.set("id", ids.next())
    c2.set("fill", "hold")
    st2 = etree.SubElement(c2, qn("p:stCondLst"))
    etree.SubElement(st2, qn("p:cond")).set("delay", "0")
    ch2 = etree.SubElement(c2, qn("p:childTnLst"))
    par3 = etree.SubElement(ch2, qn("p:par"))
    c3 = etree.SubElement(par3, qn("p:cTn"))
    c3.set("id", ids.next())
    c3.set("presetID", "10")
    c3.set("presetClass", "entr")
    c3.set("presetSubtype", "0")
    c3.set("fill", "hold")
    c3.set("nodeType", node_type)
    st3 = etree.SubElement(c3, qn("p:stCondLst"))
    etree.SubElement(st3, qn("p:cond")).set("delay", str(delay_ms))
    ch3 = etree.SubElement(c3, qn("p:childTnLst"))
    effect = etree.SubElement(ch3, qn("p:animEffect"))
    effect.set("transition", "in")
    effect.set("filter", "fade")
    bhvr = etree.SubElement(effect, qn("p:cBhvr"))
    ct = etree.SubElement(bhvr, qn("p:cTn"))
    ct.set("id", ids.next())
    ct.set("dur", str(dur_ms))
    tgt = etree.SubElement(bhvr, qn("p:tgtEl"))
    sp = etree.SubElement(tgt, qn("p:spTgt"))
    sp.set("spid", spid)
    return par


def bunch(shapes, node_type: str, delay_ms: int = 0) -> list[tuple]:
    """First shape carries the timing; the rest ride along with it."""
    out = []
    for i, shape in enumerate(shapes):
        kind = node_type if i == 0 else "withEffect"
        out.append((shape, kind, delay_ms if i == 0 else 0))
    return out


def animate(slide, steps: list[tuple]) -> None:
    """steps: (shape, node_type, delay_ms). Order is the order they play."""
    if not steps:
        return
    ids = Ids()
    timing = etree.Element(qn("p:timing"))
    tn = etree.SubElement(timing, qn("p:tnLst"))
    root_par = etree.SubElement(tn, qn("p:par"))
    root = etree.SubElement(root_par, qn("p:cTn"))
    root.set("id", ids.next())
    root.set("dur", "indefinite")
    root.set("restart", "never")
    root.set("nodeType", "tmRoot")
    root_ch = etree.SubElement(root, qn("p:childTnLst"))
    seq = etree.SubElement(root_ch, qn("p:seq"))
    seq.set("concurrent", "1")
    seq.set("nextAc", "seek")
    seq_ct = etree.SubElement(seq, qn("p:cTn"))
    seq_ct.set("id", ids.next())
    seq_ct.set("dur", "indefinite")
    seq_ct.set("nodeType", "mainSeq")
    seq_ch = etree.SubElement(seq_ct, qn("p:childTnLst"))
    for shape, node_type, delay in steps:
        seq_ch.append(_fade_par(ids, _spid(shape), node_type, delay))
    prev = etree.SubElement(seq, qn("p:prevCondLst"))
    cond = etree.SubElement(prev, qn("p:cond"))
    cond.set("evt", "onPrev")
    cond.set("delay", "0")
    tel = etree.SubElement(cond, qn("p:tgtEl"))
    etree.SubElement(tel, qn("p:sldTgt"))
    nxt = etree.SubElement(seq, qn("p:nextCondLst"))
    cond2 = etree.SubElement(nxt, qn("p:cond"))
    cond2.set("evt", "onNext")
    cond2.set("delay", "0")
    tel2 = etree.SubElement(cond2, qn("p:tgtEl"))
    etree.SubElement(tel2, qn("p:sldTgt"))
    sld = slide._element
    for old in sld.findall(qn("p:timing")):
        sld.remove(old)
    sld.append(timing)


def transition(slide, kind: str = "fade", spd: str = "med", direction: str | None = None) -> None:
    sld = slide._element
    for old in sld.findall(qn("p:transition")):
        sld.remove(old)
    trans = etree.Element(qn("p:transition"))
    trans.set("spd", spd)
    trans.set("advClick", "1")
    node = etree.SubElement(trans, qn(f"p:{kind}"))
    if direction:
        node.set("dir", direction)
    # Schema order: cSld, clrMapOvr, transition, timing.
    c_sld = sld.find(qn("p:cSld"))
    c_sld.addnext(trans)


def _set_run(run, text, size, color, bold=False, font="Calibri", italic=False):
    run.text = text
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.italic = italic
    run.font.name = font


def add_text(slide, text, l, t, w, h, size=18, color=TEXT, bold=False, font="Calibri", align=PP_ALIGN.LEFT, italic=False, anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(l, t, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    tf.margin_top = Emu(0)
    tf.margin_bottom = Emu(0)
    try:
        tf._txBody.bodyPr.set("anchor", {MSO_ANCHOR.TOP: "t", MSO_ANCHOR.MIDDLE: "ctr", MSO_ANCHOR.BOTTOM: "b"}[anchor])
    except Exception:
        pass
    p = tf.paragraphs[0]
    p.alignment = align
    _set_run(p.add_run(), text, size, color, bold, font, italic)
    return box


def add_runs(slide, lines, l, t, w, h, align=PP_ALIGN.LEFT):
    """lines: list of (text, size, color, bold, font, italic) — one paragraph each."""
    box = slide.shapes.add_textbox(l, t, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    for i, (text, size, color, bold, font, italic) in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(4)
        _set_run(p.add_run(), text, size, color, bold, font, italic)
    return box


def bg(slide):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, W, H)
    shape.fill.solid()
    shape.fill.fore_color.rgb = INK
    shape.line.fill.background()
    # Keep the background out of the animation order by sending it back.
    sp_tree = slide.shapes._spTree
    sp = shape._element
    sp_tree.remove(sp)
    sp_tree.insert(2, sp)
    return shape


def kicker(slide, n: str, label: str):
    add_text(slide, n, Inches(0.55), Inches(0.38), Inches(0.7), Inches(0.32), 13, GOLD, True, "Calibri")
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.25), Inches(0.52), Inches(0.42), Inches(0.015))
    bar.fill.solid()
    bar.fill.fore_color.rgb = GOLD
    bar.line.fill.background()
    add_text(slide, label.upper(), Inches(1.8), Inches(0.38), Inches(8), Inches(0.32), 12, GOLD, False, "Calibri")


def footer(slide, n: int, total: int = 11):
    add_text(
        slide,
        f"{n:02d}   /   {total:02d}",
        Inches(11.4),
        Inches(7.05),
        Inches(1.5),
        Inches(0.3),
        11,
        MUTED,
        False,
        "Calibri",
        PP_ALIGN.RIGHT,
    )


def card(slide, l, t, w, h, fill=CARD):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
    shape.adjustments[0] = 0.08
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill
    shape.line.color.rgb = LINE
    return shape


def pill(slide, text, l, t, color):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, Inches(1.35), Inches(0.28))
    shape.adjustments[0] = 0.5
    shape.fill.background()
    shape.line.color.rgb = color
    tf = shape.text_frame
    tf.word_wrap = False
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    _set_run(p.add_run(), text.upper(), 9, color, True)
    return shape


def fit_picture(slide, path: Path, l, t, max_w, max_h):
    pic = slide.shapes.add_picture(str(path), l, t, height=max_h)
    if pic.width > max_w:
        scale = max_w / pic.width
        pic.width = int(max_w)
        pic.height = int(pic.height * scale)
    # Center inside the box.
    pic.left = int(l + (max_w - pic.width) / 2)
    pic.top = int(t + (max_h - pic.height) / 2)
    return pic


def new_slide(prs, kind="fade", spd="med", direction=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    bg(slide)
    transition(slide, kind, spd, direction)
    return slide


def build() -> Path:
    prs = Presentation()
    prs.slide_width = W
    prs.slide_height = H
    prs.core_properties.title = "Project Kabuto"
    prs.core_properties.author = "Krish Sharma"
    prs.core_properties.subject = "AP Physics C: Mechanics"

    # ── 1. Open ──────────────────────────────────────────────
    s = new_slide(prs, "fade", "slow")
    add_text(s, "AP PHYSICS C: MECHANICS", Inches(0.7), Inches(1.7), Inches(10), Inches(0.35), 14, GOLD, True)
    title = add_text(s, "Project Kabuto", Inches(0.7), Inches(2.15), Inches(11), Inches(1.1), 60, TEXT, False, "Georgia")
    by = add_text(s, "By Krish Sharma", Inches(0.7), Inches(3.4), Inches(8), Inches(0.45), 22, GOLD, False, "Georgia", italic=True)
    line = add_text(
        s,
        "A kitchen mixing bowl, a sheet of red gift wrap, and six parts I drew myself.",
        Inches(0.7),
        Inches(4.15),
        Inches(9),
        Inches(0.7),
        20,
        TEXT,
    )
    caveat = add_text(
        s,
        "It is not a helmet you can trust. I have not hit it, and it is not going on anyone’s head.",
        Inches(0.7),
        Inches(5.05),
        Inches(9),
        Inches(0.6),
        16,
        MUTED,
    )
    footer(s, 1)
    animate(s, [
        (title, "withEffect", 150),
        (by, "afterEffect", 200),
        (line, "afterEffect", 180),
        (caveat, "afterEffect", 250),
    ])
    s.notes_slide.notes_text_frame.text = (
        "Open on the name, then the bowl. Say out loud that nothing about this is a safety claim."
    )

    # ── 2. What I borrowed ───────────────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "02", "What I borrowed")
    add_text(s, "Six nods to a real kabuto.", Inches(0.55), Inches(0.85), Inches(12), Inches(0.7), 36, TEXT, False, "Georgia")
    add_text(
        s,
        "I copied the silhouette. I did not copy the forging.",
        Inches(0.55),
        Inches(1.6),
        Inches(10),
        Inches(0.4),
        18,
        MUTED,
        italic=True,
        font="Georgia",
    )
    ornaments = [
        ("01", "Crescent crest", "maedate", "DESIGNED", GOLD, "The thing you see from the back of the room. Red PLA. A crest, not a bumper."),
        ("02", "Cardboard stripes", "suji-bachi", "OBSERVED", GREEN, "Old bowls were riveted plates. Mine is cardboard on gift wrap. Ribs you can see. Ribs that hold nothing."),
        ("03", "Side flare", "fukigaeshi", "DESIGNED", GOLD, "One printed wing on the right. The foam twins are still a drawing."),
        ("04", "Neck guard", "shikoro", "PLANNED", MUTED, "I printed one plate. The laced guard is not on the bowl yet."),
        ("05", "B medallion", "for Principal Braxton", "DESIGNED", GOLD, "A B, for you. A school mark. Not a family crest I made up."),
        ("06", "Red covering", "lacquer, sort of", "OBSERVED", GREEN, "They lacquered helmets. I used shiny gift sheet. It looks wet. It does not help in a hit."),
    ]
    anim_steps = []
    for i, (num, name, term, status, color, blurb) in enumerate(ornaments):
        col = i % 2
        row = i // 2
        x = Inches(0.55 + col * 6.35)
        y = Inches(2.2 + row * 1.5)
        shapes = [
            card(s, x, y, Inches(6.05), Inches(1.35)),
            add_text(s, num, x + Inches(0.2), y + Inches(0.18), Inches(0.6), Inches(0.35), 16, GOLD, False, "Georgia", italic=True),
            add_text(s, name, x + Inches(0.85), y + Inches(0.16), Inches(3.3), Inches(0.35), 18, TEXT, True),
            add_text(s, term, x + Inches(0.85), y + Inches(0.48), Inches(3.2), Inches(0.28), 12, GOLD, italic=True, font="Georgia"),
            add_text(s, blurb, x + Inches(0.85), y + Inches(0.8), Inches(4.9), Inches(0.42), 13, MUTED),
            pill(s, status, x + Inches(4.5), y + Inches(0.18), color),
        ]
        anim_steps.extend(bunch(shapes, "afterEffect", 140))
    footer(s, 2)
    animate(s, anim_steps)

    # ── 3. CAD, click through parts ──────────────────────────
    s = new_slide(prs, "push", "med", "l")
    kicker(s, "03", "My files")
    add_text(s, "I drew every one of them.", Inches(0.55), Inches(0.85), Inches(8), Inches(0.7), 36, TEXT, False, "Georgia")
    add_text(
        s,
        "Twenty-two lines of OpenSCAD. One red print of each. Click for the next part.",
        Inches(0.55),
        Inches(1.6),
        Inches(8),
        Inches(0.45),
        16,
        MUTED,
    )
    parts = [
        ("01", "Crescent crest", "The front horn. 96 × 78 mm."),
        ("02", "Braxton “B”", "The medallion. This is the piece that is specifically yours."),
        ("03", "Crown ridge", "A thin rib for the top. Printed. Not mounted in the photos."),
        ("04", "Crown tile", "A small plate for the back of the crown. Same story: printed, not pictured on the bowl."),
        ("05", "Side flare", "The wing. Right side only."),
        ("06", "Neck plate", "One shikoro-style plate. The rest of the neck guard is still a plan."),
    ]
    clicks = []
    for i, (num, name, blurb) in enumerate(parts):
        y = Inches(2.2 + i * 0.72)
        shapes = [
            card(s, Inches(0.55), y, Inches(7.6), Inches(0.64), RAISED),
            add_text(s, num, Inches(0.75), y + Inches(0.12), Inches(0.7), Inches(0.4), 16, GOLD, False, "Georgia", italic=True),
            add_text(s, name, Inches(1.55), y + Inches(0.08), Inches(3.2), Inches(0.28), 16, TEXT, True),
            add_text(s, blurb, Inches(1.55), y + Inches(0.32), Inches(6.2), Inches(0.26), 13, MUTED),
        ]
        clicks.extend(bunch(shapes, "clickEffect"))
    note = add_text(
        s,
        "Same as the live deck: one click, one part. After the sixth, the next click leaves the slide.",
        Inches(8.4),
        Inches(6.3),
        Inches(4.4),
        Inches(0.7),
        13,
        MUTED,
    )
    footer(s, 3)
    animate(s, clicks)
    s.notes_slide.notes_text_frame.text = note.text_frame.text

    # ── 4. Build, click through steps ────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "04", "The making")
    add_text(s, "Bowl first. Decorations after.", Inches(0.55), Inches(0.82), Inches(12), Inches(0.65), 34, TEXT, False, "Georgia")
    add_text(s, "Click. The live deck worked the same way. Nothing here plays by itself.", Inches(0.55), Inches(1.5), Inches(10), Inches(0.35), 15, MUTED)
    steps = [
        ("1", "A stainless mixing bowl", "From the house. I held a tape to it. Rim about 222 mm. Height somewhere from 114 to 127. A tape on a curve is a crooked ruler, so call those estimated.", "ESTIMATED", MUTED),
        ("2", "Ornaments, written by me", "OpenSCAD. Not a file I downloaded and renamed.", "DESIGNED", GOLD),
        ("3", "One red print of each", "I emailed the zip to Mr. Dalton on November 30. He printed them.", "OBSERVED", GREEN),
        ("4", "Red wrap over the steel", "Gift sheet. It stands in for lacquer. It is not padding and it is not armor.", "OBSERVED", GREEN),
        ("5", "Cardboard stripes", "Eight of them, rim to crown. You can see them. They do not hold the bowl together.", "OBSERVED", GREEN),
        ("6", "Ornaments on, from the CAD", "Through 2 mm holes. I have not photographed the finished bowl, so the placement is designed, not confirmed.", "DESIGNED", GOLD),
        ("7", "Next: a neck guard", "Black foam, a gold edge, cord. Planned. It is not on the bowl.", "PLANNED", MUTED),
    ]
    clicks = []
    for i, (num, name, blurb, status, color) in enumerate(steps):
        y = Inches(1.95 + i * 0.68)
        shapes = [
            card(s, Inches(0.5), y, Inches(12.3), Inches(0.62), RAISED),
            add_text(s, num, Inches(0.68), y + Inches(0.1), Inches(0.45), Inches(0.4), 18, GOLD, False, "Georgia", italic=True),
            add_text(s, name, Inches(1.2), y + Inches(0.05), Inches(4.2), Inches(0.26), 15, TEXT, True),
            add_text(s, blurb, Inches(1.2), y + Inches(0.3), Inches(9.2), Inches(0.28), 12, MUTED),
            pill(s, status, Inches(11.15), y + Inches(0.16), color),
        ]
        clicks.extend(bunch(shapes, "clickEffect"))
    footer(s, 4)
    animate(s, clicks)
    s.notes_slide.notes_text_frame.text = "Do not let this autoplay. One click per step, then the next slide."

    # ── 5. Proof gallery ─────────────────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "05", "Receipts")
    add_text(s, "I can show the trail.", Inches(0.5), Inches(0.78), Inches(8), Inches(0.55), 34, TEXT, False, "Georgia")
    add_text(
        s,
        "The code, the email, the Amazon box, and the bowl with a tape on it. Not a finished-helmet photo. I don’t have one.",
        Inches(0.5),
        Inches(1.38),
        Inches(12),
        Inches(0.4),
        15,
        MUTED,
    )
    tiles = [
        (ASSETS / "concepts" / "Traditional_Kabuto_Concept_Assembly.png", "My OpenSCAD picture. A concept, not a photo."),
        (ASSETS / "renders" / "ALL_PRINT_PARTS.png", "The six files. Render colors are not the red I printed."),
        (ASSETS / "evidence" / "print-request-email.png", "The Nov 30 email to Mr. Dalton, zip attached."),
        (ASSETS / "evidence" / "amazon-order.png", "Rhinestones, black PU leather, a mini glue gun."),
        (ASSETS / "evidence" / "bowl-side.jpg", "The bowl, sideways, with the tape."),
        (ASSETS / "evidence" / "bowl-overhead.jpg", "Across the rim: about 8¾ in, so ≈ 222 mm."),
    ]
    pics = []
    for i, (path, caption) in enumerate(tiles):
        col, row = i % 3, i // 3
        x = Inches(0.45 + col * 4.25)
        y = Inches(1.95 + row * 2.45)
        shapes = [card(s, x, y, Inches(4.05), Inches(2.3))]
        if path.exists():
            shapes.append(fit_picture(s, path, x + Inches(0.12), y + Inches(0.1), Inches(3.8), Inches(1.55)))
        shapes.append(add_text(s, caption, x + Inches(0.12), y + Inches(1.72), Inches(3.8), Inches(0.48), 11, MUTED))
        pics.extend(bunch(shapes, "afterEffect", 100))
    footer(s, 5)
    animate(s, pics)

    # ── 6. What a test would be ──────────────────────────────
    s = new_slide(prs, "wipe", "med", "d")
    kicker(s, "06", "If we ever drop something")
    add_text(s, "Four things would matter.", Inches(0.55), Inches(0.82), Inches(12), Inches(0.6), 36, TEXT, False, "Georgia")
    add_text(
        s,
        "I don’t pick the striker. You do. And I am not running this in the room today.",
        Inches(0.55),
        Inches(1.5),
        Inches(11),
        Inches(0.4),
        16,
        MUTED,
    )
    bits = [
        ("A", "Striker", "Set by you", "Whatever you choose to drop. Not my call, and not a person’s head."),
        ("B", "Shell", "Bowl, wrap, cardboard, prints", "The steel is the shell. The wrap and the stripes are costume."),
        ("C", "Test object", "A vegetable, if you approve one", "The thing we would be trying not to bruise. Still hypothetical."),
        ("D", "Support", "The stand and the table", "Change the stand and you change the hit. I have not built a fixture."),
    ]
    fades = []
    for i, (letter, name, sub, blurb) in enumerate(bits):
        x = Inches(0.5 + (i % 4) * 3.2)
        y = Inches(2.25)
        shapes = [
            card(s, x, y, Inches(3.02), Inches(3.9)),
            add_text(s, letter, x + Inches(0.2), y + Inches(0.25), Inches(1), Inches(0.6), 32, GOLD, False, "Georgia", italic=True),
            add_text(s, name, x + Inches(0.2), y + Inches(1.05), Inches(2.6), Inches(0.4), 20, TEXT, True),
            add_text(s, sub, x + Inches(0.2), y + Inches(1.5), Inches(2.6), Inches(0.7), 14, GOLD, italic=True, font="Georgia"),
            add_text(s, blurb, x + Inches(0.2), y + Inches(2.35), Inches(2.6), Inches(1.3), 14, MUTED),
        ]
        fades.extend(bunch(shapes, "afterEffect", 180))
    footer(s, 6)
    animate(s, fades)

    # ── 7. Impulse ───────────────────────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "07", "Impulse")
    add_text(s, "Stretch the shove, soften the shove.", Inches(0.55), Inches(0.82), Inches(12), Inches(0.65), 34, TEXT, False, "Georgia")
    eq = card(s, Inches(0.55), Inches(1.7), Inches(6.2), Inches(1.15))
    add_text(s, "F̄  =  J  /  Δt", Inches(0.8), Inches(1.95), Inches(5.7), Inches(0.7), 32, TEXT, False, "Georgia", PP_ALIGN.CENTER)
    add_text(
        s,
        "Impulse is the change in momentum. Hold the impulse still and double the time, and the average force drops in half.",
        Inches(0.55),
        Inches(3.05),
        Inches(6.3),
        Inches(0.9),
        16,
        TEXT,
    )
    # Two made-up readouts, second arrives on click — the slider, as a beat.
    a_shapes = [
        card(s, Inches(7.1), Inches(1.7), Inches(5.6), Inches(2.15)),
        add_text(s, "MADE-UP, SO YOU CAN SEE IT", Inches(7.35), Inches(1.85), Inches(5.1), Inches(0.3), 11, CYAN, True),
        add_text(s, "J = 2 N·s, held fixed. Contact 40 ms.", Inches(7.35), Inches(2.25), Inches(5.1), Inches(0.35), 16, TEXT),
        add_text(s, "Average force ≈ 50 N", Inches(7.35), Inches(2.7), Inches(5.1), Inches(0.45), 22, GOLD, False, "Georgia"),
        add_text(s, "Flat pulse. I did not measure this on the bowl.", Inches(7.35), Inches(3.25), Inches(5.1), Inches(0.35), 13, MUTED),
    ]
    b_shapes = [
        card(s, Inches(7.1), Inches(4.05), Inches(5.6), Inches(1.7), RAISED),
        add_text(s, "Click. Cut the time to 20 ms.", Inches(7.35), Inches(4.2), Inches(5.1), Inches(0.35), 16, TEXT, True),
        add_text(s, "Same 2 N·s. Average force ≈ 100 N.", Inches(7.35), Inches(4.65), Inches(5.1), Inches(0.4), 18, GOLD, False, "Georgia"),
        add_text(s, "Shorter contact, meaner average force.", Inches(7.35), Inches(5.15), Inches(5.1), Inches(0.35), 14, MUTED),
    ]
    tie = add_text(
        s,
        "My bowl is stiff steel, so a real hit would stay short. The gift wrap will not buy time. None of these newtons came off the helmet.",
        Inches(0.55),
        Inches(5.7),
        Inches(6.3),
        Inches(1.1),
        16,
        MUTED,
    )
    footer(s, 7)
    animate(s, [(eq, "withEffect", 100), *bunch(a_shapes, "afterEffect", 200), (tie, "afterEffect", 150), *bunch(b_shapes, "clickEffect")])

    # ── 8. Energy ────────────────────────────────────────────
    s = new_slide(prs, "push", "med", "r")
    kicker(s, "08", "Where the joules go")
    add_text(s, "The energy has to land somewhere.", Inches(0.55), Inches(0.82), Inches(12), Inches(0.65), 34, TEXT, False, "Georgia")
    eq = card(s, Inches(0.55), Inches(1.7), Inches(6.2), Inches(1.15))
    add_text(s, "W  =  F d  =  ΔK", Inches(0.8), Inches(1.95), Inches(5.7), Inches(0.7), 32, TEXT, False, "Georgia", PP_ALIGN.CENTER)
    add_text(
        s,
        "Stopping the striker is work: a force, through a distance. Shrink the distance and the force has to grow if the energy stays the same.",
        Inches(0.55),
        Inches(3.05),
        Inches(6.3),
        Inches(1.0),
        16,
        TEXT,
    )
    a_shapes = [
        card(s, Inches(7.1), Inches(1.7), Inches(5.6), Inches(2.2)),
        add_text(s, "ON PAPER", Inches(7.35), Inches(1.85), Inches(5), Inches(0.28), 11, CYAN, True),
        add_text(s, "40 N through 20 mm", Inches(7.35), Inches(2.25), Inches(5), Inches(0.4), 20, TEXT, False, "Georgia"),
        add_text(s, "0.80 J", Inches(7.35), Inches(2.7), Inches(5), Inches(0.45), 28, GOLD, False, "Georgia"),
        add_text(s, "A story problem, not a sensor reading.", Inches(7.35), Inches(3.25), Inches(5), Inches(0.35), 13, MUTED),
    ]
    b_shapes = [
        card(s, Inches(7.1), Inches(4.1), Inches(5.6), Inches(1.65), RAISED),
        add_text(s, "Click. Same 0.80 J, but only 5 mm to stop in.", Inches(7.35), Inches(4.25), Inches(5.1), Inches(0.55), 15, TEXT),
        add_text(s, "That wants about 160 N.", Inches(7.35), Inches(4.9), Inches(5.1), Inches(0.4), 20, GOLD, False, "Georgia"),
    ]
    tie = add_text(
        s,
        "A dent a few millimeters deep could only swallow that energy with a large force. I have not measured the wall, so I will not invent how far the bowl gives.",
        Inches(0.55),
        Inches(5.55),
        Inches(6.3),
        Inches(1.2),
        16,
        MUTED,
    )
    footer(s, 8)
    animate(s, [(eq, "withEffect", 80), *bunch(a_shapes, "afterEffect", 180), (tie, "afterEffect", 160), *bunch(b_shapes, "clickEffect")])
    s.notes_slide.notes_text_frame.text = (
        "The pole in the live deck was a picture of a strike, not a test. Say that if someone asks."
    )

    # ── 9. Limits ────────────────────────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "09", "What I will not bluff")
    add_text(s, "One hole. One next step.", Inches(0.55), Inches(0.85), Inches(12), Inches(0.65), 36, TEXT, False, "Georgia")
    lim = [
        card(s, Inches(0.55), Inches(1.8), Inches(12.2), Inches(1.7)),
        add_text(s, "LIMITATION", Inches(0.85), Inches(1.98), Inches(4), Inches(0.3), 12, RED, True),
        add_text(
            s,
            "The steel and the glue are untested. I make no claim about a hit.",
            Inches(0.85),
            Inches(2.4),
            Inches(11.4),
            Inches(0.8),
            26,
            TEXT,
            False,
            "Georgia",
        ),
    ]
    imp = [
        card(s, Inches(0.55), Inches(3.7), Inches(12.2), Inches(1.7)),
        add_text(s, "IF I HAD MORE TIME", Inches(0.85), Inches(3.88), Inches(5), Inches(0.3), 12, GREEN, True),
        add_text(
            s,
            "Measure the metal. Then run the drop the same way, more than once, with you watching.",
            Inches(0.85),
            Inches(4.3),
            Inches(11.4),
            Inches(0.8),
            26,
            TEXT,
            False,
            "Georgia",
        ),
    ]
    chips = []
    labels = ["Wall thickness and alloy", "How the print layers hold", "The glue joints", "The stand under it"]
    for i, label in enumerate(labels):
        x = Inches(0.55 + i * 3.15)
        shapes = [
            card(s, x, Inches(5.7), Inches(3.0), Inches(0.7), RAISED),
            add_text(s, label, x + Inches(0.15), Inches(5.88), Inches(2.7), Inches(0.4), 14, MUTED, align=PP_ALIGN.CENTER),
        ]
        chips.extend(bunch(shapes, "afterEffect", 90))
    footer(s, 9)
    animate(s, [*bunch(lim, "withEffect", 100), *bunch(imp, "clickEffect"), *chips])
    s.notes_slide.notes_text_frame.text = "Say the limitation, click, then the improvement. The four chips follow on their own."

    # ── 10. End ──────────────────────────────────────────────
    s = new_slide(prs, "fade", "slow")
    add_text(s, "10", Inches(0.7), Inches(0.85), Inches(1), Inches(0.3), 13, GOLD, True)
    end = add_text(s, "End.", Inches(0.7), Inches(1.2), Inches(6), Inches(1.1), 72, TEXT, False, "Georgia")
    kanji = add_text(s, "兜", Inches(8.6), Inches(1.5), Inches(4), Inches(2.2), 120, GOLD, False, "Hiragino Mincho ProN", PP_ALIGN.CENTER)
    add_text(s, "かぶと", Inches(8.6), Inches(3.8), Inches(4), Inches(0.4), 18, GOLD, False, "Hiragino Mincho ProN", PP_ALIGN.CENTER)
    add_text(s, "kabuto, a helmet", Inches(8.6), Inches(4.2), Inches(4), Inches(0.35), 14, MUTED, False, "Georgia", PP_ALIGN.CENTER, italic=True)
    vert = add_text(
        s,
        "測って、初めて分かる。",
        Inches(0.7),
        Inches(3.3),
        Inches(7),
        Inches(0.55),
        26,
        TEXT,
        False,
        "Hiragino Mincho ProN",
    )
    gloss = add_text(s, "You only know after you measure.", Inches(0.7), Inches(3.95), Inches(7), Inches(0.4), 16, MUTED, italic=True, font="Georgia")
    sign = add_text(s, "Krish Sharma", Inches(0.7), Inches(5.6), Inches(4), Inches(0.4), 18, TEXT, False, "Georgia")
    seal = add_text(s, "クリシュ", Inches(3.3), Inches(5.45), Inches(1.4), Inches(0.55), 16, RED, False, "Hiragino Mincho ProN", PP_ALIGN.CENTER)
    footer(s, 10)
    animate(s, [
        (end, "withEffect", 100),
        (kanji, "afterEffect", 200),
        (vert, "afterEffect", 200),
        (gloss, "afterEffect", 120),
        (sign, "afterEffect", 200),
        (seal, "afterEffect", 80),
    ])

    # ── 11. Appendix ─────────────────────────────────────────
    s = new_slide(prs, "fade")
    kicker(s, "11", "If you ask")
    add_text(s, "The two equations, and nothing extra.", Inches(0.55), Inches(0.85), Inches(12), Inches(0.6), 32, TEXT, False, "Georgia")
    e1 = card(s, Inches(0.55), Inches(1.8), Inches(12.2), Inches(1.6))
    add_text(s, "J  =  ∫ F dt  =  Δp", Inches(0.85), Inches(2.15), Inches(11.5), Inches(0.6), 32, TEXT, False, "Georgia")
    add_text(s, "Impulse equals the push added up over time, which is the change in momentum.", Inches(0.85), Inches(2.8), Inches(11), Inches(0.35), 16, MUTED)
    e2 = card(s, Inches(0.55), Inches(3.65), Inches(12.2), Inches(1.6))
    add_text(s, "W net  =  ΔK", Inches(0.85), Inches(4.0), Inches(11.5), Inches(0.6), 32, TEXT, False, "Georgia")
    add_text(s, "Net work equals the change in kinetic energy.", Inches(0.85), Inches(4.65), Inches(11), Inches(0.35), 16, MUTED)
    add_text(
        s,
        "The 2 N·s, the 50 N, the 0.80 J: I picked those so the pattern would show. They are not readings from this bowl.",
        Inches(0.55),
        Inches(5.6),
        Inches(12),
        Inches(0.7),
        16,
        MUTED,
    )
    footer(s, 11)
    animate(s, [(e1, "withEffect", 80), (e2, "afterEffect", 200)])

    prs.save(OUT)
    return OUT


if __name__ == "__main__":
    print(build())
