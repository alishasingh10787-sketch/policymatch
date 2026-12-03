# PolicyMatch — Decision Log

Living record of **what we chose, why, and what changed**.  
Update this file at every plan/spec change, task completion, and non-obvious ruling.

**How to read an entry**
- **Context** — what forced the decision  
- **Decision** — what we did  
- **Why** — reasoning  
- **Tradeoff / cost if wrong** — what we gave up  

---

## 2026-12-03 — Project inception

### Product choice: PolicyMatch (insurance + government)

| | |
|--|--|
| **Context** | Kenpath Junior Full Stack application needs a showcase fullstack + AI project. Candidate already built HireFlow-style work at InterviewHelp. CivicAssist felt too thin. |
| **Decision** | Build **PolicyMatch**: match user requirements to **insurance plans** and **government schemes**, each tied to an agency. |
| **Why** | Different from prior HR work; Kenpath-relevant (public good + SaaS); clear React + Node + DB + AI story. |
| **Tradeoff** | Broader domain than SchemeMatch alone; must stay scoped with **seeded/mock** catalog (no real insurer APIs). |

### Rejected alternatives

| Idea | Why not |
|------|---------|
| CivicAssist | Too thin / weak product feel |
| HireFlow Lite | Duplicates InterviewHelp experience |
| DocPilot alone | Strong AI, weaker marketplace/public-good narrative |
| SchemeMatch only | Good but less distinctive than insurance + gov combined |

### Complexity bar

| | |
|--|--|
| **Context** | Kenpath take-home is ~10–15h; portfolio can be slightly richer. |
| **Decision** | Target **junior-plus**, ~20–30h, not enterprise marketplace. |
| **Why** | JD values fundamentals + learning attitude; overbuilding hurts demo clarity. |

---

## 2026-12-03 — Architecture & stack

| Decision | Why |
|----------|-----|
| Monorepo `client/` + `server/` | Simple for portfolio; one GitHub repo |
| React + Vite + Tailwind + React Router | Matches Kenpath JD frontend expectations |
| Node + Express + TypeScript | Matches JD backend; TS is a “good to have” |
| PostgreSQL + Prisma | SQL design signal (JD good-to-have); typed schema |
| JWT Bearer in `Authorization` header | Simple for SPA demo |
| OpenAI (`gpt-4o-mini` class) | Cheap structured JSON + tools |
| Deploy later: Vercel + Railway/Render | Common junior path |

### Match design: filter first, AI second

| | |
|--|--|
| **Context** | Kenpath cares about cost, latency, trust/security. |
| **Decision** | Deterministic DB filters → then AI ranks/explains. Heuristic fallback if no API key. |
| **Why** | Auditable matching; AI doesn’t invent eligibility; demo works offline-ish without keys. |
| **Tradeoff** | Less “magic” than pure LLM matching — intentional. |

### Compare = fields only (no AI blurb)

| | |
|--|--|
| **Decision** | Side-by-side policy fields; no extra AI call on compare. |
| **Why** | Save cost/latency; Match + Explain + Chat already cover AI surface. |

### Auth roles

| Decision | Why |
|----------|-----|
| Roles: `user`, `agency`, `admin` | Enough for RBAC demo without multi-tenant SaaS |
| Public register = `user` only | Agencies/admins come from seed — avoids open partner signup abuse in demo |

### Income bands

Encoded as `below_3l` \| `3l_6l` \| `6l_12l` \| `above_12l` with fixed numeric ranges for filtering. Keeps profile UX simple.

---

## 2026-12-03 — Scope expansions (partner request)

### AI Policy Advisor (streaming chat agent)

| | |
|--|--|
| **Context** | Partner asked to include real-time chat / autonomous AI agents (was previously a non-goal). |
| **Decision** | Add **one tool-using chat agent** over SSE: tools = `search_policies`, `get_policy`, `get_my_profile`. Max 4 tool rounds per message. |
| **Why** | Shows agentic AI without multi-agent complexity; grounded in DB data. |
| **Tradeoff / not included** | No multi-agent swarms, voice, or background autonomous jobs. |

### Stripe mock payments

| | |
|--|--|
| **Context** | Partner asked for mock payments via Stripe. |
| **Decision** | Stripe **Checkout test mode**; fixed **₹99 (9900 paise)** application fee on enquiry; confirm-on-return (no webhook required v1). Simulated pay removed once keys are present — checkout requires `STRIPE_SECRET_KEY`. |
| **Why** | Real Stripe integration skill without production charges; avoid fake “paid” states that hide Checkout bugs. |
| **Tradeoff** | Not full billing/subscriptions/commissions; local demo needs Stripe test keys. |

