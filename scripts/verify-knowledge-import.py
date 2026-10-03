from __future__ import annotations

import json
import re
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(r"C:\Users\Vince\Downloads\Bokforingstips_omskrivna_artiklar.docx")


def blocks(document: Document):
    for child in document.element.body.iterchildren():
        if child.tag == qn("w:p"):
            yield Paragraph(child, document)
        elif child.tag == qn("w:tbl"):
            yield Table(child, document)


def source_articles() -> list[dict]:
    result: list[dict] = []
    current: dict | None = None
    for block in blocks(Document(SOURCE)):
        if isinstance(block, Paragraph):
            style = block.style.name if block.style else ""
            text = block.text
            if style == "Heading 1":
                if current:
                    result.append(current)
                current = {"title": text, "texts": [], "tables": 0}
            elif current and text and not (style == "Subtitle" and re.fullmatch(r"https?://\S+", text.strip())):
                current["texts"].append(text)
        elif current:
            current["tables"] += 1
            current["texts"].extend(cell.text for row in block.rows for cell in row.cells)
    if current:
        result.append(current)
    return result


def imported_articles() -> list[dict]:
    raw = json.loads((ROOT / "data" / "knowledge-articles.json").read_text(encoding="utf-8"))
    result = []
    for article in raw:
        texts: list[str] = []
        tables = 0
        for block in article["blocks"]:
            if block["type"] in {"paragraph", "heading"}:
                texts.append(block["text"])
            elif block["type"] == "list":
                texts.extend(block["items"])
            elif block["type"] == "table":
                tables += 1
                texts.extend(cell for row in block["rows"] for cell in row)
        result.append({"title": article["title"], "texts": texts, "tables": tables})
    return result


def main() -> None:
    source = source_articles()
    imported = imported_articles()
    assert len(source) == len(imported) == 786
    for position, (expected, actual) in enumerate(zip(source, imported), start=1):
        assert expected == actual, f"Mismatch in article {position}: {expected['title']}"
    serialized = (ROOT / "data" / "knowledge-articles.json").read_text(encoding="utf-8")
    assert "http://" not in serialized and "https://" not in serialized
    print(json.dumps({"articles": len(imported), "tables": sum(item["tables"] for item in imported), "links": 0}))


if __name__ == "__main__":
    main()
