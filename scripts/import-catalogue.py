"""Rebuild the website catalogue from the shop's Excel files.

    pip install pillow
    python scripts/import-catalogue.py            (run from the front-end folder)

Reads the three workbooks in the folder above front-end (or the folder given as argument) and
rewrites, from scratch:

    src/data/products.json    rayons, categories and one entry per spreadsheet row
    public/products/*.webp    one photo per distinct picture, trimmed, squared, on white

Each sheet has the columns "catégorie | photo | nom de produit | prix"; the photo is a picture
placed *in* the cell. Names are tidied on the way (accents, brand capitals, the weight moved to
its own field): see FIXES and BRANDS below. Anything edited by hand in products.json is lost on
the next import, so corrections belong either in the Excel file or in those two lists.
"""
import io
import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

FRONT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else FRONT.parent
OUT_JSON = FRONT / "src" / "data" / "products.json"
OUT_IMG = FRONT / "public" / "products"

RAYONS = [
    {"id": "chats", "label": "Chats", "animal": "Chat"},
    {"id": "chiens", "label": "Chiens", "animal": "Chien"},
]
# (workbook, text of the "catégorie" cell without accents or capitals) -> category on the site.
# The order of this list is the order of the catalogue.
CATEGORIES = [
    ("Aliments chat.xlsx", "croquettes chat", {"id": "chat-croquettes", "rayon": "chats", "label": "Croquettes"}),
    ("Aliments chat.xlsx", "humides chat", {"id": "chat-patees", "rayon": "chats", "label": "Pâtées & sachets"}),
    ("Aliments chat.xlsx", "friandises chat", {"id": "chat-friandises", "rayon": "chats", "label": "Friandises"}),
    ("LITIERE&CO.xlsx", "litiere", {"id": "chat-litiere", "rayon": "chats", "label": "Litière"}),
    ("LITIERE&CO.xlsx", "accessoires litiere", {"id": "chat-accessoires", "rayon": "chats", "label": "Accessoires"}),
    ("Aliments chien.xlsx", "croquettes chien", {"id": "chien-croquettes", "rayon": "chiens", "label": "Croquettes"}),
    ("Aliments chien.xlsx", "humides chien", {"id": "chien-patees", "rayon": "chiens", "label": "Pâtées"}),
    ("Aliments chien.xlsx", "friandises chien", {"id": "chien-friandises", "rayon": "chiens", "label": "Friandises"}),
]

# Spelling and accents, applied to every product name (case-insensitive).
FIXES = [
    (r"st[ée]rilis[ée]", "stérilisé"),
    (r"\bmonfe\b", "Monge"),
    (r"\bbraquette\b", "barquette"),
    (r"\bvollailes\b", "volailles"),
    (r"\bboeuf\b", "bœuf"),
    (r"\bpat[ée]e\b", "pâtée"),
    (r"\bpaté\b", "pâté"),
    (r"\bclumbing\b", "clumping"),
    (r"\blitiere\b", "litière"),
    (r"\bbac a\b", "bac à"),
    (r"\bboard\b", "bord"),
    (r"\bhygienique\b", "hygiénique"),
    (r"\bhypoallergenique\b", "hypoallergénique"),
    (r"\btoutes race\b", "toutes races"),
    (r"\blecher\b", "lécher"),
    (r"\bfraiche\b", "fraîche"),
    (r"\bmarseille\b", "Marseille"),
]

