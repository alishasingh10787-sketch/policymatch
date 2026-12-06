# PolicyMatch Design

**Date:** 2026-12-03  
**Purpose:** Kenpath Junior Full Stack Developer portfolio project  
**Status:** Approved (2026-12-03) — includes AI chat agent + Stripe test payments

## Intent

Build **PolicyMatch**, a web app where a user describes what they need and gets matched to **insurance plans** and **government schemes**, each tied to an **agency** (insurer partner or facilitating department/agency). AI explains and ranks matches; deterministic filters decide eligibility basics.

Built to demonstrate: React UI, Node/Express REST APIs, a real database, auth/RBAC, third-party AI integration, and a deployable end-to-end product — at junior-plus complexity, not marketplace scale.

## Why

Kenpath builds fullstack apps with AI on top for government, social-sector, and SaaS contexts where cost, latency, and security matter. PolicyMatch shows that stack in one coherent product, distinct from the candidate’s prior HR/recruitment work.

## Goals

- End-to-end flow: profile → match → compare → shortlist → enquiry
- Dual catalog: `insurance` and `government` in one model
- Roles: `user`, `agency`, `admin`
- AI assists explanation/ranking after DB filtering (one or few calls per match request)
- **AI Policy Advisor:** real-time streaming chat agent with tools (search policies, fetch details, use user profile)
- **Mock payments:** Stripe Checkout in **test mode** for a small application/reservation fee on an enquiry
- Seeded demo data so the app works without real insurer/gov APIs
- Deployed demo + clear README for application submission

## Non-goals

- Live (production) Stripe charges, KYC, commissions, or live insurer/government integrations
- Full PolicyBazaar-scale catalog or underwriting
- File/OCR of policy PDFs
- Full i18n (single language: English for v1)
- Microservices, Docker-required local setup, Kubernetes
- Multi-agent swarms, long-running autonomous background agents, or voice agents

## Anti-goals

- AI as the only matcher with no auditable filters (fails the “trust/security” story)
- A thin CRUD demo with a bolted-on chatbot unrelated to catalog data
- Overbuilding admin analytics, billing subscriptions, or multi-tenant SaaS scaffolding
- Treating Stripe test keys as optional secrecy (still env-only; never commit)

## Constraints

- Stack aligned to Kenpath JD: React (or Next.js), Node.js, Express, one DB (PostgreSQL preferred), REST, GitHub, deployable
- AI via OpenAI-compatible API (OpenAI or Gemini); key in env only
- Target build effort: ~20–30 focused hours
- Fresh repo in this workspace (`fullstack-project`)

## Approaches considered

| Approach | Tradeoff | Decision |
|----------|----------|----------|
| CivicAssist (complaint triage) | Too thin; weak product feel | Rejected by partner |
| HireFlow Lite | Strong AI+CRUD, but duplicates InterviewHelp work | Rejected |
| DocPilot | Strong AI story; weaker “public good / marketplace” narrative | Backup only |
| SchemeMatch (gov only) | Good Kenpath fit; less distinctive than combined catalog | Superseded |
| **PolicyMatch (insurance + gov)** | Slightly broader domain; clearest unique demo | **Chosen** |

**Why PolicyMatch:** Combines SchemeMatch + PolicyBazaar-lite; different from prior HR projects; still finishable with seeded data and scoped features.

## Product overview

### Personas

1. **User (citizen/customer)** — fills requirements, browses/matches, compares, shortlists, sends enquiries  
2. **Agency** — manages their listings, views/responds to enquiries  
3. **Admin** — manages all agencies and listings, seeds/overrides catalog  

### Core user journey

1. Register/login as `user`  
2. Complete or update **requirements profile**  
3. Run **Match** (optionally filter type: insurance / government / both)  
4. View ranked results with AI explanations  
5. Open detail → optional **Explain this policy**  
6. **Compare** up to 3 → **Shortlist** favourites  
7. **Enquire** on a listing → agency sees lead  

### Agency journey

1. Login as `agency`  
2. CRUD own policies/schemes  
3. View enquiries → update status (`new` → `contacted` → `closed`)  

### Admin journey

1. Manage agencies and any listing  
2. Rely on seed script for demo baseline  

## Data model (logical)

