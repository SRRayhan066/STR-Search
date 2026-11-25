# Monorepo overview

- `frontend/` — Next.js app (App Router, TypeScript, shadcn/ui, Tailwind). Its rules live in `frontend/CLAUDE.md`.
- `backend/` — FastAPI (Python) service. Its rules live in `backend/CLAUDE.md` (if present).

## Working across the repo

- Run frontend commands from `frontend/`, backend commands from `backend/`. Never install JS packages at the repo root or Python packages into the frontend.
- Frontend rules (React, shadcn, Tailwind, Next.js caching) apply ONLY to files under `frontend/`. Do not apply them to `backend/`.
- When a change touches both sides (e.g. a new API endpoint + the page that calls it), update the FastAPI route/schema first, then the frontend types and calls, and keep request/response shapes in sync.
- Frontend reads the backend URL from an env var (e.g. `NEXT_PUBLIC_API_URL`); never hard-code it.
