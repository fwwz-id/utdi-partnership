---
name: CMS Announcements and Homepage
overview: Implement a full CMS for announcements (rich content + images via TipTap, S3) for Admin/Moderator, wire homepage and public pages to real data, and add management for what appears for partners/partnerships on the homepage—following existing dashboard patterns and project structure.
todos:
  - id: schema-announcement
    content: "Extend Announcement model: content Json, slug unique, coverImageKey optional"
    status: completed
  - id: schema-partner-featured
    content: Add featuredOrder Int? to Partner model
    status: completed
  - id: migration-seed
    content: Run Prisma migration and update seed (sample announcement, featured partners)
    status: completed
  - id: api-upload-image
    content: "POST /api/admin/announcements/upload-image: auth, S3 upload, return asset URL"
    status: completed
  - id: api-asset-route
    content: "GET /api/public/announcements/asset?key=: presigned redirect, validate key"
    status: completed
  - id: tiptap-deps
    content: Add @tiptap/extension-image (and optional placeholder)
    status: completed
  - id: rich-editor-component
    content: "Create TipTap editor component: StarterKit, Image, toolbar, getJSON/setContent"
    status: completed
  - id: editor-image-upload
    content: Wire editor Image extension to upload API and stable asset URL
    status: completed
  - id: role-routes
    content: Add ROLE_ROUTES for announcements add, [id], [id]/edit (ADMIN_MODERATOR)
    status: completed
  - id: actions-list
    content: "Server actions: getAnnouncements (list with filters, pagination)"
    status: completed
  - id: actions-crud
    content: "Server actions: getAnnouncementById/BySlug, create, update, delete"
    status: completed
  - id: api-admin-list
    content: GET /api/admin/announcements route with Zod query, call getAnnouncements
    status: completed
  - id: dashboard-list-hook-service
    content: useAnnouncementList hook and service.ts for dashboard list
    status: completed
  - id: dashboard-list-components
    content: "Dashboard components: announcement list card, filters, pagination, skeleton, empty"
    status: completed
  - id: dashboard-list-page
    content: Dashboard announcements list page (client, hook, filters, table/cards)
    status: completed
  - id: announcement-form-schema
    content: Zod schema and useAnnouncementForm hook (title, slug, category, published, content, cover)
    status: completed
  - id: dashboard-add-page
    content: "Add announcement page: form, TipTap editor, cover upload, createAnnouncement"
    status: completed
  - id: dashboard-detail-page
    content: "Announcement detail page [id]: server fetch, read-only content display"
    status: completed
  - id: dashboard-edit-page
    content: "Edit announcement page [id]/edit: form prefilled, updateAnnouncement"
    status: completed
  - id: public-actions
    content: "Public server actions: getPublishedAnnouncements, getLatestAnnouncements, getBySlug"
    status: completed
  - id: public-list-wire
    content: Wire public announcements page to getPublishedAnnouncements, update list component
    status: completed
  - id: public-detail-page
    content: "Public announcement detail page [slug]: fetch by slug, layout"
    status: completed
  - id: tiptap-json-renderer
    content: TipTap JSON reader component for public detail (prose, images, links)
    status: completed
  - id: homepage-latest
    content: "Homepage: fetch getLatestAnnouncements(3), pass to LatestAnnouncements"
    status: completed
  - id: homepage-featured-partners
    content: "Homepage: fetch featured partners by featuredOrder, pass to FeaturedPartners"
    status: completed
  - id: homepage-stats-optional
    content: "Optional: Homepage stats from DB (partners count, MoUs count, etc.)"
    status: completed
  - id: featured-partners-admin
    content: Admin UI to set/clear featuredOrder on partners (list or edit)
    status: completed
  - id: i18n-announcements
    content: Add/update en.json and id.json for announcements dashboard and public
    status: completed
  - id: lint-typecheck
    content: Run bun run lint and bun run type-check, fix issues
    status: completed
isProject: false
---

# CMS for Announcements and Homepage Content

## Current state

