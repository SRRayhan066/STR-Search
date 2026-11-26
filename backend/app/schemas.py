"""Request and response models for the API.

Every route declares its response model, so FastAPI checks each response against it,
drops any field that isn't listed here, and documents the shape in /docs.
"""

from datetime import date
from typing import Literal

from pydantic import BaseModel, field_validator

from app.domain.signals import ClientSignal, RepAlert

MainFocus = Literal["cash_flow", "tax_savings", "appreciation", "lifestyle"]
BudgetFlexibility = Literal["flexible", "strict"]
RenovationAppetite = Literal["light", "medium", "heavy"]
Setting = Literal["lake_mountain", "beach_coastal", "urban_hybrid"]
Reaction = Literal["up", "down"]


class HealthOut(BaseModel):
    status: str


# ---- Clients ----

class ClientSummary(BaseModel):
    """One row of GET /clients."""
    id: str
    name: str
    main_focus: MainFocus
    budget: float
    budget_flexibility: BudgetFlexibility
    market_preferences: list[str]
    ranked_count: int
    excluded_count: int
    summary: str


class FeedbackItem(BaseModel):
    """One thumbs-up/down in a client's feedback history."""
    id: int
    deal_id: str
    reaction: Reaction
    comment: str | None
    created_at: date


class ClientDetail(BaseModel):
    """GET /clients/{id}: the full client profile plus feedback history (newest first)."""
    id: str
    name: str
    budget_range: str
    budget: float
    budget_flexibility: BudgetFlexibility
    down_payment_pct: float
    cohost_fee_pct: float
    main_focus: MainFocus
    market_preferences: list[str]
    avoid_markets: list[str]
    setting_rank: dict[Setting, int]
    renovation_appetite: RenovationAppetite
    wow_factors: list[str]
    wants_turnkey: bool
    min_bedrooms: int
    notes: str | None
    onboarded_at: date
    feedback: list[FeedbackItem]


# ---- Recommendations ----

class CocScenarios(BaseModel):
    """Cash-on-cash return as a fraction (0.05 = 5%)."""
    low: float
    mid: float
    high: float


class CashFlowScenarios(BaseModel):
    """Yearly cash flow in dollars."""
    low: int
    mid: int
    high: int


class MoneyScenarios(BaseModel):
    """Yearly dollar amounts for the low, mid and high revenue cases."""
    low: int
    mid: int
    high: int


class SetupItem(BaseModel):
    item: str
    cost: int


class Comp(BaseModel):
    listing_id: str
    revenue: int
    bedrooms: int | None
    sleeps: int | None


class DealBreakdown(BaseModel):
    """The numbers behind cash needed and cash flow for this client."""
    down_payment: int
    closing_cost_pct: float
    closing_costs: int
    setup_items: list[SetupItem]
    setup_costs: int
    setup_with_buffer: int
    interest_rate: float
    loan: int
    debt_service: int
    annual_opex: int
    revenue: MoneyScenarios
    cohost_fee: MoneyScenarios


class ScoreFactor(BaseModel):
    """One part of a deal's fit score. A deal's factor points add up to its score."""
    label: str
    points: float
    kind: Literal["money", "preference", "feedback", "signal"]
    focus: bool


class RecommendedDeal(BaseModel):
    rank: int
    part_a_rank: int
    deal_id: str
    address: str | None
    city: str
    state: str
    market: str | None
    setting: Setting | None
    purchase_price: float
    bedrooms: int | None
    baths: float | None
    lot_acres: float | None
    turnkey: bool | None
    cash_needed: int
    coc: CocScenarios
    cash_flow: CashFlowScenarios
    breakdown: DealBreakdown
    est_year1_tax_savings: int | None
    highlights: list[str]
    analyst_notes: str | None
    comps: list[Comp]
    score: float
    score_factors: list[ScoreFactor]
    feedback_points: int
    signal_points: float
    explanation: list[str]


class BrokenRule(BaseModel):
    rule: Literal["budget", "market", "bedrooms", "returns"]
    detail: str


class ExcludedDeal(BaseModel):
    deal_id: str
    city: str
    state: str
    market: str | None
    purchase_price: float
    bedrooms: int | None
    cash_needed: int
    coc_low: float
    reasons: list[str]
    rules: list[BrokenRule]


class Recommendations(BaseModel):
    """GET /clients/{id}/recommendations: ranked deals plus the deals that broke a hard rule."""
    client_id: str
    recommended: list[RecommendedDeal]
    excluded: list[ExcludedDeal]


# ---- Insights ----

class MarketSuggestion(BaseModel):
    market: str
    state: str
    setting: Setting
    deal_count: int
    deal_ids: list[str]
    preferred: bool
    reasons: list[str]


class CallSummary(BaseModel):
    call_date: date
    summary: str


class Insights(BaseModel):
    client_id: str
    where_to_buy: list[MarketSuggestion]
    signals: list[ClientSignal]
    other: list[ClientSignal]
    alerts: list[RepAlert]
    calls: list[CallSummary]


# ---- Feedback ----

class FeedbackIn(BaseModel):
    """Body of POST /feedback."""
    client_id: str
    deal_id: str
    reaction: Reaction
    comment: str | None = None

    @field_validator("comment")
    @classmethod
    def blank_comment_is_none(cls, comment: str | None) -> str | None:
        if comment is None:
            return None
        comment = comment.strip()
        return comment or None


class FeedbackOut(FeedbackItem):
    """The saved feedback row returned by POST /feedback."""
    client_id: str
