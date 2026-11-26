POINTS_PER_MATCH = 10
MAX_SIGNAL_POINTS = 20


def feature_name(feature: str) -> str:
    return feature.replace("_", " ")


def where_said(signal: dict) -> str:
    if signal["source_kind"] == "call":
        return f"call {signal['source_ref']}"
    return f"comment on {signal['source_ref']}"


def client_wishes(signals: list[dict]) -> dict[str, dict]:
    counts = {}
    for signal in signals:
        if signal["feature"] == "other":
            continue
        count = counts.setdefault(signal["feature"], {"wants": [], "avoids": []})
        count[signal["sentiment"]].append(signal)

    wishes = {}
    for feature, count in counts.items():
        if len(count["wants"]) > len(count["avoids"]):
            wishes[feature] = {"sentiment": "wants", "proof": count["wants"][0]}
        elif len(count["avoids"]) > len(count["wants"]):
            wishes[feature] = {"sentiment": "avoids", "proof": count["avoids"][0]}
    return wishes


def signal_adjustment(deal_features: set[str], wishes: dict[str, dict]) -> dict:
    parts = []
    notes = []
    for feature, wish in wishes.items():
        if feature not in deal_features:
            continue
        proof = wish["proof"]
        name = feature_name(feature)
        if wish["sentiment"] == "wants":
            parts.append({"label": f"Wants {name}", "points": POINTS_PER_MATCH})
            notes.append(f"Has {name}, which the client wants: \"{proof['quote']}\" ({where_said(proof)})")
        else:
            parts.append({"label": f"Avoids {name}", "points": -POINTS_PER_MATCH})
            notes.append(f"Has {name}, which the client avoids: \"{proof['quote']}\" ({where_said(proof)})")

    total = sum(part["points"] for part in parts)
    if abs(total) > MAX_SIGNAL_POINTS:
        scale = MAX_SIGNAL_POINTS / abs(total)
        for part in parts:
            part["points"] = part["points"] * scale
        total = sum(part["points"] for part in parts)

    return {"points": total, "parts": parts, "notes": notes}
