"""Isolation of the optional studio example."""

from __future__ import annotations

from contrib.guided_tours.tours import HERE
from contrib.guided_tours.tours import install
from fava.application import create_app


def test_practice() -> None:
    app = create_app([HERE / "studio.beancount"])
    install(app)
    client = app.test_client()
    base = "/_practice/reports/el-tempo-xe-danaro-fresco-painting-ltd/"
    editor = client.get("/el-tempo-xe-danaro-fresco-painting-ltd/editor/")
    assert b"data-practice" in client.get(base + "editor/").data
    assert client.put(base + "api/source", json={}).status_code == 401
    assert b"El Tempo Xe Danaro Fresco Painting Ltd" in editor.data
    assert b"data-practice" not in editor.data
    assert client.get("/_practice/tours.js").status_code == 200
