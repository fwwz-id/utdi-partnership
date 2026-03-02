# PDF Annotation Feature Implementation Plan

## Overview
Implement a PDF viewer with annotation capability where Admin/Moderator can annotate partnership PDFs to point out sections needing updates, while Requestors can only view annotations.

## Architecture

### Data Model
Already exists in schema:
- `Document` - stores PDF file metadata (path, filename, type, status)
- `DocumentAnnotation` - stores individual annotations
  - Fields: `id`, `createdAt`, `documentId`, `userId`, `pageNumber`, `x`, `y`, `width`, `height`, `type`, `content`

### Tech Stack
- **PDF Viewer**: `react-pdf` (built on pdfjs-dist)
- **Annotation Canvas**: Custom React component with canvas overlay for drawing
- **State Management**: React hooks (useState, useTransition)
- **Persistence**: Server actions for CRUD operations
- **Storage**: S3 bucket for PDF files (existing `lib/services.ts`)

## Implementation Phases

### Phase 1: Viewer Foundation
**Goal**: Display PDF with basic viewer controls (zoom, page navigation)

**Tasks**:
1. Create `PDFViewer` component
   - Location: `components/pdf-viewer/pdf-viewer.tsx`
   - Props: `documentPath`, `documentId`, `isEditable` (based on role)
   - Features: Page navigation, zoom controls, page count display
   - Library: `react-pdf` + `pdfjs-dist`

2. Create annotation storage utility
   - Location: `lib/annotation-utils.ts`
   - Functions: `getAnnotationCoordinates()`, `pixelToPageCoordinate()`, `pageCoordinateToPixel()`
   - Purpose: Convert between screen pixels and PDF coordinates

3. Update Prisma schema (if needed)
   - Verify `DocumentAnnotation` has all required fields
   - Add indexes for `documentId` and `pageNumber` for faster queries

**Acceptance Criteria**:
- ✓ PDF displays correctly with controllable zoom
- ✓ Page navigation works smoothly
- ✓ Coordinate conversion utilities tested
- ✓ Type-check and lint pass

---

### Phase 2: Annotation Display (Read-only)
**Goal**: Display existing annotations on PDF as visual indicators

**Tasks**:
1. Create server action: `getDocumentAnnotations`
   - Location: `app/[locale]/dashboard/@admin/partnerships/[slug]/action.ts` & requestor equivalent
   - Fetches all annotations for a document
   - Returns: `{ pageNumber, x, y, width, height, type, content, createdBy, createdAt }`

2. Create `AnnotationLayer` component
   - Location: `components/pdf-viewer/annotation-layer.tsx`
   - Renders annotation boxes/highlights on top of PDF
   - Shows tooltip with annotation content on hover
   - Style: Semi-transparent overlay boxes with user info

3. Create `AnnotationCard` component
   - Location: `components/pdf-viewer/annotation-card.tsx`
   - Displays annotation details (author, date, content)
   - Shows visual indicator of position on page

4. Update partnership detail pages
   - Add PDF viewer component to `DocumentsTab`
   - Pass document data and annotations to viewer
   - Only show for documents with status !== Draft

**Acceptance Criteria**:
- ✓ Annotations load and display correctly
- ✓ Hover shows annotation content
- ✓ All annotations visible on correct page/position
- ✓ Type-check and lint pass

---

### Phase 3: Annotation Creation (Admin/Moderator Only)
**Goal**: Allow Admin/Moderator to add annotations to PDFs

**Tasks**:
1. Create `AnnotationToolbar` component
   - Location: `components/pdf-viewer/annotation-toolbar.tsx`
   - Tools: Select/Draw, Highlight, Comment, Eraser
   - UI: Floating toolbar above PDF
   - Only visible when `isEditable={true}`

2. Create `AnnotationCanvas` component
   - Location: `components/pdf-viewer/annotation-canvas.tsx`
   - Overlays canvas on PDF for drawing
   - Handles mouse events: mousedown, mousemove, mouseup
   - Features:
     - Draw rectangles/highlight areas
     - Store coordinates as user drags
     - Real-time preview of annotation

3. Create server action: `createDocumentAnnotation`
   - Location: `app/[locale]/dashboard/@admin/partnerships/[slug]/action.ts`
   - Validates: User is Admin/Moderator, document exists
   - Stores annotation in database
   - Returns: Created annotation with ID