### User
- id, name, email, passwordHash, role (`user` | `agency` | `admin`), agencyId (nullable), createdAt

### Agency
- id, name, type (`insurer` | `facilitator` | `department`), description, contactEmail, createdAt

### Policy (catalog item for both insurance and gov)
- id, agencyId, type (`insurance` | `government`)
- name, summary, benefits (text or JSON string list)
- eligibilityText, tags (string array)
- region (e.g. `All India`, state name)
- minAge, maxAge (nullable)
- minIncome, maxIncome (nullable; for rough filtering)
- premiumMin, premiumMax (nullable; insurance)
- coverageAmount (nullable; insurance)
- documentsRequired (nullable; government)
- officialUrl (nullable)
- isActive, createdAt, updatedAt

### UserProfile (requirements)
- userId (unique), age, city, state, incomeBand, goals (string array), preferredTypes (`insurance` | `government` | `both`), budgetMax (nullable), priorities (string array), updatedAt

### Shortlist
- id, userId, policyId, createdAt — unique (userId, policyId)

### Enquiry
- id, userId, policyId, agencyId, message, status (`new` | `contacted` | `closed`), createdAt, updatedAt
- paymentStatus (`unpaid` | `pending` | `paid` | `waived`), stripeSessionId (nullable)

### Payment (optional normalized record)
- id, userId, enquiryId, amountInPaise, currency (`inr`), stripeSessionId, status (`pending` | `paid` | `failed`), createdAt, updatedAt

### ChatMessage (advisor history)
- id, userId, role (`user` | `assistant` | `tool`), content, toolName (nullable), createdAt
- Keep last N messages per user for context (e.g. 40); no separate “thread” table required for v1 (one thread per user)

## Matching & AI

### Deterministic filter (always first)
From active policies, filter by:
- selected type(s)
- age within min/max when set
- income band vs min/max when set
- region overlap (`All India` or user’s state)
- budgetMax vs premiumMin when both set (insurance)
- tag/goal overlap as a soft score input

Return a candidate set (cap ~20) to the AI layer.

### AI rank & explain (second)
One API call with structured JSON output:
- ordered policy ids from the candidate set
- per item: `fitScore` (0–100), `whyFit` (1–2 sentences), `caveats` (optional), `applyChecklist` (gov only, short bullets)

If AI fails or no API key in demo mode: fall back to heuristic score (tag overlap + budget fit) with template explanations so the app still works.

### Explain endpoint
`POST /api/ai/explain` with policyId (+ optional user profile): returns plain-language explanation from stored policy fields. No hallucination of benefits not in the record — prompt must constrain to provided text.

### Cost / latency posture
- Match: 1 AI call per request  
- Explain: 1 AI call per request  
- Chat agent: streaming SSE; tool calls bounded (max 4 tool rounds per user message)  
- No background/autonomous jobs outside the request  

### AI Policy Advisor (chat agent)

Real-time conversational agent for logged-in users:

- Transport: **SSE** (`POST /api/chat` or `GET` stream after POST) — stream assistant tokens to the client
- Model uses **tools** only:
  1. `search_policies` — type/tags/search against DB
  2. `get_policy` — fetch one policy by id
  3. `get_my_profile` — read caller’s saved requirements
- System prompt: advise on insurance + government schemes; never invent coverage not in tool results; say when unsure
- Persist user + assistant messages; tool traces optional (store brief tool summaries if useful)
- Fallback: if no `OPENAI_API_KEY`, return a static helpful message pointing users to Match

This is a **tool-using chat agent**, not a multi-agent workflow engine.

### Stripe mock payments (test mode)

- When creating or confirming an enquiry, user may **Pay application fee** (fixed demo amount, e.g. ₹99)
- Server creates Stripe Checkout Session (`mode: payment`) with test secret key
- Success/cancel URLs back to client enquiry page
- On success redirect, client calls `POST /api/payments/confirm` with session id; server retrieves session from Stripe and marks payment/enquiry paid
- Webhooks optional for v1 (confirm-on-return is enough for portfolio demo)
- Without Stripe keys: show “Demo pay” button that marks paid locally with banner “Stripe keys not configured — simulated”

## API sketch (REST)

Auth:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Profile:
- `GET/PUT /api/profile`

