# PolicyMatch

Match **insurance plans** and **government schemes** to a citizen’s requirements.  
React + shadcn/ui frontend, Node/Express + Prisma/PostgreSQL backend, optional OpenAI ranking/chat, Stripe test-mode enquiry fee.

## Stack

- **Client:** React, Vite, Tailwind v4, shadcn-style UI, React Router, **Redux Toolkit + Redux Saga**  
- **Server:** Express, Prisma, PostgreSQL, Zod, JWT  
- **AI:** OpenAI (`gpt-4o-mini`) — match rank, explain, streaming advisor  
- **Payments:** Stripe Checkout test mode (₹99 enquiry fee)  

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
- Payments: Stripe Checkout test mode only (`STRIPE_SECRET_KEY` required).  
- New users: **Story mode** tour + Getting Started checklist; toasts via Sonner.  

## Live

| | URL |
|--|--|
| **Frontend** | https://policymatch-ten.vercel.app/ |
| **Backend API** | https://policymatch-7p9x.onrender.com |
| **Health check** | https://policymatch-7p9x.onrender.com/api/health |

## Deploy

### Server (Render)

1. Create a **PostgreSQL** database on Render; copy its **Internal Database URL** for the web service.
2. Create a **Web Service** from this GitHub repo with:
   - **Root Directory:** `server` *(or repo root with workspace build scripts)*
   - **Build Command:** `npm install --include=dev && npx prisma generate && npm run build`
   - **Start Command:** `npm run start:prod`
3. Set env vars:

```env
DATABASE_URL=<Render Postgres Internal URL>
JWT_SECRET=<long-random-secret>
CLIENT_ORIGIN=https://policymatch-ten.vercel.app
NODE_ENV=production
```

Optional: `GEMINI_API_KEY`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`.

4. After deploy, open https://policymatch-7p9x.onrender.com/api/health — expect `{ "ok": true }`.
5. Seed demo data once (from your machine, using the Render **External** DB URL):

```bash
cd server
npx prisma generate
npm run db:seed
```

### Client (Vercel)

Live app: https://policymatch-ten.vercel.app/

Set this env var on the Vercel project (**Production** and **Preview**), then redeploy:

```env
VITE_API_URL=https://policymatch-7p9x.onrender.com
```

Local Vite still proxies `/api` when `VITE_API_URL` is unset (`client/.env` for local overrides).

## Repo

https://github.com/alishasingh10787-sketch/policymatch  

