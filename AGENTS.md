# Repository Guidelines

## Documentation (`docs/`)

Long-form reference material lives under `docs/`. Read the relevant doc before large changes in that area:

| Document | Purpose |
|----------|---------|
| [`docs/INITIAL REQUIREMENTS.md`](docs/INITIAL%20REQUIREMENTS.md) | Product scope, modules (partners, MoU, mobility, CMS), roles (including public viewer), and open questions (Indonesian). |
| [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md) | Dependency and app security findings; use when upgrading Next.js, AWS SDK, or auditing supply chain. |
| [`docs/SECURITY_FIXES_GUIDE.md`](docs/SECURITY_FIXES_GUIDE.md) | Concrete remediation patterns tied to the audit (error handling, logging, unsafe patterns). |
| [`docs/ANNOTATION_SYSTEM_SUMMARY.md`](docs/ANNOTATION_SYSTEM_SUMMARY.md) | PDF annotation feature: schema, UI, tests (`components/pdf-viewer/annotation-layer.test.ts`), and validation behavior. |
| [`docs/REFACTORING_NOTES.md`](docs/REFACTORING_NOTES.md) | Partnership submission form split: UI vs hooks, modular files under `hooks/`, and import conventions. |

Shorter feature plans or spikes may still live at the repo root (for example `PLAN.md` for PDF annotations). Prefer updating `docs/` when adding durable process or security notes so agents and humans have one place to look.

Cached UI/library notes remain under `knowledge/` (e.g. `knowledge/shadcn`).

## Project Structure & Module Organization

- `app/` hosts App Router routes grouped by locale segments (for example `[locale]/dashboard`) plus API handlers under `app/api`. Keep layouts, pages, and route groups close to their features.
- `components/` stores reusable UI primitives (`components/ui`) and higher-order composites (`components/animate-ui`). Prefer colocating feature-only components near their route folder to avoid bloating this directory.
- `lib/`, `hooks/`, and `definitions/` hold typed helpers, shared hooks, and domain models. `lib/prisma.ts` exposes the Prisma singleton, while `lib/env.ts` centralizes runtime configuration.
- `prisma/` contains the schema and seeds; run seeds before manual QA. Static assets belong in `public/`, and locale copy lives in `translations/` with routing helpers in `i18n/`.
- Long-running logic and background work live in `actions/` and `jobs/`; keep them React-free and favor server actions for data mutations.
- `container/` holds the multi-stage `Containerfile` used by CI to build `release` and `migrate` images.
- `docs/` holds the documents listed above; keep them in sync when behavior or security posture changes materially.

## Build, Test, and Development Commands

- `bun install` – install dependencies (Bun is preferred; npm/pnpm are fallback).
- `bun dev` – run the Next.js dev server on http://localhost:3000.
- `bun run build` – produce the production bundle for both client and server.
- `bun start` – serve the latest build for staging or smoke tests.
- `bun lint` – execute ESLint using `eslint.config.mjs`.
- `bun run type-check` – run TypeScript (`tsconfig.build.json` via `next.config`; excludes generator/seed paths).
- `bun run test` – run Bun tests with `./test-setup.ts` preloaded (`bun test --preload ./test-setup.ts`).
- `bun run seed` – populate the database via `prisma/seed.ts` (requires `DATABASE_URL`).
- `bunx prisma migrate dev` – create/apply migrations against the local MariaDB/MySQL instance.

## CI and deployment

- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and pushes images to GitHub Container Registry (`ghcr.io`): `release` (app) and `migrate` (Prisma migrations), using [`container/Containerfile`](container/Containerfile).
- Production-oriented builds may set `BUILD_TARGET=standalone` for Next standalone output (see `next.config.ts`).

## Coding Style & Naming Conventions

- Use TypeScript with 2-space indentation, double quotes, and omit semicolons to match existing files. Keep modules under 400 lines and prefer named exports.
- React components, server actions, and shared types use PascalCase filenames (`PartnerTable.tsx`), while hooks/utilities stay camelCase (`useUpload.ts`, `formatDate.ts`).
- Use the shared `cn` helper for class merging, colocate styles via Tailwind classes, and update every locale file under `translations/` when adding user-facing copy.
- **Always run `bun run lint` after making code changes** to catch and fix ESLint errors/warnings before committing.
- **Always run `bun run type-check` after making code changes** to catch and fix TypeScript errors before committing.

