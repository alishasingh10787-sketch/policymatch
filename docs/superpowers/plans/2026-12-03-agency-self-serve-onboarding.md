# Agency Self-Serve Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let partners self-register with org details in one shot, then edit that org profile from the agency dashboard — with lean API paths.

**Architecture:** Dedicated `POST /api/auth/register-agency` creates Agency + User in one Prisma `$transaction`. Agency org CRUD for the logged-in partner uses `GET/PUT /api/agencies/me` keyed by JWT `agencyId` (no extra lookups). Agency policy lists always filter `agencyId` server-side so the dashboard never downloads the full catalog.

**Tech Stack:** Express, Prisma, Zod, React, Redux Toolkit + Saga (existing auth flow)

**Spec:** `docs/superpowers/specs/2026-12-03-agency-self-serve-onboarding-design.md`

## Global Constraints

- Public agency self-serve register is allowed for this demo (overrides earlier “register = user only”).
- No invite tokens, email verify, admin approval, or schema migration unless Agency fields are insufficient (they are sufficient).
- Keep citizen `POST /api/auth/register` and admin `POST /api/agencies` unchanged.
- APIs: single round-trip where possible; select only needed columns; scope by `agencyId` in SQL, never filter full lists on the client.

## Review Focus

- Duplicate email on agency register → 409, no orphan Agency row (transaction rollback).
- Agency user with null `agencyId` → `/agencies/me` returns 400/403, not 500.
- Citizen/admin calling `/agencies/me` → 403.
- PUT with empty name/description → 400 validation, no wipe.
- After register, JWT `role=agency` and `agencyId` set so ProtectedRoute + policy create work immediately.

---

### Task 1: Register-agency API + agencies/me

**Files:**
- Modify: `server/src/routes/auth.routes.ts`
- Modify: `server/src/routes/agencies.routes.ts`
- Modify: `server/src/routes/policies.routes.ts` (agency list always `where: { agencyId }` when `req.user.role === "agency"`)
- Modify: `docs/DECISION_LOG.md`

**Interfaces:**
- Consumes: `hashPassword`, `signToken`, `publicUser`, `prisma`, `requireAuth`, `requireRole`
- Produces:
  - `POST /api/auth/register-agency` body `{ name, email, password, agency: { name, type, description, contactEmail } }` → `{ token, user }` (201)
  - `GET /api/agencies/me` → `{ agency: { id, name, type, description, contactEmail, createdAt } }`
  - `PUT /api/agencies/me` body partial of `{ name, type, description, contactEmail }` → `{ agency }`

- [ ] **Step 1: Add `register-agency` route**

Zod: person `name`/`email`/`password` same as citizen register; `agency.name` min 1; `type` enum; `description` min 1; `contactEmail` email. Use `$transaction`: create Agency then User(`role: "agency", agencyId`). On `P2002` → 409. Response shape matches login/register.

- [ ] **Step 2: Add `GET/PUT /api/agencies/me` before `/:id`**

`requireAuth` + `requireRole("agency")`. Resolve with `where: { id: req.user.agencyId }`, `select` only listed fields (no `policies` include). Missing `agencyId` → 400. PUT uses `createSchema.partial()` (or equivalent) and rejects empty object.

- [ ] **Step 3: Scope agency policy list in SQL**

In `GET /api/policies`, if `req.user?.role === "agency" && req.user.agencyId`, always add `agencyId: req.user.agencyId` to `where` (active or includeInactive). Remove reliance on client-side `filter`.

- [ ] **Step 4: Decision log**

Entry: public agency register allowed; `/agencies/me` for org edit; policy list scoped server-side.

- [ ] **Step 5: Typecheck server**

Run: `cd server && npm run typecheck`  
Expected: exit 0

- [ ] **Step 6: Commit**

```bash
git add server/src/routes/auth.routes.ts server/src/routes/agencies.routes.ts server/src/routes/policies.routes.ts docs/DECISION_LOG.md
git commit -m "feat: add agency self-serve register and org profile APIs"
```

---

### Task 2: Client register + org profile UI

**Files:**
- Modify: `client/src/store/slices/authSlice.ts` (`registerAgencyRequest` payload)
- Modify: `client/src/store/sagas/authSaga.ts`
- Modify: `client/src/pages/Register.tsx`
- Modify: `client/src/pages/agency/MyPolicies.tsx`
- Modify: `client/src/pages/Login.tsx` (redirect already OK)

**Interfaces:**
- Consumes: Task 1 endpoints
- Produces: Agency tab submits org+person; post-auth navigate `/agency/policies`; My Policies loads org via `/api/agencies/me` in parallel with policies (no client agencyId filter)

- [ ] **Step 1: Redux + saga**

`registerAgencyRequest` payload: `{ name, email, password, agency: { name, type, description, contactEmail } }`. Saga posts `/api/auth/register-agency`, `setToken`, `authSuccess`, toast “Agency account created”.

- [ ] **Step 2: Register Agency tab form**

Replace stub with fields from spec; on success navigate `/agency/policies` (citizen still `/profile`). Contact email defaults to work email when empty on submit.

- [ ] **Step 3: Org profile on My Policies**

On load: `Promise.all([api("/api/agencies/me"), api("/api/policies?includeInactive=1")])` — use returned policies as-is (already scoped). Inline edit form for org fields; save via `PUT /api/agencies/me`.

- [ ] **Step 4: Typecheck client**

Run: `cd client && npx tsc -b --pretty false`  
Expected: exit 0

- [ ] **Step 5: Commit**

```bash
git add client/src/store/slices/authSlice.ts client/src/store/sagas/authSaga.ts client/src/pages/Register.tsx client/src/pages/agency/MyPolicies.tsx
git commit -m "feat: wire agency self-serve signup and org profile UI"
```

---

## Self-review

| Spec item | Task |
|-----------|------|
| Self-serve Agency + User | 1 |
| Org fields required at signup | 1–2 |
| Redirect My Policies | 2 |
| Edit org after signup | 1–2 |
| No schema migration / keep admin create | 1 |
| Efficient APIs (txn, select, SQL scope) | 1–2 |
