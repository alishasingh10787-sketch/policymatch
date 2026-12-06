# PolicyMatch — Architecture & Naming Conventions

This document is the **source of truth** for folder layout and naming.  
If code drifts, fix the code — or update this doc and log why in `docs/DECISION_LOG.md`.

---

## Monorepo layout

```
policymatch/
├── client/                 # React SPA (Vite)
├── server/                 # Express API
├── docs/                   # Design, plan, decision log, this file
├── package.json            # npm workspaces root
└── README.md
```

| Package | Responsibility |
|---------|----------------|
| `server` | REST API, auth, Prisma, AI, Stripe |
| `client` | UI only — talks to API via `src/lib/api.ts` |
| `docs` | Specs, plans, decisions — not imported by runtime code |

**UI stack (client):** React + Vite + TypeScript + **Tailwind CSS** + **shadcn/ui** + **Redux Toolkit + Redux Saga**.  
App-specific composites stay in `components/`; shadcn primitives live in `components/ui/`.  
Async flows (auth, profile, match) live in `src/store/sagas/`; slices in `src/store/slices/`.

**Do not** put business logic in React components or Prisma seed beyond demo data.

---

## Server (`server/`)

```
server/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── index.ts              # process entry: listen()
│   ├── app.ts                # Express app factory (no listen) — for tests
│   ├── config/               # env parsing / constants
│   │   └── env.ts
│   ├── lib/                  # pure/shared helpers (no Express)
│   │   ├── prisma.ts
│   │   ├── auth.ts           # hash/verify/sign JWT
│   │   └── income.ts
│   ├── middleware/           # Express middleware only
│   │   ├── auth.ts           # requireAuth, requireRole
│   │   └── error.ts
│   ├── routes/               # HTTP layer: validate → call service → respond
│   │   ├── auth.routes.ts
│   │   ├── profile.routes.ts
│   │   ├── policies.routes.ts
│   │   ├── agencies.routes.ts
│   │   ├── match.routes.ts
│   │   ├── shortlist.routes.ts
│   │   ├── compare.routes.ts
│   │   ├── enquiries.routes.ts
│   │   ├── ai.routes.ts
│   │   ├── chat.routes.ts
│   │   └── payments.routes.ts
│   ├── services/             # business logic (DB, AI, Stripe)
│   │   ├── matchFilter.ts
│   │   ├── heuristicRank.ts
│   │   ├── matchAi.ts
│   │   ├── chatAgent.ts
│   │   └── stripe.ts
│   ├── validators/           # Zod schemas (optional if tiny; else colocate)
│   └── types.ts              # shared TS types for server
└── tests/                    # *.test.ts mirroring feature names
```

### Layering rules

1. **`routes/`** — parse/validate request, call `services/` or `lib/`, map errors to HTTP. No raw Prisma in routes when logic is non-trivial.
2. **`services/`** — domain logic, Prisma queries, external APIs.
3. **`lib/`** — reusable utilities with no HTTP awareness.
4. **`middleware/`** — cross-cutting request concerns only.
5. **`config/`** — read `process.env` once; other modules import from here.

### Route mounting

All APIs under `/api/...`:

| Mount | File |
|-------|------|
| `/api/auth` | `auth.routes.ts` |
| `/api/profile` | `profile.routes.ts` |
| `/api/policies` | `policies.routes.ts` |
| `/api/agencies` | `agencies.routes.ts` |
| `/api/match` | `match.routes.ts` |
| `/api/shortlist` | `shortlist.routes.ts` |
| `/api/compare` | `compare.routes.ts` |
| `/api/enquiries` | `enquiries.routes.ts` |
| `/api/ai` | `ai.routes.ts` |
| `/api/chat` | `chat.routes.ts` |
| `/api/payments` | `payments.routes.ts` |

---

## Client (`client/`)