4. Create server action: `deleteDocumentAnnotation`
   - Location: Same as above
   - Validates: User is creator or Admin
   - Deletes annotation from database

5. Create API route for annotation operations
   - Location: `app/api/admin/documents/[id]/annotations/route.ts`
   - POST: Create annotation (calls server action)
   - DELETE: Delete annotation (calls server action)
   - GET: Fetch all annotations for document

6. Add annotation management UI
   - Show list of annotations in sidebar
   - Allow quick delete of own annotations
   - Show creation time and author

**Acceptance Criteria**:
- ✓ Admin/Moderator can draw annotations on PDF
- ✓ Annotations save to database correctly
- ✓ Requestor cannot create/delete annotations
- ✓ Annotations persist across page refreshes
- ✓ Type-check and lint pass

---

### Phase 4: Annotation Editing & Refinement
**Goal**: Allow updates to annotations and improve UX

**Tasks**:
1. Create server action: `updateDocumentAnnotation`
   - Location: `app/[locale]/dashboard/@admin/partnerships/[slug]/action.ts`
   - Validates: User is creator or Admin
   - Updates: content, coordinates, type
   - Returns: Updated annotation

2. Create edit mode for annotations
   - Double-click annotation to edit content
   - Modal dialog for editing text
   - Ability to move/resize annotation boxes
   - Cancel/Save buttons

3. Add annotation filtering
   - Filter by page number
   - Filter by annotation type (highlight, comment)
   - Filter by creator
   - Search annotation content

4. Add batch operations (optional)
   - Select multiple annotations
   - Delete multiple at once
   - Export annotations as PDF

**Acceptance Criteria**:
- ✓ Annotations can be edited after creation
- ✓ Edit history tracked (not required, but nice to have)
- ✓ Filter and search works smoothly
- ✓ Type-check and lint pass

---

### Phase 5: UI/UX Polish & Testing
**Goal**: Refine user experience and add comprehensive tests

**Tasks**:
1. Styling refinements
   - Color-code annotations by type (highlight vs comment)
   - Show creator avatar and name
   - Responsive design for mobile
   - Dark mode support

2. Performance optimization
   - Lazy-load annotations only for visible pages
   - Debounce drawing operations
   - Optimize canvas rendering

3. Create test files
   - Location: `app/[locale]/dashboard/@admin/partnerships/[slug]/action.test.ts`
   - Tests: `createDocumentAnnotation`, `getDocumentAnnotations`, `deleteDocumentAnnotation`
   - Tests: Coordinate conversion utilities
   - Tests: Role-based access control

4. Accessibility
   - Keyboard navigation for PDF viewer
   - ARIA labels for annotations
   - Screen reader support for annotation content

**Acceptance Criteria**:
- ✓ All tests passing (>80% coverage)
- ✓ Lint and type-check pass
- ✓ Responsive on mobile/tablet
- ✓ Keyboard accessible
- ✓ Performance acceptable (< 3s load time for PDFs < 10MB)

---

## File Structure

```
components/
  pdf-viewer/
    pdf-viewer.tsx                 # Main component
    annotation-layer.tsx           # Display annotations
    annotation-canvas.tsx          # Drawing canvas
    annotation-toolbar.tsx         # Tool selection
    annotation-card.tsx            # Annotation detail card
    annotation-utils.tsx           # Helpers
    
app/[locale]/dashboard/
  @admin/partnerships/[slug]/
    action.ts                      # Server actions (add annotation CRUD)
    action.test.ts                 # Tests
  @requestor/partnerships/[slug]/
    action.ts                      # Server actions (read-only)
    
  components/partnerships/detail/
    documents-tab.tsx              # Updated to use PDF viewer
    
app/api/
  admin/
    documents/
      [id]/
        annotations/
          route.ts                 # Annotation CRUD endpoints
          
lib/
  annotation-utils.ts              # Coordinate conversion utilities
```

## Server Actions & API Routes

