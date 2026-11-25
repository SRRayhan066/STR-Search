from app.domain.markets import find_market

# Score points (the base score runs 0-100) added for the client's own reactions.
DEAL_DOWN_POINTS = -30
DEAL_UP_POINTS = 10
MARKET_POINTS_PER_REACTION = 5
MAX_MARKET_POINTS = 10


def latest_reactions(feedback: list[dict]) -> dict[str, dict]:
    """The client's most recent reaction to each deal, keyed by deal id."""
    latest = {}
    for row in sorted(feedback, key=lambda r: (str(r["created_at"]), r.get("id") or 0)):
        latest[row["deal_id"]] = row
    return latest


def market_tallies(reactions: dict[str, dict], deals: list[dict], markets: list[dict]) -> dict[str, dict]:
    """Thumbs-up and thumbs-down counts per market name, with the deals behind them."""
    deals_by_id = {deal["id"]: deal for deal in deals}
    tallies = {}
    for deal_id, row in reactions.items():
        deal = deals_by_id.get(deal_id)
        market = find_market(deal["city"], markets) if deal else None
        if market is None:
            continue
        tally = tallies.setdefault(market["name"], {"up": set(), "down": set()})
        tally[row["reaction"]].add(deal_id)
    return tallies


def feedback_adjustment(deal: dict, market: dict | None, reactions: dict[str, dict], tallies: dict[str, dict]) -> dict:
    points = 0
    notes = []
    parts = []

    own = reactions.get(deal["id"])
    if own is not None:
        comment = f': "{own["comment"]}"' if own.get("comment") else ""
        if own["reaction"] == "down":
            points += DEAL_DOWN_POINTS
            notes.append(f"Client gave this deal a thumbs-down{comment}")
            parts.append({"label": "Client passed on this deal", "points": DEAL_DOWN_POINTS})
        else:
            points += DEAL_UP_POINTS
            notes.append(f"Client gave this deal a thumbs-up{comment}")
            parts.append({"label": "Client liked this deal", "points": DEAL_UP_POINTS})

    if market is not None and market["name"] in tallies:
        tally = tallies[market["name"]]
        ups = len(tally["up"] - {deal["id"]})
        downs = len(tally["down"] - {deal["id"]})
        market_points = MARKET_POINTS_PER_REACTION * (ups - downs)
        market_points = max(-MAX_MARKET_POINTS, min(MAX_MARKET_POINTS, market_points))
        if market_points:
            points += market_points
            notes.append(f"Client's reactions to other {market['name']} deals: {ups} thumbs-up, {downs} thumbs-down")
            parts.append({"label": f"Reactions to other {market['name']} deals", "points": market_points})

    return {"points": points, "notes": notes, "parts": parts}
