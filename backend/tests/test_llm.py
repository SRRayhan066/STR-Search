from types import SimpleNamespace

from pydantic import BaseModel

from app import llm


class Answer(BaseModel):
    value: str


def fake_client(text=None, error=None):
    def generate_content(**kwargs):
        if error:
            raise error
        return SimpleNamespace(text=text)

    return SimpleNamespace(models=SimpleNamespace(generate_content=generate_content))


def test_no_key_returns_none_without_calling_gemini(monkeypatch):
    monkeypatch.setattr(llm.settings, "gemini_api_key", None)
    monkeypatch.setattr(llm, "get_client", lambda: (_ for _ in ()).throw(AssertionError("called")))
    assert llm.generate("hi", Answer) is None


def test_failed_call_returns_none(monkeypatch):
    monkeypatch.setattr(llm.settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(llm, "get_client", lambda: fake_client(error=RuntimeError("quota")))
    assert llm.generate("hi", Answer) is None


def test_invalid_json_returns_none(monkeypatch):
    monkeypatch.setattr(llm.settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(llm, "get_client", lambda: fake_client(text="not json"))
    assert llm.generate("hi", Answer) is None


def test_valid_response_is_parsed(monkeypatch):
    monkeypatch.setattr(llm.settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(llm, "get_client", lambda: fake_client(text='{"value": "ok"}'))
    assert llm.generate("hi", Answer) == Answer(value="ok")
