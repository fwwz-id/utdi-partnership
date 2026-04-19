# Product implementation plan (UTDI Partnership)

This document is the **working backlog**: what to finish **first** versus what is **nice to have**. Scope aligns with [`docs/INITIAL REQUIREMENTS.md`](docs/INITIAL%20REQUIREMENTS.md). Shorter security and refactoring notes live under `docs/` as well.

---

## How to use this file

1. **Priority 1** items are **required** for a credible v1 that matches the requirements doc (public portal, reporting, core data, admin operations).
2. **Priority 2** items are **still required** for full operational closure (workflow, mobility depth, integrations)—usually sequenced after P1 unless stakeholders reorder.
3. **Nice to have** is explicitly **out of the critical path** for that v1—including **PDF annotations** (large surface area; polish-heavy).

Tick work off in PRs; adjust ordering here when scope changes.

---

## Priority 1 — Finish first (required)

### P1.1 Public portal on real data (§3.4, §5.4)

**Status:** Implemented — list/detail use `/api/public/partners` and `/api/public/mou` + RSC loaders (`lib/public/queries.ts`). Visibility rules live in `lib/public/visibility.ts` (approved partner + non-draft partnership + approved MoU document).

**Deliver:**

- [x] Public **partners** list and detail from DB with **category** and **country** filters (`/api/public/partners`, `partners/[slug]`).
- [x] Public **MoU** list/detail from DB (`/api/public/mou`, `mou/[slug]`); primary doc uses `Document.officialNumber` when set.
- [x] **Visibility policy** codified in `lib/public/visibility.ts` (extend with per-record flags when §5.4 is decided).
- [x] **Announcements** remain CMS-backed; refine public categories when product narrows §5.4.

**Acceptance:** Logged-out users see only visibility-filtered entities; stats match DB aggregates from the same queries.

---

### P1.2 Dashboard & reporting (§3.5)

**Status:** Reports page live (`@admin/reports`); CSV export for partnerships + international students; activity-category breakdown added as **sector proxy** (`Partnership.activityCategory`).

**Deliver:**

- [x] **Reports** page with breakdown tables and expiring list (`?days=30|90|180|365`).
- [x] **Statistics** by **country**, **faculty/unit**, **year** (activations), and **activity category** (kegiatan turunan).
- [x] **Expiring partnerships** list for selected window.
- [x] **International students** admin list: **nationality** filter (distinct values from `/api/admin/international-students/nationalities`) + program/status; API routes require internal roles.
- [x] **CSV export:** `/api/admin/reports/partnerships-csv` and `/api/admin/reports/students-csv`.

**Acceptance:** Internal roles can open Reports, change expiring window, and download both CSVs.

---

### P1.3 MoU / partnership data completeness (§3.2)

**Status:** Schema has `Document.officialNumber` and `Partnership.activityCategory` (`PartnershipActivityCategory` enum). Submission form captures both; admin partnership list adds **country**, **faculty**, and **document type** filters plus search on `officialNumber`.

**Deliver:**

- [x] **Official document number** on `Document` — captured on **new** partnership submission (optional field per document).
- [x] **Kegiatan turunan** via `Partnership.activityCategory` (enum) + optional field on submit form (`activityFormat` remains for venue/format wording).
- [x] Admin dashboard **filters:** partner country, faculty, document type, partnership status, document status; search includes **officialNumber**.

**Acceptance:** New submissions can store registry numbers and activity category; admins can slice lists accordingly. *(Editing existing partnerships in UI may still need the same fields—follow-up if required.)*

---

### P1.4 Platform operations — users & audit (§4 Admin)

**Status:** `/dashboard/users` (Admin-only) and `/dashboard/logs` implemented; log search includes **user name/email**.

**Deliver:**

- [x] **User management** — Admin lists users and assigns **Moderator / Internal Viewer / Requestor** (see `ACCESSIBLE_BY.ADMIN_ONLY` for `/dashboard/users`).
- [x] **Logs** — read-only table + pagination + search (`/api/admin/logs`); query matches user fields.

**Acceptance:** Admin manages roles in-app; internal roles can review logs without DB access.

---

## Priority 2 — Required for full operational closure (after P1)

### P2.1 Student mobility — depth (§3.3, §5.3)

**Problem today:** `Student` is minimal; §5.3 expects many **document types**, address fields, **student login**, and **status visibility** for applicants.

**Deliver:**

- [ ] Expand schema (and UI) for identity, academic, and **required uploads** per stakeholder sign-off.
- [ ] **Nationality / country** filtering on admin lists (§3.3.5).
- [ ] **Visa application** tracking beyond a simple enum—workflow steps as agreed (not government-side processes).
- [ ] **Student-facing** accounts (UTDI email) and a **status** view for submitted documents—if product confirms §5.3.2–5.3.4.

---

### P2.2 MoU submission & approval workflow (§5.1)

**Deliver (as product defines):** Login-gated submission, explicit **stages** (submit → review → revision → final), optional **history** and **notifications**. Today statuses exist; full process history may not.

---

### P2.3 Integrations & migration (§5.5)

**Deliver:** SIAKAD or other integrations, **bulk import** of legacy MoU/partner data, deployment policy—**only when** stakeholders prioritize; track as separate epics.

---

## Nice to have — PDF annotation feature

**Intent:** Admin/Moderator annotate partnership PDFs; Requestors read-only. Improves review UX; **not** a substitute for P1 public data, reporting, or mobility.

