from app.domain.markets import is_preferred

MAIN_WEIGHT = 70
SECONDARY_WEIGHT = 30

PREFERRED_MARKET_POINTS = 15
TOP_SETTING_POINTS = 15
SECOND_SETTING_POINTS = 7
MAX_PREFERENCE_POINTS = PREFERRED_MARKET_POINTS + TOP_SETTING_POINTS


def focus_value(client: dict, deal: dict, numbers: dict, market: dict | None) -> float:
    if client["main_focus"] == "tax_savings":
        return float(deal["est_year1_tax_savings"]) / numbers["cash_needed"]
    if client["main_focus"] == "appreciation":
        return float(market["annual_appreciation"]) if market else 0.0
    # cash_flow clients, and the money part of the score for lifestyle clients
    return numbers["coc"]["mid"]


def preference_points(client: dict, market: dict | None) -> int:
    if market is None:
        return 0

    points = 0
    if is_preferred(market, client["market_preferences"]):
        points += PREFERRED_MARKET_POINTS

    setting_rank = client["setting_rank"].get(market["setting"])
    if setting_rank == 1:
        points += TOP_SETTING_POINTS
    elif setting_rank == 2:
        points += SECOND_SETTING_POINTS
    return points


# candidates: deals that passed the hard rules, each as {"deal": ..., "numbers": ..., "market": ...}
def rank_deals(client: dict, candidates: list[dict]) -> list[dict]:
    if not candidates:
        return []

    values = [focus_value(client, c["deal"], c["numbers"], c["market"]) for c in candidates]
    best_value = max(values)

    ranked = []
    for candidate, value in zip(candidates, values):
        money_share = value / best_value if best_value > 0 else 0
        points = preference_points(client, candidate["market"])
        preference_share = points / MAX_PREFERENCE_POINTS

        if client["main_focus"] == "lifestyle":
            score = MAIN_WEIGHT * preference_share + SECONDARY_WEIGHT * money_share
        else:
            score = MAIN_WEIGHT * money_share + SECONDARY_WEIGHT * preference_share

        # The client's own thumbs-up/down reactions shift the score (see domain/feedback.py)
        if "feedback" in candidate:
            score += candidate["feedback"]["points"]

        ranked.append({**candidate, "focus_value": value, "preference_points": points, "score": score})

    ranked.sort(key=lambda r: r["score"], reverse=True)
    return ranked
