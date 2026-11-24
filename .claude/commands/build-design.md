Build the design at $ARGUMENTS in the Next.js frontend.

Scope: work only inside `frontend/`. Follow `frontend/CLAUDE.md`. Do not touch `backend/`.

1. Look at the design closely. List the sections, the shadcn components each one needs, and any colours or spacing that differ from the current theme.
2. From `frontend/`, install any missing shadcn components through the shadcn MCP/CLI.
3. Update theme tokens in `frontend/app/globals.css` if the design's palette differs.
4. Build it as RSC-first, typed, responsive (mobile → desktop) components under `frontend/app/` and `frontend/components/`.
5. If the design needs data, use placeholder data typed like the expected API response, and list which FastAPI endpoints are needed (method, path, response shape). Don't create them.
6. From `frontend/`, run `npm run lint` and `npx tsc --noEmit` and fix every error. Then report anything in the design you couldn't match.
