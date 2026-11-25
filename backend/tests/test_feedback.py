from app.domain.feedback import feedback_adjustment, latest_reactions, market_tallies
from app.domain.recommend import recommend
from tests.factories import MARKETS, make_client, make_deal, market


def reaction(deal_id, kind, date="2026-10-01", comment=None, id=None):
    return {"id": id, "deal_id": deal_id, "reaction": kind, "comment": comment, "created_at": date}


DEALS = [
    make_deal(id="D-1", city="Tobyhanna"),
    make_deal(id="D-2", city="East Stroudsburg"),
    make_deal(id="D-3", city="Tobyhanna"),
    make_deal(id="D-4", city="Clearwater"),
]


def adjustment(deal_id, feedback):
    reactions = latest_reactions(feedback)
    tallies = market_tallies(reactions, DEALS, MARKETS)
    deal = next(d for d in DEALS if d["id"] == deal_id)
    return feedback_adjustment(deal, market("Poconos" if deal["city"] != "Clearwater" else "Clearwater Area"),
                               reactions, tallies)


def test_latest_reaction_wins():
    feedback = [
        reaction("D-1", "up", date="2026-10-05"),
        reaction("D-1", "down", date="2026-09-01"),
    ]
    assert latest_reactions(feedback)["D-1"]["reaction"] == "up"


def test_same_day_reactions_use_highest_id():
    feedback = [reaction("D-1", "up", id=2), reaction("D-1", "down", id=1)]
    assert latest_reactions(feedback)["D-1"]["reaction"] == "up"


def test_no_feedback_means_no_adjustment():
    assert adjustment("D-1", []) == {"points": 0, "notes": [], "parts": []}


def test_thumbs_down_on_deal():
    result = adjustment("D-1", [reaction("D-1", "down", comment="Too far from town.")])
    assert result["points"] == -30
    assert result["notes"] == ['Client gave this deal a thumbs-down: "Too far from town."']


def test_thumbs_up_on_deal():
    result = adjustment("D-1", [reaction("D-1", "up")])
    assert result == {
        "points": 10,
        "notes": ["Client gave this deal a thumbs-up"],
        "parts": [{"label": "Client liked this deal", "points": 10}],
    }


def test_reactions_to_other_deals_in_the_same_market():
    result = adjustment("D-1", [reaction("D-2", "down")])
    assert result["points"] == -5
    assert result["notes"] == ["Client's reactions to other Poconos deals: 0 thumbs-up, 1 thumbs-down"]


def test_market_signal_is_capped():
    feedback = [reaction("D-2", "down"), reaction("D-3", "down"), reaction("D-1", "down")]
    # D-4 is in another market, so it is unaffected
    assert adjustment("D-4", feedback)["points"] == 0
    # D-1: its own thumbs-down (-30) plus two other Poconos thumbs-downs (-10, already at the cap)
    assert adjustment("D-1", feedback)["points"] == -40


def test_market_signal_balances_ups_and_downs():
    assert adjustment("D-1", [reaction("D-2", "up"), reaction("D-3", "down")])["points"] == 0


def test_thumbs_down_moves_top_deal_out_of_first_place():
    client = make_client()
    deals = [
        make_deal(id="D-BEST", revenue={"low": 100000, "mid": 110000, "high": 120000}),
        make_deal(id="D-NEXT"),
    ]

    before = recommend(client, deals, MARKETS)
    assert [r["deal_id"] for r in before["recommended"]] == ["D-BEST", "D-NEXT"]

    after = recommend(client, deals, MARKETS, [reaction("D-BEST", "down", comment="Not our style.")])
    assert [r["deal_id"] for r in after["recommended"]] == ["D-NEXT", "D-BEST"]

    disliked = after["recommended"][1]
    assert disliked["feedback_points"] == -30
    assert 'Client gave this deal a thumbs-down: "Not our style."' in disliked["explanation"]


def test_feedback_never_overrides_hard_rules():
    client = make_client(min_bedrooms=5)
    result = recommend(client, [make_deal(id="D-SMALL", bedrooms=3)], MARKETS, [reaction("D-SMALL", "up")])
    assert result["recommended"] == []
    assert result["excluded"][0]["deal_id"] == "D-SMALL"
