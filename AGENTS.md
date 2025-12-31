# Repository Guidelines

## Project Structure & Module Organization
- `app/` hosts App Router routes grouped by locale segments (for example `[locale]/dashboard`) plus API handlers under `app/api`. Keep layouts, pages, and route groups close to their features.
- `components/` stores reusable UI primitives (`components/ui`) and higher-order composites (`components/animate-ui`). Prefer colocating feature-only components near their route folder to avoid bloating this directory.
- `lib/`, `hooks/`, and `definitions/` hold typed helpers, shared hooks, and domain models. `lib/prisma.ts` exposes the Prisma singleton, while `lib/env.ts` centralizes runtime configuration.
- `prisma/` contains the schema and seeds; run seeds before manual QA. Static assets belong in `public/`, and locale copy lives in `translations/` with routing helpers in `i18n/`.
- Long-running logic and background work live in `actions/` and `jobs/`; keep them React-free and favor server actions for data mutations.

## Build, Test, and Development Commands
- `bun install` – install dependencies (Bun is preferred; npm/pnpm are fallback).
- `bun dev` – run the Next.js dev server on http://localhost:3000.
- `bun run build` – produce the production bundle for both client and server.
- `bun start` – serve the latest build for staging or smoke tests.
- `bun lint` – execute ESLint using `eslint.config.mjs`.
- `bun run seed` – populate the database via `prisma/seed.ts` (requires `DATABASE_URL`).
- `bunx prisma migrate dev` – create/apply migrations against the local MariaDB/MySQL instance.

## Coding Style & Naming Conventions
- Use TypeScript with 2-space indentation, double quotes, and omit semicolons to match existing files. Keep modules under 400 lines and prefer named exports.
- React components, server actions, and shared types use PascalCase filenames (`PartnerTable.tsx`), while hooks/utilities stay camelCase (`useUpload.ts`, `formatDate.ts`).
- Use the shared `cn` helper for class merging, colocate styles via Tailwind classes, and update every locale file under `translations/` when adding user-facing copy.

## Testing Guidelines
- No formal suite is committed yet; add targeted tests using Bun’s built-in runner (`bun test path/to/file.test.ts`) or a lightweight harness that fits the feature. Store tests beside the code they cover with a `.test.ts` or `.spec.tsx` suffix.
- Exercise key flows in `bun dev` with seeded data before review. Verify new Prisma migrations and seeds locally and capture regression steps in the PR description.

## Commit & Pull Request Guidelines
- Follow Conventional Commits as seen in history (`feat:`, `chore:`, `fix:`). Keep summaries under ~72 characters and scope them clearly (`feat: partners add filters`).
- PRs must describe the problem, outline the solution, link issues, and note schema or env changes. Include screenshots or clips for UI work and state how you validated (dev server, lint, migrations, seeds).
- Ensure lint passes, translations exist for every locale, and database changes include migrations plus updated seeds before requesting review.

## Security & Configuration Tips
- Manage secrets via `.env.local` and ensure every new variable is mirrored in `lib/env.ts` (`@t3-oss/env-nextjs` enforces parity). Never commit credentials or fallback secrets.
- Keep server-only modules (`prisma`, `actions`, AWS SDK) out of client components; isolate them with `"use server"` files. Cache expensive lookups with `lib/memcache.ts` and scrub partner data before logging or exporting.
