from app.domain.markets import is_preferred

SETTING_LABELS = {
    "lake_mountain": "Lake/mountain",
    "beach_coastal": "Beach/coastal",
    "urban_hybrid": "Urban/hybrid",
}
SETTING_RANK_WORDS = {1: "top", 2: "second-choice", 3: "last-choice"}


def money_phrase(client: dict, item: dict, best_value: float, option_count: int) -> str:
    value = item["focus_value"]

    if client["main_focus"] == "tax_savings":
        tax = float(item["deal"]["est_year1_tax_savings"])
        return f"Year-1 tax savings ${tax:,.0f}, {value:.0%} of cash needed"

    if client["main_focus"] == "appreciation":
        if item["market"] is None:
            return "Market unknown, so no growth estimate"
        return f"{item['market']['name']} homes expected to grow {value:.1%} a year"

    if client["main_focus"] == "lifestyle":
        return f"Earns ${item['numbers']['cash_flow']['low']:,.0f} a year even in the low case"

    if value == best_value:
        return f"Mid CoC {value:.1%}, the best of {option_count} options"
    return f"Mid CoC {value:.1%} (best option: {best_value:.1%})"


def explain(client: dict, item: dict, best_value: float, option_count: int) -> list[str]:
    phrases = [money_phrase(client, item, best_value, option_count)]

    market = item["market"]
    if market is not None:
        if is_preferred(market, client["market_preferences"]):
            phrases.append(f"In {market['name']}, one of the client's preferred markets")

        rank = client["setting_rank"].get(market["setting"])
        if rank in SETTING_RANK_WORDS:
            phrases.append(f"{SETTING_LABELS[market['setting']]} is the client's {SETTING_RANK_WORDS[rank]} setting")

    over_budget = item["numbers"]["cash_needed"] - float(client["budget"])
    if over_budget > 0:
        phrases.append(f"${over_budget:,.0f} over the stated budget (flexible clients may go up to 10% over)")

    if "feedback" in item:
        phrases.extend(item["feedback"]["notes"])

    if "signals" in item:
        phrases.extend(item["signals"]["notes"])

    return phrases


def add_explanations(client: dict, ranked: list[dict]) -> list[dict]:
    if not ranked:
        return ranked

    best_value = max(item["focus_value"] for item in ranked)
    for item in ranked:
        item["explanation"] = explain(client, item, best_value, len(ranked))
    return ranked
