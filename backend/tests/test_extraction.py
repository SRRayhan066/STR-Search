from app import extraction
from app.domain.signals import ClientExtraction, DealTagging

CLIENT = {
    "budget": 300000, "budget_range": "$200K-$300K", "budget_flexibility": "flexible",
    "min_bedrooms": 4, "cohost_fee_pct": 0.12, "renovation_appetite": "medium",
    "market_preferences": ["Poconos"], "avoid_markets": [],
}
CALLS = [{"call_date": "2026-10-20", "summary": "Still wants skiing above all."}]
FEEDBACK = [
    {"deal_id": "D-128", "reaction": "down", "comment": "Doesn't have a cabin feel inside."},
    {"deal_id": "D-126", "reaction": "up", "comment": None},
]


def signal(quote, source_kind="call", source_ref="2026-10-20", feature="ski_access"):
    return {"feature": feature, "sentiment": "wants", "quote": quote,
            "source_kind": source_kind, "source_ref": source_ref, "origin": "stated"}


def test_prompt_has_features_profile_and_words():
    prompt = extraction.client_prompt(CLIENT, CALLS, FEEDBACK)
    assert "- ski_access:" in prompt
    assert "$300,000, flexible (deals may need up to $330,000 cash)" in prompt
    assert "[call 2026-10-20] Still wants skiing above all." in prompt
    assert "[feedback D-128] thumbs down: Doesn't have a cabin feel inside." in prompt
    assert "D-126" not in prompt  # a thumb without a comment has no words to read


def test_keep_real_quotes_drops_made_up_or_misplaced_quotes():
    result = ClientExtraction.model_validate({
        "signals": [
            signal("still wants  SKIING above all"),  # real: case and spaces don't matter
            signal("Wants a hot tub"),  # made up
            signal("Doesn't have a cabin feel inside.", "call", "2026-10-20", "cabin_feel"),  # wrong source
            signal("Doesn't have a cabin feel inside.", "feedback", "D-128", "cabin_feel"),  # real
        ],
        "alerts": [{"kind": "deadline", "message": "x", "quote": "Must buy by Dec 20",
                    "source_kind": "call", "source_ref": "2026-10-20"}],  # made up
    })
    kept = extraction.keep_real_quotes(result, CALLS, FEEDBACK)
    assert [s.feature for s in kept.signals] == ["ski_access", "cabin_feel"]
    assert kept.alerts == []


def test_extract_client_returns_none_when_gemini_fails(monkeypatch):
    monkeypatch.setattr(extraction.llm, "generate", lambda prompt, schema: None)
    assert extraction.extract_client(CLIENT, CALLS, FEEDBACK) is None


def test_tag_deals_keeps_only_real_quotes_and_known_deals(monkeypatch):
    deals = [{"id": "D-120", "highlights": ["Ten minutes to ski lifts", "Wooded lot with good privacy"],
              "analyst_notes": "Seller open to offers."}]
    answer = DealTagging.model_validate({"deals": [
        {"deal_id": "D-120", "features": [
            {"feature": "ski_access", "quote": "Ten minutes to ski lifts"},
            {"feature": "waterfront", "quote": "Private dock"},  # not in the description
        ]},
        {"deal_id": "D-999", "features": []},  # not a deal we asked about
    ]})
    monkeypatch.setattr(extraction.llm, "generate", lambda prompt, schema: answer)
    tagged = extraction.tag_deals(deals)
    assert list(tagged) == ["D-120"]
    assert [t.feature for t in tagged["D-120"]] == ["ski_access"]
