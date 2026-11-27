# STR Search

## Contents

- [Running the app](#running-the-app)
  - [Tests](#tests)
  - [Gemini key (optional)](#gemini-key-optional)
  - [Without Docker](#without-docker)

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
