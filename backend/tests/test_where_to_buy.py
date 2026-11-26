from app.domain.where_to_buy import MAX_SUGGESTIONS, suggest_markets
from tests.factories import MARKETS, make_client


def deal(deal_id, market_name):
    return {"deal_id": deal_id, "market": market_name}


def wants(feature):
    return {feature: {"sentiment": "wants", "proof": {}}}


def names(suggestions):
    return [s["market"] for s in suggestions]


def test_markets_without_a_passing_deal_are_never_suggested():
    result = suggest_markets(make_client(), MARKETS, [deal("D-1", "Poconos")], {}, {})
    assert names(result) == ["Poconos"]


def test_top_setting_comes_first():
    client = make_client(setting_rank={"lake_mountain": 2, "beach_coastal": 1, "urban_hybrid": 3})
    recommended = [deal("D-1", "Poconos"), deal("D-2", "Poconos"), deal("D-3", "Clearwater Area")]
    assert names(suggest_markets(client, MARKETS, recommended, {}, {})) == ["Clearwater Area", "Poconos"]


def test_houses_with_what_the_client_wants_break_a_tie():
    client = make_client(setting_rank={"lake_mountain": 1, "beach_coastal": 1, "urban_hybrid": 3})
    recommended = [deal("D-1", "Poconos"), deal("D-2", "Clearwater Area")]
    result = suggest_markets(client, MARKETS, recommended, {"D-2": ["waterfront"]}, wants("waterfront"))
    assert names(result) == ["Clearwater Area", "Poconos"]
    assert "1 with waterfront, which the client asked for" in result[0]["reasons"]


def test_avoided_markets_are_never_suggested():
    client = make_client(avoid_markets=["Scottsdale"])
    result = suggest_markets(client, MARKETS, [deal("D-1", "Scottsdale"), deal("D-2", "Poconos")], {}, {})
    assert names(result) == ["Poconos"]


def test_suggestion_shape_and_limit():
    recommended = [deal("D-1", "Poconos"), deal("D-2", "Clearwater Area"), deal("D-3", "Scottsdale")]
    result = suggest_markets(make_client(), MARKETS + [{**MARKETS[0], "name": "Extra"}], recommended, {}, {})
    assert len(result) <= MAX_SUGGESTIONS
    first = result[0]
    assert first == {
        "market": "Poconos", "state": "PA", "setting": "lake_mountain", "deal_count": 1,
        "deal_ids": ["D-1"], "preferred": True,
        "reasons": [
            "1 house fits the budget and hard rules",
            "Lake/mountain is the client's top setting",
            "Homes expected to grow 4.2% a year",
        ],
    }