## Testing Guidelines

- Run `bun run test` for automated checks; colocate new tests beside the code with a `.test.ts` or `.spec.tsx` suffix.
- Example: annotation bounds and overlap logic — `components/pdf-viewer/annotation-layer.test.ts` (see `docs/ANNOTATION_SYSTEM_SUMMARY.md`).
- Exercise key flows in `bun dev` with seeded data before review. Verify new Prisma migrations and seeds locally and capture regression steps in the PR description.
- **Run `bun run lint && bun run type-check` before committing** to ensure code quality and type safety.

## Commit & Pull Request Guidelines

- Follow Conventional Commits as seen in history (`feat:`, `chore:`, `fix:`). Keep summaries under ~72 characters and scope them clearly (`feat: partners add filters`).
- PRs must describe the problem, outline the solution, link issues, and note schema or env changes. Include screenshots or clips for UI work and state how you validated (dev server, lint, type-check, tests, migrations, seeds).
- **Ensure lint and type-check pass** (`bun run lint && bun run type-check` shows no errors), translations exist for every locale, and database changes include migrations plus updated seeds before requesting review.
- If a change touches security-sensitive code paths, cross-check `docs/SECURITY_FIXES_GUIDE.md` and avoid reintroducing patterns called out in `docs/SECURITY_AUDIT.md`.

## Security & Configuration Tips

- Manage secrets via `.env.local` and ensure every new variable is mirrored in `lib/env.ts` (`@t3-oss/env-nextjs` enforces parity). Never commit credentials or fallback secrets.
- Keep server-only modules (`prisma`, `actions`, AWS SDK) out of client components; isolate them with `"use server"` files. Cache expensive lookups with `lib/memcache.ts` and scrub partner data before logging or exporting.
- Use `docs/SECURITY_AUDIT.md` and `docs/SECURITY_FIXES_GUIDE.md` for vulnerability context and fix patterns when bumping dependencies or refactoring error handling.

## Operational Notes From Recent Work

- **Activity logging:** Log significant create, update, delete, cleanup, and auth events through `lib/logs/write.ts` using `createActivityLog()` and `extractClientIp()`. Prefer `Success`, `Warning`, or `Error` severities instead of silent failures, and keep log writes server-side.
- **Caching:** Use `lib/memcache.ts` (`getOrSetCache`, `deleteCache`) for expensive DB-backed reads with a short TTL instead of ad hoc in-memory caches. Public lists, dashboard metrics, and reports should prefer cached queries when freshness allows.
- **Partner metrics:** The dashboard home "Total Partners" card should count actual partner rows, not only partnership-linked subsets. If you change summary logic, keep the comparison baseline aligned with the same entity (`partner.createdAt` for partner counts).
- **Partnership edit flow:** The shared edit path lives under `app/[locale]/dashboard/components/partnerships/edit/` with route wrappers in `app/[locale]/dashboard/@admin/partnerships/[slug]/edit/` and `app/[locale]/dashboard/@requestor/partnerships/[slug]/edit/`. Keep admin/requestor access rules in sync when extending partnership CRUD.
- **E2E auth setup:** Cypress uses `.env.test` via `lib/load-test-env.ts`. Use `bun run dev:test` for the app, `bun run e2e:seed` for fixed credential users, and keep the Cypress email/password accounts aligned with `prisma/e2e-seed.ts` and `cypress.config.ts`.
- **Public portal data:** Public lists and detail pages should read from `lib/public/queries.ts` and `lib/public/visibility.ts`. Only approved partner records and non-draft partnerships/documents should be exposed publicly.
- **API protection:** `proxy.ts` now gates `/api/*` to same-origin/same-site browser traffic, while preserving `/api/auth/*` and `/api/health`. If you add a new API route that must be public, document it explicitly.

## Change Verification Checklist

- Run `bun run lint` and `bun run type-check` after code changes that touch routes, actions, queries, or UI.
- When adding or changing CRUD flows, add or update tests that cover create/update/delete behavior and the relevant role access.
- When changing data aggregation or cached queries, validate both the source query and any derived metric cards or reports.
- When touching user-facing text, update both `translations/en.json` and `translations/id.json`.

## Email Domain Requirements

