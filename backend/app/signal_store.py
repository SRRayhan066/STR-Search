from psycopg.types.json import Jsonb

from app import llm
from app.domain.signals import ClientExtraction
from app.extraction import extract_client


def save_client_signals(conn, client_id: str, extraction: ClientExtraction) -> None:
    data = extraction.model_dump(mode="json")
    conn.execute(
        """
        INSERT INTO client_signals (client_id, signals, alerts, updated_at)
        VALUES (%s, %s, %s, now())
        ON CONFLICT (client_id) DO UPDATE
        SET signals = EXCLUDED.signals, alerts = EXCLUDED.alerts, updated_at = now()
        """,
        (client_id, Jsonb(data["signals"]), Jsonb(data["alerts"])),
    )


def save_deal_features(conn, deal_id: str, features: list[dict]) -> None:
    conn.execute(
        """
        INSERT INTO deal_features (deal_id, features) VALUES (%s, %s)
        ON CONFLICT (deal_id) DO UPDATE SET features = EXCLUDED.features
        """,
        (deal_id, Jsonb(features)),
    )


def refresh_client(conn, client_id: str) -> None:
    """Read the client's calls and comments again and save the new notes.

    Does nothing without a Gemini key, and keeps the old notes if Gemini fails.
    """
    if not llm.enabled():
        return
    client = conn.execute("SELECT * FROM clients WHERE id = %s", (client_id,)).fetchone()
    calls = conn.execute(
        "SELECT call_date, summary FROM call_summaries WHERE client_id = %s ORDER BY call_date",
        (client_id,),
    ).fetchall()
    feedback = conn.execute(
        "SELECT deal_id, reaction, comment FROM feedback WHERE client_id = %s ORDER BY created_at, id",
        (client_id,),
    ).fetchall()
    extraction = extract_client(client, calls, feedback)
    if extraction is not None:
        save_client_signals(conn, client_id, extraction)
