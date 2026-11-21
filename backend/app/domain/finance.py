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
