from app.domain.explanations import add_explanations
from app.domain.feedback import feedback_adjustment, latest_reactions, market_tallies
from app.domain.finance import deal_numbers
from app.domain.markets import find_market
from app.domain.ranking import rank_deals
from app.domain.rules import rule_checks
from app.domain.signal_points import client_wishes, signal_adjustment


def recommend(
    client: dict,
    deals: list[dict],
    markets: list[dict],
    feedback: list[dict] | None = None,
    signals: list[dict] | None = None,
    deal_features: dict[str, list[str]] | None = None,
) -> dict:
    reactions = latest_reactions(feedback or [])
    tallies = market_tallies(reactions, deals, markets)
    wishes = client_wishes(signals or [])
    deal_features = deal_features or {}

    candidates = []
    excluded = []

    for deal in deals:
        numbers = deal_numbers(deal, client)
        market = find_market(deal["city"], markets)
        checks = rule_checks(deal, client, numbers, markets)

        if checks:
            excluded.append({"deal": deal, "numbers": numbers, "market": market, "checks": checks})
        else:
            candidates.append({
                "deal": deal,
                "numbers": numbers,
                "market": market,
                "feedback": feedback_adjustment(deal, market, reactions, tallies),
                "signals": signal_adjustment(set(deal_features.get(deal["id"], [])), wishes),
            })

    ranked = add_explanations(client, rank_deals(client, candidates))

    part_a =rank_deals(client, [{k: v for k, v in c.items() if k != "signals"} for c in candidates])
    part_a_rank = {item["deal"]["id"]: rank for rank, item in enumerate(part_a, start=1)}

    return {
        "client_id": client["id"],
        "recommended": [
            recommended_view(rank, item, part_a_rank[item["deal"]["id"]])
            for rank, item in enumerate(ranked, start=1)
        ],
        "excluded": [excluded_view(item) for item in excluded],
    }


def recommended_view(rank: int, item: dict, part_a_rank: int) -> dict:
    deal = item["deal"]
    numbers = item["numbers"]
    market = item["market"]
    return {
        "rank": rank,
        "part_a_rank": part_a_rank,
        "deal_id": deal["id"],
        "address": deal.get("address"),
        "city": deal["city"],
        "state": deal["state"],
        "market": market["name"] if market else None,
        "setting": market["setting"] if market else None,
        "purchase_price": deal["purchase_price"],
        "bedrooms": deal["bedrooms"],
        "baths": deal["baths"],
        "lot_acres": deal.get("lot_acres"),
        "turnkey": deal.get("turnkey"),
        "cash_needed": round(numbers["cash_needed"]),
        "coc": {case: round(value, 4) for case, value in numbers["coc"].items()},
        "cash_flow": {case: round(value) for case, value in numbers["cash_flow"].items()},
        "breakdown": breakdown_view(deal, numbers),
        "est_year1_tax_savings": deal.get("est_year1_tax_savings"),
        "highlights": deal.get("highlights") or [],
        "analyst_notes": deal.get("analyst_notes") or None,
        "comps": deal.get("comps") or [],
        "score": round(item["score"], 1),
        "score_factors": [{**factor, "points": round(factor["points"], 1)} for factor in item["factors"]],
        "feedback_points": item["feedback"]["points"],
        "signal_points": round(item["signals"]["points"], 1),
        "explanation": item["explanation"],
    }


def breakdown_view(deal: dict, numbers: dict) -> dict:
    return {
        "down_payment": round(numbers["down_payment"]),
        "closing_cost_pct": float(deal["closing_cost_pct"]),
        "closing_costs": round(numbers["closing_costs"]),
        "setup_items": [{"item": s["item"], "cost": round(float(s["cost"]))} for s in deal["setup_items"]],
        "setup_costs": round(numbers["setup_costs"]),
        "setup_with_buffer": round(numbers["setup_with_buffer"]),
        "interest_rate": float(deal["interest_rate"]),
        "loan": round(numbers["loan"]),
        "debt_service": round(numbers["debt_service"]),
        "annual_opex": round(float(deal["annual_opex"])),
        "revenue": {case: round(value) for case, value in numbers["revenue"].items()},
        "cohost_fee": {case: round(value) for case, value in numbers["cohost_fee"].items()},
    }


def excluded_view(item: dict) -> dict:
    deal = item["deal"]
    numbers = item["numbers"]
    return {
        "deal_id": deal["id"],
        "city": deal["city"],
        "state": deal["state"],
        "market": item["market"]["name"] if item["market"] else None,
        "purchase_price": deal["purchase_price"],
        "bedrooms": deal["bedrooms"],
        "cash_needed": round(numbers["cash_needed"]),
        "coc_low": round(numbers["coc"]["low"], 4),
        "reasons": [check["detail"] for check in item["checks"]],
        "rules": item["checks"],
    }
