from app.domain.explanations import SETTING_LABELS, SETTING_RANK_WORDS
from app.domain.markets import is_avoided, is_preferred
from app.domain.signal_points import feature_name

MAX_SUGGESTIONS = 3


def suggest_markets(
    client: dict,
    markets: list[dict],
    recommended: list[dict],
    deal_features: dict[str, list[str]],
    wishes: dict[str, dict],
) -> list[dict]:
    wanted = {feature for feature, wish in wishes.items() if wish["sentiment"] == "wants"}

    suggestions = []
    for market in markets:
        if is_avoided(market, client["avoid_markets"]):
            continue
        deal_ids = [d["deal_id"] for d in recommended if d["market"] == market["name"]]
        if not deal_ids:
            continue

        setting_rank = client["setting_rank"].get(market["setting"], 3)
        matched = {}
        for deal_id in deal_ids:
            for feature in wanted & set(deal_features.get(deal_id, [])):
                matched.setdefault(feature, set()).add(deal_id)
        matching_deals = set().union(*matched.values()) if matched else set()

        reasons = [f"{len(deal_ids)} {'house fits' if len(deal_ids) == 1 else 'houses fit'} the budget and hard rules"]
        if setting_rank in SETTING_RANK_WORDS:
            reasons.append(f"{SETTING_LABELS[market['setting']]} is the client's {SETTING_RANK_WORDS[setting_rank]} setting")
        for feature, ids in matched.items():
            reasons.append(f"{len(ids)} with {feature_name(feature)}, which the client asked for")
        reasons.append(f"Homes expected to grow {float(market['annual_appreciation']):.1%} a year")

        suggestions.append({
            "market": market["name"],
            "state": market["state"],
            "setting": market["setting"],
            "deal_count": len(deal_ids),
            "deal_ids": deal_ids,
            "preferred": is_preferred(market, client["market_preferences"]),
            "reasons": reasons,
            "sort_key": (setting_rank, -len(matching_deals), -len(deal_ids), -float(market["annual_appreciation"])),
        })

    suggestions.sort(key=lambda s: s["sort_key"])
    return [{k: v for k, v in s.items() if k != "sort_key"} for s in suggestions[:MAX_SUGGESTIONS]]
