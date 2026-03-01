# 🔒 Security Audit Report
**Generated:** March 1, 2026  
**Repository:** utdi-partnership  
**Branch:** main

---

## 📊 Summary

| Severity | Count | Status |
|----------|-------|--------|
| 🔴 Critical | 1 | ⚠️ REQUIRES ACTION |
| 🟠 High | 11 | ⚠️ REQUIRES ACTION |
| 🟡 Moderate | 9 | ⚠️ MONITOR |
| 🔵 Low | 2 | ℹ️ INFORMATIONAL |
| **Total** | **23** | **VULNERABILITIES FOUND** |

---

## 🔴 CRITICAL ISSUES

### 1. fast-xml-parser Entity Encoding Bypass (GHSA-m7jm-9gc2-mpf2)
**Severity:** CRITICAL  
**Package:** `@aws-sdk/client-s3` → `fast-xml-parser` <5.3.4  
**Issue:** Entity encoding bypass via regex injection in DOCTYPE entity names  
**Impact:** XML External Entity (XXE) attacks possible  
**Location:** Transitive dependency via AWS SDK S3 client

**Recommendation:**
```bash
# Update AWS SDK to latest
bun update @aws-sdk/client-s3
```

---

## 🟠 HIGH SEVERITY ISSUES

### 1. Next.js HTTP Request Deserialization DoS (GHSA-h25m-26qc-wcjf)
**Severity:** HIGH  
**Package:** `next` >=15.6.0-canary.0 <16.1.5  
**Issue:** HTTP request deserialization can lead to DoS when using insecure React Server Components  
**Impact:** Denial of Service attack on server-rendered pages  
**Affected Files:** App Router pages with Server Components

**Recommendation:** Update Next.js to >=16.1.5
```bash
bun update next
```

### 2. fast-xml-parser RangeError DoS (GHSA-37qj-frw5-hhjh)
**Severity:** HIGH  
**Package:** `@aws-sdk/client-s3` → `fast-xml-parser` <5.3.4  
**Issue:** RangeError DoS via Numeric Entities  
**Impact:** Server crash on malformed XML  
**Recommendation:** Update AWS SDK

### 3. fast-xml-parser Entity Expansion DoS (GHSA-jmr7-xgp7-cmfj)
**Severity:** HIGH  
**Package:** `@aws-sdk/client-s3` → `fast-xml-parser`  
**Issue:** DoS through entity expansion in DOCTYPE (no expansion limit)  
**Impact:** Billion Laughs attack possible  
**Recommendation:** Update AWS SDK

### 4. minimatch ReDoS Vulnerabilities (GHSA-3ppc-4f35-3m26, GHSA-7r86-cg39-jmmj, GHSA-23c5-xmqv-rm74)
**Severity:** HIGH  
**Package:** `minimatch` <3.1.3  
**Issue:** Regular Expression Denial of Service (ReDoS) via wildcards  
**Impact:** CPU exhaustion via glob pattern matching  
**Affected In:** ESLint, TypeScript, and build tools

**Recommendation:**
```bash
bun update minimatch @typescript-eslint/typescript-estree
```

### 5. Hono JWT Algorithm Confusion (GHSA-3vhc-576x-3qv4)
**Severity:** HIGH  
**Package:** `hono` <4.11.4  
**Issue:** JWK Auth Middleware has JWT algorithm confusion when JWK lacks "alg"  
**Impact:** Authentication bypass, forged JWT tokens  
**Recommendation:** Update Hono to >=4.11.4

### 6. Hono JWT Default Algorithm Confusion (GHSA-f67f-6cw9-8mq4)
**Severity:** HIGH  
**Package:** `hono` <4.11.4  
**Issue:** JWT Middleware defaults to HS256 allowing token forgery  
**Impact:** Token forgery and authentication bypass  
**Recommendation:** Update Hono to >=4.11.4

---

## 🟡 MODERATE ISSUES

### 1. Next.js Image Optimizer DoS (GHSA-9g9p-9gw9-jx7f)
**Severity:** MODERATE  
**Package:** `next` >=15.6.0-canary.0  
**Issue:** Self-hosted applications vulnerable to DoS via Image Optimizer remotePatterns  
**Impact:** Denial of Service via image URL processing  
**Recommendation:** Configure image optimization restrictions