### Admin Endpoints
```typescript
// @admin/partnerships/[slug]/action.ts

// Fetch all annotations for a document
getDocumentAnnotations(documentId: string): Promise<DocumentAnnotation[]>

// Create new annotation
createDocumentAnnotation(input: {
  documentId: string
  pageNumber: number
  x: number
  y: number
  width: number
  height: number
  type: "highlight" | "comment"
  content: string
}): Promise<DocumentAnnotation>

// Update annotation
updateDocumentAnnotation(input: {
  annotationId: string
  content?: string
  x?: number
  y?: number
  width?: number
  height?: number
}): Promise<DocumentAnnotation>

// Delete annotation
deleteDocumentAnnotation(annotationId: string): Promise<void>
```

### Requestor Endpoints
```typescript
// @requestor/partnerships/[slug]/action.ts

// Fetch all annotations (read-only)
getDocumentAnnotations(documentId: string): Promise<DocumentAnnotation[]>
```

## Database Considerations

### Queries
```sql
-- Get all annotations for document
SELECT * FROM DocumentAnnotation 
WHERE documentId = ? 
ORDER BY createdAt DESC

-- Get annotations for specific page
SELECT * FROM DocumentAnnotation 
WHERE documentId = ? AND pageNumber = ?
ORDER BY createdAt DESC

-- Get annotation count per page
SELECT pageNumber, COUNT(*) as count 
FROM DocumentAnnotation 
WHERE documentId = ?
GROUP BY pageNumber
```

### Indexes
```prisma
model DocumentAnnotation {
  @@index([documentId])
  @@index([pageNumber])
  @@index([createdAt])
  @@unique([documentId, id])  // Composite for faster lookups
}
```

## Security & Validation

### Authorization
- ✓ Only Admin/Moderator can create/update/delete annotations
- ✓ Creator or Admin can delete own annotations
- ✓ All operations validated on server
- ✓ Requestor can only read annotations

### Input Validation
- Page number: Must exist in PDF (1 to max pages)
- Coordinates: Must be within page bounds (0 to page width/height)
- Content: Max 1000 characters
- Type: Must be "highlight" or "comment"

### File Security
- PDF access validated through document ownership
- Annotations only accessible through proper document relationship
- S3 bucket ACLs restrict direct file access

## Translation Keys (i18n)

```json
{
  "dashboard.partnership.pdf": {
    "viewer": "PDF Viewer",
    "page": "Page",
    "of": "of",
    "zoom_in": "Zoom In",
    "zoom_out": "Zoom Out",
    "fit_page": "Fit Page",
    "fit_width": "Fit Width",
    "annotations": "Annotations",
    "highlight": "Highlight",
    "comment": "Comment",
    "add_annotation": "Add Annotation",
    "edit": "Edit",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "by": "By",
    "on": "on",
    "no_annotations": "No annotations yet",
    "read_only": "You can only view annotations"
  }
}
```

## Testing Strategy

### Unit Tests
- Coordinate conversion utilities
- Annotation data structure validation

### Integration Tests
- Create/read/delete annotations via server actions
- Role-based access control
- Annotation persistence

### E2E Tests (Manual)
- Admin adds annotation → Requestor sees it
- Requestor cannot add annotation
- Annotation survives page refresh
- PDF displays correctly with multiple annotations

## Success Metrics

- ✓ Admin can annotate PDFs within 2 seconds of opening viewer
- ✓ Annotations appear in real-time for both users
- ✓ Requestor feedback time reduced (can see exactly what needs fixing)
- ✓ No annotation data loss on page refresh
- ✓ PDF viewer loads < 3 seconds for typical documents
- ✓ All tests passing with >80% code coverage

## Known Challenges & Mitigations

| Challenge | Mitigation |
|-----------|-----------|
| PDF coordinate system complexity | Create `annotation-utils.ts` with tested converters |
| Canvas rendering performance | Implement virtualization (only render visible pages) |
| Concurrent annotation conflicts | Store timestamps, last-write-wins strategy |
| Mobile annotation drawing | Consider simpler touch-friendly interface |
| Large PDF performance | Lazy-load annotations per page, consider PDF pagination |

## Timeline Estimate

- **Phase 1** (Viewer Foundation): 4-6 hours
- **Phase 2** (Read-only Display): 3-4 hours
- **Phase 3** (Create Annotations): 5-7 hours
- **Phase 4** (Edit & Refinement): 4-5 hours
- **Phase 5** (Polish & Testing): 4-6 hours

**Total: 20-28 hours** (can be done in 2-3 days with focus)

