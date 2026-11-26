# Junior AI Engineer Assessment --- Task Roadmap

Work through these phases in order and check off each task as you
complete it.

## Phase 0 --- Technology Preparation

### Task 1: Quick overview of FastAPI

- [ ] Understand what FastAPI is and compare it at a high level with
      Express.js/NestJS.
- [ ] Create a basic FastAPI project.
- [ ] Learn routing and HTTP methods.
- [ ] Understand path parameters, query parameters, request bodies,
      and response models.
- [ ] Learn Pydantic validation.
- [ ] Understand routers and basic project organization.
- [ ] Learn how FastAPI connects to PostgreSQL.

### Task 2: Quick overview of Supabase

- [ ] Understand Supabase and its relationship with PostgreSQL.
- [ ] Create a Supabase project.
- [ ] Learn tables, rows, columns, and relationships.
- [ ] Explore the SQL Editor and basic SQL CRUD operations.
- [ ] Learn how FastAPI connects to Supabase PostgreSQL.
- [ ] Learn how to run the provided `seed.sql`.
- [ ] Skip Supabase Auth; authentication is out of scope.

## Phase 1 --- Understanding the Data

### Task 3: Inspect the provided files

- [x] Read `deals.json`, `clients.json`, `markets.json`,
      `feedback.json`, and `call_summaries.json`.
- [x] Inspect `seed.sql`.
- [x] Read the provided README.

### Task 4: Understand the data relationships

- [x] Identify how clients, deals, and markets relate.
- [x] Identify how feedback connects a client to a deal.
- [x] Identify how call summaries connect to clients.
- [x] Note missing, inconsistent, or messy data.
- [x] Preserve the original record IDs.

### Task 5: Understand the financial calculations

- [x] Understand cash needed.
- [x] Understand yearly debt service for a 30-year fixed loan.
- [x] Understand low, mid, and high cash flow.
- [x] Understand low, mid, and high cash-on-cash return (CoC).
- [x] Work through at least one example by hand.

## Phase 2 --- Backend Development

### Task 6: Initialize the backend

- [x] Create a FastAPI project and Python virtual environment.
- [x] Install dependencies.
- [x] Configure environment variables.
- [x] Set up the database connection.

### Task 7: Set up the database

- [x] Create/configure the PostgreSQL database in Supabase.
- [x] Run the provided `seed.sql`.
- [x] Verify inserted records and table relationships.
- [x] Preserve original record IDs.

### Task 8: Implement financial calculations

- [x] Calculate cash needed for each client-deal combination.
- [x] Calculate yearly debt service.
- [x] Calculate low, mid, and high cash flow.
- [x] Calculate low, mid, and high CoC.
- [x] Keep calculation functions separate from API route handlers.
- [x] Add tests for calculations.

### Task 9: Implement hard-rule filtering

- [x] Exclude deals where cash needed exceeds the client's budget.
- [x] Allow flexible-budget clients up to 10% over budget.
- [x] Exclude deals in avoided markets.
- [x] Exclude deals with fewer bedrooms than the client's minimum.
- [x] For non-lifestyle clients, exclude deals with low-revenue CoC
      below 3%.
- [x] For lifestyle-focused clients, require low-revenue cash flow to
      be zero or higher.
- [x] Record the specific reason each deal was excluded.

### Task 10: Implement the ranking algorithm

- [x] Rank deals that pass all hard rules.
- [x] Reflect the client's main focus: cash flow, tax savings,
      appreciation, or lifestyle.
- [x] Consider relevant client preferences.
- [x] Keep ranking logic understandable and testable.
- [ ] Document ranking assumptions.

### Task 11: Generate recommendation explanations

- [x] Give each recommended deal a short, human-readable explanation.
- [x] Explain which client preferences or financial factors influenced
      its ranking.
- [x] Avoid unsupported claims.

### Task 12: Implement API endpoints

- [x] `GET /clients` --- list clients with a short summary each.
- [x] `GET /clients/{id}` --- return a client's profile and feedback
      history.
- [x] `GET /clients/{id}/recommendations` --- return ranked deals,
      client-specific numbers and explanations, plus excluded deals and
      the rule each one broke.
- [x] `POST /feedback` --- record a thumbs-up or thumbs-down with an
      optional comment.
- [x] Add Pydantic response models for every endpoint
      (`app/schemas.py`).
- [ ] Add other endpoints if your design needs them.

### Task 13: Make feedback affect recommendations

- [x] Save new feedback in the database.
- [x] Consider relevant feedback when generating the next
      recommendations.
- [x] Verify that new feedback can change the next recommendation set.

### Task 14: Write backend tests

- [x] Test financial calculations.
- [x] Test hard-rule filtering and exclusion reasons.
- [x] Test ranking logic.
- [x] Test feedback submission.
- [x] Test that new feedback affects subsequent recommendations.

