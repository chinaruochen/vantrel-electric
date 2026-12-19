"""Rebuild the English product catalog: python tools/catalog.py (Pillow, reportlab)."""

from io import BytesIO
from pathlib import Path

from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas

SITE = Path(__file__).resolve().parents[1] / "site"
OUTPUT = SITE / "downloads" / "vantrel-catalog.pdf"
W, H = A4
M = 38
R = W - M
INK, ORANGE = "#17191B", "#FF631F"
WHITE, MID, PALE, LINE = "#FFFFFF", "#515A60", "#C6CBCF", "#CDD2D4"
BOLD, TEXT = "Helvetica-Bold", "Helvetica"

# Dimensions in millimetres are always height, width, depth.
PRODUCTS = [
    dict(
        family="VE", name="Wall-mounted steel enclosures", image="steel",
        intro="For panel builders who fit their own controls and terminals.",
        facts=[
            ("Supply", "Empty enclosure"),
            ("Material", "Powder-coated mild steel"),
            ("Finish", "RAL 7035"),
            ("Mounting", "Wall mount"),
        ],
        models=[("VE-43", 400, 300, 200), ("VE-64", 600, 400, 250), ("VE-86", 800, 600, 300)],
        notes=[
            ("Layout", "Mark cable entries, door cutouts and mounting plate positions on the drawing."),
            ("Clearance", "Check the space for wiring, the door swing and the depth of the fitted equipment."),
        ],
        quote="Include the model, quantity, delivery location and any cutout drawings. Specify the installation environment and required protection level.",
    ),
    dict(
        family="VX", name="Stainless steel enclosures", image="inox",
        intro="For projects that specify a stainless housing and a particular surface finish.",
        facts=[
            ("Supply", "Empty enclosure"),
            ("Material", "304 or 316L stainless steel"),
            ("Finish", "Brushed"),
            ("Hardware", "To project specification"),
        ],
        models=[("VX-33", 300, 300, 150), ("VX-54", 500, 400, 200), ("VX-65", 600, 500, 250)],
        notes=[
            ("Exposure", "Describe moisture, cleaning agents and salt exposure before selecting a steel grade."),
            ("Fabrication", "Show the cable entries, mounting points and any canopy or lock requirements."),
        ],
        quote="Include the model, steel grade, quantity and delivery location. List any material records or test reports required for your project.",
    ),
    dict(
        family="VD", name="Modular distribution boards", image="board",
        intro="For surface-mounted installations with a defined modular device layout.",
        facts=[
            ("Mounting", "Surface mount"),
            ("Housing", "Coated steel"),
            ("Cover", "Smoked cover"),
            ("Configuration", "To project drawing"),
        ],
        models=[("VD-12", 1, 12), ("VD-24", 2, 24), ("VD-36", 3, 36)],
        notes=[
            ("Capacity", "Allow for the width of each device and any spare positions when choosing a row count."),
            ("Components", "Confirm devices, ratings and wiring for each project. The image shows one possible layout."),
        ],
        quote="Include the model, quantity, destination, single-line diagram and device list. Specify which components should be supplied and fitted.",
    ),
]


def box(c, x, top, width, height, color):
    c.setFillColor(HexColor(color))
    c.rect(x, H - top - height, width, height, stroke=0, fill=1)


def line(c, x, end, top, color=LINE):
    box(c, x, top, end - x, 0.65, color)


def label(c, x, y, text, size=11, font=TEXT, color=INK, track=0, right=False):
    width = stringWidth(text, font, size) + max(len(text) - 1, 0) * track
    start = x - width if right else x
    if start < 0 or start + width > W:
        raise ValueError(f"Page overflow: {text}")
    obj = c.beginText(start, H - y)
    obj.setFont(font, size)
    obj.setCharSpace(track)
    obj.setFillColor(HexColor(color))
    obj.textOut(text)
    c.drawText(obj)


def paragraph(c, x, y, width, text, size=11.3, leading=16, lines=3, color=MID):
    rows = [""]
    for word in text.split():
        candidate = (rows[-1] + " " + word).strip()
        if stringWidth(candidate, TEXT, size) > width:
            rows.append(word)
        else:
            rows[-1] = candidate
    if len(rows) > lines:
        raise ValueError(f"Paragraph overflow: {text}")
    for idx, row in enumerate(rows):
        label(c, x, y + idx * leading, row, size, TEXT, color)


def photo(c, asset, x, top, width):
    with Image.open(SITE / "assets" / f"{asset}.webp") as image:
        height = width * image.height / image.width
        stream = BytesIO()
        image.convert("RGB").save(stream, "JPEG", quality=91, optimize=True, subsampling=0)
        stream.seek(0)
        c.drawImage(ImageReader(stream), x, H - top - height, width, height)