---

## COMPLETED: Multiple Documents Per Partnership

**Status**: Completed – schema, form handling, and documents tab now support multiple documents per partnership (MoU + MoA, etc.). The notes below are kept for historical context.

### Problem Discovery
Current schema has mismatch between UI and database:
- **UI Form**: Allows uploading multiple PDFs (`.array()` in schema)
- **Database**: Only supports ONE document per partnership (`@@unique([partnershipId])`)
- **Use Case**: Internship activities need both MoU AND MoA documents

### Required Changes

#### 1. Database Schema (`prisma/schema.prisma`)
```prisma
// Partnership model - change from one-to-one to one-to-many
model Partnership {
  // ... existing fields ...
  
  documents Document[]  // Changed from: document Document?
  students  Student[]
}

// Document model - remove unique constraint
model Document {
  // ... existing fields ...
  
  partnershipId String
  partnership   Partnership @relation(fields: [partnershipId], references: [id])
  
  @@index([partnershipId])  // Changed from: @@unique([partnershipId])
}
```

**Migration**: `bunx prisma migrate dev --name partnership_multiple_documents`

#### 2. Partnership Submission Form (`app/[locale]/dashboard/@requestor/partnerships/add/`)

**Files to Update**:
- `action.ts` - Handle multiple document uploads
- `hooks/usePartnershipForm.ts` - Already has `.array()` but needs backend support
- `components/form-fields/document-upload-files.tsx` - Update UI to show multiple files

**Changes**:
```typescript
// action.ts - Update submitNewPartnership
const documents = await Promise.all(
  formData.getAll('document').map(async (file) => ({
    type: getDocumentType(file.name),  // Extract from filename or form
    filename: file.name,
    size: file.size,
    // ... upload to S3 and create Document record
  }))
);

await prisma.partnership.create({
  data: {
    // ... partnership data
    documents: {
      createMany: { data: documents }
    }
  }
});
```

#### 3. Documents Tab Preview (`app/[locale]/dashboard/components/partnerships/detail/documents-tab.tsx`)

**Changes**:
- Display list of documents instead of single document
- Each document has its own "View" button
- Show document type badges (MoU, MoA, IA, PKS)
- Handle empty state when no documents uploaded

**UI Structure**:
```tsx
<div className="space-y-4">
  {partnership.documents.map(doc => (
    <Card key={doc.id}>
      <CardHeader>
        <Badge>{doc.type}</Badge>
        <h3>{doc.filename}</h3>
      </CardHeader>
      <CardContent>
        <Button onClick={() => viewDocument(doc.id)}>View & Annotate</Button>
      </CardContent>
    </Card>
  ))}
</div>
```

#### 4. Partnership Detail Pages

**Files to Update**:
- `app/[locale]/dashboard/@admin/partnerships/[slug]/page.tsx`
- `app/[locale]/dashboard/@requestor/partnerships/[slug]/page.tsx`

**Changes**:
```typescript
// Change from:
const partnership = await prisma.partnership.findUnique({
  include: { document: true }
});

// To:
const partnership = await prisma.partnership.findUnique({
  include: { 
    documents: {
      orderBy: { createdAt: 'asc' }
    }
  }
});
```

#### 5. Annotation System Impact

**Current Implementation**:
- `DocumentAnnotation` references `documentId` (no change needed)
- Each document can have its own annotations
- No migration needed for annotation table

**Verification Needed**:
- PDF viewer receives `documentId` prop (not partnershipId)
- Annotations are scoped to specific document
- Multiple documents can be annotated independently

### Breaking Changes

**Type Changes**:
```typescript
// Before
type PartnershipWithDocument = Partnership & { document: Document | null }

// After
type PartnershipWithDocuments = Partnership & { documents: Document[] }
```

**Component Props**:
```typescript
// DocumentsTab.tsx
interface Props {
  partnership: PartnershipWithDocuments  // Changed from PartnershipWithDocument
}
```

### Testing Checklist

- [ ] Create partnership with single MoU document
- [ ] Create partnership with MoU + MoA documents
- [ ] View each document individually in PDF viewer
- [ ] Annotate different documents in same partnership
- [ ] Verify annotations stay with correct document
- [ ] Test pagination/listing with multiple documents
- [ ] Verify seed data creates multiple documents per partnership