Catalog:
- `GET /api/policies` (query: type, tags, search, region)
- `GET /api/policies/:id`
- `POST/PUT/DELETE /api/policies` (agency/admin; agency scoped to own)

Agencies:
- `GET /api/agencies`
- `GET /api/agencies/:id`
- Admin CRUD as needed

Match:
- `POST /api/match` → `{ results: [{ policy, fitScore, whyFit, caveats, applyChecklist }] }`

Shortlist:
- `GET/POST/DELETE /api/shortlist`

Compare:
- `POST /api/compare` body `{ policyIds: string[2..3] }` → policies + optional brief AI compare blurb (1 call) or side-by-side fields only if we want to save a call — **builder default: side-by-side fields only; optional AI compare blurb if time**

Enquiries:
- `POST /api/enquiries` (user)
- `GET /api/enquiries` (user: own; agency: for their agency; admin: all)
- `PATCH /api/enquiries/:id` (agency/admin: status)

Chat:
- `GET /api/chat/history`
- `POST /api/chat` — body `{ message }`, response `text/event-stream` (token deltas + done event)

Payments:
- `POST /api/payments/checkout` — body `{ enquiryId }` → `{ url }` Stripe Checkout or `{ simulated: true }`
- `POST /api/payments/confirm` — body `{ sessionId }` → updates payment + enquiry

## UI screens

1. Landing (product pitch + CTA)  
2. Login / Register  
3. User: Requirements profile  
4. User: Match results  
5. User: Policy detail (+ Explain)  
6. User: Compare  
7. User: Shortlist  
8. User: My enquiries (with Pay / payment status)  
9. User: AI Policy Advisor (chat)  
10. Agency: My policies  
11. Agency: Enquiries inbox  
12. Admin: Agencies + policies (simple tables)  

Look: follow `docs/design/DESIGN_SYSTEM.md` — Zinc-900 ink, Crimson-Rose CTAs, Saffron-Amber gov accents, high-density shadcn surfaces. Clear type badges (`Insurance` / `Government`). No blue/purple-gradient AI aesthetic.

## Tech choices (builder defaults)

| Layer | Choice | Reason |
|-------|--------|--------|
| Frontend | React + Vite + React Router + Tailwind + **shadcn/ui** | JD-aligned; themable primitives for palette |
| Backend | Node.js + Express | JD-aligned |
| DB | PostgreSQL via Prisma | SQL design signal; good for Kenpath “good to have” |
| Auth | JWT Bearer header | Simple, secure-enough for demo |
| AI | OpenAI API (gpt-4o-mini) JSON + tool calling + SSE stream | Cheap, structured, agent demo |
| Payments | Stripe Checkout **test mode** | Mock payments without real charges |
| Validation | Zod on API inputs | Trust boundary |
| Deploy | Frontend Vercel; API+DB Railway/Render | Common junior path |
| GitHub | `alishasingh10787-sketch/policymatch` (or similar) | Partner’s account |

**Builder call:** Monorepo with `/client` and `/server` folders. TypeScript on both.

## Security basics

- Password hashing (bcrypt)
- Role checks on mutating routes
- Agency can only edit own policies/enquiries
- AI + Stripe secret keys server-side only
- Rate-limit auth, AI, and chat routes lightly
- No secrets in repo; `.env.example` provided (`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `OPENAI_API_KEY`)

## Seed data

- 3–5 agencies (mix insurer / department / facilitator)
- 8–12 insurance policies
- 8–12 government schemes  
Enough variety for interesting matches (health, motor, life, education, housing, farming subsidy-style examples — clearly labeled as **demo/fictional** where not real).

## Success criteria

- Fresh clone → env setup → seed → run → full happy path works
- Match returns filtered + explained results with and without AI key (fallback)
- Agency can close an enquiry loop
- Live URL + GitHub link suitable for Kenpath application “one thing you built”
- README explains stack, AI design (filter then explain), and how to run

## What’s left to the builder

- Exact Prisma schema field types and indexes  
- Cookie vs Bearer JWT details  
- Whether compare includes an AI blurb  
- Component library vs plain Tailwind  
- Exact deploy host choice  
- Test tooling (prefer a few API integration tests + one match-unit test for filter logic)

## Approval

Partner asked to produce design doc + build plan for PolicyMatch (insurance + government). Implementation starts only after partner confirms this design (or lists deltas).