## Phase 3 --- Frontend Development

The UI follows the completed design in `frontend/design/` (Deal Desk):
a single screen with a header, a client sidebar, and a main area showing
the selected client. Build the whole UI with dummy data first (Tasks
16--22), then connect the real APIs (Task 23).

### Task 15: Initialize the Next.js project

- [x] Set up Next.js with TypeScript.
- [x] Configure Tailwind CSS and shadcn/ui.

### Task 16: Define types and dummy data

- [x] Add TypeScript types in `lib/api/types.ts` that match the
      FastAPI response models (clients, client details, recommendations,
      excluded deals, feedback).
- [x] Add dummy data in `lib/mock/` that uses those types, so swapping
      to the real API later needs no component changes.
- [x] Cover edge cases in the dummy data: a client with no ranked
      deals, no excluded deals, no feedback, and an "unsure where to buy"
      client.

### Task 17: Build the layout

- [x] Replace the default metadata and page with the app shell.
- [x] Add the sticky header (STR Search / Deal Desk, rep indicator).
- [x] Add the two-column layout: sidebar and main area, wrapping on
      small screens.
- [x] Set up routes: `/clients/[id]` shows a client; `/` redirects to
      the first client or shows an empty state.
- [x] Keep the sidebar in the layout so it persists between clients.

### Task 18: Build the sidebar

- [x] Show the client list with a count.
- [x] Show a summary card per client: name, ID, focus, budget, markets, and ranked/excluded counts.
- [x] Add search by name, ID, or market.
- [x] Add the filter chips.
- [x] Highlight the selected client and link each card to its page.
- [x] Show a "No clients match" state.

### Task 19: Build the client profile card

- [x] Show the name, ID, focus badge, and "Unsure where to buy" badge.
- [x] Show the headline stats (ranked deals, excluded, reactions).
- [x] Show the details grid (budget, min. bedrooms, renovation
      appetite, etc.).
- [x] Show the preference chips (preferred markets, avoided markets,
      wow factors) with a "None given" state.
- [x] Show the onboarding notes.

### Task 20: Build the tabs and the Recommended tab

- [x] Add tabs: Recommended, Excluded, Feedback, and Insights (Insights
      is a placeholder until Phase 4) with counts.
- [x] Show ranked deal cards: rank, title, ID, badges, and fit score.
- [x] Show client-specific cash needed against the budget.
- [x] Show low, mid, and high CoC with cash flow.
- [x] Show the explanation and ranking factor chips.
- [x] Add the expandable detail: cash needed breakdown, yearly cash
      flow table, and analyst notes.
- [x] Add "Show more" and the "No deals pass every hard rule" state.

### Task 21: Build the Excluded and Feedback tabs

- [x] Show the per-rule summary of excluded deals.
- [x] Show each excluded deal with the exact rule(s) it broke.
- [x] Show the "Every deal passes" state.
- [x] Show the feedback history: reaction, deal, comment, and date.
- [x] Show the "No feedback yet" state.

### Task 22: Build the feedback controls (UI only)

- [x] Add thumbs-up and thumbs-down controls on each deal card.
- [x] Add the optional comment field with Cancel and Save.
- [x] Show a toast after saving.
- [x] Handle it with local state for now.

### Task 23: Integrate the backend APIs

- [x] Add the API client in `lib/api/` using `NEXT_PUBLIC_API_URL`.
- [x] Replace dummy data with `GET /clients`, `GET /clients/{id}`, and
      `GET /clients/{id}/recommendations`.
- [x] Add loading skeletons (Suspense) and error states.
- [x] Submit feedback with `POST /feedback`.
- [x] Refresh recommendations after feedback is submitted.
- [x] Run `npm run lint` and `npx tsc --noEmit` and fix all errors.
- [ ] Test the full flow by hand against the running backend.

### Task 24: Toggle reactions and delete feedback

Each deal has one current reaction per client. Pressing the active
thumb again clears it; pressing the other thumb replaces it.

- [x] Backend: make `POST /feedback` replace the client's earlier
      reaction to the same deal, and add
      `DELETE /clients/{id}/deals/{deal_id}/feedback` (clear a reaction)
      and `DELETE /feedback/{id}` (delete one entry), with API tests.
- [x] Frontend: add the delete calls to `lib/api/client.ts` and Server
      Actions that refresh the recommendations.
- [x] Frontend: show the current reaction on each card's thumbs; pressing
      it again clears it, pressing the other one replaces it.
- [x] Frontend: add a delete (×) button with a confirm dialog to each
      Feedback row.
- [x] Run `npm run lint` and `npx tsc --noEmit`, and test the flow
      against the running backend.

## Phase 4 --- AI Features and Improved Recommendations (Part B)

