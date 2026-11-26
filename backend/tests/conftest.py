import pytest

from app.config import settings


@pytest.fixture(autouse=True)
def no_gemini(monkeypatch):
    """Tests never call the real Gemini API; tests that need it fake it."""
    monkeypatch.setattr(settings, "gemini_api_key", None)
