from __future__ import annotations

import copy
import json
import re
import sys
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "knowledge-articles.json"
ARTICLE_OUTPUT = ROOT / "data" / "knowledge-articles.en.json"
INDEX_OUTPUT = ROOT / "data" / "knowledge-article-index.en.json"

GLOSSARY = {
    "Konto": "Account",
    "Benämning": "Description",
    "Debet": "Debit",
    "Kredit": "Credit",
    "Datum": "Date",
    "Belopp": "Amount",
    "Summa": "Total",
    "Moms": "VAT",
    "Bokföring": "Bookkeeping",
    "Klassificering": "Classification",
    "Erkännande": "Recognition",
    "Värdering": "Valuation",
    "Moms och beskattning": "VAT and taxation",
    "Bokslut och årsredovisning": "Closing and annual report",
    "Sidoordnat register och avstämning": "Subsidiary ledger and reconciliation",
    "Ingående moms": "Input VAT",
    "Utgående moms": "Output VAT",
}


def get_translation_engine():
    import argostranslate.settings as settings
    import argostranslate.translate as translate
    import ctranslate2

    languages = translate.get_installed_languages()
    source_language = next(language for language in languages if language.code == "sv")
    target_language = next(language for language in languages if language.code == "en")
    cached = source_language.get_translation(target_language)
    underlying = cached.underlying
    if underlying.translator is None:
        underlying.translator = ctranslate2.Translator(
            str(underlying.pkg.package_path / "model"),
            device=settings.device,
            inter_threads=max(2, settings.inter_threads),
            intra_threads=max(2, settings.intra_threads),
            compute_type=settings.compute_type,
        )
    return underlying


def collect_texts(articles: list[dict]) -> list[str]:
    texts: dict[str, None] = {}
    for article in articles:
        texts.setdefault(article["title"], None)
        texts.setdefault(article["excerpt"], None)
        for block in article["blocks"]:
            if block["type"] in {"paragraph", "heading"}:
                texts.setdefault(block["text"], None)
            elif block["type"] == "list":
                for item in block["items"]:
                    texts.setdefault(item, None)
            elif block["type"] == "table":
                for row in block["rows"]:
                    for cell in row:
                        texts.setdefault(cell, None)
    return [text for text in texts if text]


def split_for_translation(line: str, maximum_characters: int = 700) -> list[str]:
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-ZÅÄÖ0-9])", line.strip())
    chunks: list[str] = []
    for sentence in sentences:
        words = sentence.split()
        current: list[str] = []
        current_length = 0
        for word in words:
            added_length = len(word) + (1 if current else 0)
            if current and current_length + added_length > maximum_characters:
                chunks.append(" ".join(current))
                current = [word]
                current_length = len(word)
            else:
                current.append(word)
                current_length += added_length
        if current:
            chunks.append(" ".join(current))
    return chunks


def build_sentence_jobs(texts: list[str]):
    jobs: list[tuple[str, int, int, str]] = []
    layouts: dict[str, list[list[int]]] = {}
    for text in texts:
        if text in GLOSSARY:
            continue
        line_layout: list[list[int]] = []
        for line_index, line in enumerate(text.split("\n")):
            sentence_indexes: list[int] = []
            sentences = split_for_translation(line) if line.strip() else []
            if not sentences and line:
                sentences = [line]
            for sentence_index, sentence in enumerate(sentences):
                job_index = len(jobs)
                jobs.append((text, line_index, sentence_index, sentence.strip()))
                sentence_indexes.append(job_index)
            line_layout.append(sentence_indexes)
        layouts[text] = line_layout
    return jobs, layouts


def translate_jobs(jobs, engine, chunk_size: int = 512) -> list[str]:
    translations = [""] * len(jobs)
    started = time.time()
    for offset in range(0, len(jobs), chunk_size):
        chunk = jobs[offset : offset + chunk_size]
        tokenized = [engine.pkg.tokenizer.encode(job[3]) for job in chunk]
        results = engine.translator.translate_batch(
            tokenized,
            target_prefix=[[engine.pkg.target_prefix]] * len(tokenized) if engine.pkg.target_prefix else None,
            replace_unknowns=True,
            max_batch_size=4096,
            batch_type="tokens",
            beam_size=1,
            num_hypotheses=1,
            length_penalty=0.2,
        )
        for index, result in enumerate(results):
            value = engine.pkg.tokenizer.decode(result.hypotheses[0]).strip()
            if engine.pkg.target_prefix and value.startswith(engine.pkg.target_prefix):
                value = value[len(engine.pkg.target_prefix) :].lstrip()
            translations[offset + index] = value
        completed = min(offset + len(chunk), len(jobs))
        elapsed = max(time.time() - started, 0.1)
        print(json.dumps({"sentences": completed, "total": len(jobs), "per_second": round(completed / elapsed, 1)}), flush=True)
    return translations


def assemble_translations(texts, jobs, layouts, translated_sentences):
    result = dict(GLOSSARY)
    for text in texts:
        if text in result:
            continue
        translated_lines = []
        for indexes in layouts[text]:
            translated_lines.append(" ".join(translated_sentences[index] for index in indexes).strip())
        result[text] = "\n".join(translated_lines)
    return result


def polish_title(title: str) -> str:
    """Normalize recurring Swedish accounting-title terminology."""
    for prefix in ("Bookkeeping ", "Booking ", "Book "):
        if title.startswith(prefix):
            return "Accounting for " + title[len(prefix):]
    return title


def translate_articles(articles: list[dict], translations: dict[str, str]) -> list[dict]:
    output = copy.deepcopy(articles)
    for article in output:
        article["title"] = polish_title(translations.get(article["title"], article["title"]))
        article["excerpt"] = translations.get(article["excerpt"], article["excerpt"])
        for block in article["blocks"]:
            if block["type"] in {"paragraph", "heading"}:
                block["text"] = translations.get(block["text"], block["text"])
            elif block["type"] == "list":
                block["items"] = [translations.get(item, item) for item in block["items"]]
            elif block["type"] == "table":
                block["rows"] = [[translations.get(cell, cell) for cell in row] for row in block["rows"]]
    return output


def main() -> None:
    articles = json.loads(SOURCE.read_text(encoding="utf-8-sig"))
    engine = get_translation_engine()
    texts = collect_texts(articles)
    jobs, layouts = build_sentence_jobs(texts)
    print(json.dumps({"articles": len(articles), "unique_texts": len(texts), "sentences": len(jobs)}), flush=True)
    translated_sentences = translate_jobs(jobs, engine)
    translations = assemble_translations(texts, jobs, layouts, translated_sentences)
    translated_articles = translate_articles(articles, translations)

    ARTICLE_OUTPUT.write_text(json.dumps(translated_articles, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index = [{key: article[key] for key in ("slug", "title", "excerpt", "category", "subcategory", "order")} for article in translated_articles]
    INDEX_OUTPUT.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps({"written_articles": len(translated_articles), "article_output": str(ARTICLE_OUTPUT), "index_output": str(INDEX_OUTPUT)}), flush=True)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Translation failed: {error}", file=sys.stderr)
        raise