# How each brand is written on the site. Longest first, so "brit care" wins over "brit".
BRANDS = [
    ("brit premium by nature", "Brit Premium by Nature"),
    ("morando professional", "Morando Professional"),
    ("gourmet revelations", "Gourmet Revelations"),
    ("gourmet gold", "Gourmet Gold"),
    ("miglior gatto", "Miglior Gatto"),
    ("miglior cane", "Miglior Cane"),
    ("royal canin", "Royal Canin"),
    ("brit care", "Brit Care"),
    ("carnilove", "Carnilove"),
    ("carniplus", "Carniplus"),
    ("croc'cat", "Croc'Cat"),
    ("biokitty", "BioKitty"),
    ("cotagro", "Cotagro"),
    ("morando", "Morando"),
    ("petclay", "Petclay"),
    ("plaisir", "Plaisir"),
    ("serrano", "Serrano"),
    ("whiskas", "Whiskas"),
    ("josera", "Josera"),
    ("mypets", "Mypets"),
    ("vancat", "VanCat"),
    ("voskes", "Voskes"),
    ("dogsy", "Dogsy"),
    ("félix", "Félix"),
    ("monge", "Monge"),
    ("ownat", "Ownat"),
    ("rocat", "Rocat"),
    ("savic", "Savic"),
    ("truly", "Truly"),
    ("wanpy", "Wanpy"),
    ("croci", "Croci"),
    ("brit", "Brit"),
    ("josi", "Josi"),
    ("tomi", "Tomi"),
]


# ------------------------------------------------------------------ reading
NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "rd": "http://schemas.microsoft.com/office/spreadsheetml/2017/richdata",
}


def read_sheet(book: zipfile.ZipFile):
    """Rows of the first sheet as {column letter: text | {"img": media file name}}."""
    xml = lambda name: ET.fromstring(book.read(name))  # noqa: E731

    strings = ["".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])) for si in xml("xl/sharedStrings.xml").findall("m:si", NS)]

    # A picture in a cell is a "rich value": cell vm="n" -> metadata -> rich value -> relationship -> media file.
    meta = xml("xl/metadata.xml")
    future = next(fm for fm in meta.findall("m:futureMetadata", NS) if fm.get("name") == "XLRICHVALUE")
    rich_index = [int(bk.find(".//{%s}rvb" % NS["rd"]).get("i")) for bk in future.findall("m:bk", NS)]
    by_vm = [rich_index[int(bk.find("m:rc", NS).get("v"))] for bk in meta.find("m:valueMetadata", NS).findall("m:bk", NS)]
    rel_index = [int(rv.find("rd:v", NS).text) for rv in xml("xl/richData/rdrichvalue.xml").findall("rd:rv", NS)]
    rel_ids = [el.get("{%s}id" % NS["r"]) for el in xml("xl/richData/richValueRel.xml")]
    targets = {el.get("Id"): el.get("Target") for el in xml("xl/richData/_rels/richValueRel.xml.rels")}

    rows = []
    for row in xml("xl/worksheets/sheet1.xml").find("m:sheetData", NS).findall("m:row", NS):
        cells = {}
        for c in row.findall("m:c", NS):
            column = re.match(r"[A-Z]+", c.get("r")).group(0)
            value = c.find("m:v", NS)
            if c.get("vm"):
                media = targets[rel_ids[rel_index[by_vm[int(c.get("vm")) - 1]]]]
                cells[column] = {"img": media.rsplit("/", 1)[-1]}
            elif value is not None and value.text:
                cells[column] = strings[int(value.text)] if c.get("t") == "s" else value.text
        if cells:
            rows.append((int(row.get("r")), cells))
    return rows


# -------------------------------------------------------------------- names
UNITS = {"kg": "kg", "gr": "g", "g": "g", "l": "L"}
PACK = re.compile(r"(\d+)\s*\*\s*(\d+(?:[.,]\d+)?)\s*(kg|gr|g|l)\b", re.I)
SIZE = re.compile(r"(\d+(?:[.,]\d+)?)\s*(kg|gr|g|l)\b", re.I)


def slug(text: str) -> str:
    text = text.lower().replace("œ", "oe").replace("&", " et ").replace("×", "x")
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def clean(raw: str):
    """'josi chaton 1,9KG' -> ('Josi chaton', '1,9 kg', 'Josi')"""
    s = re.sub(r"\s+", " ", raw).strip()
    for pattern, replacement in FIXES:
        s = re.sub(pattern, replacement, s, flags=re.I)

    size = None
    m = PACK.search(s)
    if m:
        size = f"{m.group(1)} × {m.group(2).replace('.', ',')} {UNITS[m.group(3).lower()]}"
    else:
        found = list(SIZE.finditer(s))
        if found:
            m = found[-1]
            size = f"{m.group(1).replace('.', ',')} {UNITS[m.group(2).lower()]}"
    if m:
        s = s[: m.start()] + " " + s[m.end() :]
    if re.search(r"\bpcs\b", s, flags=re.I):
        s = re.sub(r"\bpcs\b", "", s, flags=re.I)
        size = "à l’unité"

    s = re.sub(r"\s*&\s*", " & ", s)
    s = re.sub(r"\s+", " ", s).strip(" ,")

    brand = None
    for needle, canonical in BRANDS:
        hit = re.search(r"(?<![\w’'])" + re.escape(needle) + r"(?![\w])", s, flags=re.I)
        if hit:
            s = s[: hit.start()] + canonical + s[hit.end() :]
            brand = canonical
            break
    return s[0].upper() + s[1:], size, brand


