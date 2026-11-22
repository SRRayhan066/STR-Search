# Junior AI Engineer Assessment --- Task Roadmap

Work through these phases in order and check off each task as you
complete it.

## Phase 0 --- Technology Preparation

### Task 1: Quick overview of FastAPI

-   [ ] Understand what FastAPI is and compare it at a high level with
    Express.js/NestJS.
-   [ ] Create a basic FastAPI project.
-   [ ] Learn routing and HTTP methods.
-   [ ] Understand path parameters, query parameters, request bodies,
    and response models.
-   [ ] Learn Pydantic validation.
-   [ ] Understand routers and basic project organization.
-   [ ] Learn how FastAPI connects to PostgreSQL.

### Task 2: Quick overview of Supabase

-   [ ] Understand Supabase and its relationship with PostgreSQL.
-   [ ] Create a Supabase project.
-   [ ] Learn tables, rows, columns, and relationships.
-   [ ] Explore the SQL Editor and basic SQL CRUD operations.
-   [ ] Learn how FastAPI connects to Supabase PostgreSQL.
-   [ ] Learn how to run the provided `seed.sql`.
-   [ ] Skip Supabase Auth; authentication is out of scope.

## Phase 1 --- Understanding the Data

### Task 3: Inspect the provided files

-   [x] Read `deals.json`, `clients.json`, `markets.json`,
    `feedback.json`, and `call_summaries.json`.
-   [x] Inspect `seed.sql`.
-   [x] Read the provided README.

### Task 4: Understand the data relationships

-   [x] Identify how clients, deals, and markets relate.
-   [x] Identify how feedback connects a client to a deal.
-   [x] Identify how call summaries connect to clients.
-   [x] Note missing, inconsistent, or messy data.
-   [x] Preserve the original record IDs.

### Task 5: Understand the financial calculations

-   [x] Understand cash needed.
-   [x] Understand yearly debt service for a 30-year fixed loan.
-   [x] Understand low, mid, and high cash flow.
-   [x] Understand low, mid, and high cash-on-cash return (CoC).
-   [x] Work through at least one example by hand.

## Phase 2 --- Backend Development

### Task 6: Initialize the backend

-   [x] Create a FastAPI project and Python virtual environment.
-   [x] Install dependencies.
-   [x] Configure environment variables.
-   [x] Set up the database connection.

### Task 7: Set up the database

-   [x] Create/configure the PostgreSQL database in Supabase.
-   [x] Run the provided `seed.sql`.
-   [x] Verify inserted records and table relationships.
-   [x] Preserve original record IDs.

### Task 8: Implement financial calculations

-   [x] Calculate cash needed for each client-deal combination.
-   [x] Calculate yearly debt service.
-   [x] Calculate low, mid, and high cash flow.
-   [x] Calculate low, mid, and high CoC.
-   [x] Keep calculation functions separate from API route handlers.
-   [x] Add tests for calculations.

### Task 9: Implement hard-rule filtering

-   [x] Exclude deals where cash needed exceeds the client's budget.
-   [x] Allow flexible-budget clients up to 10% over budget.
-   [x] Exclude deals in avoided markets.
-   [x] Exclude deals with fewer bedrooms than the client's minimum.
-   [x] For non-lifestyle clients, exclude deals with low-revenue CoC
    below 3%.
-   [x] For lifestyle-focused clients, require low-revenue cash flow to
    be zero or higher.
-   [x] Record the specific reason each deal was excluded.

### Task 10: Implement the ranking algorithm

-   [x] Rank deals that pass all hard rules.
-   [x] Reflect the client's main focus: cash flow, tax savings,
    appreciation, or lifestyle.
-   [x] Consider relevant client preferences.
-   [x] Keep ranking logic understandable and testable.
-   [ ] Document ranking assumptions.

### Task 11: Generate recommendation explanations

-   [ ] Give each recommended deal a short, human-readable explanation.
-   [ ] Explain which client preferences or financial factors influenced
    its ranking.
-   [ ] Avoid unsupported claims.

### Task 12: Implement API endpoints

-   [ ] `GET /clients` --- list clients with a short summary each.
-   [ ] `GET /clients/{id}` --- return a client's profile and feedback
    history.
-   [ ] `GET /clients/{id}/recommendations` --- return ranked deals,
    client-specific numbers and explanations, plus excluded deals and
    the rule each one broke.
-   [ ] `POST /feedback` --- record a thumbs-up or thumbs-down with an
    optional comment.
-   [ ] Add other endpoints if your design needs them.

### Task 13: Make feedback affect recommendations

-   [ ] Save new feedback in the database.
-   [ ] Consider relevant feedback when generating the next
    recommendations.
-   [ ] Verify that new feedback can change the next recommendation set.

### Task 14: Write backend tests

