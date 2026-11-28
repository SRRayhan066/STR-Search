# STR Search

## Contents

- [Running the app](#running-the-app)
  - [Tests](#tests)
  - [Gemini key (optional)](#gemini-key-optional)
  - [Without Docker](#without-docker)
- [How recommendations work](#how-recommendations-work)
  - [Why this approach](#why-this-approach)
- [What I researched](#what-i-researched)
- [Assumptions](#assumptions)
- [Questions for STR Search](#questions-for-str-search)
- [What I'd build next](#what-id-build-next)
- [Where AI helped](#where-ai-helped)

## Running the app

All you need is Docker.

```bash
git clone https://github.com/SRRayhan066/STR-Search.git
cd STR-Search
docker compose up --build
```

Then open http://localhost:3000. The API runs at http://localhost:8000, with docs at http://localhost:8000/docs.

The first build takes a few minutes. On first start, the database loads the sample data, including the signals Gemini already extracted, so you don't need an API key.

Stop it with `Ctrl+C`. To start over with fresh data, run `docker compose down -v`. If port 3000 or 8000 is already taken, free it and run the command again.

### Tests

```bash
docker compose run --rm backend python -m pytest
```

The tests don't change any data and never call Gemini.

### Gemini key (optional)

With a key, the app re-reads a client's calls and comments after new feedback and updates their signals. To turn it on, copy `.env.example` to `.env`, add your `GEMINI_API_KEY`, and run `docker compose up --build` again.

### Without Docker

You'll need Python 3.14, Node 22 and Postgres.

1. Load the data: `psql "<database url>" -f data/seed.sql`
2. In `backend/`, copy `.env.example` to `.env` and set `DATABASE_URL`. Then:
   ```bash
   python -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   python -m app.seed_signals
   uvicorn app.main:app --reload
   ```
3. In `frontend/`, copy `.env.example` to `.env.local`, then run `npm install && npm run dev`.

Run the tests with `python -m pytest` from `backend/`.

## How recommendations work

Each client gets their own list, in three steps.

**1. Filter.** I work out every deal's numbers with the client's own down payment and co-hosting fee, then drop any deal that breaks a hard rule: over budget (flexible clients get 10% extra), in an avoided market, too few bedrooms, or doesn't pencil on low revenue. The Excluded tab lists every rule each dropped deal broke.

**2. Score.** The deals that are left get a score out of 100:

- 70 points come from the client's main focus: mid cash-on-cash for cash-flow clients, year-1 tax savings against cash needed for tax clients, and the market's expected growth for appreciation clients. The best deal for that client gets the full 70.
- 30 points come from fit: 15 for a preferred market, plus 15 for their top setting or 7 for their second.
- Lifestyle clients are flipped (70 for fit, 30 for money), because the hard rule already makes sure the deal won't lose money.
- Feedback moves the score: a thumbs-down on the deal is −30 and a thumbs-up is +10. Reactions to other deals in the same market add or remove 5 each, up to 10.
- Signals from calls and comments (Part B): Gemini reads each client's call summaries and comments into a fixed list of features (ski access, waterfront, privacy, newer build, big renovation and so on). It tags each deal's highlights with the same list. Every match is +10 and every clash is −10, capped at 20 either way.

**3. Explain.** Each card shows the points behind its score and a few plain sentences. Signal lines quote the client's own words and say where they came from.

For example, C-08 said on a 2026-09-10 call that they want "a ski house within three hours". D-120 in the Poconos has ski access, so it moves from 7th to 4th. Its card shows it was 7th before the signals.

For clients who haven't picked a market, the Insights tab suggests up to three markets from the data. It ranks them by setting, how many deals pass for that client, and how many have the features they asked for.

### Why this approach

- **The money part is plain code.** The deal math and rules are simple Python, so every number can be checked by hand and is covered by tests.
- **A weighted score, not a trained model.** With 15 clients and 69 reactions there's too little data to learn from. Fixed weights are easy to read, and the business can tune them.
- **The LLM reads, the code decides.** Gemini only turns messy text into structured signals. The code checks that every quote really appears in the source and drops any that don't. The caps mean a comment can reorder good deals but can never outweigh the numbers or bring back a deal that broke a rule.
- **It fails safely.** Without a key, or if Gemini errors, the app uses the saved signals or falls back to the Part A ranking.
- **New features stay in human hands.** Anything that doesn't fit the list is saved as "other". It's shown to the rep but never scored, and a person decides whether it becomes a new feature.

## What I researched

**FastAPI.** I hadn't used FastAPI before, and it's a fixed requirement, so I learned it first. I kept the routes thin and put all the logic in plain Python functions, so the deal math and ranking can be tested without the web layer.

**The data.** Before building anything, I read every file to understand how the business works: how clients, deals, markets, feedback and calls connect. That turned up the mess the brief warned about:

- Deal cities don't always match a market's towns ("St. Augustine", "Mc Gaheysville", "Lake Harmony").
- Clients name states or nicknames instead of markets ("Florida", "Smokies", "Upstate NY").
- Some deals have no bedroom count.

I fix the names in one small hand-written table. A deal with no bedroom count is excluded with "needs analyst check" rather than guessed.

**The deal math.** I worked one deal through by hand: cash needed, the 30-year loan payment, cash flow and CoC. That showed me the same deal can pass for one client and fail for another, because the down payment and co-hosting fee change everything. So every number is worked out per client, never stored per deal.

**How I worked.** I could have asked an AI to build the whole thing in a day. Instead, I split the project into small tasks and subtasks ([plan.md](plan.md)) and finished them one at a time. That kept me in control of every decision, and each step was small enough to review and test.

**Keeping AI light.** I solved as much as I could with plain code. My first plan for Part B was to have an LLM pull out loose preferences like property types, locations and renovation appetite. That changed when I realised free-form answers are hard to score and easy to make up. Now the LLM's only job is reading text: Gemini fills a fixed JSON shape with a set list of features, every quote is checked against the source, and the code does all the scoring. I also ran into the free tier's rate limits, which is why the signals for the sample data are saved in the repo and the app runs without a key.

## Assumptions

**About the data**

- `budget` is the cash the client can bring, so it's compared with cash needed, not the purchase price. When it disagrees with `budget_range` (C-03 says "$300K-$400K" but has a budget of $500,000), I trust the number.
- "All" in a client's preferred markets means no preference, so no market gets fit points. Places that aren't in the data, like "Charlotte", are ignored rather than guessed.
- A city matches a market through its towns list, plus a small hand-made table for spelling differences. If a deal's market is unknown and the client has markets to avoid, the deal is excluded, because I can't prove it's safe.
- A deal with no bedroom count is excluded for an analyst to check, not treated as zero or as enough.
- If a client reacted to the same deal more than once, only the latest reaction counts.
- Expected growth only exists per market, so every deal in a market gets the same appreciation score. Year-1 tax savings are taken from the deal as given.

**About the business**

- A thumbs-down counts for more than a thumbs-up (−30 against +10). A pass usually means a dealbreaker, and the data agrees: 52 of the 69 reactions are thumbs-down.
- Renovation appetite, turnkey and wow factors aren't scored directly. They're shown on the profile, and when a client actually talks about them (a big renovation, move-in ready, views), they come through as signals.
- The rep makes the final call. The app ranks and explains, but anything uncertain (unknown market, missing bedrooms, "other" mentions, rep alerts) is shown rather than decided.

**Schema**

- I kept `seed.sql` exactly as it is, so the record IDs match. I added two tables, `client_signals` and `deal_features`, to store what Gemini extracted, so the app never needs to call Gemini just to show a page.

## Questions for STR Search

- How much should what a client says on a call count against their profile? I picked the weights myself and would rather tune them on deals your reps actually closed.
- When a client gives a thumbs-down, is it usually about the house or the whole market?
- Is the budget the cash a client has, or the most they'd pay for a house?
- How reliable are the low, mid and high revenue estimates?

## What I'd build next

- Turn the single page into a full application. Users would log in and post their own feedback and comments, and an admin side with its own login would let the team manage clients, deals and the scoring weights.
- Tune the weights on real results, like which recommended deals clients went on to buy, instead of my own guesses.
- Score renovation appetite, turnkey and wow factors directly, not only when a client mentions them.
- Let reps turn common "other" mentions into new features from the Insights tab.
- Re-read a client's signals in the background. Right now saving feedback waits for Gemini, and deleting feedback doesn't update the signals.

## Where AI helped

- **Claude Code** helped me write the code, one small task from [plan.md](plan.md) at a time. I reviewed every change before moving on.
- **Claude Design** produced the UI design in `frontend/design/`, which I then built with shadcn/ui.
- **Gemini** runs inside the app, but only to read call summaries and comments into signals. All the math, rules and ranking are plain code.

**Cost per client.** Gemini reads a client once at setup and again each time new feedback is saved. One read is about 700 tokens in and 300 out, which comes to about $0.001 at Gemini 3.5 Flash-Lite prices. A client with ten pieces of feedback costs about a cent. Tagging all 45 deals is a one-off of under a cent. I built it on the free tier, so it actually cost nothing.
