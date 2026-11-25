from app.domain.finance import deal_numbers
from app.domain.rules import broken_rules, rule_checks
from tests.factories import MARKETS, make_client, make_deal, make_numbers


def test_default_deal_passes_every_rule():
    client, deal = make_client(), make_deal()
    assert broken_rules(deal, client, deal_numbers(deal, client), MARKETS) == []


def test_over_budget_is_excluded():
    reasons = broken_rules(make_deal(), make_client(), make_numbers(cash_needed=310000), MARKETS)
    assert reasons == ["Cash needed $310,000 is over the $300,000 budget"]


def test_flexible_budget_allows_up_to_ten_percent_over():
    client = make_client(budget_flexibility="flexible")
    assert broken_rules(make_deal(), client, make_numbers(cash_needed=329000), MARKETS) == []

    reasons = broken_rules(make_deal(), client, make_numbers(cash_needed=331000), MARKETS)
    assert reasons == ["Cash needed $331,000 is over the $330,000 budget"]


def test_avoided_market_by_name():
    client = make_client(avoid_markets=["Poconos"])
    assert broken_rules(make_deal(), client, make_numbers(), MARKETS) == [
        "In Poconos, which the client wants to avoid"
    ]


def test_avoided_market_by_state_name():
    client = make_client(avoid_markets=["Pennsylvania"])
    assert broken_rules(make_deal(), client, make_numbers(), MARKETS) == [
        "In Poconos, which the client wants to avoid"
    ]


def test_unknown_market_cannot_pass_avoid_check():
    client = make_client(avoid_markets=["Florida"])
    deal = make_deal(city="Nowhere")
    assert broken_rules(deal, client, make_numbers(), MARKETS) == [
        "Market unknown for Nowhere; can't check avoid list"
    ]


def test_too_few_bedrooms():
    client = make_client(min_bedrooms=5)
    assert broken_rules(make_deal(bedrooms=4), client, make_numbers(), MARKETS) == [
        "4 bedrooms; client needs at least 5"
    ]


def test_missing_bedrooms_is_flagged():
    assert broken_rules(make_deal(bedrooms=None), make_client(), make_numbers(), MARKETS) == [
        "Bedroom count missing; needs analyst check"
    ]


def test_low_coc_under_three_percent_for_non_lifestyle():
    reasons = broken_rules(make_deal(), make_client(), make_numbers(coc_low=0.029), MARKETS)
    assert reasons == ["Low-case CoC 2.9% is under the 3% minimum"]


def test_lifestyle_client_skips_coc_minimum_but_needs_break_even():
    client = make_client(main_focus="lifestyle")
    assert broken_rules(make_deal(), client, make_numbers(coc_low=0.001, cash_flow_low=0), MARKETS) == []

    reasons = broken_rules(make_deal(), client, make_numbers(coc_low=-0.01, cash_flow_low=-1500), MARKETS)
    assert reasons == ["Loses $1,500 a year on low revenue"]


def test_every_broken_rule_is_reported():
    client = make_client(avoid_markets=["Poconos"], min_bedrooms=6)
    reasons = broken_rules(make_deal(), client, make_numbers(cash_needed=400000, coc_low=0.01), MARKETS)
    assert len(reasons) == 4


def test_rule_checks_name_the_rule_for_each_reason():
    client = make_client(avoid_markets=["Poconos"], min_bedrooms=5)
    checks = rule_checks(make_deal(), client, make_numbers(cash_needed=310000, coc_low=0.01), MARKETS)
    assert [check["rule"] for check in checks] == ["budget", "market", "bedrooms", "returns"]
    assert [check["detail"] for check in checks] == broken_rules(
        make_deal(), client, make_numbers(cash_needed=310000, coc_low=0.01), MARKETS,
    )