### 2. Next.js PPR Resume Endpoint Memory Consumption (GHSA-5f7q-jpqc-wp7h)
**Severity:** MODERATE  
**Package:** `next` (Partial Pre-Rendering)  
**Issue:** Unbounded memory consumption via PPR Resume endpoint  
**Impact:** Memory exhaustion attack  
**Recommendation:** Monitor memory usage, limit request sizes

### 3. ajv ReDoS Vulnerability (GHSA-2g4f-4pwh-qvx6)
**Severity:** MODERATE  
**Package:** `ajv` <6.14.0  
**Issue:** ReDoS when using `$data` option in JSON Schema validation  
**Impact:** CPU exhaustion during schema validation  
**Recommendation:** Update ajv to >=6.14.0

### 4. Lodash Prototype Pollution (GHSA-xxjr-mmjv-4g)
**Severity:** MODERATE  
**Package:** `lodash` >=4.0.0 <=4.17.22  
**Issue:** Prototype Pollution in `_.unset` and `_.omit` functions  
**Impact:** Object injection, potential RCE in certain contexts  
**Transitive:** `@prisma/dev` → lodash

### 5. markdown-it ReDoS (GHSA-38c4-r59v-3vqw)
**Severity:** MODERATE  
**Package:** `markdown-it` >=13.0.0 <14.1.1  
**Issue:** Regular Expression Denial of Service  
**Impact:** CPU exhaustion on markdown processing  
**Transitive:** `@tiptap/pm` → markdown-it

### 6. Hono XSS via ErrorBoundary (GHSA-9r54-q6cx-xmh5)
**Severity:** MODERATE  
**Package:** `hono` <4.11.4  
**Issue:** XSS vulnerability in ErrorBoundary component  
**Impact:** Cross-Site Scripting attacks  
**Recommendation:** Update Hono

### 7. Hono Cache Deception (GHSA-6wqw-2p9w-4vw4)
**Severity:** MODERATE  
**Package:** `hono` <4.11.4  
**Issue:** Cache middleware ignores "Cache-Control: private"  
**Impact:** Web Cache Deception attack, sensitive data exposure  
**Recommendation:** Update Hono

### 8. Hono IPv4 Bypass (GHSA-r354-f388-2fhh)
**Severity:** MODERATE  
**Package:** `hono` <4.11.4  
**Issue:** IPv4 address validation bypass in IP Restriction Middleware  
**Impact:** IP spoofing, security controls bypass  
**Recommendation:** Update Hono

### 9. Hono Arbitrary Key Read (GHSA-w332-q679-j88p)
**Severity:** MODERATE  
**Package:** `hono` <4.11.4  
**Issue:** Arbitrary key read in Serve Static Middleware (Cloudflare Workers)  
**Impact:** Information disclosure  
**Recommendation:** Update Hono

---

## 🔵 LOW SEVERITY ISSUES

### 1. fast-xml-parser Stack Overflow (GHSA-fj3w-jwp8-x2g3)
**Severity:** LOW  
**Package:** `fast-xml-parser`  
**Issue:** Stack overflow in XMLBuilder with preserveOrder  
**Impact:** Application crash on certain inputs

### 2. Hono Timing Comparison Hardening (GHSA-gq3j-xvxp-8hrf)
**Severity:** LOW  
**Package:** `hono` <4.11.4  
**Issue:** Added timing comparison hardening  
**Impact:** Timing attack resistance  

---

## 🔧 CODE-LEVEL SECURITY ISSUES

### 1. Empty Catch Blocks (Code Quality Issue)
**Files Affected:**
- `app/[locale]/dashboard/@requestor/partnerships/add/action.ts` (Line ~173)
- `app/[locale]/dashboard/@requestor/partnerships/add/drive-upload.ts` (Multiple)
- `lib/formatter.ts`

**Issue:** Silent error handling can hide bugs and security issues
```typescript
// ❌ BAD
} catch {
    // Silently fails
}

// ✅ GOOD
} catch (error) {
    console.error("Failed to process:", error);
    throw new Error("Processing failed");
}
```

**Severity:** MEDIUM  
**Recommendation:** Add proper error logging and recovery

### 2. Unsafe Type Annotations (Code Quality)
**Files Affected:**
- `app/[locale]/dashboard/@requestor/partnerships/add/drive-upload.ts`
- `app/[locale]/dashboard/@requestor/partners/[slug]/page.tsx`

**Issue:** Use of `any` bypasses type safety
```typescript
// ❌ BAD
} catch (error) {
    // error is any type
}

// ✅ GOOD
} catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("Error:", err.message);
}
```

