from typing import get_args

import pytest
from google import genai
from google.genai import _transformers
from pydantic import ValidationError

from app.domain.signals import (
    FEATURES,
    ClientExtraction,
    ClientSignal,
    DealFeature,
    DealFeatures,
    DealFeatureTag,
    Feature,
)


def test_every_feature_has_a_description():
    assert set(FEATURES) == set(get_args(Feature))


def test_other_is_a_client_feature_but_never_a_deal_feature():
    assert "other" in get_args(Feature)
    assert "other" not in get_args(DealFeature)
    with pytest.raises(ValidationError):
        DealFeatureTag(feature="other", quote="Screened lanai")


def test_client_signal_rejects_unknown_feature():
    with pytest.raises(ValidationError):
        ClientSignal(
            feature="hot_tub",
            sentiment="liked",
            quote="What would the hot tub add?",
            source_kind="feedback",
            source_ref="D-132",
            origin="stated",
        )


def test_extraction_parses_gemini_style_json():
    extraction = ClientExtraction.model_validate_json("""
    {
      "signals": [{
        "feature": "ski_access", "sentiment": "liked", "quote": "Still wants skiing above all.",
        "source_kind": "call", "source_ref": "2026-10-20", "origin": "stated"
      }],
      "alerts": [{
        "kind": "deadline", "message": "1031 identification deadline.",
        "quote": "Must identify a property by December 20.",
        "source_kind": "call", "source_ref": "2026-10-20", "due_date": "2026-12-20"
      }]
    }
    """)
    assert extraction.signals[0].feature == "ski_access"
    assert extraction.alerts[0].due_date.isoformat() == "2026-12-20"


@pytest.mark.parametrize("model", [ClientExtraction, DealFeatures])
def test_models_convert_to_gemini_schema(model):
    schema = _transformers.t_schema(genai.Client(api_key="test-key"), model)
    assert schema.type == "OBJECT"
