from app.domain.ranking import preference_points, rank_deals
from tests.factories import make_client, make_deal, make_numbers, market


def candidate(deal_id, market_name, **numbers):
    deal_kwargs = {"id": deal_id}
    if "tax" in numbers:
        deal_kwargs["est_year1_tax_savings"] = numbers.pop("tax")
    return {"deal": make_deal(**deal_kwargs), "numbers": make_numbers(**numbers), "market": market(market_name)}


def order(ranked):
    return [item["deal"]["id"] for item in ranked]


def test_preference_points():
    client = make_client(market_preferences=["Poconos"])
    assert preference_points(client, market("Poconos")) == 30  # preferred market + top setting
    assert preference_points(client, market("Clearwater Area")) == 7  # second-choice setting only
    assert preference_points(client, market("Scottsdale")) == 0  # last-choice setting
    assert preference_points(client, None) == 0


def test_cash_flow_client_prefers_higher_mid_coc():
    client = make_client(main_focus="cash_flow", market_preferences=[])
    ranked = rank_deals(client, [
        candidate("D-LOW", "Poconos", coc_mid=0.06),
        candidate("D-HIGH", "Poconos", coc_mid=0.12),
    ])
    assert order(ranked) == ["D-HIGH", "D-LOW"]


def test_tax_client_prefers_tax_savings_over_coc():
    client = make_client(main_focus="tax_savings", market_preferences=[])
    ranked = rank_deals(client, [
        candidate("D-COC", "Poconos", coc_mid=0.15, tax=20000),
        candidate("D-TAX", "Poconos", coc_mid=0.05, tax=80000),
    ])
    assert order(ranked) == ["D-TAX", "D-COC"]


def test_appreciation_client_prefers_faster_growing_market():
    client = make_client(main_focus="appreciation", market_preferences=[], setting_rank={})
    ranked = rank_deals(client, [
        candidate("D-POCONOS", "Poconos", coc_mid=0.15),  # 4.25% growth
        candidate("D-SCOTTSDALE", "Scottsdale", coc_mid=0.05),  # 5.5% growth
    ])
    assert order(ranked) == ["D-SCOTTSDALE", "D-POCONOS"]


def test_lifestyle_client_puts_preferences_ahead_of_returns():
    client = make_client(main_focus="lifestyle", market_preferences=["Poconos"])
    ranked = rank_deals(client, [
        candidate("D-RICH", "Scottsdale", coc_mid=0.20),
        candidate("D-LOVED", "Poconos", coc_mid=0.04),
    ])
    assert order(ranked) == ["D-LOVED", "D-RICH"]


def test_best_deal_scores_100_when_everything_lines_up():
    client = make_client(main_focus="cash_flow", market_preferences=["Poconos"])
    ranked = rank_deals(client, [candidate("D-1", "Poconos")])
    assert ranked[0]["score"] == 100


def test_feedback_points_shift_the_score():
    client = make_client(market_preferences=[])
    plain = candidate("D-PLAIN", "Poconos", coc_mid=0.08)
    disliked = {**candidate("D-DISLIKED", "Poconos", coc_mid=0.10), "feedback": {"points": -30, "notes": []}}

    ranked = rank_deals(client, [plain, disliked])

    assert order(ranked) == ["D-PLAIN", "D-DISLIKED"]
    assert ranked[1]["score"] == 70 + 15 - 30  # best money share + top setting - thumbs-down


def test_no_candidates():
    assert rank_deals(make_client(), []) == []


def test_score_factors_add_up_to_score():
    client = make_client(main_focus="cash_flow", market_preferences=["Poconos"])
    liked = {**candidate("D-A", "Poconos", coc_mid=0.08), "feedback": {
        "points": 10, "notes": [], "parts": [{"label": "Client liked this deal", "points": 10}],
    }}
    ranked = rank_deals(client, [liked, candidate("D-B", "Clearwater Area", coc_mid=0.12)])

    for item in ranked:
        assert sum(f["points"] for f in item["factors"]) == item["score"]
    top = next(item for item in ranked if item["deal"]["id"] == "D-A")
    assert [f["label"] for f in top["factors"]] == [
        "Mid cash-on-cash return", "Preferred market (Poconos)", "Top setting (Lake / mountain)", "Client liked this deal",
    ]
    assert [f["focus"] for f in top["factors"]] == [True, False, False, False]


def test_lifestyle_focus_is_on_preferences():
    client = make_client(main_focus="lifestyle", market_preferences=["Poconos"])
    factors = rank_deals(client, [candidate("D-A", "Poconos")])[0]["factors"]
    assert [f["focus"] for f in factors] == [False, True, True]
    assert sum(f["points"] for f in factors) == rank_deals(client, [candidate("D-A", "Poconos")])[0]["score"]
