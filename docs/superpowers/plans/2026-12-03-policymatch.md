# PolicyMatch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build PolicyMatch — a React + Express + PostgreSQL app that matches user requirements to insurance plans and government schemes (with agencies), using deterministic filters plus AI explanations, plus a streaming tool-using chat agent and Stripe test-mode application-fee payments.

**Architecture:** Monorepo with `server/` (Express + Prisma + PostgreSQL + OpenAI + Stripe) and `client/` (React + Vite + Tailwind + React Router). JWT auth with roles (`user` | `agency` | `admin`). Match flow: DB filter → optional AI rank/explain → fallback heuristic if no API key. Chat: SSE + tools. Payments: Stripe Checkout test mode with local simulate fallback.

**Tech Stack:** TypeScript, Node.js, Express, Prisma, PostgreSQL, React 19, Vite, Tailwind CSS, **shadcn/ui**, Zod, bcrypt, jsonwebtoken, OpenAI SDK, Stripe SDK

**Spec:** `docs/superpowers/specs/2026-12-03-policymatch-design.md`

## Global Constraints

- Dual catalog only: policy `type` is `insurance` | `government`
- Roles: `user` | `agency` | `admin`; agency mutations scoped to own `agencyId`
- AI key server-side only; match works with heuristic fallback when `OPENAI_API_KEY` is unset
- Max 1 AI call per `/api/match` and per `/api/ai/explain`; compare is fields-only (no AI blurb in v1)
- Chat agent: SSE streaming; max 4 tool rounds per user message; tools = `search_policies`, `get_policy`, `get_my_profile` only
- Stripe: **test mode only**; application fee fixed at **9900 paise (₹99)**; confirm-on-return (no webhook required in v1); simulate-paid path when Stripe keys unset
- Income bands encoded as: `below_3l` | `3l_6l` | `6l_12l` | `above_12l` (map to numeric midpoints for filter)
- Demo seed must include ≥3 agencies, ≥8 insurance, ≥8 government listings; label fictional demos clearly
- No production charges, KYC, real insurer/gov APIs, or i18n in v1
- Secrets via `.env`; commit `.env.example` only
- GitHub target org/user: `alishasingh10787-sketch`
- Maintain `docs/DECISION_LOG.md` on every task completion and any ruling that changes approach (why, not just what)
- Client UI: **shadcn/ui** primitives in `client/src/components/ui/`; theme via CSS variables from partner palette
- Visual reference: `docs/design/stitch/*/code.html` (see `docs/design/stitch/INDEX.md`) — match layout/copy; implement in React, do not paste CDN HTML

## Review Focus

- Missing/partial profile on `POST /api/match` → 400 with clear message, not empty 200
- Agency user editing another agency’s policy → 403
- AI returns invalid JSON / timeout → heuristic fallback, still 200 with `aiUsed: false`
- Enquiry for inactive policy → 400
- Register with existing email → 409, no user leak of hash
- Chat without API key → graceful non-stream fallback message, not 500
- Payment confirm for another user’s session → 403

---

## File structure

```
fullstack-project/
  README.md
  .gitignore
  package.json                 # workspaces root (optional scripts)
  server/
    package.json
    tsconfig.json
    .env.example
    prisma/schema.prisma
    prisma/seed.ts
    src/index.ts
    src/app.ts
    src/lib/prisma.ts
    src/lib/auth.ts
    src/lib/income.ts
    src/middleware/auth.ts
    src/middleware/error.ts
    src/services/matchFilter.ts
    src/services/matchAi.ts
    src/services/heuristicRank.ts
    src/routes/auth.ts
    src/routes/profile.ts
    src/routes/policies.ts
    src/routes/agencies.ts
    src/routes/match.ts
    src/routes/shortlist.ts
    src/routes/compare.ts
    src/routes/enquiries.ts
    src/routes/ai.ts
    src/routes/chat.ts
    src/routes/payments.ts
    src/services/chatAgent.ts
    src/services/stripe.ts
    src/types.ts
    tests/matchFilter.test.ts
    tests/auth.test.ts
  client/
    package.json
    vite.config.ts
    tailwind.config.js
    index.html
    src/main.tsx
    src/App.tsx
    src/index.css
    src/lib/api.ts
    src/context/AuthContext.tsx
    src/components/Layout.tsx
    src/components/PolicyCard.tsx
    src/components/TypeBadge.tsx
    src/pages/Landing.tsx
    src/pages/Login.tsx
    src/pages/Register.tsx
    src/pages/Profile.tsx
    src/pages/Match.tsx
    src/pages/PolicyDetail.tsx
    src/pages/Compare.tsx
    src/pages/Shortlist.tsx
    src/pages/MyEnquiries.tsx
    src/pages/ChatAdvisor.tsx
    src/pages/agency/MyPolicies.tsx
    src/pages/agency/EnquiryInbox.tsx
    src/pages/admin/AdminPanel.tsx
```

