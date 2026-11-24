from app.domain.explanations import add_explanations
from app.domain.feedback import feedback_adjustment, latest_reactions, market_tallies
from app.domain.finance import deal_numbers
from app.domain.markets import find_market
from app.domain.ranking import rank_deals
from app.domain.rules import broken_rules


def recommend(client: dict, deals: list[dict], markets: list[dict], feedback: list[dict] | None = None) -> dict:
    reactions = latest_reactions(feedback or [])
    tallies = market_tallies(reactions, deals, markets)

    candidates = []
    excluded = []

    for deal in deals:
        numbers = deal_numbers(deal, client)
        market = find_market(deal["city"], markets)
        reasons = broken_rules(deal, client, numbers, markets)

        if reasons:
            excluded.append({"deal": deal, "market": market, "reasons": reasons})
        else:
            candidates.append({
                "deal": deal,
                "numbers": numbers,
                "market": market,
                "feedback": feedback_adjustment(deal, market, reactions, tallies),
            })

    ranked = add_explanations(client, rank_deals(client, candidates))

    return {
        "client_id": client["id"],
        "recommended": [recommended_view(rank, item) for rank, item in enumerate(ranked, start=1)],
        "excluded": [excluded_view(item) for item in excluded],
    }


def recommended_view(rank: int, item: dict) -> dict:
    deal = item["deal"]
    numbers = item["numbers"]
    return {
        "rank": rank,
        "deal_id": deal["id"],
        "city": deal["city"],
        "state": deal["state"],
        "market": item["market"]["name"] if item["market"] else None,
        "purchase_price": deal["purchase_price"],
        "bedrooms": deal["bedrooms"],
        "baths": deal["baths"],
        "cash_needed": round(numbers["cash_needed"]),
        "coc": {case: round(value, 4) for case, value in numbers["coc"].items()},
        "cash_flow": {case: round(value) for case, value in numbers["cash_flow"].items()},
        "score": round(item["score"], 1),
        "feedback_points": item["feedback"]["points"],
        "explanation": item["explanation"],
    }


def excluded_view(item: dict) -> dict:
    deal = item["deal"]
    return {
        "deal_id": deal["id"],
        "city": deal["city"],
        "state": deal["state"],
        "market": item["market"]["name"] if item["market"] else None,
        "reasons": item["reasons"],
    }
