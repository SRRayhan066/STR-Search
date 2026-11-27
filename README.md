# STR Search

## Run the app

Requires Docker with Compose v2.

```bash
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:8000 (docs at http://localhost:8000/docs)

The database is seeded from `data/` the first time it starts, including the saved Gemini signals, so no API key is needed.

To enable live Gemini extraction, copy `.env.example` to `.env` and set `GEMINI_API_KEY` before starting. The key is passed to the backend at runtime and is never copied into an image.

To reset the database to the seed data:

```bash
docker compose down -v
```

## Run the tests

```bash
docker compose run --rm backend python -m pytest
```

The API tests run against the Compose database inside a transaction that is rolled back, so they leave the data unchanged.
