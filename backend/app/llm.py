import logging
from functools import cache

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.config import settings

logger = logging.getLogger(__name__)

TIMEOUT_MS = 30_000


def enabled() -> bool:
    return bool(settings.gemini_api_key)


@cache
def get_client() -> genai.Client:
    return genai.Client(
        api_key=settings.gemini_api_key,
        http_options=types.HttpOptions(timeout=TIMEOUT_MS),
    )


def generate[T: BaseModel](prompt: str, schema: type[T]) -> T | None:
    if not enabled():
        return None
    try:
        response = get_client().models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
                temperature=0,
            ),
        )
        return schema.model_validate_json(response.text or "")
    except Exception:
        logger.warning("Gemini call failed; falling back to Part A ranking", exc_info=True)
        return None