# ------------------------------------------------------------------- photos
PAD = 0.07  # margin around the product, as a share of the square
MAX = 640  # px


def whiten(im: Image.Image) -> Image.Image:
    """Near-white studio backgrounds become pure white, so they vanish under the site's multiply blend."""
    w, h = im.size
    b = max(2, round(min(w, h) * 0.02))
    ring = []
    for box in ((0, 0, w, b), (0, h - b, w, h), (0, 0, b, h), (w - b, 0, w, h)):
        ring.extend(im.crop(box).get_flattened_data())
    ring.sort(key=sum)
    bg = ring[len(ring) // 2]
    if min(bg) < 205 or max(bg) - min(bg) > 14 or min(bg) >= 254:
        return im
    return Image.merge("RGB", [ch.point(lambda v, g=255 / c: min(255, round(v * g))) for ch, c in zip(im.split(), bg)])


def ink_mask(im: Image.Image, threshold: int = 244) -> Image.Image:
    darkest = im.split()[0]
    for ch in im.split()[1:]:
        darkest = ImageChops.darker(darkest, ch)
    return darkest.point(lambda v: 255 if v < threshold else 0)


def strip_frame(im: Image.Image) -> Image.Image:
    """Drop a thin keyline drawn around the whole picture (a screenshot's border).

    A keyline is what bounds the picture on all four sides at once, with white just inside it.
    """
    for _ in range(3):
        mask = ink_mask(im, 240)
        box = mask.getbbox()
        if not box:
            return im
        l, t, r, b = box
        if r - l < 60 or b - t < 60:
            return im

        def coverage(strip_box, vertical):
            """Share of the strip's length that has ink anywhere across its thickness."""
            strip = mask.crop(strip_box)
            w, h = strip.size
            lines = [strip.crop((i, 0, i + 1, h)) for i in range(w)] if vertical else [strip.crop((0, i, w, i + 1)) for i in range(h)]
            acc = lines[0]
            for line in lines[1:]:
                acc = ImageChops.lighter(acc, line)
            return acc.histogram()[255] / (acc.size[0] * acc.size[1])

        th, gap = 3, max(8, round(min(r - l, b - t) * 0.03))
        outer = [
            coverage((l, t, l + th, b), True),
            coverage((r - th, t, r, b), True),
            coverage((l, t, r, t + th), False),
            coverage((l, b - th, r, b), False),
        ]
        inner = [
            coverage((l + gap, t + gap, l + gap + th, b - gap), True),
            coverage((r - gap - th, t + gap, r - gap, b - gap), True),
            coverage((l + gap, t + gap, r - gap, t + gap + th), False),
            coverage((l + gap, b - gap - th, r - gap, b - gap), False),
        ]
        if min(outer) < 0.8 or max(inner) > 0.3:
            return im
        im = im.crop((l + gap, t + gap, r - gap, b - gap))
    return im


def packshot(data: bytes, dst: Path):
    """Trim the empty margins, centre the product in a white square, save as WebP."""
    im = Image.open(io.BytesIO(data)).convert("RGBA")
    flat = Image.new("RGB", im.size, (255, 255, 255))
    flat.paste(im, mask=im.split()[3])
    flat = whiten(strip_frame(flat))

    box = ink_mask(flat).filter(ImageFilter.MinFilter(3)).getbbox()  # the filter ignores stray JPEG specks
    if box:
        grow = round(max(box[2] - box[0], box[3] - box[1]) * 0.02) + 2
        flat = flat.crop((max(0, box[0] - grow), max(0, box[1] - grow), min(flat.size[0], box[2] + grow), min(flat.size[1], box[3] + grow)))

    side = min(MAX, max(96, round(max(flat.size) / (1 - 2 * PAD))))
    scale = min(1.0, round(side * (1 - 2 * PAD)) / max(flat.size))
    if scale < 1.0:
        flat = flat.resize((max(1, round(flat.size[0] * scale)), max(1, round(flat.size[1] * scale))), Image.LANCZOS)
    canvas = Image.new("RGB", (side, side), (255, 255, 255))
    canvas.paste(flat, ((side - flat.size[0]) // 2, (side - flat.size[1]) // 2))
    canvas.save(dst, "WEBP", quality=82, method=6)


# -------------------------------------------------------------------- build
def main():
    sys.stdout.reconfigure(encoding="utf-8")
    workbooks = list(dict.fromkeys(name for name, _, _ in CATEGORIES))
    missing = [name for name in workbooks if not (SOURCE / name).is_file()]
    if missing:
        sys.exit(f"Not found in {SOURCE}: {', '.join(missing)}")

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    for old in OUT_IMG.glob("*.webp"):
        old.unlink()

    category_for = {(name, key): category for name, key, category in CATEGORIES}
    found = {category["id"]: [] for _, _, category in CATEGORIES}
    ids, image_names, skipped = set(), set(), []

    for name in workbooks:
        with zipfile.ZipFile(SOURCE / name) as book:
            rows = read_sheet(book)
            header = {str(v).strip().lower(): k for k, v in rows[0][1].items() if isinstance(v, str)}
            c_cat, c_img, c_name, c_price = header["catégorie"], header["photo"], header["nom de produit"], header["prix"]
            category, image_for = None, {}

            for number, cells in rows[1:]:
                if c_cat in cells:  # merged cell: only the first row of each block carries the category
                    key = slug(cells[c_cat]).replace("-", " ")
                    if (name, key) not in category_for:
                        sys.exit(f"{name}, row {number}: unknown category “{cells[c_cat].strip()}”. Add it to CATEGORIES.")
                    category = category_for[(name, key)]
                if c_name not in cells:
                    continue
                if category is None or c_price not in cells:
                    skipped.append(f"{name}, row {number}: {cells[c_name].strip()} (no {'category' if category is None else 'price'})")
                    continue

                label, size, brand = clean(cells[c_name])
                price = round(float(str(cells[c_price]).replace(",", ".")), 3)
                price = int(price) if price == int(price) else price

                pid = slug(f"{label} {size or ''}")
                if pid in ids:
                    pid = f"{category['id']}-{pid}"
                if pid in ids:
                    skipped.append(f"{name}, row {number}: {cells[c_name].strip()} (same name and size as another row)")
                    continue
                ids.add(pid)

                image = None
                media = cells[c_img]["img"] if isinstance(cells.get(c_img), dict) else None
                if media and media not in image_for:
                    base = slug(label)
                    file, n = base, 2
                    while file in image_names:
                        file, n = f"{base}-{n}", n + 1
                    image_names.add(file)
                    packshot(book.read(f"xl/media/{media}"), OUT_IMG / f"{file}.webp")
                    image_for[media] = f"products/{file}.webp"
                if media:
                    image = image_for[media]

                found[category["id"]].append(
                    {"id": pid, "category": category["id"], "brand": brand, "name": label, "size": size, "price": price, "image": image}
                )

    data = {
        "currency": "DT",
        "rayons": RAYONS,
        "categories": [category for _, _, category in CATEGORIES],
        "products": [product for products in found.values() for product in products],
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    for cid, products in found.items():
        print(f"{len(products):4}  {cid}")
    print(f"{len(data['products']):4}  products, {len(image_names)} photos ({sum(f.stat().st_size for f in OUT_IMG.glob('*.webp')) // 1024} KB)")
    for line in skipped:
        print("skipped:", line)


if __name__ == "__main__":
    main()