Approach: Gemini (Google AI Studio, free tier) reads call summaries
and feedback comments into structured signals; Python code scores
them. Deal math and hard rules stay exactly as in Part A.

### Task 25: Set up Gemini

- [x] Get a free API key from Google AI Studio.
- [x] Add `GEMINI_API_KEY` and `GEMINI_MODEL` to `backend/.env` and
      `.env.example`.
- [x] Install the Google Gen AI SDK.
- [x] Keep every Gemini call in one module, so the provider can be
      swapped later.
- [x] If Gemini fails or there is no key, fall back to the Part A
      ranking.

### Task 26: Define the signal shape

- [x] Choose a fixed list of features the business cares about (e.g.
      ski access, waterfront, privacy, newer build, renovation size,
      family vs. party, views, things to do nearby).
- [x] Add an "other" feature for anything that fits no box; it is
      shown to the rep but does not change the score.
- [x] Add a Pydantic model for a client signal: feature, liked or
      disliked, quote, source (call date or deal id), and stated or
      inferred.
- [x] Add a Pydantic model for rep alerts (deadlines, budget notes).
- [x] Add a Pydantic model for a deal's features.

### Task 27: Extract signals with Gemini

- [ ] Write the prompt that turns a client's calls and comments into
      signals and alerts, built from the feature list.
- [ ] Tag each deal's highlights and analyst notes with features.
- [ ] Check that every quote appears in its source text; drop any
      that don't.
- [ ] Save signals and deal features in the database.
- [ ] Re-extract a client's signals when new feedback is posted.
- [ ] Save the extracted signals for the seed data, so the app shows
      Part B without an API key.

### Task 28: Use signals in ranking

- [ ] Add a capped score nudge for deals that match or clash with a
      client's signals.
- [ ] Add signal factor chips and explanations that cite the source.
- [ ] Return each deal's Part A rank alongside its new rank.
- [ ] Test with saved signals (no live Gemini calls in tests), e.g.
      C-08's ski deal moves up.

### Task 29: Where to buy and the Insights tab

- [ ] Suggest the top markets for unsure clients, using setting,
      typical traveler, signals, and how many deals pass for them.
- [ ] Explain each suggested market; only suggest markets from the
      data.
- [ ] Update the frontend types for the new response fields.
- [ ] Build the Insights tab: where to buy, signals with their source
      (stated vs. inferred), "other" mentions, rep alerts, and call
      summaries.
- [ ] Show each deal's rank change from Part A on its card.
- [ ] Note the approach and its limits for the README, including how
      new features are added (a person approves them from "other").

## Phase 5 --- Finalization and Submission

### Task 30: Review the complete application

- [ ] Test the complete user journey.
- [ ] Verify calculations against hand-worked examples.
- [ ] Check API error handling and edge cases.
- [ ] Verify excluded deals have clear reasons.
- [ ] Verify feedback affects subsequent recommendations.

### Task 31: Dockerize the application

- [ ] Add Docker configuration for frontend and backend.
- [ ] Add Docker Compose configuration.
- [ ] Configure environment variables safely.
- [ ] Verify the app starts with `docker compose up`.
- [ ] Document the test command.

### Task 32: Prepare the README

- [ ] Explain how to run the application.
- [ ] Explain how recommendations work and why you chose that
      approach.
- [ ] Describe what you researched, where, and what changed your
      thinking.
- [ ] Document assumptions about the data and business.
- [ ] List questions for STR Search before building version two.
- [ ] Describe what you would build next with more time.
- [ ] Explain where AI tools helped.
- [ ] If the application uses an LLM, provide a rough cost per client.

### Task 33: Prepare the demonstration video

- [ ] Record an approximately 10-minute video.
- [ ] Spend roughly the first five minutes demonstrating the
      application.
- [ ] Spend roughly the next five minutes explaining architecture,
      decisions, and challenges.
- [ ] Include an example of an AI tool making a mistake and explain
      how you caught it.

### Task 34: Final submission

- [ ] Publish a public Git repository containing frontend, backend,
      and tests.
- [ ] Include the README and demonstration video link.
- [ ] Ensure the app starts with one documented command (Docker
      Compose preferred).
- [ ] Ensure tests run with one documented command.
- [ ] Check that every submitted link opens without requesting access.
- [ ] Reply to the assessment email with the submission links.

## Suggested Implementation Priorities

1.  Complete Phase 0 quickly; learn only what you need to start
    building.
2.  Understand the supplied data and financial formulas before
    implementation.
3.  Finish the required Part A backend and frontend before investing
    heavily in Part B.
4.  Keep financial calculations and hard-rule filtering deterministic.
5.  Choose one useful Part B enhancement and implement it well rather
    than building many incomplete features.
6.  Record assumptions and decisions as you work; they will help with
    the README and follow-up discussion.
