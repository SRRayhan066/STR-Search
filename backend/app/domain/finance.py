LOAN_YEARS = 30
SETUP_BUFFER = 1.10


def cash_needed(price: float, down_payment_pct: float, closing_cost_pct: float, setup_costs: float) -> float:
    down_payment = price * down_payment_pct
    closing_costs = price * closing_cost_pct
    setup_with_buffer = setup_costs * SETUP_BUFFER
    return down_payment + closing_costs + setup_with_buffer


def yearly_debt_service(price: float, down_payment_pct: float, interest_rate: float) -> float:
    loan = price * (1 - down_payment_pct)
    monthly_rate = interest_rate / 12
    months = LOAN_YEARS * 12
    monthly_payment = loan * monthly_rate / (1 - (1 + monthly_rate) ** -months)
    return monthly_payment * 12


def cash_flow(revenue: float, annual_opex: float, cohost_fee_pct: float, debt_service: float) -> float:
    cohost_fee = revenue * cohost_fee_pct
    return revenue - annual_opex - cohost_fee - debt_service


def cash_on_cash(yearly_cash_flow: float, upfront_cash: float) -> float:
    return yearly_cash_flow / upfront_cash

def deal_numbers(deal: dict, client: dict) -> dict:
    price = float(deal["purchase_price"])
    down_payment_pct = float(client["down_payment_pct"])
    cohost_fee_pct = float(client["cohost_fee_pct"])
    closing_cost_pct = float(deal["closing_cost_pct"])
    setup_costs = sum(float(item["cost"]) for item in deal["setup_items"])

    upfront_cash = cash_needed(price, down_payment_pct, closing_cost_pct, setup_costs)
    debt = yearly_debt_service(price, down_payment_pct, float(deal["interest_rate"]))

    revenues = {}
    cohost_fees = {}
    flows = {}
    cocs = {}
    for case in ("low", "mid", "high"):
        revenues[case] = float(deal["revenue"][case])
        cohost_fees[case] = revenues[case] * cohost_fee_pct
        flows[case] = cash_flow(revenues[case], float(deal["annual_opex"]), cohost_fee_pct, debt)
        cocs[case] = cash_on_cash(flows[case], upfront_cash)

    return {
        "cash_needed": upfront_cash,
        "down_payment": price * down_payment_pct,
        "closing_costs": price * closing_cost_pct,
        "setup_costs": setup_costs,
        "setup_with_buffer": setup_costs * SETUP_BUFFER,
        "loan": price * (1 - down_payment_pct),
        "debt_service": debt,
        "revenue": revenues,
        "cohost_fee": cohost_fees,
        "cash_flow": flows,
        "coc": cocs,
    }