**Status:** Foundation pieces and tests exist (see [`docs/ANNOTATION_SYSTEM_SUMMARY.md`](docs/ANNOTATION_SYSTEM_SUMMARY.md)). Remaining work is display polish, creation/editing UX, API hardening, and full RBAC coverage—see **Appendix A** below.

**Rule of thumb:** Do **not** block P1/P2 on annotation work unless a stakeholder explicitly prioritizes it.

---

## Appendix A — PDF annotation (nice to have) — detailed plan

### Overview

Implement a PDF viewer with annotation capability where Admin/Moderator can annotate partnership PDFs to point out sections needing updates, while Requestors can only view annotations.

### Architecture

#### Data model (existing)

- `Document` — PDF metadata (path, filename, type, status)
- `DocumentAnnotation` — `id`, `createdAt`, `documentId`, `userId`, `pageNumber`, `x`, `y`, `width`, `height`, `type`, `content`

#### Tech stack

- **PDF viewer:** `react-pdf` (pdfjs-dist)
- **Annotation layer:** custom React + canvas overlay
- **State:** React hooks
- **Persistence:** server actions
- **Storage:** S3 (`lib/services.ts`)

### Implementation phases

#### Phase 1: Viewer foundation

**Goal:** PDF with zoom and page navigation.

**Tasks:**

1. `components/pdf-viewer/pdf-viewer.tsx` — props: `documentPath`, `documentId`, `isEditable`
2. `lib/annotation-utils.ts` — `pixelToPageCoordinate`, `pageCoordinateToPixel`, bounds helpers
3. Confirm Prisma indexes on `documentId`, `pageNumber`

**Acceptance:** PDF renders; navigation works; coordinate utils tested; lint + type-check pass.

---

#### Phase 2: Annotation display (read-only)

**Goal:** Show existing annotations on the PDF.

**Tasks:**

1. Server action `getDocumentAnnotations` — admin + requestor partnership `action.ts` files
2. `components/pdf-viewer/annotation-layer.tsx` — overlays, tooltips
3. `components/pdf-viewer/annotation-card.tsx` — sidebar / list detail
4. Wire `documents-tab.tsx` for non-draft documents

**Acceptance:** Load, hover, correct page/position; lint + type-check pass.

---

#### Phase 3: Annotation creation (Admin/Moderator)

**Goal:** Create/delete annotations.

**Tasks:**

1. `annotation-toolbar.tsx`, `annotation-canvas.tsx`
2. `createDocumentAnnotation`, `deleteDocumentAnnotation` server actions
3. Optional: `app/api/admin/documents/[id]/annotations/route.ts`
4. Sidebar list + delete own (policy as per role)

**Acceptance:** Admin/Moderator can draw/save; Requestor cannot mutate; persistence verified.

---

#### Phase 4: Editing & refinement

**Goal:** Update annotations; filter/search; optional batch ops.

**Tasks:** `updateDocumentAnnotation`, edit UI, filters (page, type, author), optional multi-delete / export.

---

#### Phase 5: Polish & testing

**Goal:** Mobile, a11y, performance, tests for actions + RBAC + utils.

**Acceptance:** Tests green; responsive; keyboard path documented.

### File structure (reference)

```
components/pdf-viewer/
  pdf-viewer.tsx
  annotation-layer.tsx
  annotation-canvas.tsx
  annotation-toolbar.tsx
  annotation-card.tsx
app/[locale]/dashboard/@admin/partnerships/[slug]/action.ts
app/[locale]/dashboard/@requestor/partnerships/[slug]/action.ts
app/[locale]/dashboard/components/partnerships/detail/documents-tab.tsx
app/api/admin/documents/[id]/annotations/route.ts  # optional
lib/annotation-utils.ts
```

### Server action sketch (reference)

```typescript
getDocumentAnnotations(documentId: string)
createDocumentAnnotation({ documentId, pageNumber, x, y, width, height, type, content })
updateDocumentAnnotation({ annotationId, ... })
deleteDocumentAnnotation(annotationId: string)
```

### Security

- Only Admin/Moderator create/update/delete (policy for “own” vs Admin on delete)
- Requestor read-only
- Validate page bounds and content length server-side
- Document access only via partnership/document ownership chain

### i18n

Add keys under e.g. `dashboard.partnership.pdf` for viewer, annotations, read-only hint (mirror `en` / `id`).

### Rough effort (historical)

- Phases 1–5 total on the order of **~20–28 hours** focused work; treat as estimate only.

---

## Appendix B — Completed: multiple documents per partnership

**Status:** Done — schema, form, and documents tab support **multiple** `Document` rows per `Partnership` (removed `@@unique([partnershipId])` on `Document`). Kept here for context.

**Historical notes:** Prior mismatch was “form allows many files, DB allowed one.” `DocumentAnnotation` remains per `documentId`. If you touch this area again, re-run migration tests and seed scenarios with MoU + MoA on one partnership.

---

## Appendix C — Database connection pool (reference)

**Status:** Addressed in dev (pool tuning + Prisma client patterns). If `pool timeout` / MariaDB `Too many connections` reappears in staging/production, revisit `prisma/client.ts` limits, MariaDB `max_connections` / timeouts, and monitoring (`/api/health`, alerts). No active checklist item unless incidents recur.

---

## Document history

- **Current:** Plan reframed — **P1/P2 required work first**; PDF annotation moved to **nice to have** + Appendix A.
- **Prior:** This file was primarily the PDF annotation implementation plan; roadmap bullets at the end are superseded by the Priority sections above.