- All user emails must use UTDI domains: `@students.utdi.ac.id` for students and `@utdi.ac.id` for staff/faculty (aligned with login copy, seeds, and `docs/INITIAL REQUIREMENTS.md`).
- When seeding test data or creating fixtures, always use these email domains.
- Google OAuth is the campus SSO path; ensure new auth or validation logic stays consistent with these domains.

## Internationalization (i18n) Patterns

- The project uses `next-intl` for internationalization with English (`en`) and Indonesian (`id`) locales.
- All translation keys live in `translations/en.json` and `translations/id.json`. Always update both files when adding new user-facing text.
- Use `useTranslations` hook in client components and `getTranslations` in server components to access translations.
- Routing helpers are in `i18n/navigation.ts` - use the `Link` component from there instead of Next.js Link for locale-aware navigation.
- Locale segments wrap routes as `[locale]/path` in the app directory structure. Request config lives in `i18n/request.ts` (loaded via the next-intl plugin in `next.config.ts`).

## Role-Based Access Control & Routing

- Authentication and authorization use Better Auth with session management in `lib/auth/`.
- User roles are defined in the Prisma schema: `Admin`, `Moderator`, `InternalViewer`, `Requestor`.
- Role-based route access is defined in `lib/auth/helper.ts` via `ROLE_ROUTES` and related helpers (`isPublicRoute`, `hasRoleAccess`, etc.).
- **Next.js 16 proxy:** edge request handling lives in `proxy.ts` at the repo root. It exports `proxy` (replacing the old `middleware` name) and `config.matcher`. It composes `next-intl` routing with auth checks using `lib/auth/helper.ts`. API routes under `/api/*` are skipped by the current matcher except as documented in that file.
- Use `ACCESSIBLE_BY` constants in `lib/auth/common.ts` for grouping role permissions (e.g., `ACCESSIBLE_BY.ALL`, `ACCESSIBLE_BY.WRITE_ROLES`).
- Always check and update `ROLE_ROUTES` in `lib/auth/helper.ts` when adding new protected routes.

## Form Validation & Schema Patterns

All forms must use **Zod v4** for schema validation. This ensures type safety, runtime validation, and consistent error messaging across the application.

### Form Schema Structure

Create a Zod schema in the corresponding hook file (e.g., `hooks/usePartnerForm.ts`). Follow this pattern:

```typescript
import z4 from "zod/v4";
import { zodResolver } from "@hookform/resolvers/zod";

// Define constants for select options
export const PARTNER_CATEGORIES = [
  { value: PartnerCategory.Company, label: "Company" },
  { value: PartnerCategory.University, label: "University" },
];

// Define the schema
const partnerFormSchema = z4.object({
  name: z4.string().min(3, { error: "Name must be at least 3 characters long" }),
  email: z4.email({ error: "Invalid email address" }),
  phone: mobilePhoneSchema,
  website: z4.string().url({ error: "Invalid URL" }).optional().or(z4.literal("")),
  category: z4.enum(PartnerCategory, { error: "Category must be selected" }),
});

export type PartnerFormSchema = z4.infer<typeof partnerFormSchema>;

export function usePartnerForm() {
  const form = useForm<PartnerFormSchema>({
    resolver: zodResolver(partnerFormSchema),
    defaultValues: { /* ... */ },
  });

  const onSubmit = (data: PartnerFormSchema) => {
    // Submit validated data
  };

  const onError: SubmitErrorHandler<PartnerFormSchema> = (error) => {
    // Handle validation errors
  };

  return { form, handleSubmit: form.handleSubmit(onSubmit, onError), /* ... */ };
}
```

### Key Rules

- **Always export the schema type** using `z4.infer<typeof schema>` (e.g., `PartnerFormSchema`)
- **Use Zod built-in validators** for common validations: `.email()`, `.url()`, `.min()`, `.max()`, etc.
- **Custom validators** in `lib/` (e.g., `mobilePhoneSchema`) should be reused across forms
- **Optional fields** must use `.optional().or(z4.literal(""))` to handle empty strings in forms
- **Enum fields** should use `z4.enum()` or `z4.nativeEnum()` for type-safe validation
- **Complex validation** (cross-field checks) use `.refine()` after the object schema
- **Error messages** must be clear, user-friendly, and localized when needed

### Form Component Patterns

See `app/[locale]/dashboard/@requestor/partnerships/add/` for complete working examples:

