# Deal cities that don't appear in any market's towns list,
# mapped by hand to the market they belong to.
CITY_FIXES = {
    "St. Augustine": "Saint Augustine",
    "Mc Gaheysville": "Shenandoah Valley",
    "Lake Harmony": "Poconos",
}

# Clients sometimes name a whole state ("Florida") instead of a market.
STATE_CODES = {
    "arizona": "AZ",
    "florida": "FL",
    "georgia": "GA",
    "new york": "NY",
    "ohio": "OH",
    "oklahoma": "OK",
    "pennsylvania": "PA",
    "tennessee": "TN",
    "texas": "TX",
    "virginia": "VA",
}

# Names clients use for a place that is neither a market name nor a state.
PLACE_ALIASES = {
    "smokies": "smoky mountains",
    "upstate ny": "new york",
    "texas hill country": "texas",
}


def find_market(city: str, markets: list[dict]) -> dict | None:
    for market in markets:
        if city in market["towns"]:
            return market

    fixed_name = CITY_FIXES.get(city)
    for market in markets:
        if market["name"] == fixed_name:
            return market

    return None


def is_avoided(market: dict, avoid_words: list[str]) -> bool:
    for word in avoid_words:
        word = word.lower()
        if word in market["name"].lower():
            return True
        if STATE_CODES.get(word) == market["state"]:
            return True
    return False


def is_preferred(market: dict, preferred_words: list[str]) -> bool:
    for word in preferred_words:
        word = word.lower()
        if word == "all":
            continue
        word = PLACE_ALIASES.get(word, word)
        if word in market["name"].lower():
            return True
        if STATE_CODES.get(word) == market["state"]:
            return True
    return False
