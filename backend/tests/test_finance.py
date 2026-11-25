from decimal import Decimal

from pytest import approx

from app.domain.finance import cash_flow, cash_needed, cash_on_cash, deal_numbers, yearly_debt_service

# Deal D-101 with client C-01 (Priya), worked out by hand.


def test_cash_needed():
    assert cash_needed(836500, 0.2, 0.03, 102000) == approx(304595)


def test_yearly_debt_service():
    assert yearly_debt_service(836500, 0.2, 0.0675) == approx(52085.02, abs=0.01)


def test_cash_flow():
    assert cash_flow(165000, 65700, 0.12, 52085.02) == approx(27414.98)


def test_cash_flow_without_cohost():
    assert cash_flow(165000, 65700, 0.0, 52085.02) == approx(47214.98)


def test_cash_on_cash():
    assert cash_on_cash(27414.98, 304595) == approx(0.09, abs=0.0001)


def test_deal_numbers_with_database_values():
    deal = {
        "purchase_price": Decimal("836500"),
        "interest_rate": Decimal("0.0675"),
        "closing_cost_pct": Decimal("0.03"),
        "annual_opex": Decimal("65700"),
        "setup_items": [{"item": "Paint", "cost": 10000}, {"item": "Furniture", "cost": 62000}, {"item": "Design", "cost": 30000}],
        "revenue": {"low": 150000, "mid": 165000, "high": 180000},
    }
    client = {"down_payment_pct": Decimal("0.2"), "cohost_fee_pct": Decimal("0.12")}

    result = deal_numbers(deal, client)

    assert result["cash_needed"] == approx(304595)
    assert result["cash_flow"]["mid"] == approx(27414.98, abs=0.01)
    assert result["coc"]["low"] < result["coc"]["mid"] < result["coc"]["high"]


def test_deal_numbers_breakdown_adds_up():
    deal = {
        "purchase_price": 836500, "interest_rate": 0.0675, "closing_cost_pct": 0.03, "annual_opex": 65700,
        "setup_items": [{"item": "Paint", "cost": 10000}, {"item": "Furniture", "cost": 62000}, {"item": "Design", "cost": 30000}],
        "revenue": {"low": 150000, "mid": 165000, "high": 180000},
    }
    result = deal_numbers(deal, {"down_payment_pct": 0.2, "cohost_fee_pct": 0.12})

    assert result["down_payment"] == approx(167300)
    assert result["closing_costs"] == approx(25095)
    assert result["setup_with_buffer"] == approx(112200)
    assert result["loan"] == approx(669200)
    assert result["down_payment"] + result["closing_costs"] + result["setup_with_buffer"] == approx(result["cash_needed"])
    for case in ("low", "mid", "high"):
        expected = result["revenue"][case] - 65700 - result["cohost_fee"][case] - result["debt_service"]
        assert result["cash_flow"][case] == approx(expected)