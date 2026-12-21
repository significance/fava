"""Serve the example independently of the ledger being explored."""

from __future__ import annotations

import json
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TYPE_CHECKING

from flask import send_file
from werkzeug.middleware.dispatcher import DispatcherMiddleware

from fava.application import create_app

if TYPE_CHECKING:
    from collections.abc import Iterator

    from _typeshed.wsgi import WSGIApplication
    from flask import Flask
    from flask import Response

HERE = Path(__file__).resolve().parent


def lessons(
    source: str, gift: str
) -> Iterator[tuple[str, dict[str, str], str]]:
    """Yield complete, parseable ledgers at each card boundary."""
    base = source.removesuffix(gift).rstrip() + "\n\n"
    opening, *groups = base.split("; Lesson: ")
    prefix = opening
    for group in groups:
        title, text, figures, note, code = group.split("\n", 4)
        prefix += "; Lesson: " + group
        yield (
            "replay",
            {
                "title": title,
                "text": text.removeprefix("; "),
                "figures": figures.removeprefix("; "),
                "note": note.removeprefix("; "),
                "code": code,
            },
            prefix,
        )

    lines = {" ".join(line.split()) for line in base.splitlines()}
    if (
        not {
            "2028-01-01 balance Assets:Bank 22165 GBP",
            "2028-01-01 balance Liabilities:Corporation-Tax -3382 GBP",
        }
        <= lines
        or "Assets:Strongbox:ETH" in base
        or "Epiphany 2028" in base
    ):
        return

    cards: list[dict[str, str]] = json.loads(
        (HERE / "thalers.json").read_text(encoding="utf-8")
    )
    starts = [gift.index(card.pop("start")) for card in cards]
    for card, start, end in zip(
        cards, starts, [*starts[1:], len(gift)], strict=True
    ):
        card["code"] = gift[start:end]
        yield "thalers", card, base + gift[:end]


def install(app: Flask) -> None:
    """Mount a separate read-only Fava site for the duration of a tour."""
    directory = TemporaryDirectory(prefix="fava-studio-")
    app.extensions["practice_files"] = directory
    mounts: dict[str, WSGIApplication] = {}
    cards: dict[str, list[dict[str, str]]] = {"replay": [], "thalers": []}

    def mount(stage: str, path: Path) -> None:
        practice = create_app(
            [path], read_only=True, theme=app.config["THEME"]
        )
        practice.config["PRACTICE"] = True
        mounts[f"/_practice/{stage}"] = practice

    # Only the bundled example is loaded. No user content is accepted here.
    book = HERE / "studio.beancount"
    mount("reports", book)
    gift = HERE / "etruscan-thalers-2028.beancount"
    for name, card, source in lessons(
        book.read_text(encoding="utf-8"), gift.read_text(encoding="utf-8")
    ):
        stage = f"{name}-{len(cards[name]) + 1}"
        path = Path(directory.name) / f"{stage}.beancount"
        path.write_text(source, encoding="utf-8")
        mount(stage, path)
        cards[name].append({**card, "stage": stage, "path": "editor/"})

    @app.get("/_practice/cards")
    def lesson_cards() -> dict[str, list[dict[str, str]]]:
        return cards

    app.wsgi_app = DispatcherMiddleware(  # type: ignore[method-assign]
        app.wsgi_app, mounts
    )
    app.config["TOURS"] = True

    @app.get("/_practice/tours.js")
    def tour_module() -> Response:
        return send_file(HERE / "tours.js")

    @app.get("/_practice/tours.css")
    def tour_styles() -> Response:
        return send_file(HERE / "tours.css")


if __name__ == "__main__":
    site = create_app([HERE / "studio.beancount"], read_only=True)
    install(site)
    site.run()
