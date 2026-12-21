"""Serve the example independently of the ledger being explored."""

from __future__ import annotations

from pathlib import Path
from typing import TYPE_CHECKING

from flask import send_file
from werkzeug.middleware.dispatcher import DispatcherMiddleware

from fava.application import create_app

if TYPE_CHECKING:
    from flask import Flask
    from flask import Response

HERE = Path(__file__).resolve().parent


def install(app: Flask) -> None:
    """Mount a separate read-only Fava site for the duration of a tour."""
    practice = create_app(
        [HERE / "studio.beancount"], read_only=True, theme=app.config["THEME"]
    )
    practice.config["PRACTICE"] = True
    app.wsgi_app = DispatcherMiddleware(  # type: ignore[method-assign]
        app.wsgi_app, {"/_practice/reports": practice}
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
