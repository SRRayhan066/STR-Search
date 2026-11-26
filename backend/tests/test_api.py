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


def test_list_clients(api):
    response = api.get("/clients")
    assert response.status_code == 200
    clients = response.json()
    assert clients
    assert set(clients[0]) == {
        "id", "name", "main_focus", "budget", "budget_flexibility",
        "market_preferences", "ranked_count", "excluded_count", "summary",
    }
    assert [c["id"] for c in clients] == sorted(c["id"] for c in clients)


def test_list_clients_counts_match_recommendations(api):
    summary = next(c for c in api.get("/clients").json() if c["id"] == "C-01")
    recommendations = api.get("/clients/C-01/recommendations").json()
    assert summary["ranked_count"] == len(recommendations["recommended"])
    assert summary["excluded_count"] == len(recommendations["excluded"])


def test_client_detail_has_profile_and_feedback(api):
    response = api.get("/clients/C-01")
    assert response.status_code == 200
    client = response.json()
    assert client["id"] == "C-01"
    assert set(client["setting_rank"]) == {"lake_mountain", "beach_coastal", "urban_hybrid"}
    assert isinstance(client["feedback"], list)
    dates = [f["created_at"] for f in client["feedback"]]
    assert dates == sorted(dates, reverse=True)


def test_client_detail_for_unknown_client(api):
    assert api.get("/clients/C-NOPE").status_code == 404


@pytest.mark.parametrize("method, path, model", [
    ("get", "/health", "HealthOut"),
    ("get", "/clients", "ClientSummary"),
    ("get", "/clients/{client_id}", "ClientDetail"),
    ("get", "/clients/{client_id}/recommendations", "Recommendations"),
    ("get", "/clients/{client_id}/insights", "Insights"),
    ("post", "/feedback", "FeedbackOut"),
])
def test_every_route_documents_its_response_model(api, method, path, model):
    responses = api.get("/openapi.json").json()["paths"][path][method]["responses"]
    success = responses["201" if method == "post" else "200"]
    assert model in str(success["content"]["application/json"]["schema"])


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


def deal_history(api, client_id, deal_id):
    return [f for f in api.get(f"/clients/{client_id}").json()["feedback"] if f["deal_id"] == deal_id]


def test_post_feedback_replaces_the_earlier_reaction_to_that_deal(api):
    api.post("/feedback", json={"client_id": "C-01", "deal_id": "D-117", "reaction": "up"})
    switched = api.post("/feedback", json={"client_id": "C-01", "deal_id": "D-117", "reaction": "down"})

    assert switched.status_code == 201
    history = deal_history(api, "C-01", "D-117")
    assert [(f["id"], f["reaction"]) for f in history] == [(switched.json()["id"], "down")]


def test_clear_reaction_leaves_the_deal_blank(api):
    assert len(deal_history(api, "C-15", "D-101")) == 2

    response = api.delete("/clients/C-15/deals/D-101/feedback")

    assert response.status_code == 204
    assert deal_history(api, "C-15", "D-101") == []
    deal = next(r for r in api.get("/clients/C-15/recommendations").json()["recommended"] if r["deal_id"] == "D-101")
    assert not any(f["kind"] == "feedback" and "this deal" in f["label"] for f in deal["score_factors"])


@pytest.mark.parametrize("path", [
    "/clients/C-NOPE/deals/D-101/feedback",
    "/clients/C-01/deals/D-NOPE/feedback",
])
def test_clear_reaction_for_unknown_client_or_deal(api, path):
    assert api.delete(path).status_code == 404


def test_delete_feedback_removes_one_entry(api):
    saved = api.post("/feedback", json={"client_id": "C-01", "deal_id": "D-117", "reaction": "up"}).json()

    assert api.delete(f"/feedback/{saved['id']}").status_code == 204
    assert deal_history(api, "C-01", "D-117") == []
    assert api.delete(f"/feedback/{saved['id']}").status_code == 404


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
    assert all([r["detail"] for r in e["rules"]] == e["reasons"] for e in body["excluded"])


def test_recommended_deal_breakdown_matches_totals(api):
    deal = api.get("/clients/C-01/recommendations").json()["recommended"][0]
    b = deal["breakdown"]
    assert abs(b["down_payment"] + b["closing_costs"] + b["setup_with_buffer"] - deal["cash_needed"]) <= 2
    assert b["setup_costs"] == sum(item["cost"] for item in b["setup_items"])
    mid = b["revenue"]["mid"] - b["annual_opex"] - b["cohost_fee"]["mid"] - b["debt_service"]
    assert abs(mid - deal["cash_flow"]["mid"]) <= 3
    assert deal["setting"] in {"lake_mountain", "beach_coastal", "urban_hybrid"}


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


def test_new_feedback_refreshes_the_clients_notes(api, monkeypatch):
    from app import signal_store
    from app.domain.signals import ClientExtraction

    seen = {}

    def fake_extract(client, calls, feedback):
        seen["comments"] = [f["comment"] for f in feedback]
        return ClientExtraction.model_validate({"signals": [{
            "feature": "privacy", "sentiment": "wants", "quote": "Too close to the neighbors.",
            "source_kind": "feedback", "source_ref": "D-101", "origin": "inferred",
        }], "alerts": []})

    monkeypatch.setattr(signal_store.llm, "enabled", lambda: True)
    monkeypatch.setattr(signal_store, "extract_client", fake_extract)

    body = {"client_id": "C-01", "deal_id": "D-101", "reaction": "down", "comment": "Too close to the neighbors."}
    assert api.post("/feedback", json=body).status_code == 201

    assert "Too close to the neighbors." in seen["comments"]  # Gemini got the new comment
    conn = app.dependency_overrides[get_conn]()
    row = conn.execute("SELECT signals FROM client_signals WHERE client_id = 'C-01'").fetchone()
    assert row["signals"][0]["feature"] == "privacy"


def test_insights_shape(api):
    response = api.get("/clients/C-13/insights")
    assert response.status_code == 200
    insights = response.json()
    assert set(insights) == {"client_id", "where_to_buy", "signals", "other", "alerts", "calls"}
    assert all(s["feature"] != "other" for s in insights["signals"])
    assert all(s["feature"] == "other" for s in insights["other"])
    assert insights["calls"] == sorted(insights["calls"], key=lambda c: c["call_date"], reverse=True)
    recommended = {d["deal_id"] for d in api.get("/clients/C-13/recommendations").json()["recommended"]}
    for market in insights["where_to_buy"]:
        assert market["deal_count"] == len(market["deal_ids"]) > 0
        assert set(market["deal_ids"]) <= recommended


def test_insights_for_unknown_client(api):
    assert api.get("/clients/C-404/insights").status_code == 404