**Severity:** LOW  
**Recommendation:** Specify error types explicitly

### 3. Implicit Error Handling in Server Actions
**File:** `app/[locale]/dashboard/@requestor/partnerships/add/action.ts`  
**Line:** ~173

**Issue:** Empty catch block in critical `submitNewPartnership` function
```typescript
// ❌ CURRENT CODE
} catch {
    // No error handling - silently fails
}
```

**Impact:** Users won't know if partnership submission failed  
**Severity:** HIGH  
**Recommendation:** Add proper error handling and user feedback

---

## 📋 ACTION ITEMS (Priority Order)

### Immediate (CRITICAL - Do Now)
- [ ] **Update fast-xml-parser** via AWS SDK upgrade
  ```bash
  bun update @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
  ```

### High Priority (1-2 days)
- [ ] **Update Next.js** to >=16.1.5
  ```bash
  bun update next
  ```
- [ ] **Update Hono** to >=4.11.4
  ```bash
  bun update hono
  ```
- [ ] **Fix empty catch block** in `action.ts` submitNewPartnership
- [ ] **Update minimatch** and TypeScript ESLint
  ```bash
  bun update minimatch @typescript-eslint/typescript-estree
  ```

### Medium Priority (1 week)
- [ ] **Add error handling** to all catch blocks
- [ ] **Review and fix** unsafe `any` type annotations
- [ ] **Add input validation** for S3 operations
- [ ] **Configure image optimization** security in Next.js

### Low Priority (Backlog)
- [ ] **Consider replacing lodash** with more secure alternatives for critical paths
- [ ] **Add CSRF protection** to form submissions if not already present
- [ ] **Review authentication** token expiration and refresh logic
- [ ] **Add rate limiting** to API endpoints

---

## 🛡️ ADDITIONAL SECURITY RECOMMENDATIONS

### 1. Google Drive Integration Security
**Current Implementation:** `app/api/partnership/drive/list/route.ts`

✅ **Good Practices Found:**
- Access tokens cached with expiry tracking
- Refresh tokens used for automatic renewal
- User session validation on API routes
- Google Docs + PDF filtering (prevents arbitrary file types)

⚠️ **Recommendations:**
- Add rate limiting to prevent abuse
- Log file access for audit trails
- Validate file IDs with regex pattern matching
- Consider file size limits before download

### 2. OAuth Configuration
**File:** `lib/auth/server.ts`

✅ **Good Practices:**
- Using Google OAuth2 with secret management
- Refresh tokens enabled (`accessType: 'offline'`)
- Token expiration tracking

⚠️ **Recommendations:**
- Add PKCE support if implementing web flows
- Consider rotating refresh tokens periodically
- Log token refresh events

### 3. S3 File Upload Security
**File:** `app/[locale]/dashboard/@requestor/partnerships/add/action.ts`

✅ **Good Practices:**
- File type validation (PDF only for direct uploads)
- File size limits (5MB)
- User ID-based path structure

⚠️ **Recommendations:**
- Add virus scanning for uploaded files
- Implement signed URLs for download
- Add Content-Disposition headers
- Consider server-side encryption

### 4. Form Validation
**File:** `app/[locale]/dashboard/@requestor/partnerships/add/hooks/usePartnershipForm.ts`

✅ **Good Practices:**
- Zod v4 schema validation
- Phone number validation
- Document type enumeration

⚠️ **Recommendations:**
- Add XSS prevention for text fields
- Validate URLs with URL parsing
- Add rate limiting on form submissions

---

## 📌 NOTES

1. **Transitive Dependencies:** Most vulnerabilities come from transitive dependencies. Update root packages to pull in fixes.
2. **Next.js Vulnerabilities:** Critical for self-hosted deployments. If using Vercel, some protections may be automatic.
3. **Empty Catch Blocks:** Not showing in audit but found during code review - requires manual fixes.
4. **Email Domain Validation:** Ensure @utdi.ac.id domain enforcement is in place for user registration.

---

## 🔄 Next Steps

1. **Run dependency updates:** `bun update`
2. **Fix code-level issues** (empty catch blocks)
3. **Test thoroughly** - run full test suite
4. **Deploy to staging** first
5. **Monitor** for any regressions

---

**Status:** ⚠️ ACTION REQUIRED  
**Last Scan:** March 1, 2026  
**Next Scan Due:** March 15, 2026 (2 weeks)