### Migration Risk Assessment

**Low Risk**:
- Schema change is additive (one-to-one → one-to-many)
- Existing single documents will continue working
- No data loss on migration

**Medium Risk**:
- Need to update all code that accesses `partnership.document`
- Breaking change for TypeScript types
- UI components need refactoring

**High Risk**:
- Production data may have partnerships expecting single document
- Need careful testing of document upload flow
- S3 upload logic may need adjustment

### Implementation Priority

**Must Have Before Production**:
1. Schema migration
2. Form submission handling multiple files
3. Documents tab displays all documents
4. PDF viewer works with document selection

**Nice to Have**:
1. Drag-and-drop reordering of documents
2. Document deletion capability
3. Bulk annotation across documents
4. Document versioning

### Estimated Effort

- Schema + Migration: 1 hour
- Form updates: 3-4 hours
- Documents tab refactor: 2-3 hours
- Detail pages updates: 2 hours
- Testing + bug fixes: 3-4 hours

**Total: 11-14 hours**

---

## Database Connection Pool Issues (Resolved)

**Status**: Resolved in development – connection pool settings were tuned and the Prisma client refactored; no connection leaks observed under `bun dev`. This section is retained as a reference if similar issues reappear in staging/production.

### Symptom
```
prisma:error pool timeout: failed to retrieve a connection from pool after 5000ms
(pool connections: active=0 idle=0 limit=50)
MariaDB: Too many connections
```

### Root Cause
- MariaDB adapter not releasing connections properly
- Better Auth + Prisma creating connection leaks
- `active=0 idle=0` means all 50 connections are stuck/leaked
- Requires MariaDB restart to clear zombie connections

### Current Settings (`prisma/client.ts`)
```typescript
connectionLimit: 50
connectTimeout: 5000
acquireTimeout: 5000
idleTimeout: 60000
```

### Workarounds Tried
1. ✓ Increased pool size (5 → 20 → 50) - Still exhausts
2. ✓ Reduced timeouts - Fails faster but doesn't prevent leak
3. ✓ Added graceful shutdown handlers - Helps on restart
4. ✓ MariaDB restart - Temporary fix, issue recurs

### Suspected Issue
PrismaMariaDb adapter may have connection leak bug with Better Auth. Consider:
1. Switch to standard Prisma MySQL provider (no adapter)
2. Report bug to Prisma or Better Auth
3. Add connection pool monitoring
4. Implement health check endpoint that closes/recreates pool

### MariaDB Server Config Needed
```ini
# /etc/mysql/mariadb.conf.d/50-server.cnf
[mysqld]
wait_timeout = 300
interactive_timeout = 300
max_connections = 500
connect_timeout = 10
```

### TODO / Monitoring
- [ ] Monitor connection pool metrics in production
- [ ] Add health check endpoint (`/api/health/db`)
- [ ] Consider switching to Prisma's native MySQL driver if issues reoccur
- [ ] Set up alerting for connection pool exhaustion
- [ ] Investigate Better Auth session storage alternatives

---

## Next Steps (High-Level Roadmap)

1. **Student Mobility Module**
   - Implement CRUD and listing for student mobility records (linked to partnerships/MoUs).
   - Support filters (country, program of study, status) and required document uploads.
   - Allow students (using UTDI emails) to log in and view/confirm their own data and document status.

2. **CMS & Public Portal**
   - Build internal CMS UI for announcements and public pages related to partnerships and international programs.
   - Expose a public portal for approved MoUs/activities and announcements, with locale-aware routing and bilingual content (id/en).
   - Add configuration for what is publicly visible (MoUs, activities, announcement categories).

3. **Dashboards & Reporting**
   - Create internal dashboards showing MoU statistics (by country, sector, unit), expiring MoUs, and student mobility metrics.
   - Implement CSV/Excel export endpoints and simple UI actions for admins/internal viewers.
   - Ensure queries are indexed and performant for typical reporting ranges.

4. **PDF Annotation Feature**
   - Continue with Phase 2–5 of this plan: annotation display, creation (Admin/Moderator only), editing/filtering, and UX polish.
   - Integrate annotations tightly with the documents tab and partnership detail views for review workflows.
   - Add tests for server actions, permission checks, and coordinate conversion utilities.
