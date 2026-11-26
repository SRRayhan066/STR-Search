"""Fill the Part B tables (client_signals, deal_features).

    python -m app.seed_signals            load data/signals.json into the database (no Gemini key needed)
    python -m app.seed_signals --refresh  ask Gemini again first, and rewrite data/signals.json
"""

import json
import sys
import time
from pathlib import Path

import psycopg
from psycopg.rows import dict_row

from app.config import settings
from app.domain.signals import ClientExtraction
from app.extraction import extract_client, tag_deals
from app.signal_store import save_client_signals, save_deal_features

DATA = Path(__file__).resolve().parents[2] / "data"
SIGNALS_FILE = DATA / "signals.json"
TABLES_FILE = DATA / "signals.sql"
PAUSE_SECONDS = 4  # stay under the free tier's requests-per-minute limit


def ask_gemini(conn, old: dict) -> dict:
    """Read every client and deal again. Where Gemini fails, keep the old notes."""
    result = {"clients": dict(old.get("clients", {})), "deals": dict(old.get("deals", {}))}
    for client in conn.execute("SELECT * FROM clients ORDER BY id").fetchall():
        calls = conn.execute(
            "SELECT call_date, summary FROM call_summaries WHERE client_id = %s ORDER BY call_date",
            (client["id"],),
        ).fetchall()
        feedback = conn.execute(
            "SELECT deal_id, reaction, comment FROM feedback WHERE client_id = %s ORDER BY created_at, id",
            (client["id"],),
        ).fetchall()
        extraction = extract_client(client, calls, feedback)
        if extraction is None:
            print(f"{client['id']}: Gemini failed, kept the old notes")
        else:
            result["clients"][client["id"]] = extraction.model_dump(mode="json")
            print(f"{client['id']}: {len(extraction.signals)} signals, {len(extraction.alerts)} alerts")
        time.sleep(PAUSE_SECONDS)

    deals = conn.execute("SELECT * FROM deals ORDER BY id").fetchall()
    for deal_id, tags in tag_deals(deals).items():
        result["deals"][deal_id] = [tag.model_dump() for tag in tags]
    print(f"Deals tagged: {len(result['deals'])} of {len(deals)}")
    return result


def load(conn, data: dict) -> None:
    for client_id, extraction in data["clients"].items():
        save_client_signals(conn, client_id, ClientExtraction.model_validate(extraction))
    for deal_id, features in data["deals"].items():
        save_deal_features(conn, deal_id, features)


def main() -> None:
    with psycopg.connect(settings.database_url, row_factory=dict_row) as conn:
        conn.execute(TABLES_FILE.read_text())
        if "--refresh" in sys.argv:
            old = json.loads(SIGNALS_FILE.read_text()) if SIGNALS_FILE.exists() else {}
            SIGNALS_FILE.write_text(json.dumps(ask_gemini(conn, old), indent=2) + "\n")
        data = json.loads(SIGNALS_FILE.read_text())
        load(conn, data)
    print(f"Loaded notes for {len(data['clients'])} clients and {len(data['deals'])} deals")


if __name__ == "__main__":
    main()
