from __future__ import annotations

import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph


SOURCE = Path(r"C:\Users\Vince\Downloads\Bokforingstips_omskrivna_artiklar.docx")
ROOT = Path(__file__).resolve().parents[1]
DATA_OUTPUT = ROOT / "data" / "knowledge-articles.json"
INDEX_OUTPUT = ROOT / "data" / "knowledge-article-index.json"
IMAGE_OUTPUT = ROOT / "public" / "knowledge"


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")


def source_parts(url: str, title: str) -> tuple[str, str]:
    match = re.search(r"/artikel/([^/]+)/([^/?#]+?)(?:\.aspx)?$", url.strip())
    if not match:
        return "bokforing", slugify(title)
    return match.group(1).lower(), slugify(match.group(2))


SUBCATEGORY_RULES: dict[str, list[tuple[str, tuple[str, ...]]]] = {
    "blogg": [("spel-och-skatt", ("casino", "spel", "vinst"))],
    "bokforing": [
        ("lon-och-personal", ("lön", "anställd", "personal", "pension", "förmån", "semester", "traktamente", "milersättning")),
        ("moms-och-skatt", ("moms", "skatt", "deklaration", "skattekonto", "punktskatt")),
        ("forsaljning-och-intakter", ("försälj", "intäkt", "kundfordran", "kundfakt", "presentkort", "bidrag")),
        ("inkop-och-kostnader", ("inköp", "kostnad", "leverantör", "utgift", "representation", "kontors", "reklam", "förbruknings")),
        ("tillgangar-och-avskrivningar", ("tillgång", "avskriv", "inventari", "maskin", "fastighet", "lager", "värdepapper", "goodwill")),
        ("skulder-och-finansiering", ("skuld", "lån", "ränta", "leasing", "avsättning", "finansier", "obligation")),
        ("bokslut-och-arsredovisning", ("bokslut", "årsredovis", "periodisering", "upplup", "förutbet", "balansräkning", "resultaträkning")),
        ("lopande-bokforing", ("bokför", "verifikation", "kontering", "konto", "fakturametod", "kontantmetod", "avstämning", "journal")),
    ],
    "deklaration": [
        ("momsdeklaration", ("moms",)),
        ("avdrag", ("avdrag", "avdrags")),
        ("skatter-och-avgifter", ("skatt", "avgift", "arbetsgivar")),
        ("inkomstdeklaration", ("deklaration", "inkomst", "blankett", "bilaga")),
    ],
    "ekonomistyrning": [
        ("budget-och-prognos", ("budget", "prognos")),
        ("kalkylering-och-prissattning", ("kalkyl", "pris", "marginal", "pålägg", "självkostnad")),
        ("nyckeltal-och-analys", ("nyckeltal", "analys", "räntabilitet", "soliditet", "lönsamhet")),
        ("finansiering-och-likviditet", ("likvid", "finansier", "kapital", "kassaflöde", "lån")),
        ("investeringar", ("investering", "nuvärde", "annuitet", "payback")),
        ("organisation-och-styrning", ("organisation", "styrning", "ansvar", "beslut", "planering")),
    ],
    "redovisningsnormer": [
        ("k-regelverk", ("k1", "k2", "k3", "k4", "bfnar")),
        ("ifrs-och-ias", ("ifrs", "ias", "koncern")),
        ("arsredovisning", ("årsredovis", "förvaltningsberätt", "noter")),
        ("juridik-och-regler", ("lag", "jurid", "regel", "bokföringsnämnden")),
        ("vardering-och-principer", ("värder", "redovisningsprincip", "verkligt värde", "anskaffningsvärde")),
    ],
}

DEFAULT_SUBCATEGORY = {
    "blogg": "ovrigt-blogg",
    "bokforing": "ovrig-bokforing",
    "deklaration": "ovrig-deklaration",
    "ekonomistyrning": "ovrig-ekonomistyrning",
    "redovisningsnormer": "ovriga-normer",
}


def subcategory_for(category: str, title: str) -> str:
    lowered = title.casefold()
    for subcategory, keywords in SUBCATEGORY_RULES.get(category, []):
        if any(keyword in lowered for keyword in keywords):
            return subcategory
    return DEFAULT_SUBCATEGORY.get(category, "ovrigt")