---

### Task 1: Monorepo scaffold + Prisma schema

**Files:**
- Create: `package.json`, `.gitignore`, `README.md` (stub), `server/package.json`, `server/tsconfig.json`, `server/.env.example`, `server/prisma/schema.prisma`, `server/src/lib/prisma.ts`, `server/src/types.ts`, `server/src/lib/income.ts`

**Interfaces:**
- Produces: Prisma models `User`, `Agency`, `Policy`, `UserProfile`, `Shortlist`, `Enquiry`, `Payment`, `ChatMessage` matching the spec; `IncomeBand` helpers `bandToRange(band) -> { min: number | null, max: number | null }`

- [ ] **Step 1: Create root + server package with TypeScript, Express, Prisma, Zod, bcrypt, jsonwebtoken, openai, stripe, dotenv, cors, express-rate-limit**

- [ ] **Step 2: Write `server/prisma/schema.prisma` with all models/enums from the spec**

Enums: `Role`, `AgencyType`, `PolicyType`, `EnquiryStatus`, `IncomeBand`, `PreferredTypes`, `PaymentStatus`, `ChatRole`  
`User.agencyId` optional FK; `Shortlist` @@unique([userId, policyId]); `Enquiry.paymentStatus`; `Payment` + `ChatMessage` models

- [ ] **Step 3: Implement `bandToRange` in `server/src/lib/income.ts`**

```
below_3l → { min: 0, max: 300000 }
3l_6l → { min: 300000, max: 600000 }
6l_12l → { min: 600000, max: 1200000 }
above_12l → { min: 1200000, max: null }
```

- [ ] **Step 4: Add `.env.example` with `DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `PORT`, `CLIENT_ORIGIN`**

- [ ] **Step 5: Run `npx prisma migrate dev --name init` (local Postgres or Docker Postgres)**

- [ ] **Step 6: Commit**

```bash
git add package.json .gitignore README.md server
git commit -m "chore: scaffold server and Prisma schema for PolicyMatch"
```

---

### Task 2: Auth + app shell

**Files:**
- Create: `server/src/app.ts`, `server/src/index.ts`, `server/src/lib/auth.ts`, `server/src/middleware/auth.ts`, `server/src/middleware/error.ts`, `server/src/routes/auth.ts`, `server/tests/auth.test.ts`

**Interfaces:**
- Produces:
  - `hashPassword(pw: string): Promise<string>`
  - `verifyPassword(pw: string, hash: string): Promise<boolean>`
  - `signToken(payload: { userId: string, role: Role }): string`
  - `requireAuth` middleware sets `req.user`
  - `requireRole(...roles: Role[])`
  - Routes: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Register body: `{ name, email, password, role?: "user" }` — public register only allows `user`. Agency/admin created via seed.
- Login returns `{ token, user: { id, name, email, role, agencyId } }`

- [ ] **Step 1: Write failing test `register_rejects_duplicate_email` expecting 409**

- [ ] **Step 2: Implement auth helpers, middleware, routes, wire `app.ts`**

- [ ] **Step 3: Run test — expect PASS**

Run: `cd server && npm test -- auth.test.ts`

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add JWT auth register/login/me"
```

---

### Task 3: Deterministic match filter + heuristic rank

**Files:**
- Create: `server/src/services/matchFilter.ts`, `server/src/services/heuristicRank.ts`, `server/tests/matchFilter.test.ts`

**Interfaces:**
- Consumes: Prisma `Policy`, `UserProfile`, `bandToRange`
- Produces:
  - `filterPolicies(policies: Policy[], profile: UserProfile, typeFilter: "insurance" | "government" | "both"): Policy[]`
  - `heuristicRank(policies: Policy[], profile: UserProfile): RankedItem[]` where `RankedItem = { policyId, fitScore, whyFit, caveats?, applyChecklist? }`
- Filter rules from spec; cap candidates at 20 before rank
- Missing age on profile → skip age filter (do not exclude all); empty profile goals → still return type/region matches

- [ ] **Step 1: Write failing tests: age out of range excluded; All India included for any state; budget excludes premiumMin > budgetMax; inactive excluded**

- [ ] **Step 2: Implement `filterPolicies` and `heuristicRank`**

- [ ] **Step 3: Run tests — PASS**

