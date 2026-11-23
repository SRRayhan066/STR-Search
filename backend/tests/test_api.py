"""API tests against the real database (DATABASE_URL in .env).

Each test runs inside one transaction that is rolled back at the end, so nothing is saved.
The tests are skipped when the database can't be reached.
"""

import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg.rows import dict_row

try:
    from app.config import settings
    from app.db import get_conn
    from app.main import app

    psycopg.connect(settings.database_url, connect_timeout=5).close()
except Exception as error:  # missing .env, no network, wrong password, ...
    pytest.skip(f"database not available: {error}", allow_module_level=True)


@pytest.fixture
def api():
    conn = psycopg.connect(settings.database_url, row_factory=dict_row)
    app.dependency_overrides[get_conn] = lambda: conn
    try:
        # Not used as a context manager, so the app's connection pool is never opened
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()
        conn.rollback()
        conn.close()


def test_post_feedback_is_saved_and_shows_in_history(api):
    response = api.post("/feedback", json={
        "client_id": "C-01", "deal_id": "D-101", "reaction": "up", "comment": "  Love the lanai  ",
    })

    assert response.status_code == 201
    saved = response.json()
    assert saved["reaction"] == "up"
    assert saved["comment"] == "Love the lanai"

    history = api.get("/clients/C-01").json()["feedback"]
    assert history[0]["id"] == saved["id"]


def test_post_feedback_without_comment(api):
    response = api.post("/feedback", json={"client_id": "C-01", "deal_id": "D-101", "reaction": "down"})
    assert response.status_code == 201
    assert response.json()["comment"] is None


@pytest.mark.parametrize("body, status", [
    ({"client_id": "C-NOPE", "deal_id": "D-101", "reaction": "up"}, 404),
    ({"client_id": "C-01", "deal_id": "D-NOPE", "reaction": "up"}, 404),
    ({"client_id": "C-01", "deal_id": "D-101", "reaction": "maybe"}, 422),
    ({"client_id": "C-01", "reaction": "up"}, 422),
])
def test_post_feedback_rejects_bad_input(api, body, status):
    assert api.post("/feedback", json=body).status_code == status


def test_recommendations_for_unknown_client(api):
    assert api.get("/clients/C-NOPE/recommendations").status_code == 404


def test_recommendations_shape(api):
    body = api.get("/clients/C-01/recommendations").json()
    assert body["recommended"] and body["excluded"]
    assert [r["rank"] for r in body["recommended"]] == list(range(1, len(body["recommended"]) + 1))
    assert all(r["explanation"] for r in body["recommended"])
    assert all(e["reasons"] for e in body["excluded"])


def test_new_feedback_changes_next_recommendations(api):
    before = api.get("/clients/C-12/recommendations").json()["recommended"]
    top_deal = before[0]["deal_id"]

    posted = api.post("/feedback", json={"client_id": "C-12", "deal_id": top_deal, "reaction": "down"})
    assert posted.status_code == 201

    after = api.get("/clients/C-12/recommendations").json()["recommended"]
    assert after[0]["deal_id"] != top_deal
    disliked = next(r for r in after if r["deal_id"] == top_deal)
    assert disliked["feedback_points"] <= -30
    assert disliked["rank"] > 1
