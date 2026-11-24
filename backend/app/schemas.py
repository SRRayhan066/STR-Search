"""Request and response models for the API.

Every route declares its response model, so FastAPI checks each response against it,
drops any field that isn't listed here, and documents the shape in /docs.
"""

from datetime import date
from typing import Literal

from pydantic import BaseModel, field_validator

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


class RecommendedDeal(BaseModel):
    rank: int
    deal_id: str
    city: str
    state: str
    market: str | None
    purchase_price: float
    bedrooms: int | None
    baths: float | None
    cash_needed: int
    coc: CocScenarios
    cash_flow: CashFlowScenarios
    score: float
    feedback_points: int
    explanation: list[str]


class ExcludedDeal(BaseModel):
    deal_id: str
    city: str
    state: str
    market: str | None
    reasons: list[str]


class Recommendations(BaseModel):
    """GET /clients/{id}/recommendations: ranked deals plus the deals that broke a hard rule."""
    client_id: str
    recommended: list[RecommendedDeal]
    excluded: list[ExcludedDeal]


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