def brand(c, dark=False):
    fg = WHITE if dark else INK
    # Same geometry as site/assets/mark.svg, kept as vector paths for print.
    c.setFillColor(HexColor(ORANGE))
    for polygon in (
        ((0, 3), (13, 3), (25.8, 25.1), (19.3, 36.4)),
        ((38.5, 3), (52, 3), (29.6, 42), (16.2, 42)),
        ((22.2, 3), (32.7, 3), (27.4, 12.1)),
    ):
        symbol = c.beginPath()
        for i, (x, y) in enumerate(polygon):
            (symbol.lineTo if i else symbol.moveTo)(M + x * .55, H - 31 - y * .55)
        symbol.close()
        c.drawPath(symbol, fill=1, stroke=0)
    label(c, M + 35, 49.5, "VANTREL", 16, BOLD, fg, -0.3)
    label(c, M + 114, 49.5, "ELECTRIC", 10.8, TEXT, fg, 1.1)
    label(c, R, 48, "PRODUCT CATALOG", 9, BOLD, PALE if dark else MID, 1.25, True)
    line(c, M, R, 75, "#434648" if dark else LINE)


def footer(c, page):
    dark = page == 1
    line(c, M, R, H - 59, "#434648" if dark else LINE)
    label(c, M, H - 36, "Illustrative range. Confirm specifications and market requirements before ordering.",
          9.3, TEXT, PALE if dark else MID)
    label(c, R, H - 36, f"0{page}  /  04", 9.3, BOLD, WHITE if dark else INK, .45, True)
    c.showPage()


def cover(c):
    c.bookmarkPage("top")
    c.addOutlineEntry("Product overview", "top")
    box(c, 0, 0, W, H, INK)
    brand(c, True)
    label(c, M, 145, "Electrical enclosures", 46, BOLD, WHITE, -1.6)
    label(c, M, 194, "& distribution boards", 46, BOLD, WHITE, -1.6)
    photo(c, "hero", 0, 234, W)
    label(c, M, 546, "SERIES INDEX", 9.3, BOLD, PALE, 1.35)
    label(c, R, 546, "PAGE", 9.3, BOLD, PALE, 1.35, True)
    for idx, item in enumerate(PRODUCTS):
        top = 566 + idx * 62
        line(c, M, R, top, "#434648")
        label(c, M, top + 37, item["family"] + " Series", 14, BOLD, ORANGE, -.15)
        label(c, M + 103, top + 37, item["name"], 15.5, TEXT, WHITE, -.12)
        label(c, R, top + 37, f"0{idx+2}", 14, BOLD, WHITE, 0, True)
        c.linkRect("", item["family"], (M, H-top-60, R, H-top), relative=0, thickness=0)
    footer(c, 1)


def detail(c, item, page):
    code = item["family"]
    board = code == "VD"
    c.bookmarkPage(code)
    c.addOutlineEntry(code + " Series / " + item["name"], code)
    brand(c)
    c.linkRect("", "top", (M, H-60, M+182, H-27), relative=0, thickness=0)
    box(c, M, 96, 21, 3, ORANGE)
    label(c, M+30, 102, code + " Series", 12, BOLD)
    label(c, M, 142, item["name"], 31, BOLD, INK, -1)
    label(c, M, 167, item["intro"], 11.5, TEXT, MID)
    photo(c, item["image"], M, 192, 232)
    for i, (name, value) in enumerate(item["facts"]):
        top = 192 + i * 58
        line(c, 300, R, top)
        label(c, 300, top+21, name.upper(), 8.5, BOLD, MID, 1.2)
        label(c, 300, top+41, value, 13.3, BOLD, INK, -.25)
    line(c, 300, R, 424)
    label(c, M, 460, "Model selection", 18, BOLD, INK, -.45)
    key = "TOTAL CAPACITY" if board else "H × W × D   /   mm"
    label(c, R, 458, key, 9.4, BOLD, MID, .7, True)
    box(c, M, 475, R-M, 28, INK)
    headers = ("Model", "Rows", "Modules") if board else ("Model", "Height", "Width", "Depth")
    positions = [M+12, 342, R-13] if board else [M+12, 270, 407, R-13]
    for i, (name, pos) in enumerate(zip(headers, positions)):
        label(c, pos, 493, name, 10, BOLD, WHITE, right=i>0)
    for index, row in enumerate(item["models"]):
        y = 523 + index * 30
        for i, (value, pos) in enumerate(zip(row, positions)):
            label(c, pos, y, str(value), 11.7, TEXT if i else BOLD, right=i>0)
        line(c, M, R, y+10)
    for x, (name, value) in zip((M, 310), item["notes"]):
        label(c, x, 627, name, 12.7, BOLD)
        paragraph(c, x, 646, 240, value)
    box(c, M, 707, 3.5, 54, ORANGE)
    label(c, M+14, 717, "For a quotation", 12.7, BOLD)
    paragraph(c, M+14, 736, R-M-18, item["quote"], lines=2)
    footer(c, page)


def main():
    OUTPUT.parent.mkdir(exist_ok=True, parents=True)
    c = Canvas(str(OUTPUT), pagesize=A4, pageCompression=1, invariant=1, lang="en")
    c.setTitle("Vantrel Electric | Electrical enclosures and distribution boards")
    c.setAuthor("Vantrel Electric")
    c.setSubject("Illustrative product catalog for VE, VX and VD series")
    cover(c)
    for page, item in enumerate(PRODUCTS, start=2):
        detail(c, item, page)
    c.save()


if __name__ == "__main__":
    main()