```
client/
├── components.json             # shadcn config
├── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx                 # router only
│   ├── index.css               # Tailwind + CSS variables (design tokens)
│   ├── lib/
│   │   ├── api.ts              # fetch wrapper + auth header
│   │   └── utils.ts            # cn() helper (shadcn)
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── components/
│   │   ├── ui/                 # shadcn primitives ONLY (button, input, table, …)
│   │   ├── Layout.tsx          # app chrome
│   │   ├── PolicyCard.tsx      # domain composites built from ui/*
│   │   └── TypeBadge.tsx
│   ├── pages/                  # one route ≈ one page file
│   │   ├── Landing.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Profile.tsx
│   │   ├── Match.tsx
│   │   ├── PolicyDetail.tsx
│   │   ├── Compare.tsx
│   │   ├── Shortlist.tsx
│   │   ├── MyEnquiries.tsx
│   │   ├── ChatAdvisor.tsx
│   │   ├── agency/
│   │   │   ├── MyPolicies.tsx
│   │   │   └── EnquiryInbox.tsx
│   │   └── admin/
│   │       └── AdminPanel.tsx
│   └── types/
│       └── index.ts
```

### Client rules

- Pages own screens; composites in `components/`; never edit generated `components/ui/` by hand except via `npx shadcn@latest add …`.
- Prefer shadcn: `Button`, `Input`, `Label`, `Select`, `Card`, `Badge`, `Table`, `Tabs`, `Dialog`, `Sheet`, `Textarea`, `Separator`, `ScrollArea`, `Sonner` (toast).
- **Design system:** [`docs/design/DESIGN_SYSTEM.md`](design/DESIGN_SYSTEM.md) + token map [`docs/design/SHADCN_TOKEN_MAP.md`](design/SHADCN_TOKEN_MAP.md).
- **Screen mocks (Stitch):** [`docs/design/stitch/INDEX.md`](design/stitch/INDEX.md) — HTML references for every route.
- Theme: Zinc-900 primary, Crimson-Rose accent CTAs, Saffron-Amber gov/tertiary; Plus Jakarta Sans + DM Sans + JetBrains Mono. **No Inter, no blue brand utilities.**
- Role-specific UI lives under `pages/agency/` and `pages/admin/`.
- No Stripe/OpenAI secrets in the client (publishable key only if needed later).

---

## Naming conventions

| Kind | Convention | Examples |
|------|------------|----------|
| Folders | `kebab-case` only if multi-word rare; prefer short lowercase (`lib`, `routes`) | `agency/` |
| React components / pages | `PascalCase.tsx` | `PolicyCard.tsx`, `ChatAdvisor.tsx` |
| Route modules | `noun.routes.ts` | `auth.routes.ts` |
| Services | `camelCase.ts` verb/noun | `matchFilter.ts`, `chatAgent.ts` |
| Middleware | `camelCase.ts` | `auth.ts` |
| Tests | `feature.test.ts` | `auth.test.ts`, `matchFilter.test.ts` |
| Prisma models | `PascalCase` singular | `User`, `Policy`, `ChatMessage` |
| DB enums / fields | `camelCase` fields; enum values `snake` or short tokens as in schema | `incomeBand`, `below_3l` |
| API JSON | `camelCase` | `{ fitScore, whyFit }` |
| Env vars | `SCREAMING_SNAKE` | `DATABASE_URL`, `STRIPE_SECRET_KEY` |
| Commits | conventional: `feat:`, `fix:`, `docs:`, `chore:` | `feat: add JWT auth` |

### Import style (server)

- Use ESM with `.js` extensions in TypeScript imports (NodeNext/Node16).
- Prefer named exports. Default export only for React page/component files if the team convention prefers it — **PolicyMatch: named exports for utils; default export OK for React pages**.

### HTTP errors

- Use `HttpError(status, message)` from middleware/error.
- Auth failures: `401`; forbidden: `403`; validation: `400`; conflicts: `409`.
- Response shape: `{ error: string, details?: ... }`.

---

## Why this shape

| Choice | Why |
|--------|-----|
| `*.routes.ts` suffix | Clear vs services; searchable; avoids `routes/auth.ts` colliding mentally with `middleware/auth.ts` |
| Services separate from routes | Keeps AI/Stripe/match testable without HTTP |
| Pages by persona folders | Agency/admin UI won’t clutter user flows |
| **shadcn/ui + Tailwind** | Accessible primitives; themed via PolicyMatch design system (Zinc + Crimson-Rose + Saffron) |
| Decision log + this doc | Kenpath interview: explain *why* structure exists |

---

## Drift policy

When renaming for consistency, update:

1. This file  
2. `docs/DECISION_LOG.md` (one entry)  
3. Plan file structure section if tasks still reference old names  
