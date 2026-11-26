from app.domain.recommend import recommend
from app.domain.signal_points import MAX_SIGNAL_POINTS, client_wishes, signal_adjustment
from tests.factories import MARKETS, make_client, make_deal


def signal(feature, sentiment="wants", quote="Still wants skiing above all.", source_kind="call", source_ref="2026-10-20"):
    return {"feature": feature, "sentiment": sentiment, "quote": quote,
            "source_kind": source_kind, "source_ref": source_ref, "origin": "stated"}


def test_wanted_feature_adds_points_with_proof():
    result = signal_adjustment({"ski_access", "privacy"}, client_wishes([signal("ski_access")]))
    assert result["points"] == 10
    assert result["parts"] == [{"label": "Wants ski access", "points": 10}]
    assert result["notes"] == [
        'Has ski access, which the client wants: "Still wants skiing above all." (call 2026-10-20)'
    ]


def test_avoided_feature_removes_points():
    wishes = client_wishes([signal("big_renovation", "avoids", "Too much renovation for us.", "feedback", "D-122")])
    result = signal_adjustment({"big_renovation"}, wishes)
    assert result["points"] == -10
    assert "(comment on D-122)" in result["notes"][0]


def test_no_match_and_other_are_not_scored():
    wishes = client_wishes([signal("ski_access"), signal("other", quote="Wants a pet-friendly house")])
    assert "other" not in wishes
    assert signal_adjustment({"waterfront"}, wishes)["points"] == 0


def test_mixed_wishes_follow_the_majority_and_ties_are_skipped():
    wishes = client_wishes([
        signal("views"), signal("views"), signal("views", "avoids"),
        signal("cabin_feel"), signal("cabin_feel", "avoids"),
    ])
    assert wishes["views"]["sentiment"] == "wants"
    assert "cabin_feel" not in wishes


def test_total_is_capped_and_parts_still_add_up():
    features = ["ski_access", "privacy", "views", "newer_build", "waterfront"]
    result = signal_adjustment(set(features), client_wishes([signal(f) for f in features]))
    assert result["points"] == MAX_SIGNAL_POINTS
    assert sum(part["points"] for part in result["parts"]) == MAX_SIGNAL_POINTS


def test_ski_house_moves_up_for_a_ski_client_and_part_a_rank_is_kept():
    client = make_client()
    deals = [
        make_deal(id="D-PLAIN"),
        make_deal(id="D-SKI", revenue={"low": 89000, "mid": 99000, "high": 109000}),
    ]
    features = {"D-SKI": ["ski_access"]}

    without = recommend(client, deals, MARKETS)
    with_signals = recommend(client, deals, MARKETS, signals=[signal("ski_access")], deal_features=features)

    assert [d["deal_id"] for d in without["recommended"]] == ["D-PLAIN", "D-SKI"]
    assert [d["deal_id"] for d in with_signals["recommended"]] == ["D-SKI", "D-PLAIN"]

    ski = with_signals["recommended"][0]
    assert ski["part_a_rank"] == 2
    assert ski["signal_points"] == 10
    assert {"label": "Wants ski access", "points": 10, "kind": "signal", "focus": False} in ski["score_factors"]
    assert any("which the client wants" in line for line in ski["explanation"])


def test_signals_never_bring_back_an_excluded_deal():
    client = make_client(min_bedrooms=5)
    result = recommend(client, [make_deal(id="D-SKI")], MARKETS,
                       signals=[signal("ski_access")], deal_features={"D-SKI": ["ski_access"]})
    assert result["recommended"] == []
    assert [d["deal_id"] for d in result["excluded"]] == ["D-SKI"]