- **Announcement model** exists in [prisma/schema.prisma](prisma/schema.prisma) with `title`, `content` (String), `category`, `published`; no images, no rich content, no slug.
- **Dashboard**: Announcements link exists in sidebar ([lib/data/sidebar-items.ts](lib/data/sidebar-items.ts)) under Content, and [lib/auth/helper.ts](lib/auth/helper.ts) has `/:locale/dashboard/announcements` for `ADMIN_MODERATOR`, but **no dashboard route or CRUD** exists yet.
- **Homepage** ([app/[locale]/(public)/page.tsx](app/[locale]/(public)/page.tsx)) uses `<LatestAnnouncements />` and `<FeaturedPartners />` with **static/mock data**; public [announcements list](app/[locale]/(public)/announcements/page.tsx) uses translation data; no public announcement detail page.
- **TipTap** is already in [package.json](package.json) (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/pm`); no Image extension yet and no editor UI in the app.
- **S3** is used for document uploads ([actions/s3.ts](actions/s3.ts)); same bucket can be used for announcement images (e.g. `announcements/{userId}/{timestamp}-{filename}`).

## Architecture overview

```mermaid
flowchart LR
  subgraph admin [Admin Dashboard]
    A1[Announcements List]
    A2[Add/Edit Announcement]
    A3[TipTap Editor]
    A4[Image Upload API]
  end
  subgraph public [Public]
    P1[Homepage]
    P2[Announcements List]
    P3[Announcement Detail]
    P4[Asset Proxy]
  end
  subgraph data [Data]
    DB[(Prisma)]
    S3[(S3)]
  end
  A1 --> API1[GET /api/admin/announcements]
  A2 --> API2[POST/PATCH actions]
  A3 --> A4
  A4 --> S3
  A2 --> DB
  P1 --> SA1[Server: getLatestAnnouncements]
  P2 --> SA2[Server: getPublishedAnnouncements]
  P3 --> SA3[Server: getAnnouncementBySlug]
  P4 --> S3
  SA1 --> DB
  SA2 --> DB
  SA3 --> DB
```



---

## Phase 1: Schema and migrations

- **Extend `Announcement`** in Prisma:
  - `content`: change to `Json` (TipTap document; store JSON).
  - `slug`: add `String @unique` for public URLs.
  - `coverImageKey`: add `String?` (S3 key for cover image; optional).
  - Keep `title`, `category`, `published`, `createdAt`, `updatedAt`, `deletedAt`.
- **Featured on homepage (partners)**:
  - Add `featuredOrder Int?` to `Partner` (nullable; when set, partner is shown on homepage, ordered by `featuredOrder` ascending).
- Run migration and update seed if needed (e.g. create one sample announcement, set a couple partners with `featuredOrder`).

---

## Phase 2: Image upload and asset serving

- **Upload (Admin only)**  
  - New route: `POST /api/admin/announcements/upload-image` (or under dashboard actions that return URL).  
  - Auth: require session + Admin/Moderator.  
  - Accept multipart file (image types), upload to S3 with key e.g. `announcements/{userId}/{timestamp}-{sanitizedFilename}`.  
  - Return a **stable display URL** that the editor and content will use, e.g. `/api/public/announcements/asset?key={s3Key}` (so TipTap stores this URL in the document).
- **Asset serving (Public)**  
  - New route: `GET /api/public/announcements/asset?key=...`  
  - Resolve S3 key → presigned URL (using existing [actions/s3.ts](actions/s3.ts) `getPresignedUrl`), then redirect or stream the image.  
  - Validate `key` to prevent path traversal and restrict to keys under `announcements/`.

---

## Phase 3: TipTap rich editor (admin)

- **Dependencies**: Add `@tiptap/extension-image` (and optionally `@tiptap/extension-placeholder` for UX).  
- **Reusable editor component** (e.g. under `components/` or `app/[locale]/dashboard/@admin/announcements/`):
  - Use `@tiptap/react` with `useEditor` / `EditorContent`, `StarterKit`, `Image` extension.
  - Image extension: on add image, call upload API then set `src` to the stable asset URL above.
  - Toolbar: bold, italic, headings, lists, link, image upload (medium/notion-like, keep it simple).
  - Output: get JSON with `editor.getJSON()` for saving; accept initial JSON for edit.
- **Editor styling**: Basic prose styles so content looks readable in the form; follow existing Tailwind/shadcn patterns.

---

## Phase 4: Dashboard CRUD (Admin/Moderator)

Follow the same structure as [dashboard/@admin/partners](app/[locale]/dashboard/@admin/partners) and [dashboard/@admin/international-students](app/[locale]/dashboard/@admin/international-students).

- **ROLE_ROUTES** ([lib/auth/helper.ts](lib/auth/helper.ts)): Add patterns for:
  - `/:locale/dashboard/announcements/add`
  - `/:locale/dashboard/announcements/[id]`
  - `/:locale/dashboard/announcements/[id]/edit`  
  All with `ACCESSIBLE_BY.ADMIN_MODERATOR`.
- **Server actions** (`app/[locale]/dashboard/@admin/announcements/action.ts`):
  - `getAnnouncements(params)` – list with search, category filter, published filter, pagination (reuse list pattern from partners/international-students).
  - `getAnnouncementById(id)` and/or `getAnnouncementBySlug(slug)` for edit/detail.
  - `createAnnouncement({ title, slug, content JSON, category, published, coverImageKey? })`.
  - `updateAnnouncement(id, same fields)`.
  - `deleteAnnouncement(id)` (soft delete if you keep `deletedAt` on model).
  - Slug: generate from title (e.g. use existing [lib/slugify.ts](lib/slugify.ts)) and ensure uniqueness on create/update.
- **API route** for list: `GET /api/admin/announcements` – validate query (Zod), call `getAnnouncements`, return JSON (same pattern as [app/api/admin/international-students/route.ts](app/api/admin/international-students/route.ts)).
- **Dashboard UI**:
  - **List**: `@admin/announcements/page.tsx` (client), hook `useAnnouncementList.ts` (URL state, debounced search, filters, pagination), service `service.ts` calling `/api/admin/announcements`, shared components under `dashboard/components/announcements/`: list card, filters, pagination, skeleton, empty state.
  - **Add**: `@admin/announcements/add/page.tsx`, `add/action.ts` (createAnnouncement), `add/hooks/useAnnouncementForm.ts` (Zod schema: title, slug, category, published, content as JSON, coverImageKey optional), form component with TipTap editor and cover image upload (single file → upload API → set coverImageKey).
  - **Detail**: `@admin/announcements/[id]/page.tsx` – server component, fetch by id, show title, category, published, content (render TipTap JSON read-only or simple prose), link to edit.
  - **Edit**: `@admin/announcements/[id]/edit/page.tsx` + client form, same schema as add, prefill from `getAnnouncementById`, `updateAnnouncement` in action.
- **Form schema (Zod v4)**: In hook, e.g. `title`, `slug`, `category` (string or enum), `published` (boolean), `content` (JSON or custom refine), `coverImageKey` (optional string). Slug optional in form (auto from title if empty).

---

## Phase 5: Public announcements (list and detail)

- **Server actions or public API** (no auth):
  - `getPublishedAnnouncements(params)` – where `published: true`, `deletedAt: null`, optional category, pagination; used by public list.
  - `getLatestAnnouncements(limit = 3)` – same filters, order by `createdAt` desc, for homepage.
  - `getAnnouncementBySlug(slug)` – single announcement for detail page; return null if not published or deleted.
  - When returning content JSON that contains image nodes with asset URLs, no need to transform if you stored stable URLs; if you stored S3 keys, resolve to asset URL here or in the component.
- **Public list page** ([app/[locale]/(public)/announcements/page.tsx](app/[locale]/(public)/page.tsx)): Convert to fetch from `getPublishedAnnouncements` (server component or pass from page). Update [announcements-list.tsx](app/[locale]/(public)/announcements/components/announcements-list.tsx) to accept real data (id, slug, title, category, createdAt, coverImageKey or resolved URL, excerpt from content).
- **Public detail page**: New route `app/[locale]/(public)/announcements/[slug]/page.tsx` – server component, `getAnnouncementBySlug(params.slug)`, render title, date, category, cover image (via asset URL), and rich content (render TipTap JSON on server or client with a small reader component that renders JSON to HTML/prose).
- **TipTap JSON renderer (public)**: Small component that takes TipTap JSON and renders paragraphs, headings, images, lists, links (no editing). Use same Node types as in editor or a minimal renderer (e.g. map node types to HTML or use TipTap’s generateHTML or a small custom mapper).

---

## Phase 6: Homepage wiring

- **Latest announcements**: In [app/[locale]/(public)/page.tsx](app/[locale]/(public)/page.tsx), fetch `getLatestAnnouncements(3)` in the server component and pass to `<LatestAnnouncements items={...} />`. Update [latest-announcements.tsx](app/[locale]/(public)/components/latest-announcements.tsx) to use real data (slug, title, category, date, cover image URL, excerpt) and link to `/announcements/[slug]`.
- **Featured partners**: Fetch partners where `featuredOrder != null`, order by `featuredOrder`, from DB. Update [featured-partners.tsx](app/[locale]/(public)/components/featured-partners.tsx) to accept real partner list (id, slug, name, category, country, partnership count, logo if you add it later) and link to `/partners/[slug]` (or current route pattern).
- **Optional – homepage stats**: Replace hardcoded stats with real counts (partners count, active MoUs count, etc.) from Prisma in the same server component.

---

## Phase 7: Featured partners management (admin)

- **Partner model** already has `featuredOrder` from Phase 1.
- **UI**: Either on partner list (e.g. “Feature” button / dropdown) or on partner edit page: control to “Show on homepage” and “Order” (number). Server action to update `featuredOrder` (set or clear).
- **API**: Optional PATCH `/api/admin/partners/[slug]/featured` or include in existing partner update action.

---

## Phase 8: i18n and polish

- Add/update keys in [translations/en.json](translations/en.json) and [translations/id.json](translations/id.json) for:
  - Dashboard: announcements list, add/edit form labels, validation messages, empty states, success/error toasts.
  - Public: any new labels on list/detail (categories, “read more”, etc.).
- Run `bun run lint` and `bun run type-check` after all changes.

---

## File and route summary


| Area                  | Path / file                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Schema                | `prisma/schema.prisma` (Announcement + Partner.featuredOrder)                                                          |
| Upload                | `app/api/admin/announcements/upload-image/route.ts`                                                                    |
| Asset                 | `app/api/public/announcements/asset/route.ts`                                                                          |
| Editor                | `components/rich-text-editor.tsx` (or under dashboard announcements)                                                   |
| Dashboard list        | `app/[locale]/dashboard/@admin/announcements/page.tsx`, `hooks/useAnnouncementList.ts`, `service.ts`, `action.ts`      |
| Dashboard components  | `app/[locale]/dashboard/components/announcements/`*                                                                    |
| Dashboard add         | `app/[locale]/dashboard/@admin/announcements/add/page.tsx`, `action.ts`, `hooks/useAnnouncementForm.ts`, form + editor |
| Dashboard detail/edit | `app/[locale]/dashboard/@admin/announcements/[id]/page.tsx`, `[id]/edit/page.tsx`, edit action                         |
| Admin API             | `app/api/admin/announcements/route.ts` (list)                                                                          |
| Public list           | `app/[locale]/(public)/announcements/page.tsx`, `components/announcements-list.tsx`                                    |
| Public detail         | `app/[locale]/(public)/announcements/[slug]/page.tsx`                                                                  |
| Public server actions | e.g. `actions/announcements.ts` or under `app/[locale]/(public)/announcements/`                                        |
| Homepage              | `app/[locale]/(public)/page.tsx`, `components/latest-announcements.tsx`, `components/featured-partners.tsx`            |
| Auth                  | `lib/auth/helper.ts` (ROLE_ROUTES)                                                                                     |


---

## Implementation order (high level)

1. Schema + migration + seed.
2. Image upload API + public asset route.
3. TipTap editor component + image upload integration.
4. Dashboard actions + API list route + list page + list components.
5. Dashboard add page (form + editor + cover image).
6. Dashboard detail + edit page.
7. Public server actions (getPublished, getLatest, getBySlug).
8. Public list page data wiring + list component props.
9. Public detail page + TipTap JSON reader.
10. Homepage latest announcements + featured partners (and optional stats).
11. Featured partners admin UI.
12. i18n and lint/type-check.

