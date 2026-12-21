"""Isolation of the optional studio example."""

from __future__ import annotations

from beancount.loader import load_string

from contrib.guided_tours.tours import HERE
from contrib.guided_tours.tours import install
from contrib.guided_tours.tours import lessons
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


def test_steps() -> None:
    source = (HERE / "studio.beancount").read_text(encoding="utf-8")
    gift = (HERE / "etruscan-thalers-2028.beancount").read_text(
        encoding="utf-8"
    )
    complete = source.rstrip() + "\n\n" + gift
    steps = list(lessons(source, gift))
    assert len(steps) == 21
    assert steps[-1][2] == complete
    assert list(lessons(complete, gift)) == steps
    for changed in ("22165", "-3382"):
        wrong = source.replace(changed, "0")
        assert all(name != "thalers" for name, _, _ in lessons(wrong, gift))
    for _, card, contents in steps:
        assert contents.endswith(card["code"])
        _, errors, _ = load_string(contents)
        assert not errors
    assert (HERE / "studio.beancount").read_text(encoding="utf-8") == source
