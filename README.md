# PolicyMatch

Match **insurance plans** and **government schemes** to a citizen’s requirements.  
React + shadcn/ui frontend, Node/Express + Prisma/PostgreSQL backend, optional OpenAI ranking/chat, Stripe test-mode enquiry fee.

## Stack

- **Client:** React, Vite, Tailwind v4, shadcn-style UI, React Router, **Redux Toolkit + Redux Saga**  
- **Server:** Express, Prisma, PostgreSQL, Zod, JWT  
- **AI:** OpenAI (`gpt-4o-mini`) — match rank, explain, streaming advisor  
- **Payments:** Stripe Checkout test mode (₹99) with local simulate fallback  

## Design

- Canonical tokens: [`docs/design/DESIGN_SYSTEM.md`](docs/design/DESIGN_SYSTEM.md)  
- shadcn map: [`docs/design/SHADCN_TOKEN_MAP.md`](docs/design/SHADCN_TOKEN_MAP.md)  
- Stitch HTML references: [`docs/design/stitch/INDEX.md`](docs/design/stitch/INDEX.md)  
- Decisions: [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md)  

## Setup

1. Start PostgreSQL and set `server/.env` (see `server/.env.example`). Local default used in development:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5435/policymatch
JWT_SECRET=local-development-secret
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
OPENAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
```

2. Install & migrate:

```bash
npm install
cd server && npx prisma migrate dev && npm run db:seed && cd ..
```

3. Run:

```bash
npm run dev:server
# other terminal
npm run dev:client
```

- App: http://localhost:5173  
- API: http://localhost:3000/api/health  

## Demo accounts

| Email | Password | Role |
|-------|----------|------|
| user@demo.com | Password123! | Citizen |
| agency@demo.com | Password123! | Agency |
| admin@demo.com | Password123! | Admin |

## AI keys (Gemini preferred free tier)

- **Gemini (recommended if OpenAI quota is used up):** [`docs/GEMINI_SETUP.md`](docs/GEMINI_SETUP.md)  
  Set `GEMINI_API_KEY` in `server/.env` and restart the API.  
- OpenAI (optional): [`docs/OPENAI_SETUP.md`](docs/OPENAI_SETUP.md)  

Provider order: Gemini → OpenAI → heuristic/offline fallback. Daily cap: `AI_DAILY_LIMIT_PER_USER` (default 15).

## Architecture notes

- Matching: **DB/filter first**, then AI rank (heuristic fallback without API key).  
- Chat: SSE tool-using advisor (`search_policies`, `get_policy`, `get_my_profile`).  
- Payments: Stripe Checkout test mode, or simulated paid when keys unset.  
- New users: **Story mode** tour + Getting Started checklist; toasts via Sonner.  

## Repo

https://github.com/alishasingh10787-sketch/policymatch  
