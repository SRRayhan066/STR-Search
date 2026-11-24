<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Frontend rules (applies to `frontend/` only)

All paths below are relative to `frontend/`. Run every command from inside `frontend/`.

## Stack (fixed)

- Next.js App Router, React Server Components by default; add "use client" only when a component needs state, effects or browser APIs
- TypeScript strict, no `any`
- shadcn/ui for every UI primitive. Install missing ones with `npx shadcn@latest add <name>`; never hand-write a Button/Dialog/etc.
- Tailwind with theme tokens only (bg-background, text-muted-foreground…), no hard-coded hex colours
- lucide-react icons
- React Compiler is on: don't add useMemo/useCallback/React.memo by hand; keep components pure

## Caching (Cache Components enabled)

- Use "use cache" + cacheLife/cacheTag for caching; never `export const dynamic`, `revalidate`, or `fetchCache`
- Wrap components that read cookies/headers/searchParams or uncached data in <Suspense> with a skeleton fallback

## Talking to the backend

- The FastAPI backend lives in `../backend`. Call it via `process.env.NEXT_PUBLIC_API_URL` (or a server-only `API_URL` in server components); never hard-code URLs
- Keep API calls in `lib/api/`, with TypeScript types that match the FastAPI response models
- Don't edit backend code while doing a frontend task unless asked; if an endpoint is missing, say so

## Design handoff

- Designs go in `designs/` (png, jpg, pdf, or a Figma link in a .md file)
- Pages → `app/<route>/page.tsx`, sections → `components/<feature>/`
- After building: run `npm run lint` and `npx tsc --noEmit` and fix every error