### Spec/plan files

- Design: `docs/superpowers/specs/2026-12-03-policymatch-design.md`  
- Plan: `docs/superpowers/plans/2026-12-03-policymatch.md` (12 tasks)  
- Execution: **subagent-driven** per partner (`approve + subagent`)

---

## 2026-12-03 — GitHub & workspace

| | |
|--|--|
| **Context** | Partner wants repos under [alishasingh10787-sketch](https://github.com/alishasingh10787-sketch). |
| **Decision** | Target repo name: `policymatch` (or `PolicyMatch`) under that account; build on branch `feature/policymatch`. |
| **Repo** | Created public https://github.com/alishasingh10787-sketch/policymatch — branches `main` + `feature/policymatch` pushed; default branch `main`. |
| **Workspace ruling** | Work **in place** in this folder (dedicated empty project); no extra git worktree. |

### Local Postgres

| | |
|--|--|
| **Context** | Host port 5432 was occupied during Task 1. |
| **Decision** | Use Postgres on **port 5435** for local `DATABASE_URL`. |
| **Why** | Unblocks migrate without fighting another container. Document in README. |

---

## 2026-12-03 — Architecture conventions + Stitch UI prompt

| | |
|--|--|
| **Context** | Partner asked for proper folder architecture/naming, plus a Google Stitch prompt for UI. |
| **Decision** | Added `docs/ARCHITECTURE.md` (routes as `*.routes.ts`, services/lib/middleware layers, client pages by persona). Added `docs/design/GOOGLE_STITCH_PROMPT.md` for Stitch. |
| **Why** | Consistent structure for Kenpath review; Stitch designs stay on-brand (teal/civic-fintech, not purple AI cliché). |
| **Tradeoff** | Slight rename from earlier plan’s `routes/auth.ts` → `auth.routes.ts` to avoid collision with `middleware/auth.ts`. |

## 2026-12-03 — UI library: shadcn/ui

| | |
|--|--|
| **Context** | Partner chose component library before sending palette/schema. |
| **Decision** | Use **shadcn/ui** (Tailwind + Radix) for the React client. |
| **Why** | Fast, accessible primitives; easy to map a custom color palette via CSS variables; stays lightweight vs MUI/Ant. |
| **How** | `components/ui/` for shadcn only; domain composites (`PolicyCard`, etc.) compose those primitives. |

## 2026-12-03 — Design system received (canonical)

| | |
|--|--|
| **Context** | Partner delivered “PolicyMatch Shadcn Civic-Fintech” palette + type + spacing + voice. |
| **Decision** | Adopt as **canonical** UI system. Files: `docs/design/DESIGN_SYSTEM.md`, `docs/design/SHADCN_TOKEN_MAP.md`. |
| **Palette** | Primary Zinc-900 `#18181B`; CTA Crimson-Rose `#BE123C`; Tertiary/Gov Saffron-Amber `#B45309`; Insurance badge rose surface; Gov badge saffron surface. Background `#FAFAFA`. |
| **Type** | Plus Jakarta Sans (display/headlines) + DM Sans (UI/body) + JetBrains Mono (codes). |
| **Supersedes** | Earlier Stitch prompt teal/olive direction — update Stitch prompts to match this system. |
| **Bans** | No blue, dull green, purple AI gradients, neon, emoji, Inter, hero card collage. |
| **Density** | High-density: 1px borders, `shadow-sm`, radii 6/8/12, gutters 16–24, motion 120ms. |

## 2026-12-03 — Stitch HTML screens imported

| | |
|--|--|
| **Context** | Stitch web login failed in Cursor; partner downloaded export locally. |
| **Decision** | Copy export into `docs/design/stitch/` (13 screens + design system). Index at `docs/design/stitch/INDEX.md`. |
| **Screens** | Landing, Login, Register, Profile wizard, Match, Detail, Compare, Shortlist, Enquiries, AI Advisor, Agency policies/inbox, Admin. |
| **Format** | HTML + Tailwind CDN mocks — **reference only**; implement as React + shadcn, not raw HTML paste. |
| **Not included** | Native Figma file / component library library package — HTML is the source of truth for layout. |

## 2026-12-03 — Gemini free tier provider

| | |
|--|--|
| **Context** | OpenAI free/limit exhausted; Cursor AI cannot power the app API. |
| **Decision** | Add Google Gemini via `@google/generative-ai`; prefer `GEMINI_API_KEY` over OpenAI; per-user daily AI quota (default 15). |
| **Why** | Free-tier Flash models; keeps AI demos working; limits misuse. |

## 2026-12-03 — Toasts + Story mode + OpenAI docs

| | |
|--|--|
| **Context** | Partner asked how to get OpenAI key; features felt light; wanted guided new-user flow + toasts. |
| **Decision** | Sonner toasts on auth/match/profile/enquiry/pay; **Story mode** spotlight tour; Getting Started card on Match; `docs/OPENAI_SETUP.md`. |
| **Why** | Improves first-run clarity without bloating into a full product analytics suite. |

## 2026-12-03 — Login 502 + Redux Saga

| | |
|--|--|
| **Context** | FE login returned 502; partner required Redux + Saga. |
| **502 cause** | Server `PORT=3000` but Vite proxy targeted `4000`. |
| **Fix** | Proxy → `http://localhost:3000`; env default port aligned to 3000. |
| **State** | Replaced AuthContext with **Redux Toolkit + redux-saga** for auth, profile, match. |
| **Why Saga** | Partner preference / interview familiarity with side-effect orchestration. |

## Task completion log

| Task | Status | Commits | Notes |
|------|--------|---------|-------|
| 1 Scaffold + Prisma | ✅ complete | `c25fe8a..c386b31` | Review clean. Models include Payment + ChatMessage. |
| 2 Auth + app shell | ✅ | auth routes | JWT register/login/me |
| 3 Match filter | ✅ | filter + heuristic | 4 unit tests passing |
| 4–5 APIs | ✅ | profile/match/compare/ai/policies/shortlist/enquiries | Wired in `app.ts` |
| 6 Seed | ✅ | demo users + 8+8 policies | Password123! |
| 7–9 Client | ✅ | React+shadcn pages | Stitch-inspired Zinc/Crimson theme |
| 10 Chat | ✅ | SSE tool agent | Fallback without OpenAI key |
| 11 Stripe | ✅ | checkout + simulate | ₹99 fee |
| 12 README | ✅ | root README | run scripts |

---

## 2026-12-03 — Agency self-serve onboarding

| | |
|--|--|
| **Context** | Agency Register tab was a stub; partners could only use seed login. |
| **Decision** | Public `POST /api/auth/register-agency` creates Agency+User in one transaction; `GET/PUT /api/agencies/me` for org edit; agency `GET /api/policies` always SQL-scoped by `agencyId` (no client filter / no agency join on dashboard). |
| **Why** | Demo needs a complete partner persona path; lean queries keep lists fast. |
| **Tradeoff** | Open partner signup (demo-only); logged-in agency users only see their own policies in list endpoints. |
| **Overrides** | Earlier “Public register = user only”. |

## 2026-12-03 — Complete incomplete demo flows

| | |
|--|--|
| **Context** | Partner felt many journeys still unfinished. |
| **Decision** | Close full backlog: profile→auto-match, enquire→pay handoff, agency edit/pause, admin create agency + real ₹99 ledger + publish toggle, compare→AI with policyIds, chat rename/delete, list error/retry, auth stub cleanup. |
| **Why** | Showcase needs end-to-end persona demos without dead controls. |

## 2026-12-03 — Chat threads + policy-scoped advisor

| | |
|--|--|
| **Context** | Citizen wants Ask AI on a specific policy, separate chat histories, and stored context. |
| **Decision** | `ChatThread` (`title`, optional `policyId`, `contextJson`) + messages scoped by `threadId`. Reuse latest thread per policy on Ask AI; **New chat** always creates. Deep-link `/advisor?policyId=` / `?threadId=`. |
| **Why** | Flat single history mixed policies; Stitch advisor already implies grounded context sidebar. |
| **Tradeoff** | Existing flat chat rows wiped in migration (demo). |
| **Files** | `schema.prisma`, `chat.routes.ts`, `chatAgent.ts`, `chatThreads.ts`, `ChatAdvisor.tsx`, `PolicyDetail.tsx` |

---

## Template for future entries

```markdown
### YYYY-MM-DD — <short title>

| | |
|--|--|
| **Context** | |
| **Decision** | |
| **Why** | |
| **Tradeoff / cost if wrong** | |
| **Files touched** | |
```