- `components/partnership-submission-form.tsx` – form wrapper and alerts (minimal logic)
- `hooks/usePartnershipForm.ts` – schema, constants, submit handlers
- `hooks/useDebouncedSearch.ts` – debounced partner search
- `hooks/useSubmitting.ts` – transition / submitting state bridge where used
- `components/form-fields/*.tsx` – field-specific components using form context

Details of the hook split and imports are summarized in `docs/REFACTORING_NOTES.md`.

### Example: Partnership Submission Form

The partnership form demonstrates the complete pattern:

1. Define schema and type in hook
2. Use `zodResolver` in `useForm()`
3. Pass form to wrapper component
4. Display validation errors with user-friendly messages
5. Show success/error alerts

## UI Components & Documentation References

### Shadcn/ui Components

- **Always consult shadcn documentation** when using UI components from `components/ui/`.
- Reference implementation examples and usage patterns from the official shadcn/ui docs.
- Check `knowledge/shadcn` file for cached documentation and component patterns.
- For new components, follow the exact patterns shown in shadcn examples (props, variants, composition).
- Use the `cn()` utility for conditional classes as demonstrated in shadcn docs.

### Library Documentation

- **Check `knowledge/` directory first** for library documentation and patterns before implementing features.
- Current documentation available:
  - `knowledge/shadcn` - Shadcn/ui component usage and patterns
  - Additional library docs will be added as the project grows
- If documentation is missing, implement following official library docs and update `knowledge/` accordingly.
- Always prefer documented patterns over custom implementations.

## Dashboard Feature Patterns

Dashboard features follow a consistent structure using Next.js parallel routes (`@admin`, `@requestor`):

### File Structure

```
app/[locale]/dashboard/@requestor/[feature]/
├── page.tsx              # Main page component (client)
├── action.ts             # Server actions ("use server")
├── service.ts            # Client-side API calls
├── hooks/
│   └── use[Feature]List.ts  # Custom hook for state management
└── components/           # Feature-specific components (if any)

app/[locale]/dashboard/components/[feature]/
├── [feature]-card.tsx         # Card/item display component
├── [feature]-list.tsx         # List container component
├── [feature]-skeleton.tsx     # Loading skeleton
├── [feature]-empty-state.tsx  # Empty state display
├── [feature]-pagination.tsx   # Pagination component
└── search-filters.tsx         # Search and filter components

app/api/[feature]/
└── route.ts              # API route handler
```

### Component Patterns

1. **Main Page Component** (`page.tsx`):
   - Client component using `"use client"` directive
   - Uses custom hook for state management
   - Handles loading, empty, and loaded states
   - Displays filters, search, and action buttons
   - Renders list/grid and pagination

2. **Custom Hook** (`use[Feature]List.ts`):
   - Manages URL query params with `useSearchParams` and `useRouter`
   - Implements debounced search with `useDebounce` from `@uidotdev/usehooks`
   - Uses `useTransition` for pending state during data fetching
   - Provides handlers for search, filters, sorting, and pagination
   - Updates URL without page reload using `scroll: false`

3. **Server Actions** (`action.ts`):
   - Marked with `"use server"` directive
   - Uses Prisma client for database queries
   - Implements filtering, searching, sorting, and pagination
   - Returns typed data with pagination metadata
   - Handles complex `where` conditions and includes

4. **API Routes** (`app/api/[feature]/route.ts`):
   - Validates query parameters with Zod v4
   - Calls server actions with parsed params
   - Returns JSON responses
   - Handles error cases

5. **Service Layer** (`service.ts`):
   - Client-side API wrapper marked with `"use client"`
   - Builds URLSearchParams from filter options
   - Fetches from API routes
   - Throws errors for failed requests

### Database Query Patterns

- Add indexes for frequently searched/filtered fields (e.g., `@@index([activityName])`)
- Use Prisma's `include` for related data instead of separate queries
- Implement pagination with `skip` and `take`
- Use `count` in parallel with `findMany` via `Promise.all`
- Filter out soft-deleted records with `deletedAt: null` in `where` clause

### UI Component Patterns

- Search uses `InputGroup` with `SearchIcon` addon
- Filters use `DropdownMenu` with `ChevronDownIcon`
- Cards display key info with badges for status
- Skeleton loaders match card structure
- Empty states use icon + title + description
- Pagination hides when `totalPages <= 1`

### Example Reference

See `app/[locale]/dashboard/@requestor/partners/` and `app/[locale]/dashboard/@requestor/partnerships/` for complete working examples following these patterns.
