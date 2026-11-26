from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException

from app.db import get_conn
from app.domain.recommend import recommend
from app.domain.signal_points import client_wishes
from app.domain.where_to_buy import suggest_markets
from app.schemas import ClientDetail, ClientSummary, Insights, Recommendations

router = APIRouter()


def load_client(conn, client_id: str) -> dict:
    client = conn.execute("SELECT * FROM clients WHERE id = %s", (client_id,)).fetchone()
    if client is None:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


def client_summary(client: dict) -> str:
    focus = client["main_focus"].replace("_", " ").capitalize()
    places = ", ".join(client["market_preferences"]) or "no market preference"
    budget = float(client["budget"])
    return (
        f"{focus} focus · ${budget:,.0f} {client['budget_flexibility']} budget"
        f" · {places} · {client['min_bedrooms']}+ bedrooms"
    )


@router.get("/clients", response_model=list[ClientSummary])
def list_clients(conn=Depends(get_conn)):
    clients = conn.execute("SELECT * FROM clients ORDER BY id").fetchall()
    deals = conn.execute("SELECT * FROM deals ORDER BY id").fetchall()
    markets = conn.execute("SELECT * FROM markets ORDER BY id").fetchall()
    feedback_by_client = defaultdict(list)
    for row in conn.execute("SELECT id, client_id, deal_id, reaction, comment, created_at FROM feedback").fetchall():
        feedback_by_client[row["client_id"]].append(row)

    summaries = []
    for client in clients:
        result = recommend(client, deals, markets, feedback_by_client[client["id"]])
        summaries.append({
            "id": client["id"],
            "name": client["name"],
            "main_focus": client["main_focus"],
            "budget": client["budget"],
            "budget_flexibility": client["budget_flexibility"],
            "market_preferences": client["market_preferences"],
            "ranked_count": len(result["recommended"]),
            "excluded_count": len(result["excluded"]),
            "summary": client_summary(client),
        })
    return summaries


@router.get("/clients/{client_id}", response_model=ClientDetail)
def get_client(client_id: str, conn=Depends(get_conn)):
    client = load_client(conn, client_id)
    client["feedback"] = conn.execute(
        """
        SELECT id, deal_id, reaction, comment, created_at
        FROM feedback
        WHERE client_id = %s
        ORDER BY created_at DESC, id DESC
        """,
        (client_id,),
    ).fetchall()
    return client


def load_notes(conn, client_id: str) -> dict:
    row = conn.execute(
        "SELECT signals, alerts FROM client_signals WHERE client_id = %s", (client_id,)
    ).fetchone()
    return row or {"signals": [], "alerts": []}


def load_deal_features(conn) -> dict[str, list[str]]:
    return {
        r["deal_id"]: [tag["feature"] for tag in r["features"]]
        for r in conn.execute("SELECT deal_id, features FROM deal_features").fetchall()
    }


def client_recommendations(conn, client: dict, notes: dict, deal_features: dict, markets: list[dict]) -> dict:
    deals = conn.execute("SELECT * FROM deals ORDER BY id").fetchall()
    feedback = conn.execute(
        "SELECT id, deal_id, reaction, comment, created_at FROM feedback WHERE client_id = %s",
        (client["id"],),
    ).fetchall()
    return recommend(client, deals, markets, feedback, notes["signals"], deal_features)


@router.get("/clients/{client_id}/recommendations", response_model=Recommendations)
def get_recommendations(client_id: str, conn=Depends(get_conn)):
    client = load_client(conn, client_id)
    markets = conn.execute("SELECT * FROM markets ORDER BY id").fetchall()
    return client_recommendations(conn, client, load_notes(conn, client_id), load_deal_features(conn), markets)


@router.get("/clients/{client_id}/insights", response_model=Insights)
def get_insights(client_id: str, conn=Depends(get_conn)):
    client = load_client(conn, client_id)
    markets = conn.execute("SELECT * FROM markets ORDER BY id").fetchall()
    notes = load_notes(conn, client_id)
    deal_features = load_deal_features(conn)
    recommendations = client_recommendations(conn, client, notes, deal_features, markets)
    calls = conn.execute(
        "SELECT call_date, summary FROM call_summaries WHERE client_id = %s ORDER BY call_date DESC",
        (client_id,),
    ).fetchall()

    return {
        "client_id": client_id,
        "where_to_buy": suggest_markets(
            client, markets, recommendations["recommended"], deal_features, client_wishes(notes["signals"])
        ),
        "signals": [s for s in notes["signals"] if s["feature"] != "other"],
        "other": [s for s in notes["signals"] if s["feature"] == "other"],
        "alerts": notes["alerts"],
        "calls": calls,
    }
