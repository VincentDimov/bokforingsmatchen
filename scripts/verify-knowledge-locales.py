from __future__ import annotations

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load(name: str):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8-sig"))


def main() -> None:
    swedish = load("knowledge-articles.json")
    english = load("knowledge-articles.en.json")
    swedish_index = load("knowledge-article-index.json")
    english_index = load("knowledge-article-index.en.json")
    assert len(swedish) == len(english) == len(swedish_index) == len(english_index) == 881

    translated_strings = 0
    total_strings = 0
    for source, translation, source_index, translation_index in zip(
        swedish, english, swedish_index, english_index
    ):
        assert source["slug"] == translation["slug"]
        assert source["category"] == translation["category"]
        assert source["subcategory"] == translation["subcategory"]
        assert source["order"] == translation["order"]
        assert len(source["blocks"]) == len(translation["blocks"])
        assert translation["title"].strip() and translation["excerpt"].strip()
        assert source_index == {
            key: source[key]
            for key in ("title", "slug", "category", "subcategory", "excerpt", "order")
        }
        assert translation_index == {
            key: translation[key]
            for key in ("title", "slug", "category", "subcategory", "excerpt", "order")
        }
        total_strings += 2
        translated_strings += int(source["title"] != translation["title"])
        translated_strings += int(source["excerpt"] != translation["excerpt"])

        for source_block, translated_block in zip(source["blocks"], translation["blocks"]):
            assert source_block["type"] == translated_block["type"]
            block_type = source_block["type"]
            if block_type in {"paragraph", "heading"}:
                assert translated_block["text"].strip()
                total_strings += 1
                translated_strings += int(source_block["text"] != translated_block["text"])
            elif block_type == "list":
                assert len(source_block["items"]) == len(translated_block["items"])
                assert all(item.strip() for item in translated_block["items"])
                total_strings += len(source_block["items"])
                translated_strings += sum(a != b for a, b in zip(source_block["items"], translated_block["items"]))
            elif block_type == "table":
                assert [len(row) for row in source_block["rows"]] == [len(row) for row in translated_block["rows"]]
                source_cells = [cell for row in source_block["rows"] for cell in row if cell]
                translated_cells = [cell for row in translated_block["rows"] for cell in row if cell]
                assert len(source_cells) == len(translated_cells)
                assert all(cell.strip() for cell in translated_cells)
                total_strings += len(source_cells)
                translated_strings += sum(a != b for a, b in zip(source_cells, translated_cells))
            elif block_type == "image":
                assert source_block["src"] == translated_block["src"]

    assert translated_strings > 0
    assert "http://" not in json.dumps(english) and "https://" not in json.dumps(english)
    print(json.dumps({"articles": len(english), "strings": total_strings, "translated_strings": translated_strings, "links": 0}))


if __name__ == "__main__":
    main()
