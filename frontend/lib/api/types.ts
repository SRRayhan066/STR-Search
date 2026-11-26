// Types for the FastAPI backend. Each one mirrors a Pydantic model in
// backend/app/schemas.py, keeping the API's snake_case field names.
// Dates arrive as ISO strings ("2026-09-29").

export type MainFocus = "cash_flow" | "tax_savings" | "appreciation" | "lifestyle";
export type BudgetFlexibility = "flexible" | "strict";
export type RenovationAppetite = "light" | "medium" | "heavy";
export type Setting = "lake_mountain" | "beach_coastal" | "urban_hybrid";
export type Reaction = "up" | "down";

// ---- Clients ----

/** One row of GET /clients. */
export interface ClientSummary {
  id: string;
  name: string;
  main_focus: MainFocus;
  budget: number;
  budget_flexibility: BudgetFlexibility;
  market_preferences: string[];
  ranked_count: number;
  excluded_count: number;
  summary: string;
}

/** One thumbs-up/down in a client's feedback history. */
export interface FeedbackItem {
  id: number;
  deal_id: string;
  reaction: Reaction;
  comment: string | null;
  created_at: string;
}

/** GET /clients/{id}: the full client profile plus feedback history (newest first). */
export interface ClientDetail {
  id: string;
  name: string;
  budget_range: string;
  budget: number;
  budget_flexibility: BudgetFlexibility;
  /** Fraction of the purchase price (0.2 = 20%). */
  down_payment_pct: number;
  /** Fraction of revenue (0.12 = 12%). */
  cohost_fee_pct: number;
  main_focus: MainFocus;
  market_preferences: string[];
  avoid_markets: string[];
  /** 1 = the client's favourite setting. */
  setting_rank: Record<Setting, number>;
  renovation_appetite: RenovationAppetite;
  wow_factors: string[];
  wants_turnkey: boolean;
  min_bedrooms: number;
  notes: string | null;
  onboarded_at: string;
  feedback: FeedbackItem[];
}

// ---- Recommendations ----

/** Cash-on-cash return as a fraction (0.05 = 5%). */
export interface CocScenarios {
  low: number;
  mid: number;
  high: number;
}

/** Yearly cash flow in dollars. */
export interface CashFlowScenarios {
  low: number;
  mid: number;
  high: number;
}

/** Yearly dollar amounts for the low, mid and high revenue cases. */
export interface MoneyScenarios {
  low: number;
  mid: number;
  high: number;
}

export interface SetupItem {
  item: string;
  cost: number;
}

export interface Comp {
  listing_id: string;
  revenue: number;
  bedrooms: number | null;
  sleeps: number | null;
}

/** The numbers behind cash needed and cash flow for this client. */
export interface DealBreakdown {
  down_payment: number;
  closing_cost_pct: number;
  closing_costs: number;
  setup_items: SetupItem[];
  setup_costs: number;
  setup_with_buffer: number;
  interest_rate: number;
  loan: number;
  debt_service: number;
  annual_opex: number;
  revenue: MoneyScenarios;
  cohost_fee: MoneyScenarios;
}

/** One part of a deal's fit score. A deal's factor points add up to its score. */
export interface ScoreFactor {
  label: string;
  points: number;
  kind: "money" | "preference" | "feedback" | "signal";
  focus: boolean;
}

export interface RecommendedDeal {
  rank: number;
  part_a_rank: number;
  deal_id: string;
  address: string | null;
  city: string;
  state: string;
  market: string | null;
  setting: Setting | null;
  purchase_price: number;
  bedrooms: number | null;
  baths: number | null;
  lot_acres: number | null;
  turnkey: boolean | null;
  cash_needed: number;
  coc: CocScenarios;
  cash_flow: CashFlowScenarios;
  breakdown: DealBreakdown;
  est_year1_tax_savings: number | null;
  highlights: string[];
  analyst_notes: string | null;
  comps: Comp[];
  score: number;
  score_factors: ScoreFactor[];
  /** Score points added or removed by the client's own reactions. */
  feedback_points: number;
  signal_points: number;
  explanation: string[];
}

export type HardRule = "budget" | "market" | "bedrooms" | "returns";

export interface BrokenRule {
  rule: HardRule;
  detail: string;
}

export interface ExcludedDeal {
  deal_id: string;
  city: string;
  state: string;
  market: string | null;
  purchase_price: number;
  bedrooms: number | null;
  cash_needed: number;
  /** Low-case cash-on-cash return as a fraction. */
  coc_low: number;
  /** One sentence per hard rule the deal broke. */
  reasons: string[];
  rules: BrokenRule[];
}

/** GET /clients/{id}/recommendations: ranked deals plus the deals that broke a hard rule. */
export interface Recommendations {
  client_id: string;
  recommended: RecommendedDeal[];
  excluded: ExcludedDeal[];
}

// ---- Feedback ----

/** Body of POST /feedback. A blank comment is saved as null. */
export interface FeedbackInput {
  client_id: string;
  deal_id: string;
  reaction: Reaction;
  comment?: string | null;
}

/** The saved feedback row returned by POST /feedback. */
export interface FeedbackOut extends FeedbackItem {
  client_id: string;
}

export type Feature =
  | "ski_access"
  | "waterfront"
  | "near_water"
  | "views"
  | "privacy"
  | "newer_build"
  | "move_in_ready"
  | "big_renovation"
  | "room_to_add"
  | "cabin_feel"
  | "party_travel"
  | "things_to_do"
  | "other";

export interface ClientSignal {
  feature: Feature;
  sentiment: "wants" | "avoids";
  quote: string;
  source_kind: "call" | "feedback";
  source_ref: string;
  origin: "stated" | "inferred";
}

export interface RepAlert {
  kind: "deadline" | "budget" | "other";
  message: string;
  quote: string;
  source_kind: "call" | "feedback";
  source_ref: string;
  due_date: string | null;
}

export interface MarketSuggestion {
  market: string;
  state: string;
  setting: Setting;
  deal_count: number;
  deal_ids: string[];
  preferred: boolean;
  reasons: string[];
}

export interface CallSummary {
  call_date: string;
  summary: string;
}

export interface Insights {
  client_id: string;
  where_to_buy: MarketSuggestion[];
  signals: ClientSignal[];
  other: ClientSignal[];
  alerts: RepAlert[];
  calls: CallSummary[];
}