Run: `cd server && npm test -- matchFilter.test.ts`

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add policy match filter and heuristic ranking"
```

---

### Task 4: AI rank/explain services + match/compare/ai routes

**Files:**
- Create: `server/src/services/matchAi.ts`, `server/src/routes/match.ts`, `server/src/routes/compare.ts`, `server/src/routes/ai.ts`, `server/src/routes/profile.ts`

**Interfaces:**
- Consumes: `filterPolicies`, `heuristicRank`
- Produces:
  - `aiRank(policies: Policy[], profile: UserProfile): Promise<RankedItem[] | null>` — null on failure/missing key
  - `aiExplain(policy: Policy, profile: UserProfile | null): Promise<string | null>`
  - `GET/PUT /api/profile` (auth user)
  - `POST /api/match` body optional `{ type?: "insurance"|"government"|"both" }` — uses saved profile; response `{ results, aiUsed }`
  - `POST /api/compare` body `{ policyIds: string[] }` length 2–3 → `{ policies }` fields only
  - `POST /api/ai/explain` body `{ policyId }` → `{ explanation, aiUsed }`

- [ ] **Step 1: Implement profile GET/PUT with Zod validation for incomeBand/goals/preferredTypes**

- [ ] **Step 2: Implement matchAi with JSON-mode prompt constrained to provided policy fields only**

- [ ] **Step 3: Implement match/compare/ai routes with rate limit on AI paths**

- [ ] **Step 4: Manual check: match without API key returns `aiUsed: false` and ranked results**

- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add profile, match, compare, and AI explain APIs"
```

---

### Task 5: Catalog, shortlist, enquiries APIs

**Files:**
- Create: `server/src/routes/policies.ts`, `server/src/routes/agencies.ts`, `server/src/routes/shortlist.ts`, `server/src/routes/enquiries.ts`

**Interfaces:**
- `GET /api/policies` query: type, search, region, tag
- `GET /api/policies/:id`
- `POST /api/policies` agency/admin — agency forces `agencyId = req.user.agencyId`
- `PUT/DELETE /api/policies/:id` — owner agency or admin; else 403
- `GET /api/agencies`, `GET /api/agencies/:id`
- `GET/POST /api/shortlist`, `DELETE /api/shortlist/:policyId`
- `POST /api/enquiries` `{ policyId, message }` — rejects inactive policy with 400
- `GET /api/enquiries` role-scoped
- `PATCH /api/enquiries/:id` `{ status }` agency/admin only for their agency

- [ ] **Step 1: Implement routes with Zod + role checks**

- [ ] **Step 2: Smoke-test with curl or a small script: create policy as agency, forbidden as other agency**

- [ ] **Step 3: Commit**

```bash
git commit -m "feat: add policies, shortlist, and enquiries APIs"
```

---

### Task 6: Seed data

**Files:**
- Create: `server/prisma/seed.ts`
- Modify: `server/package.json` prisma seed config

**Interfaces:**
- Produces demo users:
  - `user@demo.com` / `Password123!` role user
  - `agency@demo.com` / `Password123!` role agency (linked)
  - `admin@demo.com` / `Password123!` role admin
- ≥3 agencies, ≥8 insurance, ≥8 government policies with varied tags/regions/ages

- [ ] **Step 1: Write seed script**

- [ ] **Step 2: Run `npx prisma db seed` and verify counts**

- [ ] **Step 3: Commit**

```bash
git commit -m "chore: add demo seed for agencies and policies"
```

---

### Task 7: React client shell + auth pages

**Files:**
- Create: entire `client/` Vite React-TS Tailwind + **shadcn/ui** app; `AuthContext`, `api.ts`, `utils.ts`, `components/ui/*`, `Layout`, `Landing`, `Login`, `Register`, routing in `App.tsx`

**Interfaces:**
- Consumes: auth API
- `api.ts` attaches `Authorization: Bearer <token>` from localStorage
- Protected routes redirect to `/login`
- Init shadcn (`components.json`); add at least: button, input, label, card, badge

- [ ] **Step 1: Scaffold Vite React-TS + Tailwind + React Router + shadcn/ui**

- [ ] **Step 2: Wire design tokens from `docs/design/SHADCN_TOKEN_MAP.md` (Zinc/Crimson/Saffron; Plus Jakarta + DM Sans + JetBrains Mono)**

- [ ] **Step 3: Implement AuthContext + Login/Register/Landing + Layout nav by role (shadcn Button/Input/Card)**

- [ ] **Step 4: Verify login with seed user against local API**

- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add React client shell with shadcn/ui and auth pages"
```

---

### Task 8: User product pages

**Files:**
- Create: `Profile.tsx`, `Match.tsx`, `PolicyDetail.tsx`, `Compare.tsx`, `Shortlist.tsx`, `MyEnquiries.tsx`, `PolicyCard.tsx`, `TypeBadge.tsx`

**Interfaces:**
- Profile form saves via `PUT /api/profile`
- Match page calls `POST /api/match`, shows fitScore/whyFit/caveats/checklist
- Detail: explain button → `POST /api/ai/explain`
- Compare: select up to 3 from match/shortlist
- Shortlist + enquiry forms wired

- [ ] **Step 1: Build Profile + Match + PolicyCard/TypeBadge**

- [ ] **Step 2: Build Detail (explain), Compare, Shortlist, MyEnquiries**

- [ ] **Step 3: Walk happy path in browser with seed user**

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add user match, compare, shortlist, and enquiry UI"
```

---

### Task 9: Agency + admin UI

**Files:**
- Create: `client/src/pages/agency/MyPolicies.tsx`, `client/src/pages/agency/EnquiryInbox.tsx`, `client/src/pages/admin/AdminPanel.tsx`

**Interfaces:**
- Agency CRUD forms for policies (type insurance/government)
- Enquiry inbox with status patch
- Admin: list agencies + all policies (simple tables; create agency optional minimal form)

- [ ] **Step 1: Implement agency pages**

- [ ] **Step 2: Implement minimal admin panel**

- [ ] **Step 3: Verify agency cannot edit another agency’s policy from UI/API**

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add agency and admin management UI"
```

---

### Task 10: Streaming chat agent (Policy Advisor)

**Files:**
- Create: `server/src/services/chatAgent.ts`, `server/src/routes/chat.ts`, `client/src/pages/ChatAdvisor.tsx`
- Modify: `server/src/app.ts`, `client/src/App.tsx`, `client/src/components/Layout.tsx`

**Interfaces:**
- Tools: `search_policies`, `get_policy`, `get_my_profile` (implement against Prisma)
- `GET /api/chat/history` → last 40 messages for user
- `POST /api/chat` `{ message }` → `text/event-stream` events: `{ type: "token", content }`, `{ type: "done" }`, `{ type: "error", message }`
- Max 4 tool rounds; persist user + final assistant message
- No API key → single non-stream JSON `{ fallback: true, message }` or SSE error event with friendly text

- [ ] **Step 1: Implement chatAgent + routes with rate limit**

- [ ] **Step 2: Build ChatAdvisor UI with streaming render**

- [ ] **Step 3: Manual test with and without OPENAI_API_KEY**

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add streaming AI policy advisor chat agent"
```

---

### Task 11: Stripe test-mode payments

**Files:**
- Create: `server/src/services/stripe.ts`, `server/src/routes/payments.ts`
- Modify: `client/src/pages/MyEnquiries.tsx`, `server/src/app.ts`, `server/.env.example`

**Interfaces:**
- Fee: 9900 paise INR
- `POST /api/payments/checkout` `{ enquiryId }` → `{ url }` or `{ simulated: true, paymentId }`
- `POST /api/payments/confirm` `{ sessionId }` → marks Payment + Enquiry paid; 403 if enquiry not owned by user
- Simulate path when `STRIPE_SECRET_KEY` unset
- UI: Pay button on unpaid enquiries; success query param triggers confirm

- [ ] **Step 1: Implement stripe service + payment routes**

- [ ] **Step 2: Wire Pay / confirm UX on MyEnquiries**

- [ ] **Step 3: Test simulate path; document Stripe test cards in README later**

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add Stripe test Checkout for enquiry application fee"
```

---

### Task 12: README polish + run scripts + deploy prep

**Files:**
- Modify: `README.md`, root `package.json` scripts, `server/.env.example`, optional `client/.env.example`

**Interfaces:**
- README sections: What it is, Stack, Architecture (filter then AI + chat agent + Stripe test), Setup, Demo accounts, Stripe test keys, Deploy notes, Kenpath-relevant decisions

- [ ] **Step 1: Write full README with screenshots placeholders**

- [ ] **Step 2: Add `npm run dev` scripts to run client+server**

- [ ] **Step 3: Ensure `.gitignore` covers `node_modules`, `.env`, `dist`

- [ ] **Step 4: Commit**

```bash
git commit -m "docs: add PolicyMatch README and run scripts"
```

---

## Self-review notes

- Spec coverage: auth, profile, catalog, match+AI, compare, shortlist, enquiries, chat agent, Stripe payments, agency/admin, seed, deploy/README — all have tasks
- Compare AI blurb explicitly deferred (fields-only) per plan constraint
- Review Focus cases mapped: duplicate email (Task 2), match without profile (Task 4), agency 403 (Task 5), AI fallback (Task 4), inactive enquiry (Task 5), chat fallback (Task 10), payment ownership (Task 11)
