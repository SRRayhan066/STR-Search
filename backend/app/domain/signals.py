from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

DealFeature = Literal[
    "ski_access",
    "waterfront",
    "near_water",
    "views",
    "privacy",
    "newer_build",
    "move_in_ready",
    "big_renovation",
    "room_to_add",
    "cabin_feel",
    "party_travel",
    "things_to_do",
]

Feature = Literal[DealFeature, "other"]

FEATURES: dict[Feature, str] = {
    "ski_access": "Close to ski lifts or a ski mountain.",
    "waterfront": "Directly on the water: lakefront, beachfront, or a private dock.",
    "near_water": "A short walk or drive to a lake or beach, but not on the water.",
    "views": "Long-range mountain, lake, or ocean views.",
    "privacy": "Secluded or wooded lot, not close to the neighbors.",
    "newer_build": "Recently built, low maintenance.",
    "move_in_ready": "Updated or turnkey; little or no work needed before renting.",
    "big_renovation": "Dated interior or a large renovation plan; significant work and cash before renting.",
    "room_to_add": "Yard, lot, or space to add amenities or bedrooms (pool, sauna, hot tub, garage conversion).",
    "cabin_feel": "Classic cabin or log-cabin character inside.",
    "party_travel": "Draws groups, parties, or event crowds rather than families.",
    "things_to_do": "Dining, venues, or activities nearby.",
    "other": "A preference that fits none of the features above. Shown to the rep; never scored.",
}

Sentiment = Literal["wants", "avoids"]
SourceKind = Literal["call", "feedback"]
Origin = Literal["stated", "inferred"]
AlertKind = Literal["deadline", "budget", "other"]


class ClientSignal(BaseModel):
    feature: Feature
    sentiment: Sentiment = Field(
        description="wants if the client wants this feature in a property, avoids if they want a property without it."
    )
    quote: str = Field(description="Exact words copied from the source text.")
    source_kind: SourceKind = Field(description="call for a call summary, feedback for a deal comment.")
    source_ref: str = Field(description="The call date (YYYY-MM-DD) or the deal id (e.g. D-110).")
    origin: Origin = Field(description="stated if the client said it directly, inferred if read from context.")


class RepAlert(BaseModel):
    kind: AlertKind
    message: str = Field(
        description="One short sentence for the rep. For a profile difference, say what the profile says and what the client said."
    )
    quote: str = Field(description="Exact words copied from the source text.")
    source_kind: SourceKind
    source_ref: str = Field(description="The call date (YYYY-MM-DD) or the deal id (e.g. D-110).")
    due_date: date | None = Field(default=None, description="Deadline date, if the alert has one.")


class ClientExtraction(BaseModel):
    signals: list[ClientSignal]
    alerts: list[RepAlert]


class DealFeatureTag(BaseModel):
    feature: DealFeature
    quote: str = Field(description="Exact words copied from the highlight or analyst note.")


class DealFeatures(BaseModel):
    deal_id: str
    features: list[DealFeatureTag]


class DealTagging(BaseModel):
    deals: list[DealFeatures]