-   [ ] Test financial calculations.
-   [ ] Test hard-rule filtering and exclusion reasons.
-   [ ] Test ranking logic.
-   [ ] Test feedback submission.
-   [ ] Test that new feedback affects subsequent recommendations.

## Phase 3 --- Frontend Development

### Task 15: Initialize the Next.js project

-   [ ] Set up Next.js with TypeScript.
-   [ ] Configure Tailwind CSS and shadcn/ui.
-   [ ] Set up the frontend-to-backend API connection.

### Task 16: Build the client listing page

-   [ ] Fetch and display clients.
-   [ ] Show a useful summary for each client.
-   [ ] Provide a way to open a client's details.

### Task 17: Build the client details and recommendations page

-   [ ] Display the client's profile and preferences.
-   [ ] Display ranked deals.
-   [ ] Show client-specific cash needed.
-   [ ] Show low, mid, and high CoC.
-   [ ] Show the explanation for each recommendation.

### Task 18: Display excluded deals

-   [ ] Show deals that did not pass the filters.
-   [ ] Explain the exact rule each excluded deal broke.

### Task 19: Implement the feedback interface

-   [ ] Add thumbs-up and thumbs-down controls.
-   [ ] Add an optional comment field.
-   [ ] Submit feedback to the backend.
-   [ ] Refresh recommendations after feedback is submitted.

## Phase 4 --- AI Features and Improved Recommendations (Part B)

Part B is open-ended. An LLM is not mandatory: rules, an LLM, a
combination, or another reasonable approach are acceptable. Choose a
focused feature you can explain clearly.

### Task 20: Analyze call summaries

-   [ ] Review call summaries for useful client preferences.
-   [ ] Extract preferences such as property types, locations, budget
    flexibility, renovation appetite, and lifestyle requirements.
-   [ ] Decide how extracted preferences will be represented and used.

### Task 21: Analyze historical feedback

-   [ ] Review thumbs-up and thumbs-down reactions.
-   [ ] Examine comments for recurring likes and dislikes.
-   [ ] Identify useful preferences not captured by structured client
    fields.

### Task 22: Improve recommendation ranking

-   [ ] Combine structured preferences with useful information from
    calls and feedback.
-   [ ] Keep mandatory financial calculations and hard-rule checks
    deterministic.
-   [ ] Explain how additional signals influence ranking.
-   [ ] Test the improved ranking with representative examples.

### Task 23: Build a market suggestion feature

-   [ ] Identify clients who are unsure where they want to buy.
-   [ ] Use market settings and other provided market information to
    suggest suitable markets.
-   [ ] Explain why each suggested market may fit the client's
    preferences.

### Task 24: Generate meaningful explanations

-   [ ] Explain recommendations using evidence from structured data,
    feedback, and call summaries.
-   [ ] Distinguish facts from inferred preferences.
-   [ ] Check AI-generated output for unsupported claims.
-   [ ] Document the approach and its limitations.

## Phase 5 --- Finalization and Submission

### Task 25: Review the complete application

-   [ ] Test the complete user journey.
-   [ ] Verify calculations against hand-worked examples.
-   [ ] Check API error handling and edge cases.
-   [ ] Verify excluded deals have clear reasons.
-   [ ] Verify feedback affects subsequent recommendations.

### Task 26: Dockerize the application

-   [ ] Add Docker configuration for frontend and backend.
-   [ ] Add Docker Compose configuration.
-   [ ] Configure environment variables safely.
-   [ ] Verify the app starts with `docker compose up`.
-   [ ] Document the test command.

### Task 27: Prepare the README

-   [ ] Explain how to run the application.
-   [ ] Explain how recommendations work and why you chose that
    approach.
-   [ ] Describe what you researched, where, and what changed your
    thinking.
-   [ ] Document assumptions about the data and business.
-   [ ] List questions for STR Search before building version two.
-   [ ] Describe what you would build next with more time.
-   [ ] Explain where AI tools helped.
-   [ ] If the application uses an LLM, provide a rough cost per client.

### Task 28: Prepare the demonstration video

-   [ ] Record an approximately 10-minute video.
-   [ ] Spend roughly the first five minutes demonstrating the
    application.
-   [ ] Spend roughly the next five minutes explaining architecture,
    decisions, and challenges.
-   [ ] Include an example of an AI tool making a mistake and explain
    how you caught it.

### Task 29: Final submission

-   [ ] Publish a public Git repository containing frontend, backend,
    and tests.
-   [ ] Include the README and demonstration video link.
-   [ ] Ensure the app starts with one documented command (Docker
    Compose preferred).
-   [ ] Ensure tests run with one documented command.
-   [ ] Check that every submitted link opens without requesting access.
-   [ ] Reply to the assessment email with the submission links.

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