def iter_blocks(document: Document):
    body = document.element.body
    for child in body.iterchildren():
        if child.tag == qn("w:p"):
            yield Paragraph(child, document)
        elif child.tag == qn("w:tbl"):
            yield Table(child, document)


def paragraph_style(paragraph: Paragraph) -> str:
    style = paragraph.style
    return style.name if style is not None else ""


def is_list(paragraph: Paragraph) -> bool:
    properties = paragraph._p.pPr
    return bool(properties is not None and properties.numPr is not None)


def table_rows(table: Table) -> list[list[str]]:
    return [[cell.text for cell in row.cells] for row in table.rows]


def image_target(paragraph: Paragraph, document: Document) -> str | None:
    blips = paragraph._p.xpath(".//a:blip")
    if not blips:
        return None
    relationship_id = blips[0].get(qn("r:embed"))
    if not relationship_id:
        return None
    return document.part.rels[relationship_id].target_ref


def main() -> None:
    if not SOURCE.exists():
        raise FileNotFoundError(SOURCE)

    document = Document(SOURCE)
    articles: list[dict] = []
    current: dict | None = None
    pending_source_url = ""

    for block in iter_blocks(document):
        if isinstance(block, Paragraph):
            style = paragraph_style(block)
            text = block.text

            if style == "Title":
                continue
            if style == "Heading 1":
                if current is not None:
                    articles.append(current)
                current = {"title": text, "blocks": []}
                pending_source_url = ""
                continue
            if current is None:
                continue
            if style == "Subtitle" and re.fullmatch(r"https?://\S+", text.strip()):
                pending_source_url = text.strip()
                category, slug = source_parts(pending_source_url, current["title"])
                current["slug"] = slug
                current["category"] = category
                current["subcategory"] = subcategory_for(category, current["title"])
                continue

            image = image_target(block, document)
            if image:
                current["blocks"].append({"type": "image", "src": "/knowledge/" + Path(image).name})
            if not text:
                continue
            if re.search(r"https?://", text):
                continue
            if style == "Heading 2":
                current["blocks"].append({"type": "heading", "text": text})
            elif is_list(block):
                if current["blocks"] and current["blocks"][-1]["type"] == "list":
                    current["blocks"][-1]["items"].append(text)
                else:
                    current["blocks"].append({"type": "list", "items": [text]})
            else:
                current["blocks"].append({"type": "paragraph", "text": text})
        elif current is not None:
            current["blocks"].append({"type": "table", "rows": table_rows(block)})

    if current is not None:
        articles.append(current)

    seen: set[str] = set()
    for position, article in enumerate(articles, start=1):
        article.setdefault("category", "bokforing")
        article.setdefault("subcategory", subcategory_for(article["category"], article["title"]))
        base_slug = article.setdefault("slug", slugify(article["title"]))
        slug = base_slug
        suffix = 2
        while slug in seen:
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        article["slug"] = slug
        article["order"] = position
        seen.add(slug)
        first_paragraph = next((item["text"] for item in article["blocks"] if item["type"] == "paragraph"), "")
        article["excerpt"] = first_paragraph

    if len(articles) != 786:
        raise RuntimeError(f"Expected 786 articles, found {len(articles)}")

    DATA_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    IMAGE_OUTPUT.mkdir(parents=True, exist_ok=True)
    DATA_OUTPUT.write_text(json.dumps(articles, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index = [{key: article[key] for key in ("slug", "title", "excerpt", "category", "subcategory", "order")} for article in articles]
    INDEX_OUTPUT.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    with zipfile.ZipFile(SOURCE) as archive:
        for image_name in ("image1.jpg", "image2.jpg"):
            (IMAGE_OUTPUT / image_name).write_bytes(archive.read(f"word/media/{image_name}"))

    total_tables = sum(1 for article in articles for block in article["blocks"] if block["type"] == "table")
    total_images = sum(1 for article in articles for block in article["blocks"] if block["type"] == "image")
    print(json.dumps({"articles": len(articles), "tables": total_tables, "images": total_images}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Import failed: {error}", file=sys.stderr)
        raise
