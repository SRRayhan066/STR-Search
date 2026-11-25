from app.domain.markets import find_market, is_avoided

FLEXIBLE_BUDGET_STRETCH = 1.10
MIN_LOW_COC = 0.03


def rule_checks(deal: dict, client: dict, numbers: dict, markets: list[dict]) -> list[dict]:
    broken = []

    # Rule 1: cash needed must fit the budget (flexible clients may go 10% over)
    max_budget = float(client["budget"])
    if client["budget_flexibility"] == "flexible":
        max_budget = max_budget * FLEXIBLE_BUDGET_STRETCH
    if numbers["cash_needed"] > max_budget:
        broken.append({"rule": "budget", "detail": f"Cash needed ${numbers['cash_needed']:,.0f} is over the ${max_budget:,.0f} budget"})

    # Rule 2: not in a market the client wants to avoid
    if client["avoid_markets"]:
        market = find_market(deal["city"], markets)
        if market is None:
            broken.append({"rule": "market", "detail": f"Market unknown for {deal['city']}; can't check avoid list"})
        elif is_avoided(market, client["avoid_markets"]):
            broken.append({"rule": "market", "detail": f"In {market['name']}, which the client wants to avoid"})

    # Rule 3: enough bedrooms
    if deal["bedrooms"] is None:
        broken.append({"rule": "bedrooms", "detail": "Bedroom count missing; needs analyst check"})
    elif deal["bedrooms"] < client["min_bedrooms"]:
        broken.append({"rule": "bedrooms", "detail": f"{deal['bedrooms']} bedrooms; client needs at least {client['min_bedrooms']}"})

    # Rule 4: the deal must pencil on low revenue
    if client["main_focus"] == "lifestyle":
        if numbers["cash_flow"]["low"] < 0:
            broken.append({"rule": "returns", "detail": f"Loses ${-numbers['cash_flow']['low']:,.0f} a year on low revenue"})
    elif numbers["coc"]["low"] < MIN_LOW_COC:
        broken.append({"rule": "returns", "detail": f"Low-case CoC {numbers['coc']['low']:.1%} is under the 3% minimum"})

    return broken


def broken_rules(deal: dict, client: dict, numbers: dict, markets: list[dict]) -> list[str]:
    return [check["detail"] for check in rule_checks(deal, client, numbers, markets)]
