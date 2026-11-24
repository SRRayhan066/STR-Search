"""Small, hand-made records for unit tests. Override any field with keyword arguments."""

MARKETS = [
    {"id": "M-01", "name": "Poconos", "state": "PA", "towns": ["Tobyhanna", "East Stroudsburg"],
     "setting": "lake_mountain", "annual_appreciation": 0.0425},
    {"id": "M-08", "name": "Clearwater Area", "state": "FL", "towns": ["Clearwater", "Seminole"],
     "setting": "beach_coastal", "annual_appreciation": 0.05},
    {"id": "M-12", "name": "Scottsdale", "state": "AZ", "towns": ["Scottsdale"],
     "setting": "urban_hybrid", "annual_appreciation": 0.055},
]


def make_client(**overrides) -> dict:
    client = {
        "id": "C-TEST",
        "budget": 300000,
        "budget_flexibility": "firm",
        "down_payment_pct": 0.2,
        "cohost_fee_pct": 0.12,
        "main_focus": "cash_flow",
        "market_preferences": ["Poconos"],
        "avoid_markets": [],
        "setting_rank": {"lake_mountain": 1, "beach_coastal": 2, "urban_hybrid": 3},
        "min_bedrooms": 3,
    }
    client.update(overrides)
    return client


def make_deal(**overrides) -> dict:
    # With make_client(): cash needed $137,000 and low-case CoC about 5.3%, so it passes every rule.
    deal = {
        "id": "D-TEST",
        "city": "Tobyhanna",
        "state": "PA",
        "purchase_price": 500000,
        "bedrooms": 4,
        "baths": 3,
        "interest_rate": 0.07,
        "closing_cost_pct": 0.03,
        "setup_items": [{"item": "Furniture", "cost": 20000}],
        "annual_opex": 40000,
        "revenue": {"low": 90000, "mid": 100000, "high": 110000},
        "est_year1_tax_savings": 50000,
    }
    deal.update(overrides)
    return deal


def make_numbers(cash_needed=137000, coc_low=0.05, coc_mid=0.08, cash_flow_low=7000) -> dict:
    return {
        "cash_needed": cash_needed,
        "debt_service": 30000,
        "cash_flow": {"low": cash_flow_low, "mid": cash_flow_low + 5000, "high": cash_flow_low + 10000},
        "coc": {"low": coc_low, "mid": coc_mid, "high": coc_mid + 0.03},
    }


def market(name: str) -> dict:
    return next(m for m in MARKETS if m["name"] == name)
