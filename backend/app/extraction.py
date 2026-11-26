from typing import get_args

from app import llm
from app.domain.rules import FLEXIBLE_BUDGET_STRETCH
from app.domain.signals import (
    FEATURES,
    ClientExtraction,
    DealFeature,
    DealFeatureTag,
    DealTagging,
)

DEAL_BATCH_SIZE = 15


def feature_lines(names) -> str:
    return "\n".join(f"- {name}: {FEATURES[name]}" for name in names)


def money(value) -> str:
    return f"${float(value):,.0f}"


def profile_lines(client: dict) -> str:
    budget = float(client["budget"])
    if client["budget_flexibility"] == "flexible":
        budget_line = f"{money(budget)}, flexible (deals may need up to {money(budget * FLEXIBLE_BUDGET_STRETCH)} cash)"
    else:
        budget_line = f"{money(budget)}, strict"
    return "\n".join([
        f"- Budget: {budget_line}",
        f"- Budget range given at onboarding: {client.get('budget_range') or 'not given'}",
        f"- Minimum bedrooms: {client['min_bedrooms']}",
        f"- Co-hosting fee: {float(client['cohost_fee_pct']):.0%}",
        f"- Renovation appetite: {client['renovation_appetite']}",
        f"- Preferred markets: {', '.join(client['market_preferences']) or 'none given'}",
        f"- Markets to avoid: {', '.join(client['avoid_markets']) or 'none given'}",
    ])


def client_prompt(client: dict, calls: list[dict], feedback: list[dict]) -> str:
    call_lines = "\n".join(f"[call {c['call_date']}] {c['summary']}" for c in calls)
    comment_lines = "\n".join(
        f"[feedback {f['deal_id']}] thumbs {f['reaction']}: {f['comment']}"
        for f in feedback
        if f.get("comment")
    )
    return f"""You help a short-term rental investment company understand what a client wants in a property.

Read the client's profile, call summaries and deal comments below. Return:
- signals: each property feature the client wants or wants to avoid
- alerts: things the rep must act on: a deadline, or something the client said that is different from their profile

Features:
{feature_lines(FEATURES)}

Client profile (from onboarding):
{profile_lines(client)}

Rules:
- quote must be the client's exact words, copied from one call summary or comment.
- source_kind and source_ref say where the quote came from, e.g. call + 2026-10-20, or feedback + D-110.
- origin is "stated" if the client says it directly, "inferred" if you read it from context or tone.
- Use "other" for a preference that fits no feature.
- Never raise an alert for something that matches the profile.
- Only use what the text supports. If nothing fits, return empty lists.

Call summaries:
{call_lines or "(none)"}

Deal comments:
{comment_lines or "(none)"}
"""


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


def is_real_quote(quote: str, text: str) -> bool:
    quote = normalize(quote)
    return bool(quote) and quote in normalize(text)


def client_sources(calls: list[dict], feedback: list[dict]) -> dict[str, str]:
    """The client's own words, keyed like the labels in the prompt: "call 2026-10-20", "feedback D-110"."""
    sources = {}
    for c in calls:
        key = f"call {c['call_date']}"
        sources[key] = sources.get(key, "") + " " + c["summary"]
    for f in feedback:
        if f.get("comment"):
            key = f"feedback {f['deal_id']}"
            sources[key] = sources.get(key, "") + " " + f["comment"]
    return sources


def keep_real_quotes(extraction: ClientExtraction, calls: list[dict], feedback: list[dict]) -> ClientExtraction:
    """Drop every signal and alert whose quote isn't really in the source it names."""
    sources = client_sources(calls, feedback)

    def real(item) -> bool:
        return is_real_quote(item.quote, sources.get(f"{item.source_kind} {item.source_ref}", ""))

    return ClientExtraction(
        signals=[s for s in extraction.signals if real(s)],
        alerts=[a for a in extraction.alerts if real(a)],
    )


def extract_client(client: dict, calls: list[dict], feedback: list[dict]) -> ClientExtraction | None:
    extraction = llm.generate(client_prompt(client, calls, feedback), ClientExtraction)
    if extraction is None:
        return None
    return keep_real_quotes(extraction, calls, feedback)


def deal_text(deal: dict) -> str:
    return "; ".join([*(deal.get("highlights") or []), deal.get("analyst_notes") or ""])


def deal_prompt(deals: list[dict]) -> str:
    deal_lines = "\n".join(f"[{d['id']}] {deal_text(d)}" for d in deals)
    return f"""You label short-term rental properties with features.

For each deal below, list the features its description shows.

Features:
{feature_lines(get_args(DealFeature))}

Rules:
- quote must be words copied exactly from that deal's description.
- Only use what the description supports. A deal can have no features.
- Return every deal id listed below.

Deals:
{deal_lines}
"""


def tag_deals(deals: list[dict]) -> dict[str, list[DealFeatureTag]]:
    """Features for each deal id, with checked quotes. Deals Gemini couldn't tag are left out."""
    texts = {d["id"]: deal_text(d) for d in deals}
    tagged = {}
    for start in range(0, len(deals), DEAL_BATCH_SIZE):
        result = llm.generate(deal_prompt(deals[start:start + DEAL_BATCH_SIZE]), DealTagging)
        if result is None:
            continue
        for item in result.deals:
            if item.deal_id in texts:
                tagged[item.deal_id] = [t for t in item.features if is_real_quote(t.quote, texts[item.deal_id])]
    return tagged
